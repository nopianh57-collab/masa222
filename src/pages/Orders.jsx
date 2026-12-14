import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { createAddOnState, formatPrice } from '../data/products.js'
import { calculateTotals, computeOrderTotals } from '../data/orderTotals.js'
import usePageTitle from '../hooks/usePageTitle.js'
import EmptyState from '../components/EmptyState.jsx'
import { useFeedback } from '../components/FeedbackProvider.jsx'
import DataTable from '../components/DataTable.jsx'
import DateRangeFilter from '../components/DateRangeFilter.jsx'
import FilterBar from '../components/FilterBar.jsx'
import FilterToolbar from '../components/FilterToolbar.jsx'
import MiniStats from '../components/MiniStats.jsx'
import PageHead from '../components/PageHead.jsx'
import SearchField from '../components/SearchField.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import DetailButton from '../components/DetailButton.jsx'
import IconAction from '../components/IconAction.jsx'
import TableActions from '../components/TableActions.jsx'
import OrderCheckoutModal from '../components/orders/OrderCheckoutModal.jsx'
import OrderProofModal from '../components/orders/OrderProofModal.jsx'
import SettlementChatModal from '../components/orders/SettlementChatModal.jsx'
import {
  ORDER_APPROVED,
  ORDER_PENDING,
  ORDER_STATUSES,
  createUniqueOrderId,
  describeOrderAddOn,
  describeOrderLine,
} from '../utils/orderUtils.jsx'
import { financeSummary, orderFinance } from '../data/dashboard.js'
import {
  DASHBOARD_PATHS as D,
  dashboardDetailPath,
  dashboardFormPath,
} from '../routes/paths.js'
import { downloadCsv } from '../utils/csvExport.js'
import { inDateRange, todayISO } from '../utils/filters.js'

