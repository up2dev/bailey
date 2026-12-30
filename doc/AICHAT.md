# AI chat

English | [Français](AICHAT.fr.md)

A discussion panel with an AI agent, opened from the header. It is disabled by default.

## Contents

1. [Why this split](#1-why-this-split)
2. [Enabling the chat](#2-enabling-the-chat)
3. [Configuring Lumi](#3-configuring-lumi)
4. [What the user sees](#4-what-the-user-sees)
5. [Session and conversation](#5-session-and-conversation)
6. [Usage gauge](#6-usage-gauge)
7. [Changing the interface](#7-changing-the-interface)
8. [Using another agent than Lumi](#8-using-another-agent-than-lumi)
9. [Troubleshooting](#9-troubleshooting)

## 1. Why this split

| Element | Purpose |
|---|---|
| [Lumi](https://github.com/gerard-loic/lumi) | Server of the agent: calls the model, the tools and the document base |
| `packages/parley` | Logic of the chat: connection to the agent and state of the conversation, without interface |
| `components/ai/AIChat.vue` | Panel: input, attachments, gauge, connection errors |
| `components/ai/AIChatMessage.vue` | A question or an answer |

- **The browser never talks directly to the model.** The key of the provider would be readable by everyone: it stays on the
  server of the agent.
- **The logic is separate from the interface.** The chat keeps the components of the starter, and the logic is tested
  without a browser.
- **The link with Lumi is a single connector.** Changing the agent affects neither the interface nor the state.

`package.json` declares Parley with `file:packages/parley`, like Hoist and Sieve. Once the package is published:
`npm install @up2dev/parley@latest`, then delete `packages/parley`.

## 2. Enabling the chat

```bash
VITE_AGENT_ENABLED=true
VITE_AGENT_URL='https://agent.example.com/'
VITE_AGENT_SERVICE='stronghold'
VITE_AGENT_PROFILE='default'
```

| Variable | Content |
|---|---|
| `VITE_AGENT_ENABLED` | `true` displays the button of the header for any logged-in user |
| `VITE_AGENT_URL` | Address of the agent. The WebSocket is deduced from it (`https` gives `wss`) |
| `VITE_AGENT_SERVICE` | Name of the authentication service in the configuration of Lumi |
| `VITE_AGENT_PROFILE` | Profile of Lumi: model, tools, documents, attachments |

## 3. Configuring Lumi

Lumi 1.6 or later. In its `config/config.json`, the main service checks the token of the user with the API:

```json
{
  "app": { "url": "https://agent.example.com", "allowed_cors_ips": ["https://app.example.com"] },
  "authentication": { "service": "stronghold", "session_duration": 28800 },
  "services": {
    "stronghold": { "handler": "LumePackAPI", "url": "https://api.example.com" }
  },
  "usage": { "max_tokens_month": 5000000, "max_requests_month": -1 }
}
```

Only the keys useful to the chat are shown, the rest is described in the README of Lumi.

- The name `stronghold` must be the same in `authentication.service`, `services` and `VITE_AGENT_SERVICE`. It designates
  the API that checks the token, not the front.
- The `LumePackAPI` handler calls `GET {url}/api/auth` with the token of the user and accepts the session if the response is
  a success. If the API does not have this route, write a service in `config/services` of Lumi.
- `app.url` is the public address of Lumi: without it, the sources of the answers are not clickable.
- With Lumi 1.5, the expected authorization is `{ token }`, without a service name: adapt `authorization` in `AIChat.vue`.
- The tools of the agent use this same token: the API applies the access rights of the user.

## 4. What the user sees

| Lumi event | Display |
|---|---|
| `token` | Answer as it is written, in Markdown cleaned by Etch |
| `thinking`, `tool_call` | "Thinking", then a tag per tool: running, done or failed |
| `confirmation` | Question and buttons: the agent waits for the answer |
| `file` | Download button |
| `url` | Button to the page, if the address is in `http(s)` |
| `rag` | Sources of the answer, with the pages |
| `followup` | Questions suggested under the answer |
| `error` | Alert and message of the agent |

Enter sends the message, Shift+Enter adds a line.

An attachment is sent when added and applies to the whole conversation: Lumi does not allow removing it. The formats, the
size and the number come from the profile (`attachments`). The paperclip is hidden if the profile refuses them.

## 5. Session and conversation

1. When the panel is first opened, the token of the application is refreshed then sent to Lumi, which opens a session.
2. Without activity, Lumi closes the connection (5 minutes by default). The next message restores it, and the agent
   remembers the last messages (`memory_messages` of the profile).
3. When the page is reloaded, the conversation is displayed again and the session resumed.
4. When the session has expired (`session_duration`), the conversation stays readable and a new one is offered.

The conversation is kept in the `sessionStorage`, so per tab and until it is closed: on a shared computer, nothing remains
on the machine. The `auth` store clears it at login and logout. There is no history of the previous conversations.

## 6. Usage gauge

The share of the monthly quota already used, read at connection then after each answer. If `max_tokens_month` and
`max_requests_month` are set, the gauge follows the most advanced of the two. Without a quota, it is hidden.

The quota is that of the Lumi server, all users and profiles together. For a gauge per company, plan one Lumi per company.

## 7. Changing the interface

All the state comes from `useParley` and is used like any `ref`:

```js
const { messages, status, usage, isBusy } = chat

await chat.send("Hello") // false if the message was not sent
await chat.reset() // new conversation
```

The complete list is in the [README of Parley](../packages/parley/README.md). The texts are under the `aiChat` key of
`i18n/locales/components`.

The content of an answer is not safe, it may repeat a document. Keep `renderMarkdown` (Etch) for the text and `safeUrl`
(Parley) for the links.

## 8. Using another agent than Lumi

A connector is enough: an object that sends the messages and passes on the answers. Example with a route of the API that
calls a model and returns its answer as text, as it is written:

```js
// helpers/agent.helper.js
export function createApiAgent({ url, getToken }) {
  let onEvent = null
  let controller = null

  return {
    session: null,

    async open(handlers) {
      onEvent = handlers.onEvent
      this.session ??= crypto.randomUUID() // Identifier of the conversation, for the API
      return { attachments: null }
    },

    async send(message) {
      controller = new AbortController()
      try {
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
          body: JSON.stringify({ conversation: this.session, message }),
          signal: controller.signal,
        })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)

        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
        for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
          onEvent({ type: "token", content: chunk.value })
        }
        onEvent({ type: "end" })
      } catch (error) {
        onEvent({ type: "error", error_code: "UNEXPECTED", message: error.message })
      }
    },

    getUsage: async () => null,

    async reset() {
      this.close()
      this.session = null
    },

    close() {
      controller?.abort()
    },
  }
}
```

In `AIChat.vue`, replace `createLumi({ ... })` with `createApiAgent({ ... })`. `confirm`, `upload` and `download` are only
needed if the agent asks for confirmations, accepts attachments or produces files.

## 9. Troubleshooting

| Symptom | Likely cause |
|---|---|
| No button in the header | `VITE_AGENT_ENABLED` is not `true`, or the build must be redone |
| "The assistant is unavailable", `Failed to fetch` | Lumi stopped, wrong `VITE_AGENT_URL`, or origin missing from `allowed_cors_ips` |
| "The assistant is unavailable" after a `403` | `VITE_AGENT_SERVICE` different from `authentication.service`, token refused by the API, or Lumi before 1.6 |
| `WebSocket connection refused` | Proxy that blocks WebSockets, or same conversation open in a duplicated tab |
| "The session has expired" too early | `session_duration` too short, or Lumi restarted |
| No gauge | No monthly quota in `usage` |
