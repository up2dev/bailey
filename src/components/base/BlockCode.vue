
<script setup>
import { onMounted, onUpdated } from 'vue'

import Prism from 'prismjs'
import 'prismjs/plugins/toolbar/prism-toolbar';
import 'prismjs/plugins/show-language/prism-show-language';
import 'prismjs/themes/prism-okaidia.css'
import 'prismjs/plugins/toolbar/prism-toolbar.css'

defineProps({
  code: {
    type: String,
  },
  language: {
    type: String,
  }
})

// For manual triggering
const highlight = () => {
  window.Prism = window.Prism || {}
  window.Prism.manual = true
  Prism.highlightAll()
}

onMounted(() => {
  highlight()
})

onUpdated(() => {
  highlight()
})
</script>

<template>
  <pre><code :class="`language-${language}`" v-text="code" /></pre>
</template>

<style lang="scss" scoped>
/* BLOCK CODE */

@use "/src/assets/scss/variables" as *;

pre {
  margin-bottom: $gutter;
}
</style>
