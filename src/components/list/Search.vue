<script setup>
import Input from '@/components/form/Input.vue'
import { inject, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const { tools, emitter } = inject('helpers')

const props = defineProps({
  searchString: {
    type: String,
    default: null
  },
  placeholder: {
    type: String,
    default: 'actions.search'
  },
})

const route = useRoute()
const searchString = ref(props.searchString)

watch(
  () => route.query.search,
  async (newSearch, oldSearch) => {
    if(newSearch != oldSearch){
      searchString.value = newSearch
      await sendSearch(!searchString.value ? true : false)
    }
  },
)

async function sendSearch(force = false) {
  if ((searchString.value && searchString.value.length > 3) || force) {
    let localQuery = {}
    if (searchString.value && searchString.value.length > 0) {
      localQuery = await tools.updateQuery({ 'search': searchString.value })
      localQuery = await tools.deleteFromQuery(['page'])
    } else {
      localQuery = await tools.deleteFromQuery(['search','page'])
    }

    emitter.emit('list-refresh', localQuery)
  }
}

function clearSearch() {
  searchString.value = ''
  sendSearch(true)
}

</script>

<template>
  <form @submit.prevent="sendSearch">
    <div class="searchbar">
      <Input
        class="searchbar-input"
        type="text"
        name="search"
        :placeholder="$t(placeholder)"
        v-model="searchString"
      />
      <Btn
        v-if="searchString?.length > 0 || route?.query?.search"
        class="searchbar-clear"
        icon="close"
        action="tool"
        @click="clearSearch()"
        v-tooltip="$t('actions.delete')"
        :aria-label="$t('actions.delete')"
      />
      <Btn
        class="searchbar-submit"
        :text="$t('actions.search')"
        icon="search"
        action="custom-1"
        :disabled="! searchString || searchString?.length === 0"
        @click="sendSearch()"
      />
    </div>
  </form>
</template>

<style lang="scss" scoped>
/* SEARCH */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/layout/breakpoints" as *;
@use "/src/assets/scss/lib/base/tools";

.searchbar {
  display: flex;
  align-items: center;
  gap: $gutter-eighth;
  padding-right: 0.2rem;
  border: 1px solid var(--color-input-border);
  border-radius: $input-border-radius + 2px;

  :deep(.input-block) {
    width: 100%;
    margin: 0;

    input {
      background-color: transparent;
      border: none !important;
    }
  }

  // Square, icon-only button on mobile

  .searchbar-submit {
    @include bp('xs', true) {
      @include tools.h-padding($btn-md-v-padding);

      > :deep(span) {
        display: none;
      }
    }
  }

  // :deep(.searchbar-clear) { }
}
</style>
