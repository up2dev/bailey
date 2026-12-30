<script setup>
defineProps({
  route: {
    type: [Object],
  },
})
</script>

<template>
  <Btn v-if="route"
    action="tool"
    icon="arrow-left"
    :aria-label="$t('actions.back')"
    :to="route"
  />
  <Btn v-else
    action="tool"
    icon="arrow-left"
    :aria-label="$t('actions.back')"
    @click="$router.go(-1)"
  />
</template>

<style lang="scss" scoped>
</style>
