<script setup>
import Input from "@/components/form/Input.vue"
import KeyValue from "@/components/form/KeyValue.vue"
import TotpQrCode from "@/components/base/TotpQrCode.vue"
import RecoveryCodes from "@/components/base/RecoveryCodes.vue"
import Tag from "@/components/base/Tag.vue"
import Modal from "@/components/layout/Modal.vue"
import Tabs from "@/components/layout/Tabs.vue"
import { object, string } from "yup"
import { ref, inject, computed } from "vue"
import { useI18n } from "vue-i18n"
import { useResendCooldown } from "@/helpers/resend_cooldown.helper"

const { fetch, useForm, emitter } = inject("helpers")
const { t } = useI18n()
const { resendCooldown, startCooldown, stopCooldown } = useResendCooldown()

const tabs = computed(() => [
  { routeName: "profile_view", text: t("profile.router.show.title") },
  { routeName: "profile_2fa", text: t("profile.router.totp_edit.title") },
])

const status = ref({ available: [], enabled: [], recovery_codes_remaining: 0 })
const isEnabled = (method) => status.value.enabled.includes(method)

const loadStatus = async () => (status.value = (await fetch.get("auth/2fa/methods")).data)
await loadStatus()

// Appel à l'API sous le loader global ; une erreur affiche le message de l'API.
async function run(action) {
  emitter.emit("loader-global", { status: "loading" })
  try {
    return await action()
  } catch (error) {
    emitter.emit("alert", { type: "error", content: error?.data?.error || t("global.message.errorOccured") })
  } finally {
    emitter.emit("loader-global", { status: "loaded" })
  }
}

const recoveryCodes = ref(null)

// ACTIVATION

const setupMethod = ref(null)
const setup = ref(null)
const codeForm = useForm(object({ code: string().required() }))

async function startSetup(method) {
  const response = await run(() => fetch.post(`auth/2fa/${method}/setup`))
  if (!response) return
  setup.value = response.data
  setupMethod.value = method
  if (method === "email") startCooldown()
}

function closeSetup() {
  stopCooldown()
  setupMethod.value = null
  setup.value = null
  codeForm.resetValues()
}

function confirmSetup() {
  codeForm
    .validate()
    .then(async (values) => {
      const response = await run(() => fetch.post(`auth/2fa/${setupMethod.value}/confirm`, values))
      if (!response) return
      closeSetup()
      recoveryCodes.value = response.data.recovery_codes
      emitter.emit("alert", { type: "success", content: t("totp.views.settings.methodActivated") })
      await loadStatus()
    })
    .catch(() => {}) // Formulaire invalide : l'alerte est déjà émise par le form helper
}

// DÉSACTIVATION

const methodToDisable = ref(null)

async function disableMethod() {
  const response = await run(() => fetch.remove(`auth/2fa/${methodToDisable.value}`))
  methodToDisable.value = null
  if (!response) return
  emitter.emit("alert", { type: "success", content: t("totp.views.settings.methodDeactivated") })
  await loadStatus()
}

// NOUVEAUX CODES DE SECOURS

const isRenewing = ref(false)
const passwordForm = useForm(object({ password: string().required() }))

function closeRenew() {
  isRenewing.value = false
  passwordForm.resetValues()
}

function renewCodes() {
  passwordForm
    .validate()
    .then(async (values) => {
      const response = await run(() => fetch.post("auth/2fa/recovery-codes", values))
      if (!response) return
      closeRenew()
      recoveryCodes.value = response.data.recovery_codes
      await loadStatus()
    })
    .catch(() => {}) // Formulaire invalide : l'alerte est déjà émise par le form helper
}
</script>

