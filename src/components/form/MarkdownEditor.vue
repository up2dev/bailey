<script setup>
import { computed, defineAsyncComponent, inject, onBeforeUnmount, onMounted, ref, useAttrs } from "vue"
import { useI18n } from "vue-i18n"
import "@up2dev/etch/style.scss"

// CodeMirror n'est chargé qu'à l'affichage de l'éditeur
const Etch = defineAsyncComponent(() => import("@up2dev/etch").then((module) => module.Etch))

// Les autres attributs (props et événements d'Etch) sont transmis à l'éditeur
defineOptions({ inheritAttrs: false })

const modelValue = defineModel()
const props = defineProps({
  name: {
    type: String,
    required: true,
  },
  id: {
    type: String,
    default: undefined,
  },
  label: {
    type: String,
    default: null,
  },
  required: {
    type: Boolean,
    default: true,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  textInfo: {
    type: String,
  },
  textError: {
    type: String,
    default: null,
  },
  useForm: {
    type: Boolean,
    default: false,
  },
  // Images envoyées à l'appel de uploadPending() (soumission du formulaire), pas à l'insertion
  deferUpload: {
    type: Boolean,
    default: false,
  },
})

const fileHelper = inject("fileHelper")()
const { locale } = useI18n()

const attrs = useAttrs()
const id = props.id ? props.id : props.name
const editor = ref(null)
const field = ref(null)

// class et style restent sur le bloc du champ, le reste va à l'éditeur
function editorAttrs() {
  return Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== "class" && key !== "style"))
}

// API de l'éditeur, disponible par une ref sur MarkdownEditor
defineExpose({
  run: (name) => editor.value?.run(name) ?? false,
  undo: () => editor.value?.undo(),
  redo: () => editor.value?.redo(),
  focus: () => editor.value?.focus(),
  upload: (files) => editor.value?.upload(files),
  getTags: () => editor.value?.getTags() ?? [],
  active: computed(() => editor.value?.active ?? {}),
  canUndo: computed(() => editor.value?.canUndo ?? false),
  canRedo: computed(() => editor.value?.canRedo ?? false),
  view: computed(() => editor.value?.view ?? null),
  uploadPending,
})

const value = computed({
  get() {
    return (props.useForm ? modelValue.value.values[id] : modelValue.value) ?? ""
  },
  set(newValue) {
    if (props.useForm) {
      modelValue.value.values[id] = newValue
    } else {
      modelValue.value = newValue
    }
  },
})

const hasError = computed(() => {
  if (props.useForm && modelValue.value.errors[id]) {
    return true
  } else if (!props.useForm && props.textError) {
    return true
  } else {
    return false
  }
})

// Images en attente d'envoi (mode deferUpload) : adresse locale blob: -> fichier
const pending = new Map()

function uploadImage(file) {
  if (!props.deferUpload) return sendFile(file)
  // Affichée tout de suite avec une adresse locale, envoyée plus tard
  const url = URL.createObjectURL(file)
  pending.set(url, file)
  return Promise.resolve(url)
}

/**
 * Envoie les images en attente encore présentes dans le texte, remplace leurs adresses
 * et renvoie le contenu final. En cas d'échec, les images non envoyées restent en attente.
 */
async function uploadPending() {
  const view = editor.value?.view
  if (!view) return value.value
  for (const [url, file] of pending) {
    if (view.state.doc.toString().includes(url)) replaceUrl(view, url, await sendFile(file))
    URL.revokeObjectURL(url)
    pending.delete(url)
  }
  return view.state.doc.toString()
}

// Remplace seulement les adresses dans l'éditeur : curseur et saisie en cours conservés
function replaceUrl(view, from, to) {
  const text = view.state.doc.toString()
  const changes = []
  for (let i = text.indexOf(from); i !== -1; i = text.indexOf(from, i + from.length)) {
    changes.push({ from: i, to: i + from.length, insert: to })
  }
  view.dispatch({ changes })
}

onBeforeUnmount(() => pending.forEach((file, url) => URL.revokeObjectURL(url)))

// Adresse des fichiers de l'API : leur lecture demande le jeton d'authentification
const streamUrl = `${import.meta.env.VITE_APP_ROOT_API}${import.meta.env.VITE_UPLOAD_ENDPOINT}/stream/`

function sendFile(file) {
  return new Promise((resolve, reject) => {
    fileHelper
      .uploadFile(
        file,
        "editor",
        () => {},
        (result) => resolve(`${streamUrl}${result.file.token}.show`),
        reject,
      )
      // Erreur levée avant l'envoi (jeton absent) : non transmise à onError
      .catch(reject)
  })
}

// Images de l'API affichées dans l'éditeur : une <img> n'envoie pas le jeton,
// elles sont donc téléchargées par fileHelper et affichées par une adresse locale.
// Le Markdown garde l'adresse de l'API.
const displayed = new Map() // adresse de l'API -> Promise<adresse locale>

function displayUrl(src) {
  if (!displayed.has(src)) {
    const token = src.slice(streamUrl.length).replace(/\.show$/, "")
    displayed.set(
      src,
      fileHelper.getFileFromApi({ token }, null, null, "resize").then((blob) => URL.createObjectURL(blob)),
    )
  }
  return displayed.get(src)
}

function showImages() {
  for (const img of field.value.querySelectorAll("img")) {
    const src = img.getAttribute("src")
    if (!src?.startsWith(streamUrl)) continue
    img.removeAttribute("src")
    displayUrl(src)
      .then((url) => (img.src = url))
      .catch(() => (img.alt = `${img.alt} (image indisponible)`))
  }
}

// L'éditeur recrée ses images à chaque rendu : on traite celles qui apparaissent
const observer = new MutationObserver(showImages)

onMounted(() => observer.observe(field.value, { childList: true, subtree: true }))

onBeforeUnmount(() => {
  observer.disconnect()
  displayed.forEach((promise) => promise.then((url) => URL.revokeObjectURL(url)).catch(() => {}))
})
</script>

<template>
  <div
    ref="field"
    class="input-block"
    :class="[
      {
        'input-block--required': required,
        'input-block--disabled': disabled,
        'input-block--error': hasError,
      },
      $attrs.class,
    ]"
    :style="$attrs.style"
  >
    <label v-if="label">{{ label }}</label>

    <!-- v-bind en dernier : un attribut passé par le parent remplace la valeur par défaut -->
    <Etch
      ref="editor"
      v-model="value"
      :readonly="disabled"
      :filename="label || name"
      :upload-image="uploadImage"
      :locale="locale"
      v-bind="editorAttrs()"
    />

    <div class="input-text input-text--info" v-if="(textInfo || $slots['slot-text-info']) && !hasError">
      <slot name="slot-text-info">{{ textInfo }}</slot>
    </div>

    <div class="input-text input-text--error" v-if="useForm && hasError">
      {{ modelValue.errors[id] }}
    </div>

    <div class="input-text input-text--error" v-else-if="!useForm && hasError">
      {{ textError }}
    </div>
  </div>
</template>
