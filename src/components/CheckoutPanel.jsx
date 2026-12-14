import { useRef, useState } from 'react'
import { useStore } from '../context/StoreContext.jsx'
import { ADD_ONS, createAddOnState, formatPrice } from '../data/products.js'
import { calculateTotals, computeOrderTotals, orderLineKey } from '../data/orderTotals.js'
import { normalizePromoCode, promoDiscount, usablePromos } from '../data/promos.js'
import EmptyState from './EmptyState.jsx'
import SubmitButton from './SubmitButton.jsx'
import { fileToProofDataUrl } from '../utils/imageUpload.js'
import { copyText } from '../utils/clipboard.js'

// Form checkout yang sama dipakai di /paket (pelanggan) dan dashboard Pesanan (admin).
export default function CheckoutPanel({
  lines,
  onSubmit,
  onAddOnsChange,
  submitLabel,
  onChangeQty,
  onRemoveLine,
  onAddPackage,
  addPackageOptions,
  children,
}) {
  const { settings, promos = [], orders = [] } = useStore()
  const [proof, setProof] = useState(null)
  const [proofError, setProofError] = useState(null)
  const [addOns, setAddOns] = useState(createAddOnState)
  const [accountCopied, setAccountCopied] = useState(false)
  const [promoCode, setPromoCode] = useState('')
  const [promoCopied, setPromoCopied] = useState('')
  const [showAddPackages, setShowAddPackages] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const proofInputRef = useRef(null)
  const bank = settings.bank
  const totals = calculateTotals(lines, addOns)

  // Promo aktif ikut ditampilkan di checkout dan bisa dipakai pelanggan.
  const promoOptions = usablePromos(promos, orders)
  const matchedPromo =
    promoOptions.find((item) => normalizePromoCode(item.code) === normalizePromoCode(promoCode)) ?? null
  const promoCut = matchedPromo ? promoDiscount(matchedPromo, totals.subtotal) : 0
  const payable = computeOrderTotals({ subtotal: totals.subtotal, discount: promoCut })

  async function handleCopyPromo(code) {
    const copied = await copyText(code)
    if (copied) {
      setPromoCopied(code)
      window.setTimeout(() => setPromoCopied(''), 1800)
    }
  }

  // Admin ikut menghitung DP di dialog, jadi perubahan add on juga dikirim ke induk.
  function updateAddOns(next) {
    setAddOns(next)
    onAddOnsChange?.(next)
  }

  async function handleProofChange(event) {
    const file = event.target.files?.[0]
    if (!file) {
      setProof(null)
      return
    }
    try {
      const { dataUrl } = await fileToProofDataUrl(file)
      setProof({ name: file.name, dataUrl })
      setProofError(null)
    } catch {
      setProof(null)
      setProofError('failed')
    }
  }

  async function handleCopyAccount() {
    const copied = await copyText(bank.accountNumber)
    setAccountCopied(copied)
    if (copied) window.setTimeout(() => setAccountCopied(false), 1800)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget

    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(':invalid')
      if (firstInvalid && typeof firstInvalid.focus === 'function') firstInvalid.focus()
      form.reportValidity()
      return
    }

    if (!proof) {
      setProofError('missing')
      proofInputRef.current?.focus()
      return
    }

    const data = new FormData(form)
    setSubmitting(true)
    try {
      await onSubmit({
        customer: {
          // Field baru mengikuti format data pengantin; field lama tetap diisi
          // supaya tabel pesanan, invoice, dan client tetap kompatibel.
          name: String(data.get('namaPengantin') || '').trim(),
          phone: String(data.get('whatsapp') || '').trim(),
          email: String(data.get('email') || '').trim(),
          city: String(data.get('kota') || '').trim(),
          address: String(data.get('alamatGedung') || '').trim(),
          // Jenis pengantin tidak ditanyakan di checkout; hanya diatur dari dashboard.
          jenisPengantin: 'Langsung',
          instagram: String(data.get('instagram') || '').trim(),
          namaAcara: String(data.get('namaAcara') || '').trim(),
          jenisAcara: String(data.get('jenisAcara') || '').trim(),
          tanggalAcara: String(data.get('tanggalAcara') || '').trim(),
          alamatRumah: String(data.get('alamatRumah') || '').trim(),
        },
        proof: proof.dataUrl,
        total: payable.total,
        promo: matchedPromo ? { code: matchedPromo.code, discount: promoCut } : null,
        addOns: addOns
          .filter((addOn) => addOn.qty > 0)
          .map((addOn) => ({ ...addOn, lineTotal: addOn.price * addOn.qty })),
      })
      form.reset()
      setProof(null)
      setPromoCode('')
      updateAddOns(createAddOnState())
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="checkout__form" onSubmit={handleSubmit}>
      {children && <div className="checkout__picker">{children}</div>}

      <section className="panel" aria-label="Paket dipilih">
        <h2 className="panel__title">Paket dipilih</h2>
        {lines.length === 0 ? (
          <EmptyState title="Belum ada paket dipilih." />
        ) : (
          <ul className="bag-list">
            {lines.map((line) => {
              const key = orderLineKey(line)
              return (
                <li key={key} className="bag-item">
                  <img className="bag-item__img" src={line.image} alt="" loading="lazy" />
                  <div className="bag-item__info">
                    <p className="bag-item__name">{line.name}</p>
                    <p className="bag-item__meta">
                      {[line.tagline, line.duration, line.color, line.capacity]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    {line.description && <p className="bag-item__desc">{line.description}</p>}
                    {line.features?.length > 0 && (
                      <ul className="bag-item__features">
                        {line.features.map((feature) => (
                          <li key={feature}>{feature}</li>
                        ))}
                      </ul>
                    )}
                    {(onChangeQty || onRemoveLine) && (
                      <div className="bag-item__qty">
                        {onChangeQty && (
                          <>
                            <label htmlFor={`qty-${key}`}>Jumlah</label>
                            <input
                              id={`qty-${key}`}
                              name={`qty-${key}`}
                              type="number"
                              min="1"
                              max="99"
                              value={line.qty}
                              onChange={(event) => onChangeQty(line, Number(event.target.value))}
                            />
                          </>
                        )}
                        {onRemoveLine && (
                          <button
                            type="button"
                            className="link-btn"
                            onClick={() => onRemoveLine(line)}
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <p className="bag-item__price">{formatPrice(line.lineTotal, line.currency)}</p>
                </li>
              )
            })}
          </ul>
        )}
        {lines.length > 0 && onAddPackage && addPackageOptions && addPackageOptions.length > 0 ? (
          <div className="checkout-add-wrap">
            <button
              type="button"
              className="btn btn--sm btn--ghost"
              aria-expanded={showAddPackages}
              onClick={() => setShowAddPackages((prev) => !prev)}
            >
              {showAddPackages ? 'Tutup daftar paket' : '+ Tambah paket lain'}
            </button>
          </div>
        ) : null}
        {showAddPackages && addPackageOptions && addPackageOptions.length > 0 ? (
          <div className="checkout-add-grid">
            {addPackageOptions.map((product) => (
              <button
                key={product.id}
                type="button"
                className="pick-btn checkout-add-btn"
                onClick={() => {
                  onAddPackage(product)
                  setShowAddPackages(false)
                }}
              >
                <img src={product.image} alt="" loading="lazy" />
                <span className="pick-btn__name">{product.name}</span>
                <span className="pick-btn__price">
                  {product.tagline ? `${product.tagline} · ` : ''}
                  {formatPrice(product.price, product.currency)}
                </span>
              </button>
            ))}
          </div>
        ) : null}
      </section>

      <fieldset className="panel addons-panel">
        <legend className="panel__title">Add Ons</legend>
        <p className="panel__note">
          Tambahan bisa dipilih di checkout. Biayanya ikut masuk subtotal dan DP 50%.
        </p>
        <ul className="addon-list">
          {ADD_ONS.map((addOn) => {
            const value = addOns.find((item) => item.id === addOn.id)?.qty ?? 0
            return (
              <li className="addon-item" key={addOn.id}>
                <div className="addon-item__info">
                  <label className="addon-item__label" htmlFor={`addon-${addOn.id}`}>
                    {addOn.label}
                  </label>
                  <span className="addon-item__price" id={`addon-price-${addOn.id}`}>
                    {addOn.detail}
                  </span>
                </div>
                <div className="addon-item__qty">
                  {value > 0 && (
                    <>
                      <button
                        type="button"
                        className="btn btn--sm btn--ghost addon-item__step"
                        aria-label={`Kurangi ${addOn.label}`}
                        onClick={() => {
                          const qty = Math.max(0, value - 1)
                          updateAddOns(
                            addOns.map((item) => (item.id === addOn.id ? { ...item, qty } : item)),
                          )
                        }}
                      >
                        −
                      </button>
                      <span className="addon-item__count" aria-live="polite">
                        {value} {addOn.unit}
                      </span>
                    </>
                  )}
                  <button
                    type="button"
                    id={`addon-${addOn.id}`}
                    className="btn btn--sm btn--ghost"
                    aria-describedby={`addon-price-${addOn.id}`}
                    onClick={() => {
                      const qty = Math.max(0, Math.min(99, value + 1))
                      updateAddOns(
                        addOns.map((item) => (item.id === addOn.id ? { ...item, qty } : item)),
                      )
                    }}
                  >
                    + 1 {addOn.unit}
                  </button>
                  {value > 0 && (
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() =>
                        updateAddOns(
                          addOns.map((item) => (item.id === addOn.id ? { ...item, qty: 0 } : item)),
                        )
                      }
                    >
                      Hapus
                    </button>
                  )}
                </div>
                <strong className="addon-item__total">{formatPrice(addOn.price * value)}</strong>
              </li>
            )
          })}
        </ul>
      </fieldset>

      <section className="panel" aria-label="Data pengantin dan acara">
        <h2 className="panel__title">Data Pengantin &amp; Acara</h2>
        <div className="field-grid">
          <div className="field field--full">
            <label htmlFor="checkout-nama-pengantin">
              Nama Pengantin <span className="field__req" aria-hidden="true">*</span>
            </label>
            <input
              id="checkout-nama-pengantin"
              name="namaPengantin"
              type="text"
              placeholder="Masukkan Nama Pengantin"
              autoComplete="name"
              maxLength={120}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="checkout-whatsapp">
              Nomor Telepon (WhatsApp) <span className="field__req" aria-hidden="true">*</span>
            </label>
            <input
              id="checkout-whatsapp"
              name="whatsapp"
              type="tel"
              placeholder="08123456789"
              autoComplete="tel"
              maxLength={30}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="checkout-email">Email (Opsional)</label>
            <input
              id="checkout-email"
              name="email"
              type="email"
              placeholder="email@example.com"
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={120}
            />
          </div>
          <div className="field">
            <label htmlFor="checkout-instagram">Instagram (Opsional)</label>
            <input
              id="checkout-instagram"
              name="instagram"
              type="text"
              placeholder="@username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={80}
            />
          </div>
          <div className="field field--full">
            <label htmlFor="checkout-nama-acara">
              Nama Acara Pernikahan <span className="field__req" aria-hidden="true">*</span>
            </label>
            <input
              id="checkout-nama-acara"
              name="namaAcara"
              type="text"
              placeholder="Masukkan nama Acara Pernikahan"
              maxLength={120}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="checkout-jenis-acara">Jenis Acara Pernikahan</label>
            <select id="checkout-jenis-acara" name="jenisAcara" defaultValue="Wedding">
              <option value="Wedding">Wedding</option>
              <option value="Engagement / Sangjit">Engagement / Sangjit</option>
              <option value="Pre-Wedding">Pre-Wedding</option>
              <option value="Wedding Intimate">Wedding Intimate</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="checkout-tanggal-acara">Tanggal Acara (Opsional)</label>
            <input
              id="checkout-tanggal-acara"
              name="tanggalAcara"
              type="date"
              aria-describedby="checkout-tanggal-hint"
            />
            <small id="checkout-tanggal-hint" className="field__hint">
              Kosongkan jika tanggal acara belum ditentukan.
            </small>
          </div>
          <div className="field">
            <label htmlFor="checkout-kota">
              Lokasi (Kota) <span className="field__req" aria-hidden="true">*</span>
            </label>
            <input
              id="checkout-kota"
              name="kota"
              type="text"
              placeholder="Contoh: Jakarta"
              autoComplete="address-level2"
              maxLength={100}
              required
            />
          </div>
          <div className="field field--full">
            <label htmlFor="checkout-alamat-gedung">
              Alamat Lengkap / Gedung <span className="field__req" aria-hidden="true">*</span>
            </label>
            <input
              id="checkout-alamat-gedung"
              name="alamatGedung"
              type="text"
              placeholder="Contoh: Gedung Mulia, Jl. Gatot Subroto No. 1"
              maxLength={200}
              required
            />
          </div>
          <div className="field field--full">
            <label htmlFor="checkout-alamat-rumah">
              Alamat Rumah Pengantin (Untuk Pengiriman Cetakan){' '}
              <span className="field__req" aria-hidden="true">*</span>
            </label>
            <textarea
              id="checkout-alamat-rumah"
              name="alamatRumah"
              rows={3}
              placeholder="Contoh: Jl. Mawar No. 5, RT 03/RW 02, Kel. Menteng, Kec. Menteng, Jakarta Pusat 10310"
              autoComplete="street-address"
              maxLength={300}
              required
            />
          </div>
        </div>
      </section>

      <section className="panel promo-panel" aria-label="Kode promo">
        <h2 className="panel__title">Kode promo</h2>
        <p className="panel__note">
          Punya kode promo? Masukkan untuk mendapat potongan pada total pesanan.
        </p>
        <div className="promo-input">
          <div className="field">
            <label htmlFor="checkout-promo">Kode promo (opsional)</label>
            <input
              id="checkout-promo"
              name="promoCode"
              type="text"
              placeholder="Contoh: MAWAR10"
              autoCorrect="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={40}
              value={promoCode}
              onChange={(event) => setPromoCode(event.target.value.toUpperCase())}
            />
            {promoCode && !matchedPromo && (
              <span className="field__hint" role="status">
                Kode ini tidak aktif atau tidak ditemukan.
              </span>
            )}
            {matchedPromo && (
              <span className="field__hint" role="status">
                Potongan {formatPrice(promoCut)} untuk kode {matchedPromo.code}.
              </span>
            )}
          </div>
        </div>
        {promoOptions.length > 0 && (
          <ul className="promo-list" aria-label="Promo aktif">
            {promoOptions.map((promo) => (
              <li className="promo-item" key={promo.id}>
                <div className="promo-item__info">
                  <strong className="promo-code">{promo.code}</strong>
                  <span className="promo-item__name">{promo.name || 'Promo'}</span>
                  <span className="promo-item__value">
                    Potongan {formatPrice(promo.discount)}
                    {Number(promo.quota) > 0
                      ? ` · sisa kuota ${Math.max(0, promo.quota - promo.usage)}`
                      : ''}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn--sm btn--ghost"
                  onClick={() => handleCopyPromo(promo.code)}
                >
                  {promoCopied === promo.code ? 'Tersalin' : 'Pakai kode'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel" aria-label="Transfer pembayaran">
        <h2 className="panel__title">Transfer pembayaran</h2>
        <p className="panel__note">
          Bayar down payment 50% ke rekening kami, lalu unggah bukti transfernya. Pelunasan
          dilakukan 3 hari sebelum tanggal pengambilan gambar. Pesanan diproses setelah admin menyetujui pembayaran.
        </p>

        <div className="bank">
          <p className="bank__bank">{bank.bankName}</p>
          <div className="bank__number-row">
            <p className="bank__number">{bank.accountNumber}</p>
            <button
              type="button"
              className="btn btn--ghost btn--sm bank__copy"
              onClick={handleCopyAccount}
              aria-label={`Salin nomor rekening ${bank.accountNumber}`}
            >
              {accountCopied ? 'Tersalin' : 'Salin nomor'}
            </button>
          </div>
          <p className="bank__holder">a/n {bank.accountHolder}</p>
          <div className="bank__amount">
            <span>Down payment 50%</span>
            <strong>{formatPrice(payable.dp)}</strong>
          </div>
        </div>

        <div className="field">
          <label htmlFor="proof">
            Bukti transfer (gambar) <span className="field__req" aria-hidden="true">*</span>
          </label>
          <input
            ref={proofInputRef}
            id="proof"
            name="proof"
            type="file"
            accept="image/*"
            onChange={handleProofChange}
            aria-invalid={Boolean(proofError) || undefined}
            aria-describedby={proofError ? 'proof-help' : undefined}
          />
          {proofError && (
            <span className="field__error" id="proof-help" role="alert">
              {proofError === 'missing'
                ? 'Unggah bukti transfer sebelum melanjutkan.'
                : 'Gambar tidak bisa dibaca. Coba file lain (JPG atau PNG).'}
            </span>
          )}
        </div>

        {proof && (
          <div className="proof-picked">
            <img src={proof.dataUrl} alt="Pratinjau bukti transfer" />
            <span>{proof.name}</span>
          </div>
        )}
      </section>

      <aside className="checkout__summary checkout__summary--inline" aria-label="Ringkasan pesanan">
        <h2 className="panel__title">Ringkasan pesanan</h2>
        <dl className="summary">
          <div>
            <dt>Subtotal</dt>
            <dd>{formatPrice(totals.subtotal)}</dd>
          </div>
          {totals.addOnSubtotal > 0 && (
            <div>
              <dt>Add Ons</dt>
              <dd>{formatPrice(totals.addOnSubtotal)}</dd>
            </div>
          )}
          {promoCut > 0 && (
            <div className="summary__discount">
              <dt>Potongan promo ({matchedPromo?.code})</dt>
              <dd>−{formatPrice(promoCut)}</dd>
            </div>
          )}
          <div>
            <dt>Down payment 50%</dt>
            <dd>{formatPrice(payable.dp)}</dd>
          </div>
          <div>
            <dt>Sisa pelunasan (H-3)</dt>
            <dd>{formatPrice(payable.remaining)}</dd>
          </div>
          <div className="summary__total">
            <dt>Total</dt>
            <dd>{formatPrice(payable.total)}</dd>
          </div>
        </dl>
      </aside>

      <SubmitButton
        type="submit"
        className="btn btn--block"
        disabled={lines.length === 0}
        loading={submitting}
        loadingLabel="Memproses…"
      >
        {submitLabel ?? `Konfirmasi pesanan · DP ${formatPrice(payable.dp)}`}
      </SubmitButton>
    </form>
  )
}
