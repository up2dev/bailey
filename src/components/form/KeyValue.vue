<script setup>
import { useI18n } from 'vue-i18n'
import { inject, ref, computed } from 'vue'

const { tools } = inject('helpers')
const { t, d } = useI18n()

const props = defineProps({
  label: {
    type: String,
  },
  labelInput: {
    type: Boolean,
    default: false,
  },
  value: {
    type: [String, Number, Array, Object, Boolean],
    default: null,
  },
  default: {
    type: [String, Number, Array, Object],
    default: 'global.misc.notSpecified',
  },
  type: {
    // simple (number, password, email, tel, url)
    // checkbox, radio, select, date, time, file
    // input, repeatable
    type: String,
    default: 'simple',
  },
  checked: {
    type: Boolean,
    default: false,
  },
  hidden: {
    type: Boolean,
    default: false,
  },
  child: {
    type: Boolean,
    default: false,
  },
  highlight: {
    type: Boolean,
    default: false,
  },
  multiple: {
    type: Boolean,
    default: false,
  },
  required: {
    type: Boolean,
    default: false,
  },
  success: {
    type: Boolean,
    default: false,
  },
  error: {
    type: Boolean,
    default: false,
  },
})

const image = ref(null)

const keyValue = computed(() => {

  if ((props.type === 'simple' || props.type === 'radio') && props.value) {
    if (typeof props.value === 'boolean') {
      return tools.displayBoolean(props.value)
    }
    if (props.type === 'radio') {
      return [props.value]
    }
    return props.value
  }

  if (props.type === 'select') {
    return Array.isArray(props.value) ? props.value : [props.value]
  }

  if (props.type === 'checkbox') {
    if (!props.value) {
      return [tools.displayBoolean(props.checked)]
    }
    return props.value
  }

  if (props.type === 'date' && props.value) {
    return d(props.value, 'long')
  }

  if (props.type === 'time') {
    return props.value
  }

  return t(props.default)
})
</script>

<template>
  <div class="key-value" :data-type="type" :class="{
    'key-value--hidden': hidden,
    'key-value--child': child,
    'key-value--highlight': highlight,
    'key-value--multiple': multiple,
    'key-value--required': required,
    'key-value--success': success,
    'key-value--error': error,
  }">
    <div class="key-value-label" v-if="label && !labelInput">
      {{ label }}
    </div>
    <div class="key-value-label" v-else>
      <slot name="inputLabel"></slot>
    </div>
    <div class="key-value-value">
      <slot>
        <template v-if="type === 'simple'">
          {{ keyValue }}
        </template>

        <template v-else-if="(type !== 'file' || type === 'input')">
          <span v-for="(val, index) in keyValue" :key="index">
            {{ val }}
          </span>
        </template>

        <div v-else :class="image ? `key-value-image` : null"
          :style="image ? `background-image: url('${image}');'` : null">
          {{ !image ? $t(props.default) : null }}
        </div>
      </slot>
    </div>
  </div>
</template>

<style lang="scss" scoped>
/* KEY VALUE */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/layout/breakpoints" as *;
@use "/src/assets/scss/lib/base/tools";

.key-value {
  &:not(:last-child) {
    margin-bottom: $gutter;
  }
}

.key-value--hidden {
  display: none;
}

.key-value-label {
  margin-bottom: $gutter-eighth;
  line-height: $line-height-small; // Compact for multiline
  font-weight: $font-weight-fatty;
  color: var(--color-key-value-label);
}

.key-value-value {
  padding: $gutter-quarter ($gutter-eighth * 3);
  border-radius: $border-radius-base;
  color: var(--color-key-value-value);
  background-color: var(--color-key-value-value-bg);
  font-size: $font-size-big;
  font-weight: $font-weight-fatty;
}

/* WITH (PSEUDO)-TAGS */

.key-value[data-type="select"],
.key-value[data-type="radio"],
.key-value[data-type="checkbox"],
.key-value[data-type="tags"] {
  .key-value-value {
    display: flex;
    gap: $gutter-quarter;
    flex-wrap: wrap;

    > span,
    :deep(> span) {
      padding: $gutter-eighth $gutter-quarter;
      border-radius: $border-radius-base;
      background-color: var(--color-tag-bg);
      font-size: $font-size-small;
      font-weight: $font-weight-base;
      color: var(--color-always-white);
    }
  }
}

/* SUCCESS */

.key-value--success {
  .key-value-value {
    color: var(--color-success-darker);
  }
}

/* ERROR */

.key-value--error {
  .key-value-value {
    color: var(--color-error-dark);
  }
}

/* REQUIRED */

.key-value--required {
  .key-value-label {
    &::after {
      display: inline-block;
      margin-left: $gutter-eighth * 0.5;
      content: "*";
      color: var(--color-error-dark);
      transform: translateY(-$gutter-eighth);
    }
  }
}

/* IMAGE */

$image-size: 8rem;

.key-value-image {
  display: flex;
  justify-content: center;
  align-items: center;
  @include tools.size($image-size);
  background-position: 50% 50%;
  background-size: contain;
  background-repeat: no-repeat;
}
</style>
