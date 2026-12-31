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

Lumi 1.6 or later. Each instance has its own configuration: the name of the service, its handler and its addresses are adapted
to the project. The steps below are those of the Stronghold version of Lumi (2.0, based on Lumi 1.6.6), for a Stronghold API
and Bailey running locally. Without access to this version, follow [With the original Lumi](#with-the-original-lumi).

**1. The configuration.** In the folder of Lumi, `make install` creates `config/config.json`, already set for Stronghold and
Bailey running locally, with a random `jwt_secret` and administrator password. The keys to adapt to the project:

```json
{
  "app": {
    "url": "http://localhost:8001",
    "allowed_cors_ips": ["http://localhost:5173"],
    "admin_users": [{ "username": "admin", "password": "<password>" }]
  },
  "authentication": {
    "service": "stronghold",
    "jwt_secret": "<32 characters or more>",
    "session_duration": 28800
  },
  "services": {
    "stronghold": { "handler": "StrongholdAPI", "url": "http://host.docker.internal:8000", "timeout": 10 }
  },
  "usage": { "max_tokens_month": 5000000, "max_requests_month": -1, "max_requests_minute": 10 }
}
```

| Key | Content |
|---|---|
| `app.url` | Public address of Lumi. Without it, the files and the sources of the answers do not open |
| `app.allowed_cors_ips` | Address of Bailey, without a final `/` |
| `app.admin_users` | Accounts that administer Lumi (state, tools, documents, pipelines), unrelated to the users of the application. Password mandatory |
| `authentication.jwt_secret` | Signs the sessions of the chat. Create it with `openssl rand -hex 32`, one value per instance. Changing it closes the open conversations |
| `authentication.session_duration` | Duration of a conversation, in seconds |
| `services.stronghold.url` | Address of the API, without `/api`. `host.docker.internal` is the host machine when Lumi runs in Docker. Without Docker: `http://localhost:8000` |
| `services.stronghold.timeout` | In seconds, mandatory |
| `usage` | Limits of the server. `-1`: unlimited |

**2. The model.** In `profiles.default.llm.LiteLLM`, `model` follows the [LiteLLM](https://docs.litellm.ai/docs/providers)
format, `<provider>/<model>`, with the key of the provider in `api_key`. For a provider known by LiteLLM, leave `api_base`
empty. For an OpenAI-compatible API:

```json
"LiteLLM": { "model": "openai/<model>", "api_base": "https://provider.example.com/v1", "api_key": "<key>" }
```

**3. The instructions.** `profiles.default.llm.system_prompt` sets the tone of the answers: simple sentences, dates written
out, no JSON or technical names. Add the context of the project to it, keeping `%language%`, replaced by the language of the
user.

**4. Starting Lumi.** In its folder, `make up`, then `make logs` until `Application startup complete`. After a later change
of `config/config.json`: `docker restart lumi`.

**5. Bailey.** In `.env`, `VITE_AGENT_ENABLED=true` and `VITE_AGENT_URL='http://localhost:8001/'`, then restart `make dev`.

In production, replace the three addresses with those of the project, over HTTPS.

- The name of the service, here `stronghold`, is free, but must be the same in `authentication.service`, `services` and
  `VITE_AGENT_SERVICE`. It designates the API that checks the token, not the front.
- Lumi checks the token of the user with `GET {url}/api/auth`. The tools of the agent use this same token: the API applies the
  access rights of the user.
- The default tools (dates, Excel and PDF files) do not read the API. Tools that query it are to be added to Lumi, in
  `config/tools`.
- `config/config.json` contains secrets: never put it in git.

### With the original Lumi

The [original Lumi](https://github.com/gerard-loic/lumi) has neither `make install` nor the `StrongholdAPI` handler:

- Create the `config/pipelines` folder, even empty, and the instructions file `config/systemprompt.md`, without which it does
  not start. The instructions are written in this file: it takes precedence over `system_prompt`.
- Copy `config/config.default.json` to `config/config.json`, and replace the keys above. Remove its example services, and the
  RAG collection `demo` with the `rag` key of the profile, unless a document base is wanted.
- Start it as its README describes (`uvicorn`, port 8001), with `services.stronghold.url` set to `http://localhost:8000`. Its
  `docker-compose.yml` requires a `docker/.env` file and a Traefik network, which it does not provide.
- In `services.stronghold`, set `"handler": "LumePackAPI"`: the responses of Stronghold have the same format.
- With Lumi 1.5, the expected authorization is `{ token }`, without a service name: adapt `authorization` in `AIChat.vue`.

## 4. What the user sees

| Lumi event | Display |
|---|---|
| `token` | Answer as it is written, in Markdown cleaned by Etch |
| `thinking`, `tool_call` | "Thinking", then a tag per tool: running, done or failed |
| `confirmation` | Question and buttons: the agent waits for the answer, 120 seconds at most |
| `confirmation_refused` | "Action cancelled" |
| `file` | Download button |
| `url` | Button to the page, if the address is in `http(s)` |
| `rag` | Sources of the answer, with the pages |
| `followup` | Questions suggested under the answer |
| `error` | Alert and message of the agent |

Enter sends the message, Shift+Enter adds a line. A finished answer can be copied.

An attachment is sent when added and applies to the whole conversation: Lumi does not allow removing it, even if it is removed
from the list. "New conversation" starts again without it. The formats, the
size and the number come from the profile (`attachments`). The paperclip is hidden if the profile refuses them.

## 5. Session and conversation

1. When the panel is first opened, the token of the application is refreshed then sent to Lumi, which opens a session.
2. Without activity, Lumi closes the connection (5 minutes by default). The next message restores it, and the agent
   remembers the last messages (`memory_messages` of the profile).
3. When the page is reloaded, the conversation is displayed again and the session resumed. An answer then being written is
   marked as interrupted, and its text is lost.
4. When the session has expired (`session_duration`), the conversation stays readable and a new one is offered.

The conversation is kept in the `sessionStorage`, so per tab and until it is closed: on a shared computer, nothing remains
on the machine. The `auth` store clears it at login and logout. There is no history of the previous conversations.

The session keeps the language of the interface at the time it was opened: after a change, start a new conversation.

## 6. Usage gauge

The share of the monthly quota already used, read at connection then after each answer. If `max_tokens_month` and
`max_requests_month` are set, the gauge follows the most advanced of the two. Without a quota, it is hidden.

The quota is that of the Lumi server, all users and profiles together. For a gauge per company, plan one Lumi per company.

## 7. Changing the interface

All the state comes from `useParley`. In `AIChat.vue`, `chat` is the object it returns, and its values are `ref`s:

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

The route of the API is to be written. In `AIChat.vue`, replace the call of `useParley`, and remove the import of
`createLumi`:

```js
import { createApiAgent } from "@/helpers/agent.helper"

const chat = useParley(
  createApiAgent({
    url: `${import.meta.env.VITE_APP_ROOT_API}chat`, // route of the API, to be written
    getToken: () => JSON.parse(Cookies.get(import.meta.env.VITE_COOKIES_NAME)).token,
  }),
  { storageKey: "ai-chat" },
)
```

`confirm`, `upload` and `download` are only needed if the agent asks for confirmations, accepts attachments or produces
files.

## 9. Troubleshooting

| Symptom | Likely cause |
|---|---|
| No button in the header | `VITE_AGENT_ENABLED` is not `true`, or the build must be redone |
| "The assistant is unavailable", `Failed to fetch` | Lumi stopped, wrong `VITE_AGENT_URL`, or origin missing from `allowed_cors_ips` |
| "The assistant is unavailable" after a `403` | `VITE_AGENT_SERVICE` different from `authentication.service`, token refused by the API, or Lumi before 1.6 |
| `WebSocket connection refused` | Proxy that blocks WebSockets, or same conversation open in a duplicated tab |
| "The assistant is unavailable" with a message about the language | Language of the interface missing from `languages` of the profile |
| "The session has expired" too early | `session_duration` too short, or Lumi restarted |
| No gauge | No monthly quota in `usage` |
