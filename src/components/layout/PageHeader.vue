<script setup>
import Logo from "@/components/base/Logo.vue"
import Breadcrumbs from "@/components/base/Breadcrumbs.vue"
import LanguageMenu from "@/components/menu/LanguageMenu.vue"
import UserMenu from "@/components/menu/UserMenu.vue"
import NotificationsMenu from "@/components/menu/NotificationsMenu.vue"
import ThemeMenu from "@/components/menu/ThemeMenu.vue"
import { useAuthStore } from "@/stores/auth"

const authStore = useAuthStore()

defineProps({
  hasAside: { type: Boolean, default: true },
  isMenuOpen: { type: Boolean, default: false },
})

defineEmits(["toggle-menu", "toggle-ai"])

const hasOnlyOneLocale = import.meta.env.VITE_SUPPORTED_LOCALES.split(",").length === 1
const hasAgent = import.meta.env.VITE_AGENT_ENABLED === "true"
</script>

<template>
  <header class="page-header">
    <div class="page-header-left">
      <div class="header-logo">
        <Logo mobile tablet />
      </div>
      <Logo v-if="!hasAside" desktop />

      <div class="header-hamburger">
        <Btn
          action="icon"
          :icon="isMenuOpen ? 'close' : 'menu'"
          :aria-label="$t('actions.menu')"
          :aria-expanded="isMenuOpen"
          @click="$emit('toggle-menu')"
        />
      </div>

      <div class="header-breadcrumbs">
        <Breadcrumbs />
      </div>
    </div>

    <div class="page-header-center"></div>

    <div class="page-header-right">
      <div v-if="!hasOnlyOneLocale" class="header-lang-menu">
        <LanguageMenu />
      </div>
      <div class="header-user-menu">
        <UserMenu />
      </div>
      <div v-if="authStore.isAuthenticated" class="header-theme-menu">
        <NotificationsMenu />
      </div>
      <div class="header-theme-menu">
        <ThemeMenu />
      </div>
      <Btn
        v-if="hasAgent"
        action="custom-2"
        icon="chat-ai"
        icon-size="md"
        :title="$t('aiChat.title')"
        @click="$emit('toggle-ai')"
      />
    </div>
  </header>
</template>
