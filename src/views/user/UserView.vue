<script setup>
import KeyValue from '@/components/form/KeyValue.vue'
import UserAvatar from '@/components/user/UserAvatar.vue'

import { ref, inject } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const { fetch, tools, emitter } = inject('helpers')
const authStore = useAuthStore()
const route = useRoute()
const userData = ref({})

let isLoading = ref(true)
const userResponse = await fetch.get('user/' + route.params.user_id)
userData.value = userResponse.data
emitter.emit("update-breadcrumbs", [
  { name: "user_id", designation: `Utilisateur : ${userData.value.name} ${userData.value.surname}` },
])
isLoading.value = false
</script>

<template>
  <!-- HEADER -->

  <teleport defer to="#teleport-content-header-back-button">
    <BtnBack :route="{ 'name': 'user_list' }" />
  </teleport>
  <teleport defer to="#teleport-content-header-title-text">
    {{ $t('user.router.show.title') }}<span> - {{ userData.name }} {{ userData.surname }}</span>
  </teleport>
  <teleport defer to="#teleport-content-header-actions">
    <Btn v-if="authStore.hasAccess('user', 'update')" :text="$t('user.views.edit')" action="alt" icon="edit"
      :to="{ name: 'user_edit', param: { 'user_id': userData.id } }" />
  </teleport>

  <!-- BODY -->

  <!-- Avatar -->
  <section class="form-section">
    <div class="grid grid--form">
      <div class="col"></div>
      <div class="col col--span-2">
        <div class="grid grid--gutter-form">
          <div class="col col--span-2">
            <UserAvatar :initials="tools.initials(`${userData.name} ${userData.surname}`)" size="large"
              :color="(userData.id % 18)" class="margin-auto" />
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Identity -->
  <section class="form-section">
    <div class="grid grid--form">
      <div class="col">
        <h3 class="form-section-title">{{ $t('data.identity') }}</h3>
      </div>
      <div class="col col--span-2">
        <div class="grid grid--gutter-form">
          <div class="col col">
            <KeyValue :label="$t('data.firstName')" :value="userData.name" />
          </div>
          <div class="col col">
            <KeyValue :label="$t('data.lastName')" :value="userData.surname" />
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Email -->
  <section class="form-section">
    <div class="grid grid--form">
      <div class="col">
        <h3 class="form-section-title">{{ $t('data.email') }}</h3>
      </div>
      <div class="col col--span-2">
        <div class="grid grid--gutter-form">
          <div class="col col--span-2">
            <KeyValue :label="$t('data.email')" :value="userData.email" />
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Roles and is-active -->
  <section class="form-section form-section--no-separator">
    <div class="grid grid--form">
      <div class="col">
        <h3 class="form-section-title">{{ $t('data.status') }}</h3>
      </div>
      <div class="col col--span-2">
        <div class="grid grid--gutter-form">
          <!-- Roles -->
          <div class="col">
            <KeyValue v-if="userData.roles.length > 0" :label="$t('data.roles')" type="tags">
              <template v-for="(role, index) in userData.roles" :key="index">
                <span>{{ role.name }}</span>
              </template>
            </KeyValue>
            <KeyValue v-else :label="$t('data.roles')" />
          </div>
          <!-- Is active -->
          <div class="col">
            <KeyValue :label="$t('data.isActive')" :value="userData.is_active" />
          </div>
          <!-- Created at -->
          <div class="col">
            <KeyValue :label="$t('data.createdAt')" :value="userData.created_at" type="date" />
          </div>
        </div>
      </div>
    </div>
  </section>

</template>
