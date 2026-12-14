import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import FormPage from '../../components/FormPage.jsx'
import Field from '../../components/Field.jsx'
import FieldGrid from '../../components/FieldGrid.jsx'
import Icon from '../../components/Icon.jsx'
import RupiahInput from '../../components/RupiahInput.jsx'
import InvoiceLineItemsEditor from '../../components/InvoiceLineItemsEditor.jsx'
import InvoicePreviewModal from '../../components/InvoicePreviewModal.jsx'
import { formatPrice } from '../../data/products.js'
import { BUSINESS_NAME } from '../../data/brand.js'
import {
  PROJECT_TYPES,
  computeInvoiceTotals,
  createInvoiceDraft,
  orderPatchFromDraft,
  recalcLineItem,
} from '../../data/invoiceForm.js'
import usePageTitle from '../../hooks/usePageTitle.js'
import { DASHBOARD_PATHS as D, dashboardPath } from '../../routes/paths.js'

// Halaman penuh form invoice pesanan (menggantikan InvoiceFormModal).
export default function InvoiceFormPage() {
  const { id } = useParams()
  const { orders, products, clients, profile, settings, saveOrder } = useStore()
  const navigate = useNavigate()
  const order = orders.find((item) => item.id === id) ?? null
  const loadedIdRef = useRef(null)
  const [draft, setDraft] = useState(null)
  const [error, setError] = useState('')
  const [previewOpen, setPreviewOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  usePageTitle('Form invoice')

  const backTo = dashboardPath(D.orders)

  useEffect(() => {
    if (!order || loadedIdRef.current === order.id) return
    loadedIdRef.current = order.id
    setDraft(createInvoiceDraft(order, products))
  }, [order, products])

  if (!order) {
    return (
      <div className="page form-page">
        <p className="panel__note" role="status">
          Memuat data pesanan…
        </p>
      </div>
    )
  }

  if (!draft) return null

  const isEditing = Boolean(order.lineItems?.length)
  const money = computeInvoiceTotals(draft.items, {
    discountAmount: draft.discountAmount,
    transportCost: draft.transportCost,
  })
  const paid = Number(order.settlement?.amount) || 0
  const balanceDue = Math.max(0, money.grandTotal - paid)

  function patch(next) {
    setDraft((current) => ({ ...current, ...next }))
  }

  function patchCustomer(next) {
    setDraft((current) => ({ ...current, customer: { ...current.customer, ...next } }))
  }

  function applyClient(clientId) {
    const client = clients.find((item) => item.id === clientId)
    if (!client) {
      patch({ clientId: '', isNewClient: false })
      return
    }
    patch({ clientId: client.id })
    patchCustomer({
      clientId: client.id,
      name: client.name ?? '',
      phone: client.phone ?? '',
      email: client.email ?? '',
      address: client.address ?? '',
      city: client.city ?? '',
    })
  }

  function addItem(item) {
    setDraft((current) => ({ ...current, items: [...current.items, item] }))
  }

  function updateItem(itemId, field, value) {
    setDraft((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === itemId ? recalcLineItem({ ...item, [field]: value }) : item,
      ),
    }))
  }

  function removeItem(itemId) {
    setDraft((current) => ({ ...current, items: current.items.filter((item) => item.id !== itemId) }))
  }

  function validate() {
    if (!draft.customer.name.trim()) return 'Nama pelanggan wajib diisi.'
    if (draft.items.length === 0) return 'Tambahkan minimal 1 item layanan.'
    return ''
  }

  function handlePreview() {
    const message = validate()
    if (message) {
      setError(message)
      return
    }
    setError('')
    setPreviewOpen(true)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const message = validate()
    if (message) {
      setError(message)
      return
    }
    setError('')
    setSaving(true)
    try {
      await saveOrder({ ...order, ...orderPatchFromDraft(draft) })
      navigate(backTo)
    } catch (saveError) {
      setError(saveError?.message || 'Invoice gagal disimpan.')
      setSaving(false)
    }
  }

  const previewOrder = { ...order, ...orderPatchFromDraft(draft) }

  return (
    <FormPage
      eyebrow="Pesanan & invoice"
      title={isEditing ? `Ubah invoice ${order.id}` : `Buat invoice ${order.id}`}
      subtitle="Lengkapi rincian item, biaya tambahan, dan catatan. Pratinjau dokumen sebelum disimpan."
      backTo={backTo}
      onSubmit={handleSubmit}
      submitLabel={saving ? 'Menyimpan…' : isEditing ? 'Simpan perubahan' : 'Buat invoice'}
      onCancel={() => navigate(backTo)}
      error={error}
      formClassName="inv-form"
    >
      <div className="inv-guide">
        <p className="inv-guide__text">
          Lengkapi rincian pembayaran di bawah, lalu klik <strong>Pratinjau invoice</strong> untuk
          melihat dokumen sebelum difinalisasi.
        </p>
        <button
          type="button"
          className="btn btn--ghost btn--sm inv-guide__btn"
          onClick={handlePreview}
          disabled={saving}
        >
          <Icon name="eye" size={16} />
          Pratinjau invoice
        </button>
      </div>

      <section className="inv-card">
        <div className="inv-card__head">
          <Icon name="user" size={16} />
          <h3 className="inv-card__title">Data pelanggan</h3>
          <div className="seg" role="group" aria-label="Sumber data pelanggan">
            <button
              type="button"
              className={`seg__item ${!draft.isNewClient ? 'is-active' : ''}`}
              onClick={() => patch({ isNewClient: false })}
            >
              Pelanggan terdaftar
            </button>
            <button
              type="button"
              className={`seg__item ${draft.isNewClient ? 'is-active' : ''}`}
              onClick={() => patch({ isNewClient: true })}
            >
              + Pelanggan baru
            </button>
          </div>
        </div>
        <div className="inv-card__body">
          {!draft.isNewClient ? (
            <FieldGrid>
              <Field id="inv-client" label="Pilih pelanggan" full>
                <select
                  id="inv-client"
                  value={draft.clientId}
                  onChange={(event) => applyClient(event.target.value)}
                >
                  <option value="">— Pilih pelanggan —</option>
                  {clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </Field>
              {draft.clientId && (
                <>
                  <Field id="inv-client-phone-d" label="WhatsApp">
                    <span className="inv-form__static">{draft.customer.phone || '—'}</span>
                  </Field>
                  <Field id="inv-client-email-d" label="Email">
                    <span className="inv-form__static">{draft.customer.email || '—'}</span>
                  </Field>
                </>
              )}
            </FieldGrid>
          ) : (
            <FieldGrid>
              <Field id="inv-name" label="Nama pelanggan" full>
                <input
                  id="inv-name"
                  type="text"
                  value={draft.customer.name}
                  onChange={(event) => patchCustomer({ name: event.target.value })}
                  placeholder="Contoh: Sarah & Dimas"
                />
              </Field>
              <Field id="inv-phone" label="WhatsApp">
                <input
                  id="inv-phone"
                  type="text"
                  value={draft.customer.phone}
                  onChange={(event) => patchCustomer({ phone: event.target.value })}
                  placeholder="0812…"
                />
              </Field>
              <Field id="inv-email" label="Email">
                <input
                  id="inv-email"
                  type="email"
                  value={draft.customer.email}
                  onChange={(event) => patchCustomer({ email: event.target.value })}
                />
              </Field>
              <Field id="inv-address" label="Alamat" full>
                <input
                  id="inv-address"
                  type="text"
                  value={draft.customer.address}
                  onChange={(event) => patchCustomer({ address: event.target.value })}
                />
              </Field>
              <Field id="inv-city" label="Kota">
                <input
                  id="inv-city"
                  type="text"
                  value={draft.customer.city}
                  onChange={(event) => patchCustomer({ city: event.target.value })}
                />
              </Field>
            </FieldGrid>
          )}
        </div>
      </section>

      <section className="inv-card">
        <div className="inv-card__head">
          <Icon name="calendar" size={16} />
          <h3 className="inv-card__title">Informasi acara &amp; tanggal</h3>
        </div>
        <div className="inv-card__body">
          <FieldGrid>
            <Field id="inv-title" label="Judul invoice / nama acara" full>
              <input
                id="inv-title"
                type="text"
                value={draft.title}
                onChange={(event) => patch({ title: event.target.value })}
                placeholder="Contoh: Wedding Sarah & Dimas"
              />
            </Field>
            <Field id="inv-type" label="Tipe layanan">
              <select
                id="inv-type"
                value={draft.projectType}
                onChange={(event) => patch({ projectType: event.target.value })}
              >
                {PROJECT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="inv-id" label="Nomor invoice">
              <input id="inv-id" type="text" value={order.id} disabled readOnly />
            </Field>
            <Field id="inv-date" label="Tanggal terbit">
              <input
                id="inv-date"
                type="date"
                value={draft.invoiceDate}
                onChange={(event) => patch({ invoiceDate: event.target.value })}
              />
            </Field>
            <Field id="inv-event-date" label="Tanggal acara">
              <input
                id="inv-event-date"
                type="date"
                value={draft.eventDate}
                onChange={(event) => patch({ eventDate: event.target.value })}
              />
            </Field>
            <Field id="inv-location" label="Lokasi / venue">
              <input
                id="inv-location"
                type="text"
                value={draft.location}
                onChange={(event) => patch({ location: event.target.value })}
              />
            </Field>
            <Field id="inv-event-address" label="Detail alamat / kota">
              <input
                id="inv-event-address"
                type="text"
                value={draft.address}
                onChange={(event) => patch({ address: event.target.value })}
              />
            </Field>
          </FieldGrid>
        </div>
      </section>

      <section className="inv-card">
        <InvoiceLineItemsEditor
          items={draft.items}
          products={products}
          onAddItem={addItem}
          onUpdateItem={updateItem}
          onRemoveItem={removeItem}
        />
      </section>

      <section className="inv-card">
        <div className="inv-card__head">
          <Icon name="wallet" size={16} />
          <h3 className="inv-card__title">Biaya tambahan &amp; diskon</h3>
        </div>
        <div className="inv-card__body">
          <FieldGrid>
            <Field
              id="inv-transport"
              label="Biaya transportasi (Rp)"
              hint="Bensin, tol, atau perjalanan luar kota."
            >
              <RupiahInput
                id="inv-transport"
                value={draft.transportCost}
                onChange={(value) => patch({ transportCost: value })}
              />
            </Field>
            <Field id="inv-discount" label="Potongan harga / diskon (Rp)">
              <RupiahInput
                id="inv-discount"
                value={draft.discountAmount}
                onChange={(value) => patch({ discountAmount: value })}
              />
            </Field>
          </FieldGrid>
        </div>
      </section>

      <section className="inv-card">
        <div className="inv-card__head">
          <Icon name="check" size={16} />
          <h3 className="inv-card__title">Ringkasan pembayaran</h3>
        </div>
        <div className="inv-card__body">
          <dl className="inv-summary">
            <div>
              <dt>Subtotal item</dt>
              <dd>{formatPrice(money.subtotal)}</dd>
            </div>
            {money.transport > 0 && (
              <div>
                <dt>Biaya transportasi</dt>
                <dd>+{formatPrice(money.transport)}</dd>
              </div>
            )}
            {money.discount > 0 && (
              <div className="is-discount">
                <dt>Diskon</dt>
                <dd>−{formatPrice(money.discount)}</dd>
              </div>
            )}
            <div className="inv-summary__grand">
              <dt>Grand total</dt>
              <dd>{formatPrice(money.grandTotal)}</dd>
            </div>
            <div>
              <dt>Sudah dibayar</dt>
              <dd>{formatPrice(paid)}</dd>
            </div>
            <div className={`inv-summary__balance ${balanceDue > 0 ? '' : 'is-paid'}`}>
              <dt>{balanceDue > 0 ? 'Sisa pembayaran' : 'Lunas'}</dt>
              <dd>{formatPrice(balanceDue)}</dd>
            </div>
          </dl>
          <p className="inv-form__hint">
            Nilai &ldquo;Sudah dibayar&rdquo; diambil dari pelunasan pesanan (menu Pesanan →
            Pelunasan).
          </p>
        </div>
      </section>

      <section className="inv-card">
        <div className="inv-card__head">
          <Icon name="message" size={16} />
          <h3 className="inv-card__title">Catatan invoice</h3>
        </div>
        <div className="inv-card__body">
          <Field id="inv-note" label="Catatan / ketentuan pembayaran" full>
            <textarea
              id="inv-note"
              rows="3"
              value={draft.note}
              onChange={(event) => patch({ note: event.target.value })}
              placeholder="Ketentuan transfer, nomor rekening, atau catatan khusus…"
            />
          </Field>
        </div>
      </section>

      <InvoicePreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        onConfirm={() => {
          setPreviewOpen(false)
          handleSubmit({ preventDefault() {} })
        }}
        saving={saving}
        order={previewOrder}
        profile={profile}
        products={products}
        bank={settings.bank ?? {}}
        noteBody={draft.note}
        brandName={BUSINESS_NAME}
        isEditing={isEditing}
      />
    </FormPage>
  )
}
