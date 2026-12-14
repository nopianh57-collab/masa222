import { useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import FormPage from '../../components/FormPage.jsx'
import Field from '../../components/Field.jsx'
import FieldGrid from '../../components/FieldGrid.jsx'
import { normalizePromoCode } from '../../data/promos.js'
import {
  EMPTY_PROMO_DRAFT,
  newPromoId,
  promoFromDraft,
} from '../../utils/promoUtils.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import { useRecordDraft } from '../../hooks/useRecordDraft.js'
import { DASHBOARD_PATHS as D, dashboardPath } from '../../routes/paths.js'

// Nilai awal form promo; konstanta tingkat modul agar efek draft tidak berulang.
const EMPTY_PROMO = EMPTY_PROMO_DRAFT

// Halaman penuh tambah/ubah promo (menggantikan modal).
export default function PromoFormPage() {
  const { id } = useParams()
  const { promos, savePromo } = useStore()
  const navigate = useNavigate()
  const editing = Boolean(id)
  const [draft, setDraft] = useRecordDraft(promos, id, EMPTY_PROMO)
  const [showCodeError, setShowCodeError] = useState(false)
  const [saveError, setSaveError] = useState('')
  const codeInputRef = useRef(null)

  usePageTitle(editing ? 'Ubah promo' : 'Tambah promo')

  const backTo = dashboardPath(D.promos)

  async function handleSave(event) {
    event.preventDefault()
    const code = normalizePromoCode(draft.code)
    if (!code) {
      setShowCodeError(true)
      codeInputRef.current?.focus()
      return
    }
    const duplicated = promos.some(
      (promo) => normalizePromoCode(promo.code) === code && promo.id !== id,
    )
    if (duplicated) {
      setShowCodeError(true)
      codeInputRef.current?.focus()
      return
    }

    try {
      await savePromo(promoFromDraft(draft, editing ? id : newPromoId()))
      navigate(backTo)
    } catch (cause) {
      setSaveError(cause?.message || 'Promo gagal disimpan.')
    }
  }

  if (!draft) return null

  const update = (patch) => setDraft((prev) => ({ ...prev, ...patch }))

  return (
    <FormPage
      eyebrow="Promo & diskon"
      title={editing ? 'Ubah promo' : 'Tambah promo'}
      subtitle="Kode promo dipakai pelanggan saat checkout dan otomatis tampil di halaman Paket bila aktif."
      backTo={backTo}
      onSubmit={handleSave}
      submitLabel={editing ? 'Simpan perubahan' : 'Simpan promo'}
      onCancel={() => navigate(backTo)}
      error={saveError}
    >
      <FieldGrid>
        <Field
          id="promo-code"
          label="Kode promo *"
          hint="Ditulis otomatis huruf besar dan dipakai pelanggan saat checkout."
        >
          <input
            id="promo-code"
            name="code"
            type="text"
            ref={codeInputRef}
            value={draft.code}
            onChange={(event) => {
              update({ code: event.target.value.toUpperCase() })
              setShowCodeError(false)
            }}
            placeholder="Contoh: MAWAR10"
            aria-invalid={showCodeError || undefined}
            aria-describedby={showCodeError ? 'promo-code-error' : undefined}
            required
          />
          {showCodeError && (
            <span className="field__error" id="promo-code-error">
              Kode promo ini sudah dipakai.
            </span>
          )}
        </Field>
        <Field id="promo-name" label="Nama promo">
          <input
            id="promo-name"
            name="name"
            type="text"
            value={draft.name}
            onChange={(event) => update({ name: event.target.value })}
            placeholder="Contoh: Promo Nikah Maret"
          />
        </Field>
        <Field id="promo-discount" label="Potongan (Rp)">
          <input
            id="promo-discount"
            name="discount"
            type="number"
            min="0"
            step="0.01"
            value={draft.discount}
            onChange={(event) => update({ discount: event.target.value })}
            required
          />
        </Field>
        <Field id="promo-quota" label="Kuota pemakaian" hint="Isi 0 untuk tanpa batas.">
          <input
            id="promo-quota"
            name="quota"
            type="number"
            min="0"
            value={draft.quota}
            onChange={(event) => update({ quota: event.target.value })}
          />
        </Field>
        <Field id="promo-start" label="Berlaku mulai (opsional)">
          <input
            id="promo-start"
            name="startDate"
            type="date"
            value={draft.startDate}
            onChange={(event) => update({ startDate: event.target.value })}
          />
        </Field>
        <Field id="promo-end" label="Berlaku sampai (opsional)">
          <input
            id="promo-end"
            name="endDate"
            type="date"
            value={draft.endDate}
            onChange={(event) => update({ endDate: event.target.value })}
          />
        </Field>
        <Field as="label" htmlFor="promo-active" full className="switch">
          <input
            id="promo-active"
            name="active"
            type="checkbox"
            checked={Boolean(draft.active)}
            onChange={(event) => update({ active: event.target.checked })}
          />
          <span>Aktifkan promo ini (tampil di halaman Paket dan bisa dipakai di pesanan)</span>
        </Field>
        <Field id="promo-note" label="Catatan" full>
          <textarea
            id="promo-note"
            name="note"
            rows="3"
            value={draft.note}
            onChange={(event) => update({ note: event.target.value })}
            placeholder="Syarat promo atau keterangan internal."
          />
        </Field>
      </FieldGrid>
    </FormPage>
  )
}
