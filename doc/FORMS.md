# Formulaires — Documentation complète

Le système de formulaires repose sur `useForm` (basé sur Vee-Validate et Yup) injecté via les helpers.

---

## Sommaire

1. [Initialisation](#1-initialisation)
2. [Schéma de validation Yup](#2-schéma-de-validation-yup)
3. [Composants de formulaire](#3-composants-de-formulaire)
4. [Soumission](#4-soumission)
5. [Pré-remplissage en mode édition](#5-pré-remplissage-en-mode-édition)
6. [Options de useForm](#6-options-de-useform)

---

## 1. Initialisation
```js
const { yup, useForm, emitter } = inject('helpers')

const schema = yup.object({
  name: yup.string().required(),
  email: yup.string().email().required(),
})

const form = useForm(schema)
```

---

## 2. Schéma de validation Yup

### Types de base
```js
const schema = yup.object({
  // String
  name: yup.string().required(),
  description: yup.string().nullable().optional(),

  // Number
  order: yup.number().required(),
  count: yup.number().nullable().optional(),

  // Boolean
  is_active: yup.boolean().required(),

  // Date
  opens_at: yup.date().required(),

  // Objet (relation)
  soil_type: yup.object().required(),
  description_obj: yup.object().nullable().optional(),

  // Tableau
  roles: yup.array().min(1).required(),

  // Fichier
  file: yup.mixed().required(),

  // ID (pour les updates)
  id: yup.number().optional(),
})
```

### Validation conditionnelle
```js
const schema = yup.object({
  has_kml: yup.boolean(),
  kml: yup.mixed().when('has_kml', {
    is: true,
    then: (s) => s.required(),
    otherwise: (s) => s.nullable().optional(),
  }),
})
```

---

## 3. Composants de formulaire

Tous les composants de formulaire s'intègrent avec `useForm` via les props `useForm` et `v-model="form"`.

### Input
```vue
<Input
  name="name"
  :label="$t('data.name')"
  required
  useForm
  v-model="form"
/>

<!-- Types disponibles : text (défaut), number, email, password, textarea, search -->
<Input name="order" type="number" :label="$t('data.order')" useForm v-model="form" />
<Input name="description" type="textarea" :label="$t('data.description')" useForm v-model="form" />

<!-- Avec icône ou texte avant/après -->
<Input name="price" :label="$t('data.price')" inputAfter="€" useForm v-model="form" />
<Input name="url" :label="$t('data.url')" inputIconBefore="link" useForm v-model="form" />
```

### Select

Les dictionnaires se chargent seuls à la connexion : ajouter la permission `endpoint:XGET` à la route `app` de `config/structure.json` (dans `read` et `linked`), puis lire la liste avec `dictionariesStore.get('endpoint')`. Un `XGET` qui n'est pas un dictionnaire s'ajoute à `EXCLUDED_ENDPOINTS` (`helpers/dictionaries.helper.js`). Après une modification : `dictionariesStore.refresh('endpoint')`. Chaque rôle doit avoir accès à ces endpoints, sinon la connexion échoue.

```vue
<!-- Simple -->
<Select
  name="soil_type"
  :options="dictionariesStore.get('soil_type')"
  :label="$t('data.soilType')"
  required
  useForm
  v-model="form"
  exitObject
/>

<!-- Multiple avec tags -->
<Select
  name="roles"
  :options="dictionariesStore.get('role')"
  :label="$t('data.roles')"
  multiple
  withTags
  useForm
  v-model="form"
  exitObject
/>

<!-- Avec recherche -->
<Select
  name="city"
  :options="cities"
  :label="$t('data.city')"
  :search="true"
  :searchOptions="{ type: 'simple', caseSensitive: false, searchIn: ['name'] }"
  useForm
  v-model="form"
  exitObject
/>

<!-- Avec options désactivées -->
<Select
  name="parent"
  :options="validParents"
  :label="$t('data.parent')"
  disabledField="_disabled"
  useForm
  v-model="form"
  exitObject
>
  <!-- Slot pour personnaliser le rendu des options -->
  <template #slot-option="{ item }">
    <span class="option-text" :style="{ paddingLeft: `${item._level * 1.6}rem` }">
      {{ item.name }}
    </span>
  </template>
</Select>
```

**Choix d'une couleur** : `getGlobalColors(t)` renvoie les 91 couleurs de la palette `global`, avec leur nom traduit. Enregistrer l'`id`, puis l'afficher avec `<Tag :text="$t(`color.${id}`)" :color="`global-${id}`" />`. Exemple complet dans le guide de style, page Forms.

**Props notables de Select :**

| Prop | Type | Description |
|------|------|-------------|
| `options` | `Array` | Liste des options (obligatoire) |
| `optionsLabel` | `Array` | Champs à afficher, ex: `["name"]` (défaut) |
| `valueField` | `String` | Champ utilisé comme valeur, ex: `"uid"` (défaut: `"id"`) |
| `exitObject` | `Boolean` | Retourne l'objet complet au lieu de juste la valeur |
| `multiple` | `Boolean` | Sélection multiple |
| `withTags` | `Boolean` | Affiche les sélections sous forme de tags |
| `search` | `Boolean` | Active la recherche dans les options |
| `disabledField` | `String` | Champ booléen de l'option pour la désactiver |

### DatePicker
```vue
<!-- Date simple -->
<DatePicker
  name="opens_at"
  :label="$t('data.date')"
  required
  useForm
  v-model="form"
/>

<!-- Plage de dates -->
<DatePicker
  name="period"
  :label="$t('data.period')"
  range
  :required="false"
  useForm
  v-model="form"
/>
```

### InputUpload

Champ d'upload basé sur [Hoist](../packages/hoist/README.md) : glisser-déposer, collage, aperçu, progression, annulation, nouvel essai, redimensionnement et recadrage des images avant l'envoi. Les fichiers passent par le `fileHelper` ; la réponse de l'API (objet fichier) est stockée dans le formulaire. Les props de Hoist (`accept`, `maxSize`, `maxFiles`, `multiple`, `mode`, `image`, `crop`, `sortable`) sont transmises telles quelles.

**Envoi immédiat** (par défaut) : chaque fichier part dès son ajout.
```vue
<InputUpload
  name="photos"
  :label="$t('data.photos')"
  mediaUid="media"
  accept="image/*"
  multiple
  sortable
  :maxSize="5000000"
  :image="{ maxWidth: 1920, maxHeight: 1920, format: 'webp' }"
  useForm
  v-model="form"
/>
```

**Envoi à la soumission** : les fichiers restent dans le formulaire jusqu'à l'appel de `upload()`.
```js
const attachments = ref(null)

function handleSubmit() {
  form.validate().then(async () => {
    await attachments.value.upload() // rejette si un fichier n'a pas pu être envoyé
    await fetch.store("documents", form.values) // form.values.attachments : objets fichier de l'API
  }).catch(() => {})
}
```
```vue
<InputUpload ref="attachments" name="attachments" mediaUid="media" mode="deferred" multiple useForm v-model="form" />
```

**Avatar recadré** : `:crop="{ aspectRatio: 1 }"` ouvre le recadrage à l'ajout d'une image.

**Validation** : le format, la taille et le nombre de fichiers sont contrôlés par le composant ; le schéma Yup ne gère que la présence :
```js
attachments: yup.array().min(1, "Au moins un fichier est requis").required("Au moins un fichier est requis")
```

**Mode édition** : `form.populate(response.data)` suffit, les fichiers de l'API s'affichent avec leur nom et leur taille.

### Checkbox
```vue
<!-- Checkbox simple -->
<Checkbox
  name="is_active"
  :label="$t('data.active')"
  :items="[true]"
  exitBoolean
  useForm
  v-model="form"
/>

<!-- Toggle -->
<Checkbox
  name="is_active"
  :label="$t('data.active')"
  :items="[true]"
  toggle
  exitBoolean
  useForm
  v-model="form"
/>
```

### KeyValue (lecture seule)

Pour afficher des données en mode Single (vue de détail), sans formulaire :
```vue
<KeyValue :label="$t('data.name')" :value="data.name" />
<KeyValue :label="$t('data.relation')" :value="data.relation?.name" />
```

### MarkdownEditor

Éditeur Markdown en live preview (package [`@up2dev/etch`](https://www.npmjs.com/package/@up2dev/etch), voir son README et son guide). La valeur est une chaîne Markdown.
Toutes les props et tous les événements d'Etch sont transmis à l'éditeur (`placeholder`, `toolbar`, `messages`, `tags`, `@tag-click`...), et une ref sur le composant donne l'API d'Etch (`run()`, `getTags()`...).
```vue
<MarkdownEditor name="content" :label="$t('data.content')" useForm v-model="form" />

<!-- Lecture seule -->
<MarkdownEditor name="content" disabled useForm v-model="form" />
```

Par défaut, une image est envoyée dès son insertion. Avec `deferUpload`, elle est seulement affichée (adresse locale temporaire) et envoyée à l'appel de `uploadPending()`, typiquement à la soumission du formulaire. La méthode envoie les images encore présentes dans le texte, remplace leurs adresses et renvoie le contenu final :
```vue
<MarkdownEditor ref="contentEditor" name="content" deferUpload useForm v-model="form" />
```
```js
const contentEditor = ref(null)

form.validate().then(async (values) => {
  values.content = await contentEditor.value.uploadPending()
  // ... enregistrement
})
```
Une image retirée du texte avant la soumission n'est pas envoyée. Les images non envoyées sont perdues si la page est rechargée.

Les images envoyées à l'API (`.../stream/<token>.show`) demandent le jeton d'authentification, qu'une balise `<img>` n'envoie pas. L'éditeur les télécharge donc via `fileHelper.getFileFromApi` et les affiche par une adresse locale ; le Markdown garde l'adresse de l'API.

L'éditeur suit le thème du starter : `ThemeMenu` ajoute la classe `etch-dark` sur `body` en thème sombre.

Affichage du contenu hors éditeur :
```vue
<div class="etch-content" v-html="renderMarkdown(item.content)" />
```
```js
import { renderMarkdown } from "@up2dev/etch"
import "@up2dev/etch/style.scss"
```

---

### DataImport

Assistant d'import CSV, XLSX ou cellules collées, basé sur [Sieve](../packages/sieve/README.md) : correspondance des colonnes, validation, correction des lignes et envoi par lots. Les champs se déduisent d'un schéma Yup avec `fieldsFromSchema` (`helpers/import.helper.js`).
```vue
<DataImport :fields="fieldsFromSchema(schema)" :submit="submit" @done="onDone" />
```
```js
// Envoie un lot et renvoie les lignes refusées : [{ index, message }]. signal : coupe la requête si on annule
const submit = async (rows, { signal }) => (await fetch.post("user/import", { rows }, null, signal)).data
```

## 4. Soumission
```js
async function handleSubmit() {
  emitter.emit("loader-global", { status: "loading" })
  form
    .validate()
    .then(async (formValues) => {
      // Mapper les relations (objet → id)
      formValues.soil_type_id = formValues.soil_type?.id ?? null
      formValues.description_id = formValues.description?.id ?? null

      const storeResponse = await fetch.store("my_endpoint", formValues)
      if (storeResponse?.meta?.success) {
        emitter.emit("alert", {
          type: "success",
          content: t("my.views.created"),
        })
        if (!isUpdate) {
          router.push({ name: "my_list" })
        }
      }
    })
    .catch(() => {
      // formulaire invalide : l'alerte est déjà émise par le form helper
    })
    .finally(() => {
      emitter.emit("loader-global", { status: "loaded" })
    })
}
```

> `form.validate()` **rejette** la promesse quand le schéma yup est invalide : le `.then()`
> n'est donc pas exécuté. Les erreurs de champs (`form.errors`) et l'alerte utilisateur sont
> déjà prises en charge par le helper, d'où le `.catch()` vide — il sert uniquement à éviter
> un « unhandled rejection ». Il doit être placé **avant** le `.finally()` pour que le loader
> global soit bien coupé.

### Mapping des relations

Avant l'envoi à l'API, les objets de relation doivent être convertis en IDs :
```js
// Objet simple
formValues.soil_type_id = formValues.soil_type?.id ?? null

// Tableau d'objets
formValues.role_ids = formValues.roles?.map(r => ({ id: r.id })) ?? []
```

---

## 5. Pré-remplissage en mode édition
```js
let isUpdate = route.params?.my_id

if (isUpdate) {
  const dataResponse = await fetch.get("my_endpoint/" + route.params.my_id, {
    with: ["relation1", "relation2"],
  })
  data.value = dataResponse.data
  form.populate(data.value)
}
```

`form.populate()` parcourt les champs du schéma et remplit les valeurs correspondantes depuis l'objet passé.

### Forcer une valeur manuellement
```js
form.setFieldValue("my_field", myValue)
```

---

## 6. Options de useForm
```js
const form = useForm(schema, {
  resetValuesAfterSubmit: true,  // Réinitialise le form après soumission (défaut: true)
                                 // Passer false en mode édition
  formatDataForApi: true,        // Formate les données pour l'API (défaut: true)
})
```

### Pattern create / edit dans la même vue
```js
let isUpdate = route.params?.my_id

const form = useForm(schema, {
  resetValuesAfterSubmit: !isUpdate  // reset seulement en mode create
})
```

---

## Structure recommandée d'une vue AddEdit
```vue
<script setup>
import Input from "@/components/form/Input.vue"
import Select from "@/components/form/Select.vue"
import BtnBack from "@/components/base/BtnBack.vue"
import DeleteModal from "@/components/layout/DeleteModal.vue"

import { ref, inject, reactive } from "vue"
import { useRoute, useRouter } from "vue-router"
import { useI18n } from "vue-i18n"
import { useAuthStore } from "@/stores/auth"

const { fetch, useForm, emitter, yup } = inject("helpers")
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const { t } = useI18n()

// 1. Détecter le mode create / edit
let isUpdate = route.params?.my_id

// 2. Schéma
const schema = yup.object({
  id: yup.number().optional(),
  name: yup.string().required(),
  relation: yup.object().required(),
})

// 3. Form et données
const form = useForm(schema, { resetValuesAfterSubmit: !isUpdate })
const data = ref({})
const deleteModalData = reactive({ state: false, items: [] })

// 4. Chargement
await loadData()
async function loadData() {
  emitter.emit("loader-global", { status: "loading" })
  if (isUpdate) {
    const response = await fetch.get("my_endpoint/" + route.params.my_id, {
      with: ["relation"],
    })
    data.value = response.data
    form.populate(data.value)
  }
  emitter.emit("loader-global", { status: "loaded" })
}

// 5. Soumission
async function handleSubmit() {
  emitter.emit("loader-global", { status: "loading" })
  form
    .validate()
    .then(async (formValues) => {
      formValues.relation_id = formValues.relation?.id ?? null

      const storeResponse = await fetch.store("my_endpoint", formValues)
      if (storeResponse?.meta?.success) {
        emitter.emit("alert", {
          type: "success",
          content: t(isUpdate ? "my.views.updated" : "my.views.created"),
        })
        if (!isUpdate) router.push({ name: "my_list" })
      }
    })
    .catch(() => {
      // formulaire invalide : l'alerte est déjà émise par le form helper
    })
    .finally(() => {
      emitter.emit("loader-global", { status: "loaded" })
    })
}
</script>

<template>
  <form>
    <!-- HEADER -->
    <teleport to="#teleport-content-header-back-button">
      <BtnBack />
    </teleport>
    <teleport to="#teleport-content-header-title-mode">
      <template v-if="isUpdate">{{ $t("actions.edit") }}</template>
      <template v-else>{{ $t("actions.add") }}</template>
    </teleport>
    <teleport to="#teleport-content-header-title-text">
      <template v-if="isUpdate">{{ data.name }}</template>
      <template v-else>{{ $t("my.views.create") }}</template>
    </teleport>
    <teleport to="#teleport-content-header-actions">
      <Btn
        v-if="authStore.hasAccess('my_resource', 'delete') && isUpdate"
        :text="$t('my.views.delete')"
        action="important" icon="delete"
        @click="deleteModalData.state = true; deleteModalData.items = [data]"
      />
    </teleport>

    <!-- BODY -->
    <section class="form-section">
      <div class="grid grid--form">
        <div class="col">
          <h3 class="form-section-title">{{ $t("data.designation") }}</h3>
        </div>
        <div class="col col--span-2">
          <div class="grid grid--gutter-form">
            <div class="col">
              <Input name="name" :label="$t('data.name')" required useForm v-model="form" />
            </div>
            <div class="col">
              <Select name="relation" :options="myOptions" :label="$t('data.relation')"
                required useForm v-model="form" exitObject />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- FOOTER -->
    <teleport to="#teleport-content-footer-actions">
      <Btn :text="$t('actions.cancel')" action="alt" :to="{ name: 'my_list' }" />
      <Btn :text="$t('my.views.save')" action="main" @click="handleSubmit()" />
    </teleport>
  </form>

  <DeleteModal
    endpoint="my_endpoint"
    :data="deleteModalData"
    :to="{ name: 'my_list' }"
    :textItem="{
      title: 'my.modals.delete.title',
      alert: 'my.views.deleted',
    }"
  >
    <template v-slot:slot-body="{ data }">
      <template v-if="data.length > 0">
        <p v-if="data.length === 1" v-html="$t('my.modals.delete.confirm')" />
        <p v-else v-html="$t('my.modals.delete.confirm', data.length)" />
        <p>{{ $t("global.message.irreversibleAction") }}</p>
      </template>
    </template>
  </DeleteModal>
</template>
```