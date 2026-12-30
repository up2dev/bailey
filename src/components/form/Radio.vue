<script setup>
import { computed } from "vue"
const emit = defineEmits(["change"])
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
  items: {
    type: Array,
    required: true,
  },
  itemLabel: {
    type: String,
    default: "name",
  },
  toDisable: {
    type: Array,
  },
  label: {
    type: String,
  },
  required: {
    type: Boolean,
    default: true,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  inline: {
    type: Boolean,
    default: false,
  },
  textInfo: {
    type: String,
  },
  textError: {
    type: String,
    default: null,
  },
  inputStyle: {
    type: String,
    default: "block",
  },
  compkey: {
    type: String,
  },
  useForm: {
    type: Boolean,
    default: false,
  },
  forceDefault: {
    type: Boolean,
    default: true,
  },
  tristate: {
    type: Boolean,
    default: false,
  },
  tristateNoLabels: {
    type: Boolean,
    default: false,
  },
  size: {
    type: String,
    default: "md",
  },
})

const id = props.id ? props.id : props.name

if (props.forceDefault) {
  if (props.useForm) {
    if (!modelValue.value.values[id]) {
      modelValue.value.values[id] = props.items[0]
    }
  } else {
    if (!modelValue.value) {
      modelValue.value = props.items[0]
    }
  }
}

const hasError = computed(() => {
  if (props.useForm && modelValue.value.errors[id]) {
    return true
  } else if (!props.useForm && props.textError) {
    return true
  } else {
    return false
  }
})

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
    emit("change", modelValue.value)
  },
})
</script>

<template>
  <div
    class="input-block"
    :class="{
      'input-block--required': required,
      'input-block--disabled': disabled,
      'input-block--error': hasError,
      'input-block--inline': inline,
      'input-block--checkbox-tristate': tristate,
      'input-block--checkbox-tristate-no-labels': tristateNoLabels,
    }"
  >
    <div class="label" v-if="label !== undefined && label !== ''">
      {{ label }}
    </div>
    <div class="input" :class="`input--${inputStyle}`">
      <div
        class="radio"
        v-for="(item, index) in items"
        :key="index"
        :class="{
          'radio--disabled': disabled || item.disabled || toDisable?.includes(`${item}`),
          'radio--tristate': tristate,
          'radio--tristate-no-labels': tristateNoLabels,
          [`radio--${size}`]: true,
        }"
      >
        <input
          type="radio"
          :aria-label="tristateNoLabels ? item[itemLabel] : null"
          v-model="value"
          :value="item"
          :id="`${id}-${index}${compkey ?? ''}`"
          :name="id"
          :disabled="disabled || item.disabled || toDisable?.includes(`${item}`)"
        />
        <label :for="`${id}-${index}${compkey ?? ''}`">
          <span>{{ item[itemLabel] }}</span>
          <div class="radiobox-inner" v-if="tristate">
            <SvgIcon name="check" />
          </div>
        </label>
      </div>
    </div>

    <div class="input-text input-text--info text-align-left" v-if="textInfo && !hasError">
      {{ textInfo }}
    </div>
    <div class="input-text input-text--error text-align-left" v-if="useForm && hasError">
      {{ modelValue.errors[id] }}
    </div>
    <div class="input-text input-text--error text-align-left" v-if="!useForm && hasError">
      {{ textError }}
    </div>
  </div>
</template>

<style lang="scss" scoped>
/* RADIO */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/base/tools";

// TRI-STATE PSEUDO-CHECKBOX
// That are in fact 3 radios

.input-block--checkbox-tristate {
  .input {
    position: relative;
  }
}

.radio--tristate {
  label,
  .label {
    &::before,
    &::after {
      border-radius: $border-radius-base;
    }
  }

  // TMP size hack
  &.radio--xs {
    .radiobox-inner {
      @include tools.size($input-size-radiobox-xs);
    }
  }

  input + label > span {
    opacity: 0;
  }

  &:not(:first-child) {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;

    .radiobox-inner {
      display: none;
    }
  }

  // Unchecked radio
  &:nth-child(1) {
    z-index: +1;

    input + label > span {
      opacity: 1;
    }

    &:has(input:checked) {
      z-index: 0;

      input + label > span {
        opacity: 0;
      }
    }

    input:checked {
      & + label,
      & + .label {
        &::after {
          transform: translateY(-50%) scale(0);
        }
      }
    }
  }

  &:first-child:has(+ & > input:checked) {
    input + label > span {
      opacity: 0;
    }
  }

  // Checked radio
  // &:nth-child(2) {}

  // Mixed radio
  &:nth-child(3) {
    input:checked {
      & + label,
      & + .label {
        &::after {
          display: block;
          transform: translateY(-50%) scale3d(75%, 20%, 100%);
        }
      }
    }
  }

  // Unchecked state
  &:has(input:checked) + & {
    z-index: +1;

    input + label > span {
      opacity: 1;
    }
  }

  // Checked state
  & + &:has(input:checked) + & {
    z-index: +1;
  }

  // No labels
  &.radio--tristate-no-labels {
    label {
      span {
        display: none;
      }
    }
  }
}
</style>
