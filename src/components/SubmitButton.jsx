// Tombol submit dengan state loading. Menonaktifkan tombol saat proses berjalan
// sehingga submit ganda tidak mungkin terjadi; teks berganti jadi loadingLabel.
export default function SubmitButton({
  loading = false,
  disabled = false,
  loadingLabel = 'Menyimpan…',
  className = 'btn',
  type = 'submit',
  children,
  ...rest
}) {
  return (
    <button
      {...rest}
      type={type}
      className={className}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      {loading && <span className="btn__spinner" aria-hidden="true" />}
      <span>{loading ? loadingLabel : children}</span>
    </button>
  )
}
