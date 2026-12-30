import { decodeText, detectSeparator, parseCsv } from "./csv.helper.js"
import { readXlsx } from "./xlsx.helper.js"

/**
 * Lit un fichier ou des cellules collées dans un Web Worker.
 * Renvoie { sheets, sheet, rows: [{ number, cells }], width }, `number` étant la ligne dans le tableur.
 * Erreurs (message) : "unsupported", "unreadable", "empty".
 */
export function readTable(source, signal) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./parse.worker.js", import.meta.url), { type: "module" })
    const settle = (callback, value) => {
      worker.terminate()
      callback(value)
    }
    worker.onmessage = ({ data }) => (data.error ? settle(reject, new Error(data.error)) : settle(resolve, data.table))
    worker.onerror = () => settle(reject, new Error("unreadable"))
    signal?.addEventListener("abort", () => settle(reject, signal.reason))
    worker.postMessage(source)
  })
}

/** Même lecture, dans le fil courant : { file, sheet } ou { text }. */
export async function parseTable({ file, text, sheet }) {
  const table = file ? await parseBuffer(await file.arrayBuffer(), sheet) : csvTable(text, "\t")
  if (!table.rows.length && table.sheets.length < 2) throw new Error("empty")
  return { ...table, width: table.rows.reduce((width, { cells }) => Math.max(width, cells.length), 0) }
}

function parseBuffer(buffer, sheet) {
  const signature = buffer.byteLength > 3 ? new DataView(buffer).getUint32(0) : 0
  if (signature === 0x504b0304) return readXlsx(buffer, sheet)
  // Ancien format .xls, ou classeur protégé par mot de passe
  if (signature === 0xd0cf11e0) throw new Error("unsupported")

  let text = decodeText(buffer)
  // Un caractère nul trahit un fichier binaire (image, PDF...)
  if (text.includes("\0")) throw new Error("unsupported")
  // Excel accepte une première ligne « sep=; »
  const declared = /^sep=(.)\r?\n/i.exec(text)
  if (declared) text = text.slice(declared[0].length)
  return csvTable(text, declared?.[1] ?? detectSeparator(text), declared ? 2 : 1)
}

function csvTable(text, separator, firstNumber = 1) {
  const rows = parseCsv(text, separator)
    .map((cells, index) => ({ number: index + firstNumber, cells }))
    .filter(({ cells }) => cells.some((cell) => cell.trim()))
  return { sheets: [], sheet: "", rows }
}
