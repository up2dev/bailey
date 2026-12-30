<script setup>
import Input from "@/components/form/Input.vue"
import TotpQrCode from "@/components/base/TotpQrCode.vue"
import RecoveryCodes from "@/components/base/RecoveryCodes.vue"
import AuthTemplate from "@/views/starter/auth/templates/AuthTemplate.vue"
import { object, string } from "yup"
import { ref, inject, onMounted } from "vue"
import { useRouter } from "vue-router"
import { useI18n } from "vue-i18n"
import { useAuthStore } from "@/stores/auth"
import { useTotpLoginStore } from "@/stores/totpLogin"
import { useResendCooldown } from "@/helpers/resend_cooldown.helper"

const { useForm, emitter } = inject("helpers")
const { t, locale } = useI18n()
const router = useRouter()
const authStore = useAuthStore()
const totpLoginStore = useTotpLoginStore()
const { resendCooldown, startCooldown, stopCooldown } = useResendCooldown()

const form = useForm(object({ code: string().required() }))

// Copie : le store est vidé dès que la session est ouverte.
const methods = [...totpLoginStore.availableMethods]
const selectedMethod = ref(null)
const setup = ref(null)
const recoveryCodes = ref(null)

async function selectMethod(method) {
  emitter.emit("loader-global", { status: "loading" })
  const response = await authStore.enrollSetup(method)
  if (response?.meta?.success) {
    setup.value = response.data
    selectedMethod.value = method
    if (method === "email") startCooldown()
  } else {
    emitter.emit("alert", { type: "error", content: response?.data?.error || t("global.message.errorOccured") })
  }
  emitter.emit("loader-global", { status: "loaded" })
}

function resetMethod() {
  stopCooldown()
  selectedMethod.value = null
  setup.value = null
  form.resetValues()
}

const enterApp = () => router.push({ name: "home", params: { locale: locale.value } })

function handleSubmit() {
  form
    .validate()
    .then(async ({ code }) => {
      emitter.emit("loader-global", { status: "loading" })
      const response = await authStore.enrollConfirm(selectedMethod.value, code)
      if (!response?.meta?.success) {
        form.setFieldError("code", t("totp.views.verify.invalidCode"))
      } else if (response.data.recovery_codes) {
        recoveryCodes.value = response.data.recovery_codes
      } else {
        await enterApp()
      }
      emitter.emit("loader-global", { status: "loaded" })
    })
    .catch(() => {}) // Formulaire invalide : l'alerte est déjà émise par le form helper
}

// Une seule méthode proposée : on lance directement son activation
onMounted(() => {
  if (methods.length === 1) selectMethod(methods[0])
})
</script>

<template>
  <AuthTemplate>
    <template #content>
      <template v-if="recoveryCodes">
        <h1 class="text-align-center">{{ $t("totp.views.recovery.title") }}</h1>
        <RecoveryCodes :codes="recoveryCodes" @continue="enterApp" />
      </template>

      <template v-else>
        <h1 class="text-align-center">{{ $t("totp.views.enroll.title") }}</h1>

        <template v-if="!selectedMethod">
          <p class="text-align-center">{{ $t("totp.views.enroll.introText") }}</p>
          <div class="auth-form-methods">
            <Btn
              v-for="method in methods"
              :key="method"
              :text="$t(`totp.methods.${method}.choose`)"
              action="alt"
              block
              wrap
              @click="selectMethod(method)"
            />
          </div>
        </template>

        <template v-else>
          <p class="text-align-center">{{ $t(`totp.methods.${selectedMethod}.setup`) }}</p>
          <TotpQrCode v-if="setup.qr_uri" :otpauth-uri="setup.qr_uri" :secret="setup.secret" />

          <form @submit.prevent="handleSubmit">
            <Input
              name="code"
              :label="$t('totp.views.verify.codeLabel')"
              useForm
              v-model="form"
              required
              :options="{ inputmode: 'numeric', maxlength: '6', autocomplete: 'one-time-code' }"
            />
            <Btn type="submit" :text="$t('actions.confirm')" block action="main" />
          </form>

          <div class="auth-form-links">
            <a v-if="methods.length > 1" href="#" @click.prevent="resetMethod">{{ $t("totp.views.verify.changeMethod") }}</a>
            <template v-if="selectedMethod === 'email'">
              <span v-if="resendCooldown > 0">{{ $t("totp.views.verify.resendIn", { seconds: resendCooldown }) }}</span>
              <a v-else href="#" @click.prevent="selectMethod('email')">{{ $t("totp.views.verify.resendCode") }}</a>
            </template>
          </div>
        </template>
      </template>
    </template>
  </AuthTemplate>
</template>
