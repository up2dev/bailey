<script setup>
import Modal from "@/components/layout/Modal.vue"
import Cookies from "js-cookie"
import { inject, ref, onMounted, onUnmounted } from "vue"
import { useAuthStore } from "@/stores/auth"
const { emitter } = inject("helpers")

const authStore = useAuthStore()

const refreshModal = ref(false)
const checkTokenInterval = ref(null)
const refreshModalTimeOut = ref(null)

const refreshInterval = parseInt(import.meta.env.VITE_REFRESH_INTERVAL_SECOND) * 1000

function checkToken() {
  checkTokenInterval.value = setInterval(() => {
    if (authStore.isAuthenticated) {
      const now = new Date()
      if (Cookies.get(import.meta.env.VITE_COOKIES_NAME)) {
        let utapp = JSON.parse(Cookies.get(import.meta.env.VITE_COOKIES_NAME))
        if (new Date(utapp.tokenExpireAt) - now.getTime() <= 900000) {
          //15min
          if (
            parseInt(import.meta.env.VITE_MAX_REFRESH) > 0 &&
            utapp.tokenRefreshed > parseInt(import.meta.env.VITE_MAX_REFRESH)
          ) {
            logout()
          } else if (utapp.tokenRefreshed < parseInt(import.meta.env.VITE_REFRESH_BEFOR_ALERT)) {
            refresh()
          } else {
            refreshModal.value = true
            refreshModalTimeOut.value = setTimeout(() => {
              logout()
            }, 30000)
          }
        }
      }
    }
  }, refreshInterval)
}

onMounted(() => {
  checkToken()
})

onUnmounted(() => {
  resetInterval()
})

function logout() {
  resetInterval()
  refreshModal.value = false
  authStore.logout()
}

async function refresh() {
  emitter.emit("loader-global", { status: "loading" })

  await authStore.refreshToken()
  resetInterval()
  checkToken()

  emitter.emit("loader-global", { status: "loaded" })
  refreshModal.value = false
}

function resetInterval() {
  clearInterval(checkTokenInterval.value)
  clearInterval(refreshModalTimeOut.value)
  checkTokenInterval.value = null
  refreshModalTimeOut.value = null
}
</script>

<template>
  <Modal :title="$t('global.misc.information')" :active="refreshModal" size="sm">
    <template v-slot:modal-body>
      <div v-html="$t('refreshToken.text')"></div>
    </template>
    <template v-slot:modal-footer>
      <Btn :text="$t('actions.logout')" action="alt" @click="logout()" />
      <Btn :text="$t('actions.extend')" action="main" @click="refresh()" />
    </template>
  </Modal>
</template>
