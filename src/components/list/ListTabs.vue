<script setup>
import Select from "@/components/form/Select.vue"
import MenuItem from "@/components/menu/MenuItem.vue"

import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount, getCurrentInstance } from "vue"

// Onglets de filtre au-dessus d'une liste : ceux qui ne tiennent pas passent dans « Plus »,
// liste déroulante sur mobile. v-model : id de l'item actif, null pour « Tous »
const props = defineProps({
  items: {
    type: Array,
    default: () => [],
  },
  allLabel: {
    type: String,
    required: true,
  },
  selectLabel: {
    type: String,
    required: true,
  },
})

const model = defineModel({ default: null })
const uuid = getCurrentInstance().uid

// Clé dédiée à « Tous » : Select n'accepte pas null comme valeur
const ALL = "all"
const tabs = computed(() => [{ id: ALL, name: props.allLabel }, ...props.items])
const currentId = computed(() => model.value ?? ALL)
const select = (id) => (model.value = id === ALL ? null : id)

const bar = ref(null)
const tabEls = ref([])
const moreEl = ref(null)
const visibleCount = ref(Infinity)
let widths = []
let measuring = false

// Tous les onglets sont réaffichés avant la mesure : un onglet masqué a une largeur nulle.
// Deux mesures ne doivent donc pas se croiser.
async function measure() {
  if (measuring) return
  measuring = true
  visibleCount.value = Infinity
  await nextTick()
  measuring = false

  // Barre masquée (mobile) : mesure reprise par layout() quand elle s'affiche
  if (!bar.value?.clientWidth) {
    widths = []
    return
  }
  widths = tabEls.value.slice(0, tabs.value.length).map((tab) => tab?.$el?.getBoundingClientRect().width ?? 0)
  layout()
}

function layout() {
  if (measuring || !bar.value?.clientWidth) return
  if (widths.length === 0) {
    measure()
    return
  }
  const available = bar.value.clientWidth
  const gap = parseFloat(getComputedStyle(bar.value).columnGap) || 0
  const total = widths.reduce((sum, width) => sum + width, 0) + gap * (widths.length - 1)
  if (total <= available) {
    visibleCount.value = Infinity
    return
  }

  // Place réservée au bouton « Plus » (mesuré une fois affiché)
  const reserve = (moreEl.value?.getBoundingClientRect().width ?? 120) + gap
  let used = 0
  let count = 0
  for (const width of widths) {
    if (used + width + reserve > available) break
    used += width + gap
    count++
  }
  visibleCount.value = Math.max(1, count)
  // Le bouton « Plus » vient d'apparaître : nouvelle passe avec sa vraie largeur
  if (!moreEl.value) nextTick(layout)
}

const overflowTabs = computed(() => tabs.value.slice(visibleCount.value))
const activeInOverflow = computed(() => overflowTabs.value.find((tab) => tab.id === currentId.value))

let observer = null
onMounted(() => {
  observer = new ResizeObserver(() => layout())
  observer.observe(bar.value)
  // Largeurs définitives une fois les polices chargées
  document.fonts?.ready.then(measure)
  measure()
})
onBeforeUnmount(() => observer?.disconnect())

watch(() => props.items, measure)
// Le libellé du bouton « Plus » change avec l'onglet actif
watch(currentId, () => nextTick(layout))

const selectedTab = computed({
  get: () => tabs.value.find((tab) => tab.id === currentId.value) ?? null,
  set: (tab) => tab && select(tab.id),
})
</script>

<template>
  <div class="list-tabs">
    <div ref="bar" class="list-tabs-button-bar hidden-collapsed">
      <Btn
        v-for="(tab, index) in tabs"
        v-show="index < visibleCount"
        :key="tab.id"
        :ref="(el) => (tabEls[index] = el)"
        :text="tab.name"
        :class="{ active: tab.id === currentId }"
        @click="select(tab.id)"
      />

      <VDropdown v-if="overflowTabs.length > 0" placement="bottom-end" class="list-tabs-dropdown">
        <span ref="moreEl">
          <Btn
            :text="activeInOverflow?.name ?? $t('list.moreTabs', { n: overflowTabs.length })"
            icon="angle-down"
            iconAfter
            :action="activeInOverflow ? 'main' : 'text'"
            class="list-tabs-dropdown-toggle"
          />
        </span>
        <template #popper>
          <nav class="menu-nav">
            <ul class="menu">
              <MenuItem
                v-for="tab in overflowTabs"
                :key="tab.id"
                v-close-popper
                :itemData="{ label: tab.name, active: tab.id === currentId }"
                @click="select(tab.id)"
              />
            </ul>
          </nav>
        </template>
      </VDropdown>
    </div>

    <div class="hidden-expanded">
      <!-- key : Select ne suit pas un changement de valeur venu de l'extérieur -->
      <Select
        :key="currentId"
        :label="selectLabel"
        :name="`list-tabs-${uuid}`"
        :options="tabs"
        :required="false"
        exitObject
        v-model="selectedTab"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/base/tools";

.list-tabs-button-bar {
  display: flex;
  flex-wrap: wrap;
  gap: $gutter-eighth;
  background-color: var(--color-gray-lightest);
  border: 1px solid var(--color-gray-light);
  border-radius: $border-radius-base;

  > .btn {
    text-transform: none;
    font-weight: $font-weight-fat;
    color: var(--color-gray-dark);
    box-shadow: none;

    @include tools.hocus() {
      box-shadow: none;
      background-color: var(--color-gray-light);
    }

    &.active {
      background-color: var(--color-primary);
      color: var(--color-white);
    }
  }
}

.list-tabs-dropdown {
  margin-left: auto;
}

.list-tabs-dropdown-toggle {
  text-transform: none;

  :deep(.icon) {
    transition: transform 0.2s ease;
  }

  .v-popper--shown & {
    :deep(.icon) {
      transform: rotate(180deg);
    }
  }
}
</style>
