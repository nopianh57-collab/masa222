import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { BUSINESS_NAME, waLink } from '../data/brand.js'
import { LEAD_CATEGORIES, LEAD_SOURCES } from '../data/leads.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { PUBLIC_PATHS } from '../routes/paths.js'
import HeroSlider from '../components/HeroSlider.jsx'
import FileUpload from '../components/FileUpload.jsx'
import SubmitButton from '../components/SubmitButton.jsx'
import { uploadFileWithProgress } from '../lib/assets.js'

const INITIAL_FORM = {
  name: '',
  whatsapp: '',
  event_category: LEAD_CATEGORIES[0],
  source: LEAD_SOURCES[0],
  event_location: '',
  event_date: '',
  notes: '',
}

const HERO_SLIDES = [
  {
    image: '/assets/home/waktu-foto/hero.png',
    alt: 'Contoh layanan Waktu Foto Booth',
    title: 'Momen yang ingin diingat',
  },
  {
    image: '/assets/home/waktu-foto/gallery.png',
    alt: 'Contoh hasil dokumentasi acara',
    title: 'Cerita dari hari istimewa',
  },
  {
    image: '/assets/home/waktu-foto/print.png',
    alt: 'Hasil cetak foto acara',
    title: 'Kenangan dalam bentuk cetak',
  },
]

export default function PublicLeadForm() {
  const { submitPublicLead } = useStore()
  const [form, setForm] = useState(INITIAL_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [attachmentPath, setAttachmentPath] = useState(null)

  usePageTitle('Form Konsultasi & Leads')

  async function handleFileUpload(files, { bucket, path, onProgress }) {
    if (files.length === 0) return

    try {
      const filePath = await uploadFileWithProgress(files[0], { bucket, path, onProgress })
      setAttachmentPath(filePath)
      return filePath
    } catch (err) {
      setAttachmentPath(null)
      throw err
    }
  }

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const formEl = event.currentTarget
    if (!formEl.checkValidity()) {
      const firstInvalid = formEl.querySelector(':invalid')
      if (firstInvalid && typeof firstInvalid.focus === 'function') firstInvalid.focus()
      formEl.reportValidity()
      return
    }

    setSubmitting(true)
    setError('')
    try {
      await submitPublicLead({ ...form, attachment_path: attachmentPath })
      setSubmitted(true)
      setForm(INITIAL_FORM)
      setAttachmentPath(null)
    } catch (submitError) {
      setError(
        submitError?.message ||
          'Data belum berhasil dikirim. Silakan coba lagi atau hubungi kami via WhatsApp.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const waConsultUrl = waLink(
    `Halo ${BUSINESS_NAME}, saya ingin konsultasi mengenai pricelist & dokumentasi acara.`,
  )

  return (
    <div className="pf-page pf-page--leads">
      <div className="page page--narrow lead-form-page">
        <header className="lead-form-page__head">
          <p className="pd-eyebrow">{BUSINESS_NAME} · Konsultasi</p>
          <h1 className="page-title">Form Konsultasi Acara</h1>
          <p className="page-sub">
            Isi detail acara Anda di bawah ini agar tim kami dapat mengirimkan pricelist dan
            rekomendasi paket yang sesuai.
          </p>
        </header>

        {/* Hero Slider - Second Hero Section */}
        <section className="lead-form-page__hero">
          <HeroSlider slides={HERO_SLIDES} autoPlayInterval={6000} />
        </section>

        {submitted ? (
          <section className="panel lead-form-success" role="status" aria-live="polite">
            <p className="pd-eyebrow">Data diterima</p>
            <h2 className="panel__title">Terima kasih sudah menghubungi {BUSINESS_NAME}</h2>
            <p className="panel__note">
              Data Anda sudah kami terima. Tim admin akan segera menghubungi Anda melalui WhatsApp
              untuk konsultasi dan pricelist.
            </p>
            <div className="panel__actions">
              <a className="btn" href={waConsultUrl} target="_blank" rel="noreferrer">
                Chat via WhatsApp sekarang
              </a>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setSubmitted(false)}
              >
                Isi form lagi
              </button>
              <Link className="link-btn" to={PUBLIC_PATHS.packages}>
                Lihat paket
              </Link>
            </div>
          </section>
        ) : (
          <form className="panel lead-form" onSubmit={handleSubmit} noValidate>
            {error && (
              <p className="field__error lead-form__error" role="alert">
                {error}
              </p>
            )}

            <div className="field-grid">
              <div className="field">
                <label htmlFor="lead-name">
                  Nama <span className="field__req" aria-hidden="true">*</span>
                </label>
                <input
                  id="lead-name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={updateField}
                  placeholder="Nama lengkap Anda"
                  autoComplete="name"
                  maxLength={120}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="lead-whatsapp">
                  WhatsApp <span className="field__req" aria-hidden="true">*</span>
                </label>
                <input
                  id="lead-whatsapp"
                  name="whatsapp"
                  type="tel"
                  value={form.whatsapp}
                  onChange={updateField}
                  placeholder="08123456789"
                  autoComplete="tel"
                  maxLength={30}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="lead-category">Kategori Acara</label>
                <select
                  id="lead-category"
                  name="event_category"
                  value={form.event_category}
                  onChange={updateField}
                >
                  {LEAD_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="lead-source">Dari mana kamu mengetahui kami</label>
                <select
                  id="lead-source"
                  name="source"
                  value={form.source}
                  onChange={updateField}
                >
                  {LEAD_SOURCES.map((source) => (
                    <option key={source} value={source}>
                      {source}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="lead-location">Lokasi Acara</label>
                <input
                  id="lead-location"
                  name="event_location"
                  type="text"
                  value={form.event_location}
                  onChange={updateField}
                  placeholder="Kota / nama gedung (opsional)"
                  autoComplete="address-level2"
                  maxLength={200}
                />
              </div>

              <div className="field">
                <label htmlFor="lead-date">Tanggal Acara</label>
                <input
                  id="lead-date"
                  name="event_date"
                  type="text"
                  value={form.event_date}
                  onChange={updateField}
                  placeholder="dd/mm/tttt (opsional)"
                  maxLength={40}
                />
              </div>

              <div className="field field--full">
                <label htmlFor="lead-notes">Catatan</label>
                <textarea
                  id="lead-notes"
                  name="notes"
                  rows={3}
                  value={form.notes}
                  onChange={updateField}
                  placeholder="Ceritakan konsep, jumlah sesi, atau pertanyaan Anda..."
                  maxLength={1000}
                />
              </div>

              <div className="field field--full">
                <label>Lampiran (Opsional)</label>
                <FileUpload
                  onUpload={handleFileUpload}
                  bucket="lead-attachments"
                  path="leads"
                  allowedTypes={['application/pdf', 'image/jpeg', 'image/png', 'image/webp']}
                  maxSize={10 * 1024 * 1024}
                  maxFiles={1}
                  accept=".pdf,.jpg,.jpeg,.png,.webp"
                  label="Upload referensi atau dokumen"
                  disabled={submitting}
                />
                {attachmentPath && (
                  <p className="field__hint" role="status">Lampiran berhasil diunggah.</p>
                )}
              </div>
            </div>

            <div className="lead-form__actions">
              <SubmitButton className="btn btn--block" loading={submitting} loadingLabel="Mengirim...">
                Kirim Data
              </SubmitButton>
              <a
                className="btn btn--ghost btn--block"
                href={waConsultUrl}
                target="_blank"
                rel="noreferrer"
              >
                Atau chat via WhatsApp
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
