import Icon from './Icon.jsx'

const STAT_ICON_RULES = [
  [/klien|pengantin|pelanggan|pengguna/, 'users'],
  [/keuangan|nilai|pembayaran|tagihan|pelunasan|dp diterima|pengeluaran|pemasukan/, 'wallet'],
  [/pesan|booking|invoice|order/, 'bag'],
  [/acara|proyek/, 'film'],
  [/tanggal|tahun|bulan|minggu|hari/, 'calendar'],
  [/paket|produk|katalog/, 'box'],
  [/promo|kategori|diskon/, 'tag'],
  [/template|chat/, 'message'],
  [/lead|aktif|notifikasi|filter/, 'filter'],
  [/menunggu|disetujui|selesai|ditolak|dibatalkan/, 'check'],
]

function iconForStat(label) {
  const normalizedLabel = label.toLowerCase()
  return STAT_ICON_RULES.find(([pattern]) => pattern.test(normalizedLabel))?.[1] ?? 'grid'
}

// Ringkasan ringkas. Item: { label, value } — nilai boleh berupa node React.
export default function MiniStats({ label, items = [], className = '' }) {
  return (
    <div className={`mini-stats ${className}`.trim()} aria-label={label}>
      {items.map((item) => (
        <div className="mini-stat" key={item.label}>
          <div className="mini-stat__heading">
            <span>{item.label}</span>
            <Icon className="mini-stat__icon" name={item.icon ?? iconForStat(item.label)} size={16} />
          </div>
          <strong>{item.value ?? '—'}</strong>
        </div>
      ))}
    </div>
  )
}
