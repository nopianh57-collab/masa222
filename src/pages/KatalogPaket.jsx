import { useState } from 'react'
import { useStore } from '../context/StoreContext.jsx'
import CatalogPackageCard from '../components/CatalogPackageCard.jsx'
import { PackageSop, PackageTerms } from '../components/PackageInfo.jsx'
import { buildPackageFilters, buildPackageGroups } from '../data/catalogPage.js'
import useReveal from '../hooks/useReveal.js'
import usePageTitle from '../hooks/usePageTitle.js'
import EmptyState from '../components/EmptyState.jsx'
import HeroSlider from '../components/HeroSlider.jsx'

const CATALOG_HERO_SLIDES = [
  {
    image: '/assets/home/waktu-foto/hero.png',
    alt: 'Layanan photobooth Waktu Foto',
    title: 'Momen yang ingin diingat',
  },
  {
    image: '/assets/home/waktu-foto/gallery.png',
    alt: 'Contoh dokumentasi acara',
    title: 'Cerita dari hari istimewa',
  },
  {
    image: '/assets/home/waktu-foto/print.png',
    alt: 'Contoh hasil cetak foto',
    title: 'Kenangan dalam bentuk cetak',
  },
]

// Katalog publik hanya untuk dibaca: tidak ada keranjang, checkout, atau CTA.
// Paket dikelompokkan per kategori seperti naskah Creative Rates.
export default function KatalogPaket() {
  const { catalogPackages } = useStore()
  const [filter, setFilter] = useState('semua')

  useReveal(filter)
  usePageTitle('Katalog Paket')

  const filters = buildPackageFilters(catalogPackages)
  const active = filters.find((item) => item.slug === filter) ?? filters[0]
  const visible = catalogPackages.filter(active.match)
  const groups = buildPackageGroups(visible)

  return (
    <div className="page page--wide pf-page pf-page--katalog">
      <section className="catalog-page__hero pf-reveal" aria-label="Galeri layanan">
        <HeroSlider slides={CATALOG_HERO_SLIDES} autoPlayInterval={5500} />
      </section>

      <nav className="filter-nav pf-reveal" aria-label="Filter katalog">
        {filters.map((item) => (
          <button
            key={item.slug}
            type="button"
            className={`chip${item.slug === filter ? ' is-active' : ''}`}
            aria-pressed={item.slug === filter}
            onClick={() => setFilter(item.slug)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {groups.length === 0 ? (
        <EmptyState
          title="Belum ada paket yang ditampilkan."
          description="Admin dapat menambah paket katalog dari dashboard."
        />
      ) : (
        groups.map((group) => (
          <section
            className="catalog-group pf-reveal"
            key={group.id}
            aria-label={`${group.eyebrow} — ${group.label}`}
          >
            <header className="catalog-group__head">
              <p className="wf-lbl">{group.eyebrow}</p>
              <h2 id={`catalog-${group.id}`} className="catalog-group__title">
                {group.label}
              </h2>
            </header>
            <div className="wf-package-grid">
              {group.products.map((product) => (
                <CatalogPackageCard
                  key={product.id}
                  product={product}
                  category={group}
                  className="pf-reveal"
                />
              ))}
            </div>
          </section>
        ))
      )}

      <PackageSop />
      <PackageTerms />
    </div>
  )
}
