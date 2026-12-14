// Katalog resmi Masa Poto — photography & videography.
// Nilai `price` adalah rupiah penuh; semua label harga dibentuk dari angka ini.

export const HOME_IMG = '/assets/home'

// Contoh: 1700000 → "IDR. 1.700.000" (bukan "IDR. 1.7").
export function formatMoney(value) {
  const amount = Math.round(Number(value) || 0)
  return `IDR. ${new Intl.NumberFormat('id-ID').format(amount)}`
}

// formatPrice dipakai seluruh halaman. Harga selalu diambil dari angka `price`
// (rupiah penuh) agar label kartu, keranjang, dan DP tidak bisa berbeda; objek
// produk/paket juga boleh diteruskan langsung sebagai nilai.
export function formatPrice(value) {
  if (value && typeof value === 'object') return formatPrice(value.price)
  return formatMoney(value)
}

export function formatProductPrice(product) {
  return formatPrice(product?.price)
}

const FAM = `${HOME_IMG}/cj/fam-gallery`

// Gambar paket memakai dokumentasi acara yang sudah ada.
const BUNDLE_COVER = `${FAM}/07468cfa-470x264.jpg`
const BUNDLE_IMAGE = `${FAM}/5d9f70ce-470x264.jpg`
const BUNDLE_HELLO = `${FAM}/77e9dcc1-470x264.jpg`
const BUNDLE_VIDEO = `${FAM}/b332c4a7-470x264.jpg`
const BUNDLE_GROUP = `${FAM}/c464e100-470x264.jpg`

export const BRAND_STATEMENT = 'Setiap momen berjalan dengan caranya sendiri—membawa sesuatu yang tak selalu bisa dijelaskan. Kami tidak tergesa memahaminya, melainkan tinggal lebih lama di dalamnya, hingga ia menemukan bentuknya sendiri untuk disampaikan. Kami bukan sekadar melihat, kami memahami apa yang ingin diingat.'

export const PAYMENT_SUMMARY = 'DP 50% · pelunasan 3 hari sebelum sesi'

// SOP kerja yang ditampilkan langsung di kartu katalog.
export const WORK_SOP = [
  'DP 50% diterima, lalu tanggal sesi dikunci.',
  'Concept & meeting setelah DP dikonfirmasi.',
  'Pelunasan 3 hari sebelum pengambilan gambar.',
  'Editing foto & video maksimal 2 minggu.',
  'Revisi video 1 kali untuk kesalahan minor.',
  'Produksi album maksimal 1 bulan.',
]

// Filter katalog dipakai halaman /paket dan /katalog-paket agar labelnya sama.
export const PACKAGE_FILTERS = [
  { slug: 'semua', label: 'Semua', match: () => true },
  { slug: 'prewedding-photo', label: 'Pre-Wedding Photo', match: (p) => p.category === 'Pre-Wedding Photography' },
  { slug: 'prewedding-av', label: 'Pre-Wedding Photo & Video', match: (p) => p.category === 'Pre-Wedding Photo & Video' },
  { slug: 'engagement', label: 'Engagement / Sangjit', match: (p) => p.category === 'Engagement / Sangjit' },
  { slug: 'wedding', label: 'Wedding', match: (p) => p.category === 'Wedding Session' },
  { slug: 'intimate', label: 'Wedding Intimate', match: (p) => p.category === 'Wedding Intimate' },
]

// Alur pemesanan yang dipakai di halaman paket.
export const SOP_STEPS = [
  {
    title: 'Pilih paket & bayar DP 50%.',
    text: 'Tanggal pengambilan gambar akan kami kunci setelah pembayaran awal sebesar 50% diterima.',
  },
  {
    title: 'Konsep & meeting.',
    text: 'Pengembangan ide dimulai setelah DP diterima. Diskusi dilakukan kolaboratif, daring maupun luring, sesuai kesepakatan.',
  },
  {
    title: 'Sesi pengambilan gambar.',
    text: 'Pelunasan wajib diterima 3 hari sebelum tanggal sesi. Tanpa pelunasan, kami berhak membatalkan sesi.',
  },
  {
    title: 'Editing & produksi.',
    text: 'Foto dan video selesai maksimal 2 minggu, album maksimal 1 bulan. Revisi video hanya satu kali untuk kesalahan minor.',
  },
]

