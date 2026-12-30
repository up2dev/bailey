import { ref, onBeforeUnmount } from "vue"

// Délai d'attente entre deux renvois de code
export function useResendCooldown(delay = 60) {
  const resendCooldown = ref(0)
  let cooldownTimer = null

  function stopCooldown() {
    clearInterval(cooldownTimer)
    cooldownTimer = null
    resendCooldown.value = 0
  }

  function startCooldown() {
    stopCooldown()
    resendCooldown.value = delay
    cooldownTimer = setInterval(() => {
      resendCooldown.value = resendCooldown.value - 1
      if (resendCooldown.value <= 0) {
        stopCooldown()
      }
    }, 1000)
  }

  onBeforeUnmount(stopCooldown)

  return { resendCooldown, startCooldown, stopCooldown }
}
