import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import FormPage from '../../components/FormPage.jsx'
import Field from '../../components/Field.jsx'
import FieldGrid from '../../components/FieldGrid.jsx'
import { useFeedback } from '../../components/FeedbackProvider.jsx'
import { formatPrice } from '../../data/products.js'
import { computeOrderTotals } from '../../data/orderTotals.js'
import { PROMO_STATE_LABEL, normalizePromoCode, usablePromos } from '../../data/promos.js'
import {
  buildTemplateContext,
  defaultTemplate,
  renderTemplate,
  templatesOfType,
} from '../../data/templates.js'
import { fileToProofDataUrl } from '../../utils/imageUpload.js'
import { waLink } from '../../data/brand.js'
import { copyText } from '../../utils/clipboard.js'
import {
  ORDER_STATUSES,
  createUniqueOrderId,
  toOrderDraft,
  todayOrderDate,
} from '../../utils/orderUtils.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import { DASHBOARD_PATHS as D, dashboardPath } from '../../routes/paths.js'

// Bentuk draft kosong tingkat modul agar efek tidak berulang.
const EMPTY_ORDER = toOrderDraft(null)

// Halaman penuh tambah/ubah pesanan (menggantikan modal OrderEditModal).
export default function OrderFormPage() {
  const { id } = useParams()
  const { orders, clients, promos, templates, settings, saveOrder } = useStore()
  const { notify } = useFeedback()
  const navigate = useNavigate()
  const editing = Boolean(id)
  const [draft, setDraft] = useState(null)
  const [showIdError, setShowIdError] = useState(false)
  const [settlementError, setSettlementError] = useState('')
  const [error, setError] = useState('')

  usePageTitle(editing ? 'Ubah pesanan' : 'Tambah pesanan')

  const backTo = dashboardPath(D.orders)

  useEffect(() => {
    setDraft((prev) => {
      if (!id) return prev ?? { ...EMPTY_ORDER, id: createUniqueOrderId(orders), date: todayOrderDate() }
      if (prev && prev.id === id) return prev
      const found = orders.find((order) => order.id === id)
      return found ? toOrderDraft(found) : { ...EMPTY_ORDER, id, date: todayOrderDate() }
    })
  }, [id, orders])

  if (!draft) return null

  const promo = draft.promo ?? { code: '', discount: 0 }
  const settlement = draft.settlement ?? { amount: 0, date: '', proof: null }
  const promoOptions = usablePromos(promos, orders)
  const noteOptions = templatesOfType(templates, 'invoice')
  const waOptions = templatesOfType(templates, 'whatsapp')
  const sale = computeOrderTotals({
    subtotal: draft.subtotal ?? draft.total,
    discount: promo.discount,
    settlement,
  })
  const selectedPromo =
    promoOptions.find(
      (item) => normalizePromoCode(item.code) === normalizePromoCode(promo.code),
    ) ?? null
  const conflictOrders = draft.date
    ? orders.filter(
        (order) =>
          order.id !== id &&
          order.date === draft.date &&
          order.status !== 'Ditolak' &&
          order.status !== 'Dibatalkan',
      )
    : []
  const waTemplate =
    templates.find((item) => item.id === draft.waTemplateId) ??
    defaultTemplate(templates, 'whatsapp')
  const waText = renderTemplate(waTemplate?.body, buildTemplateContext(draft, settings))

  const update = (patch) => setDraft((current) => ({ ...current, ...patch }))

  function updateCustomer(patch) {
    setDraft((current) => {
      const next = { ...(current.customer ?? {}), ...patch }
      if (patch.name !== undefined || patch.phone !== undefined) delete next.clientId
      return { ...current, customer: next }
    })
  }

  // Pilih klien mengisi nama, telepon, email, dan alamat otomatis.
  function applyClient(clientId) {
    const client = clients.find((item) => item.id === clientId)
    update({
      customer: client
        ? {
            ...(draft.customer ?? {}),
            clientId: client.id,
            name: client.name,
            phone: client.phone,
            email: client.email ?? '',
            instagram: client.instagram ?? '',
            jenisPengantin: client.jenisPengantin ?? 'Langsung',
            namaAcara: client.namaAcara ?? '',
            jenisAcara: client.jenisAcara ?? 'Wedding',
            tanggalAcara: client.tanggalAcara ?? '',
            city: client.city ?? '',
            address: client.address ?? '',
            alamatRumah: client.alamatRumah ?? '',
          }
        : {
            name: draft.customer?.name ?? '',
            phone: draft.customer?.phone ?? '',
            email: draft.customer?.email ?? '',
            address: draft.customer?.address ?? '',
            city: draft.customer?.city ?? '',
          },
    })
  }

  function updatePromo(patch) {
    update({ promo: { ...promo, ...patch } })
  }

  function applyPromoCode(code) {
    const match = promoOptions.find(
      (item) => normalizePromoCode(item.code) === normalizePromoCode(code),
    )
    if (match) updatePromo({ code: match.code, discount: match.discount })
    else updatePromo({ code: code ? normalizePromoCode(code) : '', discount: 0 })
  }

  function updateSettlement(patch) {
    update({ settlement: { ...settlement, ...patch } })
  }

  function applyNoteTemplate(templateId) {
    const template = templates.find((item) => item.id === templateId)
    update({
      noteTemplateId: templateId,
      note: template ? renderTemplate(template.body, buildTemplateContext(draft, settings)) : '',
    })
  }

  async function handleSettlementProof(event) {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const { dataUrl } = await fileToProofDataUrl(file)
      updateSettlement({ proof: dataUrl, proofName: file.name })
      setSettlementError('')
    } catch (cause) {
      setSettlementError(cause?.message || 'Bukti transfer gagal diproses.')
    }
  }

  async function copyMessage(text) {
    try {
      await copyText(text)
    } catch {
      /* clipboard tidak tersedia; abaikan */
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    if (!form.checkValidity()) {
      form.querySelector(':invalid')?.focus()
      return
    }

    const orderId = draft.id.trim()
    if (!editing && orders.some((order) => order.id === orderId)) {
      setShowIdError(true)
      document.getElementById('o-id')?.focus()
      return
    }
    setError('')

    // Saat mengubah, ID tidak boleh diganti agar pesanan lama tidak dobel.
    const subtotal = Number(draft.subtotal ?? draft.total) || 0
    const discount = Math.min(subtotal, Math.max(0, Number(draft.promo?.discount) || 0))
    const settlementAmount = Math.max(0, Number(settlement?.amount) || 0)
    const hasSettlement =
      settlementAmount > 0 || Boolean(settlement?.proof) || Boolean(settlement?.date)
    const totals = computeOrderTotals({
      subtotal,
      discount,
      settlement: hasSettlement ? { amount: settlementAmount } : null,
    })

    const nextOrder = {
      ...draft,
      id: editing ? id : orderId,
      date: draft.date || todayOrderDate(),
      status: draft.status,
      subtotal,
      total: totals.total,
      promo: { code: (draft.promo?.code ?? '').trim(), discount },
      settlement: hasSettlement
        ? {
            amount: settlementAmount,
            date: settlement?.date ?? '',
            proof: settlement?.proof ?? null,
          }
        : null,
      totals: {
        ...(draft.totals ?? {}),
        subtotal,
        total: totals.total,
        dp: totals.dp,
        remaining: totals.remaining,
      },
      items: draft.itemsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      note: draft.note ?? '',
      noteTemplateId: draft.noteTemplateId ?? '',
      waTemplateId: draft.waTemplateId ?? '',
      addOns: draft.addOns ?? [],
      proof: draft.proof ?? null,
      customer: draft.customer ?? null,
    }
    delete nextOrder.itemsText

    try {
      await saveOrder(nextOrder)
      notify(
        editing ? `Pesanan ${nextOrder.id} diperbarui.` : `Pesanan ${nextOrder.id} disimpan.`,
        { tone: 'success' },
      )
      navigate(backTo)
    } catch (saveError) {
      setError(saveError?.message || 'Pesanan gagal disimpan.')
    }
  }

  return (
    <FormPage
      eyebrow="Pesanan & invoice"
      title={editing ? 'Ubah pesanan' : 'Tambah pesanan'}
      subtitle={
        editing
          ? 'Perbarui data pesanan, pengantin, promo, dan pelunasan. ID pesanan tidak dapat diubah.'
          : 'Lengkapi data pesanan, pengantin, promo, dan pelunasan. ID pesanan baru dibuat otomatis.'
      }
      backTo={backTo}
      onSubmit={handleSubmit}
      submitLabel={editing ? 'Simpan perubahan' : 'Simpan pesanan'}
      onCancel={() => navigate(backTo)}
      error={error}
    >
      <fieldset className="repeat">
        <legend className="repeat__legend">Data pesanan</legend>
        <FieldGrid>
          <Field id="o-id" label="ID pesanan">
            <input
              id="o-id"
              name="id"
              type="text"
              value={draft.id}
              onChange={(event) => {
                update({ id: event.target.value })
                setShowIdError(false)
              }}
              aria-invalid={showIdError || undefined}
              aria-describedby={showIdError ? 'o-id-error' : 'o-id-help'}
              disabled={editing}
              required={!editing}
            />
            <span className="field__hint" id="o-id-help">
              {editing ? 'ID pesanan tidak dapat diubah.' : 'Nomor pesanan dibuat otomatis.'}
            </span>
            {showIdError && (
              <span className="field__error" id="o-id-error">
                ID pesanan ini sudah digunakan.
              </span>
            )}
          </Field>
          <Field id="o-date" label="Tanggal">
            <input
              id="o-date"
              name="date"
              type="date"
              value={draft.date}
              onChange={(event) => update({ date: event.target.value })}
              required
            />
            {conflictOrders.length > 0 && (
              <span className="field__error" role="status">
                Tanggal ini sudah memiliki {conflictOrders.length} pesanan aktif (
                {conflictOrders.map((o) => o.id).join(', ')}).
              </span>
            )}
          </Field>
          <Field id="o-status" label="Status">
            <select
              id="o-status"
              name="status"
              value={draft.status}
              onChange={(event) => update({ status: event.target.value })}
            >
              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </Field>
          <Field
            id="o-total"
            label="Subtotal sebelum promo (Rp)"
            hint="Kode promo pada bagian berikut akan mengurangi subtotal ini."
          >
            <input
              id="o-total"
              name="subtotal"
              type="number"
              min="0"
              step="0.01"
              value={draft.subtotal ?? draft.total ?? 0}
              onChange={(event) => update({ subtotal: event.target.value })}
              required
            />
          </Field>
          <Field id="o-items" label="Item (satu per baris)" full>
            <textarea
              id="o-items"
              name="items"
              rows="3"
              value={draft.itemsText}
              onChange={(event) => update({ itemsText: event.target.value })}
              placeholder={'PRE-WEDDING PHOTO · HALF DAY\nWEDDING STANDARD · Half day'}
            />
          </Field>
          <Field as="div" full>
            <span className="field__label">Bukti transfer</span>
            {draft.proof ? (
              <div className="proof-picked">
                <img src={draft.proof} alt="Bukti transfer" />
                <button
                  type="button"
                  className="link-btn link-btn--danger"
                  onClick={() => update({ proof: null })}
                >
                  Hapus bukti
                </button>
              </div>
            ) : (
              <p className="repeat__note">Belum ada bukti transfer yang diunggah.</p>
            )}
          </Field>
        </FieldGrid>
      </fieldset>

      <fieldset className="repeat">
        <legend className="repeat__legend">Data Pengantin &amp; Acara</legend>
        <FieldGrid>
          <Field
            id="o-client"
            label="Pilih klien (opsional)"
            hint="Memilih klien mengisi nama, telepon, email, dan alamat otomatis."
            full
          >
            <select
              id="o-client"
              name="clientId"
              value={draft.customer?.clientId ?? ''}
              onChange={(event) => applyClient(event.target.value)}
            >
              <option value="">Isi manual / klien baru</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name} — {client.phone}
                </option>
              ))}
            </select>
          </Field>
          <Field id="o-customer" label="Nama Pengantin *" full>
            <input
              id="o-customer"
              name="customerName"
              type="text"
              autoComplete="name"
              placeholder="Masukkan Nama Pengantin"
              value={draft.customer?.name ?? ''}
              onChange={(event) => updateCustomer({ name: event.target.value })}
              required
            />
          </Field>
          <Field id="o-bride-type" label="Jenis Pengantin">
            <select
              id="o-bride-type"
              name="jenisPengantin"
              value={draft.customer?.jenisPengantin ?? 'Langsung'}
              onChange={(event) => updateCustomer({ jenisPengantin: event.target.value })}
            >
              <option value="Langsung">Langsung</option>
              <option value="Melalui planner/vendor">Melalui planner/vendor</option>
              <option value="Lainnya">Lainnya</option>
            </select>
          </Field>
          <Field id="o-phone" label="Nomor Telepon (WhatsApp) *">
            <input
              id="o-phone"
              name="customerPhone"
              type="tel"
              autoComplete="tel"
              placeholder="08123456789"
              value={draft.customer?.phone ?? ''}
              onChange={(event) => updateCustomer({ phone: event.target.value })}
              required
            />
          </Field>
          <Field id="o-email" label="Email (Opsional)">
            <input
              id="o-email"
              name="customerEmail"
              type="email"
              autoComplete="email"
              placeholder="email@example.com"
              value={draft.customer?.email ?? ''}
              onChange={(event) => updateCustomer({ email: event.target.value })}
            />
          </Field>
          <Field id="o-instagram" label="Instagram (Opsional)">
            <input
              id="o-instagram"
              name="instagram"
              type="text"
              placeholder="@username"
              value={draft.customer?.instagram ?? ''}
              onChange={(event) => updateCustomer({ instagram: event.target.value })}
            />
          </Field>
          <Field id="o-event-name" label="Nama Acara Pernikahan *" full>
            <input
              id="o-event-name"
              name="namaAcara"
              type="text"
              placeholder="Masukkan nama Acara Pernikahan"
              value={draft.customer?.namaAcara ?? ''}
              onChange={(event) => updateCustomer({ namaAcara: event.target.value })}
            />
          </Field>
          <Field id="o-event-type" label="Jenis Acara Pernikahan">
            <select
              id="o-event-type"
              name="jenisAcara"
              value={draft.customer?.jenisAcara ?? 'Wedding'}
              onChange={(event) => updateCustomer({ jenisAcara: event.target.value })}
            >
              <option value="Wedding">Wedding</option>
              <option value="Engagement / Sangjit">Engagement / Sangjit</option>
              <option value="Pre-Wedding">Pre-Wedding</option>
              <option value="Wedding Intimate">Wedding Intimate</option>
            </select>
          </Field>
          <Field
            id="o-event-date"
            label="Tanggal Acara (Opsional)"
            hint="Kosongkan jika tanggal acara belum ditentukan."
          >
            <input
              id="o-event-date"
              name="tanggalAcara"
              type="date"
              value={draft.customer?.tanggalAcara ?? ''}
              onChange={(event) => updateCustomer({ tanggalAcara: event.target.value })}
            />
          </Field>
          <Field id="o-city" label="Lokasi (Kota) *">
            <input
              id="o-city"
              name="customerCity"
              type="text"
              autoComplete="address-level2"
              placeholder="Contoh: Jakarta"
              value={draft.customer?.city ?? ''}
              onChange={(event) => updateCustomer({ city: event.target.value })}
            />
          </Field>
          <Field id="o-address" label="Alamat Lengkap / Gedung *" full>
            <input
              id="o-address"
              name="customerAddress"
              type="text"
              placeholder="Contoh: Gedung Mulia, Jl. Gatot Subroto No. 1"
              value={draft.customer?.address ?? ''}
              onChange={(event) => updateCustomer({ address: event.target.value })}
            />
          </Field>
          <Field
            id="o-home-address"
            label="Alamat Rumah Pengantin (Untuk Pengiriman Cetakan) *"
            full
          >
            <textarea
              id="o-home-address"
              name="alamatRumah"
              rows="2"
              autoComplete="street-address"
              placeholder="Contoh: Jl. Mawar No. 5, RT 03/RW 02, Jakarta Pusat 10310"
              value={draft.customer?.alamatRumah ?? ''}
              onChange={(event) => updateCustomer({ alamatRumah: event.target.value })}
            />
          </Field>
        </FieldGrid>
      </fieldset>

      <fieldset className="repeat">
        <legend className="repeat__legend">Kode promo &amp; pelunasan</legend>
        <FieldGrid>
          <Field
            id="o-promo-code"
            label="Kode promo (opsional)"
            hint="Diambil dari halaman Promo. Potongan terisi otomatis dan masih bisa disesuaikan."
          >
            <select
              id="o-promo-code"
              name="promoCode"
              value={promo.code}
              onChange={(event) => applyPromoCode(event.target.value)}
            >
              <option value="">Tanpa promo</option>
              {promoOptions.map((item) => (
                <option key={item.id} value={item.code}>
                  {item.code} — {item.name || 'Promo'} ({formatPrice(item.discount)})
                </option>
              ))}
              {promo.code &&
                !promoOptions.some(
                  (item) => normalizePromoCode(item.code) === normalizePromoCode(promo.code),
                ) && <option value={promo.code}>{promo.code} (kode lama)</option>}
            </select>
            {selectedPromo && (
              <span className="field__hint">
                Status: {PROMO_STATE_LABEL[selectedPromo.state]} · berlaku untuk semua paket.
              </span>
            )}
          </Field>
          <Field id="o-promo-discount" label="Potongan promo (Rp)">
            <input
              id="o-promo-discount"
              name="promoDiscount"
              type="number"
              min="0"
              step="0.01"
              value={promo.discount}
              onChange={(event) => updatePromo({ discount: event.target.value })}
            />
          </Field>
          <Field id="o-settlement-amount" label="Pelunasan diterima (Rp)">
            <input
              id="o-settlement-amount"
              name="settlementAmount"
              type="number"
              min="0"
              step="0.01"
              value={settlement.amount}
              onChange={(event) => updateSettlement({ amount: event.target.value })}
            />
          </Field>
          <Field id="o-settlement-date" label="Tanggal pelunasan">
            <input
              id="o-settlement-date"
              name="settlementDate"
              type="date"
              value={settlement.date ?? ''}
              onChange={(event) => updateSettlement({ date: event.target.value })}
            />
          </Field>
          <Field id="o-settlement-proof" label="Bukti transfer pelunasan" full>
            <input
              id="o-settlement-proof"
              name="settlementProof"
              type="file"
              accept="image/*"
              onChange={handleSettlementProof}
            />
            {settlement.proof && (
              <div className="proof-picked">
                <img src={settlement.proof} alt="Bukti transfer pelunasan" />
                <button
                  type="button"
                  className="link-btn link-btn--danger"
                  onClick={() => updateSettlement({ proof: null, proofName: '' })}
                >
                  Hapus bukti pelunasan
                </button>
              </div>
            )}
            {settlementError && (
              <span className="field__error" role="alert">
                {settlementError}
              </span>
            )}
          </Field>
          <Field as="div" full>
            <div className="order-pay-summary" role="status">
              <span>
                Total setelah promo: <strong>{formatPrice(sale.total)}</strong>
              </span>
              <span>
                DP 50%: <strong>{formatPrice(sale.dp)}</strong>
              </span>
              <span>
                Sisa pelunasan: <strong>{formatPrice(sale.remaining)}</strong>
              </span>
            </div>
          </Field>
        </FieldGrid>
      </fieldset>

      <fieldset className="repeat">
        <legend className="repeat__legend">Catatan &amp; pesan WhatsApp</legend>
        <FieldGrid>
          <Field id="o-note-template" label="Template catatan invoice">
            <select
              id="o-note-template"
              name="noteTemplateId"
              value={draft.noteTemplateId ?? ''}
              onChange={(event) => applyNoteTemplate(event.target.value)}
            >
              <option value="">Tanpa template</option>
              {noteOptions.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.title}
                </option>
              ))}
            </select>
          </Field>
          <Field id="o-wa-template" label="Template pesan WhatsApp">
            <select
              id="o-wa-template"
              name="waTemplateId"
              value={draft.waTemplateId ?? ''}
              onChange={(event) => update({ waTemplateId: event.target.value })}
            >
              <option value="">Template default</option>
              {waOptions.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.title}
                </option>
              ))}
            </select>
          </Field>
          <Field id="o-note" label="Catatan pesanan / invoice" full>
            <textarea
              id="o-note"
              name="note"
              rows="3"
              value={draft.note ?? ''}
              onChange={(event) => update({ note: event.target.value })}
              placeholder="Catatan akan tampil di invoice A4."
            />
          </Field>
          <Field id="o-wa-preview" label="Pratinjau pesan WhatsApp" full>
            <textarea id="o-wa-preview" name="waPreview" rows="4" value={waText} readOnly />
          </Field>
        </FieldGrid>
        <div className="panel__actions">
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => copyMessage(waText)}
            disabled={!waText}
          >
            Salin pesan
          </button>
          {waText && (
            <a className="btn btn--sm" href={waLink(waText)} target="_blank" rel="noreferrer">
              Kirim via WhatsApp
            </a>
          )}
        </div>
      </fieldset>
    </FormPage>
  )
}
