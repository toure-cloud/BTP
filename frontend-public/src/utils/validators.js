// ═══════════════════════════════════════════════════════════════
// TÉLÉPHONE
// ═══════════════════════════════════════════════════════════════
export function sanitizePhone(value) {
  // Autorise uniquement chiffres, +, espaces, points, tirets, parenthèses
  return value.replace(/[^0-9+\s\.\-\(\)]/g, '')
}

export function isValidPhone(value) {
  if (!value) return false
  const cleaned = value.replace(/[\s\.\-\(\)]/g, '')
  return /^\+?\d{8,15}$/.test(cleaned)
}

// ═══════════════════════════════════════════════════════════════
// EMAIL
// ═══════════════════════════════════════════════════════════════
export function isValidEmail(value) {
  return /^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$/.test(value)
}

// ═══════════════════════════════════════════════════════════════
// NOM (lettres, accents, espaces, apostrophes, tirets)
// ═══════════════════════════════════════════════════════════════
export function isValidName(value) {
  if (!value) return false
  return /^[a-zA-ZÀ-ÿ0-9\s'\-\.&/]{2,200}$/.test(value)
}

// ═══════════════════════════════════════════════════════════════
// FICHIERS
// ═══════════════════════════════════════════════════════════════
const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const MAX_DOC_SIZE = 20 * 1024 * 1024

const ALLOWED_IMAGE_EXT = ['jpg', 'jpeg', 'png', 'webp', 'gif']
const ALLOWED_DOC_EXT = ['pdf', 'dwg', 'zip', 'jpg', 'jpeg', 'png']
const ALLOWED_CV_EXT = ['pdf']

const ext = (name) => name.split('.').pop().toLowerCase()

export function validateImageFile(file) {
  if (!file) return null
  if (file.size > MAX_IMAGE_SIZE) return `Image trop volumineuse (max 5 Mo).`
  if (!ALLOWED_IMAGE_EXT.includes(ext(file.name)))
    return `Format d'image invalide. Formats acceptés : ${ALLOWED_IMAGE_EXT.join(', ')}.`
  return null
}

export function validateDocFile(file) {
  if (!file) return null
  if (file.size > MAX_DOC_SIZE) return `Fichier trop volumineux (max 20 Mo).`
  if (!ALLOWED_DOC_EXT.includes(ext(file.name)))
    return `Format invalide. Formats acceptés : ${ALLOWED_DOC_EXT.join(', ')}.`
  return null
}

export function validateCvFile(file) {
  if (!file) return 'Le CV est obligatoire.'
  if (file.size > MAX_DOC_SIZE) return `CV trop volumineux (max 20 Mo).`
  if (!ALLOWED_CV_EXT.includes(ext(file.name))) return 'Le CV doit être au format PDF.'
  return null
}
