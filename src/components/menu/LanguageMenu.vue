<script setup>
import MenuItem from '@/components/menu/MenuItem.vue'
import SvgFlag from '@/components/base/SvgFlag.vue'

import { inject } from 'vue'
import { useI18n } from 'vue-i18n'

const { emitter } = inject('helpers')
const { t, locale } = useI18n()

const supportedLocales = import.meta.env.VITE_SUPPORTED_LOCALES.split(",")

const switchLanguage = async (newLocale) => {
  locale.value = newLocale
  document.querySelector("html").setAttribute("lang", newLocale)
  window.location = `/${newLocale}`
}
</script>

<template>
  <VDropdown placement="bottom-start" popper-class="header-menu-popper">
    <Btn
      class="btn-lang-switcher btn-lang-switcher--logged-in"
      action="custom-2"
      @click="emitter.emit('panel-global', {
        name: 'menu',
        action: 'close',
      })"
      v-tooltip="t('languageMenu.languageChange')"
    >
      <SvgFlag :locale="locale" size="lg" class="flag--round" />
      <span class="btn-lang-switcher-text">{{ $t(`global.locales.${locale}`) }}</span>
    </Btn>
    <template #popper>
      <nav class="menu-nav menu-nav--lang-menu">
        <ul class="menu">
          <template v-for="(supportedLocale, index) in supportedLocales" :key="`locale-${supportedLocale}`">
            <MenuItem
              :itemData="{
                isLanguage: true,
                locale: supportedLocale,
                size: 'lg',
              }"
              @click="switchLanguage(supportedLocale)"
            />
            <li class="menu-separator" v-if="index < supportedLocales.length - 1"></li>
          </template>
        </ul>
      </nav>
    </template>
  </VDropdown>
</template>

<style lang="scss" scoped>
/* LANGUAGE MENU */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/layout/breakpoints" as *;
@use "/src/assets/scss/lib/base/tools";

.btn-lang-switcher-text {
  @include tools.text-truncate();

  // Hide menu button label on mobile
  @include bp('xs', true) {
    display: none;
  }
}
</style>
