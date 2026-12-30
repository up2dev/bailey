<script setup>
import { inject, ref, computed, watch} from 'vue'
import { useRoute } from 'vue-router'

const { tools, emitter } = inject('helpers')
const route = useRoute()

const props = defineProps({
  data: {
    type: Object,
    default: () => ({}),
  },
  // Set 'arrows' to false to completely disable arrows buttons
  arrows: {
    type: Boolean,
    default: true,
  }
})

const currentPage = ref(parseInt(props.data.page))
const pages = ref([])

for (let i = 1; i < (props.data.last + 1); i++) {
  pages.value.push(i)
}

const firstItem = ref(pages.value[0])
const lastItem = ref(pages.value.slice(-1)[0])

watch(() => route.query.page, async (newPage) => {
 let localQuery = await goToPage(newPage)
 emitter.emit('list-refresh', localQuery)
})

const centerItems = computed(() => {
  // Less than 3 items
  if (props.data.last < 3) {
    return []
  }

  // Exactly 3 items
  if (props.data.last == 3) {
    return pages.value.slice(1, 2)
  }

  // Borne basse
  if (currentPage.value === 1) {
    return pages.value.slice(1, 2)
  }
  if (currentPage.value === 2) {
    return [currentPage.value, currentPage.value + 1]
  }

  // Borne haute
  if (currentPage.value === (props.data.last - 1)) {
    return [currentPage.value - 1, currentPage.value]
  }
  if (currentPage.value === props.data.last) {
    return [currentPage.value - 1]
  }

  return [currentPage.value - 1, currentPage.value, currentPage.value + 1]
})

async function goToPage(page) {
  // La page lue dans l'URL est une chaîne
  currentPage.value = parseInt(page) || 1
  let localQuery = await tools.updateQuery({ 'page': page })
  return localQuery
}

</script>

<template>
  <div v-if="parseInt(props.data.page) > 0" class="pagination">
    <template v-if="arrows">
      <!-- <Btn class="pagination-item pagination-item--icon pagination-item--first" @click="goToPage(1)" :disabled="currentPage === 1"
        icon="angles-left" action="tool" v-tooltip="$t('list.firstPage')" :aria-label="$t('list.firstPage')" /> -->
      <Btn class="pagination-item pagination-item--icon pagination-item--previous" @click="goToPage(currentPage - 1)"
        :disabled="currentPage - 1 < 1" icon="arrow-left" action="tool" :text="$t('list.previous')" />
    </template>

    <Btn @click="goToPage(firstItem)" :text="firstItem" class="pagination-item"
      :class="{ 'pagination-item--current': (firstItem === currentPage) }" action="tool" />

    <div v-if="currentPage > 3" class="pagination-ellipsis">
      <SvgIcon name="ellipsis" size="xs" />
    </div>

    <template v-for="n in centerItems" :key="n">
      <Btn @click="goToPage(n)" :text="n" class="pagination-item"
        :class="{ 'pagination-item--current': (n === currentPage) }" action="tool" />
    </template>

    <div v-if="currentPage < (data.last - 2)" class="pagination-ellipsis">
      <SvgIcon name="ellipsis" size="xs" />
    </div>

    <Btn v-if="lastItem !== 1" @click="goToPage(lastItem)" :text="lastItem" class="pagination-item"
      :class="{ 'pagination-item--current': (lastItem === currentPage) }" action="tool" />

    <template v-if="arrows">
      <Btn class="pagination-item pagination-item--icon pagination-item--next" :disabled="((currentPage + 1) > data.last)"
        @click="goToPage((currentPage + 1))" icon="arrow-right" action="tool" :text="$t('list.next')" icon-after />
      <!-- <Btn class="pagination-item pagination-item--icon pagination-item--last" @click="goToPage(data.last)"
        :disabled="currentPage === data.last" icon="angles-right" action="tool" v-tooltip="$t('list.lastPage')" :aria-label="$t('list.lastPage')" /> -->
    </template>
  </div>
</template>

<style lang="scss" scoped>
/* PAGINATION */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/layout/breakpoints" as *;
@use "/src/assets/scss/lib/base/tools";

.pagination {
  width: auto;
  display: inline-flex;
  align-items: center;
  box-shadow: $shadow-light;
  font-size: $font-size-small;
}

.pagination-item {
  border-radius: 0;
  text-transform: none;
  color: var(--color-pagination-item);

  &:first-child {
    border-top-left-radius: $border-radius-base;
    border-bottom-left-radius: $border-radius-base;
  }

  &:last-child {
    border-top-right-radius: $border-radius-base;
    border-bottom-right-radius: $border-radius-base;
  }

  &:not(:first-child) {
    margin-left: -1px;
  }

  &:disabled {
    color: var(--color-pagination-item-disabled) !important;
  }

  &:not(:disabled) {
    @include tools.hocus() {
      color: var(--color-pagination-item-hover);
      background-color: var(--color-pagination-item-hover-bg);
    }
  }
}

.pagination-item,
.pagination-ellipsis {
  @include tools.size(3.2rem);
  border: 1px solid var(--color-outline);

  &.pagination-item--previous,
  &.pagination-item--next {
    width: auto;
  }
}

.pagination-item--icon {
  display: none;

  @include bp('md') {
    display: flex;
  }
}

.pagination-item--current {
  background-color: var(--color-pagination-item-active-bg);
  color: white;
  color: contrast-color(var(--color-pagination-item-active-bg));

  @include tools.hocus() {
    background-color: var(--color-pagination-item-active-hover-bg) !important;
    color: white !important;
    color: contrast-color(var(--color-pagination-item-active-hover-bg)) !important;
  }
}

.pagination-ellipsis {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}
</style>
