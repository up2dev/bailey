<script setup>
import { inject, ref } from "vue"

const { tools, emitter } = inject("helpers")

const props = defineProps({
  filtersString: {
    type: String,
    default: null,
  },
  textItem: {
    type: Object,
  },
  headers: {
    type: Object,
    default: () => ({}),
  },
  listHelper: {
    type: Object,
    default: () => ({}),
  },
  total: {
    type: Number,
    default: 1,
  },
})

defineExpose({
  sendFilters,
  removeFilter,
  removeAllFilters
})

const { filters } = props.listHelper
const localFilters = ref(tools.cloneObject(filters.value))

async function sendFilters() {
  //assignement des filtres
  filters.value = tools.cleanObject(tools.cloneObject(localFilters.value))

  //ecnodage les filtres pour l'url
  let encodeFiltersForQueryString = props.listHelper.encodeFiltersForUrl()

  //mise à jour de l'url
  let localQuery = {}
  localQuery = await tools.deleteFromQuery(["page"])
  if (encodeFiltersForQueryString != null) {
    localQuery = await tools.updateQuery({ filters: encodeFiltersForQueryString })
  } else {
    localQuery = await tools.deleteFromQuery(["filters"])
    filters.value = {}
  }

  //rafreshissement de la liste , le helpers va détecter le param filters dans l'url et encoder les filtres pour l API
  emitter.emit("list-refresh", localQuery)
}

function removeFilter(index, filterItem) {
  props.listHelper.removeFilter(index, filterItem)
  localFilters.value = tools.cloneObject(filters.value)
  sendFilters()
}

function cancelFilters() {
  localFilters.value = tools.cloneObject(filters.value)
}

function removeAllFilters() {
  localFilters.value = {}
  sendFilters()
}
</script>
<template>
  <div class="list-filters">
    <VDropdown
      style="display: inline-block;"
      placement="bottom-end"
      theme="filters"
      positioning-disabled
      container=".list-header-container--middle"
      :auto-hide="false"
    >
      <Btn class="btn-toggle-filters" :text="$t('list.filter')" icon="filter" action="custom-1" />
      <template #popper>
        <div class="filters">
          <div class="filters-header">
            <h2 class="filters-title">{{ $t('list.filterThe') }} {{ $t('list.totalNumber', props.total) }}</h2>
          </div>
          <div class="filters-body">
            <slot name="slot-filters" :localFilters="localFilters"></slot>
          </div>
          <div class="filters-footer">
            <div class="filters-buttons">
              <Btn v-close-popper action="text" @click="removeAllFilters" >{{ $t('list.filtersClear') }}</Btn>
              <Btn v-close-popper action="alt" @click="cancelFilters">{{ $t('actions.cancel') }}</Btn>
              <Btn v-close-popper action="main" @click="sendFilters">{{ $t('list.filter') }}</Btn>
            </div>
          </div>
        </div>
      </template>
    </VDropdown>
  </div>
</template>

<style lang="scss" scoped>
/* FILTERS */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/layout/breakpoints" as *;
@use "/src/assets/scss/lib/base/tools";

.btn-toggle-filters {
  min-height: $btn-md-height;
  min-width: $btn-md-height;
  @include tools.v-padding($btn-md-v-padding);

  // Square, icon-only button on mobile

  @include bp('xs', true) {
    @include tools.h-padding($btn-md-v-padding);

    > :deep(span) {
      display: none;
    }
  }
}

.filters-header {
  padding-top: $gutter-quarter;
  padding-bottom: $gutter-quarter;
  border-bottom: 1px solid var(--color-outline);
}

.filters-title {
  margin-bottom: 0;
}

.filters-body {
  @include tools.v-padding($gutter);
}

.filters-footer {
  padding-top: $gutter-half;
  padding-bottom: $gutter-quarter;
  border-top: 1px solid var(--color-outline);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: $gutter-half;
}

.filters-buttons {
  width: 100%;
  display: flex;
  justify-content: right;
  align-items: center;
  gap: $gutter-half;
}
</style>
