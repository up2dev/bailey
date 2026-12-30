import { computed, ref, watch } from "vue"

const INTERRUPTED = { code: "INTERRUPTED", text: "" }

/**
 * État d'une conversation, alimenté par les événements d'un connecteur (voir README).
 * Avec storageKey, elle est reprise après un rechargement de la page (sessionStorage).
 */
export function useParley(connector, { storageKey } = {}) {
  // idle, connecting, connected, closed (reprise au prochain envoi), expired, error
  const status = ref("idle")
  const statusText = ref("")
  const messages = ref([])
  const suggestions = ref([])
  // Règles des pièces jointes données par l'agent, null si elles sont désactivées
  const attachments = ref(null)
  const files = ref([])
  const uploads = ref(0)
  // Part consommée du quota (0 à 1), null sans quota
  const usage = ref(null)

  let nextId = 0
  let opening = null

  // Réponse en cours
  const answer = computed(() => {
    const last = messages.value.at(-1)
    return last?.isStreaming ? last : null
  })
  const isBusy = computed(() => answer.value !== null || uploads.value > 0)

  // SAUVEGARDE

  function save() {
    if (!storageKey) return
    const data = { session: connector.session, messages: messages.value, suggestions: suggestions.value, files: files.value }
    sessionStorage.setItem(storageKey, JSON.stringify(data))
  }

  function restore() {
    const data = storageKey && JSON.parse(sessionStorage.getItem(storageKey))
    if (!data) return
    connector.session = data.session
    messages.value = data.messages
    suggestions.value = data.suggestions
    files.value = data.files
    nextId = messages.value.length
    if (answer.value) endAnswer(INTERRUPTED) // Page rechargée pendant une réponse
  }

  restore()
  watch(files, save)

  // CONNEXION

  function open() {
    if (status.value === "connected") return Promise.resolve()
    opening ??= connect().finally(() => (opening = null))
    return opening
  }

  async function connect() {
    status.value = "connecting"
    try {
      const settings = await connector.open({ onEvent, onClose })
      attachments.value = settings.attachments
      status.value = "connected"
      refreshUsage()
    } catch (error) {
      fail(error)
      throw error
    }
  }

  async function refreshUsage() {
    // Sans réponse, garde la dernière valeur connue
    usage.value = await connector.getUsage().catch(() => usage.value)
  }

  function fail(error) {
    status.value = error.expired ? "expired" : "error"
    statusText.value = error.message
  }

  function onClose() {
    status.value = "closed"
    if (answer.value) endAnswer(INTERRUPTED)
  }

  function close() {
    connector.close()
    if (status.value === "connected") onClose()
  }

  /** Oublie la conversation et ouvre une nouvelle session. */
  async function reset() {
    await opening?.catch(() => {})
    messages.value = []
    suggestions.value = []
    files.value = []
    await connector.reset()
    save()
    status.value = "idle"
    await open()
  }

  // MESSAGES

  /** Renvoie false si le message n'est pas parti : le texte saisi est alors à conserver. */
  async function send(text) {
    const content = text.trim()
    if (!content || isBusy.value) return false
    try {
      await open()
    } catch {
      return false
    }
    if (isBusy.value) return false // Un autre envoi est parti pendant la connexion

    messages.value.push({ id: nextId++, isUser: true, text: content })
    messages.value.push({
      id: nextId++,
      isStreaming: true,
      text: "",
      steps: [],
      files: [],
      links: [],
      sources: [],
      confirmation: null,
      isRefused: false,
      error: null,
    })
    suggestions.value = []
    connector.send(content)
    save()
    return true
  }

  function confirm(index) {
    answer.value.confirmation = null
    connector.confirm(index)
  }

  function endAnswer(error = null) {
    Object.assign(answer.value, { confirmation: null, error, isStreaming: false })
  }

  function completeAnswer(error) {
    endAnswer(error)
    save()
    refreshUsage()
  }

  function onEvent(event) {
    const current = answer.value
    if (!current) return

    switch (event.type) {
      case "token":
        current.text += event.content
        break
      case "thinking":
      case "tool_call":
        updateStep(current.steps, event)
        break
      case "confirmation":
        current.confirmation = { question: event.question, options: event.options }
        break
      case "confirmation_refused":
        current.isRefused = true
        break
      case "file":
        current.files.push({ name: event.name, url: event.url })
        break
      case "url":
        current.links.push({ name: event.name, url: event.url })
        break
      case "rag":
        current.sources.push({ name: event.source, pages: event.locations ?? [], url: event.url })
        break
      case "followup":
        suggestions.value = event.questions
        break
      case "error":
        // Pas toujours suivie d'un « end » (quota dépassé)
        completeAnswer({ code: event.error_code, text: event.message })
        break
      case "end":
        completeAnswer()
        break
    }
  }

  // Une étape est annoncée puis mise à jour, avec le même call_uid
  function updateStep(steps, { type, call_uid: id, tool_name: label, status: state, message: detail }) {
    const step = steps.find((item) => item.id === id)
    if (step) Object.assign(step, { state, detail })
    else steps.push({ id, isTool: type === "tool_call", label, state, detail })
  }

  // FICHIERS

  /** Joint un fichier à la session : l'agent s'en sert pour toute la conversation. */
  async function upload(file, { signal } = {}) {
    uploads.value++
    try {
      await connector.upload(file, { signal })
      return { name: file.name, size: file.size, type: file.type }
    } catch (error) {
      if (error.expired) fail(error)
      throw error
    } finally {
      uploads.value--
    }
  }

  return {
    status,
    statusText,
    messages,
    suggestions,
    attachments,
    files,
    usage,
    isBusy,
    open,
    close,
    reset,
    send,
    confirm,
    upload,
    download: connector.download,
  }
}
