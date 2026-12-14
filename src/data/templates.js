import { ADMIN_WA_DISPLAY, BUSINESS_NAME } from './brand.js'
import { formatPrice } from './products.js'
import { computeOrderTotals } from './orderTotals.js'
import { PUBLIC_PATHS } from '../routes/paths.js'

// Jenis template: catatan invoice, pesan WhatsApp pesanan, dan pesan WhatsApp
// lead (share katalog/paket). Placeholder memakai penulisan {{nama}}.
// Naikkan angka ini bila teks bawaan berubah agar data lama diperbarui.
export const TEMPLATE_VERSION = 3
export const TEMPLATE_TYPES = [
  { value: 'invoice', label: 'Catatan invoice' },
  { value: 'whatsapp', label: 'Pesan WhatsApp' },
  { value: 'lead', label: 'Pesan WhatsApp lead' },
]

// URL publik dibangun saat dipakai agar ikut mengikuti origin yang berjalan.
function publicUrl(path) {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${path}`
  }
  return path
}

export const DEFAULT_TEMPLATES = [
  {
    id: 'catatan-invoice-standar',
    type: 'invoice',
    title: 'Catatan invoice standar',
    body: 'Terima kasih telah memesan {{paket}} bersama {{atas_nama}}. DP 50% ({{dp}}) sudah kami terima. Pelunasan {{pelunasan}} dilakukan 3 hari sebelum sesi. Mohon konfirmasi jika ada perubahan lokasi atau jadwal.',
    isDefault: true,
  },
  {
    id: 'wa-konfirmasi-pesanan',
    type: 'whatsapp',
    title: 'Konfirmasi pesanan',
    body: 'Halo {{nama}}, pesanan {{id}} untuk {{paket}} sudah kami terima. Total {{total}}, dengan DP {{dp}} dan pelunasan {{pelunasan}} (H-3). Lokasi acara: {{lokasi}}. Terima kasih, {{atas_nama}} — {{wa}}.',
    isDefault: true,
  },
  {
    id: 'wa-pengingat-pelunasan',
    type: 'whatsapp',
    title: 'Pengingat pelunasan H-3',
    body: 'Halo {{nama}}, mengingatkan pelunasan {{pelunasan}} untuk pesanan {{id}} ({{paket}}) maksimal H-3. Rekening {{bank}} {{rekening}} a.n. {{atas_nama}}. Terima kasih.',
    isDefault: false,
  },
  {
    id: 'lead-share-katalog-paket',
    type: 'lead',
    title: 'Share katalog paket',
    body: 'Halo {{nama}}, terima kasih sudah menghubungi {{atas_nama}}. Berikut katalog paket foto & video kami: {{katalog}} . Silakan pilih paket yang sesuai, lalu balas chat ini untuk konsultasi jadwal. Salam, {{wa}}.',
    isDefault: true,
  },
  {
    id: 'lead-share-paket-publik',
    type: 'lead',
    title: 'Share paket publik',
    body: 'Halo {{nama}}, ini halaman paket publik kami: {{link_paket}} . Semua paket bisa dipesan langsung dari halaman tersebut. Bila butuh rekomendasi untuk {{kategori}} di {{lokasi}} ({{tanggal}}), balas chat ini ya. Salam, {{wa}}.',
    isDefault: false,
  },
  {
    id: 'lead-perkenalan',
    type: 'lead',
    title: 'Perkenalan & tanya kebutuhan',
    body: 'Halo {{nama}}, saya dari {{atas_nama}}. Terima kasih sudah menghubungi kami. Boleh dibagikan detail acaranya (kategori, tanggal, dan lokasi) agar kami bisa merekomendasikan paket yang paling sesuai? — {{wa_admin}}.',
    isDefault: false,
  },
  {
    id: 'lead-follow-up',
    type: 'lead',
    title: 'Follow-up lead',
    body: 'Halo {{nama}}, kami ingin menindaklanjuti pertanyaan Anda untuk {{kategori}} di {{lokasi}} ({{tanggal}}). Apakah ada yang bisa kami bantu? Kami siap membantu memilih paket foto & video yang sesuai. — {{atas_nama}}',
    isDefault: false,
  },
  {
    id: 'lead-penawaran-paket',
    type: 'lead',
    title: 'Penawaran paket & promo',
    body: 'Halo {{nama}}, berikut penawaran paket untuk acara {{kategori}} Anda. Silakan lihat katalog paket di {{katalog}} dan halaman pemesanan {{link_paket}} . Bila ada paket yang cocok, balas chat ini agar kami bantu kunci jadwalnya. — {{atas_nama}}',
    isDefault: false,
  },
  {
    id: 'lead-konfirmasi-jadwal',
    type: 'lead',
    title: 'Konfirmasi jadwal',
    body: 'Halo {{nama}}, jadwal {{kategori}} pada {{tanggal}} di {{lokasi}} sudah kami catat. Mohon konfirmasi kesediaan waktunya, lalu kami lanjutkan proses pemesanan. Terima kasih. — {{atas_nama}}',
    isDefault: false,
  },
  {
    id: 'lead-terima-kasih',
    type: 'lead',
    title: 'Ucapan terima kasih (deal)',
    body: 'Halo {{nama}}, terima kasih telah mempercayakan momen {{kategori}} Anda kepada {{atas_nama}}. Kami akan menghubungi kembali menjelang hari acara untuk detail teknis. Sampai jumpa di {{tanggal}}!',
    isDefault: false,
  },
  {
    id: 'lead-form-konsultasi',
    type: 'lead',
    title: 'Kirim form konsultasi',
    body: 'Halo {{nama}}, agar data acara Anda lebih lengkap, silakan isi form konsultasi berikut: {{form}} . Setelah terkirim, tim kami akan segera menghubungi Anda. Terima kasih. — {{atas_nama}}',
    isDefault: false,
  },
]

export function currentTemplates(saved) {
  const stored = saved?.templates
  if (!Array.isArray(stored)) return DEFAULT_TEMPLATES
  if (saved?.templateVersion === TEMPLATE_VERSION) return stored

  // Teks bawaan diperbarui; template buatan admin tetap dipertahankan.
  const defaultIds = new Set(DEFAULT_TEMPLATES.map((template) => template.id))
  const custom = stored.filter((template) => !defaultIds.has(template.id))
  return [...DEFAULT_TEMPLATES, ...custom]
}

export function templatesOfType(templates, type) {
  return (templates ?? []).filter((template) => template.type === type)
}

// Template default dipakai bila pesanan tidak memilih template tertentu.
export function defaultTemplate(templates, type) {
  const list = templatesOfType(templates, type)
  return list.find((template) => template.isDefault) ?? list[0] ?? null
}

export function renderTemplate(body, context) {
  return String(body ?? '').replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key) => context[key] ?? '')
}

export function buildTemplateContext(order, settings = {}) {
  const money = computeOrderTotals({
    subtotal: order?.subtotal ?? order?.total,
    discount: order?.promo?.discount ?? 0,
    settlement: order?.settlement ?? null,
  })
  const bank = settings.bank ?? {}
  // Saat form masih terbuka, item ada di itemsText; setelah disimpan ada di items.
  const items =
    order?.itemsText != null
      ? String(order.itemsText)
          .split('\n')
          .map((item) => item.trim())
          .filter(Boolean)
      : Array.isArray(order?.items)
        ? order.items
        : []

  return {
    id: order?.id ?? '',
    nama: order?.customer?.name || 'Pelanggan',
    paket: items.join(', ') || BUSINESS_NAME,
    tanggal: order?.date ?? '',
    lokasi: [order?.customer?.address, order?.customer?.city].filter(Boolean).join(', '),
    total: formatPrice(money.total),
    dp: formatPrice(money.dp),
    pelunasan: formatPrice(money.remaining),
    catatan: order?.note ?? '',
    bank: bank.bankName ?? '',
    rekening: bank.accountNumber ?? '',
    atas_nama: bank.accountHolder ?? BUSINESS_NAME,
    wa: ADMIN_WA_DISPLAY,
    kategori: '',
    katalog: publicUrl(PUBLIC_PATHS.catalog),
    link_paket: publicUrl(PUBLIC_PATHS.packages),
    form: publicUrl(PUBLIC_PATHS.publicLeadForm),
  }
}

// Konteks untuk template pesan WhatsApp lead (share katalog & paket publik).
export function buildLeadTemplateContext(lead, settings = {}) {
  return {
    nama: lead?.name || 'Bapak/Ibu',
    wa: lead?.whatsapp ?? '',
    kategori: lead?.event_category ?? '',
    lokasi: lead?.event_location ?? '',
    tanggal: lead?.event_date ?? '',
    katalog: publicUrl(PUBLIC_PATHS.catalog),
    link_paket: publicUrl(PUBLIC_PATHS.packages),
    form: publicUrl(PUBLIC_PATHS.publicLeadForm),
    atas_nama: settings?.bank?.accountHolder ?? BUSINESS_NAME,
    wa_admin: ADMIN_WA_DISPLAY,
  }
}
