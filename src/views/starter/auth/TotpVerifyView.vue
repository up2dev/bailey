<script setup>
import Input from "@/components/form/Input.vue"
import AuthTemplate from "@/views/starter/auth/templates/AuthTemplate.vue"
import { object, string } from "yup"
import { ref, inject, computed, onMounted } from "vue"
import { useI18n } from "vue-i18n"
import { useAuthStore } from "@/stores/auth"
import { useTotpLoginStore } from "@/stores/totpLogin"
import { useResendCooldown } from "@/helpers/resend_cooldown.helper"

const { useForm, emitter } = inject("helpers")
const { t } = useI18n()
const authStore = useAuthStore()
const totpLoginStore = useTotpLoginStore()
const { resendCooldown, startCooldown, stopCooldown } = useResendCooldown()

const form = useForm(object({ code: string().trim().required() }))

// `recovery` n'est pas une méthode à choisir : c'est le lien de secours.
const methods = computed(() => totpLoginStore.availableMethods.filter((method) => method !== "recovery"))
const canRecover = computed(() => totpLoginStore.availableMethods.includes("recovery"))
const defaultMethod = () => (methods.value.length === 1 ? methods.value[0] : null)

const selectedMethod = ref(null)
const isRecovering = computed(() => selectedMethod.value === "recovery")

const codeOptions = computed(() =>
  isRecovering.value
    ? { autocomplete: "off", spellcheck: "false" }
    : { inputmode: "numeric", maxlength: "6", autocomplete: "one-time-code" },
)

async function sendEmail() {
  const response = await authStore.challengeTotp("email")
  if (response?.meta?.success) {
    startCooldown()
  } else {
    emitter.emit("alert", { type: "error", content: response?.data?.error || t("global.message.errorOccured") })
  }
}

function selectMethod(method) {
  stopCooldown()
  form.resetValues()
  form.resetErrors()
  selectedMethod.value = method
  if (method === "email") sendEmail()
}

function handleSubmit() {
  form
    .validate()
    .then(async ({ code }) => {
      emitter.emit("loader-global", { status: "loading" })
      const response = await authStore.verifyTotp(selectedMethod.value, code.trim())
      if (!response?.meta?.success) {
        form.setFieldError("code", t("totp.views.verify.invalidCode"))
      }
      emitter.emit("loader-global", { status: "loaded" })
    })
    .catch(() => {}) // Formulaire invalide : l'alerte est déjà émise par le form helper
}

onMounted(() => selectMethod(defaultMethod()))
</script>

<template>
  <AuthTemplate>
    <template #content>
      <h1 class="text-align-center">{{ $t("totp.views.verify.title") }}</h1>

      <template v-if="!selectedMethod">
        <p class="text-align-center">{{ $t("totp.views.verify.chooseMethod") }}</p>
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
        <p class="text-align-center">{{ $t(`totp.methods.${selectedMethod}.intro`) }}</p>
        <form @submit.prevent="handleSubmit">
          <Input
            name="code"
            :label="$t(isRecovering ? 'totp.views.verify.recoveryLabel' : 'totp.views.verify.codeLabel')"
            useForm
            v-model="form"
            required
            :options="codeOptions"
          />
          <Btn type="submit" :text="$t('totp.views.verify.validate')" block action="main" />
        </form>
      </template>

      <div class="auth-form-links">
        <a v-if="selectedMethod && (methods.length > 1 || isRecovering)" href="#" @click.prevent="selectMethod(defaultMethod())">
          {{ $t(methods.length > 1 ? "totp.views.verify.changeMethod" : "actions.back") }}
        </a>
        <template v-if="selectedMethod === 'email'">
          <span v-if="resendCooldown > 0">{{ $t("totp.views.verify.resendIn", { seconds: resendCooldown }) }}</span>
          <a v-else href="#" @click.prevent="sendEmail">{{ $t("totp.views.verify.resendCode") }}</a>
        </template>
        <a v-if="canRecover && !isRecovering" href="#" @click.prevent="selectMethod('recovery')">
          {{ $t("totp.views.verify.useRecovery") }}
        </a>
      </div>
    </template>
  </AuthTemplate>
</template>
