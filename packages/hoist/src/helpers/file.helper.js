const UNITS = ["byte", "kilobyte", "megabyte", "gigabyte"]
const IMAGE_EXTENSIONS = /\.(avif|bmp|gif|jpe?g|png|svg|webp)$/i

// Teste un fichier contre un attribut accept ("image/*,.pdf,application/zip")
export function matchesAccept(file, accept) {
  const tokens = splitAccept(accept)
  if (!tokens.length) return true

  const name = file.name.toLowerCase()
  const type = (file.type || "").toLowerCase()
  return tokens.some((token) => {
    if (token.startsWith(".")) return name.endsWith(token)
    if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1))
    return type === token
  })
}

// Code d'erreur ("type", "size") ou null si le fichier est valide
export function validateFile(file, { accept = "", maxSize = 0 } = {}) {
  if (!matchesAccept(file, accept)) return "type"
  if (maxSize > 0 && file.size > maxSize) return "size"
  return null
}

// Taille lisible, en unités décimales : 1,5 Mo, 320 kB
export function formatSize(bytes, locale = "fr") {
  let value = bytes
  let unit = 0
  while (value >= 1000 && unit < UNITS.length - 1) {
    value /= 1000
    unit++
  }
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit: UNITS[unit],
    unitDisplay: unit ? "short" : "long",
    maximumFractionDigits: 1,
  }).format(value)
}

// Liste lisible des formats acceptés : "images, PDF"
export function formatAccept(accept, texts = {}) {
  const groups = { image: texts.typeImage, video: texts.typeVideo, audio: texts.typeAudio }
  const labels = splitAccept(accept).map((token) => {
    if (token.startsWith(".")) return token.slice(1).toUpperCase()
    const [group, subtype] = token.split("/")
    if (subtype === "*") return groups[group] ?? token
    return subtype.replace(/^(x-|vnd\.)/, "").toUpperCase()
  })
  return [...new Set(labels)].join(", ")
}

export function isImage(type = "", name = "") {
  return type ? type.startsWith("image/") : IMAGE_EXTENSIONS.test(name.split(/[?#]/)[0])
}

function splitAccept(accept = "") {
  return accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean)
}
