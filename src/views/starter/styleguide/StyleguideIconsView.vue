<script setup>
import SvgFlag from '@/components/base/SvgFlag.vue'


const rawIcons = import.meta.glob('@/assets/img/sprites/icon-*.svg')
const icons = []

Object.values(rawIcons).forEach(icon => {
  let newicon = icon.name.replace('/src/assets/img/sprites/', '')
  newicon = newicon.replace('icon-', '')
  newicon = newicon.replace('.svg', '')
  icons.push(newicon)
})


</script>

<template>
  <!-- ICONS -->

  <Section class="section--styleguide">
    <h2 id="icons">Icons <a href="#icons" title="Direct link">#</a></h2>

    <p class="styleguide-p-sourcecode">
      <em>Source code: <code>scss/components/_icons.scss</code></em>
    </p>

    <h3 class="styleguide-h3">Icon set - {{ icons.length }} icons</h3>

    <div class="styleguide-icons styleguide-icons--icon-set">
      <div v-for="(icon, index) in icons" :key="index">
        <SvgIcon :name="icon" /><span>{{ icon }}</span>
      </div>
    </div>

    <h3 class="styleguide-h3">Icon sizing</h3>

    <h4>Size: extra-extra-large (40px)</h4>

    <div class="styleguide-icons styleguide-icons--dark">
      <div>
        <SvgIcon name="menu" size="xxl" />
      </div>
    </div>

    <h4>Size: extra-large (32px)</h4>

    <div class="styleguide-icons styleguide-icons--dark">
      <div>
        <SvgIcon name="menu" size="xl" />
      </div>
    </div>

    <h4>Size: large (28px)</h4>

    <div class="styleguide-icons styleguide-icons--dark">
      <div>
        <SvgIcon name="menu" size="lg" />
      </div>
    </div>

    <h4>Size: default (24px)</h4>

    <div class="styleguide-icons styleguide-icons--dark">
      <div>
        <SvgIcon name="menu" />
      </div>
    </div>

    <h4>Size: small (20px)</h4>

    <div class="styleguide-icons styleguide-icons--dark">
      <div>
        <SvgIcon name="menu" size="sm" />
      </div>
    </div>

    <h4>Size: extra-small (16px)</h4>

    <div class="styleguide-icons styleguide-icons--dark">
      <div>
        <SvgIcon name="menu" size="xs" />
      </div>
    </div>

    <h4>Size: extra-extra-small (12px)</h4>

    <div class="styleguide-icons styleguide-icons--dark">
      <div>
        <SvgIcon name="menu" size="xxs" />
      </div>
    </div>

    <h3 class="styleguide-h3">Inline icons</h3>

    <p class="font-size-biggest">
      Lorem ipsum dolor sit amet consectetur adipisicing elit. Aut possimus
      pariatur incidunt labore est obcaecati dolores, temporibus
      <a href="#">
        <SvgIcon name="menu" size="sm" />&nbsp;An inline icon
      </a>
      inventore magni reiciendis voluptatum
      <a href="#">Another icon&nbsp;
        <SvgIcon name="menu" size="sm" />
      </a>
      et nisi dicta ex autem! Accusamus ducimus iusto nobis.
    </p>

    <p class="font-size-bigger">
      Lorem ipsum dolor sit amet consectetur adipisicing elit. Aut possimus
      pariatur incidunt labore est obcaecati dolores, temporibus
      <a href="#">
        <SvgIcon name="menu" size="sm" />&nbsp;An inline icon
      </a>
      inventore magni reiciendis voluptatum
      <a href="#">Inline icon&nbsp;
        <SvgIcon name="menu" size="sm" />
      </a>
      et nisi dicta ex autem! Accusamus ducimus iusto nobis.
    </p>

    <p class="font-size-big">
      Lorem ipsum dolor sit amet consectetur adipisicing elit. Aut possimus
      pariatur incidunt labore est obcaecati dolores, temporibus
      <a href="#">
        <SvgIcon name="menu" size="xs" />&nbsp;An inline icon
      </a>
      inventore magni reiciendis voluptatum
      <a href="#">Another icon&nbsp;
        <SvgIcon name="menu" size="xs" />
      </a>
      et nisi dicta ex autem! Accusamus ducimus iusto nobis.
    </p>

    <p>
      Lorem ipsum dolor sit amet consectetur adipisicing elit. Aut possimus
      pariatur incidunt labore est obcaecati dolores, temporibus
      <a href="#">
        <SvgIcon name="menu" size="xs" />&nbsp;ICONIC
      </a>
      inventore magni reiciendis voluptatum
      <a href="#">Inline icon&nbsp;
        <SvgIcon name="menu" size="xs" />
      </a>
      et nisi dicta ex autem! Accusamus ducimus iusto nobis.
    </p>

    <p class="font-size-small">
      Lorem ipsum dolor sit amet consectetur adipisicing elit. Aut possimus
      pariatur incidunt labore est obcaecati dolores, temporibus
      <a href="#">
        <SvgIcon name="menu" size="xxs" />&nbsp;An inline icon
      </a>
      inventore magni reiciendis voluptatum
      <a href="#">Another inline&nbsp;
        <SvgIcon name="menu" size="xxs" />
      </a>
      et nisi dicta ex autem! Accusamus ducimus iusto nobis.
    </p>

    <p class="font-size-smaller">
      Lorem ipsum dolor sit amet consectetur adipisicing elit. Aut possimus
      pariatur incidunt labore est obcaecati dolores, temporibus
      <a href="#">
        <SvgIcon name="menu" size="xxs" />&nbsp;An inline icon
      </a>
      inventore magni reiciendis voluptatum
      <a href="#">Inline icon&nbsp;
        <SvgIcon name="menu" size="xxs" />
      </a>
      et nisi dicta ex autem! Accusamus ducimus iusto nobis.
    </p>
  </Section>

  <!-- FLAGS -->

  <Section class="section--styleguide">
    <h2 id="flags">Flags <a href="#flags" title="Direct link">#</a></h2>

    <h3 class="styleguide-h3">Flag set</h3>

    <div class="styleguide-icons styleguide-icons--icon-set">
      <div v-for="(flag, index) in ['fr', 'en', 'de', 'it', 'es']" :key="index">
        <SvgFlag :locale="flag" size="xxl" class="flag--round" /><span>{{ flag }}</span>
      </div>
    </div>

    <h3 class="styleguide-h3">Flag size</h3>

    <div class="grid">
      <div class="col">
        <h4>Medium</h4>
        <SvgFlag locale="fr" size="xxl" class="flag--round" />
      </div>
      <div class="col">
        <h4>Small</h4>
        <SvgFlag locale="fr" size="md" class="flag--round" />
      </div>
    </div>
  </Section>
</template>

<style lang="scss" scoped>
/* STYLEGUIDE - ICONS */

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/base/shadows";

.styleguide-icons {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  align-items: stretch;
  margin: -$gutter-quarter;
  margin-bottom: ($gutter - $gutter-quarter);

  > div {
    display: block;
    margin: $gutter-quarter;
    padding: 10px; // 10 + 24 + 10 = 44px
    line-height: 1;
    transition: all 0.25s;
    background-color: var(--color-body-base-bg);
    color: var(--color-body-base);
  }

  &.styleguide-icons--icon-set {
    > div {
      flex-basis: $gutter * 4;
      padding: $gutter-half;
      border: 1px solid var(--color-outline);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;

      &:hover {
        // Not working on a div, WTF
        border-color: var(--color-primary);
        background-color: var(--color-primary);
        color: white;
        color: contrast-color(var(--color-primary));
        @include shadows.shadow(2);
        cursor: pointer;
      }

      > span {
        display: block;
        margin-top: $gutter-half;
        text-align: center;
        font-size: $font-size-small;
        // font-weight: $font-weight-fatty;
      }
    }
  }

  &.styleguide-icons--dark {
    > div {
      background-color: #333;
      color: #fff;
    }
  }
}
</style>
