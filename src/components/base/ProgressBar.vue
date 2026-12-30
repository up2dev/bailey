<script setup>
defineProps({
  value: {
    // Pourcentage de 0 à 100
    type: Number,
    default: 0,
  },
})
</script>

<template>
  <div class="progress-bar" role="progressbar" :aria-valuenow="value" aria-valuemin="0" aria-valuemax="100">
    <div class="progress-bar-value" :style="{ width: `${value}%` }"></div>
  </div>
</template>

<style lang="scss" scoped>
/* PROGRESS BAR */

@use "/src/assets/scss/variables" as *;

.progress-bar {
  height: 0.8rem;
  overflow: hidden;
  border-radius: $border-radius-base;
  background-color: var(--color-gray-lighter);
}

.progress-bar-value {
  height: 100%;
  background-color: var(--color-primary);
  transition: width 0.5s;
}
</style>
