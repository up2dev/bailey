<img src="assets/logo.svg" alt="Parley" width="64">

# Parley

English | [Français](README.fr.md)

AI chat logic for Vue 3, without interface: streamed answers, tool activity, confirmations, sources, follow-up questions
and attachments. The application draws the chat with its own components. No runtime dependency. Peer dependency:
Vue 3.5 or later.

Works with [Lumi](https://github.com/gerard-loic/lumi) agents, or any agent through a small connector.

## Installation

The package is not on npm yet. It is already installed in Bailey.

For another project, copy the `packages/parley` folder to the same place, then run from the root of the project:

```bash
npm install ./packages/parley
```

If `npm install` has also been run inside the package folder, add `resolve: { dedupe: ["vue"] }` to the Vite
configuration, so that a single instance of Vue is used.

## Usage

```vue
<script setup>
import { onBeforeUnmount, ref } from "vue"
import { createLumi, useParley } from "@up2dev/parley"

const userToken = "..." // token of the signed-in user, given by the application

const chat = useParley(
  createLumi({
    url: "https://agent.example.com",
    authorization: () => ({ my_service: { token: userToken } }), // one entry per service of the agent
    profile: "default",
    language: () => "en",
  }),
)
const { messages, status, isBusy } = chat
const draft = ref("")

const submit = async () => {
  const text = draft.value
  if ((await chat.send(text)) && draft.value === text) draft.value = ""
}
const restart = () => chat.reset().catch(() => {}) // the error is shown by status

onBeforeUnmount(chat.close)
</script>

<template>
  <div v-for="message in messages" :key="message.id">
    <p>{{ message.text }}</p>
    <template v-if="message.confirmation">
      <p>{{ message.confirmation.question }}</p>
      <button v-for="(option, index) in message.confirmation.options" :key="index" @click="chat.confirm(index)">
        {{ option }}
      </button>
    </template>
    <p v-if="message.error">{{ message.error.code }} {{ message.error.text }}</p>
  </div>
  <button v-if="status === 'expired'" @click="restart">New conversation</button>
  <form @submit.prevent="submit">
    <input v-model="draft" />
    <button :disabled="isBusy">Send</button>
  </form>
</template>
```

Answers are Markdown written by a model, possibly from documents: sanitize the HTML before any `v-html`.

## Lumi options

`createLumi(options)` returns the connector of a Lumi agent.

| Option | Default | Content |
| --- | --- | --- |
| `url` | required | Absolute HTTP address of the agent, with or without a final `/` |
| `authorization` | required | Function, synchronous or not, returning `{ service: { token } }`. Called only to open a session |
| `profile` | `"default"` | Profile of the agent. An unknown profile is replaced by `default` |
| `language` | none | Function returning a language code. Without it, the default language of the agent |

The language is set when the session opens. A change applies after `reset()`. The agent refuses a language that its
profile does not allow: `open()` then rejects.

## State

`useParley(connector, { storageKey })` returns these refs and the methods below. `storageKey` is optional.

| Ref | Content |
| --- | --- |
| `status` | `idle`, `connecting`, `connected`, `closed` (resumes on the next message), `expired` (a `reset()` is needed), `error` |
| `statusText` | Message of the last connection or expired session error. Not cleared by a later success |
| `messages` | See below |
| `suggestions` | Follow-up questions, emptied when a message is sent |
| `attachments` | `{ extensions, maxSize, maxFiles }` (`maxSize` in MB). `null` before the connection, or if the agent refuses files |
| `files` | List of attached files, filled by the application (`v-model` of the upload field), emptied by `reset()` |
| `usage` | Share of the quota used, from 0 to 1, read at connection and after each answer. `null` without quota |
| `isBusy` | An answer or an upload is in progress |

With Lumi, the quota is the monthly quota of the server.

### Messages

A user message is `{ id, isUser: true, text }`. An answer has an `id` and these fields:

| Field | Content |
| --- | --- |
| `text` | Markdown received so far |
| `isStreaming` | `true` until the answer ends |
| `steps` | `{ id, isTool, label, state, detail }`. `state`: `PENDING`, `OK` or `ERROR` |
| `files` | `{ name, url }`, to get with `download(file)` |
| `links` | `{ name, url }` |
| `sources` | `{ name, pages, url }`. `pages` may be empty and `url` `null` |
| `confirmation` | `{ question, options }` while the agent waits for `confirm(index)`, otherwise `null` |
| `isRefused` | The action was not confirmed |
| `error` | `null` or `{ code, text }`. `code` comes from the agent, or is `INTERRUPTED` (empty `text`) |

A step is a tool call (`isTool: true`, `label` is the name of the tool) or a thinking phase of the model
(`isTool: false`, no `label`). `detail` is the message of the event, filled on error. `INTERRUPTED` means that the
connection was lost or closed, or the page reloaded, before the end of the answer.

## Methods

| Method | Result and behaviour |
| --- | --- |
| `open()` | Connects. Resolves without value, rejects on failure. `send()` calls it when needed |
| `send(text)` | Removes surrounding spaces. Resolves with `true` once the message is handed to the connector, with `false` if the text is empty, an answer or an upload is in progress, or the connection fails |
| `confirm(index)` | Answers with the index of an option. Call it only while a `confirmation` is displayed |
| `upload(file, { signal })` | Attaches a file to the whole conversation. Call `open()` first. Resolves with `{ name, size, type }`, rejects on failure |
| `download(file)` | Resolves with the `Blob` of an item of `message.files`. With Lumi, rejects an address outside of the agent |
| `reset()` | Empties the conversation, ends the session and connects again. Rejects if the connection fails |
| `close()` | Closes the connection and interrupts the current answer. For example in `onBeforeUnmount` |

`safeUrl(url)`, exported by the package, returns the URL if it starts with `http://` or `https://`, `undefined`
otherwise, including for a relative address. Use it on `links` and `sources`.

## Resume after a page reload

With `useParley(connector, { storageKey: "chat" })`, the conversation is kept in `sessionStorage`: session (with Lumi,
its token), messages, suggestions and files. Remove this key when the user logs out.

- It is saved when a message is sent, when an answer ends with `end` or `error`, when `files` is replaced and on
  `reset()`.
- The text is not saved as it arrives: after a reload during an answer, the answer is `INTERRUPTED` and its partial
  text is not restored.
- After a reload, `status` is `idle`, and `attachments` and `usage` are `null` until `open()` or the next message.

## Another agent

A connector is an object with these members. `useParley` calls them.

| Member | Role |
| --- | --- |
| `session` | Property: session to resume, serializable, `null` without session. Written when a conversation is restored |
| `open({ onEvent, onClose })` | Connects and resolves with `{ attachments }` (`null` or `{ extensions, maxSize, maxFiles }`). Called again after a disconnection. Call `onClose()` when the connection is lost |
| `send(text)`, `confirm(index)` | Send to the agent. The result is ignored: report a failure with an `error` event, without throwing |
| `getUsage()` | Resolves with the share of the quota used (0 to 1), or `null`. On rejection, the last value is kept |
| `upload(file, { signal })` | Sends a file to the session |
| `download(file)` | Resolves with a `Blob`. Called without its object: do not use `this` |
| `reset()` | Ends the session, closes the connection and sets `session` to `null` |
| `close()` | Closes the connection, keeps the session |

`confirm`, `upload` and `download` are needed only if the agent asks for confirmations, accepts files or produces them.
When the session is over, `open()` or `upload()` rejects with an error whose `expired` property is `true`.

### Events

`onEvent` receives one object per event, with a `type` property. The names and fields are those of Lumi. Events received
while no answer is in progress are ignored, so `followup` must come before `end`.

| `type` | Fields read by Parley | Effect |
| --- | --- | --- |
| `token` | `content` | Appended to `text` |
| `thinking` | `call_uid`, `status`, `message` | Adds or updates a step (`isTool: false`) |
| `tool_call` | `call_uid`, `tool_name`, `status`, `message` | Adds or updates a step (`isTool: true`) |
| `confirmation` | `question`, `options` (list of texts) | Fills `confirmation` |
| `confirmation_refused` | none | Sets `isRefused` |
| `file` | `name`, `url` | Added to `files` of the answer |
| `url` | `name`, `url` | Added to `links` |
| `rag` | `source`, `locations` (pages, optional), `url` | Added to `sources` |
| `followup` | `questions` (list of texts) | Replaces `suggestions` |
| `error` | `error_code`, `message` | Fills `error` and ends the answer |
| `end` | none | Ends the answer |

A step is identified by `call_uid`: the first event creates it, the next ones change only `state` (from `status`) and
`detail` (from `message`). Lumi also sends `tool_uid` and `long_call` (`tool_call`), `call_type` and `error_code`
(`thinking`) and `details` (`error`), which Parley ignores.

## Limits

- One conversation at a time, without history of the previous ones.
- An attached file cannot be removed from the session: removing it from `files` does not remove it from the agent.
  `reset()` starts again without it.
- `upload()` gives no progress.
- `close()` called during a connection does not stop it.
- Lumi refuses an action whose confirmation is not answered within 120 seconds.

## Tests

In the package folder:

```bash
npm install
npm test
```

In Bailey, `make test` at the root also runs them.

## License

[MIT](LICENSE)
