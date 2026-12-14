import { useState } from 'react'
import ModalShell, { ModalCloseButton } from '../ModalShell.jsx'
import Field from '../Field.jsx'
import Icon from '../Icon.jsx'
import SubmitButton from '../SubmitButton.jsx'
import { normalizeWaNumber } from '../../data/leads.js'
import { buildLeadTemplateContext, renderTemplate, templatesOfType } from '../../data/templates.js'
import { newTemplateId, templateTypeLabel } from '../../utils/templateUtils.jsx'
import { copyText } from '../../utils/clipboard.js'

/** Chat WhatsApp untuk lead: pilih template (share katalog/paket), sunting, kirim, simpan template. */
export default function LeadChatModal({ open, lead, templates = [], settings, onClose, onSaveTemplate }) {
  return (
    <ModalShell open={open && Boolean(lead)} labelledBy="lead-chat-title" onClose={onClose} wide>
      {lead && (
        <LeadChatBody
          key={lead.id}
          lead={lead}
          templates={templates}
          settings={settings}
          onClose={onClose}
          onSaveTemplate={onSaveTemplate}
        />
      )}
    </ModalShell>
  )
}

function LeadChatBody({ lead, templates, settings, onClose, onSaveTemplate }) {
  const leadTemplates = templatesOfType(templates, 'lead')
  const context = buildLeadTemplateContext(lead, settings)
  const initial = leadTemplates.find((item) => item.isDefault) ?? leadTemplates[0] ?? null
  const [templateId, setTemplateId] = useState(initial?.id ?? '')
  const [message, setMessage] = useState(initial ? renderTemplate(initial.body, context) : '')
  const [newName, setNewName] = useState('')
  const [copied, setCopied] = useState(false)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('')

  const phone = normalizeWaNumber(lead.whatsapp)
  const selected = leadTemplates.find((item) => item.id === templateId) ?? null

  function pickTemplate(id) {
    setTemplateId(id)
    const found = leadTemplates.find((item) => item.id === id)
    setMessage(found ? renderTemplate(found.body, context) : '')
    setStatus('')
  }

  async function handleCopy() {
    const ok = await copyText(message)
    setCopied(ok)
    if (ok) window.setTimeout(() => setCopied(false), 1800)
    else setStatus('Pesan gagal disalin. Salin manual dari kotak pesan.')
  }

  function handleSend() {
    if (!phone) {
      setStatus('Nomor WhatsApp lead belum valid.')
      return
    }
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank', 'noreferrer')
    setStatus('Chat dibuka di WhatsApp.')
  }

  async function handleUpdateSelected() {
    if (!selected) {
      setStatus('Pilih template yang ingin diperbarui.')
      return
    }
    try {
      await onSaveTemplate?.({ ...selected, body: message })
    } catch (saveError) {
      setStatus(saveError?.message || 'Template gagal diperbarui.')
      return
    }
    setStatus(`Template “${selected.title}” diperbarui.`)
  }

  async function handleSaveNew(event) {
    event.preventDefault()
    const title = newName.trim()
    if (!title) {
      setStatus('Isi nama template terlebih dahulu.')
      return
    }
    const created = {
      id: newTemplateId(),
      type: 'lead',
      title,
      body: message,
      isDefault: false,
      createdAt: new Date().toISOString(),
    }
    setSaving(true)
    try {
      await onSaveTemplate?.(created)
    } catch (saveError) {
      setStatus(saveError?.message || 'Template gagal disimpan.')
      return
    } finally {
      setSaving(false)
    }
    setTemplateId(created.id)
    setNewName('')
    setStatus(`Template “${title}” disimpan.`)
  }

  return (
    <div className="modal__body settlement-chat">
      <div className="invoice-preview__head">
        <h2 id="lead-chat-title" className="modal__title">
          Chat WhatsApp · {lead.name}
        </h2>
        <ModalCloseButton onClick={onClose} />
      </div>

      <p className="settlement-chat__summary" role="status">
        Nomor <strong>{lead.whatsapp || '—'}</strong> · {lead.event_category || 'Kategori belum diisi'} ·{' '}
        {lead.status}
      </p>

      <div className="settlement-chat__grid">
        <section className="panel" aria-label="Pesan WhatsApp">
          <h3 className="panel__title">Pesan untuk dikirim</h3>
          <Field id="lead-chat-template" label="Template pesan">
            <select
              id="lead-chat-template"
              value={templateId}
              onChange={(event) => pickTemplate(event.target.value)}
            >
              <option value="">Tulis manual</option>
              {leadTemplates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.title}
                  {template.isDefault ? ' (default)' : ''}
                </option>
              ))}
            </select>
          </Field>
          <textarea
            id="lead-chat-message"
            className="settlement-chat__message"
            rows={10}
            aria-label="Isi pesan WhatsApp"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
          <div className="panel__actions">
            <button type="button" className="btn btn--ghost btn--sm" onClick={handleCopy}>
              Salin pesan
            </button>
            <button type="button" className="btn btn--sm" onClick={handleSend}>
              <Icon name="whatsapp" size={16} />
              Kirim via WhatsApp
            </button>
            {copied && (
              <span className="saved-flag" role="status" aria-live="polite">
                Tersalin
              </span>
            )}
          </div>
        </section>

        <section className="panel" aria-label="Simpan template">
          <h3 className="panel__title">Simpan sebagai template</h3>
          <p className="panel__note">
            Template tersimpan bisa dipakai ulang di semua lead, termasuk template share katalog paket
            dan paket publik.
          </p>

          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={handleUpdateSelected}
            disabled={!selected}
          >
            Perbarui template terpilih
          </button>
          {selected && (
            <p className="field__hint">Terpilih: {templateTypeLabel(selected.type)} · {selected.title}</p>
          )}

          <form className="lead-chat__save" onSubmit={handleSaveNew}>
            <Field id="lead-chat-new-name" label="Template baru">
              <input
                id="lead-chat-new-name"
                type="text"
                placeholder="Contoh: Share paket promo"
                maxLength={80}
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
              />
            </Field>
            <SubmitButton className="btn btn--sm" loading={saving}>Simpan template baru</SubmitButton>
          </form>

          {status && (
            <p className="field__hint" role="status" aria-live="polite">
              {status}
            </p>
          )}
        </section>
      </div>

      <div className="modal__actions">
        <button type="button" className="btn" onClick={onClose}>
          Tutup
        </button>
      </div>
    </div>
  )
}
