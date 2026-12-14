import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import FormPage from '../../components/FormPage.jsx'
import Field from '../../components/Field.jsx'
import FieldGrid from '../../components/FieldGrid.jsx'
import { useFeedback } from '../../components/FeedbackProvider.jsx'
import ImageUpload from '../../components/ImageUpload.jsx'
import RupiahInput from '../../components/RupiahInput.jsx'
import { CATALOG_CATEGORY_OPTIONS } from '../../data/catalogPage.js'
import usePageTitle from '../../hooks/usePageTitle.js'
import { useRecordDraft } from '../../hooks/useRecordDraft.js'
import {
  FALLBACK_CATALOG_IMAGE,
  MAX_CATALOG_IMAGES,
  catalogImagesFromDraft,
  slugifyCatalogPackage,
  toCatalogDraft,
  toLines,
} from '../../utils/catalogPackageUtils.jsx'
import { DASHBOARD_PATHS as D, dashboardPath } from '../../routes/paths.js'

// Bentuk draft kosong sekaligus awal saat mengubah (features/sop -> teks).
const EMPTY_CATALOG = toCatalogDraft(null)

// Halaman penuh tambah/ubah paket katalog (menggantikan modal).
export default function CatalogFormPage() {
  const { id } = useParams()
  const { catalogPackages, saveCatalogPackage } = useStore()
  const { notify } = useFeedback()
  const navigate = useNavigate()
  const editing = Boolean(id)
  const [showNameError, setShowNameError] = useState(false)

  // Records dipetakan ke bentuk draft agar isi/SOP (array) terbaca sebagai teks.
  const catalogRecords = useMemo(
    () => catalogPackages.map((pack) => ({ ...toCatalogDraft(pack), id: pack.id })),
    [catalogPackages],
  )
  const [draft, setDraft] = useRecordDraft(catalogRecords, id, EMPTY_CATALOG)

  usePageTitle(editing ? 'Ubah paket katalog' : 'Tambah paket katalog')

  const backTo = dashboardPath(D.catalog)

  async function handleSave(event) {
    event.preventDefault()
    const name = draft.name.trim()

    if (!name) {
      setShowNameError(true)
      document.getElementById('cp-name')?.focus()
      return
    }

    const { images, image } = catalogImagesFromDraft(draft)
    const pack = {
      id: editing ? id : slugifyCatalogPackage(name),
      category: draft.category,
      name,
      tagline: draft.tagline.trim(),
      duration: draft.duration.trim(),
      description: draft.description.trim(),
      features: toLines(draft.featuresText),
      sop: toLines(draft.sopText),
      price: Number(draft.price) || 0,
      image: image || FALLBACK_CATALOG_IMAGE,
      images,
    }

    try {
      await saveCatalogPackage(pack)
      navigate(backTo)
    } catch (saveError) {
      notify(saveError.message || 'Paket katalog gagal disimpan.', { tone: 'error' })
    }
  }

  if (!draft) return null

  const update = (patch) => setDraft((prev) => ({ ...prev, ...patch }))

  return (
    <FormPage
      eyebrow="Konten publik"
      title={editing ? 'Ubah paket katalog' : 'Tambah paket katalog'}
      subtitle="Kartu paket tampil di halaman katalog read-only. Setiap paket punya isi dan SOP kerjanya sendiri."
      backTo={backTo}
      onSubmit={handleSave}
      submitLabel={editing ? 'Simpan perubahan' : 'Simpan paket katalog'}
      onCancel={() => navigate(backTo)}
    >
      <FieldGrid>
        <Field id="cp-name" label="Nama paket" full>
          <input
            id="cp-name"
            name="name"
            type="text"
            value={draft.name}
            onChange={(event) => {
              update({ name: event.target.value })
              setShowNameError(false)
            }}
            aria-invalid={showNameError || undefined}
            aria-describedby={showNameError ? 'cp-name-error' : undefined}
            required
          />
          {showNameError && (
            <span className="field__error" id="cp-name-error">
              Masukkan nama paket.
            </span>
          )}
        </Field>

        <Field id="cp-category" label="Kategori / kelompok kartu">
          <select
            id="cp-category"
            name="category"
            value={draft.category}
            onChange={(event) => update({ category: event.target.value })}
            required
          >
            {CATALOG_CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>

        <Field id="cp-duration" label="Durasi">
          <input
            id="cp-duration"
            name="duration"
            type="text"
            value={draft.duration}
            onChange={(event) => update({ duration: event.target.value })}
            placeholder="Max. 6 hours"
          />
        </Field>

        <Field id="cp-tagline" label="Judul kartu / tagline" full>
          <input
            id="cp-tagline"
            name="tagline"
            type="text"
            value={draft.tagline}
            onChange={(event) => update({ tagline: event.target.value })}
            placeholder="Half Day Session"
          />
        </Field>

        <Field id="cp-description" label="Deskripsi paket" full>
          <textarea
            id="cp-description"
            name="description"
            rows="2"
            value={draft.description}
            onChange={(event) => update({ description: event.target.value })}
            placeholder="Penjelasan singkat paket yang tampil di kartu."
          />
        </Field>

        <Field id="cp-features" label="Isi paket (satu per baris)" full>
          <textarea
            id="cp-features"
            name="features"
            rows="4"
            value={draft.featuresText}
            onChange={(event) => update({ featuresText: event.target.value })}
            placeholder={'1 Photographer\n1 Assist\n2 Location'}
          />
        </Field>

        <Field id="cp-sop" label="SOP kerja (satu per baris)" full>
          <textarea
            id="cp-sop"
            name="sop"
            rows="4"
            value={draft.sopText}
            onChange={(event) => update({ sopText: event.target.value })}
            placeholder={'DP 50% diterima, lalu tanggal sesi dikunci.\nPelunasan 3 hari sebelum pengambilan gambar.'}
          />
        </Field>

        <Field
          id="cp-price"
          label="Harga (Rp)"
          hint="Label harga dibentuk otomatis dari angka ini."
        >
          <RupiahInput
            id="cp-price"
            name="price"
            value={draft.price}
            onChange={(price) => update({ price })}
            required
          />
        </Field>

        <ImageUpload
          id="cp-images"
          label="Gambar kartu"
          full
          multiple
          values={draft.images}
          onValuesChange={(images) => update({ images: images.slice(0, MAX_CATALOG_IMAGES) })}
          hint={`JPG, PNG, atau WebP. Otomatis diperkecil ke WebP ±300 KB. Maksimal ${MAX_CATALOG_IMAGES} gambar (foto pertama jadi sampul), 12 MB per berkas.`}
        />
      </FieldGrid>
    </FormPage>
  )
}
