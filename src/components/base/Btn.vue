<script setup>
const iconSizes = {
  xs: "xxs",
  sm: "xxs",
  default: "xs", // Default btn's icon size
  lg: "sm", // Default icon size
  xl: "md",
}

const props = defineProps({
  text: {
    type: [String, Number],
  },
  action: {
    type: String,
  },
  size: {
    type: String,
  },
  block: {
    type: Boolean,
    default: false,
  },
  wrap: {
    type: Boolean,
    default: false,
  },
  icon: {
    type: String,
  },
  iconAfter: {
    type: Boolean,
    default: false,
  },
  iconSize: {
    type: String,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  href: {
    type: String,
  },
  to: {
    type: [String, Object],
  },
  btnType: {
    type: String,
    default: "button",
  },
  loader: {
    type: Boolean,
    default: false,
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

function getTag() {
  if (props.href) {
    return "a"
  } else if (props.to) {
    return "router-link"
  } else {
    return "button"
  }
}

function getLinkAttrs() {
  if (props.href) {
    return { href: props.href }
  } else if (props.to) {
    return { to: props.to }
  } else {
    return {}
  }
}

function getIconSize() {
  if (props.iconSize) {
    return props.iconSize
  } else if (props.size && props.size in iconSizes) {
    return iconSizes[props.size]
  } else {
    return iconSizes.default
  }
}
</script>

<template>
  <component
    :is="getTag()"
    v-bind="getLinkAttrs()"
    class="btn"
    :class="{
      [`btn-action-${action}`]: action,
      [`btn-${size}`]: size,
      'btn-block': block,
      'btn-wrap': wrap,
      'btn-loader': loader,
      'btn-loading': loading,
    }"
    :disabled="disabled || loading"
    :type="btnType"
  >
    <SvgIcon v-if="icon && !iconAfter" :name="icon" :size="getIconSize()" />
    <span v-if="text">{{ text }}</span>
    <SvgIcon v-if="icon && iconAfter" :name="icon" :size="getIconSize()" />

    <slot></slot>
  </component>
</template>

<style lang="scss" scoped>
/* BTN */

@use "sass:color";
@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/layout/breakpoints" as *;
@use "/src/assets/scss/lib/base/tools";
@use "/src/assets/scss/lib/base/shadows";

@mixin btn($mods: "") {
  @each $mod in $mods {
    // BASE

    @if $mod == "" {
      position: relative;
      display: inline-flex;
      vertical-align: top;
      justify-content: center;
      align-items: center;
      gap: $gutter-quarter;
      line-height: 1;
      text-align: center;
      white-space: nowrap;
      text-transform: $btn-text-transform;
      font-weight: $btn-font-weight;
      touch-action: manipulation;
      cursor: pointer;
      background-image: none; // Reset unusual Firefox-on-Android default style; see https://github.com/necolas/normalize.css/issues/214
      @include tools.v-padding($btn-md-v-padding);
      @include tools.h-padding($btn-md-h-padding);
      min-height: $btn-md-height;
      border: none;
      border-radius: $btn-border-radius;
      background-color: transparent;
      color: var(--color-body-base);
      outline: none; // Reset links default focus style
      transition: all 0.25s;
      transition: transform 0;
      box-shadow: $btn-shadow;

      &:not(:disabled) {
        @include tools.hocus {
          box-shadow: $btn-shadow-active;
        }
      }

      &:active {
        transform: translate3d(1px, 1px, 0);
        box-shadow: none !important;
      }

      &:disabled {
        @include shadows.shadow(0);
        opacity: 0.5;
        cursor: not-allowed;
      }
    }

    // LAYOUT

    @else if $mod == "block" {
      display: flex;
      width: 100%;
    }

    @else if $mod == "wrap" {
      white-space: normal !important;
    }

    // SIZES

    @else if $mod == "xs" {
      @include tools.v-padding($btn-xs-v-padding);
      @include tools.h-padding($btn-xs-h-padding);
      min-height: $btn-xs-height;
      font-size: $font-size-small;
    } @else if $mod == "sm" {
      @include tools.v-padding($btn-sm-v-padding);
      @include tools.h-padding($btn-sm-h-padding);
      min-height: $btn-sm-height;
      font-size: $font-size-small;
    } @else if $mod == "lg" {
      @include tools.v-padding($btn-lg-v-padding);
      @include tools.h-padding($btn-lg-h-padding);
      min-height: $btn-lg-height;
      font-size: $font-size-big;
    } @else if $mod == "xl" {
      @include tools.v-padding($btn-xl-v-padding);
      @include tools.h-padding($btn-xl-h-padding);
      min-height: $btn-xl-height;
      font-size: $font-size-bigger;
    }

    // HOLLOW

    @else if $mod == "hollow" {
      background-color: transparent;
      border: $btn-border-size-hollow solid;
      @include tools.v-padding(calc(#{$btn-md-v-padding} - #{$btn-border-size-hollow}));
      @include tools.h-padding(calc(#{$btn-md-h-padding} - #{$btn-border-size-hollow}));

      &.btn-xs {
        @include tools.v-padding(calc(#{$btn-xs-v-padding} - #{$btn-border-size-hollow}));
        @include tools.h-padding(calc(#{$btn-xs-h-padding} - #{$btn-border-size-hollow}));
      }

      &.btn-sm {
        @include tools.v-padding(calc(#{$btn-sm-v-padding} - #{$btn-border-size-hollow}));
        @include tools.h-padding(calc(#{$btn-sm-h-padding} - #{$btn-border-size-hollow}));
      }

      &.btn-lg {
        @include tools.v-padding(calc(#{$btn-lg-v-padding} - #{$btn-border-size-hollow}));
        @include tools.h-padding(calc(#{$btn-lg-h-padding} - #{$btn-border-size-hollow}));
      }

      &.btn-xl {
        @include tools.v-padding(calc(#{$btn-xl-v-padding} - #{$btn-border-size-hollow}));
        @include tools.h-padding(calc(#{$btn-xl-h-padding} - #{$btn-border-size-hollow}));
      }
    } @else {
      @error '@mixin btn(): unknown modifier #{$mod}!';
    }
  }
}

// ACTION BUTTONS

@mixin btn-action($action: "main") {
  // MAIN BUTTON
  @if $action == "main" {
      background-color: var(--color-primary);
      color: white;
      color: contrast-color(var(--color-primary));

      &:not(:disabled) {
        @include tools.hocus() {
          @if is-color-light(var(--color-primary)) {
            background-color: var(--color-primary-lighty); // Hacked!
          } @else {
            background-color: var(--color-primary-lighty);
          }

          color: white;
          color: contrast-color(var(--color-primary));
        }
      }

      &:disabled {
      opacity: 1;
      color: var(--color-white);
      background-color: var(--color-gray-lighty);
    }

    // ALT BUTTON
  } @else if $action == "alt" {
    @include btn("hollow");
    color: var(--color-gray-dark);
    border-color: var(--color-gray);
    box-shadow: none;

    &:disabled {
      opacity: 1;
      color: var(--color-gray-lighty);
      background-color: transparent;
      border-color: var(--color-gray-lighty);
    }

    &:not(:disabled) {
      @include tools.hocus() {
        color: var(--color-primary);
        border-color: var(--color-primary);
        background-color: transparent;
      }
    }

    // OTHER BUTTON
  } @else if $action == "other" {
    color: var(--color-primary);
    background-color: var(--color-primary-lightest);

    &:disabled {
      opacity: 1;
      color: var(--color-gray);
      background-color: var(--color-gray-light);
      border-color: var(--color-outline-light);
    }

    &:not(:disabled) {
      @include tools.hocus() {
        color: var(--color-primary-dark);
        background-color: var(--color-primary-lighter);
      }
    }

    // IMPORTANT BUTTON
  } @else if $action == "important" {
    color: var(--color-error-darker);
    background-color: var(--color-error-lighter);

    &:disabled {
      opacity: 1;
      color: var(--color-gray);
      background-color: var(--color-gray-light);
    }

    &:not(:disabled) {
      @include tools.hocus() {
        color: var(--color-btn-important-hover);
        background-color: var(--color-btn-important-hover-bg);
      }
    }

    // TEXT BUTTON
  } @else if $action == "text" {
    color: var(--color-gray-dark);
    box-shadow: none;

    &:disabled {
      opacity: 1;
      color: var(--color-gray);
    }

    &:not(:disabled) {
      @include tools.hocus() {
        color: var(--color-gray-darker);
        background-color: var(--color-gray-lighter);
        box-shadow: none;
      }
    }

    // CUSTOM-1 BUTTON
  } @else if $action == "custom-1" {
    // Misc-1 button's height depends on input's height
    // It must fit inside of the input, with 1px (border) + 1px (padding) room
    $btn-custom-1-room: 2 * 0.1rem;
    min-height: calc($input-height-base - 2 * $btn-custom-1-room);
    @include tools.v-padding(calc($btn-md-v-padding - $btn-custom-1-room));

    color: var(--color-gray-darky);
    background-color: var(--color-gray-lightest);
    border: 1px solid var(--color-outline);
    box-shadow: none;

    &:disabled {
      opacity: 1;
      color: var(--color-gray);
      background-color: var(--color-gray-lightest);
      border-color: var(--color-outline);
    }

    &:not(:disabled) {
      @include tools.hocus() {
        color: var(--color-gray-darker);
        background-color: var(--color-gray-lighty);
        border-color: currentColor;
      }
    }

    // CUSTOM-2 BUTTON
  } @else if $action == "custom-2" {
    color: var(--color-gray-dark);
    background-color: var(--color-white);
    border: 1px solid var(--color-outline-light);
    padding: calc(($btn-md-height - $icon-size-base) / 2 - $btn-border-size-hollow);
    min-width: $btn-md-height; // Square at least

    @include bp($bp-tablet) {
      @include tools.h-padding($btn-md-h-padding - 0.4rem);
    }

    &:disabled {
      opacity: 1;
      color: var(--color-gray-lighty);
      border-color: currentColor;

      :deep(.user-avatar),
      :deep(.flag) {
        opacity: 0.4;
      }
    }

    &:not(:disabled) {
      @include tools.hocus() {
        color: var(--color-primary);
        border-color: currentColor;
      }

      .v-popper--shown > & {
        color: var(--color-primary);
        border-color: currentColor;
      }
    }

    // ICON BUTTON
  } @else if $action == "icon" {
    padding: calc(($btn-md-height - $icon-size-base) / 2 - $btn-border-size-hollow);
    border: 1px solid var(--color-outline-light);
    background-color: var(--color-white);
    color: var(--color-primary);

    &:disabled {
      opacity: 1;
      color: var(--color-gray);
      border-color: var(--color-outline-light);
    }

    &:not(:disabled) {
      @include tools.hocus() {
        background-color: var(--color-primary);
        color: var(--color-white);
        border-color: var(--color-primary);
      }
    }

    > .icon {
      @include tools.size($icon-size-base);
    }

    // TOOL BUTTON
  } @else if $action == "tool" {
    @include btn("sm");
    @include tools.h-padding($btn-sm-v-padding);
    color: var(--color-gray-darky);
    background-color: transparent;
    box-shadow: none;

    &:disabled {
      opacity: 1;
      color: var(--color-gray-lighty);
    }

    &:not(:disabled) {
      @include tools.hocus() {
        background-color: var(--color-gray-light);
        color: var(--color-primary);
        box-shadow: none;
      }
    }
  }
}

////////////////////////////////////////////////////////////////////////////////
// BUTTON CLASSES

.btn { @include btn(); }

// BUTTON ACTIONS

.btn-action-main { @include btn-action("main"); }
.btn-action-alt { @include btn-action("alt"); }
.btn-action-other { @include btn-action("other"); }
.btn-action-important { @include btn-action("important"); }
.btn-action-text { @include btn-action("text"); }
.btn-action-custom-1 { @include btn-action("custom-1"); }
.btn-action-custom-2 { @include btn-action("custom-2"); }
.btn-action-icon { @include btn-action("icon"); }
.btn-action-tool { @include btn-action("tool"); }

// BUTTON SIZES

.btn-xs { @include btn("xs"); }
.btn-sm { @include btn("sm"); }
.btn-lg { @include btn("lg"); }
.btn-xl { @include btn("xl"); }

// BUTTONS LAYOUT

.btn-block { @include btn("block"); }
.btn-wrap { @include btn("wrap"); }


// ICONS IN BUTTONS

.btn {
  .icon {
    // Prevents icon shrink with .btn-wrap and long content
    flex-shrink: 0;
  }
}

// LINKS AS BUTTON

a.btn {
  text-decoration: none;
}

// LOADING BUTTON (spinning icon)

.btn.btn-loader:not(.btn-loading) {
  .icon {
    display: none;
  }
}

.btn.btn-loading {
  .icon {
    animation: icon-rotation 1.5s infinite linear;
  }
}

@keyframes icon-rotation {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

// FROM OTHER COMPONENTS

// Forms buttons

// Specificity overrides
input[type="submit"],
input[type="reset"],
input[type="button"] {
  &.btn-block {
    width: 100%;
  }
}

// Submit button

input[type="submit"],
button[type="submit"] {
  @include btn();
  @include btn-action("main");
}
</style>
