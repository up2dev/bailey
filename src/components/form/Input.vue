<script setup>
import { computed, ref } from 'vue'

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
  type: {
    type: String,
    default: 'text',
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
  options: {
    type: Object,
  },
  accept: {
    type: String,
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
  inputBefore: {
    type: String,
  },
  inputAfter: {
    type: String,
  },
  inputIconBefore: {
    type: String,
  },
  inputIconAfter: {
    type: String,
  },
  inline: {
    type: Boolean,
    default: false,
  },
  tabIndex: {
    type: String,
    default: '0',
  },
  useForm: {
    type: Boolean,
    default: false
  },
})

defineExpose({
  forceFocus
})

const showPassword = ref(false)
const inputRef = ref(null)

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

const computedType = computed((() => {
  if (props.type === 'password') {
    return showPassword.value ? 'text' : 'password'
  } else {
    return props.type
  }
}))

function forceFocus() {
  inputRef.value?.focus()
}

</script>

<template>
  <div class="input-block" :class="{
    'input-block--required': required,
    'input-block--disabled': disabled,
    'input-block--error': hasError,
    'input-block--inline': inline,
    [`input-block--type-${type}`]: true,
  }">
    <label :for="id" v-if="label">{{ label }}</label>
    <div class="input">
      <div class="input-before" v-if="inputBefore || inputIconBefore">
        <span v-if="inputBefore">{{ inputBefore }}</span>
        <SvgIcon v-else :name="inputIconBefore" size="sm" />
      </div>

      <input v-if="type !== 'textarea'" ref="inputRef" :id="id" :type="computedType" :name="name"
        v-model="value" :placeholder="placeholder" :accept="accept" :disabled="disabled" v-bind="options"
        :tabindex="tabIndex" @click.stop />

      <textarea v-if="type === 'textarea'" ref="inputRef" :id="id" :type="type" :name="name" v-model="value" :placeholder="placeholder"
        :accept="accept" :disabled="disabled" v-bind="options" :tabindex="tabIndex"></textarea>

      <div class="input-after" v-if="inputAfter || inputIconAfter">
        <span v-if="inputAfter">{{ inputAfter }}</span>
        <SvgIcon v-else :name="inputIconAfter" size="sm" />
      </div>

      <div class="input-password-btn" v-if="type === 'password'">
        <Btn @click="showPassword = !showPassword" :icon="showPassword ? 'hide' : 'view'"
          :title="showPassword ? $t('input.hidePassword') : $t('input.displayPassword')" action="tool" />
      </div>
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
