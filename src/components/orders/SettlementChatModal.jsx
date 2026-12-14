import { useState } from 'react'
import ModalShell, { ModalCloseButton } from '../ModalShell.jsx'
import InvoiceDocument from '../InvoiceDocument.jsx'
import Icon from '../Icon.jsx'
import { formatPrice } from '../../data/products.js'
import { computeOrderTotals } from '../../data/orderTotals.js'
import { BUSINESS_NAME, waLink } from '../../data/brand.js'
import { printDocument } from '../../utils/printDocument.js'
import { copyText } from '../../utils/clipboard.js'

// Ringkasan tagihan dalam bentuk teks WhatsApp.
function billMessage(order, money, settings) {
  const bank = settings?.bank ?? {}
  const customer = order?.customer ?? {}
  return [
    `Halo ${customer.name || 'Bapak/Ibu'}, berikut tagihan pelunasan pesanan ${order.id}.`,
    `Subtotal: ${formatPrice(money.subtotal)}`,
    order.promo?.code ? `Promo ${order.promo.code}: −${formatPrice(money.discount)}` : '',
    `Total: ${formatPrice(money.total)}`,
    `DP diterima (50%): ${formatPrice(money.dp)}`,
    `Sisa pelunasan: ${formatPrice(money.remaining)}`,
    `Rekening ${bank.bankName || '-'} ${bank.accountNumber || '-'} a.n. ${
      bank.accountHolder || BUSINESS_NAME
    }.`,
    'Mohon kirimkan bukti transfer setelah melakukan pembayaran. Terima kasih.',
  ]
    .filter(Boolean)
    .join('\n')
}

/** Chat pelunasan: kirim WhatsApp tagihan, riwayat chat, dan cetak tagihan. */
export default function SettlementChatModal({ open, order, profile, settings, onClose, onLog }) {
  const [copied, setCopied] = useState(false)
  const money = computeOrderTotals({
    subtotal: order?.subtotal ?? order?.total,
    discount: order?.promo?.discount ?? 0,
    settlement: order?.settlement ?? null,
  })
  const billText = order ? billMessage(order, money, settings) : ''
  const history = order?.settlementChat ?? []

  async function handleCopy() {
    setCopied(await copyText(billText))
  }

  function handleSend() {
    window.open(waLink(billText), '_blank', 'noreferrer')
    onLog?.({ channel: 'WhatsApp', amount: money.remaining, text: billText })
  }

  function handlePrint() {
    const element = document.getElementById('settlement-bill-doc')
    if (element) printDocument(element, `Tagihan ${order?.id ?? ''}`)
    else window.print()
  }

  return (
    <ModalShell
      open={open && Boolean(order)}
      labelledBy="settlement-chat-title"
      onClose={onClose}
      wide
    >
      {order && (
        <div className="modal__body settlement-chat">
          <div className="invoice-preview__head">
            <h2 id="settlement-chat-title" className="modal__title">
              Chat pelunasan · {order.id}
            </h2>
            <ModalCloseButton onClick={onClose} />
          </div>

          <p className="settlement-chat__summary" role="status">
            Total <strong>{formatPrice(money.total)}</strong> · DP{' '}
            <strong>{formatPrice(money.dp)}</strong> · Sisa{' '}
            <strong>{formatPrice(money.remaining)}</strong>
          </p>

          <div className="settlement-chat__stage">
            <InvoiceDocument
              id="settlement-bill-doc"
              order={{ ...order, discountAmount: money.discount }}
              profile={profile}
              bank={settings?.bank ?? {}}
              noteBody={billText}
              brandName={BUSINESS_NAME}
            />
          </div>

          <div className="settlement-chat__grid">
            <section className="panel" aria-label="Pesan tagihan">
              <h3 className="panel__title">Pesan tagihan WhatsApp</h3>
              <pre className="detail-chat settlement-chat__message">{billText}</pre>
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

            <section className="panel" aria-label="Riwayat chat pelunasan">
              <h3 className="panel__title">Riwayat chat pelunasan</h3>
              {history.length === 0 ? (
                <p className="muted">Belum ada chat pelunasan.</p>
              ) : (
                <ul className="settlement-chat__history">
                  {history.map((entry, index) => (
                    <li key={`${entry.at}-${index}`}>
                      <span className="settlement-chat__meta">
                        {new Date(entry.at).toLocaleString('id-ID')} · {entry.channel ?? 'WhatsApp'}
                        {entry.by ? ` · ${entry.by}` : ''}
                        {entry.amount ? ` · ${formatPrice(entry.amount)}` : ''}
                      </span>
                      {entry.text && <span className="settlement-chat__text">{entry.text}</span>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <div className="modal__actions">
            <button type="button" className="btn btn--ghost" onClick={handlePrint}>
              <Icon name="download" size={16} />
              Cetak tagihan
            </button>
            <button type="button" className="btn" onClick={onClose}>
              Tutup
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  )
}
