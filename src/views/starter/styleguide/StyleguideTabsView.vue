<script setup>
import Tabs from '@/components/layout/Tabs.vue'
</script>

<template>
  <Section class="section--styleguide">
    <!-- DYNAMIC TABS-->

    <h2 id="dynamic-tabs">Dynamic tabs <a href="#dynamic-tabs" title="Direct link">#</a></h2>

    <Tabs class="tabs--with-sub-tabs margin-bottom" :tabs="[
      { routeName: 'tab-child-1', text: 'Child 1' },
      { routeName: 'tab-child-2', text: 'Child 2' },
      { routeName: 'tab-child-3', text: 'Child 3 (with sub-children)' },
    ]" />

    <router-view />
  </Section>

  <Section class="section--styleguide">
    <!-- TABS VARIANTS -->

    <h2 id="tabs-variants">Tabs variants <a href="#tabs-variants" title="Direct link">#</a></h2>

    <h3>Default tabs</h3>

    <Tabs class="margin-bottom" :tabs="[
      { routeName: 'tab-child-1', text: 'Home' },
      { routeName: 'tab-child-2', text: 'Styleguide' },
      { routeName: 'tab-child-3-1', text: 'A very long item' },
      { routeName: 'tab-child-3-2', text: 'Missing icon' },
      { routeName: 'tab-child-1', text: 'Styleguide' },
      { routeName: 'tab-child-3-1', text: 'Home' },
      { routeName: 'tab-child-3-2', text: 'Layout' },
      { routeName: 'tab-child-1', text: 'Home' },
      { routeName: 'tab-child-2', text: 'Styleguide' },
    ]" />

    <Tabs class="margin-bottom" :tabs="[
      { routeName: 'tab-child-1', text: 'Home' },
      { routeName: 'tab-child-2', text: 'Styleguide' },
      { routeName: 'tab-child-3-1', text: 'A very long item' },
      { routeName: 'tab-child-3-2', text: 'Missing icon' },
      { routeName: 'tab-child-1', text: 'Styleguide' },
      { routeName: 'tab-child-2', text: 'An extremely long item that should be truncated' },
      { routeName: 'tab-child-3-1', text: 'Home' },
      { routeName: 'tab-child-3-2', text: 'Layout' },
      { routeName: 'tab-child-1', text: 'Home' },
      { routeName: 'tab-child-2', text: 'Styleguide' },
    ]" />

    <h3>Icon tabs</h3>

    <h4>Block icons</h4>

    <Tabs class="tabs--icons tabs--block-icons margin-bottom" :tabs="[
      { routeName: 'tab-child-3-1', text: 'Home', icon: 'home' },
      { routeName: 'tab-child-3-2', text: 'Layout', icon: 'user' },
      { routeName: 'tab-child-2', text: 'Styleguide', icon: 'smiley' },
      { routeName: 'tab-child-3-1', text: 'A very long item', icon: 'settings' },
      { routeName: 'tab-child-3-2', text: 'Another item', icon: 'warning' },
    ]" />

    <Tabs class="tabs--icons tabs--block-icons margin-bottom" :tabs="[
      { routeName: 'tab-child-3-1', text: 'Home', icon: 'home' },
      { routeName: 'tab-child-3-2', text: 'Layout', icon: 'user' },
      { routeName: 'tab-child-2', text: 'Styleguide', icon: 'smiley' },
      { routeName: 'tab-child-3-1', text: 'A very long item', icon: 'settings' },
      { routeName: 'tab-child-3-2', text: 'An extremely long item that should be truncated', icon: 'warning' },
    ]" />

    <h4>Inline icons</h4>

    <Tabs class="tabs--icons tabs--inline-icons margin-bottom" :tabs="[
      { routeName: 'tab-child-1', text: 'Home', icon: 'home' },
      { routeName: 'tab-child-2', text: 'Layout', icon: 'view' },
      { routeName: 'tab-child-3-2', text: 'Styleguide', icon: 'smiley' },
      { routeName: 'tab-child-1', text: 'A very long item', icon: 'settings' },
      { routeName: 'tab-child-2', text: 'Another item', icon: 'success' },
    ]" />

    <Tabs class="tabs--icons tabs--inline-icons margin-bottom" :tabs="[
      { routeName: 'tab-child-1', text: 'Home', icon: 'home' },
      { routeName: 'tab-child-2', text: 'Layout', icon: 'view' },
      { routeName: 'tab-child-3-2', text: 'Styleguide', icon: 'smiley' },
      { routeName: 'tab-child-1', text: 'A very long item', icon: 'settings' },
      { routeName: 'tab-child-2', text: 'An extremely long item that should be truncated', icon: 'success' },
    ]" />

    <h4>Only icons</h4>

    <Tabs class="tabs--icons margin-bottom-double" :tabs="[
      { routeName: 'tab-child-3-1', label: 'Home', icon: 'home' },
      { routeName: 'tab-child-3-2', label: 'Delete', icon: 'delete' },
      { routeName: 'tab-child-1', label: 'Styleguide', icon: 'smiley' },
      { routeName: 'tab-child-2', label: 'Settings', icon: 'settings' },
      { routeName: 'tab-child-3-1', label: 'Information', icon: 'info' },
    ]" />

    <h2 id="tabs-skins">Tabs skins <a href="#tabs-skins" title="Direct link">#</a></h2>

    <h3>Example skin (basic)</h3>

    <div class="margin-bottom" style="background-color: #f4f4f4; padding: 1.6rem;">
      <Tabs skin="basic" :tabs="[
        { routeName: 'tab-child-2', text: 'Absences' },
        { routeName: 'tab-child-3-1', text: 'Embauche' },
        { routeName: 'tab-child-3-2', text: 'Mutuelle' },
        { routeName: 'tab-child-1', text: 'Paie' },
      ]" />
    </div>

  </Section>
</template>
