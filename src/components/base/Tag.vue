<script setup>
const props = defineProps({
  text: { // Main text displayed in the tag
    type: String,
  },
  href: { // Optional link, uses <a> tag
    type: String,
  },
  to: { // Optional route, uses <RouterLink> tag
    type: [String, Object],
  },
  button: {
    type: Boolean,
    default: false,
  },
  color: { // Named tag background color
    type: String,
    default: 'default',
  },
  icon: { // The main, optional tag icon (left-sided)
    type: String,
  },
  iconAfter: { // Is the icon displayed at the right of the text?
    type: Boolean,
    default: false,
  },
  bool: { // Is the Tag a boolean value (used for KeyValue)
    type: Boolean,
    default: false,
  },
  boolTrue: { // The truthiness of the boolean Tag (needs 'bool' prop to be set to true)
    type: Boolean,
    default: false,
  },
})

function getTag() {
  if (props.href) {
    return 'a'
  }
  if (props.to) {
    return 'router-link'
  }
  if (props.button) {
    return 'button'
  }
  return 'div'
}

</script>

<template>
  <component
    :is="getTag()"
    :href="href"
    :to="to"
    :type="getTag() === 'button' ? 'button' : undefined"
    class="tag"
    :class="`
      bg-${color}
      ${button ? 'tag--btn' : ''}
      ${(href || to) ? 'tag--link' : ''}
      ${iconAfter ? 'tag--icon-after' : ''}
      ${bool ? 'tag--bool' : ''}
      ${bool && boolTrue ? 'tag--bool-true' : ''}
    `">
    <SvgIcon
      class="tag-icon"
      :name="bool ? 'dot' : icon"
      size="xxs"
      v-if="icon || bool"
    />
    <!-- <div v-if="text && icon && button" class="tag-separator"></div> -->
    <span v-if="text" class="tag-text">{{ text }}</span>
    <slot>
    </slot>
  </component>
</template>

<style lang="scss" scoped>
/* TAG */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/base/tools";
@use "/src/assets/scss/lib/base/shadows";

.tag {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  max-width: 20rem;
  min-height: $tag-min-height;
  padding: $tag-vertical-padding $tag-horizontal-padding;
  border-radius: $border-radius-base;
  border: none;
  box-shadow: $shadow-light;
  transition: all 0.25s;

  &.bg-default {
    background-color: var(--color-tag-bg);
    color: var(--color-tag);
  }

  &.tag--btn,
  &.tag--link {
    max-width: 30rem;
    min-height: $tag-min-height-btn;
    padding: $tag-vertical-padding-btn $tag-horizontal-padding-btn;
    background-color: var(--color-tag-btn-bg);
    color: var(--color-tag-btn);
    cursor: pointer;

    > .icon {
      @include tools.size(1.6rem);
    }

    @include tools.hocus() {
      &.bg-default {
        background-color: var(--color-tag-btn-hover-bg);
        color: var(--color-tag-btn-hover);
      }
    }
  }

  &.tag--btn {
    &:disabled {
      background-color: var(--color-tag-btn-bg-disabled);
      color: var(--color-tag-btn-disabled);
      cursor: not-allowed;

      @include tools.hocus() {
        background-color: var(--color-tag-btn-bg-disabled);
        color: var(--color-tag-btn-disabled);
      }
    }
  }

  &.tag--link {
 }

  &.tag--icon-after {
    flex-direction: row-reverse;
  }

  &.tag--bool {
    background-color: transparent;
    color: var(--color-body-base);
    border: 1px solid var(--color-outline);
    box-shadow: none;

    > .icon {
      @include tools.size(1.6rem);
      @include tools.h-margin(-0.3rem); // Dot icon is visually small, so we reduce surrounding space
      color: var(--color-error);
    }

    &.tag--bool-true {
      > .icon {
        color: var(--color-success-dark);
      }
    }
  }
}

.tag-text {
  flex-grow: 1;
  text-align: center;
  white-space: nowrap;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  font-size: $font-size-small;
}

.tag-icon {
  flex-shrink: 0;
  display: block;
}

.tag-separator {
  position: relative;
  align-self: stretch;
  @include tools.h-padding(0.2rem);

  &::after {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate3d(-50%, -50%, 0);
    width: 1px;
    height: 1.2rem;
    background-color: currentColor;
  }
}
</style>
