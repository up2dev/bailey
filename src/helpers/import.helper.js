/**
 * Décrit les champs importables d'un schéma yup, au format attendu par DataImport (Sieve).
 * Les règles du schéma s'appliquent à chaque cellule ; tableaux et objets sont ignorés.
 * Libellés : méthode label() du schéma. `overrides` : compléments par champ, ex. { email: { synonyms: ["courriel"] } }
 */
export function fieldsFromSchema(schema, overrides = {}) {
  return Object.entries(schema.describe().fields)
    .filter(([, { type }]) => ["string", "number", "boolean", "date"].includes(type))
    .map(([key, { type, label, optional, nullable, oneOf, tests }]) => ({
      key,
      label: label ?? key,
      required: !optional && !nullable,
      ...fieldType(type, oneOf, tests),
      validate: (value) => validate(schema.fields[key], value),
      ...overrides[key],
    }))
}

function fieldType(type, oneOf, tests) {
  const options = oneOf.filter((option) => option !== null)
  if (options.length) return { type: "list", options }
  if (type !== "string") return { type }
  return { type: tests.some(({ name }) => name === "email") ? "email" : "text" }
}

function validate(schema, value) {
  try {
    schema.validateSync(value)
    return true
  } catch ({ message }) {
    return message
  }
}
