import { beforeEach, expect, test, vi } from "vitest"
import { useParley } from "../src/index.js"

let events, connector, chat
beforeEach(() => {
  sessionStorage.clear()
  connector = {
    session: null,
    getUsage: vi.fn(async () => null),
    open: vi.fn(async (handlers) => ((events = handlers), { attachments: null })),
    send: vi.fn(),
    confirm: vi.fn(),
    upload: vi.fn(async () => {}),
    download: vi.fn(),
    reset: vi.fn(async () => {}),
    close: vi.fn(),
  }
  chat = useParley(connector)
})
const emit = (...list) => list.forEach((event) => events.onEvent(event))
const answer = () => chat.messages.value.at(-1)

test("streams an answer", async () => {
  expect(await chat.send("  Hello ")).toBe(true)
  expect(connector.send).toHaveBeenCalledWith("Hello")
  emit({ type: "token", content: "Hi" }, { type: "token", content: " there" })
  expect(answer()).toMatchObject({ text: "Hi there", isStreaming: true })
  expect(chat.isBusy.value).toBe(true)
  emit({ type: "followup", questions: ["More?"] }, { type: "end" })
  expect(answer()).toMatchObject({ isStreaming: false, error: null })
  expect(chat.suggestions.value).toEqual(["More?"])
})

test("refuses an empty message, or a second one during an answer", async () => {
  expect(await chat.send("  ")).toBe(false)
  const results = await Promise.all([chat.send("a"), chat.send("b")])
  expect(results).toEqual([true, false])
  expect(connector.open).toHaveBeenCalledTimes(1)
  expect(connector.send).toHaveBeenCalledTimes(1)
})

test("updates a step in place", async () => {
  await chat.send("a")
  emit(
    { type: "tool_call", call_uid: "1", tool_name: "Search", status: "PENDING", message: "" },
    { type: "thinking", call_uid: "2", call_type: "TOOL", status: "PENDING", message: "" },
    { type: "tool_call", call_uid: "1", tool_name: "Search", status: "ERROR", message: "down" },
  )
  expect(answer().steps).toHaveLength(2)
  expect(answer().steps[0]).toEqual({ id: "1", isTool: true, label: "Search", state: "ERROR", detail: "down" })
})

test("collects files, links and sources", async () => {
  await chat.send("a")
  emit(
    { type: "file", name: "a.pdf", url: "u1" },
    { type: "url", name: "site", url: "u2" },
    { type: "rag", source: "doc", locations: [2, 5], url: null },
  )
  expect(answer()).toMatchObject({
    files: [{ name: "a.pdf", url: "u1" }],
    links: [{ name: "site", url: "u2" }],
    sources: [{ name: "doc", pages: [2, 5], url: null }],
  })
})

test("confirmation, then refusal", async () => {
  await chat.send("a")
  emit({ type: "confirmation", question: "Sure?", options: ["Yes", "No"] })
  expect(answer().confirmation.options).toEqual(["Yes", "No"])
  chat.confirm(1)
  expect(connector.confirm).toHaveBeenCalledWith(1)
  expect(answer().confirmation).toBe(null)
  emit({ type: "confirmation_refused" }, { type: "end" })
  expect(answer()).toMatchObject({ isRefused: true, isStreaming: false })
})

test("an error ends the answer, with or without « end »", async () => {
  await chat.send("a")
  emit({ type: "error", error_code: "RATE_LIMIT_EXCEEDED", message: "Quota" })
  expect(answer()).toMatchObject({ isStreaming: false, error: { code: "RATE_LIMIT_EXCEEDED", text: "Quota" } })
  emit({ type: "end" }, { type: "token", content: "late" })
  expect(answer().text).toBe("")
  expect(await chat.send("b")).toBe(true)
})

test("ignores an unknown event", async () => {
  await chat.send("a")
  emit({ type: "new_event" }, { type: "token", content: "x" })
  expect(answer().text).toBe("x")
})

