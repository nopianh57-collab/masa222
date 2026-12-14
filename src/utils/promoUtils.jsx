import { formatPrice } from '../data/products.js'
import {
  PROMO_STATE_LABEL,
  normalizePromoCode,
  promoState,
  promoUsage,
} from '../data/promos.js'

// Nilai awal formulir promo: satu kode promo lengkap dengan masa berlaku & kuota.
export const EMPTY_PROMO_DRAFT = {
  code: '',
  name: '',
  discount: 0,
  startDate: '',
  endDate: '',
  quota: 0,
  active: true,
  note: '',
}

export function newPromoId() {
  return `promo-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`
}

export function toPromoDraft(promo) {
  if (!promo) return { ...EMPTY_PROMO_DRAFT }
  return {
    code: promo.code ?? '',
    name: promo.name ?? '',
    discount: promo.discount ?? 0,
    startDate: promo.startDate ?? '',
    endDate: promo.endDate ?? '',
    quota: promo.quota ?? 0,
    active: promo.active !== false,
    note: promo.note ?? '',
  }
}

/** Susun objek promo dari draft; kode selalu huruf besar agar mudah dicocokkan. */
export function promoFromDraft(draft, id) {
  return {
    id,
    code: normalizePromoCode(draft.code),
    name: String(draft.name ?? '').trim(),
    discount: Math.max(0, Number(draft.discount) || 0),
    startDate: draft.startDate || '',
    endDate: draft.endDate || '',
    quota: Math.max(0, Number(draft.quota) || 0),
    active: Boolean(draft.active),
    note: String(draft.note ?? '').trim(),
  }
}

function periodText(promo) {
  if (!promo.startDate && !promo.endDate) return 'Tanpa batas waktu'
  if (promo.startDate && promo.endDate) return `${promo.startDate} s/d ${promo.endDate}`
  return promo.startDate ? `Mulai ${promo.startDate}` : `Sampai ${promo.endDate}`
}

export function buildPromoDetailSections(detail, orders = []) {
  if (!detail) return []

  const usage = promoUsage(detail, orders)
  const state = promoState(detail, { usage })
  const usedOrders = orders.filter(
    (order) =>
      normalizePromoCode(order?.promo?.code) === normalizePromoCode(detail.code) &&
      order.status !== 'Ditolak' &&
      order.status !== 'Dibatalkan',
  )

  return [
    {
      title: 'Detail promo',
      items: [
        { label: 'Kode promo', value: detail.code || '—' },
        { label: 'Nama promo', value: detail.name || '—' },
        { label: 'Potongan', value: formatPrice(detail.discount) },
        { label: 'Masa berlaku', value: periodText(detail) },
        { label: 'Kuota', value: Number(detail.quota) > 0 ? `${detail.quota} pesanan` : 'Tanpa batas' },
        { label: 'Status', value: PROMO_STATE_LABEL[state] ?? state },
        { label: 'Sudah dipakai', value: `${usage} pesanan` },
        { label: 'Catatan', value: detail.note || '—' },
      ],
    },
    {
      title: `Pesanan yang memakai (${usedOrders.length})`,
      items: usedOrders.map((order) => ({
        label: order.id,
        value: `${order.customer?.name ?? '—'} · ${formatPrice(order.promo?.discount ?? 0)} · ${order.status ?? '—'}`,
      })),
      empty: 'Belum ada pesanan yang memakai kode ini.',
    },
  ]
}