// Syarat dan detail lain mengikuti naskah Creative Rates Masa Poto.
export const PAYMENT_TERMS = [
  'Tanggal pengambilan gambar akan kami kunci setelah pembayaran awal sebesar 50% diterima.',
  'Pelunasan wajib diterima oleh pihak Masa Poto 3 hari sebelum tanggal pengambilan gambar.',
  'Apabila pelunasan belum diterima hingga batas waktu tersebut, pihak Masa Poto berhak membatalkan sesi pengambilan gambar.',
  'Uang muka yang telah dibayarkan bersifat non-refundable apabila terjadi pembatalan sepihak atau kegagalan pelunasan.',
  'Jika terjadi perubahan tanggal pengambilan gambar di kemudian hari, kewajiban pelunasan tetap merujuk pada jadwal awal yang telah ditentukan.',
]

export const CONCEPT_TERMS =
  'Proses pengembangan ide dan konsep akan dimulai setelah pembayaran awal sebesar 50% (DP) dari total nilai kerja sama diterima. Pembahasan konsep secara lebih detail dilakukan setelah pembayaran tersebut dikonfirmasi. Selanjutnya, proses diskusi dan pengembangan dilakukan secara kolaboratif untuk memastikan hasil sesuai kebutuhan. Sesi meeting dijadwalkan berdasarkan kesepakatan bersama, baik secara daring maupun luring.'

export const PRODUCTION_TERMS =
  'Tahap produksi dan editing foto serta video maksimal 2 minggu. Jika ada permintaan khusus untuk musik dalam video, sampaikan pada kami menjelang sesi photoshoot. Untuk video berlaku 1 kali revisi untuk kesalahan minor dan tidak diperkenankan revisi mayor yang mengakibatkan editing ulang dari awal. Tahap produksi album maksimal 1 bulan.'
export const ADD_ONS = [
  {
    id: 'extra-hours-photo',
    label: 'Tambahan waktu photo',
    price: 400_000,
    unit: 'Jam',
    detail: `${formatPrice(400_000)} / Jam`,
  },
  {
    id: 'extra-hours-photo-video',
    label: 'Tambahan waktu photo & video',
    price: 600_000,
    unit: 'Jam',
    detail: `${formatPrice(600_000)} / Jam`,
  },
]

// State kosong untuk form checkout; dipakai ulang setelah pesanan dibuat.
export function createAddOnState() {
  return ADD_ONS.map(({ id, label, price }) => ({ id, label, price, qty: 0 }))
}

