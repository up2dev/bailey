<script setup>
import PageHeader from "@/components/layout/PageHeader.vue"
import PageAside from "@/components/layout/PageAside.vue"
import PageContent from "@/components/layout/PageContent.vue"
import PagePanel from "@/components/layout/PagePanel.vue"
import Overlay from "@/components/layout/Overlay.vue"
import Alerts from "@/components/layout/Alerts.vue"
import DebugZone from "@/components/layout/DebugZone.vue"
import ErrorModal from "@/components/base/ErrorModal.vue"
import RefreshToken from "@/components/base/RefreshToken.vue"
import ReloadPrompt from "@/components/base/ReloadPrompt.vue"

import { computed } from "vue"
import { useRoute, RouterView } from "vue-router"
import { useAuthStore } from "@/stores/auth"
import { usePageState } from "@/components/layout/usePageState"

const route = useRoute()
const authStore = useAuthStore()
const { state, toggleMenu, toggleAi } = usePageState()

const hasDebug = import.meta.env.DEV
const hasRefreshToken = import.meta.env.VITE_ACTIVE_REFRESH_MODAL === "true"

// Mise en page demandée par la route (`meta.layout`) : une valeur ou une liste
const pageLayout = computed(() => [].concat(route.meta.layout?.page ?? (authStore.isAuthenticated ? "default" : "only-site-body")))
const contentLayout = computed(() => [].concat(route.meta.layout?.content ?? "default"))

const hasPageZone = (zone) => !pageLayout.value.includes("only-content") && !pageLayout.value.includes(`no-${zone}`)
const hasContentZone = (zone) => !contentLayout.value.includes("only-body") && !contentLayout.value.includes(`no-${zone}`)

const appClasses = computed(() => [
  ...pageLayout.value.map((layout) => `page-layout--${layout}`),
  ...contentLayout.value.map((layout) => `content-layout--${layout}`),
  `page-route--${route.name}`,
  "has-sticky-header",
  "has-sticky-aside",
  authStore.isAuthenticated ? "is-logged-in" : "is-logged-out",
  state.hasMobileMenu ? "has-mobile-menu" : "has-desktop-menu",
  {
    "has-debug": hasDebug,
    "has-overlay": state.hasOverlay,
    "has-loader": state.hasLoader,
    "has-scrolled-down": state.hasScrolledDown,
    "is-scrolling-down": state.scrollDirection === "down",
    "is-scrolling-up": state.scrollDirection === "up",
    "is-panel-menu-open": state.isMenuOpen,
    "is-panel-ai-open": state.isAiOpen,
  },
])
</script>

<template>
  <div class="app-wrapper" :class="appClasses">
    <div class="page-wrapper">
      <PageHeader
        v-if="hasPageZone('header')"
        :has-aside="hasPageZone('aside')"
        :is-menu-open="state.isMenuOpen"
        @toggle-menu="toggleMenu"
        @toggle-ai="toggleAi"
      />
      <PageAside v-if="hasPageZone('aside')" :is-menu-open="state.isMenuOpen" @toggle-menu="toggleMenu" />

      <PageContent :has-header="hasContentZone('header')" :has-footer="hasContentZone('footer')">
        <Suspense>
          <RouterView />
        </Suspense>
      </PageContent>
    </div>

    <PagePanel :is-open="state.isAiOpen" />
    <Loader global />
    <Overlay />
    <div id="teleport-modal" />
    <ErrorModal />
    <Alerts />
    <RefreshToken v-if="hasRefreshToken" />
    <Suspense>
      <ReloadPrompt />
    </Suspense>
    <DebugZone v-if="hasDebug" />
  </div>
</template>

<style lang="scss">
@use "/src/assets/scss/main.scss";
</style>
