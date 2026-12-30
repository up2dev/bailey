<script setup>
import { Sieve } from "@up2dev/sieve"
import "@up2dev/sieve/style.scss"

// Table de destination (v-model:target facultatif)
const target = defineModel("target", { type: [String, Number], default: undefined })

// Les autres props et événements vont directement à Sieve : fields, targets, submit, batch-size, messages, @done
</script>

<template>
  <Sieve v-model:target="target" class="data-import" :locale="$i18n.locale" />
</template>

<style lang="scss" scoped>
/* DATA IMPORT */

@use "/src/assets/scss/themes" as *;

.data-import {
  --sieve-accent: var(--color-primary);
  --sieve-accent-text: var(--color-white);
  --sieve-background: var(--color-input-bg);
  --sieve-surface: var(--color-gray-lighter);
  --sieve-border: var(--color-input-border);
  --sieve-muted: var(--color-gray-darky);
  --sieve-error: var(--color-error-dark);
  --sieve-error-background: var(--color-error-lighter);

  @include theme(dark) {
    color-scheme: dark;
  }
}
</style>
