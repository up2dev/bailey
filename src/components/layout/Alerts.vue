<script setup>
import Alert from '@/components/base/Alert.vue'
import { ref, inject } from 'vue'

const { emitter } = inject('helpers')
emitter.on('alert', addAlert)
emitter.on('alert-close', ({ id }) => removeAlert(alerts.value.find((alert) => alert.id === id)))

const alertDefaultDuration = 3000 // In milliseconds
const alerts = ref([])

// Find a free alert ID
function getNextID() {
  let id = 0
  let found = false
  /* eslint no-loop-func: 0 */
  while (!found) {
    if (alerts.value.filter((alert) => alert.id === id).length > 0) {
      id += 1
    } else {
      found = true
    }
  }
  return id
}

// Create a new alert in the list
function addAlert(alert) {
  const nextID = getNextID()
  const duration = alert.duration || alertDefaultDuration

  alerts.value.push({
    id: nextID,
    type: alert.type,
    content: alert.content,
    duration: duration,
    hiding: false,
  })

  const added = alerts.value.at(-1)
  window.setTimeout(() => {
    removeAlert(added)
  }, duration)
}

// Delete an alert (by reference: IDs are reused)
function removeAlert(alert) {
  if (!alert || alert.hiding) return

  alert.hiding = true
  window.setTimeout(() => {
    alerts.value = alerts.value.filter((item) => item !== alert)
  }, 1000)
}
</script>

<template>
  <div class="alerts">
    <Container>
      <div class="alerts-container">

        <Alert v-for="alert in alerts"
          :key="alert.id"
          :id="alert.id"
          :type="alert.type"
          :content="alert.content"
          :duration="alert.duration"
          :hiding="alert.hiding"
        />

      </div>
    </Container>
  </div>
</template>

<style lang="scss" scoped>
/* ALERTS */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/layout/breakpoints" as *;

.alerts {
  position: fixed;
  z-index: $z-index-alert;
  width: 100%;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column-reverse;

  @include bp($bp-tablet) {
    max-width: 80rem;
  }
}

.alerts-container {
  display: flex;
  flex-direction: column;
  gap: $gutter-quarter;
}
</style>
