<script setup>
import { computed } from 'vue'

defineEmits(['change'])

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
    default: 'name',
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
    default: null
  },
  inputStyle: {
    type: String,
    default: 'block',
  },
  toggle: {
    type: Boolean,
    default: false,
  },
  exitBoolean: {
    type: Boolean,
    default: false,
  },
  useForm: {
    type: Boolean,
    default: false,
  },
  hideLabel: {
    type: Boolean,
    default: false,
  },
  hideRealLabels: {
    type: Boolean,
    default: false,
  },
  size: {
    type: String,
    default: 'md',
  },
})

const id = props.id ? props.id : props.name

const hasError = computed((() => {
  if (props.useForm && modelValue.value.errors[id]) {
    return true
  } else if (!props.useForm && props.textError) {
    return true
  } else {
    return false
  }
}))
</script>

<template>
  <div class="input-block" :class="{
    'input-block--required': required,
    'input-block--disabled': disabled,
    'input-block--error': hasError,
    'input-block--inline': inline,
  }">
    <div class="label" v-if="label !== undefined && label !== '' && !hideLabel">
      {{ label }}
    </div>
    <div class="input" :class="`input--${inputStyle}`">

      <div class="checkbox"
        :class="`${ toggle ? 'checkbox--toggle' : '' } checkbox--${ size }`"
        v-for="(item, index) in items" :key="index"
      >
        <input
          v-if="props.useForm"
          @change="$emit('change',props.exitBoolean ? true : item)"
          ref="Checkbox"
          type="checkbox"
          :aria-label="hideRealLabels || !item[itemLabel] ? label : null"
          :id="`${id}-${index}`"
          :disabled="disabled"
          v-model="modelValue.values[id]"
          :value="props.exitBoolean ? true : item"
        />

        <input
          v-else
          ref="Checkbox"
          @change="$emit('change',props.exitBoolean ? true : item)"
          type="checkbox"
          :aria-label="hideRealLabels || !item[itemLabel] ? label : null"
          :id="`${id}-${index}`"
          :disabled="disabled"
          v-model="modelValue"
          :value="props.exitBoolean ? true : item"
        />

        <label :for="`${id}-${index}`">
          <span
            v-if="!hideRealLabels"
            class="label-text"
            v-html="item[itemLabel]"
          ></span>
          <!-- <div class="radiobox-outer"></div> -->
          <div class="radiobox-inner">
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
