<script setup>
import { computed } from "vue"
import { useRoute } from "vue-router"
import Tabs from '@/components/layout/Tabs.vue'

const route = useRoute()
const pageTitle = computed(() => route.meta.title)
</script>

<template>
  <!-- HEADER -->
  <teleport defer to="#teleport-content-header-back-button">
    <BtnBack :route="{ 'name': 'styleguide-home' }" v-if="route.name !== 'styleguide-home'"/>
  </teleport>
  <teleport defer to="#teleport-content-header-title-text">
    <span v-html="pageTitle"></span>
  </teleport>
  <teleport defer to="#teleport-content-header-bottom-left">
    <div class="styleguide-nav">
      <Tabs skin="basic" :tabs="[
        { routeName: 'colors', text: 'Colors' },
        { routeName: 'typography', text: 'Typography' },
        { routeName: 'icons', text: 'Icons' },
        { routeName: 'buttons', text: 'Buttons' },
        { routeName: 'lists', text: 'Lists' },
        { routeName: 'layout', text: 'Layout' },
        { routeName: 'tabs', text: 'Tabs' },
        { routeName: 'forms', text: 'Forms' },
        { routeName: 'dataimport', text: 'Data import' },
        { routeName: 'tables', text: 'Tables' },
        { routeName: 'misc', text: 'Misc' },
      ]" />
    </div>
  </teleport>

  <!-- BODY -->

  <Suspense>
    <router-view />
  </Suspense>

</template>

<style lang="scss" scoped>
/* STYLEGUIDE */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/layout/breakpoints" as *;
@use "/src/assets/scss/lib/base/tools";

// NAVBAR

.styleguide-nav {
  margin-bottom: -$gutter;
  @include tools.h-margin(- $gutter-half);

  @include bp($bp-desktop) {
    @include tools.h-margin(- $gutter-quarter);
  }
}
</style>
