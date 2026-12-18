import StatusBadge from '../components/StatusBadge.jsx'
import { formatPrice } from '../data/products.js'
import { computeOrderTotals } from '../data/orderTotals.js'
import { todayISO } from './filters.js'

export const ORDER_STATUSES = ['Menunggu', 'Disetujui', 'Selesai', 'Ditolak', 'Dibatalkan']
export const ORDER_PENDING = 'Menunggu'
export const ORDER_APPROVED = 'Disetujui'

// Dihitung saat dipakai, bukan saat modul dimuat, supaya pesanan baru tetap
// memakai tanggal hari ini walau dashboard dibuka melewati tengah malam.
export function todayOrderDate() {
  return todayISO()
}

export function newOrderId() {
  return 'W' + Math.floor(1000000000 + Math.random() * 8999999999)
}

export function createUniqueOrderId(orders) {
  let id = newOrderId()
  while (orders.some((order) => order.id === id)) id = newOrderId()
  return id
}

export function toOrderDraft(order) {
  const c = order?.customer ?? {}
  return order
    ? {
        ...order,
        subtotal: order.subtotal ?? order.total ?? 0,
        promo: {
          code: order.promo?.code ?? '',
          discount: Number(order.promo?.discount) || 0,
        },
        settlement: order.settlement ?? null,
        settlementChat: order.settlementChat ?? [],
        itemsText: (order.items ?? []).join('\n'),
        customer: {
          name: c.name ?? '',
          jenisPengantin: c.jenisPengantin ?? 'Langsung',
          phone: c.phone ?? '',
          email: c.email ?? '',
          instagram: c.instagram ?? '',
          namaAcara: c.namaAcara ?? '',
          jenisAcara: c.jenisAcara ?? 'Wedding',
          tanggalAcara: c.tanggalAcara ?? '',
          city: c.city ?? '',
          address: c.address ?? '',
          alamatRumah: c.alamatRumah ?? '',
          clientId: c.clientId ?? '',
        },
      }
    : {
        id: newOrderId(),
        date: '',
        status: ORDER_PENDING,
        subtotal: 0,
        total: 0,
        promo: { code: '', discount: 0 },
        settlement: null,
        settlementChat: [],
        itemsText: '',
        note: '',
        proof: null,
        customer: {
          name: '',
          jenisPengantin: 'Langsung',
          phone: '',
          email: '',
          instagram: '',
          namaAcara: '',
          jenisAcara: 'Wedding',
          tanggalAcara: '',
          city: '',
          address: '',
          alamatRumah: '',
        },
      }
}

export function describeOrderLine(line) {
  return `${line.name}${line.color ? ` · ${line.color}` : ''}${line.capacity ? ` · ${line.capacity}` : ''}`
}

export function describeOrderAddOn(addOn) {
  return `${addOn.label} × ${addOn.qty} (${formatPrice(addOn.lineTotal ?? addOn.price * addOn.qty)})`
}

export function buildOrderDetailSections(detail, detailWaText) {
  const money = detail
    ? computeOrderTotals({
        subtotal: detail.subtotal ?? detail.total,
        discount: detail.promo?.discount ?? 0,
        settlement: detail.settlement ?? null,
      })
    : null

  return [
    {
      title: 'Data Booking, Pengantin & Acara',
      items: detail && [
        { label: 'ID Booking', value: detail.id || '—' },
        { label: 'Status', value: <StatusBadge status={detail.status} /> },
        { label: 'Tanggal Pesan', value: detail.date || '—' },
        { label: 'Nama Pengantin', value: detail.customer?.name || '—' },
        { label: 'Jenis Pengantin', value: detail.customer?.jenisPengantin || '—' },
        { label: 'Nomor Telepon (WhatsApp)', value: detail.customer?.phone || '—' },
        { label: 'Email', value: detail.customer?.email || '—' },
        { label: 'Instagram', value: detail.customer?.instagram || '—' },
        { label: 'Nama Acara Pernikahan', value: detail.customer?.namaAcara || '—' },
        { label: 'Jenis Acara Pernikahan', value: detail.customer?.jenisAcara || '—' },
        { label: 'Tanggal Acara', value: detail.customer?.tanggalAcara || 'Belum ditentukan' },
        { label: 'Lokasi (Kota)', value: detail.customer?.city || '—' },
        { label: 'Alamat Lengkap / Gedung', value: detail.customer?.address || '—' },
        {
          label: 'Alamat Rumah Pengantin (Pengiriman Cetakan)',
          value: detail.customer?.alamatRumah || '—',
        },
        { label: 'Catatan', value: detail.note || '—' },
      ],
    },
    {
      title: 'Item & pembayaran',
      items: detail && [
        { label: 'Item', value: (detail.items ?? []).join(', ') || '—' },
        { label: 'Subtotal', value: formatPrice(money.subtotal) },
        { label: 'Kode promo', value: detail.promo?.code || '—' },
        { label: 'Potongan promo', value: money.discount > 0 ? `−${formatPrice(money.discount)}` : '—' },
        { label: 'Total setelah promo', value: formatPrice(money.total) },
        { label: 'DP 50%', value: formatPrice(money.dp) },
        { label: 'Pelunasan diterima', value: formatPrice(detail.settlement?.amount ?? 0) },
        { label: 'Sisa pembayaran', value: formatPrice(money.remaining) },
        { label: 'Tanggal pelunasan', value: detail.settlement?.date || '—' },
        { label: 'Bukti transfer DP', value: detail.proof ? 'Tersedia' : 'Belum ada' },
        {
          label: 'Bukti transfer pelunasan',
          value: detail.settlement?.proof ? 'Tersedia' : 'Belum ada',
        },
      ],
    },
    {
      title: 'Riwayat chat pelunasan',
      items: (detail?.settlementChat ?? []).map((entry) => ({
        label: new Date(entry.at).toLocaleString('id-ID'),
        value: `${entry.channel ?? 'WhatsApp'}${entry.by ? ` · ${entry.by}` : ''}${
          entry.amount ? ` · ${formatPrice(entry.amount)}` : ''
        }${entry.text ? ` · ${entry.text}` : ''}`,
      })),
      empty: 'Belum ada chat pelunasan.',
    },
    {
      title: 'Riwayat status',
      items: (detail?.statusLog ?? []).map((entry) => ({
        label: new Date(entry.at).toLocaleString('id-ID'),
        value: `${entry.status}${entry.by ? ` · ${entry.by}` : ''}${entry.reason ? ` · ${entry.reason}` : ''}`,
      })),
      empty: 'Belum ada perubahan status.',
    },
    {
      title: 'Detail chat WhatsApp',
      items: detailWaText
        ? [{ label: 'Pratinjau pesan', value: <pre className="detail-chat">{detailWaText}</pre> }]
        : [],
      empty: 'Template WhatsApp belum tersedia.',
    },
  ]
}
