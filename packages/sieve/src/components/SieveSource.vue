<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue"

const props = defineProps({
  sieve: { type: Object, required: true },
  texts: { type: Object, required: true },
})
defineOptions({ inheritAttrs: false })

const input = ref(null)
const over = ref(false)

function open(files) {
  if (files?.length) props.sieve.read({ file: files[0] })
}

function onSelect(event) {
  open(event.target.files)
  // Permet de choisir à nouveau le même fichier
  event.target.value = ""
}

function onDrop(event) {
  over.value = false
  open(event.dataTransfer.files)
}

// Écouté sur le document : Ctrl+V fonctionne sans avoir à cliquer dans la zone
function onPaste(event) {
  if (event.target.closest?.("input, textarea, [contenteditable]")) return
  const text = event.clipboardData.getData("text/plain")
  // Un tableur fournit aussi une image des cellules : le texte passe en premier
  if (text.trim()) props.sieve.read({ text })
  else open(event.clipboardData.files)
}

onMounted(() => document.addEventListener("paste", onPaste))
onBeforeUnmount(() => document.removeEventListener("paste", onPaste))
</script>

<template>
  <div
    class="sieve__drop"
    :class="{ 'sieve__drop--over': over }"
    @dragover.prevent="over = true"
    @dragleave="over = false"
    @drop.prevent="onDrop"
  >
    <p>{{ texts.source.drop }}</p>
    <button type="button" class="sieve__button sieve__button--main" @click="input.click()">
      {{ texts.source.browse }}
    </button>
    <input ref="input" type="file" accept=".csv,.tsv,.txt,.xlsx,.xlsm" hidden @change="onSelect" />
    <p class="sieve__hint">{{ texts.source.paste }}</p>
  </div>
  <p class="sieve__status" role="status">{{ sieve.busy ? texts.source.reading : "" }}</p>
  <p v-if="sieve.error" class="sieve__alert" role="alert">{{ sieve.error }}</p>
</template>
