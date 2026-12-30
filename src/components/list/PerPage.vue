<script setup>
import Select from "@/components/form/Select.vue"

import { computed, watch, inject, getCurrentInstance } from "vue"
import { useRoute } from "vue-router"
import { getPerPageOptions } from "@/helpers/dictionaries.helper"

const { tools, emitter } = inject("helpers")
const route = useRoute()
const uuid = getCurrentInstance().uid

const defaultLimit = parseInt(import.meta.env.VITE_LIST_DEFAULT_LIMIT) || 10
const options = getPerPageOptions(defaultLimit)

const limit = computed(() => parseInt(route.query.limit) || defaultLimit)

const selected = computed({
  get: () => options.find((option) => option.id === limit.value),
  set: (option) => {
    if (option && option.id !== limit.value) tools.updateQuery({ limit: option.id, page: 1 })
  },
})

// Sur l'URL et non dans le setter : couvre aussi le bouton « précédent » du navigateur
watch(limit, () => emitter.emit("list-refresh", route.query))
</script>

<template>
  <div class="per-page">
    <!-- key : Select ne suit pas un changement de valeur venu de l'extérieur -->
    <Select
      :key="limit"
      :name="`per-page-${uuid}`"
      :options="options"
      :required="false"
      size="sm"
      exitObject
      v-model="selected"
    />
    <span>{{ $t("list.itemsPerPage") }}</span>
  </div>
</template>

<style lang="scss" scoped>
/* PER PAGE */

@use "/src/assets/scss/variables" as *;

.per-page {
  display: flex;
  align-items: center;
  gap: $gutter-quarter;
  margin-right: auto;
  font-size: $font-size-small;

  :deep(.input-block) {
    margin-bottom: 0;
  }
}
</style>
