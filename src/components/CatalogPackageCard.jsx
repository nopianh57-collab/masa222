import { useState } from 'react'
import { formatProductPrice } from '../data/products.js'
import Icon from './Icon.jsx'
import CatalogGalleryLightbox from './catalog/CatalogGalleryLightbox.jsx'

// Kartu katalog read-only: nama paket sesuai naskah rates, isi paket lengkap,
// dan SOP per paket ditampilkan langsung di kartu.
// `actions` (opsional) hanya dipakai dashboard untuk tombol CRUD.
export default function CatalogPackageCard({ product, category, className = '', actions }) {
  const [viewing, setViewing] = useState(false)
  const sop = product.sop ?? []
  const images = product.images?.length
    ? product.images
    : product.image
      ? [product.image]
      : []

  return (
    <article
      className={`catalog-card${className ? ` ${className}` : ''}`}
      id={product.id}
    >
      <div className="catalog-card__media">
        <div className="catalog-card__img" data-count={images.length}>
          {images.map((src, index) => (
            <img
              key={`${index}-${String(src).slice(-24)}`}
              src={src}
              alt={`${product.tagline} — ${product.name} ${index + 1}`}
              loading="lazy"
            />
          ))}
        </div>
        {images.length > 0 && (
          <button
            type="button"
            className="catalog-card__view"
            onClick={() => setViewing(true)}
          >
            <Icon name="eye" size={14} />
            Lihat
          </button>
        )}
        {images.length > 1 && (
          <span className="catalog-card__count" aria-hidden="true">
            {images.length} foto · geser
          </span>
        )}
      </div>
      <div className="catalog-card__body">
        <p className="catalog-card__cat">
          {category?.label} · {category?.eyebrow}
        </p>
        <h3 className="catalog-card__title">{product.tagline}</h3>
        <p className="catalog-card__name">{product.name}</p>
        <p className="catalog-card__duration">{product.duration}</p>
        <p className="catalog-card__desc">{product.description}</p>

        <h4 className="catalog-card__subtitle">Isi paket</h4>
        <ul className="catalog-card__features" role="list">
          {(product.features ?? []).map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>

        {sop.length > 0 && (
          <>
            <h4 className="catalog-card__subtitle">SOP KERJA</h4>
            <ul className="catalog-card__sop" role="list">
              {sop.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </>
        )}

        <p className="catalog-card__price">{formatProductPrice(product)}</p>
      </div>

      {actions && <div className="catalog-card__actions">{actions}</div>}

      <CatalogGalleryLightbox
        open={viewing}
        images={images}
        title={product.name}
        onClose={() => setViewing(false)}
      />
    </article>
  )
}