<template>
  <!-- HEADER -->
  <teleport defer to="#teleport-content-header-title-text">
    {{ $t("profile.router.show.title") }} - {{ $t("totp.views.settings.title") }}
  </teleport>

  <Tabs :tabs="tabs" class="margin-bottom" />

  <!-- BODY -->
  <section v-for="method in status.available" :key="method" class="form-section">
    <div class="grid grid--form">
      <div class="col">
        <h3 class="form-section-title">{{ $t(`totp.methods.${method}.label`) }}</h3>
      </div>
      <div class="col col--span-2">
        <KeyValue :label="$t('totp.views.settings.status')">
          <Tag
            :text="$t(isEnabled(method) ? 'totp.views.settings.enabled' : 'totp.views.settings.disabled')"
            :color="isEnabled(method) ? 'success' : 'gray'"
          />
        </KeyValue>
        <Btn
          v-if="isEnabled(method)"
          :text="$t('totp.views.settings.deactivate')"
          action="alt"
          @click="methodToDisable = method"
        />
        <Btn v-else :text="$t('totp.views.settings.activate')" action="alt" @click="startSetup(method)" />
      </div>
    </div>
  </section>

  <section v-if="status.enabled.length > 0" class="form-section form-section--no-separator">
    <div class="grid grid--form">
      <div class="col">
        <h3 class="form-section-title">{{ $t("totp.views.recovery.title") }}</h3>
      </div>
      <div class="col col--span-2">
        <KeyValue
          :label="$t('totp.views.recovery.remaining')"
          :value="String(status.recovery_codes_remaining)"
        />
        <Btn :text="$t('totp.views.recovery.renew')" action="alt" @click="isRenewing = true" />
      </div>
    </div>
  </section>

  <!-- MODALE : activation -->
  <Modal
    :title="setupMethod ? $t(`totp.methods.${setupMethod}.label`) : ''"
    :active="setupMethod !== null"
    size="sm"
    @modal-close="closeSetup"
  >
    <template v-slot:modal-body>
      <template v-if="setupMethod">
        <p>{{ $t(`totp.methods.${setupMethod}.setup`) }}</p>
        <TotpQrCode v-if="setup.qr_uri" :otpauth-uri="setup.qr_uri" :secret="setup.secret" />
        <form @submit.prevent="confirmSetup">
          <Input
            name="code"
            :label="$t('totp.views.verify.codeLabel')"
            useForm
            v-model="codeForm"
            required
            :options="{ inputmode: 'numeric', maxlength: '6', autocomplete: 'one-time-code' }"
          />
        </form>
        <p v-if="setupMethod === 'email'">
          <span v-if="resendCooldown > 0">{{ $t("totp.views.verify.resendIn", { seconds: resendCooldown }) }}</span>
          <a v-else href="#" @click.prevent="startSetup('email')">{{ $t("totp.views.verify.resendCode") }}</a>
        </p>
      </template>
    </template>
    <template v-slot:modal-footer>
      <Btn :text="$t('actions.cancel')" action="alt" @click="closeSetup" />
      <Btn :text="$t('actions.confirm')" action="main" @click="confirmSetup" />
    </template>
  </Modal>

  <!-- MODALE : désactivation -->
  <Modal
    :title="$t('totp.views.settings.confirmDeactivateTitle')"
    :active="methodToDisable !== null"
    size="sm"
    @modal-close="methodToDisable = null"
  >
    <template v-slot:modal-body>
      <p>{{ $t("totp.views.settings.confirmDeactivateText") }}</p>
    </template>
    <template v-slot:modal-footer>
      <Btn :text="$t('actions.cancel')" action="alt" @click="methodToDisable = null" />
      <Btn :text="$t('totp.views.settings.deactivate')" action="important" @click="disableMethod" />
    </template>
  </Modal>

  <!-- MODALE : nouveaux codes de secours -->
  <Modal :title="$t('totp.views.recovery.renew')" :active="isRenewing" size="sm" @modal-close="closeRenew">
    <template v-slot:modal-body>
      <p>{{ $t("totp.views.recovery.renewInfo") }}</p>
      <form @submit.prevent="renewCodes">
        <Input
          name="password"
          type="password"
          :label="$t('auth.views.global.password')"
          useForm
          v-model="passwordForm"
          required
          :options="{ autocomplete: 'current-password' }"
        />
      </form>
    </template>
    <template v-slot:modal-footer>
      <Btn :text="$t('actions.cancel')" action="alt" @click="closeRenew" />
      <Btn :text="$t('actions.confirm')" action="main" @click="renewCodes" />
    </template>
  </Modal>

  <!-- MODALE : codes de secours, fermée seulement une fois les codes conservés -->
  <Modal :active="!!recoveryCodes" size="sm" no-header no-footer>
    <template v-slot:modal-body>
      <h2>{{ $t("totp.views.recovery.title") }}</h2>
      <RecoveryCodes v-if="recoveryCodes" :codes="recoveryCodes" @continue="recoveryCodes = null" />
    </template>
  </Modal>
</template>
