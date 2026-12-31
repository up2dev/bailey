<img src="assets/logo.svg" alt="Hoist" width="64">

# Hoist

English | [Français](README.fr.md)

File upload component for Vue 3: file picker, drag and drop, paste, validation, image resizing, compression and
cropping in the browser. The upload itself is delegated to the application. No runtime dependency.

## Installation

The package is not on npm yet. It is already installed in Bailey. For another project, copy the `packages/hoist` folder
into it, then:

```bash
npm install ./packages/hoist
```

The package ships as source (`.vue` components, `.scss` styles): the project must compile them, for example with Vite,
`@vitejs/plugin-vue` and `sass`. Vue 3.5 or later is required.

The styles use `color-mix()`: Chrome 111, Edge 111, Firefox 113, Safari 16.2 or later.

## Usage

The example uses axios, which is not installed with Hoist.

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

`fetch` does not report upload progress: use `XMLHttpRequest` or a client built on it, such as axios, to feed
`onProgress`.

### Adding files

Files are added with the file picker, by drag and drop, by paste or with the `add()` method. Paste only works while the
focus is inside the component, for example on the "browse" button.

### Deferred upload

With `mode="deferred"`, files are sent when the application calls `upload()`, for example when a form is submitted.

```vue
<script setup>
import { ref } from "vue"
import { Hoist } from "@up2dev/hoist"
import "@up2dev/hoist/style.scss"
// Application functions: upload(file, { signal, onProgress }) and save(data)
import { save, upload } from "./api.js"

const files = ref([])
const attachments = ref(null)

async function submit() {
  try {
    const uploaded = await attachments.value.upload()
    await save({ attachments: uploaded })
  } catch {
    // An upload or the save failed. Upload errors are shown on the files
  }
}
</script>

<template>
  <Hoist ref="attachments" v-model="files" mode="deferred" multiple :upload="upload" />
  <button type="button" @click="submit">Send</button>
</template>
```

## Value of the v-model

With `multiple`, the v-model is an array. Otherwise it is a single value, `null` once the file is removed. Each entry is
one of the following:

- the value returned by `upload`, which must not be `undefined`;
- a `File` not yet uploaded, in `deferred` mode or without `upload`;
- an existing file provided by the application: a URL, or an object `{ url, name, type, size }`.

In `immediate` mode with `upload`, a file enters the v-model only once it is uploaded.

When the application provides a value, the list shows its `name` or, failing that, the last segment of its URL. This
also applies to a value returned by `upload` when the list is built again, for example after a page reload. A preview is
shown if `type` starts with `image/` or, without `type`, if the URL ends with an image extension.

To change the value from code, assign a new one: changes made inside the array are not detected. Files that are not in
the v-model (being prepared or cropped, uploading or failed in `immediate` mode) stay in the list: use `clear()` to
remove them. To add local files, use `add()`: a `File` written directly into the v-model is neither validated nor
processed, and is not uploaded in `immediate` mode.

