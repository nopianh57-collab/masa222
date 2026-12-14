import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import DataTable from '../components/DataTable.jsx'
import DateRangeFilter from '../components/DateRangeFilter.jsx'
import DetailButton from '../components/DetailButton.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { useFeedback } from '../components/FeedbackProvider.jsx'
import FilterBar from '../components/FilterBar.jsx'
import FilterToolbar from '../components/FilterToolbar.jsx'
import IconAction from '../components/IconAction.jsx'
import MiniStats from '../components/MiniStats.jsx'
import PageHead from '../components/PageHead.jsx'
import SearchField from '../components/SearchField.jsx'
import TableActions from '../components/TableActions.jsx'
import ClientBillChatModal from '../components/clients/ClientBillChatModal.jsx'
import { phoneKey } from '../utils/clientUtils.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { formatPrice } from '../data/products.js'
import { orderFinance } from '../data/dashboard.js'
import { DASHBOARD_PATHS as D, dashboardDetailPath, dashboardFormPath } from '../routes/paths.js'
import { downloadCsv } from '../utils/csvExport.js'
import { dateOf, inDateRange, todayISO } from '../utils/filters.js'

// Tab tabel klien. "Pengantin bulan ini" memakai tanggal acara, "Aktif" pesanan
// yang masih berjalan, "Selesai" pesanan tuntas, "Belum lunas" sisa pembayaran.
const CLIENT_TABS = ['Semua', 'Pengantin bulan ini', 'Aktif', 'Selesai', 'Belum lunas']
const ACTIVE_ORDER_STATUSES = ['Menunggu', 'Disetujui']
const FINISHED_ORDER_STATUSES = ['Selesai']
const CLOSED_ORDER_STATUSES = ['Ditolak', 'Dibatalkan']

