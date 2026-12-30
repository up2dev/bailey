<template>
  <!-- STYLEGUIDE HOME -->

  <Section class="section--styleguide">
    <h2 class="heading-in-styleguide">Welcome to the Stronghold styleguide!</h2>

    <blockquote class="no-margin">
      <p>The purpose of a style guide is to make sure that multiple contributors create in a clear and cohesive way that
        reflects the corporate style and ensures brand consistency with everything from design to writing.</p>
      <cite class="no-margin">– Wikipedia</cite>
    </blockquote>
  </Section>

  <Section class="section--styleguide">
    <div class="styleguide-tiles grid">
      <router-link class="styleguide-tile" :to="{ name: 'colors' }">
        <h2 class="heading-in-styleguide">Colors</h2>
        <p>Base colors, gray scale, and status colors. Plus both indexed and named color palettes.</p>
      </router-link>
      <router-link class="styleguide-tile" :to="{ name: 'typography' }">
        <h2 class="heading-in-styleguide">Typography</h2>
        <p>Headings, body text, links, lists, quotes&hellip;</p>
      </router-link>
      <router-link class="styleguide-tile" :to="{ name: 'icons' }">
        <h2 class="heading-in-styleguide">Icons</h2>
        <p>All available icons in the set, with multiple size modifiers, and inline variants.</p>
      </router-link>
      <router-link class="styleguide-tile" :to="{ name: 'buttons' }">
        <h2 class="heading-in-styleguide">Buttons</h2>
        <p>Rounded, hollow and growing buttons. Different colors, sizes and layouts. Icons in buttons.</p>
      </router-link>
      <router-link class="styleguide-tile" :to="{ name: 'lists' }">
        <h2 class="heading-in-styleguide">Lists</h2>
        <p>Rich reactive list component demo, with sortable columns, search and filters on items, pagination, multiple
          selection&hellip;</p>
      </router-link>
      <router-link class="styleguide-tile" :to="{ name: 'layout' }">
        <h2 class="heading-in-styleguide">Layout</h2>
        <p>Tabs, tooltips and dropdowns (with Floating UI), containers, grids, local / global loaders, various
          modals and alerts.</p>
      </router-link>
      <router-link class="styleguide-tile" :to="{ name: 'forms' }">
        <h2 class="heading-in-styleguide">Forms</h2>
        <p>Base inputs, error state, togglers, file input with preview, input prefix and suffix, and much more!</p>
      </router-link>
      <router-link class="styleguide-tile" :to="{ name: 'dataimport' }">
        <h2 class="heading-in-styleguide">Data import</h2>
        <p>CSV, XLSX or pasted cells import wizard: column matching, validation, inline fixes and batch submit.</p>
      </router-link>
      <router-link class="styleguide-tile" :to="{ name: 'tables' }">
        <h2 class="heading-in-styleguide">Tables</h2>
        <p>Basic tabular data styling, with overflowing scroll, sticky headers and vertical labels.</p>
      </router-link>
      <router-link class="styleguide-tile" :to="{ name: 'misc' }">
        <h2 class="heading-in-styleguide">Misc</h2>
        <p>Various components: pagination, breadcrumbs, tags, avatars, static images demos&hellip;</p>
      </router-link>
    </div>
  </Section>
</template>

<style lang="scss" scoped>
@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/base/tools";
@use "/src/assets/scss/lib/base/shadows";

.styleguide-tiles {}

.styleguide-tile {
  padding: $gutter;
  text-decoration: none;
  @include shadows.shadow(1);
  transition: all 0.25s;
  background-color: #333;
  color: #ddd;

  @include tools.hocus() {
    background-color: #222;
    color: #fff;
    @include shadows.shadow(5);
  }

  > h2 {
    color: var(--color-warning);
    border-bottom: 1px solid currentColor;
  }

  > p {
    &:last-child {
      margin-bottom: 0;
    }
  }
}
</style>
