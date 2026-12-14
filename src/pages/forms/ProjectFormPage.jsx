import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import FormPage from '../../components/FormPage.jsx'
import Field from '../../components/Field.jsx'
import FieldGrid from '../../components/FieldGrid.jsx'
import ImageUpload from '../../components/ImageUpload.jsx'
import {
  FALLBACK_PROJECT_IMAGE,
  parseProjectLines,
  slugifyProject,
  toProjectDraft,
} from '../../utils/projectAdminUtils.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import { useRecordDraft } from '../../hooks/useRecordDraft.js'
import { DASHBOARD_PATHS as D, dashboardPath } from '../../routes/paths.js'
import { todayISO } from '../../utils/filters.js'

// Bentuk draft kosong sekaligus awal saat mengubah (details -> detailsText).
const EMPTY_PROJECT = toProjectDraft(null)

// Halaman penuh tambah/ubah proyek (menggantikan modal).
export default function ProjectFormPage() {
  const { id } = useParams()
  const { projects, saveProject } = useStore()
  const navigate = useNavigate()
  const editing = Boolean(id)
  const [showNameError, setShowNameError] = useState(false)
  const [saveError, setSaveError] = useState('')

  // Records dipetakan ke bentuk draft agar detail (array) terbaca sebagai teks.
  const projectRecords = useMemo(
    () => projects.map((project) => toProjectDraft(project)),
    [projects],
  )
  const [draft, setDraft] = useRecordDraft(projectRecords, id, EMPTY_PROJECT)

  usePageTitle(editing ? 'Ubah proyek' : 'Tambah proyek')

  const backTo = dashboardPath(D.projects)

  async function handleSave(event) {
    event.preventDefault()
    const name = draft.name.trim()
    if (!name) {
      setShowNameError(true)
      return
    }

    try {
      await saveProject({
        id: editing ? id : slugifyProject(name),
        name,
        category: draft.category.trim() || 'Wedding Session',
        year: draft.year.trim(),
        location: draft.location.trim(),
        summary: draft.summary.trim(),
        story: draft.story.trim(),
        details: parseProjectLines(draft.detailsText),
        gallery: draft.gallery,
        image: draft.image.trim() || FALLBACK_PROJECT_IMAGE,
        createdAt: draft.createdAt || todayISO(),
        updatedAt: todayISO(),
      })
      navigate(backTo)
    } catch (cause) {
      setSaveError(cause?.message || 'Acara gagal disimpan.')
    }
  }

  if (!draft) return null

  const update = (patch) => setDraft((prev) => ({ ...prev, ...patch }))

  return (
    <FormPage
      eyebrow="Dokumentasi acara"
      title={editing ? 'Ubah proyek' : 'Tambah proyek'}
      subtitle="Proyek tampil di halaman Acara dan beranda. Pengelolaan ini terpisah dari katalog paket."
      backTo={backTo}
      onSubmit={handleSave}
      submitLabel={editing ? 'Simpan perubahan' : 'Simpan proyek'}
      onCancel={() => navigate(backTo)}
      error={saveError}
    >
      <FieldGrid>
        <Field id="pr-name" label="Nama Acara" full>
          <input
            id="pr-name"
            name="name"
            type="text"
            value={draft.name ?? ''}
            onChange={(event) => {
              update({ name: event.target.value })
              setShowNameError(false)
            }}
            aria-invalid={showNameError || undefined}
            aria-describedby={showNameError ? 'pr-name-error' : undefined}
            required
          />
          {showNameError && (
            <span className="field__error" id="pr-name-error">
              Masukkan nama Acara.
            </span>
          )}
        </Field>
        <Field id="pr-category" label="Kategori">
          <input
            id="pr-category"
            name="category"
            type="text"
            value={draft.category ?? ''}
            onChange={(event) => update({ category: event.target.value })}
            placeholder="Wedding Session"
          />
        </Field>
        <Field id="pr-location" label="Lokasi">
          <input
            id="pr-location"
            name="location"
            type="text"
            value={draft.location ?? ''}
            onChange={(event) => update({ location: event.target.value })}
            placeholder="Bandung"
          />
        </Field>
        <Field id="pr-year" label="Tahun">
          <input
            id="pr-year"
            name="year"
            type="text"
            value={draft.year ?? ''}
            onChange={(event) => update({ year: event.target.value })}
            placeholder="2026"
          />
        </Field>
        <ImageUpload
          id="pr-image"
          label="Gambar utama"
          value={draft.image ?? ''}
          onChange={(image) => update({ image })}
          full
        />
        <Field id="pr-summary" label="Ringkasan" full>
          <textarea
            id="pr-summary"
            name="summary"
            rows="2"
            value={draft.summary ?? ''}
            onChange={(event) => update({ summary: event.target.value })}
          />
        </Field>
        <Field id="pr-story" label="Ceritanya" full>
          <textarea
            id="pr-story"
            name="story"
            rows="3"
            value={draft.story ?? ''}
            onChange={(event) => update({ story: event.target.value })}
          />
        </Field>
        <Field id="pr-details" label="Detail (satu per baris)" full>
          <textarea
            id="pr-details"
            name="details"
            rows="3"
            value={draft.detailsText ?? ''}
            onChange={(event) => update({ detailsText: event.target.value })}
          />
        </Field>
        <ImageUpload
          id="pr-gallery"
          label="Galeri Acara"
          multiple
          full
          values={draft.gallery ?? []}
          onValuesChange={(gallery) => update({ gallery })}
        />
      </FieldGrid>
    </FormPage>
  )
}
