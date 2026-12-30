import { normalize } from "./columns.helper.js"

const TRUE = ["true", "vrai", "oui", "yes", "o", "y", "x", "1"]
const FALSE = ["false", "faux", "non", "no", "n", "0"]
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// #N/A, #REF!, #NOM?... laissés par une formule en erreur
const FORMULA_ERROR = /^#(N\/A|DIV\/0!|[A-Z]+[!?])$/

/** Options d'une liste, au format { value, label }. */
export const listOptions = ({ options = [] }) =>
  options.map((option) => (typeof option === "object" ? option : { value: option, label: String(option) }))

/** Nombre, ou NaN. Le séparateur décimal `decimal` tranche les cas ambigus (1,234). */
export function parseNumber(text, decimal, strict = false) {
  let number = text.replace(/[€$£]/g, "").trim()
  // Espaces et apostrophes : seulement entre des groupes de trois chiffres
  if (/[\s'’]/.test(number)) {
    if (!/^[+-]?\d{1,3}([\s'’]\d{3})+(?!\d)/.test(number)) return NaN
    number = number.replace(/[\s'’]/g, "")
  }
  const marks = number.match(/[.,]/g) ?? []
  const last = marks.at(-1)
  if (marks.length) {
    const grouped = /^[+-]?\d{1,3}([.,]\d{3})+$/.test(number) && new Set(marks).size === 1
    // Le point suivi de trois chiffres reste une décimale en français, sauf séparateur imposé par le champ
    const grouping = grouped && (marks.length > 1 || (last !== decimal && (last === "," || strict)))
    if (grouping) {
      number = number.replaceAll(last, "")
    } else {
      const position = number.lastIndexOf(last)
      const integer = number.slice(0, position)
      if (/[.,]/.test(integer) && !/^[+-]?\d{1,3}([.,]\d{3})+$/.test(integer)) return NaN
      if (integer.includes(last)) return NaN
      number = `${integer.replace(/[.,]/g, "")}.${number.slice(position + 1)}`
    }
  }
  return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(number) ? Number(number) : NaN
}

/** Date AAAA-MM-JJ, ou null. `order` : "dmy" ou "mdy" pour les dates du type 03/04/2025. */
export function parseDate(text, order = "dmy") {
  const match = /^(\d{1,4})[-/. ](\d{1,2})[-/. ](\d{4}|\d{1,2})(?:[T ]\d{1,2}:\d{2}.*)?$/.exec(text)
  if (!match) return null
  const [, first, second, third] = match
  let [year, month, day] = [first, second, third]
  if (first.length !== 4) {
    if (first.length === 3 || third.length === 1) return null
    ;[year, month, day] = order === "mdy" ? [third, first, second] : [third, second, first]
  }
  // Années sur deux chiffres : même règle qu'Excel
  if (year.length === 2) year = (Number(year) < 30 ? "20" : "19") + year
  const iso = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`
  const date = new Date(`${iso}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso) ? iso : null
}

function parseBoolean(text) {
  const word = normalize(text)
  if (TRUE.includes(word)) return true
  return FALSE.includes(word) ? false : null
}

/** Valeur convertie selon le type du champ, ou undefined si elle est invalide. */
function convert(cell, text, field, decimal) {
  switch (field.type) {
    case "number": {
      const number = typeof cell === "number" ? cell : parseNumber(text, field.decimal ?? decimal, Boolean(field.decimal))
      return Number.isNaN(number) ? undefined : number
    }
    case "date":
      return parseDate(text, field.order) ?? undefined
    case "boolean":
      return (typeof cell === "boolean" ? cell : parseBoolean(text)) ?? undefined
    case "email":
      return EMAIL.test(text) ? text : undefined
    case "list": {
      const word = normalize(text)
      return listOptions(field).find(({ value, label }) => normalize(label) === word || normalize(value) === word)?.value
    }
    default:
      return text
  }
}

/**
 * Convertit et valide une ligne : renseigne `row.values` et `row.errors` ({ clé: message }, ou null).
 * `columns` : [{ field, index }], `texts` : messages d'erreur, `decimal` : séparateur de la locale.
 */
export function checkRow(row, columns, { texts, decimal }) {
  const values = {}
  const errors = {}
  for (const { field, index } of columns) {
    const cell = row.cells[index] ?? ""
    const text = String(cell).trim()
    values[field.key] = null
    if (!text) {
      if (field.required) errors[field.key] = texts.required
    } else {
      const value = FORMULA_ERROR.test(text) ? undefined : convert(cell, text, field, decimal)
      if (value === undefined) errors[field.key] = texts[field.type] ?? texts.text
      else values[field.key] = value
    }
  }
  // Une fois toute la ligne convertie, pour les règles qui croisent plusieurs champs
  for (const { field } of columns) {
    if (!field.validate || errors[field.key] || values[field.key] === null) continue
    const result = field.validate(values[field.key], values)
    if (result === false || (typeof result === "string" && result)) errors[field.key] = result || texts.text
  }
  row.values = values
  row.errors = Object.keys(errors).length ? errors : null
}

/** Texte affiché dans la cellule de correction. */
export function cellText(cell, decimal) {
  return typeof cell === "number" ? String(cell).replace(".", decimal) : String(cell ?? "")
}
