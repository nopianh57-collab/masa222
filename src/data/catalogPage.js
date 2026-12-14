import { BRAND_STATEMENT, DEFAULT_PRODUCTS, WORK_SOP } from './products.js'

export const CATALOG_PAGE_ID = 'katalog-paket'

// Urutan kategori mengikuti naskah Creative Rates.
export const CATALOG_CATEGORY_GROUPS = [
  {
    id: 'prewedding-photography',
    eyebrow: 'PHOTOGRAPHY',
    label: 'PRE-WEDDING SESSION',
    categories: ['Pre-Wedding Photography'],
  },
  {
    id: 'prewedding-photo-video',
    eyebrow: 'PHOTOGRAPHY & VIDEOGRAPHY',
    label: 'PRE-WEDDING PHOTO & VIDEO',
    categories: ['Pre-Wedding Photo & Video'],
  },
  {
    id: 'engagement-sangjit',
    eyebrow: 'PHOTOGRAPHY',
    label: 'ENGAGEMENT / SANGJIT',
    categories: ['Engagement / Sangjit'],
  },
  {
    id: 'wedding-session',
    eyebrow: 'PHOTO & VIDEO',
    label: 'WEDDING SESSION',
    categories: ['Wedding Session'],
  },
  {
    id: 'wedding-intimate',
    eyebrow: 'PHOTO & VIDEO',
    label: 'WEDDING INTIMATE',
    categories: ['Wedding Intimate'],
  },
]

export const DEFAULT_CATALOG_PAGE = {
  id: CATALOG_PAGE_ID,
  eyebrow: '',
  title: 'Masa Poto',
  description: BRAND_STATEMENT,
}

// Pilihan kategori pada formulir CRUD paket katalog.
export const CATALOG_CATEGORY_OPTIONS = CATALOG_CATEGORY_GROUPS.flatMap((group) =>
  group.categories.map((category) => ({
    value: category,
    label: group.label,
    eyebrow: group.eyebrow,
  })),
)

/** Label & eyebrow kelompok katalog dari nama kategori sebuah paket. */
export function catalogCategoryMeta(category) {
  const group = CATALOG_CATEGORY_GROUPS.find((item) => item.categories.includes(category))
  return {
    label: group?.label ?? (category || 'LAINNYA'),
    eyebrow: group?.eyebrow ?? 'PAKET LAYANAN',
  }
}

// Cadangan ketika tabel catalog_packages belum terisi atau gagal dimuat.
export const DEFAULT_CATALOG_PACKAGES = DEFAULT_PRODUCTS.map((product, index) => ({
  id: product.id,
  category: product.category ?? '',
  name: product.name ?? '',
  tagline: product.tagline ?? '',
  duration: product.duration ?? '',
  description: product.description ?? '',
  features: product.features ?? [],
  sop: [...WORK_SOP],
  price: Number(product.price) || 0,
  image: product.image ?? '',
  images: product.image ? [product.image] : [],
  sortOrder: index,
}))

/** Bentuk daftar filter kategori dinamis dari produk yang tersedia. */
export function buildPackageFilters(products = []) {
  const seen = new Set()
  const filters = [{ slug: 'semua', label: 'Semua', match: () => true }]

  for (const group of CATALOG_CATEGORY_GROUPS) {
    const hasMatch = products.some((p) => group.categories.includes(p.category))
    if (!hasMatch) continue
    seen.add(group.id)
    filters.push({
      slug: group.id,
      label: group.label,
      match: (p) => group.categories.includes(p.category),
    })
  }

  for (const product of products) {
    const cat = String(product.category ?? '').trim()
    if (!cat) continue
    const alreadyCovered = CATALOG_CATEGORY_GROUPS.some((g) => g.categories.includes(cat))
    if (alreadyCovered) continue
    const slug = cat.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'lainnya'
    if (seen.has(slug)) continue
    seen.add(slug)
    filters.push({
      slug,
      label: cat,
      match: (p) => p.category === cat,
    })
  }

  return filters
}

/** Kelompokkan produk ke grup katalog standar + kategori tambahan secara dinamis. */
export function buildPackageGroups(products = []) {
  const coveredCategories = new Set()
  const groups = []

  for (const group of CATALOG_CATEGORY_GROUPS) {
    group.categories.forEach((c) => coveredCategories.add(c))
    const matched = products.filter((product) => group.categories.includes(product.category))
    if (matched.length > 0) {
      groups.push({ ...group, products: matched })
    }
  }

  const extraByCategory = new Map()
  for (const product of products) {
    const cat = String(product.category ?? '').trim() || 'Lainnya'
    if (coveredCategories.has(cat)) continue
    if (!extraByCategory.has(cat)) extraByCategory.set(cat, [])
    extraByCategory.get(cat).push(product)
  }

  for (const [cat, items] of extraByCategory.entries()) {
    groups.push({
      id: cat.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'lainnya',
      eyebrow: 'PAKET LAYANAN',
      label: cat.toUpperCase(),
      categories: [cat],
      products: items,
    })
  }

  return groups
}
