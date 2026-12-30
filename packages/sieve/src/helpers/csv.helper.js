const SEPARATORS = [";", "\t", ",", "|"]
const SAMPLE_ROWS = 50

/** Texte d'un fichier CSV : UTF-8 ou UTF-16 (avec BOM), UTF-8 valide, sinon Windows-1252. */
export function decodeText(buffer) {
  const [a, b] = new Uint8Array(buffer, 0, Math.min(2, buffer.byteLength))
  if (a === 0xff && b === 0xfe) return new TextDecoder("utf-16le").decode(buffer)
  if (a === 0xfe && b === 0xff) return new TextDecoder("utf-16be").decode(buffer)
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buffer)
  } catch {
    return new TextDecoder("windows-1252").decode(buffer)
  }
}

/**
 * Séparateur qui découpe le plus régulièrement les premières lignes.
 * À égalité, le premier de SEPARATORS : dans « Nom;1,5 », la virgule est une décimale.
 */
export function detectSeparator(text) {
  let best = { separator: ",", score: 0 }
  for (const separator of SEPARATORS) {
    const widths = parseCsv(text, separator, SAMPLE_ROWS)
      .filter((cells) => cells.length > 1 || cells[0])
      .map((cells) => cells.length)
    const counts = new Map()
    for (const width of widths) {
      if (width > 1) counts.set(width, (counts.get(width) ?? 0) + 1)
    }
    const score = Math.max(0, ...counts.values()) / widths.length
    if (score > best.score) best = { separator, score }
  }
  return best.separator
}

/** Lignes de cellules (texte) ; guillemets, guillemets doublés et retours à la ligne gérés. */
export function parseCsv(text, separator, limit = Infinity) {
  const rows = []
  let row = []
  let i = 0
  while (i < text.length && rows.length < limit) {
    let cell = ""
    if (text[i] === '"') {
      let end = text.indexOf('"', ++i)
      while (end !== -1 && text[end + 1] === '"') {
        cell += text.slice(i, end + 1)
        i = end + 2
        end = text.indexOf('"', i)
      }
      if (end === -1) end = text.length
      cell += text.slice(i, end)
      i = end + 1
    }
    const start = i
    while (i < text.length && text[i] !== separator && text[i] !== "\n" && text[i] !== "\r") i++
    row.push(cell + text.slice(start, i))
    if (text[i] === separator) {
      // Séparateur en toute fin de texte : dernière cellule vide
      if (++i === text.length) row.push("")
      else continue
    } else if (text[i] === "\r" && text[i + 1] === "\n") {
      i += 2
    } else {
      i++
    }
    rows.push(row)
    row = []
  }
  return rows
}
