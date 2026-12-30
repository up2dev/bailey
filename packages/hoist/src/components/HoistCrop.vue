<script setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, useId } from "vue"

const props = defineProps({
  file: {
    type: File,
    required: true,
  },
  // Largeur / hauteur imposée, ou null pour un recadrage libre
  aspectRatio: {
    type: Number,
    default: null,
  },
  texts: {
    type: Object,
    required: true,
  },
})
const emit = defineEmits(["apply", "cancel"])

const HANDLES = ["nw", "ne", "sw", "se"]
const MIN = 0.05
const STEP = 0.01

const dialog = ref(null)
const stage = ref(null)
const areaElement = ref(null)
const titleId = useId()
const url = URL.createObjectURL(props.file)
const natural = reactive({ width: 0, height: 0 })
// Zone recadrée, en fractions de l'image (0 à 1)
const area = reactive({ x: 0, y: 0, width: 1, height: 1 })
let drag = null

// Ratio largeur / hauteur exprimé en fractions de l'image
const ratio = computed(() => (props.aspectRatio && natural.width ? (props.aspectRatio * natural.height) / natural.width : null))
const areaStyle = computed(() => ({
  left: `${area.x * 100}%`,
  top: `${area.y * 100}%`,
  width: `${area.width * 100}%`,
  height: `${area.height * 100}%`,
}))

onMounted(() => dialog.value.showModal?.())
onUnmounted(() => URL.revokeObjectURL(url))

function onLoad(event) {
  natural.width = event.target.naturalWidth
  natural.height = event.target.naturalHeight
  // Plus grande zone centrée qui respecte le ratio
  const width = ratio.value ? Math.min(1, ratio.value) : 1
  const height = ratio.value ? width / ratio.value : 1
  Object.assign(area, { x: (1 - width) / 2, y: (1 - height) / 2, width, height })
  nextTick(() => areaElement.value?.focus())
}

function start(event, handle = null) {
  event.preventDefault()
  drag = { handle, bounds: stage.value.getBoundingClientRect(), x: event.clientX, y: event.clientY, area: { ...area } }
  areaElement.value.setPointerCapture?.(event.pointerId)
}

function onPointerMove(event) {
  if (!drag) return
  const dx = (event.clientX - drag.x) / drag.bounds.width
  const dy = (event.clientY - drag.y) / drag.bounds.height
  if (drag.handle) resize(drag.area, drag.handle, dx, dy)
  else moveTo(drag.area.x + dx, drag.area.y + dy)
}

function stop() {
  drag = null
}

function moveTo(x, y) {
  area.x = clamp(x, 0, 1 - area.width)
  area.y = clamp(y, 0, 1 - area.height)
}

// Redimensionne depuis une poignée, le coin opposé restant fixe
function resize(from, handle, dx, dy) {
  const west = handle.includes("w")
  const north = handle.includes("n")
  const anchorX = west ? from.x + from.width : from.x
  const anchorY = north ? from.y + from.height : from.y
  const maxWidth = west ? anchorX : 1 - anchorX
  const maxHeight = north ? anchorY : 1 - anchorY

  let width = clamp(from.width + (west ? -dx : dx), MIN, maxWidth)
  let height = clamp(from.height + (north ? -dy : dy), MIN, maxHeight)
  if (ratio.value) {
    // Avec un ratio, la largeur suit la hauteur quand seul le déplacement vertical compte
    if (dx === 0 && dy !== 0) width = height * ratio.value
    height = width / ratio.value
    if (height > maxHeight) height = maxHeight
    width = Math.min(height * ratio.value, maxWidth)
    height = width / ratio.value
  }
  Object.assign(area, { x: west ? anchorX - width : anchorX, y: north ? anchorY - height : anchorY, width, height })
}

function onKeydown(event) {
  const moves = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] }
  const delta = moves[event.key]
  if (!delta) return
  event.preventDefault()
  if (event.shiftKey) resize({ ...area }, "se", ...delta)
  else moveTo(area.x + delta[0], area.y + delta[1])
}

function apply() {
  const { width, height } = natural
  const x = Math.round(area.x * width)
  const y = Math.round(area.y * height)
  emit("apply", {
    x,
    y,
    width: Math.max(1, Math.min(width - x, Math.round(area.width * width))),
    height: Math.max(1, Math.min(height - y, Math.round(area.height * height))),
  })
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}
</script>

<template>
  <dialog ref="dialog" class="hoist-crop" :aria-labelledby="titleId" @cancel.prevent="emit('cancel')">
    <p :id="titleId" class="hoist-crop__title">{{ texts.cropTitle }}</p>
    <div ref="stage" class="hoist-crop__stage">
      <img class="hoist-crop__image" :src="url" alt="" @load="onLoad" />
      <div
        v-if="natural.width"
        ref="areaElement"
        class="hoist-crop__area"
        :style="areaStyle"
        role="group"
        tabindex="0"
        :aria-label="texts.cropArea"
        @pointerdown="start($event)"
        @pointermove="onPointerMove"
        @pointerup="stop"
        @pointercancel="stop"
        @keydown="onKeydown"
      >
        <span
          v-for="handle in HANDLES"
          :key="handle"
          class="hoist-crop__handle"
          :class="`hoist-crop__handle--${handle}`"
          @pointerdown.stop="start($event, handle)"
        />
      </div>
    </div>
    <div class="hoist-crop__actions">
      <button type="button" class="hoist__button hoist__button--text" @click="emit('cancel')">
        {{ texts.cropCancel }}
      </button>
      <button type="button" class="hoist__button hoist__button--text hoist__button--primary" :disabled="!natural.width" @click="apply">
        {{ texts.cropApply }}
      </button>
    </div>
  </dialog>
</template>
