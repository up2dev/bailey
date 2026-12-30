<script setup>
  import Tabs from '@/components/layout/Tabs.vue'
</script>

<template>
  <h3>Child 3 (with sub-children)</h3>

  <Tabs class="margin-bottom" skin="basic" :tabs="[
    { routeName: 'tab-child-3-1', text: 'Child 3-1' },
    { routeName: 'tab-child-3-2', text: 'Child 3-2' },
  ]" />

  <router-view />
</template>
