<script setup>
import Modal from "@/components/layout/Modal.vue"
import KeyValue from "@/components/form/KeyValue.vue"
import { ref, inject } from "vue"
import { useAuthStore } from "@/stores/auth"

const { fetch, emitter } = inject("helpers")

const errorModal = ref(false)
const errorValue = ref("")
const userAgent = navigator.userAgent
const authStore = useAuthStore()

emitter.on("error-handler", async (errorObj) => {
  if (errorObj.error?.isNetworkError) return // Alerte déjà émise par fetch.helper

  if (errorObj.error?.stack) {
    errorValue.value = errorObj.error.stack
  } else {
    errorValue.value = JSON.stringify(errorObj.error)
  }

  if (authStore.isAuthenticated && import.meta.env.VITE_ACTIVE_ERROR_HANDLER_SEND_LOG === "true") {
    try {
      await fetch.post("log", {
        source: "PORTAIL",
        code: "APP-ERROR",
        process: "APP",
        data: {
          stack: errorValue.value,
          rawError: errorObj,
        },
      })
    } catch (error) {
      console.error("POST log", error)
    }
  }

  console.error("Error catch by the handler \n", "Infos: " + errorObj.info, "\r", errorObj.error)

  errorModal.value = true
})

function reloadApp() {
  window.location = "/"
}
</script>

<template>
  <Modal :title="$t('global.misc.information')" :active="errorModal" size="lg" @modal-close="reloadApp">
    <template v-slot:modal-body>
      <p v-html="$t('global.message.errorOccured')"></p>
      <KeyValue :label="$t('actions.errors')" :value="errorValue" />
      <KeyValue :label="$t('global.system.browserVersion')" :value="userAgent" />
    </template>
    <template v-slot:modal-footer>
      <Btn :text="$t('actions.reload')" action="main" @click="reloadApp" />
    </template>
  </Modal>
</template>
