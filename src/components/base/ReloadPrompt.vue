<script setup>
import Modal from '@/components/layout/Modal.vue'
import { useRegisterSW } from 'virtual:pwa-register/vue'
import { ref, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const updateModal = ref(true)
const updateInterval = parseInt(import.meta.env.VITE_UPDATE_INTERVAL_SECOND) * 1000

const { needRefresh, updateServiceWorker } = useRegisterSW({
  onRegistered(registration) {
    if (registration) setInterval(() => registration.update(), updateInterval)
  },
})

if (needRefresh.value && !authStore.isAuthenticated) {
  updateModal.value = false
  await updateApp()
}

watch(needRefresh, async (refresh) => {
  if (refresh && !authStore.isAuthenticated) {
    updateModal.value = false
    await updateApp()
  }
})

async function updateApp() {
  updateServiceWorker(true)
}

</script>

<template>
  <Modal :title="$t('global.misc.information')"  :active="needRefresh && updateModal" size="sm" @modal-close="updateModal = false">
    <template v-slot:modal-body>
      <div v-html="$t('reloadPrompt.text')"></div>
    </template>
    <template v-slot:modal-footer>
      <Btn :text="$t('reloadPrompt.updateNow')" action="main" @click="updateApp()" />
    </template>
  </Modal>
</template>
