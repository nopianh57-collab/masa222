// Portofolio proyek — dipakai halaman Proyek (bukan katalog pemesanan).
// Gambar memakai aset dokumentasi yang sudah ada, dipetakan ke paket Masa Poto.

import { DEFAULT_PRODUCTS } from './products.js'

const byId = (id) => DEFAULT_PRODUCTS.find((product) => product.id === id)
const cover = (id) => byId(id)?.hero || byId(id)?.image
const frames = (id, count = 4) => (byId(id)?.gallery ?? []).slice(0, count).map((shot) => shot.image)

export const DEFAULT_PROJECTS = [
  {
    id: 'wedding-taman-mawar',
    name: 'Wedding Taman Mawar',
    category: 'Wedding Session',
    year: '2026',
    location: 'Bandung',
    summary: 'Dokumentasi wedding di taman bunga dengan tim foto dan video.',
    story:
      'Fotografer dan videografer tiba sebelum resepsi dimulai. Konsep dan moodboard disepakati lebih awal, sehingga setiap momen tercatat dengan cara yang sesuai untuk pasangan.',
    details: ['2 Photographer', '1 Videographer', '10 sheet album collage'],
    image: cover('wedding-standard'),
    gallery: frames('wedding-standard'),
  },
  {
    id: 'syukuran-keluarga',
    name: 'Syukuran Keluarga',
    category: 'Wedding Intimate',
    year: '2026',
    location: 'Jakarta',
    summary: 'Sesi foto keluarga yang hangat untuk momen syukuran.',
    story:
      'Sesi berlangsung santai di halaman rumah. Fotografer menangkap interaksi tiga generasi, sementara hasil edit dan file RAW dikirim lewat GDrive.',
    details: ['1 Photographer', 'Concept consultation', 'All edited selected & RAW'],
    image: cover('wedding-intimate-gold'),
    gallery: frames('wedding-intimate-gold'),
  },
  {
    id: 'open-house-studio',
    name: 'Open House Studio',
    category: 'Pre-Wedding Photography',
    year: '2025',
    location: 'Yogyakarta',
    summary: 'Sesi pre-wedding di studio dengan konsep yang natural.',
    story:
      'Konsultasi konsep dilakukan sebelum sesi. Dua lokasi dan dua look dipakai bergantian agar setiap foto punya suasana berbeda tanpa terasa dipaksakan.',
    details: ['1 Photographer', '1 Assist', '2 Location', '1 or 2 Looks'],
    image: cover('prewedding-photo-half'),
    gallery: frames('prewedding-photo-half'),
  },
  {
    id: 'ulang-tahun-cetak-langsung',
    name: 'Ulang Tahun Keluarga',
    category: 'Wedding Intimate',
    year: '2026',
    location: 'Surabaya',
    summary: 'Dokumentasi ulang tahun bersama orang-orang terdekat.',
    story:
      'Fotografer menemani acara dari awal sampai akhir. Foto terpilih diedit, sementara seluruh file RAW tetap diserahkan dalam bentuk JPEG melalui GDrive.',
    details: ['1 Photographer', 'All edited selected & RAW', 'Max. 5 hours'],
    image: cover('wedding-intimate-silver'),
    gallery: frames('wedding-intimate-silver'),
  },
  {
    id: 'pesta-tema-bunga',
    name: 'Pre-Wedding Tema Bunga',
    category: 'Pre-Wedding Photo & Video',
    year: '2025',
    location: 'Semarang',
    summary: 'Sesi foto dan film pendek pre-wedding dengan nuansa bunga.',
    story:
      'Satu fotografer dan satu videografer bekerja bersama sepanjang sesi. Hasilnya berupa foto edit, file RAW, clip 1-2 menit, dan teaser 30-60 detik.',
    details: ['1 Photographer + 1 Videographer', '1-2 minutes clip', '30-60 second teaser'],
    image: cover('prewedding-av-half'),
    gallery: frames('prewedding-av-half'),
  },
  {
    id: 'arsip-foto-digital',
    name: 'Arsip Foto Digital',
    category: 'Pre-Wedding Photography',
    year: '2026',
    location: 'Tangerang',
    summary: 'Seluruh foto sesi diserahkan rapi dalam bentuk digital.',
    story:
      'Setelah sesi seharian, foto terpilih diedit dan seluruh RAW dikonversi ke JPEG. Semua arsip dikirim lewat GDrive agar mudah diakses kapan saja.',
    details: ['All edited selected', 'All RAW in JPEG', 'GDrive delivery'],
    image: cover('prewedding-photo-one'),
    gallery: frames('prewedding-photo-one'),
  },
  {
    id: 'voucher-ulang-tahun',
    name: 'Paket Acara Keluarga',
    category: 'Wedding Session',
    year: '2025',
    location: 'Malang',
    summary: 'Dokumentasi foto dan video untuk perayaan keluarga besar.',
    story:
      'Tim foto dan video mendokumentasikan rangkaian acara dari persiapan hingga penutup. Album kolase dan clip pendek menjadi ringkasan yang mudah dibagikan.',
    details: ['2 Photographer', '1 Videographer', '2-3 minutes clip'],
    image: cover('wedding-standard'),
    gallery: frames('wedding-standard'),
  },
  {
    id: 'wisuda-sekolah',
    name: 'Wisuda Sekolah',
    category: 'Pre-Wedding Photography',
    year: '2026',
    location: 'Yogyakarta',
    summary: 'Dokumentasi wisuda dengan pendekatan foto yang natural.',
    story:
      'Fotografer dan asisten menemani sesi foto bersama keluarga. Konsep dibahas sebelumnya agar hasilnya tetap terasa personal, bukan sekadar dokumentasi seremonial.',
    details: ['1 Photographer', '1 Assist', 'Concept consultation'],
    image: cover('prewedding-photo-half'),
    gallery: frames('prewedding-photo-half', 3),
  },
  {
    id: 'gathering-kantor',
    name: 'Gathering Kantor',
    category: 'Engagement / Sangjit',
    year: '2026',
    location: 'Jakarta',
    summary: 'Dokumentasi foto dan teaser untuk acara perusahaan.',
    story:
      'Fotografer dan videografer mengikuti rangkaian acara, lalu menyiapkan satu video teaser singkat. Template dan warna perusahaan menjadi acuan dalam proses editing.',
    details: ['1 Photographer', '1 Videographer', '1 minute teaser'],
    image: cover('engagement-platinum'),
    gallery: frames('engagement-platinum', 3),
  },
  {
    id: 'night-wedding-session',
    name: 'Night Wedding Session',
    category: 'Wedding Session',
    year: '2025',
    location: 'Surabaya',
    summary: 'Dokumentasi resepsi malam dengan tim foto dan video lengkap.',
    story:
      'Dua fotografer dan dua videografer membagi area acara. Clip utama, teaser, SDE, album, dan mini studio disiapkan sesuai paket premium.',
    details: ['2 Photographer + 1 Assist', '2 Videographer', '2-5 minutes clip'],
    image: cover('wedding-premium'),
    gallery: frames('wedding-premium', 3),
  },
  {
    id: 'lamaran-taman',
    name: 'Lamaran Taman',
    category: 'Engagement / Sangjit',
    year: '2026',
    location: 'Bandung',
    summary: 'Momen lamaran didokumentasikan dengan nuansa taman yang hangat.',
    story:
      'Sesi foto berlangsung di taman dengan latar bunga. Foto terpilih diedit, sementara file RAW dikirim kembali dalam format JPEG lewat GDrive.',
    details: ['1 Photographer', 'All edited selected & RAW', 'Max. 5 hours'],
    image: cover('engagement-gold'),
    gallery: frames('engagement-gold', 3),
  },
  {
    id: 'anniversary-keluarga',
    name: 'Anniversary Keluarga',
    category: 'Wedding Intimate',
    year: '2025',
    location: 'Tangerang',
    summary: 'Dokumentasi anniversary keluarga dalam sesi yang ringkas.',
    story:
      'Satu fotografer dan satu videografer menangkap momen bersama keluarga. Hasilnya berupa album kolase dan teaser dua menit yang bisa langsung dibagikan.',
    details: ['1 Photographer', '1 Videographer', '2 Minute teaser video'],
    image: cover('wedding-intimate-silver'),
    gallery: frames('wedding-intimate-silver', 3),
  },
]

// Data proyek siap dipakai komponen tile (judul, keterangan, dan gambar).
export function toProjectTile(project) {
  return {
    ...project,
    eyebrow: project.category,
    tagline: project.summary,
  }
}
