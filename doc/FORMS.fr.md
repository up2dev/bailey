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

const { fetch, useForm, yup } = inject("helpers")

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

Avec `useForm` et `v-model="form"`, un champ lit sa valeur et son erreur sous son `name`. `required` ne gère que
l'affichage, et vaut `true` par défaut : c'est le schéma qui valide.

## Envoi et erreurs

```js
async function handleSubmit() {
  emitter.emit("loader-global", { status: "loading" })
  try {
    const values = await form.validate()
    await fetch.store("article", values)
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
- `fetch.store()` modifie l'élément (`PUT`) si `values.id` existe, sinon le crée (`POST`).
- `form.handleApiError()` place les erreurs renvoyées par l'API sous les champs concernés.

## Modification

```js
if (route.params.article_id) {
  const { data } = await fetch.get(`article/${route.params.article_id}`, { with: "category" })
  form.populate(data)
}
```

Plusieurs relations se séparent par deux-points : `with: "category:tags"`.

`populate()` remplit les champs présents dans le schéma. Il faut y déclarer `id`, sinon `fetch.store()` crée un nouvel
élément. Pour une seule valeur : `form.setFieldValue("title", "Brouillon")`.

## Relations

Un champ nommé `<relation>_id` contient l'objet choisi dans le `Select`. `populate()` le remplit avec la relation, et
`validate()` n'envoie que son `id` :

```js
const schema = yup.object({ category_id: yup.object().required() })
```

```vue
<Select
  name="category_id"
  :label="$t('article.data.category')"
  :options="dictionariesStore.get('category')"
  exitObject
  useForm
  v-model="form"
/>
```

La conversion ne marche que si le nom de la relation tient en un mot. Pour `article_type_id`, la faire avant l'envoi.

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
| `Radio` | Choix unique. `tristate` pour oui, non ou indifférent |
| `InputUpload` | Fichiers |
| `MarkdownEditor` | Texte mis en forme |
| `KeyValue` | Valeur en lecture seule, pour une page de détail |

Props communes : `name`, `label`, `required`, `disabled`, `textInfo` (aide sous le champ), `useForm`. Hors formulaire,
`v-model` prend directement la valeur, et `textError` affiche une erreur.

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
| `multiple`, `withTags` | Plusieurs choix, affichés en tags |
| `exitObject` | Renvoie l'objet choisi, au lieu d'un tableau d'un élément |
| `search`, `searchOptions` | Recherche dans les options. `searchOptions` : `{ searchIn: ["name", "code"] }` |
| `disabledField` | Champ de l'option qui la désactive |

Le slot `slot-option` personnalise l'affichage d'une option.

### Dictionnaires

Les listes de référence se chargent à la connexion. Pour en ajouter une :

1. Ajouter `category:XGET` à `read` et `linked` de la route `app`, dans `src/config/structure.json`.
2. La lire avec `useDictionariesStore().get("category")`.
3. Après une modification, appeler `refresh("category")`.

Un utilisateur sans droit sur une liste la reçoit vide. Un `XGET` qui n'est pas un dictionnaire s'ajoute à
`EXCLUDED_ENDPOINTS`, dans `helpers/dictionaries.helper.js`.

`getGlobalColors(t)` renvoie les 91 couleurs de la palette `global`. Enregistrer l'`id`, puis l'afficher avec
`<Tag :text="$t(`color.${id}`)" :color="`global-${id}`" />`.

## Fichiers

`InputUpload` s'appuie sur [Hoist](../packages/hoist/README.md) : glisser-déposer, collage, progression,
redimensionnement et recadrage. Les props de Hoist (`accept`, `maxSize`, `maxFiles`, `multiple`, `image`, `crop`,
`sortable`…) sont transmises telles quelles. Le formulaire reçoit l'objet fichier renvoyé par l'API.

```vue
<InputUpload name="photos" mediaUid="media" accept="image/*" multiple :maxSize="5000000" useForm v-model="form" />
```

`mediaUid` est l'identifiant du type de fichier dans l'API (`/api/storage/media`).

**Envoi à la soumission.** Par défaut, un fichier part dès son ajout. Avec `mode="deferred"`, il attend `upload()` :

```vue
<InputUpload ref="attachments" name="attachments" mediaUid="media" mode="deferred" multiple useForm v-model="form" />
```

```js
await form.validate()
await attachments.value.upload() // rejette si un fichier n'a pas pu être envoyé
await fetch.store("document", form.values)
```

Le composant contrôle le format, la taille et le nombre. Le schéma ne vérifie que la présence :
`attachments: yup.array().min(1).required()`.

## Éditeur Markdown

`MarkdownEditor` s'appuie sur [Etch](https://www.npmjs.com/package/@up2dev/etch), dont il transmet les props et les
événements. La valeur est du Markdown.

```vue
<MarkdownEditor name="content" :label="$t('article.data.content')" useForm v-model="form" />
```

Une image part dès son insertion. Avec `deferUpload`, elle attend `uploadPending()`, qui renvoie le texte avec les adresses
définitives :

```js
const values = await form.validate()
values.content = await contentEditor.value.uploadPending()
```

Pour afficher le contenu ailleurs :

```vue
<script setup>
import { renderMarkdown } from "@up2dev/etch"
import "@up2dev/etch/style.scss"
</script>

<template>
  <div class="etch-content" v-html="renderMarkdown(article.content)" />
</template>
```

## Import de données

`DataImport` s'appuie sur [Sieve](../packages/sieve/README.md) : CSV, XLSX ou cellules collées, correspondance des
colonnes, correction des erreurs, envoi par lots. Les champs se déduisent d'un schéma Yup :

```vue
<DataImport :fields="fieldsFromSchema(schema)" :submit="submit" @done="onDone" />
```

```js
import { fieldsFromSchema } from "@/helpers/import.helper"

// Envoie un lot et renvoie les lignes refusées : [{ index, message }]
const submit = async (rows, { signal }) => (await fetch.post("article/import", { rows }, null, signal)).data
```

La route d'import est à écrire dans l'API, Stronghold n'en fournit pas.

## Référence de useForm

| Option | Défaut | Rôle |
|---|---|---|
| `formatDataForApi` | `true` | Convertit les [relations](#relations) |
| `resetValuesAfterSubmit` | `false` | Vide le formulaire dès la validation, avant la réponse de l'API : la saisie est perdue en cas d'erreur. Préférer `resetValues()` après l'enregistrement |

| Membre | Rôle |
|---|---|
| `values`, `errors` | Valeurs et erreurs, par nom de champ |
| `validate()` | Valide et renvoie les valeurs pour l'API |
| `populate(data)` | Remplit le formulaire |
| `setFieldValue(name, value)`, `setFieldError(name, message)` | Change une valeur, une erreur |
| `resetValues()`, `resetErrors()` | Vide les valeurs, les erreurs |
| `handleApiError(error, message)` | Affiche une erreur de l'API |
