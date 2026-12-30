# Hoist

File upload component for Vue 3: button, drag and drop and paste, validation, image resizing, compression and cropping in the browser, upload delegated to the application. No runtime dependency.

## Installation

```bash
npm install @up2dev/hoist
```

The package ships as source (`.vue` components, `.scss` styles): the project must compile them, for example with Vite, `@vitejs/plugin-vue` and `sass`. Vue 3.5 or later is required.

## Usage

```vue
<script setup>
import { ref } from "vue"
import axios from "axios"
import { Hoist } from "@up2dev/hoist"
import "@up2dev/hoist/style.scss"

const files = ref([])

// The component calls this function for each file; its result is stored in the v-model
const upload = (file, { signal, onProgress }) => {
  const data = new FormData()
  data.append("file", file)
  return axios
    .post("/api/files", data, { signal, onUploadProgress: (event) => onProgress(event.loaded / event.total) })
    .then((response) => response.data)
}
</script>

<template>
  <Hoist v-model="files" multiple accept="image/*,.pdf" :max-size="5_000_000" :upload="upload" />
</template>
```

`fetch` does not report upload progress: use `XMLHttpRequest` or a client built on it, such as axios, to feed `onProgress`.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model` | `Array` or any | | Array with `multiple`, single value otherwise. Each entry is the value returned by `upload`, a `File` not yet uploaded, or an existing file: a URL or `{ url, name, type, size }`. |
| `accept` | `String` | `""` | Accepted types, as the `accept` attribute: `"image/*,.pdf"`. |
| `max-size` | `Number` | `0` | Maximum size per file, in bytes. `0`: no limit. |
| `max-files` | `Number` | `0` | Maximum number of files with `multiple`. `0`: no limit. |
| `multiple` | `Boolean` | `false` | Several files. Without it, a new file replaces the current one. |
| `mode` | `String` | `"immediate"` | `immediate`: upload as soon as a file is added. `deferred`: files stay in the v-model until the exposed `upload()` method is called. |
| `upload` | `Function` | `null` | `(file, { signal, onProgress }) => Promise<value>`. `onProgress` takes a number from 0 to 1, `signal` aborts the request on cancel. Without it, files stay in the v-model as `File` objects. |
| `image` | `Object` | `null` | `{ maxWidth, maxHeight, quality, format }` applied to JPEG, PNG and WebP images before upload. `format`: `"webp"`, `"jpeg"` or `"original"`; WebP falls back to JPEG where the browser cannot encode it (Safari). |
| `crop` | `Boolean` or `Object` | `false` | Crop dialog when an image is added: `true` for a free crop, `{ aspectRatio: 1 }` for a fixed ratio. In `deferred` mode, a crop button stays available until upload. |
| `download` | `Function` | `null` | `(value) => void`, called when the name of an uploaded file is clicked, for files that need authentication. Without it, a file with a `url` opens in a new tab. |
| `sortable` | `Boolean` | `false` | Reorder files with buttons or drag and drop (with `multiple`). |
| `readonly` | `Boolean` | `false` | List only, without drop zone or actions. |
| `disabled` | `Boolean` | `false` | Drop zone and actions disabled. |
| `locale` | `String` | `"fr"` | `"fr"` or `"en"`. |
| `messages` | `Object` | `{}` | Overrides of the texts, see `src/messages.js`. |

## Events and exposed methods

- `@error="({ code, file, message, error }) => ..."`: `code` is `type`, `size`, `count`, `image` (unreadable image) or `upload`.
- `open()`: opens the file picker.
- `add(files)`: adds files from code.
- `upload()`: uploads the files not yet sent and resolves with the v-model value; rejects if a file could not be uploaded (errors are shown on the files).
- `clear()`: removes every file.

```vue
<Hoist ref="attachments" v-model="files" mode="deferred" multiple :upload="upload" />

const submit = async () => {
  const uploaded = await attachments.value.upload()
  await save({ attachments: uploaded })
}
```

## Styles

Minimal styles, overridable through SCSS variables (`@use "@up2dev/hoist/style.scss" with ($accent: #0d9488)`), CSS variables (`--hoist-accent`, `--hoist-error`, `--hoist-border`, `--hoist-radius`, `--hoist-gap`, `--hoist-preview-size`) or classes (`.hoist`, `.hoist__dropzone`, `.hoist-item`, `.hoist-crop`). Dark theme: `hoist-dark` class on the component or an ancestor.

## License

MIT
