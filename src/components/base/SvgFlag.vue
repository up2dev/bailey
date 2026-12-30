<script setup>
import { computed } from 'vue'

const props = defineProps({
  locale: String,
  size: {
    type: String,
    default: 'sm',
  },
})

const symbolId = computed(() => `#flag-${props.locale}`)
const className = computed(() => {
  return `flag flag-${props.locale} flag-${props.size}`
})
</script>

<template>
  <svg :class="className" xmlns="http://www.w3.org/2000/svg">
    <use :xlink:href="symbolId" xmlns:xlink="http://www.w3.org/1999/xlink" />
  </svg>
</template>

<style lang="scss" scoped>
/* SVG FLAG */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/base/tools";

.flag {
  display: block;
  @include tools.size($icon-size-base);
  color: var(--color-always-white);
  background-color: var(--color-body-base-bg);
  border: 0.2rem solid var(--color-always-white);
  filter: $shadow-filter-light;

  p & {
    display: inline-block;
    vertical-align: baseline;
    transform: translateY(20%);
  }

  &.flag--round {
    border-radius: 1000rem;
  }
}

.flag--inline {
  display: inline;
}

.flag-xxs {
  @include tools.size($icon-size-xxs);
}

.flag-xs {
  @include tools.size($icon-size-xs);
}

.flag-sm {
  @include tools.size($icon-size-sm);
}

.flag-lg {
  @include tools.size($icon-size-lg);
  @include tools.size(2.4rem);
}

.flag-xl {
  @include tools.size($icon-size-xl);
}

.flag-xxl {
  @include tools.size($icon-size-xxl);
  border-width: 0.4rem;
}
</style>
