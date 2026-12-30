# User guide

- [Several tables, fields from an API](#several-tables-fields-from-an-api)
- [Submitting rows](#submitting-rows)
- [Values and validation](#values-and-validation)
- [Wrapping Sieve in your application](#wrapping-sieve-in-your-application)
- [Styles and dark theme](#styles-and-dark-theme)
- [Texts](#texts)
- [Help for end users](#help-for-end-users)

## Several tables, fields from an API

Sieve knows nothing about your tables. Give it the ones the signed-in user may import into, and a function that returns the fields of the chosen one:

```vue
<script setup>
import { ref } from "vue"
import { Sieve } from "@up2dev/sieve"
import { api } from "./api.js"

// Empty until the user is signed in: nothing can be imported
const targets = ref([])
api.get("/tables").then((tables) => (targets.value = tables)) // [{ key: "customers", label: "Customers" }]

const loadFields = (target, { signal }) => api.get(`/tables/${target}/fields`, { signal })
const submit = (rows, { signal, target }) => api.post(`/tables/${target}/import`, rows, { signal })
</script>

<template>
  <Sieve :targets="targets" :fields="loadFields" :submit="submit" locale="en" />
</template>
```

`fields` is called once a file is read and a table is chosen, never before. If it fails, for example because the session has expired, the error is displayed with a "Try again" button.

The table can be set in advance with `target="customers"`, or followed with `v-model:target`.

If your API describes its fields in another format, convert them in the function:

```js
const TYPES = { integer: "number", number: "number", boolean: "boolean" }

// JSON Schema
async function loadFields(target) {
  const { properties, required = [] } = await api.get(`/schemas/${target}`)
  return Object.entries(properties)
    .filter(([, property]) => !property.readOnly)
    .map(([key, property]) => ({
      key,
      label: property.title ?? key,
      required: required.includes(key),
      type: property.enum ? "list" : property.format === "date" ? "date" : (TYPES[property.type] ?? "text"),
      options: property.enum,
    }))
}
```

## Submitting rows

`submit` is called for each batch, one after the other, with converted rows:

```js
[{ name: "Smith Ltd", since: "2025-04-03", amount: 1234.5, active: true, email: null }]
```

- Empty cells are `null`. Fields without a matching column are absent.
- Rows with errors are never sent. The button tells how many are ignored, and they are listed in the report.
- Return `[{ index, message }]` for the rows your server rejects, `index` being the position in the batch. Return nothing if all are accepted.
- If `submit` throws, the import is paused: the user can retry the same batch or stop. As a batch may have been received before the failure, make your endpoint safe to call twice, for example with a unique key.
- The promise must always settle, network failures included: Sieve waits for it. Check that your HTTP helper rejects on network and HTTP errors, otherwise a lost batch would block the import or count as imported.
- On cancellation, `signal` is aborted and no other batch is sent. Pass it to `fetch` to interrupt the current one. An interrupted batch is counted as not confirmed.

Always validate the data on the server too.

## Values and validation

| Type | Accepted | Submitted |
| --- | --- | --- |
| `text` | anything | trimmed text |
| `number` | `1234.56`, `1 234,56 €`, `1.234,56`, `1,234.56`, `1.2E+05` | number |
| `date` | `03/04/2025`, `3.4.25`, `2025-04-03`, spreadsheet dates, time ignored | `"2025-04-03"` |
| `email` | `name@domain.tld` | text |
| `boolean` | yes / no, oui / non, true / false, vrai / faux, 1 / 0, x | `true` or `false` |
| `list` | a label or value, case and accents ignored | the option value |

`1,234` is ambiguous: it is 1.234 in French and 1234 in English. Set `decimal` on the field if the locale does not match the files. In the same way, 03/04/2025 is read as April 3 unless the field has `order: "mdy"`.

`validate` receives the converted value and the whole converted row. It must be synchronous, and is not called on empty cells:

```js
{ key: "end", label: "End", type: "date", validate: (value, row) => !row.start || value >= row.start || "Before the start" }
```

## Wrapping Sieve in your application

A wrapper sets the locale and colors once. Other props and events go through:

```vue
<script setup>
import { Sieve } from "@up2dev/sieve"
import "@up2dev/sieve/style.scss"
</script>

<template>
  <Sieve class="data-import" :locale="$i18n.locale" />
</template>

<style>
.data-import {
  --sieve-accent: var(--color-primary);
}
</style>
```

## Styles and dark theme

CSS variables: `--sieve-accent`, `--sieve-accent-text`, `--sieve-background`, `--sieve-surface`, `--sieve-border`, `--sieve-muted`, `--sieve-error`, `--sieve-error-background`, `--sieve-radius`, `--sieve-rows-height` (height of the review table).

The same values exist as SCSS variables, with `$dark-` variants for the dark colors:

```scss
@use "@up2dev/sieve/style.scss" with (
  $accent: #0f766e,
  $dark-accent: #5eead4
);
```

The dark theme applies with the `sieve-dark` class on the component or any ancestor, such as `html`.

## Texts

Override any text of `src/messages.js`, group by group. `{0}` and `{1}` are replaced by values:

```vue
<Sieve :messages="{ mapping: { target: 'Table' }, review: { rows: '{0} rows' } }" />
```

## Help for end users

1. **File**: drop or choose a file, or copy cells in the spreadsheet and press Ctrl+V.
2. **Columns**: choose the table, check the header row, and the field of each column. Choose "Ignore" for the columns you do not need.
3. **Review**: cells in red have an error, explained below the table. Type the right value in the cell. Enter and the up and down arrows move between rows.
4. **Import**: keep the page open until the report is displayed. It lists the rows that were not imported, with their number in the file.
