<script setup>
import { defineAsyncComponent } from "vue"
import { useAuthStore } from "@/stores/auth"

defineProps({
  isOpen: { type: Boolean, default: false },
})

const AIChat = defineAsyncComponent(() => import("@/components/ai/AIChat.vue"))

const authStore = useAuthStore()
const hasAgent = import.meta.env.VITE_AGENT_ENABLED === "true"
</script>

<template>
  <aside v-if="hasAgent && authStore.isAuthenticated" class="page-panel" :inert="!isOpen">
    <AIChat :is-open="isOpen" />
  </aside>
</template>
