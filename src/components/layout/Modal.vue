<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
defineEmits(['modal-close'])
defineProps({
  type: {
    type: String,
    default: 'global',
  },
  noScroll: {
    type: Boolean,
    default: true,
  },
  noPadding: {
    type: Boolean,
    default: false,
  },
  noHeader: {
    type: Boolean,
    default: false,
  },
  noFooter: {
    type: Boolean,
    default: false,
  },
  size: {
    type: String,
  },
  title: {
    type: String,
  },
  active: {
    type: Boolean,
    default: false,
  },
  data: {
    type: Object,
  },
  modalAction: {
    type: String,
  },
})

const mounted = ref(false)

onMounted(() => {
  mounted.value = true
})

onUnmounted(() => {
  mounted.value = false
})
</script>

<template>
  <teleport v-if="mounted" to="#teleport-modal">
    <div class="modal-overlay" :class="{ 'modal-overlay--active': active }" @click.self="$emit('modal-close')" />

    <focus-trap :active="active && ! noHeader">
      <div class="modal-container" :class="{
        'modal-container--active': active,
        'modal-container--no-scroll': noScroll,
      }">
        <dialog class="modal" :class="{
          'modal--no-scroll': noScroll,
          'modal--no-padding': noPadding,
          'modal--scroll': !noScroll,
          'modal--no-header': noHeader,
          'modal--no-footer': noFooter,
          'modal--sm': size === 'sm',
          'modal--lg': size === 'lg',
          'modal--full': size === 'full',
        }"
          role="dialog"
          aria-labelledby="modal-title"
          :open="active"
          tabindex="-1"
        >
          <div class="modal-wrapper">
            <div class="modal__header" v-if="! noHeader">
              <div class="modal__title h3" id="modal-title">
                <slot name="modal-title" :data="data">
                  <div v-html="title" />
                </slot>
              </div>

              <Btn class="modal__btn-close" icon="close" action="icon" @click="$emit('modal-close')">
                <span class="sr-only">{{ $t('actions.close') }}</span>
              </Btn>
            </div>

            <div class="modal__body">
              <slot name="modal-body" :data="data" />
            </div>

            <div class="modal__footer" v-if="! noFooter">
              <slot name="modal-footer" :data="data" />
            </div>
          </div>
        </dialog>
      </div>
    </focus-trap>

  </teleport>
</template>

<style lang="scss" scoped>
/* MODAL */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/layout/breakpoints" as *;
@use "/src/assets/scss/lib/base/tools";
@use "/src/assets/scss/lib/base/shadows";

////////////////////////////////////////////////////////////////////////////////
// MIXINS

@mixin modal-height() {
  max-height: calc(100dvh - #{$gutter});

  @include bp("xs") {
    max-height: calc(100dvh - #{$gutter-double});
  }

  @include bp("sm") {
    max-height: 75vh;
  }
}

@mixin modal() {
  z-index: $z-index-modal;
  display: flex;
  flex-direction: column;
  pointer-events: none;
  opacity: 0;
  width: 100%;
  max-width: calc(100vw - #{$gutter});
  border: none; // Reset default style
  padding: 0; // Reset default style
  margin: 0; // Reset "auto" default style
  // overflow: hidden; // Was it needed? Is it safe to remove this?
  background-color: var(--color-body-base-bg);
  color: var(--color-body-base);
  transition: all 0.25s ease-in-out;

  &.modal--scroll {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate3d(-50%, calc(-50% - 10vh), 0);
  }

  &.modal--no-scroll {
    position: static !important;
    transform: translate3d(0, -10vh, 0);
    @include tools.h-margin(auto);
  }

  @include bp("sm") {
    max-width: 40rem; // Max width for "sm" modal

    &:not(.modal--sm) {
      max-width: 78rem; // Max width for "md" modal
    }
  }

  @include bp("md") {
    &.modal--lg {
      max-width: 120rem; // Max width for "lg" modal
    }
  }

  &.modal--full {
    max-width: none;

    &.modal--scroll {
      max-height: none;
      width: calc(100vw - #{$gutter});
      height: calc(100dvh - #{$gutter});
    }

    &.modal--no-scroll {
      max-height: none;
      width: 100%;
    }
  }

  // Opened modal
  /*body*/

  /*.has-modal*/
  &[open] {
    &.modal--scroll {
      transform: translate3d(-50%, -50%, 0);
    }

    &.modal--no-scroll {
      transform: translate3d(0, 0, 0);
    }

    opacity: 1;
    pointer-events: initial;
    @include shadows.shadow(5);
  }
}

////////////////////////////////////////////////////////////////////////////////
// CLASSES

// CONTAINER

.modal-container {
  z-index: $z-index-modal;
  position: fixed;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  padding: $gutter-half;
  overflow: auto;
  pointer-events: none;
  opacity: 0;
  transition: all 0.25s;

  &.modal-container--active {
    opacity: 1;
  }
}

// MODAL

.modal {
  @include modal();

  &.modal--scroll {
    @include modal-height();
  }
}

// Modal inner wrapper
.modal-wrapper {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: $gutter-half;

  @include bp($bp-tablet) {
    padding: $gutter;
  }

  .modal--scroll & {
    @include modal-height();
  }

  .modal--full & {
    max-height: none;
  }
}

// Modal layout

.modal__header {
  display: flex;
  align-items: center;
  gap: $gutter-half;
  padding-bottom: $gutter-half;
  border-bottom: 1px solid var(--color-outline-light);

  .modal--no-header & {
    display: none;
  }
}

.modal__footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: stretch;
  gap: $gutter-eighth * 3;
  padding-top: $gutter-half;
  border-top: 1px solid var(--color-outline-light);

  .modal--no-footer & {
    display: none;
  }

  .modal--sm & {
    :deep(> .btn) {
      // flex-grow: 1;
      flex-basis: calc(50% - ($gutter-eighth * 3 * 0.5));
      white-space: normal !important; // Wrap btn
    }
  }
}

.modal__body {
  @include tools.v-margin($gutter-half);
  position: relative;

  .modal--full & { flex-grow: 1; }
  .modal--scroll & { overflow: auto; }
  .modal--no-header & { margin-top: 0; }
  .modal--no-footer & { margin-bottom: 0; }

  .modal--no-padding & {
    @include tools.v-margin(0);
    @include tools.h-margin(- $gutter);
  }
}

// Modal title

.modal__title {
  flex-grow: 1;

  &.h3 {
    margin-bottom: 0;
    line-height: $line-height-small;
  }
}

// Modal buttons

.modal__btn-close {
}

// MODAL OVERLAY

.modal-overlay {
  z-index: $z-index-modal - 500;
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  background: $bg-overlay;
  backdrop-filter: blur(3px);

  opacity: 0;
  transition: opacity 0.5s, transform 0.25s;
  pointer-events: none; // Let events pass through

  &.modal-overlay--active {
    opacity: 1;
    pointer-events: initial; // Allows click on overlay for closing modal
  }
}
</style>
