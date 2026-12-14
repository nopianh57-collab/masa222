import IconAction from './IconAction.jsx'

// Satu gaya tombol Detail untuk semua tabel dashboard: ikon mata tanpa teks.
// `to` membuat tombol menjadi tautan ke halaman detail penuh; `onClick` untuk aksi biasa.
export default function DetailButton({ onClick, to, label = 'Detail' }) {
  return <IconAction icon="eye" label={label} onClick={onClick} to={to} />
}
