<script setup>
import MenuItem from "@/components/menu/MenuItem.vue"
</script>

<template>
  <nav class="menu-nav menu-nav--main-menu">
    <ul class="menu">
      <MenuItem :itemData="{ label: $t('global.misc.homepage'), icon: 'home', route: { name: 'home' } }" />
    </ul>
  </nav>
</template>
