// Lecture d'un classeur XLSX avec les seules API natives, utilisable dans un Web Worker :
// DOMParser n'y existe pas, le XML d'Excel est donc parcouru par expressions régulières.

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" }
const DAY = 86400

/** Feuilles visibles et lignes non vides de la feuille demandée (la première par défaut). */
export async function readXlsx(buffer, sheetName) {
  const files = unzip(buffer)
  const root = relations(await files.text("_rels/.rels"), "")
  const workbookPath = root.find(({ type }) => type.endsWith("/officeDocument"))?.path ?? "xl/workbook.xml"
  const folder = workbookPath.slice(0, workbookPath.lastIndexOf("/") + 1)
  const links = relations(await files.text(`${folder}_rels/${workbookPath.slice(folder.length)}.rels`), folder)
  const workbook = await files.text(workbookPath)

  const sheets = elements(workbook, "sheet")
    .map(({ attributes }) => ({
      name: attribute(attributes, "name"),
      state: attribute(attributes, "state"),
      link: links.find(({ id }) => id === attribute(attributes, "id")),
    }))
    .filter(({ state, link }) => !["hidden", "veryHidden"].includes(state) && link?.type.endsWith("/worksheet"))
  const sheet = sheets.find(({ name }) => name === sheetName) ?? sheets[0]
  if (!sheet) throw new Error("empty")

  const linked = (type) => files.text(links.find((link) => link.type.endsWith(type))?.path)
  const context = {
    strings: elements(await linked("/sharedStrings"), "si").map(({ content }) => richText(content)),
    formats: cellFormats(await linked("/styles")),
    epoch1904: ["1", "true"].includes(attribute(elements(workbook, "workbookPr")[0]?.attributes, "date1904")),
  }
  return {
    sheets: sheets.map(({ name }) => name),
    sheet: sheet.name,
    rows: sheetRows(await files.text(sheet.link.path), context),
  }
}

/** Archive ZIP : `text(path)` renvoie le contenu décompressé d'un fichier, ou "" s'il est absent. */
function unzip(buffer) {
  const view = new DataView(buffer)
  let end = buffer.byteLength - 22
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--
  if (end < 0) throw new Error("unreadable")

  const entries = new Map()
  let position = view.getUint32(end + 16, true)
  for (let count = view.getUint16(end + 10, true); count > 0; count--) {
    const nameLength = view.getUint16(position + 28, true)
    const name = new TextDecoder().decode(new Uint8Array(buffer, position + 46, nameLength))
    entries.set(name.replaceAll("\\", "/").toLowerCase(), {
      compressed: view.getUint16(position + 10, true) !== 0,
      size: view.getUint32(position + 20, true),
      offset: view.getUint32(position + 42, true),
    })
    position += 46 + nameLength + view.getUint16(position + 30, true) + view.getUint16(position + 32, true)
  }

  return {
    async text(path) {
      const entry = entries.get(path?.toLowerCase())
      if (!entry) return ""
      const start = entry.offset + 30 + view.getUint16(entry.offset + 26, true) + view.getUint16(entry.offset + 28, true)
      const { body } = new Response(new Uint8Array(buffer, start, entry.size))
      const stream = entry.compressed ? body.pipeThrough(new DecompressionStream("deflate-raw")) : body
      return cleanXml(await new Response(stream).text())
    },
  }
}

/** Retire les commentaires et remplace les sections CDATA par du texte échappé. */
function cleanXml(xml) {
  if (!xml.includes("<!")) return xml
  return xml
    .replace(/<!--.*?-->/gs, "")
    .replace(/<!\[CDATA\[(.*?)\]\]>/gs, (_, text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;"))
}

const patterns = new Map()

/** Éléments `name` du XML, avec ou sans préfixe d'espace de noms. */
function elements(xml, name) {
  if (!patterns.has(name)) {
    patterns.set(name, new RegExp(`<((?:\\w+:)?)${name}(\\s[^>]*?)?(?:/>|>(.*?)</\\1${name}\\s*>)`, "gs"))
  }
  return Array.from(xml.matchAll(patterns.get(name)), ([, , attributes = "", content = ""]) => ({ attributes, content }))
}

function attribute(attributes = "", name) {
  const match = new RegExp(`[\\s:]${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`).exec(attributes)
  return match ? decode(match[1] ?? match[2]) : ""
}

function decode(text) {
  if (text.includes("&")) {
    text = text.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (match, hex, code, name) => {
      if (name) return ENTITIES[name] ?? match
      return String.fromCodePoint(hex ? parseInt(hex, 16) : Number(code))
    })
  }
  return text.includes("_x") ? text.replace(/_x([\da-f]{4})_/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16))) : text
}

