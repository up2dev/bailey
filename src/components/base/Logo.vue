<script setup>
const logoSizes = {
  mobile: {
    width: "36",
    height: "36",
  },
  tablet: {
    width: "144",
    height: "36",
  },
  desktop: {
    width: "144",
    height: "36",
  },
  auth: {
    height: "60",
  },
}

const appName = import.meta.env.VITE_APP_NAME

const props = defineProps({
  mobile: {
    type: Boolean,
    default: false,
  },
  tablet: {
    type: Boolean,
    default: false,
  },
  desktop: {
    type: Boolean,
    default: false,
  },
  alwaysVisible: {
    type: Boolean,
    default: false,
  },
  noLink: {
    type: Boolean,
    default: false,
  },
  auth: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <component
    class="logo-container"
    :is="props.noLink ? 'div' : 'router-link'"
    :to="props.noLink ? null : { name: 'home' }"
    :rel="props.noLink ? null : 'home'"
    :role="props.noLink ? 'img' : null"
    :aria-label="appName"
  >
    <template v-for="size in ['mobile', 'tablet', 'desktop']" :key="size">
      <template v-if="props[size]">
        <template v-for="theme in ['light', 'dark']" :key="theme">

          <svg
            class="logo"
            aria-hidden="true"
            :class="`
              logo--${size}
              logo--${theme}
              ${props.alwaysVisible ? 'logo--always-visible' : ''}
              ${props.auth ? 'logo--auth' : ''}
            `"
            :viewBox="`0 0 ${logoSizes[size].width} ${logoSizes[size].height}`"
          >
            <use :xlink:href="`#logo-${size}-${theme}`"></use>
          </svg>

        </template>
      </template>
    </template>
  </component>
</template>

<style lang="scss" scoped>
/* LOGO */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/layout/breakpoints" as *;
@use "/src/assets/scss/lib/base/tools";
@use "/src/assets/scss/themes" as *;

// CONTAINER

.logo-container {
  color: inherit;

  @include tools.hocus() {
    color: inherit;
  }
}

// LOGO COLORS

.logo {
  fill: currentColor; // Dynamic logo color

  @include theme(light) { &.logo--dark { display: none; } }
  @include theme(dark) { &.logo--light { display: none; } }
}


// LOGO SIZE AND VISIBILITY

.logo--mobile {
  height: v-bind('logoSizes.mobile.height + "px"');

  &:not(.logo--always-visible) {
    @include bp($bp-tablet) { display: none; }
  }
}

.logo--tablet {
  height: v-bind('logoSizes.tablet.height + "px"');

  &:not(.logo--always-visible) {
    display: none;
    @include bp($bp-tablet) { display: initial; }
    @include bp($bp-desktop) { display: none; }
  }
}

.logo--desktop {
  height: v-bind('logoSizes.desktop.height + "px"');

  &:not(.logo--always-visible) {
    display: none;
    @include bp($bp-desktop) { display: initial; }
  }
}

.logo--auth {
  @include bp('xs') {
    height: v-bind('logoSizes.auth.height + "px"');
  }
}
</style>