Removing a file takes it out of the list and the v-model. Nothing is deleted on the server.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `v-model` | `Array` or any | `undefined` | See [Value of the v-model](#value-of-the-v-model). |
| `accept` | `String` | `""` | Accepted types, as the `accept` attribute: extensions, MIME types or `image/*`, separated by commas. Also checked on drop, paste and `add()`. |
| `max-size` | `Number` | `0` | Maximum size per file, in bytes, checked on the original file, before any image processing. `0`: no limit. |
| `max-files` | `Number` | `0` | Maximum number of files in the list, with `multiple`. `0`: no limit. |
| `multiple` | `Boolean` | `false` | Several files. Without it, a new valid file replaces the current one. |
| `mode` | `String` | `"immediate"` | `immediate`: upload as soon as a file is added. `deferred`: upload when `upload()` is called. |
| `upload` | `Function` | `null` | `(file, { signal, onProgress }) => Promise<value>`. `onProgress` takes a number from 0 to 1. `signal` is aborted when the upload is canceled or the file is removed or replaced. Without this prop, files stay in the v-model as `File` objects. |
| `image` | `Object` | `null` | Processing of images before upload, see [Images](#images). |
| `crop` | `Boolean` or `Object` | `false` | Crop dialog when an image is added: `true` for a free crop, `{ aspectRatio: 16 / 9 }` for a fixed width/height ratio. |
| `download` | `Function` | `null` | `(value) => void`, called when the name of an uploaded or existing file is clicked, for files that need authentication. Without it, a file with a URL opens in a new tab. |
| `sortable` | `Boolean` | `false` | With `multiple`, reorder files with buttons or by drag and drop. The v-model follows the order. |
| `readonly` | `Boolean` | `false` | List only, without drop zone or actions. File names remain clickable. |
| `disabled` | `Boolean` | `false` | Drop zone and actions disabled. File names remain clickable. |
| `locale` | `String` | `"fr"` | `"fr"` or `"en"`. Any other value gives the French texts. |
| `messages` | `Object` | `{}` | Replaces texts by key, for example `{ browse: "select" }`. Keys and `{0}`, `{1}` placeholders: see `src/messages.js`. |

## Images

`image` and `crop` only apply to JPEG, PNG and WebP files. Other files, including GIF and SVG, are sent unchanged.

`image` accepts `{ maxWidth, maxHeight, quality, format }`:

| Key | Default | Description |
| --- | --- | --- |
| `maxWidth`, `maxHeight` | no limit | The image is reduced to fit, keeping its proportions. It is never enlarged. |
| `quality` | `0.8` | From 0 to 1, for JPEG and WebP. |
| `format` | `"original"` | `"webp"`, `"jpeg"` or `"original"`. |

- Where the browser cannot encode WebP (Safari for example), JPEG is used instead, including for a WebP source with
  `"original"`. A transparent background becomes white in JPEG.
- If the image is neither resized nor cropped and the result is not smaller, the original file is kept, with its format
  and metadata.

With `crop`, canceling the dialog removes the file that was just added. In `deferred` mode, or without `upload`, a crop
button stays available until the upload, and canceling then keeps the file.

## Events and exposed methods

`@error="({ code, file, message, error }) => ..."`:

| `code` | Cause |
| --- | --- |
| `type` | Type not accepted. |
| `size` | File larger than `max-size`. |
| `count` | Too many files; without `multiple`, several files added at once. |
| `image` | Unreadable image or failed processing. |
| `upload` | The `upload` function rejected. |

`error` holds the original error, for `image` and `upload` only.

Methods and properties available through a template ref:

- `open()`: opens the file picker. No effect if `disabled` or `readonly`.
- `add(files)`: adds a `FileList` or an array of `File`, with the same checks. No effect if `disabled` or `readonly`.
- `upload()`: sends the files not yet sent, including failed and canceled ones, and resolves with the v-model value.
  It rejects if a file is not uploaded, including an image still being prepared or cropped.
- `clear()`: removes every file and aborts the uploads in progress.
- `items`: the files in the list, with `name`, `size`, `type`, `progress` and `status` (`cropping`, `processing`,
  `pending`, `uploading`, `done`, `error` or `canceled`).

## Other exports

- `processImage(file, options)`: applies the image processing and returns a promise of a `File`. `options` takes the
  keys of `image`, plus `crop: { x, y, width, height }` in pixels of the original image.
- `canEncode(type)`: `true` if the browser can encode this MIME type from a canvas.
- `formatSize(bytes, locale = "fr")`: readable size in decimal units (1 kB = 1000 bytes).
- `messages`: the default texts, by language.

## Accessibility

- The "browse" button and the file actions can be used with the keyboard. Action buttons are labeled with the file name.
- Added, removed, moved, uploaded, failed and rejected files are announced to screen readers.
- The crop dialog is a modal `<dialog>`: Escape cancels, the arrows move the area, Shift and the arrows resize it from
  the bottom right corner.

## Styles

Minimal styles, which can be overridden in three ways.

SCSS variables, set instead of the JavaScript import of `style.scss`:

```scss
@use "@up2dev/hoist/style.scss" with (
  $accent: #0d9488
);
```

| Variable | Default |
| --- | --- |
| `$radius` | `4px` |
| `$gap` | `8px` |
| `$preview-size` | `48px` |
| `$accent` | `#2563eb` |
| `$error` | `#dc2626` |
| `$dark-accent` | `#60a5fa` |
| `$dark-error` | `#f87171` |

CSS variables, defined on `.hoist` and therefore to be overridden on the component, not on `:root` or a parent:
`--hoist-accent`, `--hoist-error`, `--hoist-border`, `--hoist-muted`, `--hoist-radius`, `--hoist-gap`,
`--hoist-preview-size`.

```css
.hoist {
  --hoist-accent: #0d9488;
}
```

Classes: `.hoist`, `.hoist__dropzone`, `.hoist-item`, `.hoist-crop`; states `.hoist--dragover`, `.hoist--disabled`,
`.hoist--readonly`, `.hoist-item--dragging` and `.hoist-item--<status>`.

Dark theme: add the `hoist-dark` class to the component or an ancestor. It changes the accent and error colors and the
`color-scheme`. Its selectors use two classes: to override these two colors in dark theme, use a selector at least as
specific.

## Limits

- Checks run in the browser only: the server must validate every file again.
- Splitting into chunks and resuming an upload are left to the `upload` function.
- With `crop` and without `multiple`, the current file is removed as soon as a new image is added, even if its crop is
  then canceled.

## License

[MIT](LICENSE)
