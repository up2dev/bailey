<script setup>
import Pagination from "@/components/list/Pagination.vue"
import Search from "@/components/list/Search.vue"
import Filters from "@/components/list/Filters.vue"
import PerPage from "@/components/list/PerPage.vue"
import Tristate from "@/components/list/Tristate.vue"
import Tag from "@/components/base/Tag.vue"
import Checkbox from "@/components/form/Checkbox.vue"
import { VueDraggable } from "vue-draggable-plus"

import { useI18n } from "vue-i18n"
import { useRoute } from "vue-router"
import { inject, ref, watch, getCurrentInstance, computed } from "vue"

const { tools, emitter } = inject("helpers")
const { t, d } = useI18n()

const emit = defineEmits(["change","rowClick"])
const modelValue = defineModel()
const selection = defineModel("selection", { default: () => [] })
const instance = getCurrentInstance()
const uuid = ref(instance.uid)
const filtersRef = ref(null)
const route = useRoute()

const props = defineProps({
  headers: {
    type: Object,
    default: () => ({}),
  },
  meta: {
    type: Object,
    default: () => ({}),
  },
  isLoading: {
    type: Boolean,
    default: false,
  },
  hasFilters: {
    type: Boolean,
    default: false,
  },
  hasSearch: {
    type: Boolean,
    default: true,
  },
  searchPlaceholder: {
    type: String,
  },
  hasGroupedActions: {
    type: Boolean,
    default: false,
  },
  hasPagination: {
    type: Boolean,
    default: true,
  },
  hasDrag: {
    type: Boolean,
    default: false,
  },
  hasClickOnRow: {
    type: Boolean,
    default: false,
  },
  rowsClickExcluded: {
    type: Array,
    default: () => [],
  },
  listHelper: {
    type: Object,
  },
  hasPerPage: {
    type: Boolean,
    default: false,
  },
  highlightSelection: {
    type: Boolean,
    default: false,
  },
})

let sortBy = ref(null)
let sortByKey = ref(null)

watch(
  () => route.query.sort,
  () => {
    updateSort()
    emitter.emit("list-refresh", route.query)
  },
  { immediate: true },
)

// Sélection par id : elle est conservée d'une page à l'autre
const selectedIds = computed(() => new Set(selection.value.map((item) => item.id)))
const isSelected = (item) => selectedIds.value.has(item.id)

function toggleRow(item, checked) {
  const others = selection.value.filter((row) => row.id !== item.id)
  selection.value = checked ? [...others, item] : others
}

// La case d'en-tête n'agit que sur la page affichée
function manageCheckbox(param) {
  const pageIds = new Set(modelValue.value.map((item) => item.id))
  const others = selection.value.filter((item) => !pageIds.has(item.id))
  selection.value = param == "all" ? [...others, ...modelValue.value] : others
}

function clearSelection() {
  selection.value = []
}

// Recherche ou filtres modifiés : la sélection ne correspond plus à la liste
watch([() => route.query.search, () => route.query.filters], clearSelection)

defineExpose({ clearSelection })

const tristateModel = computed(() => {
  const count = modelValue.value.filter(isSelected).length
  if (count === 0) return "none"
  return count === modelValue.value.length ? "all" : "some"
})

async function orderBy(item, direction) {
  let localQuery = {}
  if (direction) {
    let orderByString = item + "." + direction
    if (props.headers[item]?.sortableFields) {
      let sortItemArray = []
      for (let fields of props.headers[item].sortableFields) {
        sortItemArray.push(fields + "." + direction)
      }
      orderByString = sortItemArray.join(",")
    }
    sortByKey.value = item
    localQuery = await tools.updateQuery({ sort: orderByString })
  } else {
    sortByKey.value = null
    localQuery = await tools.deleteFromQuery(["sort"])
  }
  emitter.emit("list-refresh", localQuery)
}

function updateSort() {
  if ("sort" in route.query) {
    if (sortByKey.value == null) {
      const sortValue = route.query["sort"]
      for (const key in props.headers) {
        if (
          sortValue.includes(key) ||
          props.headers[key]?.sortableFields?.some((field) => sortValue.includes(field))
        ) {
          sortByKey.value = key
          break
        }
      }
    }
    sortBy.value = route.query["sort"]
  } else {
    sortBy.value = null
  }
}

