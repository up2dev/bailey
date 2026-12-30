<script setup>
import UserAvatar from "@/components/user/UserAvatar.vue"
</script>

<template>
  <!-- BUTTONS -->

  <Section class="section--styleguide">
    <h2 id="btns">Btns <a href="#btns" title="Direct link">#</a></h2>

    <p class="styleguide-p-sourcecode">
      <em>Source code: <code>scss/base/_buttons.scss</code></em>
    </p>

    <h3 class="styleguide-h3">Base roles buttons</h3>

    <div class="grid grid--compact grid--compact--btn styleguide-buttons">
      <div class="col">
      </div>
      <div class="col">
        <h3>Default</h3>
      </div>
      <div class="col">
        <h3>Hover</h3>
      </div>
      <div class="col">
        <h3>Focus</h3>
      </div>
      <div class="col">
        <h3>Disabled</h3>
      </div>
      <div class="col">
        <h3>Icon before</h3>
      </div>
      <div class="col">
        <h3>Icon after</h3>
      </div>
    </div>
    <div class="grid grid--compact grid--compact--btn styleguide-buttons">
      <div class="styleguide-row-header">
        <h4>Main</h4>
        <div><em>Accept modal</em></div>
      </div>
      <div><Btn text="Lorem" action="main" /></div>
      <div><Btn text="Lorem" action="main" class="styleguide-state-hover" /></div>
      <div><Btn text="Lorem" action="main" class="styleguide-state-focus" /></div>
      <div><Btn text="Lorem" action="main" disabled /></div>
      <div><Btn text="Lorem" action="main" icon="file" /></div>
      <div><Btn text="Lorem" action="main" icon="arrow-down-right" icon-after /></div>
    </div>
    <div class="grid grid--compact grid--compact--btn styleguide-buttons">
      <div class="styleguide-row-header">
        <h4>Alt</h4>
        <div><em>Refuse modal</em></div>
      </div>
      <div><Btn text="Lorem" action="alt" /></div>
      <div><Btn text="Lorem" action="alt" class="styleguide-state-hover" /></div>
      <div><Btn text="Lorem" action="alt" class="styleguide-state-focus" /></div>
      <div><Btn text="Lorem" action="alt" disabled /></div>
      <div><Btn text="Lorem" action="alt" icon="menu"/></div>
      <div><Btn text="Lorem" action="alt" icon="user" icon-after /></div>
    </div>
    <div class="grid grid--compact grid--compact--btn styleguide-buttons">
      <div class="styleguide-row-header">
        <h4>Other</h4>
        <div><em>Third action</em></div>
      </div>
      <div><Btn text="Lorem" action="other" /></div>
      <div><Btn text="Lorem" action="other" class="styleguide-state-hover" /></div>
      <div><Btn text="Lorem" action="other" class="styleguide-state-focus" /></div>
      <div><Btn text="Lorem" action="other" disabled /></div>
      <div><Btn text="Lorem" action="other" icon="view" /></div>
      <div><Btn text="Lorem" action="other" icon="password" icon-after/></div>
    </div>
    <div class="grid grid--compact grid--compact--btn styleguide-buttons">
      <div class="styleguide-row-header">
        <h4>Important</h4>
        <div><em>Not undoable deletion</em></div>
      </div>
      <div><Btn text="Lorem" action="important" /></div>
      <div><Btn text="Lorem" action="important" class="styleguide-state-hover" /></div>
      <div><Btn text="Lorem" action="important" class="styleguide-state-focus" /></div>
      <div><Btn text="Lorem" action="important" disabled /></div>
      <div><Btn text="Lorem" action="important" icon="warning" /></div>
      <div><Btn text="Lorem" action="important" icon="delete" icon-after /></div>
    </div>
    <div class="grid grid--compact grid--compact--btn styleguide-buttons">
      <div class="styleguide-row-header">
        <h4>Text</h4>
        <div><em>Not in use?</em></div>
      </div>
      <div><Btn text="Lorem" action="text" /></div>
      <div><Btn text="Lorem" action="text" class="styleguide-state-hover" /></div>
      <div><Btn text="Lorem" action="text" class="styleguide-state-focus" /></div>
      <div><Btn text="Lorem" action="text" disabled /></div>
      <div><Btn text="Lorem" action="text" icon="edit" /></div>
      <div><Btn text="Lorem" action="text" icon="angles-right" icon-after/></div>
    </div>
    <div class="grid grid--compact grid--compact--btn styleguide-buttons">
      <div class="styleguide-row-header">
        <h4>Custom-1</h4>
        <div><em>Filters in searchbar</em></div>
      </div>
      <div><Btn text="Lorem" action="custom-1" /></div>
      <div><Btn text="Lorem" action="custom-1" class="styleguide-state-hover" /></div>
      <div><Btn text="Lorem" action="custom-1" class="styleguide-state-focus" /></div>
      <div><Btn text="Lorem" action="custom-1" disabled /></div>
      <div><Btn text="Lorem" action="custom-1" icon="breadcrumb" /></div>
      <div><Btn text="Lorem" action="custom-1" icon="filter" icon-after/></div>
    </div>
    <div class="grid grid--compact grid--compact--btn styleguide-buttons">
      <div class="styleguide-row-header">
        <h4>Custom-2</h4>
        <div><em>Topbar dropdown menus</em></div>
      </div>
      <div>
        <Btn action="custom-2">
          <UserAvatar initials="AB" size="small" />
          <span>Lorem</span>
        </Btn>
      </div>
      <div>
        <Btn action="custom-2" class="styleguide-state-hover">
          <UserAvatar :image="'https://i.pravatar.cc/12'" initials="MH" size="small" />
          <span>Lorem</span>
        </Btn>
      </div>
      <div>
        <Btn action="custom-2" class="styleguide-state-focus">
          <UserAvatar :image="'https://i.pravatar.cc/14'" initials="XY" size="small" />
          <span>Lorem</span>
        </Btn>
      </div>
      <div>
        <Btn action="custom-2" disabled>
          <UserAvatar initials="BV" size="small" />
          <span>Lorem</span>
        </Btn>
      </div>
    </div>
    <div class="grid grid--compact grid--compact--btn styleguide-buttons">
      <div class="styleguide-row-header">
        <h4>Icon</h4>
        <div><em>Toggle mobile menu and sidebar</em></div>
      </div>
      <div><Btn v-tooltip="'Icon action description'" action="icon" icon="menu" aria-label="Menu" /></div>
      <div><Btn v-tooltip="'Icon action description'" action="icon" icon="sidebar-collapse" aria-label="Collapse" class="styleguide-state-hover" /></div>
      <div><Btn v-tooltip="'Icon action description'" action="icon" icon="close" aria-label="Close" class="styleguide-state-focus" /></div>
      <div><Btn v-tooltip="'Icon action description'" action="icon" icon="sidebar-expand" aria-label="Expand" disabled /></div>
    </div>
    <div class="grid grid--compact grid--compact--btn styleguide-buttons">
      <div class="styleguide-row-header">
        <h4>Tool</h4>
        <div><em>List actions, kefta button</em></div>
      </div>
      <div><Btn v-tooltip="'Tool action description'" action="tool" icon="kefta" aria-label="Actions" /></div>
      <div><Btn v-tooltip="'Tool action description'" action="tool" icon="plus" aria-label="Add" class="styleguide-state-hover" /></div>
      <div><Btn v-tooltip="'Tool action description'" action="tool" icon="home" aria-label="Home" class="styleguide-state-focus" /></div>
      <div><Btn v-tooltip="'Tool action description'" action="tool" icon="like" aria-label="Like" disabled /></div>
    </div>

  </Section>

  <Section class="section--styleguide">
    <div class="grid">

      <div class="col">
        <h3 class="styleguide-h3">Sizes</h3>
        <Btn text=".btn-xs" size="xs" />
        <Btn size="xs" icon="menu" aria-label="Menu" />
        <br>
        <Btn text=".btn-sm" size="sm" />
        <Btn size="sm" icon="delete" aria-label="Delete" />
        <br>
        <Btn text=".btn" />
        <Btn icon="filter" aria-label="Filter" />
        <br>
        <Btn text=".btn-lg" size="lg" />
        <Btn size="lg" icon="kefta" aria-label="Actions" />
        <br>
        <Btn text=".btn-xl" size="xl" />
        <Btn size="xl" icon="login" aria-label="Log in" />
      </div>

      <div class="col">
        <h3 class="styleguide-h3">Layout</h3>
        <Btn text=".btn-block" action="main" block />
        <Btn text=".btn-wrap very very very very very very long button multi-line content" action="main" wrap />
      </div>

      <div class="col">
        <h3 class="styleguide-h3">Icons</h3>
        <h4>Icon before text (default)</h4>
        <Btn text="XS" size="xs" icon="menu" />
        <Btn text="SM" size="sm" icon="menu" />
        <Btn text="MD" icon="menu" />
        <Btn text="LG" size="lg" icon="menu" />
        <Btn text="XL" size="xl" icon="menu" />

        <h4>Icon after text</h4>
        <Btn text=".btn-xs" size="xs" icon="menu" iconAfter />
        <Btn text=".btn-sm" size="sm" icon="menu" iconAfter />
        <Btn text=".btn" icon="menu" iconAfter />
        <Btn text=".btn-lg" size="lg" icon="menu" iconAfter />
        <Btn text=".btn-xl" size="xl" icon="menu" iconAfter />

        <h4>Only icon</h4>
        <Btn size="xs" icon="menu" aria-label="Menu" />
        <Btn size="sm" icon="menu" aria-label="Menu" />
        <Btn icon="menu" aria-label="Menu" />
        <Btn size="lg" icon="menu" aria-label="Menu" />
        <Btn size="xl" icon="menu" aria-label="Menu" />

        <h4>Wrap and block</h4>
        <Btn text=".btn-block" block icon="menu" />
        <Btn text=".btn-wrap very very very very very very long button multi-line content" wrap
          icon="menu" iconBefore />
      </div>

      <div class="col">
        <h3 class="styleguide-h3">Links as buttons</h3>
        <Btn href="https://google.com" text="Link button with `href`" />
        <Btn :to="{ name: 'home' }" text="Link button with `to`" />
        <Btn :to="{ name: 'styleguide' }" text="Link button with `to`" />
        <div class="margin-bottom"></div>
      </div>

    </div>
  </Section>
</template>

<style lang="scss" scoped>
/* STYLEGUIDE - BUTTONS*/

@use "/src/assets/scss/variables" as *;
@use "/src/assets/scss/lib/layout/breakpoints" as *;

$grid-column-min-width-compact-btn: 10rem;

@include bp('xl') {
  $grid-column-min-width-compact-btn: 12rem;
}

.grid--compact--btn {
  grid-template-columns: repeat(auto-fill, minmax($grid-column-min-width-compact-btn, 1fr));
  gap: $gutter-half;

  @include bp('xl') {
    gap: $gutter;
  }
}

.styleguide-buttons {
  margin-bottom: $gutter-quarter * 3;
  align-items: center;

  .styleguide-row-header {
    text-align: right;

    em {
      display: block;
      // margin-top: - 0.2rem;
      color: var(--color-gray-darky);
      font-size: $font-size-small;
      line-height: $line-height-small;
    }
  }

  h3 {
    margin-bottom: 0;
    font-weight: 400;
  }

  h4 {
    margin-bottom: 0;
    font-weight: 800;
    text-transform: uppercase;
  }
}

.col > .btn {
  margin-bottom: $gutter-quarter;
  margin-right: $gutter-quarter;
}
</style>
