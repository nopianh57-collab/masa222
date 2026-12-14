import { useState } from 'react'
import PageHead from './PageHead.jsx'
import SubmitButton from './SubmitButton.jsx'

// Halaman penuh untuk form tambah/ubah. Menggantikan modal: kepala halaman,
// kartu form, lalu footer aksi (Batal + Simpan) yang melekat di dasar kartu.
export default function FormPage({
  eyebrow,
  title,
  subtitle,
  onSubmit,
  submitLabel = 'Simpan',
  cancelLabel = 'Batal',
  onCancel,
  error,
  formClassName = '',
  children,
}) {
  // Status simpan diturunkan dari promise onSubmit agar tiap form otomatis
  // punya indikator loading tanpa state tambahan di pemanggil.
  const [pending, setPending] = useState(false)

  function handleSubmit(event) {
    const result = onSubmit?.(event)
    if (!result || typeof result.then !== 'function') return
    setPending(true)
    result.then(
      () => setPending(false),
      () => setPending(false),
    )
  }

  return (
    <div className="page form-page">
      <PageHead
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle}
      />

      <form className={`panel form-page__card ${formClassName}`.trim()} onSubmit={handleSubmit}>
        <div className="form-page__body">{children}</div>

        {error && (
          <p className="form-page__error field__error" role="alert">
            {error}
          </p>
        )}

        <div className="form-page__footer">
          <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={pending}>
            {cancelLabel}
          </button>
          <SubmitButton loading={pending}>{submitLabel}</SubmitButton>
        </div>
      </form>
    </div>
  )
}
