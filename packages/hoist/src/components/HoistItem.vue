<script setup>
import { computed } from "vue"
import { formatSize } from "../helpers/file.helper.js"
import { formatMessage } from "../messages.js"
import { icons } from "../icons.js"

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
  index: {
    type: Number,
    required: true,
  },
  count: {
    type: Number,
    required: true,
  },
  texts: {
    type: Object,
    required: true,
  },
  locale: {
    type: String,
    default: "fr",
  },
  readonly: Boolean,
  disabled: Boolean,
  sortable: Boolean,
  croppable: Boolean,
  retryable: Boolean,
  downloadable: Boolean,
})
const emit = defineEmits(["moveUp", "moveDown", "crop", "retry", "cancel", "remove", "download"])

const meta = computed(() => {
  const { item, texts } = props
  switch (item.status) {
    case "processing":
      return texts.processing
    case "uploading":
      return formatMessage(texts.uploading, Math.round(item.progress * 100))
    case "error":
    case "canceled":
      return item.error
    default:
      return item.size === undefined ? "" : formatSize(item.size, props.locale)
  }
})

const actions = computed(() => {
  const { item, index, count, sortable } = props
  const failed = item.status === "error" || item.status === "canceled"
  return [
    { name: "moveUp", show: sortable && count > 1, disabled: index === 0 },
    { name: "moveDown", show: sortable && count > 1, disabled: index === count - 1 },
    { name: "crop", show: props.croppable },
    { name: "retry", show: failed && props.retryable },
    { name: "cancel", show: item.status === "uploading" },
    { name: "remove", show: true },
  ].filter((action) => action.show)
})
</script>

<template>
  <li class="hoist-item" :class="`hoist-item--${item.status}`">
    <img v-if="item.preview" class="hoist-item__preview" :src="item.preview" alt="" />
    <svg v-else class="hoist-item__preview hoist-item__preview--icon" viewBox="0 0 24 24" aria-hidden="true" v-html="icons.file" />

    <div class="hoist-item__body">
      <button
        v-if="downloadable"
        type="button"
        class="hoist-item__name hoist-item__link"
        :aria-label="formatMessage(texts.download, item.name)"
        :title="formatMessage(texts.download, item.name)"
        @click="emit('download')"
      >
        {{ item.name }}
      </button>
      <a
        v-else-if="item.url && item.status === 'done'"
        class="hoist-item__name hoist-item__link"
        :href="item.url"
        :aria-label="formatMessage(texts.download, item.name)"
        :title="formatMessage(texts.download, item.name)"
        target="_blank"
        rel="noopener"
      >
        {{ item.name }}
      </a>
      <span v-else class="hoist-item__name" :title="item.name">{{ item.name }}</span>
      <span v-if="meta" class="hoist-item__meta">{{ meta }}</span>
      <progress
        v-if="item.status === 'uploading'"
        class="hoist-item__progress"
        max="1"
        :value="item.progress"
        :aria-label="formatMessage(texts.progress, item.name)"
      />
    </div>

    <div v-if="!readonly" class="hoist-item__actions">
      <button
        v-for="action in actions"
        :key="action.name"
        type="button"
        class="hoist__button"
        :class="`hoist-item__${action.name}`"
        :disabled="disabled || action.disabled"
        :aria-label="formatMessage(texts[action.name], item.name)"
        :title="formatMessage(texts[action.name], item.name)"
        @click="emit(action.name)"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" v-html="icons[action.name]" />
      </button>
    </div>
  </li>
</template>
