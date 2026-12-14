import { useState } from 'react'
import ModalShell, { ModalCloseButton } from '../ModalShell.jsx'
import Icon from '../Icon.jsx'
import { formatPrice } from '../../data/products.js'
import { orderFinance } from '../../data/dashboard.js'
import { BUSINESS_NAME } from '../../data/brand.js'
import { copyText } from '../../utils/clipboard.js'
import { phoneKey } from '../../utils/clientUtils.jsx'

// Susun pesan pengingat tagihan dari pesanan yang belum lunas.
function billMessage(client, orders, settings) {
  const bank = settings?.bank ?? {}
  const total = orders.reduce((sum, order) => sum + orderFinance(order).remaining, 0)
  return [
    `Halo ${client?.name || 'Bapak/Ibu'}, berikut rincian tagihan yang belum lunas:`,
    ...orders.map((order) => `• ${order.id} — sisa ${formatPrice(orderFinance(order).remaining)}`),
    `Total tagihan: ${formatPrice(total)}`,
    `Rekening ${bank.bankName || '-'} ${bank.accountNumber || '-'} a.n. ${
      bank.accountHolder || BUSINESS_NAME
    }.`,
    'Mohon kirimkan bukti transfer setelah melakukan pembayaran. Terima kasih.',
  ].join('\n')
}

/** Tagihan & chat WhatsApp klien belum lunas: tampilkan rincian, salin, lalu kirim. */
export default function ClientBillChatModal({ open, client, orders = [], settings, onClose }) {
  return (
    <ModalShell open={open && Boolean(client)} labelledBy="client-bill-title" onClose={onClose} wide>
      {client && (
        <ClientBillBody
          key={client.id}
          client={client}
          orders={orders}
          settings={settings}
          onClose={onClose}
        />
      )}
    </ModalShell>
  )
}

function ClientBillBody({ client, orders, settings, onClose }) {
  const total = orders.reduce((sum, order) => sum + orderFinance(order).remaining, 0)
  const [message, setMessage] = useState(() => billMessage(client, orders, settings))
  const [copied, setCopied] = useState(false)
  const [status, setStatus] = useState('')

  const phone = phoneKey(client.phone)

  async function handleCopy() {
    const ok = await copyText(message)
    setCopied(ok)
    if (ok) window.setTimeout(() => setCopied(false), 1800)
    else setStatus('Pesan gagal disalin. Salin manual dari kotak pesan.')
  }

  function handleSend() {
    if (!phone) {
      setStatus('Nomor WhatsApp klien belum valid.')
      return
    }
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank', 'noreferrer')
    setStatus('Chat dibuka di WhatsApp.')
  }

  return (
    <div className="modal__body settlement-chat">
      <div className="invoice-preview__head">
        <h2 id="client-bill-title" className="modal__title">
          Tagihan & chat WhatsApp · {client.name}
        </h2>
        <ModalCloseButton onClick={onClose} />
      </div>

      <p className="settlement-chat__summary" role="status">
        Total tagihan <strong>{formatPrice(total)}</strong> · {orders.length} pesanan belum lunas · WA{' '}
        <strong>{client.phone || '—'}</strong>
      </p>

      <div className="settlement-chat__grid">
        <section className="panel" aria-label="Rincian tagihan">
          <h3 className="panel__title">Rincian tagihan</h3>
          {orders.length === 0 ? (
            <p className="field__hint">Tidak ada tagihan tersisa untuk klien ini.</p>
          ) : (
            <ul className="settlement-chat__history">
              {orders.map((order) => {
                const money = orderFinance(order)
                return (
                  <li key={order.id}>
                    <span className="settlement-chat__meta">
                      {order.id} · {order.status ?? '—'}
                    </span>
                    <span className="settlement-chat__text">
                      Total {formatPrice(money.total)} · DP {formatPrice(money.dp)} · Sisa{' '}
                      {formatPrice(money.remaining)}
                      {order.promo?.code ? ` · promo ${order.promo.code}` : ''}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className="panel" aria-label="Pesan tagihan WhatsApp">
          <h3 className="panel__title">Pesan tagihan WhatsApp</h3>
          <textarea
            id="client-bill-message"
            className="settlement-chat__message"
            rows={10}
            aria-label="Isi pesan tagihan WhatsApp"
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
