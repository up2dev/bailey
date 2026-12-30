const HEADER_ROWS = 20

/** Minuscules, sans accents ni ponctuation : « N° de Téléphone » donne « n de telephone ». */
export function normalize(text) {
  return String(text ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
}

const compact = (text) => normalize(text).replaceAll(" ", "")
const namesOf = ({ key, label, synonyms = [] }) => [label, key, ...synonyms].filter(Boolean)

/** 2 : même nom ; 1 : l'un contient l'autre en mots entiers ; 0 : aucun rapport. */
function similarity(header, field) {
  const title = normalize(header)
  if (!title) return 0
  const names = namesOf(field)
  if (names.some((name) => compact(name) === compact(header))) return 2
  const contains = (text, part) => part.length > 2 && ` ${text} `.includes(` ${part} `)
  return names.map(normalize).some((name) => contains(title, name) || contains(name, title)) ? 1 : 0
}

/** Clé du champ suggéré pour chaque colonne, "" si aucune ; un champ n'est proposé qu'une fois. */
export function suggestMapping(headers, fields) {
  const mapping = headers.map(() => "")
  for (const level of [2, 1]) {
    for (const field of fields) {
      if (mapping.includes(field.key)) continue
      const column = headers.findIndex((header, index) => !mapping[index] && similarity(header, field) === level)
      if (column !== -1) mapping[column] = field.key
    }
  }
  return mapping
}

/** Position de la ligne qui ressemble le plus à des en-têtes, parmi les premières. */
export function guessHeader(rows, fields) {
  let best = { index: 0, score: 0 }
  rows.slice(0, HEADER_ROWS).forEach(({ cells }, index) => {
    const score = suggestMapping(cells, fields).filter(Boolean).length
    if (score > best.score) best = { index, score }
  })
  return best.index
}

/** Lettre d'une colonne de tableur : 0 donne A, 26 donne AA. */
export function columnLetter(index) {
  const letter = String.fromCharCode(65 + (index % 26))
  return index < 26 ? letter : columnLetter(Math.floor(index / 26) - 1) + letter
}
