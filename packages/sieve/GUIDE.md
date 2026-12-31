# User guide

English | [Français](GUIDE.fr.md)

- [Several tables, fields from an API](#several-tables-fields-from-an-api)
- [Submitting rows](#submitting-rows)
- [Values and validation](#values-and-validation)
- [Wrapping Sieve in your application](#wrapping-sieve-in-your-application)
- [Styles and dark theme](#styles-and-dark-theme)
- [Texts](#texts)
- [Help for end users](#help-for-end-users)

## Several tables, fields from an API

Sieve knows nothing about your tables. Give it the ones the signed-in user may import into, and a function that returns
the fields of the chosen one:

```vue
<script setup>
import { ref } from "vue"
import { Sieve } from "@up2dev/sieve"
import "@up2dev/sieve/style.scss"
// Your HTTP helper: returns the response data, rejects on network and HTTP errors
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

`fields` is called once a file is read and a table is chosen, never before. The result is kept until another table is
chosen. If the call fails, for example because the session has expired, the error is displayed with a "Try again" button.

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
- Return `[{ index, message }]` for the rows your server rejects, `index` being the position in the batch. Return nothing
  if all are accepted. Any other non-empty value, such as an object, pauses the import.
- If `submit` throws, the import is paused: the user can retry the same batch or stop. As a batch may have been received
  before the failure, make your endpoint safe to call twice, for example with a unique key.
- The promise must always settle, network failures included: Sieve waits for it. Check that your HTTP helper rejects on
  network and HTTP errors, otherwise a lost batch would block the import or count as imported.
- On cancellation, `signal` is aborted and no other batch is sent. Pass it to `fetch` to interrupt the current one: if
  `submit` then throws, the batch is counted as not confirmed. If `submit` still returns, the batch is counted as sent.
  Batches already sent are not undone.
- Removing the component from the page also aborts `signal`, and `done` is not emitted.

Always validate the data on the server too.

## Values and validation

| Type | Accepted | Submitted |
| --- | --- | --- |
| `text` | anything | trimmed text |
| `number` | `1234.56`, `1 234,56 €`, `1.234,56`, `$1,234.56`, `1'234.50`, `1.2E+05` | number |
| `date` | `03/04/2025`, `3.4.25`, `3-4-2025`, `3 4 2025`, `2025-04-03`, spreadsheet dates | `"2025-04-03"` |
| `email` | `name@domain.tld` | text |
| `boolean` | yes, no, y, n, oui, non, o, true, false, vrai, faux, 1, 0, x (means yes) | `true` or `false` |
| `list` | a label or value; case, accents and punctuation ignored | the option value |

- Numbers: the accepted currency symbols are `€`, `$` and `£`. Percentages, negative numbers in parentheses and
  currency codes such as `CHF` are rejected.
- `1,234` is ambiguous: it is 1.234 with `locale="fr"` and 1234 with `locale="en"`. `1.234` is read as 1.234 in both.
  Set `decimal` on the field if this does not match the files: with `decimal: ","`, `1.234` is 1234.
- Dates: 03/04/2025 is read as April 3 unless the field has `order: "mdy"`. A time is ignored. Two-digit years from 00
  to 29 give 2000 to 2029, the others 1930 to 1999. Month names are not accepted.
- Formula errors such as `#N/A` or `#REF!` are invalid for every type.
- In a `text` field, an XLSX number is submitted with a decimal point (`"12.5"`), whatever the locale.

`validate` receives the converted value and the whole converted row. It returns `true`, or an error message (`false`
shows "Invalid value"). It must be synchronous and must not throw. It is not called on empty or invalid cells:

```js
{ key: "end", label: "End", type: "date", validate: (value, row) => !row.start || value >= row.start || "Before the start" }
```

## Wrapping Sieve in your application

A wrapper sets the locale and colors once. Other props and events go through. This example assumes vue-i18n, which
provides `$i18n`:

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

In Bailey, this wrapper already exists: `src/components/form/DataImport.vue`.

## Styles and dark theme

| CSS variable | SCSS variable | Light | Dark (`$dark-` variable) |
| --- | --- | --- | --- |
| `--sieve-accent` | `$accent` | `#1d4ed8` | `#93c5fd` |
| `--sieve-accent-text` | `$accent-text` | `#fff` | `#111827` |
| `--sieve-background` | `$background` | `#fff` | `#111827` |
| `--sieve-surface` | `$surface` | `#f3f4f6` | `#1f2937` |
| `--sieve-border` | `$border` | `#8b929e` | `#7b8494` |
| `--sieve-muted` | `$muted` | `#4b5563` | `#b6bdc9` |
| `--sieve-error` | `$error` | `#b91c1c` | `#fca5a5` |
| `--sieve-error-background` | `$error-background` | `#fee2e2` | `#521b1b` |
| `--sieve-radius` | `$radius` | `4px` | same |
| `--sieve-rows-height` (maximum height of the review table) | `$rows-height` | `28em` | same |

To change the SCSS variables, load the stylesheet from a global SCSS file, instead of the JavaScript import:

```scss
@use "@up2dev/sieve/style.scss" with (
  $accent: #0f766e,
  $dark-accent: #5eead4
);
```

The dark theme applies with the `sieve-dark` class on the component or any ancestor, such as `html`. A CSS variable set
on the component itself, as in the wrapper above, applies in both themes. Bailey does not use `sieve-dark`:
`DataImport` maps the variables to the colors of the application theme.

## Texts

Override any text of `src/messages.js`, group by group (`title` is a single text). `{0}` and `{1}` are replaced by
values:

```vue
<Sieve :messages="{ mapping: { target: 'Table' }, review: { rows: '{0} rows' } }" />
```

The `boolean` texts (`Yes`, `No`) are also read back when chosen in the review table: replace them only with words that
the `boolean` type accepts.

## Help for end users

The names between quotes are those of the English texts.

1. **File**: drop a CSV or XLSX file, use "Choose a file", or copy cells in the spreadsheet and press Ctrl+V.
2. **Columns**: if asked, choose the table ("Import into") and the sheet ("Sheet"). Check "Header row", or choose "None"
   if the file has no headers. For each column, choose its "Field", or "Ignore". Fields marked `*` are required. Then
   use "Review data". "Change file" goes back to the first step.
3. **Review**: cells in red have an error; select a cell to read it below the table. Type or choose the right value.
   Enter and the up and down arrows move between rows in typed cells. "Show only rows with errors" filters the table,
   and the × button removes a row. "Change columns" goes back and keeps the fixes; changing the file or sheet loses
   them. Then use "Import": the button shows how many rows are sent and how many are ignored.
4. **Import**: keep the page open until "Import complete" or "Import interrupted" is displayed. "Cancel import" stops
   the sending; rows already imported stay imported. If "Import paused" appears, use "Retry this batch" or
   "Stop import". The report lists the rejected rows and the rows ignored because of errors, with their number in the
   file (200 at most per list). Rows not sent or not confirmed are only counted. "New import" starts again.
