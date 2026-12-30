<script setup>
import { computed, inject } from "vue"
import { useI18n } from "vue-i18n"
import { renderMarkdown } from "@up2dev/etch"
import "@up2dev/etch/style.scss"
import { safeUrl } from "@up2dev/parley"
import Alert from "@/components/base/Alert.vue"
import Tag from "@/components/base/Tag.vue"

const props = defineProps({
  message: { type: Object, required: true },
})
defineEmits(["confirm", "download"])

const { emitter } = inject("helpers")
const { t } = useI18n()

const stepIcons = { PENDING: "time", OK: "check", ERROR: "error" }

// Nettoyé par Etch : la réponse peut reprendre le contenu d'un document
const html = computed(() => renderMarkdown(props.message.text))
const links = computed(() => props.message.links.filter(({ url }) => safeUrl(url)))
// Les étapes de réflexion ne sont utiles que pendant l'attente
const steps = computed(() => props.message.steps.filter((step) => step.isTool || step.state === "ERROR"))
const isWaiting = computed(
  () => props.message.isStreaming && !props.message.text && !props.message.confirmation,
)

function getSourceText({ name, pages }) {
  return pages.length ? `${name} (${t("aiChat.pages", { list: pages.join(", ") })})` : name
}

async function copy() {
  await navigator.clipboard.writeText(props.message.text)
  emitter.emit("alert", { type: "success", content: t("aiChat.copied") })
}
</script>

<template>
  <div v-if="message.isUser" class="ai-chat-question">{{ message.text }}</div>

  <div v-else class="ai-chat-answer" :aria-busy="message.isStreaming">
    <div v-if="steps.length" class="ai-chat-list">
      <Tag
        v-for="step in steps"
        :key="step.id"
        :text="step.isTool ? step.label : $t('aiChat.thinking')"
        :icon="stepIcons[step.state]"
        :color="step.state === 'ERROR' ? 'error' : 'default'"
        :title="step.detail"
      />
    </div>

    <p v-if="isWaiting">{{ $t("aiChat.thinking") }}…</p>
    <div v-if="message.text" class="etch-content" v-html="html" />

    <template v-if="message.confirmation">
      <p>{{ message.confirmation.question }}</p>
      <div class="ai-chat-list">
        <Btn
          v-for="(option, index) in message.confirmation.options"
          :key="index"
          :text="option"
          size="sm"
          @click="$emit('confirm', index)"
        />
      </div>
    </template>
    <p v-if="message.isRefused">{{ $t("aiChat.refused") }}</p>

    <div v-if="message.files.length || links.length" class="ai-chat-list">
      <Btn
        v-for="file in message.files"
        :key="file.url"
        :text="file.name"
        icon="download"
        size="sm"
        @click="$emit('download', file)"
      />
      <Btn v-for="link in links" :key="link.url" :text="link.name" :href="link.url" target="_blank" rel="noopener" size="sm" />
    </div>

    <div v-if="message.sources.length" class="ai-chat-list">
      <strong>{{ $t("aiChat.sources") }}</strong>
      <Tag
        v-for="source in message.sources"
        :key="source.name"
        :text="getSourceText(source)"
        :href="safeUrl(source.url)"
        target="_blank"
        rel="noopener"
      />
    </div>

    <template v-if="message.error">
      <Alert
        inline
        type="error"
        :content="$t(message.error.code === 'INTERRUPTED' ? 'aiChat.interrupted' : 'global.message.errorOccured')"
      />
      <p v-if="message.error.text">{{ message.error.text }}</p>
    </template>

    <Btn
      v-if="message.text && !message.isStreaming"
      icon="copy"
      action="tool"
      :title="$t('actions.copy')"
      @click="copy"
    />
  </div>
</template>

<style lang="scss" scoped>
@use "/src/assets/scss/variables" as *;

/* AI CHAT MESSAGE */

.ai-chat-question {
  align-self: flex-end;
  max-width: 80%;
  padding: $gutter-half;
  background-color: var(--color-primary-lighter);
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.ai-chat-answer {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: $gutter-half;
  width: 100%;
}

.ai-chat-list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: $gutter-quarter;
}

.ai-chat-list .tag {
  max-width: 100%;
}

.etch-content {
  max-width: 100%;
  overflow-x: auto;
}
</style>
