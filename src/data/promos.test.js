import { describe, expect, it } from 'vitest'
import {
  findPromoByCode,
  normalizePromoCode,
  promoDiscount,
  promoState,
  promoUsage,
  usablePromos,
} from './promos.js'

describe('normalizePromoCode', () => {
  it('memangkas spasi dan mengubah ke huruf besar', () => {
    expect(normalizePromoCode('  masa10 ')).toBe('MASA10')
    expect(normalizePromoCode(null)).toBe('')
  })
})

describe('promoUsage', () => {
  it('menghitung pemakaian dan mengabaikan pesanan yang ditolak', () => {
    const orders = [
      { promo: { code: 'masa10' }, status: 'Disetujui' },
      { promo: { code: 'MASA10' }, status: 'Menunggu' },
      { promo: { code: 'MASA10' }, status: 'Ditolak' },
      { promo: { code: 'LAIN' }, status: 'Disetujui' },
    ]
    expect(promoUsage({ code: 'MASA10' }, orders)).toBe(2)
  })
})

describe('promoState', () => {
  const base = { active: true, startDate: '', endDate: '', quota: 0 }

  it('nonaktif saat active false', () => {
    expect(promoState({ ...base, active: false })).toBe('inactive')
  })

  it('terjadwal sebelum tanggal mulai', () => {
    expect(promoState({ ...base, startDate: '2026-12-01' }, { today: '2026-11-30' })).toBe(
      'scheduled',
    )
  })

  it('kedaluwarsa setelah tanggal akhir', () => {
    expect(promoState({ ...base, endDate: '2026-11-30' }, { today: '2026-12-01' })).toBe('expired')
  })

  it('penuh saat kuota tercapai', () => {
    expect(promoState({ ...base, quota: 3 }, { usage: 3, today: '2026-12-01' })).toBe('full')
  })

  it('aktif dalam periode', () => {
    expect(promoState(base, { today: '2026-12-01' })).toBe('active')
  })
})

describe('promoDiscount', () => {
  it('membatasi potongan pada subtotal', () => {
    expect(promoDiscount({ discount: 50000 }, 30000)).toBe(30000)
    expect(promoDiscount({ discount: 50000 }, 100000)).toBe(50000)
    expect(promoDiscount(null, 100000)).toBe(0)
  })
})

describe('findPromoByCode', () => {
  it('menemukan promo tanpa peduli besar-kecil huruf', () => {
    const promos = [{ code: 'masa10' }]
    expect(findPromoByCode(promos, 'MASA10')).toBe(promos[0])
    expect(findPromoByCode(promos, '')).toBeNull()
  })
})

describe('usablePromos', () => {
  it('hanya mengembalikan promo aktif', () => {
    const promos = [
      { code: 'AKTIF', active: true, startDate: '', endDate: '', quota: 0 },
      { code: 'NONAKTIF', active: false },
    ]
    const result = usablePromos(promos, [])
    expect(result.map((promo) => promo.code)).toEqual(['AKTIF'])
    expect(result[0].state).toBe('active')
  })
})
