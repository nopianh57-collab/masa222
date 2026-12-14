import { todayISO } from '../utils/filters.js'

// Kode promo: satu sumber data untuk dashboard dan halaman publik /paket.
// Potongan berupa nominal (Rp) dan berlaku untuk semua paket.
export const DEFAULT_PROMOS = []

export const PROMO_STATE_LABEL = {
  active: 'Aktif',
  scheduled: 'Belum mulai',
  expired: 'Kedaluwarsa',
  full: 'Kuota penuh',
  inactive: 'Nonaktif',
}

export function normalizePromoCode(value) {
  return String(value ?? '').trim().toUpperCase()
}

/** Jumlah pemakaian dihitung dari pesanan, bukan angka tersimpan. */
export function promoUsage(promo, orders = []) {
  const code = normalizePromoCode(promo?.code)
  if (!code) return 0
  return orders.filter(
    (order) =>
      normalizePromoCode(order?.promo?.code) === code &&
      order.status !== 'Ditolak' &&
      order.status !== 'Dibatalkan',
  ).length
}

export function promoState(promo, { usage = 0, today = todayISO() } = {}) {
  if (!promo?.active) return 'inactive'
  if (promo.startDate && today < promo.startDate) return 'scheduled'
  if (promo.endDate && today > promo.endDate) return 'expired'
  if (Number(promo.quota) > 0 && usage >= Number(promo.quota)) return 'full'
  return 'active'
}

export function promoIsUsable(promo, options) {
  return promoState(promo, options) === 'active'
}

export function findPromoByCode(promos = [], code) {
  const key = normalizePromoCode(code)
  if (!key) return null
  return promos.find((promo) => normalizePromoCode(promo.code) === key) ?? null
}

/** Potongan yang berlaku: nominal promo, tidak melebihi subtotal pesanan. */
export function promoDiscount(promo, subtotal = 0) {
  const base = Math.max(0, Number(subtotal) || 0)
  const value = Math.max(0, Number(promo?.discount) || 0)
  return Math.min(base, value)
}

/** Promo aktif beserta jumlah pakai, siap ditampilkan di halaman publik. */
export function usablePromos(promos = [], orders = []) {
  const today = todayISO()
  return promos
    .map((promo) => {
      const usage = promoUsage(promo, orders)
      return { ...promo, usage, state: promoState(promo, { usage, today }) }
    })
    .filter((promo) => promo.state === 'active' && promo.code)
}
