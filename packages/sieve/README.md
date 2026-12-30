<img src="https://raw.githubusercontent.com/up2dev/sieve/main/demo/logo.svg" alt="Sieve logo" width="64">

# Sieve

Data import wizard for Vue 3: the "Import your customers from Excel" screen. CSV, XLSX or pasted cells, column matching, validation, inline fixes, then batch submit through your own function.

[Try the online demo](https://up2dev.github.io/sieve/)

This README summarizes the API. The [user guide](GUIDE.md) covers each use case with code examples.

## Features

- CSV: separator and encoding detected (UTF-8, UTF-16, Windows-1252), quotes and line breaks in cells.
- XLSX: sheet choice, dates, numbers, booleans and leading zeros (`00000` format) read as displayed.
- Cells pasted from a spreadsheet with Ctrl+V.
- Header row detected, and changeable.
- One or several destination tables; their fields can be requested from your API once the table is chosen.
- Columns matched to fields automatically (name, synonyms, accents ignored).
- Types: text, number, date, email, boolean, list; custom validation with a function.
- Review table: errors per cell, inline fixes, error filter, row removal. Only visible rows are rendered.
- Batch submit through your function, with progress, cancellation, retry and final report.
- Everything runs in the browser: Sieve sends nothing anywhere.
- Keyboard navigation, screen reader labels, French and English texts, dark theme.
- No dependency other than Vue.

## Installation

```bash
npm install @up2dev/sieve
```

The package ships as source (`.vue` components, `.scss` styles): the project must compile them, for example with Vite, `@vitejs/plugin-vue` and `sass`. Vue 3.5 or later is required.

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

// Sends a batch, returns the rejected rows
async function submit(rows, { signal }) {
  const response = await fetch("/api/customers/import", { method: "POST", body: JSON.stringify(rows), signal })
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
| `v-model:target` | `String`, `Number` | | Key of the chosen table (optional) |
| `batch-size` | `Number` | `500` | Rows per call to `submit` |
| `locale` | `String` | `"fr"` | `fr` or `en`; also sets how ambiguous numbers are read |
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
| `decimal` | Decimal separator of a `number`, `","` or `"."` (default: depends on the locale) |
| `order` | `"dmy"` (default) or `"mdy"`, for dates such as 03/04/2025 |
| `validate` | `(value, row) => true` or an error message |

### Event

`@done` receives `{ target, imported, rejected, ignored, unsent }`: `imported` and `unsent` are counts, `rejected` is `[{ number, message, values }]`, `ignored` (rows left with errors) is `[{ number, message }]`. `number` is the row number in the spreadsheet.

## Limits

- `.xls` and password-protected files are not supported.
- XLSX custom formats are not applied to numbers, except dates, times and leading zeros. A phone number stored as a number loses its first zero.
- For formulas, the last value calculated by the spreadsheet is read.

## Development

```bash
npm install
npm test
npm run demo
```

## License

[MIT](LICENSE)
