import { describe, expect, it } from 'vitest'
import { buildPackageFilters, buildPackageGroups, catalogCategoryMeta } from './catalogPage.js'

describe('catalogCategoryMeta', () => {
  it('memetakan kategori ke label & eyebrow grup', () => {
    const meta = catalogCategoryMeta('Wedding Session')
    expect(meta.eyebrow).toBe('PHOTO & VIDEO')
    expect(meta.label).toBe('WEDDING SESSION')
  })

  it('memberi label cadangan untuk kategori tak dikenal', () => {
    expect(catalogCategoryMeta('')).toEqual({ label: 'LAINNYA', eyebrow: 'PAKET LAYANAN' })
  })
})

describe('buildPackageFilters', () => {
  it('selalu memulai dengan filter Semua', () => {
    const filters = buildPackageFilters([])
    expect(filters[0]).toMatchObject({ slug: 'semua', label: 'Semua' })
    expect(filters[0].match({})).toBe(true)
  })

  it('hanya menyertakan grup yang punya produk', () => {
    const slugs = buildPackageFilters([{ category: 'Wedding Session' }]).map((f) => f.slug)
    expect(slugs).toContain('wedding-session')
    expect(slugs).not.toContain('engagement-sangjit')
  })

  it('menambahkan kategori di luar grup standar', () => {
    const slugs = buildPackageFilters([{ category: 'Kategori Baru' }]).map((f) => f.slug)
    expect(slugs).toContain('kategori-baru')
  })
})

describe('buildPackageGroups', () => {
  it('mengelompokkan produk ke grup standar', () => {
    const groups = buildPackageGroups([{ id: 'a', category: 'Wedding Session' }])
    expect(groups.find((group) => group.id === 'wedding-session').products).toHaveLength(1)
  })

  it('membuat grup tambahan untuk kategori tak terdaftar', () => {
    const groups = buildPackageGroups([{ id: 'b', category: 'Kategori Baru' }])
    expect(groups.map((group) => group.id)).toContain('kategori-baru')
  })
})
