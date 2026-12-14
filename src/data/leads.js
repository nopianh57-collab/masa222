export const LEAD_CATEGORIES = [
  'Wedding',
  'Wedding Candid',
  'Intimate Wedding/Pemberkatan',
  'PreWedding',
  'Before & After Wedding',
  'Vena Portrait',
  'Family Portrait',
  'Lainnya',
]

export const LEAD_SOURCES = [
  'WhatsApp',
  'Instagram',
  'Website',
  'Telepon',
  'Referensi',
  'Form Saran',
  'Lainnya',
]

export const LEAD_STATUSES = ['Baru', 'Dihubungi', 'Konsultasi', 'Deal', 'Batal']

export function normalizeWaNumber(raw) {
  const digits = String(raw ?? '').replace(/\D/g, '')
  if (!digits) return ''
  if (digits.startsWith('0')) return `62${digits.slice(1)}`
  if (digits.startsWith('62')) return digits
  return digits
}

export function leadStatusTone(status) {
  switch (status) {
    case 'Deal':
      return 'selesai'
    case 'Konsultasi':
    case 'Dihubungi':
      return 'diproses'
    case 'Batal':
      return 'dibatalkan'
    default:
      return 'menunggu'
  }
}
