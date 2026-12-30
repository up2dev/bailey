<script setup>
import { useAuthStore } from '@/stores/auth'
import { useRoute } from 'vue-router'

const authStore = useAuthStore()
const route = useRoute()

if(route.meta?.from){
  authStore.redirectTo = route.meta?.from
}
authStore.logout()
</script>

<template>
  <Loader active />
</template>
