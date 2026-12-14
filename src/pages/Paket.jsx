import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import CheckoutPanel from '../components/CheckoutPanel.jsx'
import PackageCard from '../components/PackageCard.jsx'
import { BRAND_STATEMENT, formatPrice } from '../data/products.js'
import { calculateTotals } from '../data/orderTotals.js'
import { usablePromos } from '../data/promos.js'
import { BUSINESS_NAME, waLink } from '../data/brand.js'
import useReveal from '../hooks/useReveal.js'
import usePageTitle from '../hooks/usePageTitle.js'
import EmptyState from '../components/EmptyState.jsx'
import ModalShell from '../components/ModalShell.jsx'
import PageHead from '../components/PageHead.jsx'
import { PackageSop, PackageTerms } from '../components/PackageInfo.jsx'
import { buildPackageFilters, buildPackageGroups } from '../data/catalogPage.js'
import { PUBLIC_PATHS } from '../routes/paths.js'
import HeroSlider from '../components/HeroSlider.jsx'

// Hero slider slides for packages page
const PAKET_HERO_SLIDES = [
  {
    image: '/assets/home/waktu-foto/hero.png',
    alt: 'Layanan photobooth untuk acara pernikahan',
    title: 'Momen yang ingin diingat',
  },
  {
    image: '/assets/home/waktu-foto/gallery.png',
    alt: 'Dokumentasi pasangan dan keluarga di acara',
    title: 'Cerita dari hari istimewa',
  },
  {
    image: '/assets/home/waktu-foto/print.png',
    alt: 'Hasil cetak foto kenangan acara',
    title: 'Kenangan dalam bentuk cetak',
  },
]

