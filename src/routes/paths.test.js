import { describe, expect, it } from 'vitest'
import { dashboardModalBackgroundPath, isDashboardModalPath } from './paths.js'

describe('isDashboardModalPath', () => {
  it.each([
    '/dashboard/orders/baru',
    '/dashboard/leads/baru',
    '/dashboard/klien/baru',
    '/dashboard/keuangan/pengeluaran/baru',
    '/dashboard/promo/baru',
    '/dashboard/paket/baru',
    '/dashboard/katalog-paket/baru',
    '/dashboard/proyek/baru',
    '/dashboard/link-acara/baru',
    '/dashboard/templates/baru',
    '/dashboard/orders/order-1',
    '/dashboard/leads/lead-1',
    '/dashboard/klien/client-1',
    '/dashboard/keuangan/pemasukan/income-1',
    '/dashboard/keuangan/pengeluaran/expense-1',
    '/dashboard/promo/promo-1',
    '/dashboard/paket/package-1',
    '/dashboard/katalog-paket/package-1',
    '/dashboard/proyek/project-1',
    '/dashboard/templates/template-1',
    '/dashboard/orders/order-1/ubah',
    '/dashboard/orders/order-1/invoice/ubah',
    '/dashboard/link-acara/event-1/ubah',
    '/dashboard/keuangan/pengeluaran/expense-1/ubah',
  ])('menampilkan %s sebagai modal', (pathname) => {
    expect(isDashboardModalPath(pathname)).toBe(true)
  })

  it.each([
    '/dashboard/proyek',
    '/dashboard/orders/order-1/invoice',
    '/proyek/project-1',
  ])('tidak menampilkan %s sebagai modal', (pathname) => {
    expect(isDashboardModalPath(pathname)).toBe(false)
  })

  it.each([
    ['/dashboard/klien/baru', '/dashboard/klien'],
    ['/dashboard/keuangan/pemasukan/income-1', '/dashboard/keuangan'],
    ['/dashboard/proyek/project-1/ubah', '/dashboard/proyek'],
  ])('memilih daftar latar untuk %s', (pathname, expected) => {
    expect(dashboardModalBackgroundPath(pathname)).toBe(expected)
  })
})