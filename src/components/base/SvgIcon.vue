<script setup>
import { computed } from 'vue'

const props = defineProps({
  name: String,
  size: {
    type: String,
    default: 'md',
  },
})

const symbolId = computed(() => `#icon-${props.name}`)
const className = computed(() => {
  return `icon icon-${props.name} icon-${props.size}`
})
</script>

<template>
  <svg :class="className" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <use :xlink:href="symbolId" xmlns:xlink="http://www.w3.org/1999/xlink" />
  </svg>
</template>

<style lang="scss" scoped>
/* SVG ICON */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/base/tools";

.icon {
  display: block;
  fill: currentColor;
  @include tools.size($icon-size-base);

  p & {
    display: inline-block;
    vertical-align: baseline;
    transform: translateY(20%);
  }
}

.icon--inline {
  display: inline;
}

.icon-xxs {
  @include tools.size($icon-size-xxs);
}

.icon-xs {
  @include tools.size($icon-size-xs);
}

.icon-sm {
  @include tools.size($icon-size-sm);
}

.icon-lg {
  @include tools.size($icon-size-lg);
}

.icon-xl {
  @include tools.size($icon-size-xl);
}

.icon-xxl {
  @include tools.size($icon-size-xxl);
}
</style>
