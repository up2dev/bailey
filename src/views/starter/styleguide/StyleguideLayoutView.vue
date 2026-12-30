<script setup>
import { ref, inject } from "vue";
import Alert from "@/components/base/Alert.vue"
import Modal from "@/components/layout/Modal.vue";
import MenuItem from "@/components/menu/MenuItem.vue";
import Select from "@/components/form/Select.vue";
import DatePicker from "@/components/form/DatePicker.vue"
import Section from "@/components/layout/Section.vue";
import ItemsWrapper from "@/components/layout/ItemsWrapper.vue";
import Tag from "@/components/base/Tag.vue";
import BlockCode from "@/components/base/BlockCode.vue";

const { emitter } = inject("helpers");

const loaderButtonActive = ref(false);
const loaderLocalActive = ref(true);

const modal1Active = ref(false);
const modal2Active = ref(false);
const modal3Active = ref(false);
const modal4Active = ref(false);
const modal5Active = ref(false);
const modal6Active = ref(false);
const modal7Active = ref(false);
const modal8Active = ref(false);
const modal9Active = ref(false);
const modal10Active = ref(false);
const modal11Active = ref(false);
const modal12Active = ref(false);
const modal13Active = ref(false);

function onButtonLoadingStart() {
  loaderButtonActive.value = !loaderButtonActive.value;
  window.setTimeout(() => {
    loaderButtonActive.value = false;
  }, 3000);
}

function onGlobalLoadingStart() {
  emitter.emit("loader-global", { status: "loading" });
  window.setTimeout(() => {
    emitter.emit("loader-global", { status: "loaded" });
  }, 3000);
}

function brokenFunction() {
  console.foo();
}

const options1 = [
  {
    id: "0",
    name: "Option 1",
  },
  {
    id: "1",
    name: "Option 2",
  },
  {
    id: "2",
    name: "Option 3",
  },
  {
    id: "3",
    name: "Option 4",
  },
  {
    id: "4",
    name: "Option 5",
  },
  {
    id: "5",
    name: "Option 6",
  },
  {
    id: "6",
    name: "Option 7",
  },
  {
    id: "7",
    name: "Option 8",
  },
  {
    id: "8",
    name: "Option 9",
  },
];
</script>

