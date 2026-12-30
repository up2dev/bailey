<script setup>
import Logo from "@/components/base/Logo.vue"
import MainMenu from "@/components/menu/MainMenu.vue"
import AdminMenu from "@/components/menu/AdminMenu.vue"
import AutoMenu from "@/components/menu/AutoMenu.vue"
import DemoMenu from "@/components/menu/DemoMenu.vue"

defineProps({
  isMenuOpen: { type: Boolean, default: false },
})

defineEmits(["toggle-menu"])

const hasAutoMenu = import.meta.env.VITE_USE_STRUCTURE_AUTOMENU_ENABLED === "true"
const appName = import.meta.env.VITE_APP_NAME
const version = APP_VERSION.app_version
</script>

<template>
  <aside class="page-aside">
    <div class="page-aside-header">
      <Logo desktop always-visible />

      <div class="header-hamburger">
        <Btn
          action="icon"
          :icon="isMenuOpen ? 'close' : 'menu'"
          :aria-label="$t('actions.menu')"
          :aria-expanded="isMenuOpen"
          @click="$emit('toggle-menu')"
        />
      </div>
    </div>

    <div class="page-aside-body">
      <MainMenu />
      <AdminMenu />
      <DemoMenu />
      <AutoMenu v-if="hasAutoMenu" />
    </div>

    <div class="page-aside-footer">{{ appName }} v{{ version }}</div>
  </aside>
</template>