function formatRow(rowData) {
  if (typeof rowData == "boolean") {
    return tools.displayBoolean(rowData)
  }
  return rowData
}

function onClickOnRow(element, key) {
  let excludeRows = ["actions"]
  excludeRows = excludeRows.concat(props.rowsClickExcluded)
  if (props.hasClickOnRow && !excludeRows.includes(key)) {
    emit("rowClick", element)
  }
}

function dragEnd(evt) {
  emitter.emit("list-dragend", {
    element: modelValue.value[evt.newIndex],
    oldIndex: evt.oldIndex,
    newIndex: evt.newIndex,
  })
}
</script>

<template>
  <div class="list">
    <div class="list-header">
      <div class="list-header-container list-header-container--top"></div>
      <!-- Searchbar and filters-->
      <div class="list-header-container list-header-container--middle" v-if="hasSearch || hasFilters">
        <div class="list-search" v-if="hasSearch">
          <Search v-if="hasSearch"
            :searchString="route.query?.search"
            :placeholder="searchPlaceholder"
          />
        </div>
        <Filters v-if="hasFilters" ref="filtersRef"
          :listHelper="listHelper"
          :headers="headers"
          :filtersString="route.query?.filters"
          :total="meta.count_over"
        >
          <template #slot-filters="{ localFilters }">
            <slot name="slot-filters" :localFilters="localFilters"></slot>
          </template>
        </Filters>
      </div>
      <div class="list-header-container list-header-container--bottom">
        <!-- Active filters -->
        <div v-if="hasFilters" class="list-filters-active">
          <div class="filters-tags tags">
            <slot name="slot-active-filters">
              <template v-for="(filter, index) in listHelper?.filters?.value" :key="index">
                <!-- Cas RANGE — un seul tag pour les deux dates -->
                <template v-if="headers[index].filterData?.operator == 'RANGE'">
                  <Tag v-if="filter?.length > 0"
                    :text="props.headers[index].label +
                    '&nbsp: ' +
                    d(filter[0], 'short') +
                    (filter[1] ? ' → ' + d(filter[1], 'short') : '')"
                    icon="close"
                    icon-after
                    button
                    @click="filtersRef.removeFilter(index, filter)"
                />
                </template>

                <!-- Cas ISBOOL depuis checkbox (valeur booléenne directe) -->
                <template v-else-if="headers[index].filterData?.operator == 'ISBOOL' && typeof filter === 'boolean'">
                  <Tag :text="props.headers[index]?.label"
                    icon="close"
                    icon-after
                    button
                    @click="filtersRef.removeFilter(index, filter)"
                  />
                </template>

                <!-- Cas GTE / LTE — valeur simple -->
                <template
                  v-else-if="headers[index].filterData?.operator === 'GTE' || headers[index].filterData?.operator === 'LTE'">
                  <Tag v-if="filter !== null && filter !== undefined && filter !== ''"
                    :text="props.headers[index]?.label + '&nbsp: ' + filter"
                    icon="close"
                    icon-after
                    button
                    @click="filtersRef.removeFilter(index, filter)"
                  />
                </template>

                <!-- Tous les autres cas — itération normale sur les valeurs -->
                <template v-else>
                  <template v-for="(filterValue, indexfilterValue) in listHelper.filters.value[index]"
                    :key="indexfilterValue">
                    <Tag
                      :text="props.headers[index]?.label + '&nbsp: ' + filterValue[props.headers[index].filterData?.displayField ?? props.headers[index].filterData?.valueField]"
                      icon="close"
                      icon-after
                      button
                      @click="filtersRef.removeFilter(index, filterValue)"
                    />
                  </template>
                </template>
              </template>
            </slot>
            <slot name="slot-remove-filters">
              <Tag v-if="listHelper?.filters?.value && Object.keys(listHelper?.filters?.value).length > 0"
                class="btn-clear-all-filters"
                :text="$t('list.filtersClear')"
                icon="close"
                icon-after
                button
                @click="filtersRef.removeAllFilters()"
              />
            </slot>
          </div>
        </div>
      </div>
    </div>

    <div class="list-body">
      <table class="list-table">
        <thead class="list-table-header">
          <!-- Grouped actions (counter and buttons) -->
          <tr class="list-row list-row--header list-row--grouped-actions">
            <td v-if="selection.length > 0 && hasGroupedActions"
              class="list-col list-col--header-actions"
              :colspan="Object.keys(headers).length + 1"
            >
              <div class="list-header-actions">
                <slot name="slot-header-actions" :items="selection" :clear="clearSelection"></slot>
              </div>
            </td>
          </tr>
          <!-- Column headers -->
          <tr class="list-row list-row--header">
            <td class="list-col list-col--item-drag list-col--size-shrink" v-if="hasDrag"></td>
            <!-- Select all rows checkbox -->
            <td class="list-col list-col--item-select list-col--item-select-multiple list-col--size-shrink"
              v-if="hasGroupedActions">
              <Tristate v-model="tristateModel" @change="manageCheckbox" />
            </td>
            <template v-for="(header, key) in props.headers" :key="key">
              <td v-if="header?.hidden !== 'always'" class="list-col" :class="{
                'list-col--sortable': header?.sortable,
                'list-col--grow': header?.grow,
                'list-col--shrink': header?.shrink,
                [`list-col--size-${header?.size}`]: header?.size,
                [`list-col--width-${header?.width}`]: header?.width,
                [`list-col--hidden-${header?.hidden}`]: header?.hidden,
                [`list-col--align-${header?.align}`]: header?.align,
                [`list-col--${header?.source ? header?.source : key}`]: true,
              }">
                <div class="list-col-container">
                  <!-- Header label -->
                  <span>{{ header?.label ? header.label : key }}</span>
                  <!-- Header sorting buttons -->
                  <template v-if="header?.sortable">
                    <template v-if="sortBy && key === sortByKey">
                      <Btn v-if="sortBy.includes('ASC') && sortBy.includes(key)"
                        class="list-col-btn-sort"
                        :class="{ active: sortBy.includes('ASC') }"
                        v-tooltip="$t('list.sortDesc')"
                        :aria-label="$t('list.sortDesc')"
                        icon="sort-down"
                        action="tool"
                        @click="orderBy(key, 'DESC')"
                      />
                      <Btn v-if="sortBy.includes('DESC') && sortBy.includes(key)"
                        v-tooltip="$t('list.sortNone')"
                        :aria-label="$t('list.sortNone')"
                        class="list-col-btn-sort"
                        :class="{ active: sortBy.includes('DESC') }"
                        icon="sort-up"
                        action="tool"
                        @click="orderBy(key, null)"
                      />
                    </template>
                    <template v-else>
                      <Btn class="list-col-btn-sort"
                        v-tooltip="$t('list.sortAsc')"
                        :aria-label="$t('list.sortAsc')"
                        icon="sort"
                        action="tool"
                        @click="orderBy(key, 'ASC')"
                      />
                    </template>
                  </template>
                </div>
              </td>
            </template>
          </tr>
        </thead>

        <template v-if="modelValue.length > 0">
          <!-- List rows -->
          <VueDraggable class="list-table-body"
            v-model="modelValue"
            tag="tbody"
            handle=".list-col--item-handle"
            :animation="200"
            :disabled="!props.hasDrag"
            ghost-class="list-row--ghost"
            @update="dragEnd"
          >
            <tr v-for="(element, index) in modelValue" :key="element.id"
              class="list-row list-row--body" :class="{
                'list-row--clickable': props.hasClickOnRow,
                'list-row--selected': props.highlightSelection && isSelected(element),
              }">
              <!-- Row drag handle -->
              <td class="list-col list-col--item-handle" v-if="hasDrag">
                <SvgIcon name="drag-and-drop" size="md" />
              </td>
              <!-- Row select checkbox -->
              <td class="list-col list-col--item-select" v-if="hasGroupedActions">
                <Checkbox :id="`row-${uuid}-${element.id}`"
                  :modelValue="isSelected(element) ? [element] : []"
                  @update:modelValue="(value) => toggleRow(element, value.length > 0)"
                  :name="`row-${uuid}-${element.id}`"
                  :items="[element]"
                  size="xs"
                  :label="$t('list.selectRow')"
                  hideLabel
                  hideRealLabels
                />
              </td>
              <!-- Row real content -->
              <template v-for="(header, key) in props.headers" :key="key">
                <td v-if="header?.hidden !== 'always'" class="list-col" :class="{
                  [`list-col--${header?.source ? header?.source : key}`]: true,
                  [`list-col--hidden-${header?.hidden}`]: header?.hidden,
                  [`list-col--align-${header?.align}`]: header?.align,
                  [`list-col--style-${header?.style}`]: header?.style,
                }"
                @click="onClickOnRow(element, key)"
                >
                  <slot :name="`slot-row-${header?.source ? header?.source : key}`"
                    :item="element"
                    :index="index"
                  >
                    {{ formatRow(element[header?.source ? header?.source : key]) }}
                  </slot>
                </td>
              </template>
            </tr>
          </VueDraggable>
        </template>

        <template v-else>
          <tbody class="list-table-body">
            <tr class="list-row list-row--body">
              <td class="list-col list-col--empty-list" :colspan="Object.keys(headers).length + 1">
                <em>{{ t("list.empty") }}</em>
              </td>
            </tr>
          </tbody>
        </template>
      </table>

      <div v-if="hasPagination || hasPerPage" class="list-footer">
        <PerPage v-if="hasPerPage" />
        <div v-if="hasPagination" class="list-pagination">
          <Pagination v-if="!props.isLoading" :data="props.meta" />
        </div>
      </div>
    </div>

    <Loader :active="props.isLoading" />
  </div>
