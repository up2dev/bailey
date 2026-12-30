import { beforeEach, expect, test, vi } from "vitest"
import { createLumi, safeUrl } from "../src/index.js"

let sockets
class FakeSocket {
  constructor(url) {
    this.url = url
    this.sent = []
    sockets.push(this)
    setTimeout(() => (FakeSocket.refused ? this.onclose() : this.onopen()))
  }
  send(data) {
    this.sent.push(JSON.parse(data))
  }
  close() {
    this.onclose?.()
  }
}
const json = (body, status = 200) => new Response(JSON.stringify(body), { status })
const settings = { attachements: true, attachements_max_file_size_mb: 20, attachements_max_files: 5, attachements_allowed_extensions: [".pdf"] }
const handlers = () => ({ onEvent: vi.fn(), onClose: vi.fn() })
const create = () =>
  createLumi({ url: "https://agent.test/lumi", authorization: () => ({ app: { token: "user" } }), language: () => "fr" })

beforeEach(() => {
  sockets = []
  FakeSocket.refused = false
  vi.stubGlobal("WebSocket", FakeSocket)
  vi.stubGlobal("fetch", vi.fn(async (url, { method }) => (method === "POST" ? json({ token: "a+b" }) : json(settings))))
})

test("opens a session, reads its settings and connects", async () => {
  const on = handlers()
  const lumi = create()
  expect(await lumi.open(on)).toEqual({ attachments: { extensions: [".pdf"], maxSize: 20, maxFiles: 5 } })
  const [url, options] = fetch.mock.calls[0]
  expect(String(url)).toBe("https://agent.test/lumi/auth")
  expect(JSON.parse(options.body)).toEqual({ authorization: { app: { token: "user" } }, profile: "default", language: "fr" })
  expect(sockets[0].url).toBe("wss://agent.test/lumi/ws?token=a%2Bb")
  sockets[0].onmessage({ data: '{"type":"end"}' })
  expect(on.onEvent).toHaveBeenCalledWith({ type: "end" })
  lumi.send("hi")
  lumi.confirm(0)
  expect(sockets[0].sent).toEqual([{ type: "message", message: "hi" }, { type: "confirmation", option: 0 }])
})

test("reconnects to the same session", async () => {
  const on = handlers()
  const lumi = create()
  await lumi.open(on)
  sockets[0].onclose()
  expect(on.onClose).toHaveBeenCalledTimes(1)
  await lumi.open(on)
  expect(fetch.mock.calls.filter(([, { method }]) => method === "POST")).toHaveLength(1)
})

test("tells an expired session from a refused login", async () => {
  const lumi = create()
  fetch.mockResolvedValueOnce(json({ detail: "Unauthorized" }, 401))
  await expect(lumi.open(handlers())).rejects.toMatchObject({ message: "Unauthorized", expired: false })
  fetch.mockResolvedValueOnce(json({ token: "t" })).mockResolvedValueOnce(json({ detail: "Expired" }, 401))
  await expect(lumi.open(handlers())).rejects.toMatchObject({ expired: true })
})

test("rejects when the WebSocket is refused", async () => {
  FakeSocket.refused = true
  const on = handlers()
  await expect(create().open(on)).rejects.toThrow("refused")
  expect(on.onClose).not.toHaveBeenCalled()
})

test("reset closes the session silently, even if expired", async () => {
  const on = handlers()
  const lumi = create()
  await lumi.open(on)
  fetch.mockResolvedValueOnce(json({}, 401))
  await lumi.reset()
  expect(on.onClose).not.toHaveBeenCalled()
  await lumi.open(on)
  expect(fetch.mock.calls.filter(([, { method }]) => method === "POST")).toHaveLength(2)
})

test("never sends the token to another site", async () => {
  const lumi = create()
  await lumi.open(handlers())
  fetch.mockClear()
  await expect(lumi.download({ url: "https://evil.test/a.pdf" })).rejects.toThrow()
  expect(fetch).not.toHaveBeenCalled()
  fetch.mockResolvedValueOnce(new Response("pdf"))
  expect(await (await lumi.download({ url: "https://agent.test/lumi/files/k/a.pdf" })).text()).toBe("pdf")
  expect(fetch.mock.calls[0][1].headers.Authorization).toBe("Bearer a+b")
})

test("safeUrl", () => {
  expect(safeUrl("https://a.test")).toBe("https://a.test")
  expect(safeUrl("javascript:alert(1)")).toBeUndefined()
  expect(safeUrl(null)).toBeUndefined()
})

test("share of the monthly quota", async () => {
  const lumi = create()
  const usage = (data) => (fetch.mockResolvedValueOnce(json(data)), lumi.getUsage())
  expect(await usage({ token_used: 20, token_limit: 100, request_count: 5, request_limit: 10 })).toBe(0.5)
  expect(await usage({ token_used: 120, token_limit: 100, request_count: 5, request_limit: -1 })).toBe(1)
  expect(await usage({ token_used: 20, token_limit: -1, request_count: 5, request_limit: -1 })).toBe(null)
})
