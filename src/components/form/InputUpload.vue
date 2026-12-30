<script setup>
import { computed, inject, ref } from "vue"
import { useI18n } from "vue-i18n"
import { Hoist } from "@up2dev/hoist"
import "@up2dev/hoist/style.scss"

// Les props de Hoist (accept, maxSize, multiple, mode, image, crop...) passent par $attrs,
// y compris upload et download pour remplacer ceux du fileHelper
defineOptions({ inheritAttrs: false })

const modelValue = defineModel()
const props = defineProps({
  name: {
    type: String,
    required: true,
  },
  id: {
    type: String,
    default: undefined,
  },
  label: {
    type: String,
    default: null,
  },
  required: {
    type: Boolean,
    default: true,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  readonly: {
    type: Boolean,
    default: false,
  },
  textInfo: {
    type: String,
  },
  textError: {
    type: String,
    default: null,
  },
  useForm: {
    type: Boolean,
    default: false,
  },
  // Identifiant du média pour l'API
  mediaUid: {
    type: String,
    default: "",
  },
})

const fileHelper = inject("fileHelper")()
const { emitter } = inject("helpers")
const { locale, t } = useI18n()
const hoist = ref(null)

const id = props.id ? props.id : props.name

const hasError = computed(() => {
  if (props.useForm) return Boolean(modelValue.value.errors[id])
  return Boolean(props.textError)
})

const value = computed({
  get() {
    return props.useForm ? modelValue.value.values[id] : modelValue.value
  },
  set(newValue) {
    if (props.useForm) {
      modelValue.value.values[id] = newValue
    } else {
      modelValue.value = newValue
    }
  },
})

// Envoi par le fileHelper : la réponse de l'API (objet fichier) est stockée dans le v-model
function upload(file, { signal, onProgress }) {
  return new Promise((resolve, reject) => {
    fileHelper
      .uploadFile(
        file,
        props.mediaUid,
        (progress) => onProgress(progress.percentage / 100),
        (result) => resolve(result.file),
        (error) => reject(new Error(error.error)),
        signal,
      )
      .catch(reject)
  })
}

// Fichier protégé par le jeton : récupéré par le fileHelper puis enregistré sous son nom
async function download(file) {
  try {
    const url = URL.createObjectURL(await fileHelper.getFileFromApi(file))
    Object.assign(document.createElement("a"), { href: url, download: file.name ?? "" }).click()
    setTimeout(() => URL.revokeObjectURL(url))
  } catch {
    emitter.emit("alert", { type: "error", content: t("global.message.errorOccured") })
  }
}

defineExpose({
  open: () => hoist.value.open(),
  upload: () => hoist.value.upload(),
  clear: () => hoist.value.clear(),
})
</script>

<template>
  <div
    class="input-block"
    :class="{
      'input-block--required': required,
      'input-block--disabled': disabled,
      'input-block--error': hasError,
    }"
  >
    <label v-if="label">{{ label }}</label>

    <Hoist
      ref="hoist"
      :id="id"
      v-model="value"
      :upload="upload"
      :download="download"
      v-bind="$attrs"
      :disabled="disabled"
      :readonly="readonly"
      :locale="locale"
    />

    <div class="input-text input-text--info" v-if="(textInfo || $slots['slot-text-info']) && !hasError">
      <slot name="slot-text-info">{{ textInfo }}</slot>
    </div>

    <div class="input-text input-text--error" v-if="useForm && hasError">
      {{ modelValue.errors[id] }}
    </div>

    <div class="input-text input-text--error" v-else-if="!useForm && hasError">
      {{ textError }}
    </div>
  </div>
</template>

<style lang="scss" scoped>
/* INPUT UPLOAD */

.hoist {
  --hoist-accent: var(--color-primary);
  --hoist-error: var(--color-error-dark);
  --hoist-muted: var(--color-gray-darky);
}
</style>