<template>
  <!-- FLOATING UI -->

  <Section class="section--styleguide">
    <h2 id="tooltips-and-dropdowns">Tooltips and dropdowns (with Floating UI) <a href="#tooltips-and-dropdowns" title="Direct link">#</a></h2>

    <p class="styleguide-p-sourcecode margin-bottom">
      <em>Documentation:
        <a href="https://floating-vue.starpad.dev" target="_blank">https://floating-vue.starpad.dev</a>
      </em>
    </p>

    <div class="grid margin-bottom">
      <div class="col">
        <h3>Tooltip</h3>

        <Btn v-tooltip="'Tooltip text content'" action="main"> Hover me! </Btn>
      </div>

      <div class="col">
        <h3>Dropdown</h3>

        <VDropdown style="display: inline-block">
          <!-- This will be the popover target (for the events and position) -->
          <Btn action="main">Click me</Btn>
          <!-- This will be the content of the popover -->
          <template #popper> This is the popper slot content </template>
        </VDropdown>
      </div>

      <div class="col">
        <h3>Dropdown placement</h3>

        <VDropdown style="display: inline-block" placement="bottom-start">
          <!-- This will be the popover target (for the events and position) -->
          <Btn icon="kefta" aria-label="Actions" action="icon" />
          <!-- This will be the content of the popover -->
          <template #popper> placement="bottom-start" </template>
        </VDropdown>
      </div>

      <div class="col">
        <h3>Dropdown with close</h3>

        <VDropdown style="display: inline-block" placement="bottom-start">
          <!-- This will be the popover target (for the events and position) -->
          <Btn icon="kefta" aria-label="Actions" action="icon" />
          <!-- This will be the content of the popover -->
          <template #popper>
            <p>This is the popper slot content</p>
            <Btn v-close-popper action="main">Close</Btn>
          </template>
        </VDropdown>
      </div>

      <div class="col">
        <h3>Dropdown menu</h3>

        <VDropdown style="display: inline-block" placement="bottom-start">
          <!-- This will be the popover target (for the events and position) -->
          <Btn icon="kefta" aria-label="Actions" action="icon" />
          <!-- This will be the content of the popover -->
          <template #popper>
            <nav class="menu-nav">
              <ul class="menu">
                <MenuItem :itemData="{ label: 'Home', icon: 'home' }" />
                <MenuItem
                  :itemData="{
                    label: 'This is a very long menu-item name',
                    icon: 'menu',
                  }"
                />
                <MenuItem
                  :itemData="{
                    label: 'Route item',
                    icon: 'settings',
                    route: '/styleguide/colors',
                  }"
                />
                <MenuItem
                  :itemData="{
                    label: 'Active route item',
                    icon: 'check-circle',
                    route: '/styleguide/layout',
                  }"
                />
                <MenuItem :itemData="{ label: 'Information', icon: 'circle' }" />
              </ul>
            </nav>
          </template>
        </VDropdown>
      </div>

      <div class="col">
        <h3>Menu and submenu</h3>

        <VMenu style="display: inline-block" placement="bottom-start">
          <Btn action="main">Hover me!</Btn>
          <template #popper>
            <nav class="menu-nav">
              <ul class="menu">
                <MenuItem :itemData="{ label: 'Home', icon: 'home' }" />
                <VMenu placement="right-start" instant-move>
                  <MenuItem
                    :itemData="{
                      label: 'Your cart sub-menu',
                      icon: 'settings',
                      isDropdown: true,
                    }"
                  />
                  <template #popper>
                    <nav class="menu-nav">
                      <ul class="menu">
                        <MenuItem :itemData="{ label: 'Home', icon: 'home' }" />
                        <MenuItem
                          :itemData="{ label: 'Your cart', icon: 'settings' }"
                        />
                        <MenuItem
                          :itemData="{
                            label: 'This is a very long menu-item name',
                            icon: 'menu',
                          }"
                        />
                        <MenuItem
                          :itemData="{ label: 'Information', icon: 'circle' }"
                        />
                      </ul>
                    </nav>
                  </template>
                </VMenu>
                <MenuItem
                  :itemData="{
                    label: 'This is a very long menu-item name',
                    icon: 'menu',
                  }"
                />
                <VMenu placement="right-start" instant-move>
                  <MenuItem
                    :itemData="{
                      label: 'Nested sub-menus',
                      icon: 'circle',
                      isDropdown: true,
                    }"
                  />
                  <template #popper>
                    <nav class="menu-nav">
                      <ul class="menu">
                        <MenuItem :itemData="{ label: 'Home', icon: 'home' }" />
                        <MenuItem
                          :itemData="{ label: 'Your cart', icon: 'settings' }"
                        />
                        <MenuItem
                          :itemData="{
                            label: 'This is a very long menu-item name',
                            icon: 'menu',
                          }"
                        />
                        <VMenu placement="right-start" instant-move>
                          <MenuItem
                            :itemData="{
                              label: 'Child sub-menu',
                              icon: 'circle',
                              isDropdown: true,
                            }"
                          />
                          <template #popper>
                            <nav class="menu-nav">
                              <ul class="menu">
                                <MenuItem :itemData="{ label: 'Home', icon: 'home' }" />
                                <MenuItem
                                  :itemData="{ label: 'Your cart', icon: 'settings' }"
                                />
                                <MenuItem
                                  :itemData="{
                                    label: 'This is a very long menu-item name',
                                    icon: 'menu',
                                  }"
                                />
                                <MenuItem
                                  :itemData="{ label: 'Information', icon: 'circle' }"
                                />
                              </ul>
                            </nav>
                          </template>
                        </VMenu>
                      </ul>
                    </nav>
                  </template>
                </VMenu>
              </ul>
            </nav>
          </template>
        </VMenu>
      </div>

      <div class="col">
        <h3>Button with multiple actions</h3>

        <div class="btn-multiple-actions">
          <VDropdown style="display: inline-block" placement="bottom-start">
            <!-- This will be the popover target (for the events and position) -->
            <Btn action="main" icon="angle-down" aria-label="More actions" />
            <!-- This will be the content of the popover -->
            <template #popper>
              <nav class="menu-nav">
                <ul class="menu">
                  <MenuItem :itemData="{ label: 'Home', icon: 'home' }" />
                  <MenuItem
                    :itemData="{
                      label: 'This is a very long menu-item name',
                      icon: 'menu',
                    }"
                  />
                  <MenuItem
                    :itemData="{
                      label: 'Route item',
                      icon: 'settings',
                      route: '/styleguide/colors',
                    }"
                  />
                  <MenuItem
                    :itemData="{
                      label: 'Active route item',
                      icon: 'check-circle',
                      route: '/styleguide/layout',
                    }"
                  />
                  <MenuItem :itemData="{ label: 'Information', icon: 'circle' }" />
                </ul>
              </nav>
            </template>
          </VDropdown>
          <Btn action="main" text="Main action" />
        </div>
      </div>
    </div>

    <h3>Select and Datepicker in a dropdown</h3>

    <div class="grid margin-bottom">
      <div class="col">
        <VDropdown>
          <Btn action="main">Select single</Btn>
          <template #popper>
            <Select name="select_single" label="This is a select" :options="options1" />
          </template>
        </VDropdown>
      </div>
      <div class="col">
        <VDropdown>
          <Btn action="main">Select multiple</Btn>
          <template #popper>
            <Select name="select_multiple" label="This is a select" :options="options1" multiple with-tags />
          </template>
        </VDropdown>
      </div>
      <div class="col">
        <VDropdown>
          <Btn action="main">Datepicker</Btn>
          <template #popper>
            <DatePicker
              name="id_datepicker_1"
              label="Datepicker label"
              placeholder="Choose date range"
              text-info="Some more infos about the datepicker"
            />
          </template>
        </VDropdown>
      </div>
    </div>

    <h3>Select with search in a Modal</h3>

    <blockquote class="margin-bottom">
      When a searchable Select is in a Modal, the search input field cannot be focused or reached with mouse click.
      The fix consists in appending the dropdown directly into its parent, instead of the body, which is the default behavior.
      From now, Select's dropdown works this way, which solves some of the focus and tabindex issues.
    </blockquote>

    <Btn text="Open modal with Select" @click="modal13Active = true" action="main" />
  </Section>

  <!-- CONTAINER -->

  <Section class="section--styleguide">
    <h2 id="containers">Containers <a href="#containers" title="Direct link">#</a></h2>

    <h3>Base container</h3>

    <Container class="margin-bottom-double" style="outline: 4px dashed #aaa">
      <p>
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Modi dolore ab debitis
        reiciendis aliquam ullam facilis numquam laborum, perferendis, ipsam qui?
        Dignissimos quas mollitia ab odit consequuntur sit illo porro?
      </p>
    </Container>

    <h3>Fluid, full-width container</h3>

    <Container fluid style="outline: 4px dashed #aaa">
      <p>
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Modi dolore ab debitis
        reiciendis aliquam ullam facilis numquam laborum, perferendis, ipsam qui?
        Dignissimos quas mollitia ab odit consequuntur sit illo porro?
      </p>
    </Container>
  </Section>

  <!-- GRIDS -->

  <Section class="section--styleguide">
    <h2 id="grids">Grids <a href="#grids" title="Direct link">#</a></h2>
    <h3>Automatic grid</h3>

    <h4>Default automatic grid</h4>
    <div class="grid grid--styleguide margin-bottom">
      <div class="col">COLUMN</div>
      <div class="col">COLUMN</div>
      <div class="col">COLUMN</div>
      <div class="col">COLUMN</div>
    </div>

    <h4>Compact automatic grid</h4>
    <div class="grid grid--styleguide grid--compact margin-bottom">
      <div class="col">COLUMN</div>
      <div class="col">COLUMN</div>
      <div class="col">COLUMN</div>
      <div class="col">COLUMN</div>
      <div class="col">COLUMN</div>
      <div class="col">COLUMN</div>
    </div>

    <h4>Column modifiers</h4>
    <div class="grid grid--styleguide margin-bottom">
      <div class="col col--fullwidth">COLUMN FULLWIDTH</div>
      <div class="col col--span-2">COLUMN SPAN 2</div>
      <div class="col">COLUMN</div>
      <div class="col">COLUMN</div>
    </div>

    <h4>Column modifiers (compact grid)</h4>
    <div class="grid grid--styleguide grid--compact margin-bottom">
      <div class="col">COLUMN</div>
      <div class="col">COLUMN</div>
      <div class="col">COLUMN</div>
      <div class="col col--span-2">COLUMN SPAN 2</div>
      <div class="col">COLUMN</div>
      <div class="col">COLUMN</div>
      <div class="col col--span-3">COLUMN SPAN 3</div>
      <div class="col">COLUMN</div>
      <div class="col">COLUMN</div>
    </div>

    <h4>Dense grid (allows column re-ordering)</h4>
    <div class="grid grid--styleguide grid--compact grid--dense margin-bottom">
      <div class="col">COLUMN 1</div>
      <div class="col">COLUMN 2</div>
      <div class="col">COLUMN 3</div>
      <div class="col col--span-2">COLUMN 4</div>
      <div class="col">COLUMN 5</div>
      <div class="col">COLUMN 6</div>
      <div class="col col--span-3">COLUMN 7</div>
      <div class="col">COLUMN 8</div>
      <div class="col">COLUMN 9</div>
    </div>
  </Section>

  <!-- LOADERS -->

  <Section class="section--styleguide">
    <div class="margin-bottom">
      <h2 id="loader">Loader <a href="#loader" title="Direct link">#</a></h2>

      <h3>Button loader</h3>

      <div class="v-padding">
        <Btn
          :text="
            loaderButtonActive
              ? 'Button is now loading...'
              : 'Start button loading (for 3 seconds)'
          "
          loader
          :loading="loaderButtonActive"
          icon="loader"
          icon-after
          color="accent"
          @click="onButtonLoadingStart()"
        />
      </div>

      <h3>Local loader</h3>

      <div class="styleguide-loader-container margin-bottom">
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Laudantium quidem
          nesciunt inventore, consequuntur ex dolorem nulla vel, iure voluptatibus
          assumenda deleniti mollitia veniam nisi voluptatum nam quibusdam id rerum
          beatae?
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Laudantium quidem
          nesciunt inventore, consequuntur ex dolorem nulla vel, iure voluptatibus
          assumenda deleniti mollitia veniam nisi voluptatum nam quibusdam id rerum
          beatae?
        </p>
        <Loader :active="loaderLocalActive" />
      </div>

      <Btn
        :text="loaderLocalActive ? 'Stop local loading' : 'Start local loading'"
        color="primary"
        @click="loaderLocalActive = !loaderLocalActive"
      />
    </div>

    <div class="margin-bottom">
      <h3>Global loader</h3>

      <Btn
        text="Start global loading (for 3 seconds)"
        color="secondary"
        @click="onGlobalLoadingStart()"
      />
    </div>

    <div class="margin-bottom">
      <h3>All loaders</h3>

      <div class="grid">
        <div class="col">
          <h4>'grid' (default)</h4>
          <div class="styleguide-loader-container">
            <Loader active />
          </div>
        </div>
        <div class="col">
          <h4>'circle-fade'</h4>
          <div class="styleguide-loader-container">
            <Loader active type="circle-fade" />
          </div>
        </div>
        <div class="col">
          <h4>'plane'</h4>
          <div class="styleguide-loader-container">
            <Loader active type="plane" />
          </div>
        </div>
        <div class="col">
          <h4>'chase'</h4>
          <div class="styleguide-loader-container">
            <Loader active type="chase" />
          </div>
        </div>
        <div class="col">
          <h4>'bounce'</h4>
          <div class="styleguide-loader-container">
            <Loader active type="bounce" />
          </div>
        </div>
        <div class="col">
          <h4>'wave'</h4>
          <div class="styleguide-loader-container">
            <Loader active type="wave" />
          </div>
        </div>
        <div class="col">
          <h4>'pulse'</h4>
          <div class="styleguide-loader-container">
            <Loader active type="pulse" />
          </div>
        </div>
        <div class="col">
          <h4>'flow'</h4>
          <div class="styleguide-loader-container">
            <Loader active type="flow" />
          </div>
        </div>
        <div class="col">
          <h4>'swing'</h4>
          <div class="styleguide-loader-container">
            <Loader active type="swing" />
          </div>
        </div>
        <div class="col">
          <h4>'circle'</h4>
          <div class="styleguide-loader-container">
            <Loader active type="circle" />
          </div>
        </div>
        <div class="col">
          <h4>'fold'</h4>
          <div class="styleguide-loader-container">
            <Loader active type="fold" />
          </div>
        </div>
        <div class="col">
          <h4>'wander'</h4>
          <div class="styleguide-loader-container">
            <Loader active type="wander" />
          </div>
        </div>
      </div>
    </div>
  </Section>

  <!-- MODALS -->

  <Section class="section--styleguide">
    <div class="v-padding">
      <h2 id="modals">Modals <a href="#modals" title="Direct link">#</a></h2>

      <div class="v-padding">
        <h3>Default modals</h3>

        <Btn text="Open modal!" @click="modal5Active = true" action="main" />
        &nbsp;
        <Btn text="Small modal (with <Select>)" @click="modal6Active = true" action="alt" />
        &nbsp;
        <Btn text="Open large modal!" @click="modal7Active = true" action="other" />
        &nbsp;
        <Btn text="Open full modal!" @click="modal8Active = true" action="text" />
      </div>

      <div class="v-padding">
        <h3>Modals with scroll</h3>

        <Btn text="Open modal!" @click="modal1Active = true" action="important" />
        &nbsp;
        <Btn text="Open small modal!" @click="modal2Active = true" action="other" />
        &nbsp;
        <Btn text="Open large modal!" @click="modal3Active = true" action="alt" />
        &nbsp;
        <Btn text="Open full modal!" @click="modal4Active = true" action="main" />
      </div>

      <div class="v-padding">
        <h3>Modals modifiers</h3>

        <Btn text="No header" @click="modal9Active = true" action="important" />
        &nbsp;
        <Btn text="No footer" @click="modal10Active = true" action="other" />
        &nbsp;
        <Btn text="Only body" @click="modal11Active = true" action="alt" />
        &nbsp;
        <Btn text="No padding" @click="modal12Active = true" action="main" />
      </div>

      <div class="v-padding">
        <h3>Error catching modals</h3>

        <Btn text="Throw error!" @click="brokenFunction()" action="important" />
      </div>
    </div>
  </Section>

  <!-- ALERTS -->

  <Section class="section--styleguide">
    <h2 id="alert">Alert <a href="#alert" title="Direct link">#</a></h2>

    <div class="grid">
      <div class="col">
        <h3>Info alert (default)</h3>

        <div class="v-padding">
          <Alert content="<p><b>Lorem ipsum</b></p> <p>Dolor sit amet ipsum dolor sit amet consectetur adipisicing elit. Odio, doloremque.</p>" />
        </div>
      </div>
      <div class="col">
        <h3>Info success</h3>

        <div class="v-padding">
          <Alert content="<p><b>Quam quidem aspernatur sed maxime reiciendis amet consectetur adipisicing elit</b></p> <p>Lorem ipsum <a href='#'>dolor sit amet</a></p>" type="success" />
        </div>
      </div>
      <div class="col">
        <h3>Info warning</h3>

        <div class="v-padding">
          <Alert
            content="Non voluptatem eum sit optio, minus libero commodi quisquam modi, vel dignissimos, obcaecati ea cum. Illum vel quam qui delectus culpa officia. Natus vel consectetur, sapiente eos consequuntur voluptatem, excepturi, . Dolores!"
            type="warning"
          />
        </div>
      </div>
      <div class="col">
        <h3>Info error</h3>

        <div class="v-padding">
          <Alert
            content="<p><b>Lorem, ipsum dolor sit amet consectetur adipisicing elit. Sit velit pariatur voluptatibus fugiat! </b></p> <p>Lorem ipsum dolor sit amet consectetur adipisicing elit.
        Placeat consequuntur voluptatum cumque quod nobis quos soluta fuga excepturi,
        repudiandae ipsa laudantium beatae quia harum sed rerum id, deleniti enim debitis!</p>"
            type="error"
            :duration="10000"
          />
        </div>
      </div>

      <div class="col col--fullwidth">
        <h3>Alerts panel (see below)</h3>

        <div class="v-padding">
          <Btn
            text="Fire error!"
            color="primary"
            @click="
              emitter.emit('alert', {
                type: 'error',
                content: '<p><b>This is an error alert.</b></p> <p>Dolor sit amet ipsum dolor sit amet consectetur adipisicing elit. Odio, doloremque.</p>',
              })
            "
          />
          &nbsp;
          <Btn
            text="Fire warning!"
            color="primary"
            @click="
              emitter.emit('alert', {
                type: 'warning',
                content: '<p><b>This is an warning alert.</b></p> <p>Quam quidem aspernatur sed maxime reiciendis amet consectetur adipisicing elit</p> <p>Lorem ipsum <a href=\'#\'>dolor sit amet</a></p>',
              })
            "
          />
          &nbsp;
          <Btn
            text="Fire success!"
            color="primary"
            @click="
              emitter.emit('alert', {
                type: 'success',
                content: 'This is an success alert.',
              })
            "
          />
          &nbsp;
          <Btn
            text="Fire info (for 10s)!"
            color="primary"
            @click="
              emitter.emit('alert', {
                type: 'info',
                content: 'This is an info alert (10s).',
                duration: 10000,
              })
            "
          />
        </div>
      </div>
    </div>
  </Section>

  <!-- SCROLLBARS -->

  <Section class="section--styleguide">
    <h2 id="scrollbars">Scrollbars <a href="#scrollbars" title="Direct link">#</a></h2>

    <div class="styleguide-scrollbar-container">
      <div class="styleguide-scrollbar-content">
        Lorem ipsum dolor sit amet, consectetur adipisicing elit. Molestias eos sint quisquam dicta corporis, magni corrupti voluptatem. Nam est obcaecati, labore suscipit, odio mollitia impedit nemo dolor quis ipsam eveniet repellat sit id distinctio nihil consectetur adipisci! Voluptatem fuga odio cumque aspernatur? Unde officiis iure quae at pariatur. Pariatur illo facere quae minima nobis nulla aperiam sit magni dolorum! Fuga non, cumque, quibusdam a expedita, veniam debitis earum sit dolores beatae reiciendis vitae asperiores ut. Ut animi modi blanditiis dolores quibusdam, neque iste quod! Numquam omnis, recusandae quis fugit accusamus fugiat voluptatum, necessitatibus nisi quaerat distinctio tempore vero iure cum.
      </div>
    </div>
  </Section>

  <!-- ITEMS WRAPPER -->

  <Section class="section--styleguide">
    <h2 id="items-wrapper">Items Wrapper <a href="#items-wrapper" title="Direct link">#</a></h2>

    <div class="">
      <div class="">
        <div style="max-width: 600px; border: 1px solid #ccc" class="margin-bottom">
          <ItemsWrapper>
            <Tag text="Administrateur" />
            <Tag text="Rédacteur" />
          </ItemsWrapper>
        </div>

        <div style="max-width: 600px; border: 1px solid #ccc" class="margin-bottom">
          <ItemsWrapper>
            <Tag text="Utilisateur" />
            <Tag text="Développeur" />
            <Tag text="Modérateur" />
          </ItemsWrapper>
        </div>

        <div style="max-width: 500px; border: 1px solid #ccc" class="margin-bottom">
          <ItemsWrapper>
            <Tag text="Éditeur" />
            <Tag text="Auteur" />
            <Tag text="Designer" />
            <Tag text="Manager" />
            <Tag text="Contributeur" />
            <Tag text="Testeur" />
            <Tag text="Architecte" />
            <Tag text="Analyste" />
            <Tag text="Support" />
            <Tag text="Client" />
            <Tag text="Visiteur" />
            <Tag text="Invité" />
          </ItemsWrapper>
        </div>

        <div style="max-width: 500px; border: 1px solid #ccc" class="margin-bottom">
          <ItemsWrapper>
            <Tag text="Éditeur" />
            <Tag text="Auteur" />
            <Tag text="Designer" />
            <Tag text="Manager" />
            <Tag text="Contributeur" />
            <Tag text="Testeur" />
            <Tag text="Architecte" />
            <Tag text="Analyste" />
            <Tag text="Support" />
            <Tag text="Client" />
            <Tag text="Visiteur" />
            <Tag text="Invité" />
            <Tag text="Développeur" />
            <Tag text="Modérateur" />
            <Tag text="Administrateur" />
            <Tag text="Rédacteur" />
            <Tag text="Consultant" />
            <Tag text="Formateur" />
            <Tag text="Stagiaire" />
            <Tag text="Directeur" />
            <Tag text="Ingénieur" />
            <Tag text="Technicien" />
            <Tag text="Chercheur" />
            <Tag text="Comptable" />
            <Tag text="Commercial" />
            <Tag text="Secrétaire" />
            <Tag text="Assistant" />
            <Tag text="Coordinateur" />
            <Tag text="Planificateur" />
            <Tag text="Superviseur" />
          </ItemsWrapper>
        </div>

        <div style="max-width: 700px; border: 1px solid #ccc">
          <ItemsWrapper>
            <Tag text="Éditeur" />
            <Tag text="Auteur" />
            <Tag text="Designer" />
            <Tag text="Manager" />
            <Tag text="Contributeur" />
            <Tag text="Testeur" />
            <Tag text="Architecte" />
            <Tag text="Analyste" />
            <Tag text="Support" />
            <Tag text="Client" />
            <Tag text="Visiteur" />
            <Tag text="Invité" />
            <Tag text="Développeur" />
            <Tag text="Modérateur" />
            <Tag text="Administrateur" />
            <Tag text="Rédacteur" />
            <Tag text="Consultant" />
            <Tag text="Formateur" />
            <Tag text="Stagiaire" />
            <Tag text="Directeur" />
            <Tag text="Ingénieur" />
            <Tag text="Technicien" />
            <Tag text="Chercheur" />
            <Tag text="Comptable" />
            <Tag text="Commercial" />
            <Tag text="Secrétaire" />
            <Tag text="Assistant" />
            <Tag text="Coordinateur" />
            <Tag text="Planificateur" />
            <Tag text="Superviseur" />
          </ItemsWrapper>
        </div>
      </div>
    </div>
  </Section>

  <!-- CONTENT LAYOUT CODE DOC -->

  <Section class="section--styleguide">
    <h2>Content layout and teleport targets</h2>

    <BlockCode language="html" :code='`<template>
  <!-- HEADER -->
  <teleport defer to="#teleport-content-header-top-left"></teleport>
  <teleport defer to="#teleport-content-header-top-right"></teleport>

  <teleport defer to="#teleport-content-header-back-button"><Btn action="tool" icon="arrow-left" aria-label="Back" /></teleport>
  <teleport defer to="#teleport-content-header-title-mode">TITLE MODE</teleport>
  <teleport defer to="#teleport-content-header-title-text">Title Text</teleport>
  <teleport defer to="#teleport-content-header-actions"><Btn action="main" icon="plus" text="Main action button"/> </teleport>

  <teleport defer to="#teleport-content-header-bottom-left"></teleport>
  <teleport defer to="#teleport-content-header-bottom-right"></teleport>

  <!-- BODY -->
  <Section>
    <!-- Content body goes here... -->
    <!-- Note: <Container> is forbidden here! -->
  </Section>

  <!-- FOOTER -->
  <teleport defer to="#teleport-content-footer-actions">
    <Btn text="Other action" action="text" />
    <Btn text="Alt action" action="alt" />
    <Btn text="Main action" action="main" @click="handleSubmit()" />
  </teleport>
