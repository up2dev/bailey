<script setup>
import { computed, nextTick, ref, useId } from "vue"
import HoistCrop from "./HoistCrop.vue"
import HoistItem from "./HoistItem.vue"
import { useHoist } from "./useHoist.js"
import { formatAccept, formatSize } from "../helpers/file.helper.js"
import { isProcessable } from "../helpers/image.helper.js"
import { formatMessage, resolveMessages } from "../messages.js"
import { icons } from "../icons.js"

// Tableau (multiple) ou valeur seule : File en attente, ou réponse de upload()
const model = defineModel()
const props = defineProps({
  // Attribut accept de l'input : "image/*,.pdf"
  accept: {
    type: String,
    default: "",
  },
  // Taille maximale par fichier, en octets (0 : sans limite)
  maxSize: {
    type: Number,
    default: 0,
  },
  // Nombre maximal de fichiers (0 : sans limite)
  maxFiles: {
    type: Number,
    default: 0,
  },
  multiple: {
    type: Boolean,
    default: false,
  },
  // immediate : envoi dès l'ajout ; deferred : envoi par la méthode exposée upload()
  mode: {
    type: String,
    default: "immediate",
    validator: (value) => ["immediate", "deferred"].includes(value),
  },
  // (file, { signal, onProgress }) => Promise<valeur stockée dans le v-model>
  upload: {
    type: Function,
    default: null,
  },
  // { maxWidth, maxHeight, quality, format: "webp" | "jpeg" | "original" }
  image: {
    type: Object,
    default: null,
  },
  // true, ou { aspectRatio: 16 / 9 }
  crop: {
    type: [Boolean, Object],
    default: false,
  },
  // (valeur) => void : télécharge un fichier envoyé au clic sur son nom (sinon lien vers value.url)
  download: {
    type: Function,
    default: null,
  },
  sortable: {
    type: Boolean,
    default: false,
  },
  readonly: {
    type: Boolean,
    default: false,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  locale: {
    type: String,
    default: "fr",
  },
  messages: {
    type: Object,
    default: () => ({}),
  },
})
const emit = defineEmits(["error"])

const texts = computed(() => resolveMessages(props.locale, props.messages))
const hoist = useHoist({ model, props, texts, emit })
const { items, errors, announcement, cropping } = hoist

const input = ref(null)
const browse = ref(null)
const hintId = useId()
const dragover = ref(false)
const dragIndex = ref(null)
let dragDepth = 0

const aspectRatio = computed(() => props.crop?.aspectRatio ?? null)
const hint = computed(() => {
  const parts = []
  if (props.accept) parts.push(formatMessage(texts.value.hintTypes, formatAccept(props.accept, texts.value)))
  if (props.maxSize) parts.push(formatMessage(texts.value.hintSize, formatSize(props.maxSize, props.locale)))
  if (props.multiple && props.maxFiles) parts.push(formatMessage(texts.value.hintCount, props.maxFiles))
  return parts.length ? `${parts.join(". ")}.` : ""
})

function open() {
  if (!props.disabled && !props.readonly) input.value.click()
}

function onChange(event) {
  hoist.add(event.target.files)
  // Permet de choisir à nouveau le même fichier
  event.target.value = ""
}

function onPaste(event) {
  const files = event.clipboardData?.files
  if (!files?.length) return
  event.preventDefault()
  hoist.add(files)
}

// Seuls les fichiers venant de l'extérieur activent la zone (pas le tri de la liste)
function onDragEnter(event) {
  if (props.disabled || !event.dataTransfer?.types.includes("Files")) return
  dragDepth++
  dragover.value = true
}

function onDragLeave() {
  if (dragDepth && --dragDepth === 0) dragover.value = false
}

function onDrop(event) {
  dragDepth = 0
  dragover.value = false
  hoist.add(event.dataTransfer?.files)
}

function onItemDragStart(event, index) {
  dragIndex.value = index
  event.dataTransfer.effectAllowed = "move"
  // Requis par Firefox pour démarrer le glisser
  event.dataTransfer.setData("text/plain", "")
}

function onItemDragOver(event) {
  if (dragIndex.value !== null) event.preventDefault()
}

function onItemDrop(index) {
  if (dragIndex.value !== null) hoist.move(dragIndex.value, index)
  dragIndex.value = null
}

function remove(item) {
  hoist.remove(item)
  // Le bouton disparaît avec le fichier : le focus revient sur le bouton d'ajout
  nextTick(() => browse.value?.focus())
}

function closeCrop(apply, rect) {
  if (apply) hoist.applyCrop(rect)
  else hoist.cancelCrop()
  nextTick(() => browse.value?.focus())
}

function croppable(item) {
  return Boolean(props.crop) && !hoist.immediate.value && item.status === "pending" && isProcessable(item.source)
}

defineExpose({
  open,
  add: hoist.add,
  upload: hoist.upload,
  clear: hoist.clear,
  items,
})
</script>

<template>
  <div
    class="hoist"
    :class="{ 'hoist--dragover': dragover, 'hoist--disabled': disabled, 'hoist--readonly': readonly }"
    @paste="onPaste"
  >
    <div
      v-if="!readonly"
      class="hoist__dropzone"
      @dragenter.prevent="onDragEnter"
      @dragover.prevent
      @dragleave="onDragLeave"
      @drop.prevent="onDrop"
      @click="open"
    >
      <svg class="hoist__icon" viewBox="0 0 24 24" aria-hidden="true" v-html="icons.upload" />
      <p class="hoist__label">
        {{ multiple ? texts.dropzone : texts.dropzoneSingle }}
        <button
          ref="browse"
          type="button"
          class="hoist__browse"
          :disabled="disabled"
          :aria-describedby="hint ? hintId : undefined"
        >
          {{ texts.browse }}
        </button>
      </p>
      <p v-if="hint" :id="hintId" class="hoist__hint">{{ hint }}</p>
    </div>
    <input
      v-if="!readonly"
      ref="input"
      type="file"
      hidden
      :accept="accept || undefined"
      :multiple="multiple"
      @change="onChange"
    />

    <ul v-if="errors.length" class="hoist__errors">
      <li v-for="(error, index) in errors" :key="index">{{ error }}</li>
    </ul>

    <ul v-if="items.length" class="hoist__list" :aria-label="texts.list">
      <HoistItem
        v-for="(item, index) in items"
        :key="item.id"
        :item="item"
        :index="index"
        :count="items.length"
        :texts="texts"
        :locale="locale"
        :readonly="readonly"
        :disabled="disabled"
        :sortable="sortable && multiple"
        :croppable="croppable(item)"
        :retryable="Boolean(upload) || !item.file"
        :downloadable="Boolean(download) && item.status === 'done'"
        :class="{ 'hoist-item--dragging': dragIndex === index }"
        :draggable="sortable && multiple && !readonly && !disabled ? 'true' : undefined"
        @dragstart="onItemDragStart($event, index)"
        @dragover="onItemDragOver"
        @drop="onItemDrop(index)"
        @dragend="dragIndex = null"
        @move-up="hoist.move(index, index - 1)"
        @move-down="hoist.move(index, index + 1)"
        @crop="hoist.crop(item)"
        @retry="hoist.retry(item)"
        @cancel="hoist.cancel(item)"
        @remove="remove(item)"
        @download="download(item.value)"
      />
    </ul>

    <HoistCrop
      v-if="cropping"
      :key="cropping.id"
      :file="cropping.source"
      :aspect-ratio="aspectRatio"
      :texts="texts"
      @apply="closeCrop(true, $event)"
      @cancel="closeCrop(false)"
    />

    <p class="hoist__sr" aria-live="polite">{{ announcement }}</p>
  </div>
</template>
