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

With `useForm` and `v-model="form"`, a field reads its value and its error under its `name`. `required` only handles the
display, and is `true` by default: the schema validates.

## Submission and errors

```js
async function handleSubmit() {
  emitter.emit("loader-global", { status: "loading" })
  try {
    const values = await form.validate()
    await fetch.store("article", values)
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
- `fetch.store()` updates the item (`PUT`) if `values.id` exists, otherwise creates it (`POST`).
- `form.handleApiError()` places the errors returned by the API under the fields concerned.

## Edition

```js
if (route.params.article_id) {
  const { data } = await fetch.get(`article/${route.params.article_id}`, { with: "category" })
  form.populate(data)
}
```

Several relations are separated by colons: `with: "category:tags"`.

`populate()` fills the fields present in the schema. `id` must be declared there, otherwise `fetch.store()` creates a new
item. For a single value: `form.setFieldValue("title", "Draft")`.

## Relations

A field named `<relation>_id` contains the object chosen in the `Select`. `populate()` fills it with the relation, and
`validate()` only sends its `id`:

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

The conversion only works if the name of the relation is a single word. For `article_type_id`, do it before the submission.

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
| `Radio` | Single choice. `tristate` for yes, no or any |
| `InputUpload` | Files |
| `MarkdownEditor` | Formatted text |
| `KeyValue` | Read-only value, for a detail page |

Common props: `name`, `label`, `required`, `disabled`, `textInfo` (help under the field), `useForm`. Outside a form,
`v-model` takes the value directly, and `textError` displays an error.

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
| `multiple`, `withTags` | Several choices, displayed as tags |
| `exitObject` | Returns the chosen object, instead of an array of one item |
| `search`, `searchOptions` | Search in the options. `searchOptions`: `{ searchIn: ["name", "code"] }` |
| `disabledField` | Field of the option that disables it |

The `slot-option` slot customizes the display of an option.

### Dictionaries

The reference lists are loaded at login. To add one:

1. Add `category:XGET` to `read` and `linked` of the `app` route, in `src/config/structure.json`.
2. Read it with `useDictionariesStore().get("category")`.
3. After a change, call `refresh("category")`.

A user without access to a list receives it empty. An `XGET` that is not a dictionary is added to `EXCLUDED_ENDPOINTS`, in
`helpers/dictionaries.helper.js`.

`getGlobalColors(t)` returns the 91 colors of the `global` palette. Save the `id`, then display it with
`<Tag :text="$t(`color.${id}`)" :color="`global-${id}`" />`.

## Files

`InputUpload` relies on [Hoist](../packages/hoist/README.md): drag and drop, paste, progress, resizing and cropping. The
props of Hoist (`accept`, `maxSize`, `maxFiles`, `multiple`, `image`, `crop`, `sortable`…) are passed as they are. The form
receives the file object returned by the API.

```vue
<InputUpload name="photos" mediaUid="media" accept="image/*" multiple :maxSize="5000000" useForm v-model="form" />
```

`mediaUid` is the identifier of the file type in the API (`/api/storage/media`).

**Upload on submission.** By default, a file is sent as soon as it is added. With `mode="deferred"`, it waits for `upload()`:

```vue
<InputUpload ref="attachments" name="attachments" mediaUid="media" mode="deferred" multiple useForm v-model="form" />
```

```js
await form.validate()
await attachments.value.upload() // rejects if a file could not be sent
await fetch.store("document", form.values)
```

The component checks the format, the size and the number. The schema only checks the presence:
`attachments: yup.array().min(1).required()`.

## Markdown editor

`MarkdownEditor` relies on [Etch](https://www.npmjs.com/package/@up2dev/etch), and passes on its props and its events. The
value is Markdown.

```vue
<MarkdownEditor name="content" :label="$t('article.data.content')" useForm v-model="form" />
```

An image is sent as soon as it is inserted. With `deferUpload`, it waits for `uploadPending()`, which returns the text with
the final addresses:

```js
const values = await form.validate()
values.content = await contentEditor.value.uploadPending()
```

To display the content elsewhere:

```vue
<script setup>
import { renderMarkdown } from "@up2dev/etch"
import "@up2dev/etch/style.scss"
</script>

<template>
  <div class="etch-content" v-html="renderMarkdown(article.content)" />
</template>
```

## Data import

`DataImport` relies on [Sieve](../packages/sieve/README.md): CSV, XLSX or pasted cells, column matching, correction of the
errors, submission in batches. The fields are deduced from a Yup schema:

```vue
<DataImport :fields="fieldsFromSchema(schema)" :submit="submit" @done="onDone" />
```

```js
import { fieldsFromSchema } from "@/helpers/import.helper"

// Sends a batch and returns the rejected rows: [{ index, message }]
const submit = async (rows, { signal }) => (await fetch.post("article/import", { rows }, null, signal)).data
```

The import route has to be written in the API, Stronghold does not provide one.

## useForm reference

| Option | Default | Purpose |
|---|---|---|
| `formatDataForApi` | `true` | Converts the [relations](#relations) |
| `resetValuesAfterSubmit` | `false` | Empties the form as soon as it is validated, before the response of the API: the input is lost in case of error. Prefer `resetValues()` after saving |

| Member | Purpose |
|---|---|
| `values`, `errors` | Values and errors, by field name |
| `validate()` | Validates and returns the values for the API |
| `populate(data)` | Fills the form |
| `setFieldValue(name, value)`, `setFieldError(name, message)` | Changes a value, an error |
| `resetValues()`, `resetErrors()` | Empties the values, the errors |
| `handleApiError(error, message)` | Displays an error of the API |
