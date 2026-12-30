<script setup>
import { ref } from 'vue'

const viewportWidth = ref(window.innerWidth)

window.addEventListener('resize', () => {
  viewportWidth.value = window.innerWidth
})

</script>

<template>
  <div class="debug-zone">
    <div class="debug-zone__item debug-zone__item--screen-width js-debug-item-screen-width">
      {{ viewportWidth }}
    </div>
    <div class="debug-zone__item debug-zone__item--bp"></div>
  </div>
</template>

<style lang="scss" scoped>
/* DEBUG ZONE */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/layout/breakpoints" as *;
@use "/src/assets/scss/lib/base/tools";
@use "/src/assets/scss/lib/base/unit-tools";

.debug-zone {
  display: flex;
  position: fixed;
  bottom: 0;
  right: 0;
  @include tools.h-padding($gutter-quarter);
  background-color: $debug-zone-background;
  z-index: $z-index-debug;
}

.debug-zone__item {
  padding: $gutter-eighth;
  color: $debug-zone-text-color;

  &::before {
    font-weight: $font-weight-fatter;
    text-transform: uppercase;
  }

  &::after {
    font-size: $font-size-small;
  }
}

/* DEBUG SCREEN WIDTH */
.debug-zone__item--screen-width:after {
  content: "px";
}

/* DEBUG BREAKPOINTS */

// In case ther is no 'min' breakpoint
.debug-zone__item--bp:before {
  content: "min";
}

.debug-zone__item--bp:after {
  content: " (min 0px)";
}

@each $breakpoint-name,
$breakpoint-width in $breakpoints {
  @media (min-width: $breakpoint-width) {
    .debug-zone__item--bp::before {
      content: $breakpoint-name;
    }

    .debug-zone__item--bp::after {
      content: " (min " + // bp($breakpoint-name) + " / " +
        // em2rem(bp($breakpoint-name)) + " / " +
        unit-tools.em2px(bp($breakpoint-name)) + ")";
    }
  }
}
</style>
