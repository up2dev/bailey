<script setup>
import { onMounted } from 'vue'

defineProps({
  tabs: {
    type: Array,
    required: true,
  },
  skin: {
    type: String,
    default: 'default',
  },
})

function scrollToActive() {
  const $tabs = document.querySelector('.tabs')
  const $activeTab = document.querySelector('.tabs .router-link-exact-active')

  if ($tabs && $activeTab) {
    $tabs.scrollTo({
      top: 0,
      left: ($activeTab.offsetLeft - ($tabs.offsetWidth - $activeTab.offsetWidth) / 2),
      behavior: 'smooth',
    })
  }
}

onMounted(() => {
  scrollToActive()
})
</script>

<template>
  <div class="tabs" :class="`tabs--skin-${skin}`">
    <ul>
      <li v-for="(tab, i) in tabs" :key="i">
        <!-- label : nom d'un onglet qui n'a qu'une icône -->
        <router-link
          :to="{ name: tab.routeName, params: tab.params }"
          :title="tab.text ?? tab.label"
          :aria-label="tab.text ?? tab.label"
          @click="scrollToActive()"
        >
          <SvgIcon :name="tab.icon" v-if="tab.icon" />
          <span v-if="tab.text">{{ tab.text }}</span>
        </router-link>
      </li>
    </ul>
  </div>
</template>

<style lang="scss" scoped>
// TABS

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/layout/breakpoints" as *;
@use "/src/assets/scss/lib/base/tools";
@use "/src/assets/scss/lib/base/shadows";
@use "/src/assets/scss/lib/layout/scrollbars";
@use "/src/assets/scss/lib/components/type";

$bp-desktop-tabs: 'xl';

@mixin active-item {
  color: var(--color-tabs-active);
  position: relative;

  &::after {
    opacity: 1;
    transform: scaleY(1);

    @include bp($bp-desktop-tabs) {
      display: none;
    }
  }

  @include bp($bp-desktop-tabs) {
    position: initial;
    background-color: var(--color-body-base-bg);
    border-color: var(--color-tabs-active-outline);
    border-radius: $border-radius-base;
  }
}

.tabs {
  ul {
    @include type.reset-list();
  }
}

// DEFAULT SKIN

.tabs--skin-default {
  overflow-x: auto;
  @include scrollbars.custom-scrollbar($display: none); // Completely hide the scrollbar

  @include bp($bp-desktop-tabs) {
    display: inline-block;
    background-color: var(--color-tabs-bg);
    box-shadow: inset 1px 1px var(--color-tabs-outline), inset -1px -1px var(--color-tabs-outline);
    border-radius: $border-radius-base;
    max-width: 100%;
  }

  ul {
    display: flex;

    @include bp($bp-desktop-tabs) {
      display: inline-flex;
      max-width: 100%;
    }
  }

  li {
    max-width: 30rem;
    flex-shrink: 0;

    @include bp($bp-desktop-tabs) {
      flex-shrink: 1;
    }
  }

  a {
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: $gutter-eighth;
    padding: 1rem $gutter-half;
    color: var(--color-tabs);
    font-weight: 500;
    line-height: $line-height-small;
    text-decoration: none;

    @include bp($bp-desktop-tabs) {
      border: 1px solid transparent;
    }

    > span {
      max-width: 100%;

      @include bp($bp-desktop-tabs, true) {
        @include tools.text-truncate();
      }
    }

    > .icon {
      flex-shrink: 0;
    }

    @include tools.hocus() {
      opacity: 1;
      color: var(--color-tabs-hover);
    }

    &::after {
      content: "";
      position: absolute;
      display: block;
      width: 100%;
      height: $gutter-eighth;
      bottom: 0;
      left: 0;
      background-color: currentColor;
      transform-origin: 50% 100%;
      opacity: 0;
      transform: scaleY(0);
      transition: 0.25s
    }

    &.router-link-exact-active {
      @include active-item();
    }
  }

  &.tabs--with-sub-tabs {
    a.router-link-active {
      @include active-item();
    }
  }

  &.tabs--block-icons {
    a {
      justify-content: flex-end;
      text-align: center;

      @include bp($bp-desktop-tabs) {
        justify-content: flex-start;
      }
    }
  }

  &.tabs--inline-icons {
    a {
      flex-direction: row;
      gap: $gutter-quarter;
    }
  }
}


// BASIC SKIN

.tabs--skin-basic {
  display: inline-flex;
  padding: $gutter-eighth;
  background-color: var(--color-tabs-basic-bg);
  border-radius: 1rem;

  ul {
    display: flex;
    flex-wrap: wrap;
    gap: $gutter-eighth;
  }

  a {
    display: block;
    padding: ($gutter-eighth * 1.5) ($gutter-quarter * 1.5);
    border-radius: $border-radius-lg;
    text-decoration: none;
    color: var(--color-tabs-basic);
    font-weight: $font-weight-fat;
    transition: all 0.125s;

    @include tools.hocus() {
      background-color: var(--color-tabs-basic-hover-bg);
    }

    &.router-link-active {
      background-color: var(--color-tabs-basic-active-bg);
      color: white;
      color: contrast-color(var(--color-tabs-basic-active-bg));
      @include shadows.shadow(1);

      @include tools.hocus() {
        background-color: var(--color-tabs-basic-active-hover-bg);
      }
    }
  }
}
</style>
