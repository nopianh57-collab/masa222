import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import FormPage from '../../components/FormPage.jsx'
import Field from '../../components/Field.jsx'
import FieldGrid from '../../components/FieldGrid.jsx'
import { EMPTY_CLIENT, newClientId } from '../../utils/clientUtils.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import { useRecordDraft } from '../../hooks/useRecordDraft.js'
import { DASHBOARD_PATHS as D, dashboardPath } from '../../routes/paths.js'
import { todayISO } from '../../utils/filters.js'

// Halaman penuh tambah/ubah klien (menggantikan modal).
export default function ClientFormPage() {
  const { id } = useParams()
  const { clients, saveClient } = useStore()
  const navigate = useNavigate()
  const editing = Boolean(id)
  const [draft, setDraft] = useRecordDraft(clients, id, EMPTY_CLIENT)
  const [saveError, setSaveError] = useState('')

  usePageTitle(editing ? 'Ubah klien' : 'Tambah klien')

  const backTo = dashboardPath(D.clients)

  async function handleSubmit(event) {
    event.preventDefault()
    const name = draft.name.trim()
    const phone = draft.phone.trim()
    if (!name || !phone) return
    try {
      await saveClient({
        ...draft,
        id: editing ? id : newClientId(),
        name,
        phone,
        createdAt: draft.createdAt || todayISO(),
        updatedAt: todayISO(),
        email: (draft.email ?? '').trim(),
        instagram: (draft.instagram ?? '').trim(),
        jenisPengantin: (draft.jenisPengantin ?? '').trim(),
        namaAcara: (draft.namaAcara ?? '').trim(),
        jenisAcara: (draft.jenisAcara ?? '').trim(),
        tanggalAcara: (draft.tanggalAcara ?? '').trim(),
        city: (draft.city ?? '').trim(),
        address: (draft.address ?? '').trim(),
        alamatRumah: (draft.alamatRumah ?? '').trim(),
        notes: (draft.notes ?? '').trim(),
      })
      navigate(backTo)
    } catch (cause) {
      setSaveError(cause?.message || 'Klien gagal disimpan.')
    }
  }

  if (!draft) return null

  const update = (patch) => setDraft((prev) => ({ ...prev, ...patch }))

  return (
    <FormPage
      eyebrow="Kontak & pesanan"
      title={editing ? 'Ubah klien' : 'Tambah klien'}
      subtitle="Data klien dipakai untuk mengisi pesanan, invoice, dan pengiriman cetakan."
      backTo={backTo}
      onSubmit={handleSubmit}
      submitLabel={editing ? 'Simpan perubahan' : 'Simpan klien'}
      onCancel={() => navigate(backTo)}
      error={saveError}
    >
      <FieldGrid>
        <Field id="c-name" label="Nama Pengantin" full>
          <input
            id="c-name"
            name="name"
            value={draft.name ?? ''}
            onChange={(event) => update({ name: event.target.value })}
            required
          />
        </Field>
        <Field id="c-phone" label="Nomor WhatsApp">
          <input
            id="c-phone"
            name="phone"
            value={draft.phone ?? ''}
            onChange={(event) => update({ phone: event.target.value })}
            placeholder="0812…"
            required
          />
        </Field>
        <Field id="c-email" label="Email">
          <input
            id="c-email"
            name="email"
            type="email"
            value={draft.email ?? ''}
            onChange={(event) => update({ email: event.target.value })}
            placeholder="opsional"
          />
        </Field>
        <Field id="c-instagram" label="Instagram">
          <input
            id="c-instagram"
            name="instagram"
            type="text"
            value={draft.instagram ?? ''}
            onChange={(event) => update({ instagram: event.target.value })}
            placeholder="@username"
          />
        </Field>
        <Field id="c-bride-type" label="Jenis Pengantin">
          <select
            id="c-bride-type"
            name="jenisPengantin"
            value={draft.jenisPengantin ?? ''}
            onChange={(event) => update({ jenisPengantin: event.target.value })}
          >
            <option value="">—</option>
            <option value="Langsung">Langsung</option>
            <option value="Melalui planner/vendor">Melalui planner/vendor</option>
            <option value="Lainnya">Lainnya</option>
          </select>
        </Field>
        <Field id="c-event-name" label="Nama Acara Pernikahan">
          <input
            id="c-event-name"
            name="namaAcara"
            value={draft.namaAcara ?? ''}
            onChange={(event) => update({ namaAcara: event.target.value })}
          />
        </Field>
        <Field id="c-event-type" label="Jenis Acara Pernikahan">
          <select
            id="c-event-type"
            name="jenisAcara"
            value={draft.jenisAcara ?? ''}
            onChange={(event) => update({ jenisAcara: event.target.value })}
          >
            <option value="">—</option>
            <option value="Wedding">Wedding</option>
            <option value="Engagement / Sangjit">Engagement / Sangjit</option>
            <option value="Pre-Wedding">Pre-Wedding</option>
            <option value="Wedding Intimate">Wedding Intimate</option>
          </select>
        </Field>
        <Field id="c-event-date" label="Tanggal Acara">
          <input
            id="c-event-date"
            name="tanggalAcara"
            type="date"
            value={draft.tanggalAcara ?? ''}
            onChange={(event) => update({ tanggalAcara: event.target.value })}
          />
        </Field>
        <Field id="c-city" label="Lokasi (Kota)">
          <input
            id="c-city"
            name="city"
            value={draft.city ?? ''}
            onChange={(event) => update({ city: event.target.value })}
          />
        </Field>
        <Field id="c-address" label="Alamat Gedung / Acara" full>
          <input
            id="c-address"
            name="address"
            value={draft.address ?? ''}
            onChange={(event) => update({ address: event.target.value })}
          />
        </Field>
        <Field id="c-home-address" label="Alamat Rumah (Pengiriman Cetakan)" full>
          <textarea
            id="c-home-address"
            name="alamatRumah"
            rows="2"
            value={draft.alamatRumah ?? ''}
            onChange={(event) => update({ alamatRumah: event.target.value })}
          />
        </Field>
        <Field id="c-notes" label="Catatan" full>
          <textarea
            id="c-notes"
            name="notes"
            rows="3"
            value={draft.notes ?? ''}
            onChange={(event) => update({ notes: event.target.value })}
          />
        </Field>
      </FieldGrid>
    </FormPage>
  )
}
