<script setup>
import MenuItem from '@/components/menu/MenuItem.vue'

import { inject, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { emitter } = inject('helpers')
const { t } = useI18n()
import { hideAllPoppers } from 'floating-vue'

const currentTheme = ref('')

function initTheme() {
  const storedTheme = localStorage.getItem('theme')

  if (storedTheme) {
    if (storedTheme === 'light' || storedTheme === 'dark') {
      currentTheme.value = storedTheme;
    } else {
      currentTheme.value = 'light';
    }
  } else {
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? 'dark' : 'light'
    currentTheme.value = systemTheme;
  }

  switchTheme(currentTheme.value)
}

function switchTheme(newTheme) {
  currentTheme.value = newTheme
  localStorage.setItem('theme', newTheme)
  document.querySelector("body").setAttribute("data-theme", newTheme)
  // Éditeur Markdown (Etch) : suit le thème
  document.querySelector("body").classList.toggle("etch-dark", newTheme === "dark")
  hideAllPoppers()
}

initTheme()

</script>

<template>
  <VDropdown placement="bottom-end" popper-class="header-menu-popper">
    <Btn
      class="btn-theme-switcher"
      action="custom-2"
      @click="emitter.emit('panel-global', {
        name: 'menu',
        action: 'close',
      })"
      v-tooltip="t('themeMenu.themeChange')"
      :aria-label="t('themeMenu.themeChange')"
    >
      <SvgIcon size="sm" :name="`theme-${currentTheme}`" />
    </Btn>
    <template #popper>
      <nav class="menu-nav menu-nav--theme-menu">
        <ul class="menu">
          <template v-for="(theme) in ['light', 'dark'/*, 'system'*/]" :key="theme">
            <MenuItem
              :itemData="{
                label: $t(`themeMenu.${theme}`),
                icon: `theme-${theme}`,
                size: 'lg',
              }"
              @click="switchTheme(theme)"
            />
          </template>
        </ul>
      </nav>
    </template>
  </VDropdown>
</template>

<style lang="scss" scoped>
/* THEME MENU */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/layout/breakpoints" as *;
</style>