/** Texte d'une chaîne, mise en forme comprise, sans les annotations phonétiques. */
function richText(xml) {
  const text = xml.includes("rPh") ? xml.replace(/<((?:\w+:)?)rPh\b.*?<\/\1rPh>/gs, "") : xml
  return elements(text, "t").map(({ content }) => decode(content)).join("")
}

function relations(xml, folder) {
  return elements(xml, "Relationship").map(({ attributes }) => {
    const target = attribute(attributes, "Target")
    return {
      id: attribute(attributes, "Id"),
      type: attribute(attributes, "Type"),
      // Résout aussi les chemins absolus et les « ../ »
      path: decodeURIComponent(new URL(target, `file:///${folder}`).pathname.slice(1)),
    }
  })
}

/** Format de chaque style de cellule : "date", "time", "duration", nombre de zéros de tête, ou null. */
function cellFormats(xml) {
  const codes = new Map(
    elements(xml, "numFmt").map(({ attributes }) => [attribute(attributes, "numFmtId"), attribute(attributes, "formatCode")]),
  )
  return elements(elements(xml, "cellXfs")[0]?.content ?? "", "xf").map(({ attributes }) => {
    const id = attribute(attributes, "numFmtId")
    return codes.has(id) ? formatKind(codes.get(id)) : builtInKind(Number(id))
  })
}

function builtInKind(id) {
  if (id === 46) return "duration"
  if ((id >= 18 && id <= 21) || id === 45 || id === 47) return "time"
  return (id >= 14 && id <= 22) || (id >= 27 && id <= 36) || (id >= 50 && id <= 58) ? "date" : null
}

function formatKind(code) {
  // « 00000 » : code postal ou référence dont les zéros de tête comptent
  if (/^0{2,}$/.test(code)) return code.length
  if (/\[(h+|m+|s+)\]/i.test(code)) return "duration"
  // Sans les textes, couleurs, conditions et caractères échappés
  const symbols = code.split(";")[0].replace(/"[^"]*"|\[[^\]]*\]|[\\_*]./g, "")
  if (/[yd]/i.test(symbols) || /^m+$/i.test(symbols.trim())) return "date"
  return /[hs]/i.test(symbols) ? "time" : null
}

function sheetRows(xml, context) {
  const rows = []
  let number = 0
  for (const row of elements(xml, "row")) {
    number = Number(attribute(row.attributes, "r")) || number + 1
    const cells = []
    let column = -1
    for (const { attributes, content } of elements(row.content, "c")) {
      const letters = /\sr\s*=\s*["']([A-Z]+)/.exec(attributes)?.[1]
      column = letters ? columnIndex(letters) : column + 1
      if (content) cells[column] = cellValue(attributes, content, context)
    }
    if (cells.some((cell) => cell !== undefined && cell !== "")) {
      rows.push({ number, cells: Array.from(cells, (cell) => cell ?? "") })
    }
  }
  return rows
}

const columnIndex = (letters) => {
  let index = 0
  for (const letter of letters) index = index * 26 + letter.charCodeAt(0) - 64
  return index - 1
}

/** Texte, nombre, booléen, ou texte ISO pour une date (AAAA-MM-JJ, suivi de THH:MM:SS s'il y a une heure). */
function cellValue(attributes, content, { strings, formats, epoch1904 }) {
  const type = /\st\s*=\s*["'](\w+)/.exec(attributes)?.[1]
  if (type === "inlineStr") return richText(content)
  const raw = elements(content, "v")[0]?.content ?? ""
  if (raw === "") return ""
  if (type === "s") return strings[Number(raw)] ?? ""
  if (type === "b") return raw.trim() === "1"
  if (type === "d") return raw.trim().replace(/(\.\d+)?Z?$/, "").replace(/T00:00(:00)?$/, "")
  const value = Number(raw)
  if (type === "str" || type === "e" || Number.isNaN(value)) return decode(raw)

  const format = formats[Number(/\ss\s*=\s*["'](\d+)/.exec(attributes)?.[1] ?? 0)]
  if (format === "date") return serialToIso(value, epoch1904)
  if (format === "time") return serialToTime(value % 1)
  if (format === "duration") return serialToTime(value)
  return format && Number.isInteger(value) && value >= 0 ? raw.padStart(format, "0") : value
}

function serialToIso(serial, epoch1904) {
  // Excel compte un 29 février 1900 qui n'a pas existé
  const offset = epoch1904 ? 24107 : serial < 60 ? 25568 : 25569
  const date = new Date(Math.round((serial - offset) * DAY) * 1000)
  if (Number.isNaN(date.getTime())) return serial
  const iso = date.toISOString().slice(0, 19)
  return iso.endsWith("T00:00:00") ? iso.slice(0, 10) : iso
}

function serialToTime(serial) {
  const seconds = Math.round(serial * DAY)
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
  return parts.map((part) => String(part).padStart(2, "0")).join(":")
}
