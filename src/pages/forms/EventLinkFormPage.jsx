import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import FormPage from '../../components/FormPage.jsx'
import Field from '../../components/Field.jsx'
import ImageUpload from '../../components/ImageUpload.jsx'
import {
  COVER_IMAGE,
  emptyEventForm,
  emptyLink,
  isGoogleDriveUrl,
  slugifyPair,
} from '../../utils/weddingEventUtils.js'
import { prepareAssets } from '../../lib/assets.js'
import { supabase } from '../../lib/supabaseClient.js'
import usePageTitle from '../../hooks/usePageTitle.js'
import { DASHBOARD_PATHS as D, dashboardPath } from '../../routes/paths.js'

// Halaman penuh tambah/ubah link acara pengantin (menggantikan form inline).
export default function EventLinkFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const editing = Boolean(id)
  const [form, setForm] = useState(emptyEventForm)
  const [loading, setLoading] = useState(editing)
  const [error, setError] = useState('')
  const slug = slugifyPair(form.groom_name, form.bride_name)

  usePageTitle(editing ? 'Ubah link acara' : 'Tambah link acara')

  const backTo = dashboardPath(D.eventLinks)

  useEffect(() => {
    if (!editing) return
    let active = true

    async function loadEvent() {
      const { data, error: loadError } = await supabase
        .from('wedding_event_pages')
        .select('*')
        .eq('id', id)
        .maybeSingle()

      if (!active) return
      if (loadError) {
        setError(loadError.message || 'Data acara gagal dimuat.')
      } else if (data) {
        setForm({
          bride_name: data.bride_name ?? '',
          groom_name: data.groom_name ?? '',
          drive_links: data.drive_links?.length
            ? data.drive_links.map((link) => ({ ...link, id: link.id ?? crypto.randomUUID() }))
            : [emptyLink()],
          is_published: data.is_published ?? false,
        })
      }
      setLoading(false)
    }

    loadEvent()
    return () => {
      active = false
    }
  }, [editing, id])

  function updateForm(event) {
    const { name, value, type, checked } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  function updateDriveLink(index, key, value) {
    setForm((current) => ({
      ...current,
      drive_links: current.drive_links.map((link, linkIndex) =>
        linkIndex === index ? { ...link, [key]: value } : link,
      ),
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const driveLinks = form.drive_links.map((link) => ({
      id: link.id,
      title: link.title.trim(),
      url: link.url.trim(),
      image: link.image ?? '',
    }))

    try {
      if (!slug) throw new Error('Nama pengantin harus menghasilkan URL yang valid.')
      if (driveLinks.some((link) => !link.title || !link.url)) {
        throw new Error('Lengkapi nama dan URL untuk setiap link Drive.')
      }
      if (driveLinks.some((link) => !isGoogleDriveUrl(link.url))) {
        throw new Error('Gunakan link HTTPS dari drive.google.com atau docs.google.com.')
      }
      const preparedDriveLinks = await prepareAssets(driveLinks, 'wedding-events')
      if (preparedDriveLinks.some((link) => link.image.startsWith('data:'))) {
        throw new Error('Foto gagal diunggah. Periksa koneksi dan coba lagi.')
      }

      const payload = {
        ...(editing ? { id } : {}),
        slug,
        bride_name: form.bride_name.trim(),
        groom_name: form.groom_name.trim(),
        cover_image: COVER_IMAGE,
        drive_links: preparedDriveLinks,
        is_published: form.is_published,
        updated_at: new Date().toISOString(),
      }
      const { error: saveError } = await supabase
        .from('wedding_event_pages')
        .upsert(payload)
        .select('*')
        .single()

      if (saveError) {
        if (saveError.code === '23505') throw new Error('Nama pasangan ini sudah memiliki URL publik.')
        throw saveError
      }

      navigate(backTo)
    } catch (saveError) {
      setError(saveError.message || 'Halaman acara gagal disimpan. Periksa koneksi dan izin admin.')
    }
  }

  if (loading) {
    return (
      <div className="page form-page">
        <p className="panel__note" role="status">
          Memuat data acara…
        </p>
      </div>
    )
  }

  return (
    <FormPage
      eyebrow="Kelola konten"
      title={editing ? 'Ubah link acara' : 'Tambah link acara'}
      subtitle="Buat halaman publik berisi nama pasangan dan tautan foto atau video dari Google Drive."
      backTo={backTo}
      onSubmit={handleSubmit}
      submitLabel={editing ? 'Simpan perubahan' : 'Simpan halaman acara'}
      onCancel={() => navigate(backTo)}
      error={error}
    >
      <div className="wedding-event-admin__cover">
        <img src={COVER_IMAGE} alt="Pratinjau cover halaman acara" />
        <span>Cover publik</span>
      </div>

      <div className="field-grid">
        <Field label="Nama pengantin pria" htmlFor="event-groom-name">
          <input
            id="event-groom-name"
            name="groom_name"
            value={form.groom_name}
            onChange={updateForm}
            maxLength={80}
            required
          />
        </Field>
        <Field label="Nama pengantin wanita" htmlFor="event-bride-name">
          <input
            id="event-bride-name"
            name="bride_name"
            value={form.bride_name}
            onChange={updateForm}
            maxLength={80}
            required
          />
        </Field>
      </div>

      <div className="wedding-event-admin__public-url">
        <span>Link publik</span>
        <code>{slug ? `${window.location.origin}/acara/${slug}` : `${window.location.origin}/acara/nama-pasangan`}</code>
      </div>

      <fieldset className="wedding-event-admin__links">
        <legend>Link Google Drive</legend>
        {form.drive_links.map((link, index) => (
          <div className="wedding-event-admin__drive-row" key={link.id}>
            <div className="wedding-event-admin__drive-fields">
              <Field label={`Nama link ${index + 1}`} htmlFor={`event-link-title-${link.id}`}>
                <input
                  id={`event-link-title-${link.id}`}
                  value={link.title}
                  onChange={(event) => updateDriveLink(index, 'title', event.target.value)}
                  placeholder="Album foto"
                  maxLength={80}
                  required
                />
              </Field>
              <Field label="URL Google Drive" htmlFor={`event-link-url-${link.id}`}>
                <input
                  id={`event-link-url-${link.id}`}
                  type="url"
                  inputMode="url"
                  value={link.url}
                  onChange={(event) => updateDriveLink(index, 'url', event.target.value)}
                  placeholder="https://drive.google.com/..."
                  required
                />
              </Field>
            </div>
            <div className="wedding-event-admin__drive-photo-row">
              <ImageUpload
                id={`event-link-image-${link.id}`}
                label={`Foto kartu ${index + 1}`}
                value={link.image ?? ''}
                onChange={(image) => updateDriveLink(index, 'image', image)}
                hint="JPG, PNG, atau WebP. Otomatis diperkecil sebelum diunggah."
              />
              <button
                className="btn btn--sm btn--ghost"
                type="button"
                aria-label={`Hapus link ${index + 1}`}
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    drive_links:
                      current.drive_links.length === 1
                        ? [emptyLink()]
                        : current.drive_links.filter((_, linkIndex) => linkIndex !== index),
                  }))
                }
              >
                Hapus link
              </button>
            </div>
          </div>
        ))}
        <button
          className="btn btn--sm btn--ghost"
          type="button"
          onClick={() =>
            setForm((current) => ({
              ...current,
              drive_links: [...current.drive_links, emptyLink()],
            }))
          }
        >
          Tambah link Drive
        </button>
      </fieldset>

      <label className="checkbox-label wedding-event-admin__publish">
        <input
          name="is_published"
          type="checkbox"
          checked={form.is_published}
          onChange={updateForm}
        />
        Publikasikan halaman
      </label>
    </FormPage>
  )
}
