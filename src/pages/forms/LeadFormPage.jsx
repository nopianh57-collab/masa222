import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import FormPage from '../../components/FormPage.jsx'
import Field from '../../components/Field.jsx'
import FieldGrid from '../../components/FieldGrid.jsx'
import { LEAD_CATEGORIES, LEAD_SOURCES, LEAD_STATUSES } from '../../data/leads.js'
import usePageTitle from '../../hooks/usePageTitle.js'
import { DASHBOARD_PATHS as D, dashboardPath } from '../../routes/paths.js'
import { supabase } from '../../lib/supabaseClient.js'

// Halaman penuh tambah/ubah lead (menggantikan modal).
const EMPTY_LEAD = {
  name: '',
  whatsapp: '',
  event_category: LEAD_CATEGORIES[0],
  source: LEAD_SOURCES[0],
  event_location: '',
  event_date: '',
  notes: '',
  status: 'Baru',
  admin_notes: '',
}

export default function LeadFormPage() {
  const { id } = useParams()
  const { saveLead } = useStore()
  const navigate = useNavigate()
  const editing = Boolean(id)
  const [draft, setDraft] = useState(() => (editing ? null : { ...EMPTY_LEAD }))
  const [error, setError] = useState('')

  usePageTitle(editing ? 'Ubah lead' : 'Tambah lead')

  const backTo = dashboardPath(D.leads)

  useEffect(() => {
    if (!id) {
      setDraft({ ...EMPTY_LEAD })
      return undefined
    }

    let active = true
    setDraft(null)
    setError('')
    supabase.from('leads').select('*').eq('id', id).maybeSingle().then(({ data, error: loadError }) => {
      if (!active) return
      if (loadError) setError(loadError.message || 'Lead gagal dimuat.')
      else if (data) setDraft({ ...EMPTY_LEAD, ...data })
      else setError('Lead tidak ditemukan.')
    })
    return () => { active = false }
  }, [id])

  async function handleSubmit(event) {
    event.preventDefault()
    if (!draft) return
    setError('')
    try {
      await saveLead(editing ? { ...draft, id } : draft)
      navigate(backTo)
    } catch (saveError) {
      setError(saveError?.message || 'Lead gagal disimpan.')
    }
  }

  if (!draft) {
    return (
      <div className="page">
        <p className={error ? 'field__error' : 'panel__note'} role={error ? 'alert' : 'status'}>
          {error || 'Memuat lead...'}
        </p>
        {error && <Link className="btn btn--ghost" to={backTo}>Kembali ke leads</Link>}
      </div>
    )
  }

  const update = (patch) => setDraft((prev) => ({ ...prev, ...patch }))

  return (
    <FormPage
      eyebrow="Data & CRM"
      title={editing ? 'Ubah lead' : 'Tambah lead'}
      subtitle="Catat calon klien yang masuk agar mudah ditindaklanjuti oleh admin."
      backTo={backTo}
      onSubmit={handleSubmit}
      submitLabel={editing ? 'Simpan perubahan' : 'Simpan lead'}
      onCancel={() => navigate(backTo)}
      error={error}
    >
      <FieldGrid>
        <Field label="Nama" htmlFor="admin-lead-name">
          <input
            id="admin-lead-name"
            value={draft.name}
            onChange={(event) => update({ name: event.target.value })}
            maxLength={120}
            required
          />
        </Field>
        <Field label="WhatsApp" htmlFor="admin-lead-wa">
          <input
            id="admin-lead-wa"
            type="tel"
            value={draft.whatsapp}
            onChange={(event) => update({ whatsapp: event.target.value })}
            maxLength={30}
            required
          />
        </Field>
        <Field label="Kategori Acara" htmlFor="admin-lead-cat">
          <select
            id="admin-lead-cat"
            value={draft.event_category}
            onChange={(event) => update({ event_category: event.target.value })}
          >
            {LEAD_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Sumber" htmlFor="admin-lead-source">
          <select
            id="admin-lead-source"
            value={draft.source}
            onChange={(event) => update({ source: event.target.value })}
          >
            {LEAD_SOURCES.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Lokasi Acara" htmlFor="admin-lead-loc">
          <input
            id="admin-lead-loc"
            value={draft.event_location}
            onChange={(event) => update({ event_location: event.target.value })}
            maxLength={200}
          />
        </Field>
        <Field label="Tanggal Acara" htmlFor="admin-lead-date">
          <input
            id="admin-lead-date"
            value={draft.event_date}
            onChange={(event) => update({ event_date: event.target.value })}
            maxLength={40}
          />
        </Field>
        <Field label="Status" htmlFor="admin-lead-status" full>
          <select
            id="admin-lead-status"
            value={draft.status}
            onChange={(event) => update({ status: event.target.value })}
          >
            {LEAD_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Catatan Klien" htmlFor="admin-lead-notes" full>
          <textarea
            id="admin-lead-notes"
            rows={2}
            value={draft.notes}
            onChange={(event) => update({ notes: event.target.value })}
            maxLength={1000}
          />
        </Field>
        <Field label="Catatan Admin (Internal)" htmlFor="admin-lead-admin-notes" full>
          <textarea
            id="admin-lead-admin-notes"
            rows={2}
            value={draft.admin_notes}
            onChange={(event) => update({ admin_notes: event.target.value })}
            maxLength={1000}
          />
        </Field>
      </FieldGrid>
    </FormPage>
  )
}
