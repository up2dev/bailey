<script setup>
import KeyValue from '@/components/form/KeyValue.vue'
import UserAvatar from '@/components/user/UserAvatar.vue'
import Tabs from '@/components/layout/Tabs.vue'
import { useAuthStore } from '@/stores/auth'

import { ref, inject, computed } from 'vue'
import { useI18n } from 'vue-i18n'

const hasTwoFactor = import.meta.env.VITE_IS_2FA_ENABLED === "true"

const { tools } = inject('helpers')
const { t } = useI18n()

const userData = ref({})
const authStore = useAuthStore()

let isLoading = ref(true)
userData.value = authStore.user
isLoading.value = false


const tabs = computed(() => [
  { routeName: 'profile_view', text: t('profile.router.show.title') },

  ...(hasTwoFactor
    ? [{ routeName: 'profile_2fa', text: t('profile.router.totp_edit.title') }]
    : []),
])

</script>

<template>
  <!-- HEADER -->
  <teleport defer to="#teleport-content-header-title-text">
    {{ $t('profile.router.show.title') }} - {{ $t('profile.views.tabsInformation') }}
  </teleport>
  <teleport defer to="#teleport-content-header-actions">
    <Btn :text="$t('actions.edit')" :to="{ name: 'profile_edit' }" icon="edit" action="alt" />
  </teleport>

  <!-- TABS -->
  <Tabs v-if="tabs.length > 1" :tabs="tabs" class="margin-bottom" />

  <!-- BODY -->

  <!-- Avatar -->
  <section class="form-section">
    <div class="grid grid--form">
      <div class="col"></div>
      <div class="col col--span-2">
        <div class="grid grid--gutter-form">
          <div class="col col--span-2">
            <UserAvatar :initials="tools.initials(`${userData.name ?? ''} ${userData.surname ?? ''}`)" size="large"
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
        <h3 class="form-section-title">Email</h3>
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

  <!-- Roles -->
  <section class="form-section form-section--no-separator">
    <div class="grid grid--form">
      <div class="col">
        <h3 class="form-section-title">{{ $t('data.roles') }}</h3>
      </div>
      <div class="col col--span-2">
        <div class="grid grid--gutter-form">
          <div class="col col--span-2">
            <KeyValue :label="$t('data.roles')" type="tags">
              <template v-for="(role, index) in userData.roles" :key="index">
                <span>{{ role.name }}</span>
              </template>
            </KeyValue>
          </div>
        </div>
      </div>
    </div>
  </section>

</template>
