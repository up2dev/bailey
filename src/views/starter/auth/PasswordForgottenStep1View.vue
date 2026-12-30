<script setup>
import Input from "@/components/form/Input.vue"
import { object, string } from "yup"
import { inject } from "vue"
import { useI18n } from "vue-i18n"
import AuthTemplate from "@/views/starter/auth/templates/AuthTemplate.vue"

const { useForm, fetch, emitter } = inject("helpers")

const { t } = useI18n()

const schema = object({
  login: string().required(),
})

const form = useForm(schema)

function handleSubmit() {
  form.validate().then((formValues) => {
    fetch.post("auth/pwd/forgot", formValues).then(
      () => {
        emitter.emit("alert", {
          type: "success",
          content: t("auth.views.forgottenPassword.emailSent"),
        })
      },
      () => {
        emitter.emit("alert", {
          type: "success",
          content: t("auth.views.forgottenPassword.emailSent"),
        })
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
      <h1 class="text-align-center">{{ $t("auth.views.forgottenPassword.title") }}</h1>

      <p>
        {{ $t("auth.views.forgottenPassword.introText") }}
      </p>

      <form @submit.prevent="handleSubmit">
        <Input
          name="login"
          :label="$t('auth.views.global.login')"
          useForm
          v-model="form"
          required
          :placeholder="$t('auth.views.global.loginPlaceholder')"
        />

        <div class="text-align-center">
          <Btn
            type="submit"
            :text="$t('auth.views.forgottenPassword.resetPassword')"
            block
            icon="password"
            icon-after
            action="main"
          />
        </div>
      </form>

      <div class="auth-form-links">
        <div></div>
        <div>
          <router-link :to="{ name: 'login' }">{{ $t("auth.views.global.logIn") }}</router-link>
        </div>
      </div>
    </template>
  </AuthTemplate>
</template>
