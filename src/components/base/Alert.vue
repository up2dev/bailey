<script setup>
import SvgIcon from '@/components/base/SvgIcon.vue'
import Btn from '@/components/base/Btn.vue'
import { computed, ref, inject } from 'vue'

const { emitter } = inject('helpers')
// const emit = defineEmits(['alert-close'])

const props = defineProps({
  id: {
    type: Number,
  },
  type: {
    type: String,
    default: 'info', // Can be 'info', 'success', 'warning' or 'error'
  },
  content: {
    type: String,
    required: true,
  },
  duration: {
    type: Number,
    default: 5000,
  },
  hiding: {
    type: Boolean,
    default: false,
  },
  inline: {
    // Displayed in a page or modal: no close button nor progress bar
    type: Boolean,
    default: false,
  },
})

const iconNames = {
  info: 'info',
  success: 'success',
  warning: 'warning',
  error: 'error',
}

const active = ref(true)

const iconName = computed(() => {
  return iconNames[props.type]
})

// Close the alert with the button
function closeAlert(id) {
  emitter.emit('alert-close', {
    'id': id,
  })
}
</script>

<template>
  <div class="alert" :class="`alert--${type} alert--${active ? 'visible' : 'hidden'} alert--${hiding ? 'hiding' : ''}`">
    <div class="alert-icon">
      <SvgIcon :name="iconName" size="xl" />
    </div>
    <div class="alert-content" v-html="content" />
    <div v-if="!inline" class="alert-close">
      <Btn icon="close" :aria-label="$t('actions.close')" action="tool" @click="closeAlert(id)" />
    </div>
    <div v-if="!inline" class="alert-progress-bar" :style="`animation-duration: ${duration / 1000}s;`"></div>
  </div>
</template>

<style lang="scss" scoped>
/* ALERT */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/base/tools";
@use "/src/assets/scss/lib/base/shadows";
@use "/src/assets/scss/lib/layout/breakpoints" as *;

.alert {
  position: relative;
  width: 100%;
  display: flex;
  gap: $gutter-half;
  padding: $gutter-half;
  background-color: var(--color-alert-bg);
  border: 1px solid var(--color-outline-light);
  border-radius: $border-radius-base;
  box-shadow: $shadow-light;
  transition: opacity 1s, transform 1s;

  @include bp($bp-tablet) {
    gap: $gutter-three-quarters;
    padding: $gutter-three-quarters;
  }
}

.alert--hiding {
  opacity: 0;
  transform: translateY(- $gutter-double);
}

.alert-icon {
  flex-shrink: 0;

  > .icon {
    @include bp($bp-tablet, true) {
      width: $icon-size-md;
    }
  }

  .alert--info & { color: var(--color-info); }
  .alert--success & { color: var(--color-success-dark); }
  .alert--warning & { color: var(--color-warning-dark); }
  .alert--error & { color: var(--color-error); }
}

.alert-content {
  padding-top: 0.6rem;
  flex-grow: 1;
  min-width: 0;
  max-width: 27.6rem;
  overflow-wrap: anywhere; // Long unbroken strings (paths, tokens)
}

.alert-close {
  margin-left: auto;
}

@keyframes progress-bar {
  from {
    transform: scaleX(0);
  }

  to {
    transform: scaleX(1);
  }
}

.alert-progress-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 0.4rem;
  background-color: var(--color-alert-progress-bar);
  transform-origin: 0 50%;
  transform: scaleX(0);
  animation: progress-bar 3s linear;
}
</style>
