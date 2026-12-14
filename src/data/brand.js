// Identitas brand & kontak admin Masa Poto.
export const BRAND = 'MASSAPHOTO'
export const BUSINESS_NAME = 'Masa Poto'
export const BRAND_TAGLINE = 'Photography & Videography'
export const ADMIN_WA = '62895406181407'
export const ADMIN_WA_DISPLAY = '0895-4061-81407'

// Tautan WhatsApp admin; teks pesan opsional (mis. konfirmasi pesanan).
export function waLink(text) {
  return `https://wa.me/${ADMIN_WA}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}
