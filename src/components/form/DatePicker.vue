<script setup>
import { VueDatePicker } from '@vuepic/vue-datepicker'
import "@vuepic/vue-datepicker/dist/main.css"
import { fr } from "date-fns/locale"
import { computed } from 'vue';

const modelValue = defineModel()
const props = defineProps({
  name: {
    type: String,
    required: true,
  },
  id: {
    type: String,
    default: undefined,
  },
  label: {
    type: String,
    default: null,
  },
  placeholder: {
    type: String,
    default: '',
  },
  required: {
    type: Boolean,
    default: true,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  textInfo: {
    type: String,
  },
  textError: {
    type: String,
    default: null
  },
  useForm: {
    type: Boolean,
    default: false,
  },
})

const id = props.id ? props.id : props.name

const value = computed({
  get() {
    if (props.useForm) {
      return modelValue.value.values[id]
    } else {
      return modelValue.value
    }
  },
  set(newValue) {
    if (props.useForm) {
      modelValue.value.values[id] = newValue
    } else {
      modelValue.value = newValue
    }
  }
})

const hasError = computed(() => {
  if (props.useForm) {
    return !!modelValue.value?.errors?.[id]
  } else {
    return !!props.textError
  }
})
</script>

<template>
  <div class="input-block input-block--date-picker"
    :class="{
      'input-block--required': required,
      'input-block--disabled': disabled,
      'input-block--error': hasError,
    }"
  >
    <label :for="id" v-if="label">{{ label }}</label>
    <div class="input">
      <VueDatePicker
        v-model="value"
        :input-attrs="{ id }"
        :placeholder="placeholder"
        :locale="fr"
        :formats="{ input: 'dd/MM/yyyy' }"
        :range="{ partialRange: false }"
        auto-apply
        :time-config="{ enableTimePicker: false }"
        :disabled="disabled"
        :teleport="true"
      />
    </div>
    <div class="input-text input-text--info" v-if="(textInfo || $slots['slot-text-info'] ) && !hasError">
      <slot name="slot-text-info">{{ textInfo }}</slot>
    </div>

    <div class="input-text input-text--error" v-if="useForm && hasError">
      {{ modelValue.errors[id] }}
    </div>

    <div class="input-text input-text--error" v-else-if="!useForm && hasError">
      {{ textError }}
    </div>
  </div>
</template>

<style lang="scss" scoped>
/* DATEPICKER */

@use "sass:math";
@use "sass:color";

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/base/tools";

:deep(.dp--main) {
  --dp-font-size: #{$font-size-base};
  --dp-font-family: #{$font-family-base};
}

:deep(.dp--input) {
  background-color: var(--color-input-bg);
  color: var(--color-input);
  font-family: $font-family-base;
  font-size: $font-size-base;
  font-weight: $font-weight-fatty;
  padding-top: 1.2rem;
  padding-bottom: 1.2rem;
  height: $input-height-base; // Uniformize height. Must match the button / icon height
  border-color: var(--color-input-border);
  outline: $input-focus-outline-width solid transparent;
  outline-offset: $input-focus-outline-offset;

  @include tools.hocus {
    border-color: var(--color-input-border-focus) !important;
  }

  &:hover {
    color: var(--color-input-border-focus);
  }

  .input-block--success & {
    border-color: var(--color-success);

    &:hover {
      border-color: var(--color-success-dark) !important;
    }
  }

  .input-block--error & {
    border-color: var(--color-error);

    &:hover {
      border-color: var(--color-error-dark) !important;
    }
  }
}

:deep(::-webkit-input-placeholder) {
  font-style: italic;
  color: var(--color-input-placeholder);
  font-weight: $font-weight-base;
  transition: all 0.25s;
}

:deep(.dp--input-icons) {
  @include tools.size($icon-size-xs);
}
</style>
