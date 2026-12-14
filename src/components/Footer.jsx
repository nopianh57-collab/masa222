import { Link } from 'react-router-dom'
import { BRAND, BUSINESS_NAME, ADMIN_WA_DISPLAY, waLink } from '../data/brand.js'

const columns = [
  {
    title: 'Halaman',
    links: [
      { label: 'Beranda', to: '/' },
      { label: 'Acara', to: '/proyek' },
      { label: 'Paket', to: '/paket' },
      { label: 'Katalog paket', to: '/katalog-paket' },
      { label: 'Linktree', to: '/linktree' },
    ],
  },
  {
    title: 'Akun',
    links: [
      { label: 'Masuk', to: '/login' },
      { label: 'Dashboard', to: '/dashboard' },
      { label: 'Pesanan', to: '/dashboard/orders' },
    ],
  },
  {
    title: 'Kontak',
    links: [
      { label: 'Instagram @masapoto', to: '/', external: 'https://www.instagram.com/masapoto/' },
      { label: `Kontak Admin ${ADMIN_WA_DISPLAY}`, to: '/', external: waLink('Halo Masa Poto, saya ingin bertanya tentang paket photography & videography.') },
      { label: 'Bantuan pemesanan', to: '/paket' },
      { label: 'Cek pesanan', to: '/dashboard/orders' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <p className="footer__note">
          {BUSINESS_NAME} — hadir di momen yang ingin Anda simpan.
        </p>
        <div className="footer__cols">
          {columns.map((col) => (
            <nav key={col.title} className="footer__col" aria-label={col.title}>
              <h2 className="footer__col-title">{col.title}</h2>
              <ul>
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.external ? (
                      <a href={l.external} target="_blank" rel="noreferrer">
                        {l.label}
                      </a>
                    ) : (
                      <Link to={l.to}>{l.label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="footer__legal">
          <p>Copyright © 2026 {BRAND}. Seluruh hak cipta dilindungi.</p>
        </div>
      </div>
    </footer>
  )
}
