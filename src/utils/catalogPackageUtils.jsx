import { formatProductPrice } from '../data/products.js'

export const FALLBACK_CATALOG_IMAGE =
  '/assets/home/apple-homeview/a/promo_apple_homeview_animated__2tawhzlcoaau_large.jpg'

// Nilai awal formulir: satu paket katalog dengan seluruh kolom kartu.
export const EMPTY_CATALOG_DRAFT = {
  name: '',
  tagline: '',
  category: 'Pre-Wedding Photography',
  duration: 'Max. 6 hours',
  description: '',
  featuresText: '',
  sopText: '',
  price: 0,
  images: [],
}

export const MAX_CATALOG_IMAGES = 10

export function slugifyCatalogPackage(value) {
  const slug = String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return slug || `paket-${Date.now()}`
}

export function toCatalogDraft(pack) {
  if (!pack) return { ...EMPTY_CATALOG_DRAFT, images: [] }
  const images = Array.isArray(pack.images) && pack.images.length ? pack.images : pack.image ? [pack.image] : []
  return {
    name: pack.name ?? '',
    tagline: pack.tagline ?? '',
    category: pack.category ?? EMPTY_CATALOG_DRAFT.category,
    duration: pack.duration ?? '',
    description: pack.description ?? '',
    featuresText: (pack.features ?? []).join('\n'),
    sopText: (pack.sop ?? []).join('\n'),
    price: pack.price ?? 0,
    images,
  }
}

/** Susun daftar gambar kartu dari draft: foto pertama jadi sampul. */
export function catalogImagesFromDraft(draft) {
  const images = (draft.images ?? []).map((src) => String(src ?? '').trim()).filter(Boolean)
  return {
    images: images.slice(0, MAX_CATALOG_IMAGES),
    image: images[0] ?? '',
  }
}

/** Ubah teks area menjadi daftar baris tanpa baris kosong. */
export function toLines(text) {
  return String(text ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

export function buildCatalogDetailSections(detail) {
  const images =
    detail?.images?.length ? detail.images : detail?.image ? [detail.image] : []
  return [
    {
      title: 'Paket katalog',
      items: detail && [
        { label: 'Kategori', value: detail.category || '—' },
        { label: 'Judul kartu', value: detail.tagline || '—' },
        { label: 'Nama paket', value: detail.name || '—' },
        { label: 'Durasi', value: detail.duration || '—' },
        { label: 'Harga', value: formatProductPrice(detail) },
        { label: 'Deskripsi', value: detail.description || '—' },
        {
          label: `Gambar kartu (${images.length})`,
          value: images.length ? (
            <div className="detail-gallery">
              {images.map((src) => (
                <img className="detail-image" key={src} src={src} alt="" />
              ))}
            </div>
          ) : (
            '—'
          ),
        },
      ],
    },
    {
      title: `Isi paket (${detail?.features?.length ?? 0})`,
      items: (detail?.features ?? []).map((feature, index) => ({
        label: String(index + 1).padStart(2, '0'),
        value: feature,
      })),
      empty: 'Belum ada isi paket.',
    },
    {
      title: `SOP kerja (${detail?.sop?.length ?? 0})`,
      items: (detail?.sop ?? []).map((item, index) => ({
        label: String(index + 1).padStart(2, '0'),
        value: item,
      })),
      empty: 'Belum ada SOP kerja.',
    },
  ]
}
