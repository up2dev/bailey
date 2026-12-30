import { computed, nextTick, onScopeDispose, reactive, ref, toRaw, watch } from "vue"
import { formatSize, isImage, validateFile } from "../helpers/file.helper.js"
import { isProcessable, processImage } from "../helpers/image.helper.js"
import { formatMessage } from "../messages.js"

const ERRORS = { type: "errorType", size: "errorSize", count: "errorCount" }
let uid = 0

/**
 * File d'attente du composant : validation, traitement des images, envoi et synchronisation du v-model.
 * Statuts d'un fichier : cropping, processing, pending, uploading, done, error, canceled.
 */
export function useHoist({ model, props, texts, emit }) {
  const items = ref([])
  const errors = ref([])
  const announcement = ref("")
  const immediate = computed(() => props.mode === "immediate" && Boolean(props.upload))
  const limit = computed(() => (props.multiple ? props.maxFiles : 1))
  const cropping = computed(() => items.value.find((item) => item.status === "cropping") ?? null)
  // Dernière valeur émise, pour ignorer son retour par le v-model
  let emitted

  watch(model, (value) => {
    if (toRaw(value) !== toRaw(emitted)) reconcile(value)
  }, { immediate: true })

  onScopeDispose(() => items.value.forEach(release))

  function add(fileList) {
    if (props.disabled || props.readonly) return
    const files = Array.from(fileList ?? [])
    if (!files.length) return

    errors.value = []
    const accepted = []
    for (const file of files) {
      const count = (props.multiple ? items.value.length : 0) + accepted.length
      const code = validateFile(file, props) ?? (limit.value > 0 && count >= limit.value ? "count" : null)
      if (code) reject(file, code)
      else accepted.push(file)
    }
    if (!accepted.length) return

    // Un seul fichier : le nouveau remplace l'actuel
    if (!props.multiple) {
      items.value.forEach(release)
      items.value = []
      sync()
    }

    for (const file of accepted) {
      const item = createItem({ source: file, name: file.name, size: file.size, type: file.type })
      items.value.push(item)
      announce(formatMessage(texts.value.added, file.name))
      if (props.crop && isProcessable(file)) item.status = "cropping"
      else prepare(item)
    }
  }

  // Recadrage, redimensionnement et compression avant envoi
  async function prepare(item) {
    item.status = "processing"
    item.error = ""
    try {
      const options = props.image || item.crop ? { ...props.image, crop: item.crop } : null
      item.file = options ? await processImage(item.source, options) : item.source
    } catch (error) {
      return fail(item, "image", formatMessage(texts.value.errorImage, item.name), error)
    }
    if (!items.value.includes(item)) return

    Object.assign(item, { name: item.file.name, size: item.file.size, type: item.file.type, status: "pending" })
    setPreview(item, isImage(item.type) ? URL.createObjectURL(item.file) : null)
    if (immediate.value) upload(item)
    else sync()
  }

  function upload(item) {
    const controller = new AbortController()
    Object.assign(item, { status: "uploading", progress: 0, error: "", controller })

    item.task = (async () => {
      try {
        const value = await props.upload(item.file, {
          signal: controller.signal,
          onProgress: (progress) => (item.progress = Math.min(1, Math.max(0, progress))),
        })
        if (controller.signal.aborted) return
        Object.assign(item, { value, url: urlOf(value), status: "done", progress: 1 })
        announce(formatMessage(texts.value.uploaded, item.name))
        sync()
      } catch (error) {
        if (controller.signal.aborted) return
        fail(item, "upload", texts.value.errorUpload, error)
        announce(formatMessage(texts.value.failed, item.name))
      } finally {
        if (item.controller === controller) item.controller = null
      }
    })()
    return item.task
  }

  // Envoie les fichiers pas encore envoyés (mode deferred) ; rejette si l'un d'eux échoue
  async function uploadAll() {
    if (props.upload) {
      await Promise.all(items.value.map((item) => {
        if (item.status === "uploading") return item.task
        if (item.file && ["pending", "error", "canceled"].includes(item.status)) return upload(item)
      }))
    }
    const failed = items.value.filter((item) => item.status !== "done" && !(item.status === "pending" && !props.upload))
    if (failed.length) throw new Error(`${failed.length} file(s) not uploaded`)
    return emitted
  }

  function cancel(item) {
    item.controller?.abort()
    Object.assign(item, { status: "canceled", error: texts.value.canceled, controller: null })
  }

  function retry(item) {
    return item.file ? upload(item) : prepare(item)
  }

  function remove(item) {
    const index = items.value.indexOf(item)
    if (index < 0) return
    release(item)
    items.value.splice(index, 1)
    announce(formatMessage(texts.value.removed, item.name))
    sync()
  }

  function move(from, to) {
    if (to < 0 || to >= items.value.length || from === to) return
    const [item] = items.value.splice(from, 1)
    items.value.splice(to, 0, item)
    announce(formatMessage(texts.value.moved, item.name, to + 1))
    sync()
  }

  function clear() {
    items.value.forEach(release)
    items.value = []
    errors.value = []
    sync()
  }

  function crop(item) {
    item.status = "cropping"
  }

  // rect : { x, y, width, height } en pixels de l'image d'origine
  function applyCrop(rect) {
    const item = cropping.value
    item.crop = rect
    prepare(item)
  }

  // Abandon : un fichier déjà prêt le reste, un fichier qui vient d'être ajouté est retiré
  function cancelCrop() {
    const item = cropping.value
    if (item.file) item.status = "pending"
    else remove(item)
  }

  function reject(file, code) {
    const detail = code === "size" ? formatSize(props.maxSize, props.locale) : limit.value
    const message = formatMessage(texts.value[ERRORS[code]], file.name, detail)
    errors.value.push(message)
    announce(message)
    emit("error", { code, file, message })
  }

  function fail(item, code, message, error) {
    Object.assign(item, { status: "error", error: message })
    emit("error", { code, file: item.source ?? item.file, message, error })
  }

  // Valeur portée par le v-model : réponse de upload() une fois envoyé, sinon le fichier (mode deferred)
  function output(item) {
    if (item.status === "done") return item.value
    if (!immediate.value && item.file && item.status !== "processing" && item.status !== "cropping") return item.file
  }

  function sync() {
    const values = items.value.map(output).filter((value) => value !== undefined)
    emitted = props.multiple ? values : (values[0] ?? null)
    model.value = emitted
  }

  // Valeur fournie par l'application : on garde les fichiers connus, on crée les autres
  function reconcile(value) {
    const list = value == null ? [] : Array.isArray(value) ? value : [value]
    const known = new Map()
    for (const item of items.value) {
      const current = output(item)
      if (current !== undefined) known.set(toRaw(current), item)
    }

    const kept = list.map((entry) => known.get(toRaw(entry)) ?? fromValue(entry))
    for (const item of known.values()) if (!kept.includes(item)) release(item)

    const inProgress = items.value.filter((item) => output(item) === undefined)
    items.value = [...kept, ...inProgress]
    emitted = value
  }

  // Fichier local (mode deferred) ou valeur déjà envoyée : { url, name, type, size }, ou une URL
  function fromValue(value) {
    if (value instanceof File) {
      const item = createItem({ source: value, file: value, name: value.name, size: value.size, type: value.type, status: "pending" })
      setPreview(item, isImage(value.type) ? URL.createObjectURL(value) : null)
      return item
    }
    const url = urlOf(value)
    const name = value?.name ?? url?.split(/[?#]/)[0].split("/").pop() ?? ""
    const type = value?.type ?? ""
    return createItem({ value, url, name, type, size: value?.size, status: "done", preview: url && isImage(type, url) ? url : null })
  }

  function createItem(data) {
    return reactive({
      id: ++uid,
      source: null,
      file: null,
      value: undefined,
      name: "",
      size: undefined,
      type: "",
      url: null,
      preview: null,
      objectUrl: null,
      status: "processing",
      progress: 0,
      error: "",
      crop: null,
      controller: null,
      task: null,
      ...data,
    })
  }

  function urlOf(value) {
    return (typeof value === "string" ? value : value?.url) ?? null
  }

  function setPreview(item, objectUrl) {
    if (item.objectUrl) URL.revokeObjectURL(item.objectUrl)
    item.objectUrl = objectUrl
    item.preview = objectUrl
  }

  function release(item) {
    item.controller?.abort()
    if (item.objectUrl) URL.revokeObjectURL(item.objectUrl)
  }

  // Vidé puis rempli pour que les lecteurs d'écran annoncent aussi un message répété
  function announce(text) {
    announcement.value = ""
    nextTick(() => (announcement.value = text))
  }

  return {
    items,
    errors,
    announcement,
    cropping,
    immediate,
    add,
    upload: uploadAll,
    retry,
    cancel,
    remove,
    move,
    clear,
    crop,
    applyCrop,
    cancelCrop,
  }
}
