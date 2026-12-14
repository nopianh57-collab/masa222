import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import FormPage from '../../components/FormPage.jsx'
import Field from '../../components/Field.jsx'
import FieldGrid from '../../components/FieldGrid.jsx'
import ImageUpload from '../../components/ImageUpload.jsx'
import RupiahInput from '../../components/RupiahInput.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import { useRecordDraft } from '../../hooks/useRecordDraft.js'
import {
  FALLBACK_PRODUCT_IMAGE,
  preservedProductFields,
  slugifyProduct,
  toProductDraft,
} from '../../utils/productAdminUtils.jsx'
import { DASHBOARD_PATHS as D, dashboardPath } from '../../routes/paths.js'
import { formatPrice } from '../../data/products.js'
import { todayISO } from '../../utils/filters.js'

const EMPTY_PACKAGE = toProductDraft(null)

const CATEGORY_OPTIONS = [
  { value: 'Pre-Wedding Photography', label: 'Pre-Wedding Photography' },
  { value: 'Pre-Wedding Photo & Video', label: 'Pre-Wedding Photo & Video' },
  { value: 'Engagement / Sangjit', label: 'Engagement / Sangjit' },
  { value: 'Wedding Session', label: 'Wedding Session' },
  { value: 'Wedding Intimate', label: 'Wedding Intimate' },
]

// Halaman penuh tambah/ubah paket (menggantikan modal).
export default function PackageFormPage() {
  const { id } = useParams()
  const { products, saveProduct } = useStore()
  const navigate = useNavigate()
  const editing = Boolean(id)
  const [draft, setDraft] = useRecordDraft(products, id, EMPTY_PACKAGE)
  const [showNameError, setShowNameError] = useState(false)
  const [saveError, setSaveError] = useState('')

  usePageTitle(editing ? 'Ubah paket' : 'Tambah paket')

  const backTo = dashboardPath(D.packages)

  async function handleSave(event) {
    event.preventDefault()
    const name = draft.name.trim()

    if (!name) {
      setShowNameError(true)
      document.getElementById('p-name')?.focus()
      return
    }

    const original = products.find((product) => product.id === id)
    const price = Number(draft.price) || 0

    try {
      await saveProduct({
        ...(original ?? preservedProductFields()),
        id: id ?? slugifyProduct(name),
        name,
        tagline: (draft.tagline ?? '').trim() || name,
        eyebrow: draft.eyebrow.trim(),
        category: draft.category,
        duration: draft.duration.trim(),
        description: draft.description.trim(),
        features: draft.featuresText
          .split('\n')
          .map((feature) => String(feature).trim())
          .filter(Boolean),
        price,
        priceLabel: formatPrice(price),
        stock: Number(draft.stock) || 0,
        image: draft.image.trim() || FALLBACK_PRODUCT_IMAGE,
        createdAt: draft.createdAt || todayISO(),
        updatedAt: todayISO(),
      })
      navigate(backTo)
    } catch (cause) {
      setSaveError(cause?.message || 'Paket gagal disimpan.')
    }
  }

  if (!draft) return null

  const update = (patch) => setDraft((prev) => ({ ...prev, ...patch }))

  const categoryOptions = Array.from(
    new Map(CATEGORY_OPTIONS.map((option) => [option.value, option])).values(),
  )
  if (!categoryOptions.some((option) => option.value === draft.category)) {
    categoryOptions.unshift({ value: draft.category, label: draft.category })
  }

  return (
    <FormPage
      eyebrow="Konten publik"
      title={editing ? 'Ubah paket' : 'Tambah paket'}
      subtitle="Form hanya mengisi isi paket: nama, kategori, durasi, deskripsi, daftar isi, harga, dan gambar. Checkout tetap di halaman Paket."
      backTo={backTo}
      onSubmit={handleSave}
      submitLabel={editing ? 'Simpan perubahan' : 'Simpan paket'}
      onCancel={() => navigate(backTo)}
      error={saveError}
    >
      <FieldGrid>
        <Field id="p-name" label="Nama paket" full>
          <input
            id="p-name"
            name="name"
            type="text"
            value={draft.name}
            onChange={(event) => {
              update({ name: event.target.value })
              setShowNameError(false)
            }}
            aria-invalid={showNameError || undefined}
            aria-describedby={showNameError ? 'p-name-error' : undefined}
            required
          />
          {showNameError && (
            <span className="field__error" id="p-name-error">
              Masukkan nama paket.
            </span>
          )}
        </Field>

        <Field id="p-tagline" label="Judul kartu / tagline" full>
          <input
            id="p-tagline"
            name="tagline"
            type="text"
            value={draft.tagline ?? ''}
            onChange={(event) => update({ tagline: event.target.value })}
            placeholder="Contoh: PRE-WEDDING SESSION — GOLD"
          />
        </Field>

        <Field id="p-category" label="Kategori" hint="Diambil dari nama booth di menu Layanan.">
          <select
            id="p-category"
            name="category"
            value={draft.category}
            onChange={(event) => update({ category: event.target.value })}
            required
          >
            {categoryOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>

        <Field id="p-duration" label="Durasi">
          <input
            id="p-duration"
            name="duration"
            type="text"
            value={draft.duration}
            onChange={(event) => update({ duration: event.target.value })}
            placeholder="Max 3 hours"
          />
        </Field>

        <Field id="p-eyebrow" label="Label kartu">
          <input
            id="p-eyebrow"
            name="eyebrow"
            type="text"
            value={draft.eyebrow}
            onChange={(event) => update({ eyebrow: event.target.value })}
            placeholder="Paling diminati"
          />
        </Field>

        <Field id="p-stock" label="Stok">
          <input
            id="p-stock"
            name="stock"
            type="number"
            min="0"
            value={draft.stock}
            onChange={(event) => update({ stock: event.target.value })}
            required
          />
        </Field>

        <Field id="p-description" label="Deskripsi paket" full>
          <textarea
            id="p-description"
            name="description"
            rows="2"
            value={draft.description}
            onChange={(event) => update({ description: event.target.value })}
            placeholder="Penjelasan singkat paket yang tampil di kartu."
          />
        </Field>

        <Field id="p-features" label="Isi paket (satu per baris)" full>
          <textarea
            id="p-features"
            name="features"
            rows="4"
            value={draft.featuresText}
            onChange={(event) => update({ featuresText: event.target.value })}
            placeholder={'1 Operator\n1 Asisten\nUnlimited Print'}
          />
        </Field>

        <Field
          id="p-price"
          label="Harga (Rp)"
          hint="Label harga dibentuk otomatis dari angka ini."
        >
          <RupiahInput
            id="p-price"
            name="price"
            value={draft.price}
            onChange={(price) => update({ price })}
            required
          />
        </Field>

        <ImageUpload
          id="p-image"
          label="Gambar kartu"
          full
          value={draft.image}
          onChange={(image) => update({ image })}
        />
      </FieldGrid>
    </FormPage>
  )
}
