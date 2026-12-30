<script setup>
import SvgFlag from '@/components/base/SvgFlag.vue'

import { ref, inject } from 'vue'
import { hideAllPoppers } from 'floating-vue'
import { useI18n } from 'vue-i18n'

const { emitter } = inject('helpers')
const { t } = useI18n()

const props = defineProps({
  itemData: Object,
})

const isDropdownOpen = ref(false)

function onMenuItemClick() {
  if (props.itemData.disabled) return

  if (props.itemData.isDropdown) {
    isDropdownOpen.value = !isDropdownOpen.value

  } else if (props.itemData.route) {
    emitter.emit('panel-global', {
      action: 'close',
      name: 'menu',
    })
    hideAllPoppers()

  } else if (props.itemData.isBack && props.itemData.dropdownId) {
    emitter.emit('panel-global', {
      action: 'close-menu-dropdown',
      name: props.itemData.dropdownId,
    })
  }
}

emitter.on('panel-global', (panel) => {
  if (panel.action === 'close-menu-dropdown' && props.itemData.dropdownId) {
    if (panel.name === 'ALL' || panel.name === props.itemData.dropdownId) {
      isDropdownOpen.value = false
    }
  }
})
</script>

<template>
  <li class="menu-item" :class="{
    'menu-item--dropdown-toggle': itemData.isDropdown,
    'menu-item--dropdown-open': isDropdownOpen,
    'menu-item--back': itemData.isBack,
    'menu-item--disabled': itemData.disabled,
    'menu-item--language': itemData.isLanguage,
    'menu-item--size-lg': itemData.size === 'lg',
  }">
    <div class="menu-item-wrapper">
      <component class="menu-item-link"
        :class="{
          'menu-item-link--disabled': itemData.disabled,
          'menu-item-link--forced-active': itemData.active,
        }"
        :is="itemData.isDropdown || itemData.isBack || !itemData.route ? 'button' : 'router-link'"
        :type="itemData.isDropdown || itemData.isBack || !itemData.route ? 'button' : null"
        :to="itemData.route || null"
        :disabled="itemData.disabled || null"
        @click="onMenuItemClick"
      >
        <!-- Language menu item -->
        <template v-if="itemData.isLanguage && itemData.locale">
          <SvgFlag :locale="itemData.locale" size="xxl" class="flag--round" />
          <div class="menu-item-text">
            <span class="menu-item-text-locale menu-item-text-locale--translated">
              {{ t(`global.locales.${itemData.locale}`) }}
            </span>
            <span class="menu-item-text-locale menu-item-text-locale--original">
              ({{ t(`global.locales.${itemData.locale}`, 2) }})
            </span>
          </div>
        </template>

        <!-- Regular menu item -->
        <template v-else>
          <SvgIcon class="menu-item-icon" v-if="itemData.icon" :name="itemData.icon" :class="itemData.iconClass" size="xs" />
          <SvgIcon class="menu-item-icon menu-item-icon--back" v-if="itemData.isBack" name="chevron-left" size="sm" />
          <span class="menu-item-text">{{ itemData.label }}</span>
          <SvgIcon class="menu-item-dropdown-caret" v-if="itemData.isDropdown" name="chevron-right" />
        </template>
      </component>
    </div>
    <slot></slot>
  </li>
</template>

<style lang="scss" scoped>
@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/layout/breakpoints" as *;
@use "/src/assets/scss/lib/base/tools";
@use "/src/assets/scss/lib/components/type";

.menu-item-wrapper {
  position: relative;
}

// LINK

.menu-item-link {
  @include type.reset-button();
  width: 100%;
  position: relative;
  display: flex;
  gap: $gutter-half;
  align-items: center;
  min-height: 4rem;
  @include tools.v-padding($gutter-eighth);
  @include tools.h-padding($gutter-half);
  transition: all 0.25s;

  @include bp($bp-desktop-menu) {
    :deep(.menu) & {
      min-height: 3.6rem;
    }
  }

  > span {
    flex-grow: 1;
    line-height: $line-height-small;
    text-align: left;
  }

  > .icon {
    flex-shrink: 0;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  @include tools.hocus() {
    background-color: var(--color-menu-item-link-hover-bg);
  }

  &.menu-item-link--disabled {
    opacity: 0.4;
    cursor: not-allowed;
    pointer-events: none;

    @include tools.hocus() {
      background-color: transparent !important;
    }
  }
}

// DROPDOWN CARET

.menu-item-dropdown-caret {
  transition: transform 0.25s;

  @include bp($bp-desktop) {
    transform: rotateZ(0.25turn);

    .menu-item--dropdown-open>.menu-item-wrapper>.menu-item-link>& {
      transform: rotateZ(0.75turn);
    }
  }
}

// BACK

.menu-item--back {
  background-color: var(--color-menu-item-back);

  .menu-item-text {
    text-transform: uppercase;
    transform: translateY(0.1rem);
  }

  @include bp($bp-desktop-menu) {
    display: none;
  }
}

// MAIN MENU

.menu-nav--main-menu {
  .menu-item {
    font-weight: $font-weight-fat;

    @include bp($bp-desktop-menu) {
      :deep(> .menu) {
        display: none;
        @include tools.h-margin(- $gutter-half);

        @include bp($bp-desktop-menu) {
          @include tools.h-margin(0);
        }

        .menu-item-icon {
          display: none;
        }

        .menu-item-link {
          margin-left: $gutter;
          width: calc(100% - $gutter);
        }

        .menu-item>.menu {
          .menu-item-link {
            margin-left: $gutter-and-half;
            width: calc(100% - $gutter-and-half);
          }

          .menu-item>.menu .menu-item-link {
            margin-left: $gutter-double;
            width: calc(100% - $gutter-double);
          }
        }
      }

      &.menu-item--dropdown-open {
        :deep(> .menu) {
          display: flex;
        }
      }
    }
  }

  .menu-item-link {
    @include bp($bp-desktop-menu) {
      border-radius: $border-radius-base;
    }

    // @include tools.hocus() {}

    &.router-link-exact-active,
    &.menu-item-link--forced-active {
      color: white;
      color: contrast-color(var(--color-main-menu-item-link-active-bg));
      background-color: var(--color-main-menu-item-link-active-bg);

      @include tools.hocus() {
        background-color: var(--color-main-menu-item-link-active-hover-bg);
      }
    }
  }
}

// BIG ITEM
// (in Language & Theme menus)

.menu-item--size-lg {
  .menu-item-link {
    min-height: 6rem;
  }
}

// Language menu item

.menu-item--language {
  .menu-item-link {
    > .flag {
      flex-shrink: 0;
    }
  }
}

.menu-item-text-locale {
  text-transform: none;
  transition: color 0.25s;

  &.menu-item-text-locale--translated {
    font-weight: $font-weight-fatty;
  }

  &.menu-item-text-locale--original {
    color: var(--color-language-menu-locale-original);

    &::before {
      content: " ";
    }
  }
}
</style>