export default function Clients() {
  const { clients, orders, deleteClient, settings } = useStore()
  const { confirm, notify } = useFeedback()
  const [billFor, setBillFor] = useState(null)
  const [query, setQuery] = useState('')
  const [range, setRange] = useState({ from: '', to: '' })
  const [tab, setTab] = useState('Semua')
  const navigate = useNavigate()

  usePageTitle('Kelola klien')

  function relatedOrders(client) {
    return orders.filter(
      (order) => phoneKey(order.customer?.phone) === phoneKey(client.phone) && phoneKey(client.phone),
    )
  }

  function clientDate(client) {
    const latest = relatedOrders(client)
      .map((order) => order.date)
      .filter(Boolean)
      .sort()
      .at(-1)
    return latest || dateOf(client, todayISO())
  }

  function unsettledOrders(client) {
    return relatedOrders(client).filter(
      (order) =>
        !CLOSED_ORDER_STATUSES.includes(order.status) && orderFinance(order).remaining > 0,
    )
  }

  function clientOutstanding(client) {
    return unsettledOrders(client).reduce(
      (sum, order) => sum + orderFinance(order).remaining,
      0,
    )
  }

  function hasOrderStatus(client, statuses) {
    return relatedOrders(client).some((order) => statuses.includes(order.status))
  }

  function isEventThisMonth(client) {
    const month = todayISO().slice(0, 7)
    const dates = [
      client.tanggalAcara,
      ...relatedOrders(client).map((order) => order.customer?.tanggalAcara),
    ].filter(Boolean)
    return dates.some((date) => String(date).slice(0, 7) === month)
  }

  const tabMatches = {
    'Pengantin bulan ini': isEventThisMonth,
    Aktif: (client) => hasOrderStatus(client, ACTIVE_ORDER_STATUSES),
    Selesai: (client) => hasOrderStatus(client, FINISHED_ORDER_STATUSES),
    'Belum lunas': (client) => clientOutstanding(client) > 0,
  }
  const tabCount = (option) =>
    option === 'Semua' ? clients.length : clients.filter(tabMatches[option]).length

  const visible = clients.filter((client) => {
    const text = `${client.name} ${client.phone} ${client.email ?? ''}`.toLowerCase()
    const matchesTab = tab === 'Semua' || tabMatches[tab](client)
    return matchesTab && inDateRange(clientDate(client), range) && text.includes(query.toLowerCase())
  })
  const withOrders = clients.filter((client) => relatedOrders(client).length > 0).length
  const totalValue = clients.reduce(
    (sum, client) =>
      sum + relatedOrders(client).reduce((acc, order) => acc + orderFinance(order).total, 0),
    0,
  )

  const columns = [
    {
      key: 'name',
      label: 'Klien',
      rowHeader: true,
      render: (client) => (
        <div className="cell-client">
          <span className="avatar avatar--sm" aria-hidden="true">
            {String(client.name ?? '?').trim().slice(0, 1).toUpperCase()}
          </span>
          <span>{client.name}</span>
        </div>
      ),
    },
    { key: 'phone', label: 'WhatsApp', render: (client) => client.phone || '—' },
    { key: 'email', label: 'Email', render: (client) => client.email || '—' },
    { key: 'orders', label: 'Pesanan', render: (client) => relatedOrders(client).length },
    {
      key: 'tagihan',
      label: 'Tagihan',
      render: (client) => {
        const outstanding = clientOutstanding(client)
        if (outstanding <= 0) return <span className="badge badge--selesai">Lunas</span>
        return <span className="badge badge--menunggu">{formatPrice(outstanding)}</span>
      },
    },
    {
      key: 'action',
      label: 'Aksi',
      render: (client) => (
        <TableActions>
          <DetailButton to={dashboardDetailPath(D.clients, client.id)} />
          {clientOutstanding(client) > 0 && (
            <IconAction
              icon="whatsapp"
              label="Tagih via WhatsApp"
              onClick={() => setBillFor(client)}
            />
          )}
          <IconAction
            icon="edit"
            label="Ubah klien"
            onClick={() => navigate(dashboardFormPath('klien', client.id))}
          />
          <IconAction
            icon="trash"
            label="Hapus klien"
            variant="danger"
            onClick={() => handleDelete(client)}
          />
        </TableActions>
      ),
    },
  ]

  async function handleDelete(client) {
    const ok = await confirm({
      title: 'Hapus klien?',
      description: `Klien “${client.name}” akan dihapus. Pesanan yang sudah ada tidak berubah.`,
      confirmLabel: 'Hapus',
      tone: 'danger',
    })
    if (!ok) return
    try {
      await deleteClient(client.id)
    } catch (deleteError) {
      notify(deleteError.message || 'Klien gagal dihapus.', { tone: 'error' })
    }
  }

  function handleExportCsv() {
    downloadCsv(
      'klien-waktufoto.csv',
      ['Nama', 'WhatsApp', 'Email', 'Alamat', 'Jumlah Pesanan', 'Catatan'],
      visible.map((client) => [
        client.name,
        client.phone,
        client.email ?? '',
        client.address ?? '',
        relatedOrders(client).length,
        client.notes ?? '',
      ]),
    )
  }

  return (
    <div className="page">
      <PageHead
        eyebrow="Kontak & pesanan"
        title="Kelola klien"
        subtitle="Arsip kontak sekaligus sumber data pesanan. Saat membuat pesanan, klien bisa dipilih agar nama, telepon, dan alamat terisi otomatis. Klien baru dari pesanan juga tersimpan di sini."
        actions={
          <div className="row-actions">
            <button type="button" className="btn btn--ghost" onClick={handleExportCsv}>
              Ekspor CSV
            </button>
            <Link className="btn" to={dashboardFormPath('klien')}>
              Tambah klien
            </Link>
          </div>
        }
      />

      <MiniStats
        label="Ringkasan klien"
        items={[
          { label: 'Total klien', value: clients.length },
          { label: 'Pernah memesan', value: withOrders },
          { label: 'Total nilai pesanan', value: formatPrice(totalValue) },
          { label: 'Pesanan tercatat', value: orders.length },
        ]}
      />

      <FilterToolbar label="Filter klien">
        <FilterBar variant="single" label="Cari klien">
          <SearchField
            id="c-search"
            label="Cari klien"
            value={query}
            onChange={setQuery}
            placeholder="Nama, WhatsApp, atau email"
          />
        </FilterBar>

        <DateRangeFilter idPrefix="c" from={range.from} to={range.to} onChange={setRange} />

        <div className="quick-filters" role="group" aria-label="Tab klien">
          {CLIENT_TABS.map((option) => (
            <button
              key={option}
              type="button"
              className={`chip${tab === option ? ' chip--active' : ''}`}
              aria-pressed={tab === option}
              onClick={() => setTab(option)}
            >
              {option} <span className="chip__count">{tabCount(option)}</span>
            </button>
          ))}
        </div>
      </FilterToolbar>

      {clients.length === 0 ? (
        <EmptyState
          title="Belum ada klien."
          description="Tambahkan klien atau buat pesanan agar kontak tersimpan otomatis."
          action={
            <Link className="btn btn--sm" to={dashboardFormPath('klien')}>
              Tambah klien
            </Link>
          }
        />
      ) : (
        <DataTable
          label="daftar klien"
          columns={columns}
          rows={visible}
          total={clients.length}
          sortable
          pageSize={20}
          emptyTitle="Tidak ada klien yang cocok."
          emptyDescription="Ubah kata kunci untuk melihat klien lain."
        />
      )}

      <ClientBillChatModal
        open={Boolean(billFor)}
        client={billFor}
        orders={billFor ? unsettledOrders(billFor) : []}
        settings={settings}
        onClose={() => setBillFor(null)}
      />
    </div>
  )
}
