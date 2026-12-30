<script setup>
import { inject } from 'vue'

const { emitter } = inject('helpers')
</script>

<template>
  <div class="overlay"
    @click="emitter.emit('overlay-global', {})"
  ></div>
</template>

<style lang="scss" scoped>
/* OVERLAY */

@use "/src/assets/scss/variables" as *;

////////////////////////////////////////////////////////////////////////////////
// MIXINS

// OVERLAY

@mixin overlay() {
  z-index: $z-index-overlay;
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  background: $bg-overlay;
  // background-image: repeating-linear-gradient(
  //     45deg,
  //     transparent,
  //     transparent 2px,
  //     rgba(0, 0, 0, 0.125) 2px,
  //     rgba(0, 0, 0, 0.125) 4px
  // );

  opacity: 0;
  transition: opacity 0.5s, transform 0.25s;
  backdrop-filter: blur(3px);
  pointer-events: none; // Let events pass through

  /*.app-wrapper*/
  .has-overlay & {
    opacity: 1;
    pointer-events: initial; // Allows click on overlay for closing modal
  }
}

////////////////////////////////////////////////////////////////////////////////
// CLASSES

// OVERLAY

// No page scrolling when overlay is active
/*.app-wrapper*/
.has-overlay {
  overflow-y: hidden;
}

.overlay {
  @include overlay();
}
</style>
