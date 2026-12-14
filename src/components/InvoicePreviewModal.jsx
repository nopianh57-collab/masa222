import ModalShell, { ModalCloseButton } from './ModalShell.jsx'
import InvoiceDocument from './InvoiceDocument.jsx'
import Icon from './Icon.jsx'
import SubmitButton from './SubmitButton.jsx'
import { printDocument } from '../utils/printDocument.js'

export default function InvoicePreviewModal({
  open,
  onClose,
  onConfirm,
  saving = false,
  order,
  profile,
  products,
  bank,
  noteBody,
  brandName,
  isEditing = false,
}) {
  function handlePrint() {
    const element = document.getElementById('invoice-preview-doc')
    if (element) printDocument(element, `Invoice ${order?.id ?? ''}`)
    else window.print()
  }

  return (
    <ModalShell open={open} labelledBy="invoice-preview-title" onClose={onClose} wide>
      <div className="modal__body invoice-preview">
        <div className="invoice-preview__head">
          <h2 id="invoice-preview-title" className="modal__title">
            Pratinjau dokumen invoice
          </h2>
          <ModalCloseButton onClick={onClose} />
        </div>

        <p className="invoice-preview__notice" role="note">
          <strong>Mode pratinjau.</strong> Tampilan ini mengikuti dokumen invoice. Perubahan belum
          disimpan sampai Anda menekan simpan.
        </p>

        <div className="invoice-preview__stage">
          <InvoiceDocument
            id="invoice-preview-doc"
            order={order}
            profile={profile}
            products={products}
            bank={bank}
            noteBody={noteBody}
            brandName={brandName}
          />
        </div>

        <div className="modal__actions">
          <button type="button" className="btn btn--ghost" onClick={handlePrint}>
            <Icon name="download" size={16} />
            Cetak
          </button>
          <div className="row-actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              <Icon name="arrow-left" size={16} />
              Kembali &amp; edit form
            </button>
            {onConfirm && (
              <SubmitButton type="button" onClick={onConfirm} loading={saving} loadingLabel="Menyimpan…">
                <Icon name="check" size={16} />
                {isEditing ? 'Konfirmasi & simpan' : 'Finalisasi & buat invoice'}
              </SubmitButton>
            )}
          </div>
        </div>
      </div>
    </ModalShell>
  )
}
