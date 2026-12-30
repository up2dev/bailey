import { parseTable } from "./table.helper.js"

const CODES = ["unsupported", "unreadable", "empty"]

self.onmessage = async ({ data }) => {
  try {
    self.postMessage({ table: await parseTable(data) })
  } catch ({ message }) {
    self.postMessage({ error: CODES.includes(message) ? message : "unreadable" })
  }
}
