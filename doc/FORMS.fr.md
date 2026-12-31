# Formulaires

[English](FORMS.md) | Français

`useForm` relie un schéma [Yup](https://github.com/jquense/yup) aux champs : valeurs, validation, erreurs et mise en
forme pour l'API.

Exemple complet, en création et en modification : `src/views/user/UserAddEditView.vue`. Tous les champs sont dans les
pages Forms du styleguide.

- [Exemple](#exemple)
- [Envoi et erreurs](#envoi-et-erreurs)
- [Modification](#modification)
- [Relations](#relations)
- [Champs](#champs)
- [Listes de choix](#listes-de-choix)
- [Fichiers](#fichiers)
- [Éditeur Markdown](#éditeur-markdown)
- [Import de données](#import-de-données)
- [Référence de useForm](#référence-de-useform)

## Exemple

```vue
<script setup>
import Input from "@/components/form/Input.vue"
import { inject } from "vue"
import { useI18n } from "vue-i18n"
import { useRoute, useRouter } from "vue-router"

const { emitter, fetch, useForm, yup } = inject("helpers")
const route = useRoute()
const router = useRouter()
const { t } = useI18n()

const schema = yup.object({
  id: yup.number().optional(),
  title: yup.string().required(),
  summary: yup.string().nullable().optional(),
})

const form = useForm(schema)
</script>

<template>
  <Input name="title" :label="$t('article.data.title')" useForm v-model="form" />
  <Input name="summary" type="textarea" :label="$t('article.data.summary')" :required="false" useForm v-model="form" />
</template>
```

Avec `useForm` et `v-model="form"`, un champ lit sa valeur et son erreur sous son `name` (ou son `id`, s'il est donné).
`required` ne gère que l'affichage, et vaut `true` par défaut : c'est le schéma qui valide.

Les exemples suivants réutilisent `form`, `emitter`, `fetch`, `route`, `router` et `t`.

## Envoi et erreurs

```js
async function handleSubmit() {
  emitter.emit("loader-global", { status: "loading" })
  try {
    const values = await form.validate()
    await fetch.store("articles", values)
    emitter.emit("alert", { type: "success", content: t("article.views.saved") })
    router.push({ name: "article_list" })
  } catch (error) {
    // Formulaire invalide : l'alerte et les erreurs des champs sont déjà affichées
    if (!(error instanceof yup.ValidationError)) form.handleApiError(error)
  } finally {
    emitter.emit("loader-global", { status: "loaded" })
  }
}
```

- `form.validate()` renvoie une copie des valeurs, prête pour l'API, ou rejette une `ValidationError`.
- `fetch.store()` modifie l'élément (`PUT`) si `values.id` existe, sinon le crée (`POST`). Il retire `id` de l'objet reçu :
  lui passer la copie renvoyée par `validate()`, et non `form.values`.
- `form.handleApiError()` place les erreurs renvoyées par l'API sous les champs concernés.
- Appeler ces méthodes sur `form` : un `validate()` extrait par déstructuration ne fonctionne pas.

## Modification

```js
if (route.params.article_id) {
  const { data } = await fetch.get(`articles/${route.params.article_id}`, { with: "category" })
  form.populate(data)
}
```

Plusieurs relations se séparent par deux-points : `with: "category:tags"`.

`populate()` remplit les champs présents dans le schéma. Il faut y déclarer `id`, sinon `fetch.store()` crée un nouvel
élément. Une valeur `null` dans la réponse laisse le champ tel quel. Pour une seule valeur :
`form.setFieldValue("title", "Brouillon")`.

Remplir le formulaire avant l'affichage des champs (`await` dans `<script setup>`, comme dans l'exemple complet) : un
`Select` ne lit sa valeur qu'à sa création.

## Relations

Un champ nommé `<relation>_id` contient l'objet choisi dans le `Select`. `populate()` le remplit avec la relation, et
`validate()` n'envoie que son `id`. La relation doit donc être chargée avec `with` :

```js
const schema = yup.object({ category_id: yup.object().required() })
```

```vue
<Select
  name="category_id"
  :label="$t('article.data.category')"
  :options="dictionariesStore.get('categories')"
  exitObject
  useForm
  v-model="form"
/>
```

`Select` s'importe depuis `@/components/form/Select.vue`, et `dictionariesStore` est `useDictionariesStore()`
(voir [Dictionnaires](#dictionnaires)).

La conversion ne marche que si le nom de la relation tient en un mot. Pour `article_type_id`, la faire dans les deux sens :

```js
form.setFieldValue("article_type_id", data.article_type) // après populate()

const values = await form.validate()
values.article_type_id = values.article_type_id?.id // avant fetch.store()
```

Pour un tableau d'objets, seules les clés du schéma sont envoyées :

```js
roles: yup.array().of(yup.object({ id: yup.number().required() })),
```

## Champs

| Composant | Usage |
|---|---|
| `Input` | `type` : `text`, `number`, `email`, `password`, `date`, `textarea`… |
| `Select` | Choix simple ou multiple |
| `DatePicker` | Période, de date à date. Pour une seule date : `Input type="date"` |
| `Checkbox` | Cases à cocher, ou interrupteur avec `toggle` |
| `Radio` | Choix unique. `tristate` : trois éléments (oui, non, indifférent) présentés en une seule case |
| `InputUpload` | Fichiers |
| `MarkdownEditor` | Texte mis en forme |
| `KeyValue` | Valeur en lecture seule, pour une page de détail : `label`, `value`, `type` |

Props communes aux champs de saisie (tous sauf `KeyValue`) : `name` (obligatoire), `label`, `required`, `disabled`,
`textInfo` (aide sous le champ), `useForm`. Hors formulaire, `v-model` prend directement la valeur, et `textError` affiche
une erreur.

- `Checkbox` et `Radio` demandent `items`, une liste d'objets dont le libellé est `itemLabel` (`name` par défaut). La
  valeur est l'élément choisi (`Radio`) ou le tableau des éléments cochés (`Checkbox`), et non leur `id`.
- Avec plusieurs cases, partir d'un tableau vide : `form.setFieldValue("tags", [])`.
- `Radio` sélectionne le premier élément si la valeur est vide. `:forceDefault="false"` l'empêche.
- La valeur de `DatePicker` est un tableau de deux dates, début et fin.

```vue
<Input name="price" type="number" inputAfter="€" useForm v-model="form" />

<!-- Vrai ou faux -->
<Checkbox name="is_active" :label="$t('data.active')" :items="[true]" exitBoolean toggle useForm v-model="form" />
```

## Listes de choix

### Select

| Prop | Rôle |
|---|---|
| `options` | Liste d'objets |
| `optionsLabel` | Champs affichés, `["name"]` par défaut |
| `valueField` | Champ qui identifie une option, `id` par défaut |
| `multiple` | Plusieurs choix. La valeur est un tableau, `null` s'il est vide |
| `withTags` | Avec `multiple`, affiche les choix en tags, qui montrent leur `name` |
| `exitObject` | Renvoie l'objet choisi, au lieu d'un tableau d'un élément |
| `search`, `searchOptions` | Recherche à partir de 2 caractères. `searchOptions` : `{ type, caseSensitive, searchIn: ["name", "code"] }`, `type` valant `simple` (défaut), `fuzzy` ou `api` |
| `searchEndpoint` | Avec `type: "api"`, liste de l'API à interroger (20 résultats) |
| `disabledField` | Champ de l'option qui la désactive |

Le slot `slot-option` personnalise l'affichage d'une option, reçue dans `item`.

Un `Select` ne suit pas une valeur changée par le code, sauf quand elle est vidée : lui donner une `:key` qui change avec
elle.

### Dictionnaires

Les listes de référence se chargent à la connexion. Pour en ajouter une :

1. Ajouter `categories:XGET` à `api.read` et `api.linked.read` de la route `app`, dans `src/config/structure.json`. L'API doit
   fournir la liste `categories`.
2. La lire avec `useDictionariesStore().get("categories")`, importé depuis `@/stores/dictionaries`.
3. Après une modification, appeler `refresh("categories")`.

Un utilisateur sans droit sur une liste la reçoit vide. Un `XGET` qui n'est pas un dictionnaire s'ajoute à
`EXCLUDED_ENDPOINTS`, dans `src/helpers/dictionaries.helper.js`.

`getGlobalColors(t)`, du même fichier, renvoie les 91 couleurs de la palette `global` sous la forme `{ id, name }`.
Enregistrer l'`id`, puis l'afficher avec
`<Tag :text="$t(`color.${id}`)" :color="`global-${id}`" />`.

## Fichiers

`InputUpload` s'appuie sur [Hoist](../packages/hoist/README.fr.md) : glisser-déposer, collage, progression,
redimensionnement et recadrage. Les props de Hoist (`accept`, `maxSize`, `maxFiles`, `multiple`, `image`, `crop`,
`sortable`…) sont transmises telles quelles. Le formulaire reçoit l'objet fichier renvoyé par l'API.

```vue
<InputUpload name="photos" mediaUid="media" accept="image/*" multiple :maxSize="5000000" useForm v-model="form" />
```

`mediaUid` est obligatoire : c'est le `uid` d'un type de fichier déclaré dans l'API (`/api/storage/media`), qui fixe aussi
les formats et la taille acceptés par le serveur. `VITE_UPLOAD_CHUNK_SIZE` (octets) doit correspondre à
`STORAGE_CHUNK_SIZE` de l'API (Ko). Une `ref` sur le composant donne `open()`, `upload()` et `clear()`.

**Envoi à la soumission.** Par défaut, un fichier part dès son ajout. Avec `mode="deferred"`, il attend `upload()` :

```vue
<InputUpload ref="attachments" name="attachments" mediaUid="media" mode="deferred" multiple useForm v-model="form" />
```

```js
const attachments = ref(null)

async function handleSubmit() {
  const values = await form.validate()
  values.attachments = await attachments.value.upload() // rejette si un fichier n'a pas pu être envoyé
  await fetch.store("documents", values)
}
```

Le composant contrôle le format, la taille et le nombre. Le schéma ne vérifie que la présence :
`attachments: yup.array().min(1).required()`.

## Éditeur Markdown

`MarkdownEditor` s'appuie sur [Etch](https://www.npmjs.com/package/@up2dev/etch), dont il transmet les props et les
événements. La valeur est du Markdown. Une `ref` sur le composant donne les méthodes de l'éditeur (`run`, `undo`, `redo`,
`focus`, `upload`, `getTags`).

```vue
<MarkdownEditor name="content" :label="$t('article.data.content')" useForm v-model="form" />
```

Les images demandent un type de fichier de `uid` `editor` dans l'API : Stronghold ne le crée pas. Une image part dès son
insertion. Avec `deferUpload`, elle attend `uploadPending()`, qui renvoie le texte avec les adresses définitives :

```vue
<MarkdownEditor ref="contentEditor" name="content" deferUpload useForm v-model="form" />
```

```js
const contentEditor = ref(null)

const values = await form.validate()
values.content = await contentEditor.value.uploadPending()
```

Pour afficher le contenu ailleurs. Les images stockées par l'API n'y apparaissent pas : leur lecture demande le jeton.

```vue
<script setup>
import { renderMarkdown } from "@up2dev/etch"
import "@up2dev/etch/style.scss"

defineProps({ article: { type: Object, required: true } })
</script>

<template>
  <div class="etch-content" v-html="renderMarkdown(article.content ?? '')" />
</template>
```

## Import de données

`DataImport` s'appuie sur [Sieve](../packages/sieve/README.fr.md) : CSV, XLSX ou cellules collées, correspondance des
colonnes, correction des erreurs, envoi par lots. Les champs se déduisent d'un schéma Yup : seuls les champs `string`,
`number`, `boolean` et `date` sont gardés, et `label()` donne le nom de la colonne.

```vue
<script setup>
import DataImport from "@/components/form/DataImport.vue"
import { fieldsFromSchema } from "@/helpers/import.helper"
import { inject } from "vue"
import { useI18n } from "vue-i18n"

const { emitter, fetch, yup } = inject("helpers")
const { t } = useI18n()

const schema = yup.object({
  name: yup.string().label("Nom").required(),
  email: yup.string().email().label("Email"),
})
const fields = fieldsFromSchema(schema)

// Envoie un lot et renvoie les lignes refusées : [{ index, message }]
const submit = async (rows, { signal }) => (await fetch.post("articles/import", { rows }, null, signal)).data

const onDone = ({ imported }) => emitter.emit("alert", { type: "success", content: t("list.totalNumber", imported) })
</script>

<template>
  <DataImport :fields="fields" :submit="submit" @done="onDone" />
</template>
```

La route d'import est à écrire dans l'API, Stronghold n'en fournit pas.

## Référence de useForm

| Option | Défaut | Rôle |
|---|---|---|
| `formatDataForApi` | `true` | Convertit les [relations](#relations) et réduit les tableaux d'objets aux clés du schéma. À `false`, `populate()` copie aussi chaque valeur telle quelle |
| `resetValuesAfterSubmit` | `false` | Vide le formulaire dès la validation, avant la réponse de l'API : la saisie est perdue en cas d'erreur. Préférer `resetValues()` après l'enregistrement |

| Membre | Rôle |
|---|---|
| `values`, `errors` | Valeurs et erreurs, par nom de champ |
| `validate()` | Valide et renvoie les valeurs pour l'API |
| `populate(data)` | Remplit le formulaire |
| `setFieldValue(name, value)`, `setFieldError(name, message)` | Change une valeur, une erreur |
| `resetValues()`, `resetErrors()` | Vide les valeurs, les erreurs |
| `handleApiError(error, message)` | Affiche une erreur de l'API |
