<script setup>
import { computed, inject, nextTick, onBeforeUnmount, ref, watch } from "vue"
import { useI18n } from "vue-i18n"
import Cookies from "js-cookie"
import { createLumi, useParley } from "@up2dev/parley"
import { useAuthStore } from "@/stores/auth"
import AIChatMessage from "@/components/ai/AIChatMessage.vue"
import Alert from "@/components/base/Alert.vue"
import Input from "@/components/form/Input.vue"
import InputUpload from "@/components/form/InputUpload.vue"
import Modal from "@/components/layout/Modal.vue"
import ProgressBar from "@/components/base/ProgressBar.vue"

const props = defineProps({
  isOpen: { type: Boolean, default: false },
})

const { emitter } = inject("helpers")
const { locale, t } = useI18n()
const authStore = useAuthStore()

const chat = useParley(
  createLumi({
    url: import.meta.env.VITE_AGENT_URL,
    profile: import.meta.env.VITE_AGENT_PROFILE,
    language: () => locale.value,
    authorization: async () => {
      await authStore.refreshToken()
      const { token } = JSON.parse(Cookies.get(import.meta.env.VITE_COOKIES_NAME))
      return { [import.meta.env.VITE_AGENT_SERVICE]: { token } }
    },
  }),
  { storageKey: "ai-chat" }, // Effacé à la déconnexion par le store auth
)
const { status, statusText, messages, suggestions, attachments, files, usage, isBusy } = chat

const draft = ref("")
const input = ref(null)
const hasFilesModal = ref(false)

const usagePercent = computed(() => Math.round(usage.value * 100))
const hasFailed = computed(() => ["error", "expired"].includes(status.value))

watch(
  () => props.isOpen,
  (isOpen) => {
    if (!isOpen) return
    chat.open().catch(() => {}) // Erreur affichée par « status »
    nextTick(() => input.value.forceFocus())
  },
  { immediate: true, flush: "post" },
)
onBeforeUnmount(chat.close)

async function submit() {
  const text = draft.value
  if (await chat.send(text)) {
    // Garde ce qui a été saisi pendant la connexion
    if (draft.value === text) draft.value = ""
    isAtBottom = true
  }
}

function onKeydown(event) {
  // isComposing : Entrée valide alors une saisie assistée (accents, japonais...)
  if (event.key !== "Enter" || event.shiftKey || event.isComposing) return
  event.preventDefault()
  submit()
}

async function follow(question) {
  if (await chat.send(question)) isAtBottom = true
}

function restart() {
  chat.reset().catch(() => {})
}

async function download(file) {
  try {
    const url = URL.createObjectURL(await chat.download(file))
    Object.assign(document.createElement("a"), { href: url, download: file.name }).click()
    setTimeout(() => URL.revokeObjectURL(url))
  } catch {
    emitter.emit("alert", { type: "error", content: t("global.message.errorOccured") })
  }
}

// DÉFILEMENT

const body = ref(null)
let isAtBottom = true

// Suit la réponse, sauf si l'utilisateur est remonté pour relire
function onScroll({ target }) {
  isAtBottom = target.scrollHeight - target.scrollTop - target.clientHeight < 40
}

watch(
  [messages, suggestions, status, usage],
  () => {
    if (isAtBottom) body.value.scrollTop = body.value.scrollHeight
  },
  { deep: true, flush: "post" },
)
</script>

<template>
  <div class="ai-chat">
    <div class="ai-chat-bar">
      <strong class="flex-grow">{{ $t("aiChat.title") }}</strong>
      <Btn
        v-if="messages.length || hasFailed"
        :text="$t('aiChat.newConversation')"
        icon="plus"
        size="sm"
        :disabled="isBusy || status === 'connecting'"
        @click="restart"
      />
      <Btn
        icon="close"
        action="tool"
        :title="$t('actions.close')"
        @click="emitter.emit('panel-global', { action: 'close', name: 'ai' })"
      />
    </div>

    <div ref="body" class="ai-chat-body" @scroll="onScroll">
      <p v-if="!messages.length">{{ $t("aiChat.disclaimer") }}</p>

      <AIChatMessage
        v-for="message in messages"
        :key="message.id"
        :message="message"
        @confirm="chat.confirm"
        @download="download"
      />

      <Btn v-for="question in suggestions" :key="question" :text="question" size="sm" wrap @click="follow(question)" />

      <Alert v-if="status === 'expired'" inline type="warning" :content="$t('aiChat.expired')" />
      <template v-else-if="status === 'error'">
        <Alert inline type="error" :content="$t('aiChat.unavailable')" />
        <p>{{ statusText }}</p>
      </template>
    </div>

    <div v-if="usage !== null" class="ai-chat-bar">
      <span>{{ $t("aiChat.usage", { percent: usagePercent }) }}</span>
      <ProgressBar class="flex-grow" :aria-label="$t('aiChat.usage', { percent: usagePercent })" :value="usagePercent" />
    </div>

    <form class="ai-chat-bar" @submit.prevent="submit">
      <Btn
        v-if="attachments"
        icon="attach"
        action="tool"
        :title="$t('aiChat.attachFiles')"
        @click="hasFilesModal = true"
      />
      <Input
        ref="input"
        v-model="draft"
        class="flex-grow"
        name="ai-chat-message"
        type="textarea"
        :placeholder="$t('aiChat.placeholder')"
        :required="false"
        :options="{ rows: 2, 'aria-label': $t('aiChat.placeholder') }"
        @keydown="onKeydown"
      />
      <Btn
        btn-type="submit"
        action="main"
        icon="submit"
        :title="$t('actions.send')"
        :disabled="!draft.trim() || isBusy || status === 'expired'"
        :loading="status === 'connecting'"
      />
    </form>

    <Modal
      v-if="attachments"
      :active="hasFilesModal"
      :title="$t('aiChat.attachFiles')"
      no-footer
      @modal-close="hasFilesModal = false"
    >
      <template #modal-body>
        <InputUpload
          v-model="files"
          name="ai-chat-files"
          multiple
          :accept="attachments.extensions.join(',')"
          :max-size="attachments.maxSize * 1024 * 1024"
          :max-files="attachments.maxFiles"
          :upload="chat.upload"
          :download="null"
          :required="false"
          :text-info="$t('aiChat.attachInfo')"
        />
      </template>
    </Modal>
  </div>
</template>

<style lang="scss" scoped>
@use "/src/assets/scss/variables" as *;

/* AI CHAT */

.ai-chat {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.ai-chat-bar {
  display: flex;
  align-items: center;
  gap: $gutter-half;
  padding: $gutter-half $gutter;
}

.ai-chat-body {
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: $gutter;
  padding: $gutter;
  overflow-y: auto;
}
</style>