export const DEFAULT_PRODUCTS = [
  {
    id: 'prewedding-photo-half', name: 'PRE-WEDDING PHOTO · HALF DAY', eyebrow: 'Pre-Wedding Session', tagline: 'Half Day Session', duration: 'Max. 6 hours', description: 'Sesi pre-wedding fotografi setengah hari dengan konsultasi konsep dan moodboard.', features: ['1 Photographer', '1 Assist', '2 Location', '1 or 2 Looks (Outfit)', 'Concept consultation / moodboard', 'All edited selected & all RAW in JPEG via GDrive'], price: 2500000, priceLabel: 'Rp.2.500.000', currency: 'IDR', category: 'Pre-Wedding Photography', stock: 20, image: BUNDLE_COVER, hero: BUNDLE_COVER, colors: [], capacities: [], highlights: [], gallery: [], accessories: []
  },
  {
    id: 'prewedding-photo-one', name: 'PRE-WEDDING PHOTO · ONE DAY', eyebrow: 'Pre-Wedding Session', tagline: 'One Day Session', duration: 'Max. 10 hours', description: 'Sesi pre-wedding fotografi seharian penuh dengan dua lokasi dan hingga tiga look.', features: ['1 Photographer', '1 Assist', '2 Location', '1 or 3 Looks (Outfit)', 'Concept consultation / moodboard', 'All edited selected & all RAW in JPEG via GDrive'], price: 3000000, priceLabel: 'Rp.3.000.000', currency: 'IDR', category: 'Pre-Wedding Photography', stock: 20, image: BUNDLE_IMAGE, hero: BUNDLE_IMAGE, colors: [], capacities: [], highlights: [], gallery: [], accessories: []
  },
  {
    id: 'prewedding-av-half', name: 'PRE-WEDDING PHOTO & VIDEO · HALF DAY', eyebrow: 'Pre-Wedding Session', tagline: 'Half Day Session', duration: 'Max. 6 hours', description: 'Sesi fotografi dan videografi setengah hari lengkap dengan teaser dan clip film pendek.', features: ['1 Photographer + 1 Videographer', '1 Assist', '2 Location', '1 or 2 Looks (Outfit)', 'Concept consultation / moodboard', 'All edited selected & all RAW in JPEG via GDrive', '1-2 minutes clip + 30-60 second teaser video'], price: 3500000, priceLabel: 'Rp.3.500.000', currency: 'IDR', category: 'Pre-Wedding Photo & Video', stock: 15, image: BUNDLE_VIDEO, hero: BUNDLE_VIDEO, colors: [], capacities: [], highlights: [], gallery: [], accessories: []
  },
  {
    id: 'prewedding-av-one', name: 'PRE-WEDDING PHOTO & VIDEO · ONE DAY', eyebrow: 'Pre-Wedding Session', tagline: 'One Day Session', duration: 'Max. 10 hours', description: 'Sesi fotografi dan videografi seharian penuh dengan dua lokasi dan hingga tiga look.', features: ['1 Photographer + 1 Videographer', '1 Assist', '2 Location', '1 or 3 Looks (Outfit)', 'Concept consultation / moodboard', 'All edited selected & all RAW in JPEG via GDrive', '1-3 minutes clip + 30-60 second teaser video'], price: 4000000, priceLabel: 'Rp.4.000.000', currency: 'IDR', category: 'Pre-Wedding Photo & Video', stock: 15, image: BUNDLE_HELLO, hero: BUNDLE_HELLO, colors: [], capacities: [], highlights: [], gallery: [], accessories: []
  },
  {
    id: 'engagement-gold', name: 'ENGAGEMENT GOLD', eyebrow: 'Engagement / Sangjit', tagline: 'Gold Package', duration: 'Max. 5 hours', description: 'Paket fotografi engagement atau sangjit untuk dokumentasi hangat dalam satu sesi.', features: ['1 Photographer', 'All edited selected & all RAW in JPEG via GDrive'], price: 1500000, priceLabel: 'Rp.1.500.000', currency: 'IDR', category: 'Engagement / Sangjit', stock: 20, image: BUNDLE_COVER, hero: BUNDLE_COVER, colors: [], capacities: [], highlights: [], gallery: [], accessories: []
  },
  {
    id: 'engagement-platinum', name: 'ENGAGEMENT PLATINUM', eyebrow: 'Engagement / Sangjit', tagline: 'Platinum Package', duration: 'Max. 5 hours', description: 'Paket fotografi dan videografi engagement atau sangjit dengan teaser video.', features: ['1 Photographer', '1 Videographer', '1 Minute teaser video', 'All edited selected & all RAW in JPEG via GDrive'], price: 2500000, priceLabel: 'Rp.2.500.000', currency: 'IDR', category: 'Engagement / Sangjit', stock: 15, image: BUNDLE_GROUP, hero: BUNDLE_GROUP, colors: [], capacities: [], highlights: [], gallery: [], accessories: []
  },
  {
    id: 'wedding-silver', name: 'WEDDING SILVER', eyebrow: 'Wedding Session', tagline: 'Silver Package', duration: 'Max. 8 hours', description: 'Paket wedding half day dengan dokumentasi foto, konsultasi konsep, dan album kolase.', features: ['1 Photographer', '1 Assist', 'Concept consultation / moodboard', 'All edited selected & all RAW in JPEG via GDrive', '10 sheet album collage'], price: 3000000, priceLabel: 'Rp.3.000.000', currency: 'IDR', category: 'Wedding Session', stock: 10, image: BUNDLE_COVER, hero: BUNDLE_COVER, colors: [], capacities: [], highlights: [], gallery: [], accessories: []
  },
  {
    id: 'wedding-standard', name: 'WEDDING STANDARD', eyebrow: 'Wedding Session', tagline: 'Standard Package', duration: 'Max. 8 hours', description: 'Paket dokumentasi wedding half day dengan dua fotografer dan satu videografer.', features: ['2 Photographer', '1 Videographer', 'Concept consultation / moodboard', 'All edited selected & all RAW in JPEG via GDrive', '10 sheet album collage', '2-3 minutes clip + 1 minute teaser video'], price: 5500000, priceLabel: 'Rp.5.500.000', currency: 'IDR', category: 'Wedding Session', stock: 10, image: BUNDLE_VIDEO, hero: BUNDLE_VIDEO, colors: [], capacities: [], highlights: [], gallery: [], accessories: [], featured: true
  },
  {
    id: 'wedding-premium', name: 'WEDDING PREMIUM', eyebrow: 'Wedding Session', tagline: 'Premium Package', duration: 'Max. 8 hours', description: 'Paket wedding lengkap dengan tim besar, album, flashdisk, SDE, mini studio, dan frame.', features: ['2 Photographer + 1 Assist', '2 Videographer', 'Concept consultation / moodboard', 'All edited selected & all RAW in JPEG via GDrive', '15 sheet album collage', '64GB Flashdisk', '100 edited photos (SDE)', '1 minute akad video (SDE)', '2-5 minutes clip + 1 minute teaser video', '1 Photo Frame 40x60', 'Mini Studio 8x6 m'], price: 8000000, priceLabel: 'Rp.8.000.000', currency: 'IDR', category: 'Wedding Session', stock: 8, image: BUNDLE_GROUP, hero: BUNDLE_GROUP, colors: [], capacities: [], highlights: [], gallery: [], accessories: [], featured: true
  },
  {
    id: 'wedding-intimate-gold', name: 'WEDDING INTIMATE GOLD', eyebrow: 'Wedding Intimate', tagline: 'Gold Package', duration: 'Max. 5 hours', description: 'Paket dokumentasi intimate wedding dengan satu fotografer dan album kolase.', features: ['1 Photographer', 'Concept consultation / moodboard', 'All edited selected & all RAW in JPEG via GDrive', '10 sheet album collage'], price: 2500000, priceLabel: 'Rp.2.500.000', currency: 'IDR', category: 'Wedding Intimate', stock: 15, image: BUNDLE_COVER, hero: BUNDLE_COVER, colors: [], capacities: [], highlights: [], gallery: [], accessories: []
  },
  {
    id: 'wedding-intimate-silver', name: 'WEDDING INTIMATE SILVER', eyebrow: 'Wedding Intimate', tagline: 'Silver Package', duration: 'Max. 5 hours', description: 'Paket intimate wedding dengan satu fotografer, satu videografer, album, dan teaser video.', features: ['1 Photographer', '1 Videographer', 'Concept consultation / moodboard', 'All edited selected & all RAW in JPEG via GDrive', '10 sheet album collage', '2 Minute teaser video'], price: 3500000, priceLabel: 'Rp.3.500.000', currency: 'IDR', category: 'Wedding Intimate', stock: 15, image: BUNDLE_HELLO, hero: BUNDLE_HELLO, colors: [], capacities: [], highlights: [], gallery: [], accessories: []
  },
]

export const PACKAGE_IDS = DEFAULT_PRODUCTS.map((product) => product.id)