export default function Paket() {
  const { products, cartLines, cartSubtotal, addToCart, removeFromCart, clearCart, placeOrder, promos, orders } = useStore()
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [filter, setFilter] = useState('semua')
  const [added, setAdded] = useState('')
  const [status, setStatus] = useState(null)

  useReveal(filter)
  usePageTitle('Paket')

  const filters = buildPackageFilters(products)
  const active = filters.find((item) => item.slug === filter) ?? filters[0]
  const visible = products.filter(active.match)
  const groups = buildPackageGroups(visible)

  // Bisa menampung beberapa paket; masing-masing dipilih sekali (qty 1).
  const selectedIds = new Set(cartLines.map((line) => line.productId))
  const remainingProducts = products.filter((product) => !selectedIds.has(product.id))

  // Daftar promo aktif tampil di halaman agar pelanggan tahu kode yang berlaku.
  const activePromos = usablePromos(promos, orders)

  function selectPackage(product, openCheckout = false) {
    const isNew = !selectedIds.has(product.id)
    if (isNew) addToCart(product.id, { qty: 1 })
    setAdded(
      `${product.name} ${isNew ? 'ditambahkan ke keranjang.' : 'sudah dipilih.'}`,
    )
    if (openCheckout) setCheckoutOpen(true)
  }

  function handleSubmit({ customer, proof, addOns = [], total, promo = null }) {
    const lines = cartLines.map((line) => ({ ...line, qty: 1 }))
    const totals = calculateTotals(lines, addOns)
    const order = placeOrder({
      lines,
      addOns,
      total: total ?? totals.total,
      promo,
      proof,
      customer,
    })
    clearCart()
    setCheckoutOpen(false)
    setStatus({ order, customer, lines })
  }

  return (
    <div className="page page--wide pf-page pf-page--paket">
      <PageHead
        className="pf-reveal"
        eyebrow="Layanan photography & videography"
        title={BUSINESS_NAME}
        subtitle={BRAND_STATEMENT}
        actions={
          <div className="row-actions">
            <Link className="btn btn--ghost" to={PUBLIC_PATHS.catalog}>
              Lihat katalog lengkap
            </Link>
            <Link className="btn btn--ghost" to={PUBLIC_PATHS.projects}>
              Lihat Acara
            </Link>
          </div>
        }
      />

      {/* Hero Slider - Second Hero Section */}
      <section className="pkg-page__hero pf-reveal">
        <HeroSlider slides={PAKET_HERO_SLIDES} autoPlayInterval={5000} />
      </section>

      {status && (
        <section className="pkg-success pkg-invoice pf-reveal" role="status" aria-live="polite">
          <div className="pkg-invoice__head">
            <div>
              <p className="pd-eyebrow">Pesanan berhasil dibuat</p>
              <h2>Invoice {status.order.id}</h2>
            </div>
            <strong>{status.order.status}</strong>
          </div>
          <p>
            Terima kasih, {status.customer?.name || 'tamu'}. Bukti transfer sudah diterima.
            Admin akan memverifikasi pembayaran sebelum pesanan disetujui.
          </p>
          <dl className="pkg-invoice__summary">
            <div><dt>Tanggal</dt><dd>{status.order.date}</dd></div>
            <div><dt>Nama</dt><dd>{status.customer?.name || '-'}</dd></div>
            <div><dt>Lokasi</dt><dd>{status.customer?.address || '-'}, {status.customer?.city || '-'}</dd></div>
          </dl>
          <div className="pkg-invoice__items">
            {(status.lines ?? []).map((line, index) => (
              <div key={`${line.name}-${index}`}>
                <span>{line.name}</span>
                <span>{formatPrice(line.lineTotal, line.currency)}</span>
              </div>
            ))}
          </div>
          <dl className="pkg-invoice__totals">
            <div><dt>Subtotal</dt><dd>{formatPrice(status.order.totals?.subtotal ?? status.order.total)}</dd></div>
            <div><dt>DP 50%</dt><dd>{formatPrice(status.order.totals?.dp ?? Math.ceil(status.order.total * 0.5))}</dd></div>
            <div><dt>Sisa pelunasan</dt><dd>{formatPrice(status.order.totals?.remaining ?? status.order.total * 0.5)}</dd></div>
            <div className="pkg-invoice__total"><dt>Total</dt><dd>{formatPrice(status.order.total)}</dd></div>
          </dl>
          <div className="checkout-success__actions pkg-invoice__actions">
            <a
              className="btn"
              href={waLink(`Halo ${BUSINESS_NAME}, saya sudah konfirmasi pesanan ${status.order.id}.\nNama: ${status.customer?.name || '-'}\nPaket: ${(status.order.items || []).join(', ')}\nTotal: ${formatPrice(status.order.total)}\nLokasi: ${status.customer?.address || '-'}, ${status.customer?.city || '-'}`)}
              target="_blank"
              rel="noreferrer"
            >
              Konfirmasi via WhatsApp
            </a>
            <button type="button" className="btn btn--ghost" onClick={() => window.print()}>
              Unduh / Simpan PDF
            </button>
            <button type="button" className="link-btn" onClick={() => setStatus(null)}>
              Pilih paket lagi
            </button>
          </div>
        </section>
      )}

      <nav className="filter-nav pf-reveal" aria-label="Filter paket">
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

      <div className="pkg-cartbar panel pf-reveal">
        <p>
          {cartLines.length > 0 ? (
            <>
              <strong>{cartLines.length}</strong> paket dipilih · total{' '}
              {formatPrice(cartSubtotal)}
            </>
          ) : (
            <strong>Belum ada paket dipilih</strong>
          )}
        </p>
        <button
          type="button"
          className="btn btn--sm"
          disabled={cartLines.length === 0}
          onClick={() => setCheckoutOpen(true)}
        >
          Checkout paket
        </button>
      </div>
      <p className="pkg-added" role="status" aria-live="polite">
        {added}
      </p>

      {activePromos.length > 0 && (
        <section className="pkg-promos pf-reveal" aria-label="Promo aktif">
          <p className="pd-eyebrow">Promo aktif</p>
          <ul className="promo-list">
            {activePromos.map((promo) => (
              <li className="promo-item" key={promo.id}>
                <div className="promo-item__info">
                  <strong className="promo-code">{promo.code}</strong>
                  <span className="promo-item__name">{promo.name || 'Promo'}</span>
                  <span className="promo-item__value">
                    Potongan {formatPrice(promo.discount)}
                    {promo.endDate ? ` · berlaku sampai ${promo.endDate}` : ''}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {groups.length === 0 ? (
        <EmptyState
          title="Belum ada paket untuk kategori ini."
          description="Coba filter lain atau buka semua paket."
          action={
            <button type="button" className="btn btn--sm" onClick={() => setFilter('semua')}>
              Lihat semua paket
            </button>
          }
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
              <h2 className="catalog-group__title">{group.label}</h2>
            </header>
            <div className="wf-package-grid">
              {group.products.map((product) => (
                <PackageCard
                  key={product.id}
                  product={product}
                  onOrder={selectPackage}
                  selected={selectedIds.has(product.id)}
                  title={product.tagline}
                  showName
                  className="pf-reveal"
                />
              ))}
            </div>
          </section>
        ))
      )}

      <PackageSop />
      <PackageTerms />

      <ModalShell
        open={checkoutOpen}
        labelledBy="checkout-dialog-title"
        onClose={() => setCheckoutOpen(false)}
        wide
      >
        <div className="modal__form">
          <div className="checkout__dialoghead">
            <h2 id="checkout-dialog-title" className="modal__title">
              Checkout paket
            </h2>
            <button
              type="button"
              className="link-btn"
              onClick={() => setCheckoutOpen(false)}
            >
              Tutup
            </button>
          </div>
          <CheckoutPanel
            lines={cartLines}
            onSubmit={handleSubmit}
            onRemoveLine={(line) => removeFromCart(line.productId)}
            onAddPackage={remainingProducts.length > 0 ? selectPackage : undefined}
            addPackageOptions={remainingProducts}
          />
        </div>
      </ModalShell>
    </div>
  )
}