</template>

<style lang="scss" scoped>
/* LIST */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/layout/breakpoints" as *;
@use "/src/assets/scss/lib/base/tools";
@use "/src/assets/scss/lib/base/shadows";

// .list {}

// LIST LAYOUT

.list-header {}

.list-footer {
  border-top: 1px solid var(--color-outline-light);
}

.list-body {
  border: 1px solid var(--color-outline);
  border-radius: $border-radius-base;
  overflow-x: auto; // Prevents lateral blowout
}

.list-table {
  width: 100%;
  border: none;
  border-collapse: collapse;
  border-spacing: 0;
}

.list-footer {
  padding: $gutter-half;
  display: flex;
  gap: $gutter;
  justify-content: flex-end;
  align-items: center;
  background-color: var(--color-body-base-bg);
  border-bottom-left-radius: $border-radius-base;
  border-bottom-right-radius: $border-radius-base;
  position: sticky;
  left: 0;
}

.list-header-container {
  position: relative;
  display: flex;
  flex-wrap: nowrap;
  justify-content: space-between;
  align-items: center;
  gap: $gutter-eighth;

  &:not(:empty) {
    margin-bottom: $gutter-half;
  }
}

// LIST ROW

.list-row {
  display: table-row;
  background-color: var(--color-body-base-bg);
}

