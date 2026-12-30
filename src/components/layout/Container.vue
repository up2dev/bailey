<script setup>
defineProps({
  fluid: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <div class="container" :class="{ 'container--fluid': fluid, }">
    <slot />
  </div>
</template>

<style lang="scss" scoped>
/* CONTAINER */
@use "sass:map";

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/layout/breakpoints" as *;

////////////////////////////////////////////////////////////////////////////////
// MIXINS

// CONTAINER
@mixin container() {
  margin-right: $gutter-half;
  margin-left: $gutter-half;

  @include bp($bp-container-double-gutter) {
    margin-left: $gutter;
    margin-right: $gutter;
  }

  // Pain point : overflow hidden keeps vertical gutter with container nice but breaks overflowing elements
  // overflow: hidden;

  @include bp($bp-container-fixed-width) {
    &:not(.container--fluid) {

      @each $breakpoint-name, $breakpoint-width in $breakpoints {
        @if map.has-key($breakpoints-pixels-per-rem, $breakpoint-name) {
          @include bp($breakpoint-name) {
            $pxPerRem: map.get($breakpoints-pixels-per-rem, $breakpoint-name);

            @include container-size($breakpoint-width, $pxPerRem);
          }
        }

        @else {
          @error 'No $pixels-per-rem value for breakpoint #{$breakpoint-name}';
        }
      }
    }
  }
}

// CONTAINER SIZE
@mixin container-size($width, $pixels-per-rem: 10) {
  width: em2rem($width, $pixels-per-rem) - $gutter-double; // TODO Nico: container width bug (?)
  margin-right: auto;
  margin-left: auto;
}

////////////////////////////////////////////////////////////////////////////////
// CLASSES

.container {
  @include container();
}
</style>
