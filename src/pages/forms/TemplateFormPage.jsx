import { useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import FormPage from '../../components/FormPage.jsx'
import Field from '../../components/Field.jsx'
import FieldGrid from '../../components/FieldGrid.jsx'
import { TEMPLATE_TYPES } from '../../data/templates.js'
import {
  EMPTY_TEMPLATE,
  TEMPLATE_PLACEHOLDERS,
  newTemplateId,
} from '../../utils/templateUtils.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import { useRecordDraft } from '../../hooks/useRecordDraft.js'
import { DASHBOARD_PATHS as D, dashboardPath } from '../../routes/paths.js'
import { todayISO } from '../../utils/filters.js'

// Halaman penuh tambah/ubah template (menggantikan modal).
export default function TemplateFormPage() {
  const { id } = useParams()
  const { templates, saveTemplate } = useStore()
  const navigate = useNavigate()
  const editing = Boolean(id)
  const [draft, setDraft] = useRecordDraft(templates, id, EMPTY_TEMPLATE)
  const [showTitleError, setShowTitleError] = useState(false)
  const [saveError, setSaveError] = useState('')
  const titleRef = useRef(null)
  const bodyRef = useRef(null)

  usePageTitle(editing ? 'Ubah template' : 'Tambah template')

  const backTo = dashboardPath(D.templates)

  function insertPlaceholder(placeholder) {
    const textarea = bodyRef.current
    if (!textarea) {
      setDraft((prev) => ({ ...prev, body: `${prev.body ?? ''}${placeholder}` }))
      return
    }
    const start = textarea.selectionStart ?? draft.body.length
    const end = textarea.selectionEnd ?? draft.body.length
    const nextBody = `${draft.body.slice(0, start)}${placeholder}${draft.body.slice(end)}`
    setDraft((prev) => ({ ...prev, body: nextBody }))
    window.requestAnimationFrame(() => {
      textarea.focus()
      const pos = start + placeholder.length
      textarea.setSelectionRange(pos, pos)
    })
  }

  async function handleSave(event) {
    event.preventDefault()
    const form = event.currentTarget
    if (!form.checkValidity()) {
      form.querySelector(':invalid')?.focus()
      return
    }
    if (!draft.title.trim()) {
      setShowTitleError(true)
      titleRef.current?.focus()
      return
    }

    try {
      await saveTemplate({
        id: editing ? id : newTemplateId(),
        type: draft.type,
        title: draft.title.trim(),
        body: draft.body.trim(),
        isDefault: Boolean(draft.isDefault),
        createdAt: draft.createdAt || todayISO(),
        updatedAt: todayISO(),
      })
      navigate(backTo)
    } catch (cause) {
      setSaveError(cause?.message || 'Template gagal disimpan.')
    }
  }

  if (!draft) return null

  const update = (patch) => setDraft((prev) => ({ ...prev, ...patch }))

  return (
    <FormPage
      eyebrow="Dokumen pesanan"
      title={editing ? 'Ubah template' : 'Tambah template'}
      subtitle="Template dipakai untuk catatan invoice dan pesan WhatsApp. Placeholder diisi otomatis dari data pesanan."
      backTo={backTo}
      onSubmit={handleSave}
      submitLabel={editing ? 'Simpan perubahan' : 'Simpan template'}
      onCancel={() => navigate(backTo)}
      error={saveError}
    >
      <FieldGrid>
        <Field id="t-type" label="Jenis">
          <select
            id="t-type"
            name="type"
            value={draft.type}
            onChange={(event) => update({ type: event.target.value })}
            required
          >
            {TEMPLATE_TYPES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </Field>
        <Field id="t-title" label="Judul template">
          <input
            id="t-title"
            name="title"
            type="text"
            ref={titleRef}
            value={draft.title}
            onChange={(event) => {
              update({ title: event.target.value })
              setShowTitleError(false)
            }}
            aria-invalid={showTitleError || undefined}
            aria-describedby={showTitleError ? 't-title-error' : undefined}
            required
          />
          {showTitleError && (
            <span className="field__error" id="t-title-error">
              Masukkan judul template.
            </span>
          )}
        </Field>
        <Field id="t-body" label="Isi template" full>
          <div className="quick-filters" role="group" aria-label="Sisipkan placeholder">
            {TEMPLATE_PLACEHOLDERS.map((placeholder) => (
              <button
                key={placeholder}
                type="button"
                className="chip"
                onClick={() => insertPlaceholder(placeholder)}
              >
                {placeholder}
              </button>
            ))}
          </div>
          <textarea
            ref={bodyRef}
            id="t-body"
            name="body"
            rows="6"
            value={draft.body}
            onChange={(event) => update({ body: event.target.value })}
            placeholder="Halo {{nama}}, pesanan {{id}} sudah kami terima."
            required
          />
        </Field>
        <Field as="label" htmlFor="t-default" full className="switch">
          <input
            id="t-default"
            name="isDefault"
            type="checkbox"
            checked={Boolean(draft.isDefault)}
            onChange={(event) => update({ isDefault: event.target.checked })}
          />
          <span>Jadikan template default untuk jenis ini</span>
        </Field>
      </FieldGrid>
    </FormPage>
  )
}
