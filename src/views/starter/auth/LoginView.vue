<script setup>
import Input from "@/components/form/Input.vue"
import { object, string } from "yup"
import { useAuthStore } from "@/stores/auth"
import { inject } from "vue"
import { useI18n } from "vue-i18n"
import AuthTemplate from "@/views/starter/auth/templates/AuthTemplate.vue"

const { useForm, emitter } = inject("helpers")

const authStore = useAuthStore()
const { t } = useI18n()

const schema = object({
  login: string().required(),
  password: string().required(),
})

const form = useForm(schema)
function handleSubmit() {
  form.validate(false).then(async (formValues) => {
    emitter.emit("loader-global", { status: "loading" })
    const loginResult = await authStore.login(formValues)
    if (loginResult && !loginResult?.meta?.success) {

      form.setFieldError("login", " ")
      form.setFieldError("password", " ")

      emitter.emit("alert", {
        type: "error",
        content: t("auth.views.login.loginInvalid"),
      })

      // TODO JL: remove fields error classes (red border)
      emitter.emit("loader-global", { status: "loaded" })
    }
  }).catch(() => {
    // formulaire invalide : l'alerte est déjà émise par le form helper
  })
}
</script>

<template>
  <AuthTemplate>
    <template #content>
      <h1 class="text-align-center">{{ $t("auth.views.login.title") }}</h1>

      <form @submit.prevent="handleSubmit">
        <Input
          name="login"
          :label="$t('auth.views.global.login')"
          useForm
          v-model="form"
          required
          :placeholder="$t('auth.views.global.loginPlaceholder')"
        />
        <Input
          name="password"
          type="password"
          :label="$t('auth.views.global.password')"
          useForm
          v-model="form"
          required
          :placeholder="$t('auth.views.global.passwordPlaceholder')"
        />

        <div>
          <Btn
            type="submit"
            :text="$t('auth.views.global.logIn')"
            icon="login"
            icon-after
            block
            action="main"
          />
        </div>
      </form>

      <div class="auth-form-links">
        <div></div>
        <div>
          <router-link :to="{ name: 'passwordForgottenStep1' }">
            {{ $t("auth.views.login.forgottenPassword") }}
          </router-link>
        </div>
      </div>
    </template>
  </AuthTemplate>
</template>
