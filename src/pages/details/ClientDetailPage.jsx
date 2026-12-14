import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import DetailPage from '../../components/DetailPage.jsx'
import ClientBillChatModal from '../../components/clients/ClientBillChatModal.jsx'
import SettlementModal from '../../components/clients/SettlementModal.jsx'
import { buildClientDetailSections, phoneKey } from '../../utils/clientUtils.jsx'
import { orderFinance } from '../../data/dashboard.js'
import { waLink } from '../../data/brand.js'
import usePageTitle from '../../hooks/usePageTitle.js'
import {
  DASHBOARD_PATHS as D,
  dashboardFormPath,
  dashboardPath,
  orderInvoicePath,
} from '../../routes/paths.js'
import { todayISO } from '../../utils/filters.js'
import { fileToProofDataUrl } from '../../utils/imageUpload.js'

const CLOSED_ORDER_STATUSES = ['Ditolak', 'Dibatalkan']

// Halaman penuh detail klien (menggantikan modal detail).
export default function ClientDetailPage() {
  const { id } = useParams()
  const { clients, orders, settings, profile, settleOrder } = useStore()
  const navigate = useNavigate()
  const [billFor, setBillFor] = useState(null)
  const [settlementOpen, setSettlementOpen] = useState(false)
  const [settlementDraft, setSettlementDraft] = useState(null)
  const [settlementError, setSettlementError] = useState('')

  const client = clients.find((item) => item.id === id) ?? null

  usePageTitle(client ? `Klien ${client.name}` : 'Detail klien')

  const related = client
    ? orders.filter(
        (order) =>
          phoneKey(order.customer?.phone) === phoneKey(client.phone) && phoneKey(client.phone),
      )
    : []
  const detailOrders = related
    .slice()
    .sort((a, b) => String(b.date ?? '').localeCompare(String(a.date ?? '')))
  const activeDetailOrders = detailOrders.filter(
    (order) => !CLOSED_ORDER_STATUSES.includes(order.status),
  )
  const detailFinance = activeDetailOrders.reduce(
    (acc, order) => {
      const money = orderFinance(order)
      acc.total += money.total
      acc.dp += money.dp
      acc.remaining += money.remaining
      return acc
    },
    { total: 0, dp: 0, remaining: 0 },
  )
  const latestInvoiceOrder = activeDetailOrders[0]
  const billOrders = related.filter(
    (order) => !CLOSED_ORDER_STATUSES.includes(order.status) && orderFinance(order).remaining > 0,
  )

  function openSettlement(order) {
    if (!order) return
    setSettlementDraft({
      orderId: order.id,
      amount: orderFinance(order).remaining,
      date: todayISO(),
      proof: null,
      proofName: '',
    })
    setSettlementError('')
    setSettlementOpen(true)
  }

  async function handleSettlementProof(event) {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const { dataUrl } = await fileToProofDataUrl(file)
      setSettlementDraft((prev) => ({ ...prev, proof: dataUrl, proofName: file.name }))
      setSettlementError('')
    } catch (cause) {
      setSettlementError(cause?.message || 'Bukti transfer gagal diproses.')
    }
  }

  async function handleSettlementSubmit(event) {
    event.preventDefault()
    if (!settlementDraft?.proof) {
      setSettlementError('Unggah bukti transfer pelunasan.')
      return
    }
    const amount = Number(settlementDraft.amount) || 0
    if (amount <= 0) {
      setSettlementError('Nominal pelunasan harus lebih dari Rp0.')
      return
    }
    let saved
    try {
      saved = await settleOrder(
        settlementDraft.orderId,
        { amount, date: settlementDraft.date, proof: settlementDraft.proof },
        profile.name,
      )
    } catch (cause) {
      setSettlementError(cause?.message || 'Pelunasan gagal disimpan. Coba lagi.')
      return
    }
    if (!saved) {
      setSettlementError('Pelunasan gagal disimpan. Coba lagi.')
      return
    }
    setSettlementOpen(false)
    setSettlementDraft(null)
  }

  if (!client) {
    return (
      <DetailPage
        eyebrow="Detail klien"
        title="Klien tidak ditemukan"
        backTo={dashboardPath(D.clients)}
        backLabel="Kembali ke klien"
      />
    )
  }

  const links = [
    ...(latestInvoiceOrder
      ? [{ label: 'Invoice terbaru', to: orderInvoicePath(latestInvoiceOrder.id) }]
      : []),
    { label: 'Ubah klien', to: dashboardFormPath('klien', client.id) },
  ]

  const actions = [
    ...(latestInvoiceOrder
      ? [{ label: 'Catat pelunasan', onClick: () => openSettlement(latestInvoiceOrder) }]
      : []),
    ...(detailFinance.remaining > 0
      ? [{ label: 'Tagih WhatsApp', onClick: () => setBillFor(client) }]
      : []),
    { label: 'Buka keuangan', onClick: () => navigate(dashboardPath(D.finance)) },
    ...(client.phone
      ? [
          {
            label: 'Chat WhatsApp',
            onClick: () =>
              window.open(
                waLink(`Halo ${client.name}, saya ingin bertanya tentang layanan.`),
                '_blank',
              ),
          },
        ]
      : []),
  ]

  return (
    <>
      <DetailPage
        eyebrow="Detail klien"
        title={client.name}
        subtitle={client.phone}
        backTo={dashboardPath(D.clients)}
        backLabel="Kembali ke klien"
        sections={buildClientDetailSections(
          client,
          detailOrders,
          activeDetailOrders,
          detailFinance,
        )}
        links={links}
        actions={actions}
      />

      <SettlementModal
        open={settlementOpen}
        draft={settlementDraft}
        error={settlementError}
        orders={activeDetailOrders}
        onClose={() => setSettlementOpen(false)}
        onChange={setSettlementDraft}
        onProofChange={handleSettlementProof}
        onSubmit={handleSettlementSubmit}
      />

      <ClientBillChatModal
        open={Boolean(billFor)}
        client={billFor}
        orders={billFor ? billOrders : []}
        settings={settings}
        onClose={() => setBillFor(null)}
      />
    </>
  )
}
