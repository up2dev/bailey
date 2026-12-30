// Formats que le navigateur sait décoder puis réencoder sans perte de fonctionnalité
// (GIF animés et SVG sont laissés tels quels)
const PROCESSABLE = ["image/jpeg", "image/png", "image/webp"]
const FORMATS = { webp: "image/webp", jpeg: "image/jpeg" }
const EXTENSIONS = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" }
const encodable = new Map()

export function isProcessable(file) {
  return PROCESSABLE.includes(file.type)
}

// Safari et certains navigateurs ne savent pas encoder le WebP : toDataURL renvoie alors du PNG
export function canEncode(type) {
  if (!encodable.has(type)) {
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = 1
    encodable.set(type, canvas.toDataURL(type).startsWith(`data:${type}`))
  }
  return encodable.get(type)
}

/**
 * Redimensionne, recadre et compresse une image.
 * options : maxWidth, maxHeight, quality (0 à 1), format ("webp", "jpeg" ou "original"),
 * crop ({ x, y, width, height } en pixels de l'image d'origine).
 * Renvoie le fichier d'origine s'il n'est pas traitable, ou si le traitement ne réduit pas son poids
 * sans redimensionnement ni recadrage.
 */
export async function processImage(file, options = {}) {
  if (!isProcessable(file)) return file

  const { maxWidth = Infinity, maxHeight = Infinity, quality = 0.8, format = "original", crop = null } = options
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" })

  try {
    const source = crop ?? { x: 0, y: 0, width: bitmap.width, height: bitmap.height }
    const scale = Math.min(1, maxWidth / source.width, maxHeight / source.height)
    const width = Math.max(1, Math.round(source.width * scale))
    const height = Math.max(1, Math.round(source.height * scale))
    const type = outputType(file.type, format)

    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext("2d")
    if (type === "image/jpeg") {
      // Le JPEG n'a pas de transparence : fond blanc plutôt que noir
      context.fillStyle = "#fff"
      context.fillRect(0, 0, width, height)
    }
    context.imageSmoothingQuality = "high"
    context.drawImage(bitmap, source.x, source.y, source.width, source.height, 0, 0, width, height)

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, type, quality))
    if (!blob) throw new Error("Image encoding failed")

    const unchanged = !crop && scale === 1
    if (unchanged && blob.size >= file.size) return file

    return new File([blob], renameExtension(file.name, blob.type), { type: blob.type, lastModified: Date.now() })
  } finally {
    bitmap.close()
  }
}

function outputType(type, format) {
  const wanted = FORMATS[format] ?? type
  if (canEncode(wanted)) return wanted
  return "image/jpeg"
}

function renameExtension(name, type) {
  const extension = EXTENSIONS[type]
  if (!extension) return name
  const base = name.includes(".") ? name.slice(0, name.lastIndexOf(".")) : name
  return `${base}.${extension}`
}