.list-row--header {
  background-color: var(--color-list-row-header-bg);
  font-size: $font-size-small;

  &.list-row--grouped-actions {
    background-color: var(--color-body-base-bg);
  }
}

.list-row--body {

  // Zebra
  &:nth-child(odd) {
    background-color: var(--color-list-row-zebra-odd-bg);
  }

  &:nth-child(even) {
    background-color: var(--color-list-row-zebra-even-bg);
  }

  // Hover (if clickable)
  &.list-row--clickable {
    // transition: all 0.125s; // TODO Nico: sticky .list-col--actions background gradients cannot be transitioned
    cursor: pointer;

    &:hover {
      background-color: var(--color-list-row-hover-bg);
    }
  }

  &.list-row--selected {
    background-color: var(--color-list-row-hover-bg);
  }
}

// LIST COLUMN

.list-col {
  vertical-align: middle;
  padding: $gutter-quarter $gutter-half;

  .list-row--header & {
    font-weight: $font-weight-fat;
    line-height: $line-height-small;

    &:first-child {
      border-top-left-radius: $border-radius-base;
    }

    &:last-child {
      border-top-right-radius: $border-radius-base;
    }
  }

  .list-row--body & {
    border-top: 1px solid var(--color-outline);

    // Link in col
    :deep(a:not(.btn)) {
      color: inherit;
      text-decoration: underline;
    }
  }
}

.list-col-container {
  display: flex;
  align-items: center;
}

.list-col-btn-sort {
  color: var(--color-list-btn-sort);

  @include tools.hocus() {
    color: var(--color-list-btn-sort-hover) !important;
  }

  > :deep(.icon) {
    @include tools.size($icon-size-xxs);
  }
}

// Column sizing

.list-col--size-grow {
  width: 100%;
}

.list-col--size-shrink {
  width: 0;
}

@each $breakpoint-name, $breakpoint-width in $breakpoints {
  .list-col--hidden-#{$breakpoint-name} {
    @include bp($breakpoint-name, true) {
      display: none !important;
    }
  }
}

