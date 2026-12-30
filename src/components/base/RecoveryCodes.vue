<script setup>
import Checkbox from "@/components/form/Checkbox.vue"
import { inject, ref } from "vue"
import { useI18n } from "vue-i18n"

// Codes de secours de la double authentification : l'API ne les renvoie qu'une fois.
const props = defineProps({
  codes: { type: Array, required: true },
})

defineEmits(["continue"])

const { emitter } = inject("helpers")
const { t } = useI18n()

const isKept = ref(false)

async function copy() {
  await navigator.clipboard.writeText(props.codes.join("\n"))
  emitter.emit("alert", { type: "success", content: t("totp.views.recovery.copied") })
}

function download() {
  const url = URL.createObjectURL(new Blob([props.codes.join("\n")], { type: "text/plain" }))
  const link = Object.assign(document.createElement("a"), { href: url, download: "codes-de-secours.txt" })
  link.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <p>{{ $t("totp.views.recovery.intro") }}</p>
  <ul class="recovery-codes">
    <li v-for="code in codes" :key="code">{{ code }}</li>
  </ul>
  <div class="recovery-actions">
    <Btn :text="$t('actions.copy')" icon="copy" action="alt" @click="copy" />
    <Btn :text="$t('actions.download')" icon="download" action="alt" @click="download" />
  </div>
  <p>
    <strong>{{ $t("totp.views.recovery.once") }}</strong>
  </p>
  <Checkbox
    v-model="isKept"
    name="codes_kept"
    :items="[{ id: 1, name: $t('totp.views.recovery.kept') }]"
    :required="false"
    exit-boolean
  />
  <Btn :text="$t('totp.views.recovery.continue')" action="main" block :disabled="!isKept" @click="$emit('continue')" />
</template>

<style lang="scss" scoped>
@use "/src/assets/scss/variables" as *;

.recovery-codes {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: $gutter-quarter $gutter;
  margin: 0 0 $gutter-half;
  padding: $gutter-half;
  list-style: none;
  border: 1px solid var(--color-outline-light);
  border-radius: $border-radius-lg;
  background-color: var(--color-body-surface-bg);
  font-family: $font-family-monospace;
  text-align: center;
}

.recovery-actions {
  display: flex;
  flex-wrap: wrap;
  gap: $gutter-quarter;
  margin-bottom: $gutter-half;
}
</style>
