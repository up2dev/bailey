# Parley

AI chat logic for Vue 3, without interface: streamed answers, tool activity, confirmations, sources, follow-up questions and attachments. The application draws the chat with its own components. No runtime dependency.

Works with [Lumi](https://github.com/gerard-loic/lumi) agents, or any agent through a small connector.

## Usage

```vue
<script setup>
import { ref } from "vue"
import { createLumi, useParley } from "@up2dev/parley"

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
  if (await chat.send(draft.value)) draft.value = ""
}
</script>

<template>
  <p v-for="message in messages" :key="message.id">{{ message.text }}</p>
  <form @submit.prevent="submit">
    <input v-model="draft" />
    <button :disabled="isBusy">Send</button>
  </form>
</template>
```

With `useParley(connector, { storageKey: "chat" })`, the conversation survives a page reload. It is kept in `sessionStorage`: remove this key when the user logs out.

Answers are Markdown written by a model, possibly from documents: sanitize the HTML before any `v-html`.

## State

| Ref | Content |
| --- | --- |
| `status` | `idle`, `connecting`, `connected`, `closed` (resumes on the next message), `expired` (a `reset()` is needed), `error` |
| `statusText` | Message of the last connection error |
| `messages` | See below |
| `suggestions` | Follow-up questions |
| `attachments` | `{ extensions, maxSize, maxFiles }` (`maxSize` in MB), `null` if the agent refuses files |
| `files` | Files attached to the conversation, to bind to the upload field |
| `usage` | Share of the quota used, from 0 to 1, updated after each answer. `null` without quota |
| `isBusy` | An answer or an upload is in progress |

A user message is `{ id, isUser: true, text }`. An answer is:

| Field | Content |
| --- | --- |
| `text`, `isStreaming` | Markdown received so far |
| `steps` | `{ id, isTool, label, state, detail }`, `state`: `PENDING`, `OK` or `ERROR` |
| `files`, `links` | `{ name, url }` |
| `sources` | `{ name, pages, url }` |
| `confirmation` | `{ question, options }` while the agent waits for `confirm(index)` |
| `isRefused` | The action was not confirmed |
| `error` | `{ code, text }`. `INTERRUPTED`: connection lost before the end |

## Methods

- `open()`: connects, rejects on failure. `send()` calls it when needed.
- `send(text)`: resolves with `false` if the message was not sent.
- `confirm(index)`: answers a confirmation.
- `upload(file, { signal })`: attaches a file to the whole conversation.
- `download(file)`: resolves with the `Blob` of a file of the agent.
- `reset()`: starts a new conversation.
- `close()`: closes the connection, for example in `onBeforeUnmount`.

`safeUrl(url)` returns the URL if it is `http(s)`, `undefined` otherwise. Use it on the links given by the agent.

## Another agent

A connector is an object with these methods:

| Method | Role |
| --- | --- |
| `session` | Property: session to resume, serializable, `null` without session |
| `open({ onEvent, onClose })` | Connects and resolves with `{ attachments }`. Reject with `error.expired = true` if the session is over |
| `send(text)`, `confirm(index)` | Send to the agent |
| `getUsage()` | Resolves with the share of the quota used (0 to 1), or `null` |
| `upload(file, { signal })`, `download(file)` | Files |
| `reset()`, `close()` | End the session, close the connection |

`onEvent` receives the [events of Lumi](https://github.com/gerard-loic/lumi#websocket-protocol): `token`, `thinking`, `tool_call`, `confirmation`, `confirmation_refused`, `file`, `url`, `rag`, `followup`, `error` and `end`.

## Tests

```bash
npm install
npm test
```

## License

MIT
