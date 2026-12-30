<script setup>
import MenuItem from "@/components/menu/MenuItem.vue"
import { computed } from "vue"
import { useRouter } from "vue-router"
import { usePermissionsStore } from "@/stores/permissions"

// Menu construit depuis `config/structure.json` : entrées de premier niveau accessibles à l'utilisateur.
const permissionsStore = usePermissionsStore()
const router = useRouter()
const items = computed(() =>
  Object.values(permissionsStore.structure.routes ?? {}).filter(
    (item) => item.menu && item.access.read && router.hasRoute(item.route),
  ),
)
</script>

<template>
  <h3 class="menu-title">Auto-menu</h3>
  <nav class="menu-nav menu-nav--main-menu">
    <ul class="menu">
      <MenuItem v-for="item in items" :key="item.route" :itemData="{ label: $t(item.menulabel), route: { name: item.route } }" />
    </ul>
  </nav>
</template>
