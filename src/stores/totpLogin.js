import { defineStore } from "pinia"
import { ref } from "vue"

// Connexion en attente du second facteur. Pas persisté : le pending_token ne vit que quelques minutes.
export const useTotpLoginStore = defineStore("totpLogin", () => {
  const pendingToken = ref(null)
  const availableMethods = ref([])
  const mode = ref(null) // 'verify' (méthode active) | 'enroll' (activation obligatoire)

  const setChallenge = function (token, methods, newMode) {
    pendingToken.value = token
    availableMethods.value = methods || []
    mode.value = newMode
  }

  const reset = function () {
    pendingToken.value = null
    availableMethods.value = []
    mode.value = null
  }

  return {
    pendingToken,
    availableMethods,
    mode,
    setChallenge,
    reset,
  }
})