.list-col--width-16 {
  min-width: 16rem;
}

.list-col--width-24 {
  min-width: 24rem;
}

.list-col--width-32 {
  min-width: 32rem;
}

.list-col--width-48 {
  min-width: 48rem;
}

.list-col--width-64 {
  min-width: 64rem;
}

// Column selection checkbox and drag'n'drop

.list-col--item-select {

  :deep(.input),
  .checkbox {
    input {
      margin-right: 0 !important;
    }
  }
}

.list-col--item-handle {
  cursor: grab;
  color: var(--color-input-border); // Same as selection checkbox
  transition: color $transition-time-base;

  &:hover {
    color: var(--color-input-border-focus); // Same as selection checkbox
  }
}

.list-col {
  :deep(.checkbox) {
    transform: translateY(0);

    input {
      margin-right: 0;
    }
  }
}

// Column header and content alignment

.list-col--align-center {
  .list-row--header & {
    .list-col-container {
      justify-content: center;
    }
  }

  .list-row--body & {
    text-align: center;
  }
}

.list-col--align-left {
  .list-row--header & {
    .list-col-container {
      justify-content: left;
    }
  }

  .list-row--body & {
    text-align: left;
  }
}

.list-col--align-right {
  .list-row--header & {
    .list-col-container {
      justify-content: right;
    }
  }

  .list-row--body & {
    text-align: right;
  }
}

// Hide actions column header

.list-col--actions {
  .list-row--header & {
    .list-col-container {
      display: none;
    }
  }
}

// Column action buttons

:deep(.col-actions-container) {
  display: flex;
  justify-content: flex-end;
  gap: $gutter-eighth;

  .list-row--clickable & {
    .btn {
      @include tools.hocus() {
        background-color: var(--color-body-base-bg);
      }
    }
  }
}

.list-col--header-actions {
  // position: absolute;
  @include tools.v-padding($gutter-half);
  border-bottom: 1px solid var(--color-outline-light);
}

.list-header-actions {
  display: flex;
  gap: $gutter-quarter;
  align-items: center;

  :deep(> *:first-child) {
    margin-right: auto;
  }

  :deep(.list-item-selected-counter) {
    font-size: $font-size-base;
  }
}

// Sticky tools

.list-col--actions {
  position: sticky;
  right: 0;
}

.list-row--header {
  .list-col--actions {
    background: linear-gradient(to right, transparent, var(--color-list-row-header-bg) $gutter-half);
  }
}

.list-row--body {
  .list-col--actions {
    background: linear-gradient(to right, transparent, var(--color-list-row-zebra-odd-bg) $gutter-half);
  }

  &:nth-child(even) {
    .list-col--actions {
      background: linear-gradient(to right, transparent, var(--color-list-row-zebra-even-bg) $gutter-half);
    }
  }

  @include tools.hocus() {
    .list-col--actions {
      background: linear-gradient(to right, transparent, var(--color-list-row-hover-bg) $gutter-half);
    }

    &:nth-child(even) {
      .list-col--actions {
        background: linear-gradient(to right, transparent, var(--color-list-row-hover-bg) $gutter-half);
      }
    }
  }
}

////////////////////////////////////////////////////////////////////////////////

// LIST SEARCH

.list-search {
  flex-basis: 100%;
}

// LIST FILTERS

.list-filters-wrapper {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: $gutter-quarter;
}

.list-filters-active {
  flex-grow: 1;
  display: flex;
  flex-wrap: wrap;
  justify-content: right;
  margin-bottom: $gutter-quarter;
}

// TODO Nico: remove this and use a new "special" Tag variant
.btn-clear-all-filters {
  background-color: var(--color-primary) !important;
  color: white !important;
  color: contrast-color(var(--color-primary)) !important;
}

// FILTERS

.filters-header {
  padding-bottom: $gutter-half;
  border-bottom: 1px solid var(--color-outline-light);
}

.filters-title {}

.filters-body {
  @include tools.v-padding($gutter-half);
}

.filters-footer {
  padding-top: $gutter-half;
  border-top: 1px solid var(--color-outline-light);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: $gutter-half;
}

.filters-result-counter {
  font-style: italic;
}

.filters-buttons {
  display: flex;
  align-items: center;
  gap: $gutter-half;
}
</style>
