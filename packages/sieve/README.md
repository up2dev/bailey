<img src="assets/logo.svg" alt="Sieve" width="64">

# Sieve

English | [Français](README.fr.md)

Data import wizard for Vue 3: the "Import your customers from Excel" screen. CSV, XLSX or pasted cells, column
matching, validation, inline fixes, then batch submit through your own function.

This README summarizes the API. The [user guide](GUIDE.md) covers each use case with code examples.

## Features

- CSV: separator (`;`, tab, `,` or `|`) and encoding (UTF-8, UTF-16 with BOM, otherwise Windows-1252) detected, quotes
  and line breaks in cells.
- XLSX: choice among the visible sheets; dates, times, numbers, booleans and leading zeros (`00000` format) are read.
- Cells pasted from a spreadsheet with Ctrl+V.
- Header row detected among the first 20 rows, and changeable.
- One or several destination tables; their fields can be requested from your API once the table is chosen.
- Columns matched to fields automatically (label, key or synonyms; case, accents and punctuation ignored).
- Types: text, number, date, email, boolean, list; custom validation with a function.
- Review table: errors per cell, inline fixes, error filter, row removal. Only the rows around the visible area are
  rendered.
- Batch submit through your function, with progress, cancellation, retry and final report.
- Files are read in the browser: Sieve sends nothing anywhere, only your `submit` function does.
- Keyboard navigation, screen reader labels, French and English texts, dark theme.
- No runtime dependency other than Vue.

## Installation

The package is not on npm yet. It is already installed in Bailey. For another project, copy the `packages/sieve`
folder into it, then run:

```bash
npm install ./packages/sieve
```

The package ships as source (`.vue` components, `.scss` styles): the project must compile them, for example with Vite,
`@vitejs/plugin-vue` and `sass`. Vue 3.5 or later is required.

Browsers: Chrome and Edge 103, Firefox 114, Safari 16.4 or later (`DecompressionStream`, module workers).

## Usage

```vue
<script setup>
import { Sieve } from "@up2dev/sieve"
import "@up2dev/sieve/style.scss"

const fields = [
  { key: "name", label: "Name", required: true, synonyms: ["company"] },
  { key: "email", label: "Email", type: "email" },
  { key: "since", label: "Customer since", type: "date" },
]

// Sends a batch and returns the rejected rows
async function submit(rows, { signal }) {
  const response = await fetch("/api/customers/import", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(rows),
    signal,
  })
  if (!response.ok) throw new Error(response.statusText)
  return (await response.json()).rejected // [{ index: 3, message: "Already exists" }]
}
</script>

<template>
  <Sieve :fields="fields" :submit="submit" locale="en" @done="(report) => console.log(report)" />
</template>
```

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `fields` | `Array` or `Function` | required | Expected fields, or `(target, { signal }) => fields`, which may return a promise |
| `submit` | `Function` | required | `(rows, { signal, target }) => Promise<[{ index, message }]>`: sends a batch, returns its rejected rows (or nothing) |
| `targets` | `Array` | `null` | Destination tables `[{ key, label }]`; `null` for a single destination, `[]` while they are unknown |
| `v-model:target` | `String`, `Number` | `undefined` | Key of the chosen table (optional) |
| `batch-size` | `Number` | `500` | Rows per call to `submit`, greater than 0 |
| `locale` | `String` | `"fr"` | Exactly `"fr"` or `"en"`: texts, and decimal separator of numbers |
| `messages` | `Object` | `{}` | Text overrides, e.g. `{ source: { browse: "Pick a file" } }` (see `src/messages.js`) |

### Fields

| Key | Description |
| --- | --- |
| `key` | Key in the submitted rows |
| `label` | Displayed name, also used to match columns |
| `required` | The column must be matched and the cell filled |
| `type` | `text` (default), `number`, `date`, `email`, `boolean`, `list` |
| `options` | Values of a `list`: `["A", "B"]` or `[{ value, label }]` |
| `synonyms` | Other column names to recognize |
| `decimal` | Decimal separator of a `number`, `","` or `"."` (default: `","` with `locale="fr"`, `"."` otherwise) |
| `order` | `"dmy"` (default) or `"mdy"`, for dates such as 03/04/2025 |
| `validate` | `(value, row) => true` or an error message; synchronous |

### Events

| Event | Payload |
| --- | --- |
| `update:target` | Key of the table chosen by the user (`v-model:target`) |
| `done` | `{ target, imported, rejected, ignored, unsent }`, when the import ends, is cancelled or is stopped |

`imported` and `unsent` are counts. `rejected` is `[{ number, message, values }]`, `ignored` (rows left with errors) is
`[{ number, message }]`. `number` is the row number in the spreadsheet. `target` is `undefined` if none was given.

The package exports `Sieve`, `messages` (all the texts) and the stylesheet `@up2dev/sieve/style.scss`.

## Limits

- `.xls`, `.xlsb`, `.ods` and password-protected files are not supported.
- XLSX number formats are not applied, except dates, times, durations and leading zeros: `12%` is read as `0.12`,
  and currency symbols are not kept. A phone number stored as a number has already lost its first zero.
- For formulas, the value saved in the file by the spreadsheet is read. Without a saved value, the cell is empty.
- The whole file is loaded in memory; Sieve sets no limit on its size or number of rows.
- In lists and column names, punctuation is ignored: two options such as `A+` and `A-` cannot be told apart.

## License

[MIT](LICENSE)
