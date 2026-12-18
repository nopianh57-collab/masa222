import { Link } from 'react-router-dom'

// dark meniru theme-dark apple.com: tile hitam dengan teks terang.
// Ukuran/tata letak ditentukan oleh section pembungkusnya (.section--hero / .section--promo).
// linkable=false menjadikan tile banner statis (hero) — tanpa CTA dan tanpa tautan.
// to/ctaLabel dipakai halaman Proyek supaya tile tetap memakai gaya yang sama.
export default function ProductCard({
  product,
  dark = false,
  priority = false,
  linkable = true,
  to,
  ctaLabel = 'Pesan',
  className = '',
}) {
  const href = to ?? '/paket'

  return (
    <article className={`tile${dark ? ' tile--dark' : ''}${className ? ` ${className}` : ''}`}>
      <div className="tile__copy">
        {product.eyebrow && <p className="tile__eyebrow">{product.eyebrow}</p>}
        <h2 className="tile__title">{product.name}</h2>
        <p className="tile__tagline">{product.tagline}</p>
        {linkable && (
          <div className="tile__cta">
            <Link className="link-inline" to={href}>
              {ctaLabel}
            </Link>
          </div>
        )}
      </div>
      <img
        className="tile__media"
        src={product.image}
        alt={`${product.name}, ${product.tagline}`}
        width="1260"
        height="580"
        loading={priority ? 'eager' : 'lazy'}
        fetchpriority={priority ? 'high' : undefined}
      />
      {linkable && (
        /* Meniru a.tile-link apple.com: seluruh area kartu jadi tautan ke detail produk. */
        <Link className="tile__link" to={href} aria-hidden="true" tabIndex={-1} />
      )}
    </article>
  )
}
