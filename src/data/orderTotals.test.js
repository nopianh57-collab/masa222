import { describe, expect, it } from 'vitest'
import { calculateTotals, computeOrderTotals, orderLineKey } from './orderTotals.js'

describe('calculateTotals', () => {
  it('menjumlahkan paket dan add-on lalu membagi DP 50%', () => {
    const totals = calculateTotals([{ price: 1000000, qty: 2 }], [{ price: 250000, qty: 2 }])
    expect(totals.packageSubtotal).toBe(2000000)
    expect(totals.addOnSubtotal).toBe(500000)
    expect(totals.subtotal).toBe(2500000)
    expect(totals.dp).toBe(1250000)
    expect(totals.remaining).toBe(1250000)
    expect(totals.total).toBe(2500000)
  })

  it('memakai lineTotal bila tersedia', () => {
    expect(calculateTotals([{ price: 100, qty: 3, lineTotal: 275 }]).subtotal).toBe(275)
  })

  it('mengembalikan nol untuk keranjang kosong', () => {
    const totals = calculateTotals([])
    expect(totals.subtotal).toBe(0)
    expect(totals.dp).toBe(0)
    expect(totals.remaining).toBe(0)
  })
})

describe('computeOrderTotals', () => {
  it('memotong promo lalu membagi DP 50%', () => {
    const totals = computeOrderTotals({ subtotal: 1000000, discount: 250000 })
    expect(totals.discount).toBe(250000)
    expect(totals.total).toBe(750000)
    expect(totals.dp).toBe(375000)
    expect(totals.remaining).toBe(375000)
  })

  it('membatasi potongan pada subtotal', () => {
    const totals = computeOrderTotals({ subtotal: 1000000, discount: 5000000 })
    expect(totals.discount).toBe(1000000)
    expect(totals.total).toBe(0)
  })

  it('mengurangi sisa dengan pelunasan yang sudah diterima', () => {
    const totals = computeOrderTotals({ subtotal: 1000000, settlement: { amount: 300000 } })
    expect(totals.dp).toBe(500000)
    expect(totals.remaining).toBe(200000)
  })

  it('tidak menghasilkan sisa negatif', () => {
    const totals = computeOrderTotals({ subtotal: 1000000, settlement: { amount: 900000 } })
    expect(totals.remaining).toBe(0)
  })
})

describe('orderLineKey', () => {
  it('menggabungkan productId, color, dan capacity', () => {
    expect(orderLineKey({ productId: 'p1', color: 'Merah', capacity: '64' })).toBe('p1-Merah-64')
  })
})