test("connection lost: partial answer kept, next message reconnects", async () => {
  await chat.send("a")
  emit({ type: "token", content: "Beg" })
  events.onClose()
  expect(answer()).toMatchObject({ text: "Beg", error: { code: "INTERRUPTED" }, isStreaming: false })
  expect(chat.status.value).toBe("closed")
  expect(await chat.send("b")).toBe(true)
  expect(connector.open).toHaveBeenCalledTimes(2)
})

test("expired session: message not sent, reset starts again", async () => {
  await chat.send("a")
  emit({ type: "end" })
  events.onClose()
  connector.open.mockRejectedValueOnce(Object.assign(new Error("Expired"), { expired: true }))
  expect(await chat.send("b")).toBe(false)
  expect(chat.status.value).toBe("expired")
  expect(chat.messages.value).toHaveLength(2)
  await chat.reset()
  expect(connector.reset).toHaveBeenCalled()
  expect(chat.messages.value).toEqual([])
  expect(chat.status.value).toBe("connected")
})

test("unavailable agent, then retry", async () => {
  connector.open.mockRejectedValueOnce(new Error("Down"))
  await expect(chat.open()).rejects.toThrow("Down")
  expect([chat.status.value, chat.statusText.value]).toEqual(["error", "Down"])
  await chat.open()
  expect(chat.status.value).toBe("connected")
})

test("no message during an upload", async () => {
  let done
  connector.upload.mockReturnValueOnce(new Promise((resolve) => (done = resolve)))
  const upload = chat.upload(new File(["x"], "a.txt"))
  expect(await chat.send("a")).toBe(false)
  done()
  expect(await upload).toMatchObject({ name: "a.txt", size: 1 })
  expect(await chat.send("a")).toBe(true)
})

test("close, then a new message reconnects", async () => {
  await chat.send("a")
  chat.close()
  expect(connector.close).toHaveBeenCalled()
  expect([chat.status.value, chat.isBusy.value]).toEqual(["closed", false])
  expect(await chat.send("b")).toBe(true)
})

test("quota refreshed at connection and after each answer", async () => {
  connector.getUsage.mockResolvedValueOnce(0.4).mockResolvedValueOnce(0.5).mockRejectedValueOnce(new Error())
  await chat.open()
  await vi.waitFor(() => expect(chat.usage.value).toBe(0.4))
  await chat.send("a")
  emit({ type: "end" })
  await vi.waitFor(() => expect(chat.usage.value).toBe(0.5))
  await chat.send("b")
  emit({ type: "error", error_code: "UNEXPECTED", message: "" }, { type: "end" })
  await Promise.resolve()
  expect(connector.getUsage).toHaveBeenCalledTimes(3)
  expect(chat.usage.value).toBe(0.5)
})

test("resumes after a page reload", async () => {
  chat = useParley(connector, { storageKey: "chat" })
  await chat.open()
  connector.session = "token"
  chat.files.value = [{ name: "a.pdf" }]
  await chat.send("a")
  emit({ type: "token", content: "Hi" }, { type: "followup", questions: ["More?"] }, { type: "end" })

  const other = { ...connector, session: null }
  const reloaded = useParley(other, { storageKey: "chat" })
  expect(other.session).toBe("token")
  expect(reloaded.messages.value).toEqual(chat.messages.value)
  expect(reloaded.suggestions.value).toEqual(["More?"])
  expect(reloaded.files.value).toEqual([{ name: "a.pdf" }])
  await reloaded.send("b")
  expect(reloaded.messages.value.map(({ id }) => id)).toEqual([0, 1, 2, 3])
})

test("reload during an answer, then reset", async () => {
  chat = useParley(connector, { storageKey: "chat" })
  await chat.send("a")
  const reloaded = useParley(connector, { storageKey: "chat" })
  expect(reloaded.messages.value.at(-1)).toMatchObject({ isStreaming: false, error: { code: "INTERRUPTED" } })
  await reloaded.reset()
  expect(useParley(connector, { storageKey: "chat" }).messages.value).toEqual([])
})