</template>`' />
  </Section>

  <!-- MODALS MARKUP -->

  <div class="styleguide-modals-wrapper">
    <Modal
      title="The no-scroll modal title"
      :active="modal5Active"
      @modal-close="modal5Active = false"
    >
      <template v-slot:modal-body>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
      </template>
      <template v-slot:modal-footer>
        <Btn text="Annuler" action="alt" @click="modal5Active = false" />
        <Btn text="Valider" action="main" />
      </template>
    </Modal>

    <Modal
      title="The no-scroll, small modal title"
      :active="modal6Active"
      @modal-close="modal6Active = false"
      size="sm"
    >
      <template v-slot:modal-body>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <Select name="foo" label="This is a select" :options="options1" />
      </template>
      <template v-slot:modal-footer>
        <Btn text="Niet" action="alt" @click="modal6Active = false" />
        <Btn text="Valider le truc" action="main" />
      </template>
    </Modal>

    <Modal
      title="The no-scroll, large modal title"
      :active="modal7Active"
      @modal-close="modal7Active = false"
      size="lg"
    >
      <template v-slot:modal-body>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
      </template>
      <template v-slot:modal-footer>
        <Btn text="Annuler" action="alt" @click="modal7Active = false" />
        <Btn text="Valider" action="main" />
      </template>
    </Modal>

    <Modal
      title="The no-scroll, full modal title"
      :active="modal8Active"
      @modal-close="modal8Active = false"
      size="full"
   >
      <template v-slot:modal-body>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <div style="height: 2000px; width: 200px; background: tomato"></div>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
      </template>
      <template v-slot:modal-footer>
        <Btn text="Annuler" action="alt" @click="modal8Active = false" />
        <Btn text="Valider" action="main" />
      </template>
    </Modal>

    <Modal
      title="The scroll modal title"
      :active="modal1Active"
      @modal-close="modal1Active = false"
      :no-scroll="false"
    >
      <template v-slot:modal-body>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
      </template>
      <template v-slot:modal-footer>
        <Btn text="Annuler" action="alt" @click="modal1Active = false" />
        <Btn text="Valider" action="main" />
      </template>
    </Modal>

    <Modal
      title="The small modal title"
      :active="modal2Active"
      @modal-close="modal2Active = false"
      size="sm"
      :no-scroll="false"
    >
      <template v-slot:modal-body>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
      </template>
      <template v-slot:modal-footer>
        <Btn text="Annuler" action="alt" @click="modal2Active = false" />
        <Btn text="Valider" action="main" />
      </template>
    </Modal>

    <Modal
      title="The large modal title"
      :active="modal3Active"
      @modal-close="modal3Active = false"
      size="lg"
      :no-scroll="false"
    >
      <template v-slot:modal-body>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
      </template>
      <template v-slot:modal-footer>
        <Btn text="Annuler" action="alt" @click="modal3Active = false" />
        <Btn text="Valider" action="main" />
      </template>
    </Modal>

    <Modal
      title="The full modal title"
      :active="modal4Active"
      @modal-close="modal4Active = false"
      size="full"
      :no-scroll="false"
    >
      <template v-slot:modal-body>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <div style="height: 2000px; width: 200px; background: tomato"></div>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
      </template>
      <template v-slot:modal-footer>
        <Btn text="Annuler" action="alt" @click="modal4Active = false" />
        <Btn text="Valider" action="main" />
      </template>
    </Modal>

    <Modal
      title="The no-header modal title"
      :active="modal9Active"
      @modal-close="modal9Active = false"
      size="sm"
      no-header
    >
      <template v-slot:modal-body>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
      </template>
      <template v-slot:modal-footer>
        <Btn text="No!" action="alt" @click="modal9Active = false" />
        <Btn text="D'accord version longue" action="main" />
      </template>
    </Modal>

    <Modal
      title="The no-footer modal title"
      :active="modal10Active"
      @modal-close="modal10Active = false"
      size="sm"
      no-footer
    >
      <template v-slot:modal-body>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
      </template>
      <template v-slot:modal-footer>
        <Btn text="Annuler" action="alt" @click="modal10Active = false" />
        <Btn text="Valider" action="main" />
      </template>
    </Modal>

    <Modal
      title="The only-body modal title"
      :active="modal11Active"
      @modal-close="modal11Active = false"
      size="sm"
      no-header no-footer
    >
      <template v-slot:modal-body>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
      </template>
      <template v-slot:modal-footer>
        <Btn text="Annuler" action="alt" @click="modal11Active = false" />
        <Btn text="Valider" action="main" />
      </template>
    </Modal>

    <Modal
      title="The no-padding modal title"
      :active="modal12Active"
      @modal-close="modal12Active = false"
      size="sm"
      no-padding
    >
      <template v-slot:modal-body>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
      </template>
      <template v-slot:modal-footer>
        <Btn text="Annuler" action="alt" @click="modal12Active = false" />
        <Btn text="Valider" action="main" />
      </template>
    </Modal>

    <Modal
      title="The modal with a searchable Select"
      :active="modal13Active"
      @modal-close="modal13Active = false"
      no-scroll
    >
      <template v-slot:modal-body>
        <p>
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Eius error repellendus,
          alias inventore accusantium reiciendis, voluptas, consequuntur assumenda aliquid
          quos vitae officia delectus necessitatibus nihil suscipit. Incidunt suscipit
          modi doloremque.
        </p>
        <Select name="foo" label="This is a select" :options="options1" search />
        <!-- <Select name="foo" label="This is a multiple select" :options="options1" multiple search /> -->
      </template>
      <template v-slot:modal-footer>
        <Btn text="Annuler" @click="modal13Active = false" />
        <Btn text="Valider" action="main" />
      </template>
    </Modal>

  </div>
</template>

<style lang="scss" scoped>
@use "/src/assets/scss/variables" as *;

.grid--styleguide {
  > .col {
    padding: $gutter-half;
    outline: 4px dashed #aaa;
  }
}

.styleguide-loader-container {
  position: relative;
  min-height: 10rem;
  padding: $gutter;
  border: 1px solid var(--color-outline-light);
  // margin-bottom: $gutter;

  > p {
    &:last-of-type {
      margin-bottom: 0;
    }
  }
}

.styleguide-scrollbar-container {
  max-width: 24rem;
  max-height: 12rem;
  overflow: auto;
}

.styleguide-scrollbar-content {
  width: 36rem;
}
</style>
