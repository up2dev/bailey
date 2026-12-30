<script setup>
import Breadcrumbs from "@/components/base/Breadcrumbs.vue"
import Pagination from "@/components/list/Pagination.vue"
import Alert from "@/components/base/Alert.vue"
import ProgressBar from "@/components/base/ProgressBar.vue"
import Tag from "@/components/base/Tag.vue"
import UserAvatar from "@/components/user/UserAvatar.vue"
import UserName from "@/components/user/UserName.vue"
import UserID from "@/components/user/UserID.vue"

import { ref, watch } from "vue"
import { useRoute } from "vue-router"
import Section from "@/components/layout/Section.vue"

const route = useRoute()

function onClickOutside() {
  console.log("CLICK OUTSIDE!")
}

let pagination = ref({
  page: 1,
  last: 20,
})

updatePagination()
watch(
  () => route.query,
  async () => {
    updatePagination()
  }
)

function updatePagination() {
  if (route.query.page) {
    pagination.value.page = route.query.page
  }
}
</script>

<template>

  <Section class="section--styleguide">
    <h2 id="pagination">Pagination <a href="#pagination" title="Direct link">#</a></h2>

    <Pagination :data="pagination" />
  </Section>

  <Section class="section--styleguide">
    <h2 id="progress-bar">Progress bar <a href="#progress-bar" title="Direct link">#</a></h2>

    <ProgressBar :value="60" aria-label="Progress" />
  </Section>

  <Section class="section--styleguide">
    <h2 id="inline-alert">Inline alert <a href="#inline-alert" title="Direct link">#</a></h2>

    <Alert type="info" content="Alerte dans une page, sans croix ni barre de temps" inline />
  </Section>

  <Section class="section--styleguide">
    <h2 id="breadcrumbs">Breadcrumbs <a href="#breadcrumbs" title="Direct link">#</a></h2>

    <h3>Default</h3>
    <Breadcrumbs class="margin-bottom" />

    <h3>Multiple lines</h3>
    <Breadcrumbs :crumbs="[
      { label: 'Clients', to: { name: 'styleguide-home' } },
      { label: 'ALSACE HAD - M. Frédéric LEYRET', to: { name: 'styleguide-home' } },
      { label: 'Site institutionnel', to: { name: 'styleguide-home' } },
      { label: 'Fiches', to: { name: 'styleguide-home' } },
      { label: 'Environnement de développement', to: { name: 'styleguide-home' } },
    ]" class="margin-bottom" style="max-width: 50rem;" />

    <h3>Items truncation</h3>
    <Breadcrumbs :crumbs="[
      { label: 'Clients', to: { name: 'styleguide-home' } },
      { label: 'ALSACE Lorem ipsum dolor sit amet consectetur adipisicing - M. Frédéric LEYRET', to: { name: 'styleguide-home' } },
      { label: 'Site institutionnel', to: { name: 'styleguide-home' } },
      { label: 'Fiches', to: { name: 'styleguide-home' } },
      { label: 'Environnement de développement sit amet consectetur adipisicing', to: { name: 'styleguide-home' } },
    ]" class="margin-bottom" />
  </Section>

  <Section class="section--styleguide">
    <h2 id="tags">Tags <a href="#tags" title="Direct link">#</a></h2>

    <h3>Default tags</h3>
    <div class="tags margin-bottom">
      <Tag text="Simple" />
      <Tag text="With icon" icon="error" />
      <Tag text="With icon after" icon="menu" icon-after />
      <Tag icon="download" icon-after />
    </div>

    <h3>Button tags</h3>
    <div class="tags margin-bottom">
      <Tag button text="Button" />
      <Tag button text="Button with icon" icon="error" />
      <Tag button text="Button with icon after" icon="close" icon-after />
      <Tag button icon="download" aria-label="Download" icon-after />
    </div>
    <div class="tags margin-bottom">
      <Tag button text="Button base" />
      <Tag button text="Button :hover" class="styleguide-state-hover" />
      <Tag button text="Button :focus" class="styleguide-state-focus" />
      <Tag button disabled text="Button disabled" />
    </div>
    <h4>Link tags</h4>
    <div class="tags margin-bottom">
      <Tag href="#FOO" text="Tag with href" />
      <Tag href="https://example.com" text="Tag with external href and icon" icon="error" />
      <Tag :to="{ name: 'home' }" text="Tag with :to" />
      <Tag :to="{ name: 'styleguide' }" text="Tag with :to and icon after" icon="close" icon-after />
    </div>

    <h3>Boolean tags</h3>
    <div class="tags margin-bottom">
      <Tag text="False" bool />
      <Tag text="True" bool bool-true />
    </div>

    <h3>Custom color tags</h3>
    <div class="tags margin-bottom">
      <Tag text="Primary" icon="home" color="primary" />
      <Tag text="Secondary" icon="menu" color="secondary" icon-after />
      <Tag text="Accent" icon="smiley" color="accent" />
      <Tag text="Gray" icon="smiley" color="gray" />
    </div>
    <div class="tags margin-bottom">
      <Tag text="Custom color 1" icon="smiley" color="custom-color-1" />
      <Tag text="Custom color 2" icon="smiley" color="custom-color-2" icon-after />
      <Tag text="Custom color 3" icon="smiley" color="custom-color-3" />
    </div>
    <div class="tags margin-bottom">
      <template v-for="index in 19" :key="index">
        <Tag :text="`Material ${index}`" :color="`material-${index}`" />
      </template>
    </div>
    <div class="tags margin-bottom">
      <template
        v-for="(color, index) in [
          'lime',
          'green',
          'emerald',
          'teal',
          'cyan',
          'cobalt',
          'indigo',
          'violet',
          'pink',
          'magenta',
          'crimson',
          'red',
          'orange',
          'amber',
          'yellow',
          'brown',
          'olive',
          'steel',
          'mauve',
          'sienna',
        ]"
        :key="index"
      >
        <Tag :text="`Metro ${color}`" :color="`metro-${color}`" />
      </template>
    </div>

    <h3>Truncated tags</h3>
    <div class="tags margin-bottom">
      <Tag
        text="Lorem ipsum dolor sit amet, consectetur adipisicing elit. Excepturi amet, quidem dicta ipsum nam autem ut delectus quasi? Similique laudantium aut at corrupti saepe veniam repellendus nisi in voluptates illo!"
        style="max-width: 20rem"
      />
      <Tag
        text="Lorem ipsum dolor sit amet, consectetur adipisicing elit. Excepturi amet, quidem dicta ipsum nam autem ut delectus quasi? Similique laudantium aut at corrupti saepe veniam repellendus nisi in voluptates illo!"
        style="max-width: 20rem"
        icon="download" icon-after
      />
      <Tag
        text="Lorem ipsum dolor sit amet, consectetur adipisicing elit. Excepturi amet, quidem dicta ipsum nam autem ut delectus quasi? Similique laudantium aut at corrupti saepe veniam repellendus nisi in voluptates illo!"
        button
        icon="smiley"
        style="max-width: 20rem"
      />
    </div>
  </Section>

  <Section class="section--styleguide">
    <h2 id="avatar">Avatar <a href="#avatar" title="Direct link">#</a></h2>

    <div class="grid">
      <div class="col">
        <h3>Default avatar</h3>

        <h4>No image</h4>

        <div class="v-padding">
          <UserAvatar initials="AB" />
        </div>

        <h4>With avatar image</h4>

        <div class="v-padding">
          <UserAvatar :image="'https://i.pravatar.cc/80'" initials="MH" />
        </div>

        <h3>Small avatar</h3>

        <div class="v-padding">
          <UserAvatar :image="'https://i.pravatar.cc/40'" initials="XY" size="small" />
        </div>

        <div class="v-padding">
          <UserAvatar initials="PB" size="small" color="7" />
        </div>
      </div>
      <div class="col">
        <h3>Big avatar</h3>

        <div class="v-padding">
          <UserAvatar :image="'https://i.pravatar.cc/180'" initials="XY" size="large" />
        </div>

        <div class="v-padding">
          <UserAvatar initials="MB" size="large" color="14" />
        </div>
      </div>
      <div class="col">
        <h3>User name</h3>

        <h4>Default size</h4>

        <div class="v-padding">
          <UserName firstName="Marie-Helene" lastName="Latourette" />
        </div>

        <h4>Small size</h4>

        <div class="v-padding">
          <UserName firstName="Dany" lastName="Montroy" size="small" />
        </div>

        <h4>Block style</h4>

        <div class="v-padding">
          <UserName firstName="Sandrine" lastName="Daigre" layout="block" />
        </div>

        <h4>Reverse style</h4>

        <div class="v-padding">
          <UserName firstName="Jean-Sebastien" lastName="Maury" order="reverse" />
        </div>

        <h4>Mixed style</h4>

        <div class="v-padding">
          <UserName
            firstName="Eulalie"
            lastName="Dubreuil"
            size="small"
            layout="block"
            order="reverse"
          />
        </div>
      </div>
      <div class="col">
        <h3>User ID</h3>

        <h4>Base user ID</h4>

        <div class="v-padding">
          <UserID
            userNameFirstName="Marc-Henri"
            userNameLastName="Lefebure"
            userNameSize="small"
            userNameLayout="block"
            :userAvatarImage="'https://i.pravatar.cc/81'"
            userAvatarSize="small"
          />
        </div>

        <div class="v-padding">
          <UserID
            userNameFirstName="Sandrine"
            userNameLastName="Daigre"
            userAvatarSize="small"
            userAvatarColor="11"
          />
        </div>
      </div>
    </div>
  </Section>

  <Section class="section--styleguide">
    <h2 id="click-outside-directive">Click outside directive <a href="#click-outside-directive" title="Direct link">#</a></h2>

    <div
      style="padding: 5rem; background: #333; color: #fff"
      v-click-outside="onClickOutside"
    >
      Try clicking outside of this div, and check the console
    </div>
  </Section>

  <Section class="section--styleguide">
    <h2 id="static-images">Static images <a href="#static-images" title="Direct link">#</a></h2>

    <div class="grid">
      <div class="col">
        <h3>With <code>&lt;img&gt;</code> tag</h3>

        <img
          src="@/assets/img/static/styleguide-vuejs-wallpaper.jpg"
          alt="Tralala"
          class="margin-bottom"
          style="max-width: 100%"
        />
      </div>

      <div class="col">
        <h3>With <code>background-image</code> CSS</h3>

        <div class="stylaguide-demo-background-image"></div>
      </div>
    </div>
  </Section>
</template>

<style lang="scss" scoped>
.stylaguide-demo-background-image {
  width: 100%;
  max-width: 40rem;
  height: 30rem;

  background-image: url("@/assets/img/static/styleguide-vuejs-wallpaper.jpg");
  background-position: 50% 50%;
  background-size: cover;
}
</style>
