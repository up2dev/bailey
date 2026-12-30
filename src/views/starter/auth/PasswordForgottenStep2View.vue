<script setup>
import Input from "@/components/form/Input.vue"
import AuthTemplate from "@/views/starter/auth/templates/AuthTemplate.vue"
import * as yup from "yup"
import { inject, ref } from "vue"
import { useRoute, useRouter } from "vue-router"
import { useI18n } from "vue-i18n"

const { useForm, fetch, emitter } = inject("helpers")
const route = useRoute()
const router = useRouter()
const { t } = useI18n()

const displayError = ref(false)

const schema = yup.object().shape({
  password: yup
    .string()
    .min(8)
    .required()
    .matches(/[0-9]/, t("auth.views.forgottenPassword2.passwordMustHaveNumber"))
    .matches(/[a-z]/, t("auth.views.forgottenPassword2.passwordMustHaveLowercase"))
    .matches(/[A-Z]/, t("auth.views.forgottenPassword2.passwordMustHaveUppercase"))
    .matches(/[#?!@$%^&*\-_/.,;:'"()[\]{}\\|~`+=<>]/, t("auth.views.forgottenPassword2.passwordMustHaveSpecialChar")),
  password_confirmation: yup
    .string()
    .oneOf([yup.ref("password"), null], t("auth.views.forgottenPassword2.passwordsMustMatch")),
})

const form = useForm(schema)

function handleSubmit() {
  form.validate().then((formValues) => {
    fetch.post("auth/pwd/" + route.params.token, formValues).then(
      (response) => {
        if (response && response?.meta?.success) {
          emitter.emit("alert", {
            type: "success",
            content:
              route.name == "passwordCreation"
                ? t("auth.views.passwordCreation.passwordHasBeenCreated")
                : t("auth.views.forgottenPassword2.passwordHasBeenUpdated"),
          })
          router.push({ name: "login" })
        }
      },
      () => {
        displayError.value = true
      },
    )
  }).catch(() => {
    // formulaire invalide : l'alerte est déjà émise par le form helper
  })
}
</script>

<template>
  <AuthTemplate>
    <template #content>
      <h1 class="text-align-center">
        {{
          route.name == "passwordCreation"
            ? $t("auth.views.passwordCreation.title")
            : $t("auth.views.forgottenPassword.title")
        }}
      </h1>

      <template v-if="!displayError">
        <p>{{ $t("auth.views.forgottenPassword2.introText") }}</p>
        <ul>
          <li>{{ $t("auth.views.forgottenPassword2.passwordTextInfo") }}</li>
          <li>{{ $t("auth.views.forgottenPassword2.passwordMustHaveNumber") }}</li>
          <li>{{ $t("auth.views.forgottenPassword2.passwordMustHaveLowercase") }}</li>
          <li>{{ $t("auth.views.forgottenPassword2.passwordMustHaveUppercase") }}</li>
          <li>{{ $t("auth.views.forgottenPassword2.passwordMustHaveSpecialChar") }}</li>
        </ul>

        <form @submit.prevent="handleSubmit">
          <Input
            name="password"
            type="password"
            :label="$t('auth.views.global.password')"
            useForm
            v-model="form"
            required
            :placeholder="$t('auth.views.global.passwordPlaceholder')"
            :textInfo="$t('auth.views.forgottenPassword2.passwordTextInfo')"
          />

          <Input
            name="password_confirmation"
            type="password"
            :label="$t('auth.views.forgottenPassword2.confirmPassword')"
            useForm
            v-model="form"
            required
            :placeholder="$t('auth.views.global.passwordPlaceholder')"
          />

          <div class="text-align-center">
            <Btn
              type="submit"
              :text="
                route.name == 'passwordCreation'
                  ? $t('auth.views.passwordCreation.creationPassword')
                  : $t('auth.views.forgottenPassword2.modifyPassword')
              "
              block
              icon="password"
              icon-after
              action="main"
            />
          </div>
        </form>

        <div class="auth.views-form-links">
          <div></div>
          <div>
            <!--<router-link :to="{ name: 'login' }">{{ $t("auth.views.global.logIn") }}</router-link>-->
          </div>
        </div>
      </template>

      <template v-if="displayError">
        <p class="color-error">
          {{ $t("auth.views.forgottenPassword2.linkExpired") }}
        </p>
        <p>
          <Btn
            :to="{ name: 'passwordForgottenStep1' }"
            :text="$t('auth.views.forgottenPassword2.resetPasswordAgain')"
            block
            action="main"
          />
        </p>
      </template>
    </template>
  </AuthTemplate>
</template>
