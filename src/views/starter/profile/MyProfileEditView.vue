<script setup>
import Input from '@/components/form/Input.vue'
import UserAvatar from '@/components/user/UserAvatar.vue'
import { ref, inject, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useI18n } from 'vue-i18n'

const { fetch, useForm, emitter, yup, tools } = inject('helpers')

const authStore = useAuthStore()
const { t } = useI18n()

let isLoading = ref(true)

const schema = yup.object({
  name: yup.string().required(),
  surname: yup.string().required(),
  email: yup.string().email().required(),
})

const form = useForm(schema, { resetValuesAfterSubmit: false })
const userData = computed(() => authStore.user)

form.populate(userData.value)
isLoading.value = false

async function handleSubmit() {
  try {
    // validate() rejette une ValidationError si le formulaire est invalide
    const formValues = await form.validate()

    isLoading.value = true
    formValues.login = formValues.email

    const userResponse = await fetch.put('auth', formValues)

    if (userResponse?.meta?.success) {
      authStore.refreshUserData(userResponse.data)
      emitter.emit('alert', {
        type: 'success',
        content: t('profile.views.profileUpdated'),
      })
    } else {
      form.handleApiError(userResponse)
    }
  } catch (error) {
    // validation : l'alerte et form.errors sont déjà gérées par le form helper.
    // sinon : erreur API (400, 422, ...) rejetée par le fetch helper
    if (!(error instanceof yup.ValidationError)) {
      form.handleApiError(error)
    }
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <form>
    <!-- HEADER -->
    <teleport defer to="#teleport-content-header-back-button">
      <BtnBack :route="{ 'name': 'profile_view' }" />
    </teleport>
    <teleport defer to="#teleport-content-header-title-mode">{{ $t('actions.edit') }}</teleport>
    <teleport defer to="#teleport-content-header-title-text">{{ $t('profile.router.show.title') }}</teleport>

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
              <Input name="name" :label="$t('data.firstName')" required useForm v-model="form" />
            </div>
            <div class="col col">
              <Input name="surname" :label="$t('data.lastName')" required useForm v-model="form" />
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
              <Input type="email" name="email" :label="$t('data.email')" required useForm v-model="form" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- FOOTER -->

    <teleport defer to="#teleport-content-footer-actions">
      <Btn :text="$t('actions.cancel')" :to="{ 'name': 'profile_view' }" action="alt" />
      <Btn :text="$t('actions.save')" action="main" @click="handleSubmit()" />
    </teleport>

  </form>
  <Loader :active="isLoading" />
</template>
