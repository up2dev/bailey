<template>
  <section class="section">
    <slot />
  </section>
</template>

<style lang="scss" scoped>
/* SECTION */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/base/tools";

.section { @include tools.v-padding($gutter); }
.section--no-padding { @include tools.v-padding(0); }
.section--half-padding { @include tools.v-padding($gutter-half); }
.section--double-padding { @include tools.v-padding($gutter-double); }
.section--no-padding-top { padding-top: 0; }
.section--no-padding-bottom { padding-bottom: 0; }
</style>
