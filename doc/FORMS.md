# Forms

English | [Français](FORMS.fr.md)

`useForm` connects a [Yup](https://github.com/jquense/yup) schema to the fields: values, validation, errors and formatting
for the API.

Full example, for creation and edition: `src/views/user/UserAddEditView.vue`. All the fields are in the Forms pages of the
styleguide.

- [Example](#example)
- [Submission and errors](#submission-and-errors)
- [Edition](#edition)
- [Relations](#relations)
- [Fields](#fields)
- [Choice lists](#choice-lists)
- [Files](#files)
- [Markdown editor](#markdown-editor)
- [Data import](#data-import)
- [useForm reference](#useform-reference)

## Example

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

With `useForm` and `v-model="form"`, a field reads its value and its error under its `name` (or its `id`, if given).
`required` only handles the display, and is `true` by default: the schema validates.

The following examples reuse `form`, `emitter`, `fetch`, `route`, `router` and `t`.

## Submission and errors

```js
async function handleSubmit() {
  emitter.emit("loader-global", { status: "loading" })
  try {
    const values = await form.validate()
    await fetch.store("articles", values)
    emitter.emit("alert", { type: "success", content: t("article.views.saved") })
    router.push({ name: "article_list" })
  } catch (error) {
    // Invalid form: the alert and the errors of the fields are already displayed
    if (!(error instanceof yup.ValidationError)) form.handleApiError(error)
  } finally {
    emitter.emit("loader-global", { status: "loaded" })
  }
}
```

- `form.validate()` returns a copy of the values, ready for the API, or rejects a `ValidationError`.
- `fetch.store()` updates the item (`PUT`) if `values.id` exists, otherwise creates it (`POST`). It removes `id` from the
  object it receives: pass it the copy returned by `validate()`, not `form.values`.
- `form.handleApiError()` places the errors returned by the API under the fields concerned.
- Call these methods on `form`: a destructured `validate()` does not work.

## Edition

```js
if (route.params.article_id) {
  const { data } = await fetch.get(`articles/${route.params.article_id}`, { with: "category" })
  form.populate(data)
}
```

Several relations are separated by colons: `with: "category:tags"`.

`populate()` fills the fields present in the schema. `id` must be declared there, otherwise `fetch.store()` creates a new
item. A `null` value of the response leaves the field as it is. For a single value:
`form.setFieldValue("title", "Draft")`.

Fill the form before the fields are displayed (`await` in `<script setup>`, as in the full example): a `Select` reads its
value only when it is created.

## Relations

A field named `<relation>_id` contains the object chosen in the `Select`. `populate()` fills it with the relation, and
`validate()` only sends its `id`. The relation must therefore be loaded with `with`:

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

`Select` is imported from `@/components/form/Select.vue`, and `dictionariesStore` is `useDictionariesStore()`
(see [Dictionaries](#dictionaries)).

The conversion only works if the name of the relation is a single word. For `article_type_id`, do it in both directions:

```js
form.setFieldValue("article_type_id", data.article_type) // after populate()

const values = await form.validate()
values.article_type_id = values.article_type_id?.id // before fetch.store()
```

For an array of objects, only the keys of the schema are sent:

```js
roles: yup.array().of(yup.object({ id: yup.number().required() })),
```

## Fields

| Component | Use |
|---|---|
| `Input` | `type`: `text`, `number`, `email`, `password`, `date`, `textarea`… |
| `Select` | Single or multiple choice |
| `DatePicker` | Period, from date to date. For a single date: `Input type="date"` |
| `Checkbox` | Checkboxes, or switch with `toggle` |
| `Radio` | Single choice. `tristate`: three items (yes, no, any) displayed as one checkbox |
| `InputUpload` | Files |
| `MarkdownEditor` | Formatted text |
| `KeyValue` | Read-only value, for a detail page: `label`, `value`, `type` |

Common props of the input fields (all but `KeyValue`): `name` (required), `label`, `required`, `disabled`, `textInfo`
(help under the field), `useForm`. Outside a form, `v-model` takes the value directly, and `textError` displays an error.

- `Checkbox` and `Radio` need `items`, a list of objects labelled by `itemLabel` (`name` by default). The value is the
  chosen item (`Radio`) or the array of checked items (`Checkbox`), not their `id`.
- With several checkboxes, start with an empty array: `form.setFieldValue("tags", [])`.
- `Radio` selects the first item if the value is empty. `:forceDefault="false"` prevents it.
- The value of `DatePicker` is an array of two dates, start and end.

```vue
<Input name="price" type="number" inputAfter="€" useForm v-model="form" />

<!-- True or false -->
<Checkbox name="is_active" :label="$t('data.active')" :items="[true]" exitBoolean toggle useForm v-model="form" />
```

## Choice lists

### Select

| Prop | Purpose |
|---|---|
| `options` | List of objects |
| `optionsLabel` | Fields displayed, `["name"]` by default |
| `valueField` | Field that identifies an option, `id` by default |
| `multiple` | Several choices. The value is an array, `null` when empty |
| `withTags` | With `multiple`, displays the choices as tags showing their `name` |
| `exitObject` | Returns the chosen object, instead of an array of one item |
| `search`, `searchOptions` | Search from 2 characters. `searchOptions`: `{ type, caseSensitive, searchIn: ["name", "code"] }`, `type` being `simple` (default), `fuzzy` or `api` |
| `searchEndpoint` | With `type: "api"`, list of the API to query (20 results) |
| `disabledField` | Field of the option that disables it |

The `slot-option` slot customizes the display of an option, received as `item`.

A `Select` does not follow a value changed by the code, except when it is emptied: give it a `:key` that changes with it.

### Dictionaries

The reference lists are loaded at login. To add one:

1. Add `categories:XGET` to `api.read` and `api.linked.read` of the `app` route, in `src/config/structure.json`. The API must
   provide the `categories` list.
2. Read it with `useDictionariesStore().get("categories")`, imported from `@/stores/dictionaries`.
3. After a change, call `refresh("categories")`.

A user without access to a list receives it empty. An `XGET` that is not a dictionary is added to `EXCLUDED_ENDPOINTS`, in
`src/helpers/dictionaries.helper.js`.

`getGlobalColors(t)`, from the same file, returns the 91 colors of the `global` palette as `{ id, name }`. Save the `id`,
then display it with
`<Tag :text="$t(`color.${id}`)" :color="`global-${id}`" />`.

## Files

`InputUpload` relies on [Hoist](../packages/hoist/README.md): drag and drop, paste, progress, resizing and cropping. The
props of Hoist (`accept`, `maxSize`, `maxFiles`, `multiple`, `image`, `crop`, `sortable`…) are passed as they are. The form
receives the file object returned by the API.

```vue
<InputUpload name="photos" mediaUid="media" accept="image/*" multiple :maxSize="5000000" useForm v-model="form" />
```

`mediaUid` is mandatory: it is the `uid` of a file type declared in the API (`/api/storage/media`), which also sets the
formats and the size accepted by the server. `VITE_UPLOAD_CHUNK_SIZE` (bytes) must match `STORAGE_CHUNK_SIZE` of the API
(KB). A `ref` on the component gives `open()`, `upload()` and `clear()`.

**Upload on submission.** By default, a file is sent as soon as it is added. With `mode="deferred"`, it waits for `upload()`:

```vue
<InputUpload ref="attachments" name="attachments" mediaUid="media" mode="deferred" multiple useForm v-model="form" />
```

```js
const attachments = ref(null)

async function handleSubmit() {
  const values = await form.validate()
  values.attachments = await attachments.value.upload() // rejects if a file could not be sent
  await fetch.store("documents", values)
}
```

The component checks the format, the size and the number. The schema only checks the presence:
`attachments: yup.array().min(1).required()`.

## Markdown editor

`MarkdownEditor` relies on [Etch](https://www.npmjs.com/package/@up2dev/etch), and passes on its props and its events. The
value is Markdown. A `ref` on the component gives the methods of the editor (`run`, `undo`, `redo`, `focus`, `upload`,
`getTags`).

```vue
<MarkdownEditor name="content" :label="$t('article.data.content')" useForm v-model="form" />
```

Images require a file type with the `uid` `editor` in the API: Stronghold does not create it. An image is sent as soon as it
is inserted. With `deferUpload`, it waits for `uploadPending()`, which returns the text with the final addresses:

```vue
<MarkdownEditor ref="contentEditor" name="content" deferUpload useForm v-model="form" />
```

```js
const contentEditor = ref(null)

const values = await form.validate()
values.content = await contentEditor.value.uploadPending()
```

To display the content elsewhere. The images stored by the API do not show there: reading them requires the token.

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

## Data import

`DataImport` relies on [Sieve](../packages/sieve/README.md): CSV, XLSX or pasted cells, column matching, correction of the
errors, submission in batches. The fields are deduced from a Yup schema: only the `string`, `number`, `boolean` and `date`
fields are kept, and `label()` gives the name of the column.

```vue
<script setup>
import DataImport from "@/components/form/DataImport.vue"
import { fieldsFromSchema } from "@/helpers/import.helper"
import { inject } from "vue"
import { useI18n } from "vue-i18n"

const { emitter, fetch, yup } = inject("helpers")
const { t } = useI18n()

const schema = yup.object({
  name: yup.string().label("Name").required(),
  email: yup.string().email().label("Email"),
})
const fields = fieldsFromSchema(schema)

// Sends a batch and returns the rejected rows: [{ index, message }]
const submit = async (rows, { signal }) => (await fetch.post("articles/import", { rows }, null, signal)).data

const onDone = ({ imported }) => emitter.emit("alert", { type: "success", content: t("list.totalNumber", imported) })
</script>

<template>
  <DataImport :fields="fields" :submit="submit" @done="onDone" />
</template>
```

The import route has to be written in the API, Stronghold does not provide one.

## useForm reference

| Option | Default | Purpose |
|---|---|---|
| `formatDataForApi` | `true` | Converts the [relations](#relations) and reduces arrays of objects to the keys of the schema. With `false`, `populate()` also copies every value as it is |
| `resetValuesAfterSubmit` | `false` | Empties the form as soon as it is validated, before the response of the API: the input is lost in case of error. Prefer `resetValues()` after saving |

| Member | Purpose |
|---|---|
| `values`, `errors` | Values and errors, by field name |
| `validate()` | Validates and returns the values for the API |
| `populate(data)` | Fills the form |
| `setFieldValue(name, value)`, `setFieldError(name, message)` | Changes a value, an error |
| `resetValues()`, `resetErrors()` | Empties the values, the errors |
| `handleApiError(error, message)` | Displays an error of the API |
