<script setup>
import Input from '@/components/form/Input.vue'
import { ref, inject } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useI18n } from 'vue-i18n'

const { fetch, useForm, emitter, yup } = inject('helpers')
const authStore = useAuthStore()
const { t } = useI18n()

let isLoading = ref(true)

const schema = yup.object().shape({
  password: yup.string().required(),
  new_password: yup.string().min(8).required()
    .matches(/[0-9]/, t('auth.views.forgottenPassword2.passwordMustHaveNumber'))
    .matches(/[a-z]/, t('auth.views.forgottenPassword2.passwordMustHaveLowercase'))
    .matches(/[A-Z]/, t('auth.views.forgottenPassword2.passwordMustHaveUppercase'))
    .matches(/[#?!@$%^&*\-_/.,;:'"()[\]{}\\|~`+=<>]/, t('auth.views.forgottenPassword2.passwordMustHaveSpecialChar')),
  new_password_confirmation: yup.string().oneOf([yup.ref('new_password'), null], t('auth.views.forgottenPassword2.passwordsMustMatch')),
})

const form = useForm(schema, { resetValuesAfterSubmit: true })

isLoading.value = false

async function handleSubmit() {
  try {
    const formValues = await form.validate()

    isLoading.value = true
    await fetch.post('auth/pwd/renew', formValues)
    emitter.emit('alert', {
      type: 'success',
      content: t('auth.views.forgottenPassword2.passwordHasBeenUpdated'),
    })
  } catch (error) {
    // validation : l'alerte est déjà émise par le form helper
    if (!(error instanceof yup.ValidationError)) {
      form.handleApiError(error)
    }
  } finally {
    isLoading.value = false
  }
}

async function passwordForgotten() {
  fetch.post('auth/pwd/forgot', { 'login': authStore.user.login }).then(() => {
    emitter.emit('alert', {
      type: 'success',
      content: t('auth.views.forgottenPassword.emailSent'),
    })
  },
    () => {
      emitter.emit('alert', {
        type: 'error',
        content: t('global.message.errorOccured'),
      })
    })
}
</script>

<template>
  <form>
    <!-- HEADER -->

    <teleport defer to="#teleport-content-header-back-button">
      <BtnBack :route="{ 'name': 'profile_view' }" />
    </teleport>
    <teleport defer to="#teleport-content-header-title-mode">{{ $t('actions.edit') }}</teleport>
    <teleport defer to="#teleport-content-header-title-text">{{ $t('profile.views.passwordTitle') }}</teleport>

    <!-- BODY -->

    <!-- Intro text -->
    <Section>
      <div class="margin-bottom">{{ $t('profile.views.passwordInfo') }}</div>
      <ul class="password-criteria-list">
        <li>{{ $t('auth.views.forgottenPassword2.passwordTextInfo') }}</li>
        <li>{{ $t('auth.views.forgottenPassword2.passwordMustHaveNumber') }}</li>
        <li>{{ $t('auth.views.forgottenPassword2.passwordMustHaveLowercase') }}</li>
        <li>{{ $t('auth.views.forgottenPassword2.passwordMustHaveUppercase') }}</li>
        <li>{{ $t('auth.views.forgottenPassword2.passwordMustHaveSpecialChar') }}</li>
      </ul>
    </Section>

    <!-- Current password -->
    <section class="form-section">
      <div class="grid grid--form">
        <div class="col">
          <h3 class="form-section-title">{{ $t('profile.views.passwordCurrentPassword') }}</h3>
        </div>
        <div class="col col--span-2">
          <div class="grid grid--gutter-form">
            <div class="col col--span-2">
              <Input name="password" type="password" :label="$t('profile.views.passwordCurrentPassword')" required
                useForm v-model="form" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- New password -->
    <section class="form-section">
      <div class="grid grid--form">
        <div class="col">
          <h3 class="form-section-title">{{ $t('profile.views.passwordNewPassword') }}</h3>
        </div>
        <div class="col col--span-2">
          <div class="grid grid--gutter-form">
            <div class="col">
              <Input name="new_password" type="password" :label="$t('profile.views.passwordNewPassword')" required
                useForm v-model="form" />
            </div>
            <div class="col">
              <Input name="new_password_confirmation" type="password"
                :label="$t('profile.views.passwordConfirmPassword')" required useForm v-model="form" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- FOOTER -->

    <teleport defer to="#teleport-content-footer-actions">
      <Btn :text="$t('auth.views.login.forgottenPassword')" @click="passwordForgotten()" action="text" />
      <Btn :text="$t('actions.cancel')" :to="{ 'name': 'profile_view' }" action="alt" />
      <Btn :text="$t('auth.views.forgottenPassword2.modifyPassword')" action="main" @click="handleSubmit()" />
    </teleport>

  </form>

  <Loader :active="isLoading" />
</template>