export default function Orders() {
  const {
    orders,
    products,
    settings,
    profile,
    saveOrder,
    deleteOrder,
    setOrderStatus,
    approveOrder,
    logSettlementChat,
  } = useStore()
  const { confirm, prompt, notify } = useFeedback()
  const navigate = useNavigate()
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [selected, setSelected] = useState({})
  const [newStatus, setNewStatus] = useState(ORDER_APPROVED)
  const [preview, setPreview] = useState(null)
  const [addOns, setAddOns] = useState(createAddOnState)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('Semua')
  const [range, setRange] = useState({ from: '', to: '' })
  const [settlementFor, setSettlementFor] = useState(null)

  usePageTitle('Pesanan')

  // Ambil ulang dari daftar terbaru agar riwayat chat pelunasan ikut ter-update.
  const settlementOrder = settlementFor
    ? orders.find((order) => order.id === settlementFor.id) ?? settlementFor
    : null

  const pendingCount = orders.filter((order) => order.status === ORDER_PENDING).length
  const finance = financeSummary(orders)

  const columns = [
    {
      key: 'id',
      label: 'ID Booking',
      rowHeader: true,
      render: (order) => (
        <div className="cell-order">
          <span>{order.id}</span>
          {order.proof && (
            <button
              type="button"
              className="proof-btn"
              onClick={() => setPreview(order)}
              aria-label={`Lihat bukti transfer ${order.id}`}
            >
              <img className="proof-thumb" src={order.proof} alt="" />
            </button>
          )}
        </div>
      ),
    },
    {
      key: 'customer',
      label: 'Pengantin & Kontak',
      render: (order) => (
        <div>
          <strong>{order.customer?.name || '—'}</strong>
          <div className="muted">
            {[order.customer?.jenisPengantin, order.customer?.phone].filter(Boolean).join(' · ') || '—'}
          </div>
        </div>
      ),
    },
    {
      key: 'event',
      label: 'Acara & Lokasi',
      render: (order) => (
        <div>
          <span>{order.customer?.namaAcara || order.customer?.jenisAcara || '—'}</span>
          <div className="muted">
            {[order.customer?.jenisAcara, order.customer?.tanggalAcara, order.customer?.city]
              .filter(Boolean)
              .join(' · ') || '—'}
          </div>
        </div>
      ),
    },
    {
      key: 'date',
      label: 'Tgl Pesan',
      className: 'orders-table__secondary',
      render: (order) => order.date || '—',
    },
    {
      key: 'items',
      label: 'Paket / Item',
      render: (order) => <span className="cell-items">{order.items?.join(', ') || '—'}</span>,
    },
    { key: 'total', label: 'Total', render: (order) => formatPrice(order.total) },
    {
      key: 'promo',
      label: 'Promo',
      className: 'orders-table__secondary',
      render: (order) =>
        order.promo?.code ? (
          <div>
            <strong className="promo-code">{order.promo.code}</strong>
            {Number(order.promo.discount) > 0 && (
              <div className="muted">−{formatPrice(order.promo.discount)}</div>
            )}
          </div>
        ) : (
          '—'
        ),
    },
    {
      key: 'dp',
      label: 'DP 50%',
      className: 'orders-table__secondary',
      render: (order) => formatPrice(orderFinance(order).dp),
    },
    { key: 'status', label: 'Status', render: (order) => <StatusBadge status={order.status} /> },
    {
      key: 'action',
      label: 'Aksi',
      render: (order) => {
        const money = orderFinance(order)
        // Tagihan pelunasan hanya relevan setelah pembayaran DP disetujui dan
        // masih ada sisa yang harus ditagih.
        const canSendBill =
          (order.status === ORDER_APPROVED || order.status === 'Selesai') && money.remaining > 0

        return (
          <TableActions>
            <DetailButton to={dashboardDetailPath(D.orders, order.id)} />
            <IconAction
              icon="edit"
              label="Ubah pesanan"
              to={dashboardFormPath(D.orders, order.id)}
            />
            {order.status === ORDER_PENDING && (
              <>
                <IconAction
                  icon="check"
                  label="Setujui pembayaran"
                  variant="primary"
                  onClick={() => handleApprove(order)}
                />
                <IconAction
                  icon="close"
                  label="Tolak pesanan"
                  variant="danger"
                  onClick={() => handleReject(order)}
                />
              </>
            )}
            {canSendBill && (
              <IconAction
                icon="message"
                label="Chat pelunasan"
                onClick={() => setSettlementFor(order)}
              />
            )}
            <IconAction
              icon="trash"
              label="Hapus pesanan"
              variant="danger"
              onClick={() => handleDelete(order)}
            />
          </TableActions>
        )
      },
    },
  ]

  const visibleOrders = orders.filter((order) => {
    const c = order.customer ?? {}
    const text = `${order.id} ${c.name ?? ''} ${c.phone ?? ''} ${c.namaAcara ?? ''} ${c.jenisAcara ?? ''} ${c.city ?? ''} ${c.instagram ?? ''} ${(order.items ?? []).join(' ')}`.toLowerCase()
    return (
      (statusFilter === 'Semua' || order.status === statusFilter) &&
      inDateRange(order.date, range) &&
      text.includes(query.toLowerCase())
    )
  })

  // Keranjang admin dibentuk dari katalog yang sama dengan halaman Paket.
  const lines = products
    .filter((product) => selected[product.id])
    .map((product) => {
      const qty = Math.max(1, Number(selected[product.id].qty) || 1)
      return {
        productId: product.id,
        name: product.name,
        price: product.price,
        currency: product.currency,
        image: product.image,
        tagline: product.tagline,
        eyebrow: product.eyebrow,
        duration: product.duration,
        description: product.description,
        features: product.features ?? [],
        color: product.colors?.[0]?.name ?? '',
        capacity: product.capacities?.[0] ?? '',
        qty,
        lineTotal: product.price * qty,
      }
    })
  const totals = calculateTotals(lines, addOns)

  function toggleProduct(product) {
    setSelected((prev) => {
      const next = { ...prev }
      if (next[product.id]) delete next[product.id]
      else next[product.id] = { qty: 1 }
      return next
    })
  }

  function setQty(product, qty) {
    setSelected((prev) => ({
      ...prev,
      [product.id]: { qty: Math.max(1, Math.min(99, Number(qty) || 1)) },
    }))
  }

  function openNew() {
    setSelected({})
    setAddOns(createAddOnState())
    setNewStatus(ORDER_APPROVED)
    setCheckoutOpen(true)
  }

  function openManual() {
    navigate(dashboardFormPath(D.orders))
  }

  async function handleCreateSubmit({ customer, proof, addOns: chosenAddOns = [], total, promo = null }) {
    if (lines.length === 0) return
    const orderTotals = calculateTotals(lines, chosenAddOns)
    const saleTotals = computeOrderTotals({
      subtotal: orderTotals.subtotal,
      discount: promo?.discount ?? 0,
    })
    const orderId = createUniqueOrderId(orders)
    try {
      await saveOrder({
        id: orderId,
        date: todayISO(),
        status: newStatus,
        subtotal: orderTotals.subtotal,
        total: total ?? saleTotals.total,
        promo,
        items: [...lines.map(describeOrderLine), ...chosenAddOns.map(describeOrderAddOn)],
        addOns: chosenAddOns,
        totals: {
          ...orderTotals,
          discount: saleTotals.discount,
          dp: saleTotals.dp,
          remaining: saleTotals.remaining,
          total: saleTotals.total,
        },
        note: '',
        proof,
        customer,
      })
    } catch (saveError) {
      notify(saveError.message || 'Pesanan gagal disimpan.', { tone: 'error' })
      return
    }
    setSelected({})
    setAddOns(createAddOnState())
    setCheckoutOpen(false)
    notify(`Pesanan ${orderId} disimpan.`, { tone: 'success' })
  }

  async function handleDelete(order) {
    const ok = await confirm({
      title: 'Hapus pesanan?',
      description: `Pesanan “${order.id}” akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`,
      confirmLabel: 'Hapus',
      tone: 'danger',
    })
    if (!ok) return
    try {
      await deleteOrder(order.id)
      notify(`Pesanan ${order.id} dihapus.`, { tone: 'success' })
    } catch (deleteError) {
      notify(deleteError.message || 'Pesanan gagal dihapus.', { tone: 'error' })
    }
  }

  async function handleApprove(order) {
    try {
      const ok = await approveOrder(order.id, profile.name)
      if (ok) notify(`Pembayaran ${order.id} disetujui.`, { tone: 'success' })
    } catch (approveError) {
      notify(approveError.message || 'Pesanan gagal disetujui.', { tone: 'error' })
    }
  }

  async function handleReject(order) {
    const reason = await prompt({
      title: 'Tolak pembayaran',
      description: `Alasan menolak pembayaran ${order.id} (opsional).`,
      inputLabel: 'Alasan',
      placeholder: 'Tulis alasan (opsional)',
      confirmLabel: 'Tolak pembayaran',
      tone: 'danger',
    })
    if (reason === null) return
    try {
      await setOrderStatus(order.id, 'Ditolak', profile.name, reason.trim())
      notify(`Pesanan ${order.id} ditolak.`, { tone: 'success' })
    } catch (rejectError) {
      notify(rejectError.message || 'Pesanan gagal ditolak.', { tone: 'error' })
    }
  }

  function handleExportCsv() {
    if (visibleOrders.length === 0) {
      notify('Tidak ada pesanan yang bisa diekspor.', { tone: 'error' })
      return
    }

    downloadCsv(
      'pesanan-masapoto.csv',
      [
        'ID Booking',
        'Tgl Pesan',
        'Nama Pengantin',
        'Jenis Pengantin',
        'WhatsApp',
        'Email',
        'Instagram',
        'Nama Acara Pernikahan',
        'Jenis Acara Pernikahan',
        'Tanggal Acara',
        'Lokasi (Kota)',
        'Alamat Lengkap / Gedung',
        'Alamat Rumah Pengantin',
        'Item',
        'Subtotal',
        'Kode Promo',
        'Potongan Promo',
        'Total',
        'DP 50%',
        'Pelunasan',
        'Status',
      ],
      visibleOrders.map((order) => {
        const money = orderFinance(order)
        const c = order.customer ?? {}
        return [
          order.id,
          order.date ?? '',
          c.name ?? '',
          c.jenisPengantin ?? '',
          c.phone ?? '',
          c.email ?? '',
          c.instagram ?? '',
          c.namaAcara ?? '',
          c.jenisAcara ?? '',
          c.tanggalAcara ?? '',
          c.city ?? '',
          c.address ?? '',
          c.alamatRumah ?? '',
          (order.items ?? []).join('; '),
          order.subtotal ?? money.total,
          order.promo?.code ?? '',
          Number(order.promo?.discount) || 0,
          money.total,
          money.dp,
          money.remaining,
          order.status,
        ]
      }),
    )
    notify(`${visibleOrders.length} pesanan diekspor ke CSV.`, { tone: 'success' })
  }

  return (
    <div className="page">
      <PageHead
        title="Pesanan"
        subtitle="Buat pesanan dari katalog paket atau input manual, periksa bukti transfer, lalu setujui pembayaran. Pesanan yang dikirim pelanggan lewat halaman Paket juga masuk ke daftar ini."
        actions={
          <div className="row-actions">
            <button type="button" className="btn btn--ghost" onClick={handleExportCsv}>
              Ekspor CSV
            </button>
            <button type="button" className="btn btn--ghost" onClick={openManual}>
              Tambah pesanan manual
            </button>
            <button type="button" className="btn" onClick={openNew}>
              Buat pesanan dari paket
            </button>
          </div>
        }
      />

      {settings.notifications && pendingCount > 0 && (
        <p className="notice notice--pending" role="status">
          {pendingCount} pesanan menunggu konfirmasi pembayaran.
        </p>
      )}

      <MiniStats
        label="Ringkasan pesanan"
        items={[
          { label: 'Semua pesanan', value: orders.length },
          { label: 'Menunggu', value: pendingCount },
          { label: 'Disetujui', value: orders.filter((order) => order.status === ORDER_APPROVED).length },
          { label: 'Selesai', value: orders.filter((order) => order.status === 'Selesai').length },
          { label: 'DP diterima', value: formatPrice(finance.dp) },
          { label: 'Pelunasan H-3', value: formatPrice(finance.remaining) },
        ]}
      />

      <FilterToolbar label="Filter pesanan">
        <FilterBar variant="single" label="Cari pesanan">
          <SearchField
            id="o-search"
            label="Cari pesanan"
            value={query}
            onChange={setQuery}
            placeholder="ID, nama pemesan, atau paket"
          />
        </FilterBar>

        <DateRangeFilter idPrefix="o" from={range.from} to={range.to} onChange={setRange} />

        <div className="quick-filters quick-filters--orders" role="group" aria-label="Filter status pesanan">
          {['Semua', ...ORDER_STATUSES].map((status) => {
            const count =
              status === 'Semua'
                ? orders.length
                : orders.filter((order) => order.status === status).length
            return (
              <button
                key={status}
                type="button"
                className={`chip${statusFilter === status ? ' chip--active' : ''}`}
                aria-pressed={statusFilter === status}
                onClick={() => setStatusFilter(status)}
              >
                {status} <span className="chip__count">{count}</span>
              </button>
            )
          })}
        </div>
      </FilterToolbar>

      {orders.length === 0 ? (
        <EmptyState
          title="Belum ada pesanan."
          description="Pesanan dari halaman Paket akan muncul di sini."
          action={
            <button type="button" className="btn btn--sm" onClick={openNew}>
              Buat pesanan dari paket
            </button>
          }
        />
      ) : visibleOrders.length === 0 ? (
        <EmptyState
          title="Tidak ada pesanan yang cocok."
          description="Ubah kata kunci atau filter status untuk melihat pesanan lain."
        />
      ) : (
        <DataTable
          label="daftar pesanan"
          className="orders-table"
          columns={columns}
          rows={visibleOrders}
          total={orders.length}
          sortable
          pageSize={20}
          showIndex={false}
          emptyTitle="Belum ada pesanan."
          emptyDescription="Pesanan dari halaman Paket akan muncul di sini."
        />
      )}

      {checkoutOpen && (
        <OrderCheckoutModal
          open={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          products={products}
          selected={selected}
          onToggleProduct={toggleProduct}
          onSetQty={setQty}
          lines={lines}
          totals={totals}
          newStatus={newStatus}
          onChangeStatus={setNewStatus}
          onAddOnsChange={setAddOns}
          onSubmit={handleCreateSubmit}
        />
      )}

      <OrderProofModal
        preview={preview}
        onClose={() => setPreview(null)}
        onApprove={handleApprove}
      />

      <SettlementChatModal
        open={Boolean(settlementOrder)}
        order={settlementOrder}
        profile={profile}
        settings={settings}
        onClose={() => setSettlementFor(null)}
        onLog={(entry) => {
          if (!settlementOrder) return
          logSettlementChat(settlementOrder.id, entry).catch((logError) => {
            notify(logError.message || 'Catatan chat pelunasan gagal disimpan.', { tone: 'error' })
          })
        }}
      />
    </div>
  )
}
