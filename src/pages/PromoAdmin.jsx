import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import usePageTitle from '../hooks/usePageTitle.js'
import { formatPrice } from '../data/products.js'
import { PROMO_STATE_LABEL, promoState, promoUsage } from '../data/promos.js'
import DataTable from '../components/DataTable.jsx'
import DetailButton from '../components/DetailButton.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Field from '../components/Field.jsx'
import { useFeedback } from '../components/FeedbackProvider.jsx'
import FilterBar from '../components/FilterBar.jsx'
import FilterToolbar from '../components/FilterToolbar.jsx'
import IconAction from '../components/IconAction.jsx'
import MiniStats from '../components/MiniStats.jsx'
import PageHead from '../components/PageHead.jsx'
import SearchField from '../components/SearchField.jsx'
import TableActions from '../components/TableActions.jsx'
import { PUBLIC_PATHS, dashboardDetailPath, dashboardFormPath } from '../routes/paths.js'

function periodText(promo) {
  if (!promo.startDate && !promo.endDate) return 'Tanpa batas waktu'
  if (promo.startDate && promo.endDate) return `${promo.startDate} s/d ${promo.endDate}`
  return promo.startDate ? `Mulai ${promo.startDate}` : `Sampai ${promo.endDate}`
}

export default function PromoAdmin() {
  const { promos, orders, deletePromo } = useStore()
  const { confirm, notify } = useFeedback()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [stateFilter, setStateFilter] = useState('Semua')

  usePageTitle('Kelola Promo')

  const rows = promos.map((promo) => {
    const usage = promoUsage(promo, orders)
    return { ...promo, usage, state: promoState(promo, { usage }) }
  })

  const visible = rows.filter(
    (promo) =>
      `${promo.code} ${promo.name}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (stateFilter === 'Semua' || PROMO_STATE_LABEL[promo.state] === stateFilter),
  )

  const activeCount = rows.filter((promo) => promo.state === 'active').length
  const activeTotal = rows
    .filter((promo) => promo.state === 'active')
    .reduce((sum, promo) => sum + (Number(promo.discount) || 0), 0)
  const totalUsage = rows.reduce((sum, promo) => sum + promo.usage, 0)

  const columns = [
    {
      key: 'code',
      label: 'Kode',
      rowHeader: true,
      render: (promo) => <strong className="promo-code">{promo.code || '—'}</strong>,
    },
    { key: 'name', label: 'Nama', render: (promo) => promo.name || '—' },
    { key: 'discount', label: 'Potongan', render: (promo) => formatPrice(promo.discount) },
    { key: 'period', label: 'Masa berlaku', render: (promo) => periodText(promo) },
    {
      key: 'usage',
      label: 'Pemakaian',
      render: (promo) =>
        Number(promo.quota) > 0 ? `${promo.usage} / ${promo.quota}` : `${promo.usage} (tanpa batas)`,
    },
    {
      key: 'state',
      label: 'Status',
      render: (promo) => (
        <span className={`badge badge--promo-${promo.state}`}>
          {PROMO_STATE_LABEL[promo.state] ?? promo.state}
        </span>
      ),
    },
    {
      key: 'action',
      label: 'Aksi',
      render: (promo) => (
        <TableActions>
          <DetailButton to={dashboardDetailPath('promo', promo.id)} />
          <IconAction
            icon="edit"
            label="Ubah promo"
            onClick={() => navigate(dashboardFormPath('promo', promo.id))}
          />
          <IconAction
            icon="trash"
            label="Hapus promo"
            variant="danger"
            onClick={() => handleDelete(promo)}
          />
        </TableActions>
      ),
    },
  ]

  async function handleDelete(promo) {
    const ok = await confirm({
      title: 'Hapus promo?',
      description: `Promo “${promo.code}” akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`,
      confirmLabel: 'Hapus',
      tone: 'danger',
    })
    if (!ok) return
    try {
      await deletePromo(promo.id)
    } catch (deleteError) {
      notify(deleteError.message || 'Promo gagal dihapus.', { tone: 'error' })
    }
  }

  return (
    <div className="page">
      <PageHead
        title="Kelola Promo"
        subtitle="Atur kode promo, potongan, masa berlaku, dan kuota. Promo aktif otomatis tampil di halaman Paket dan bisa dipakai saat checkout."
        actions={
          <div className="row-actions">
            <Link className="btn btn--ghost" to={PUBLIC_PATHS.packages} target="_blank">
              Lihat halaman Paket
            </Link>
            <Link className="btn" to={dashboardFormPath('promo')}>
              Tambah promo
            </Link>
          </div>
        }
      />

      <MiniStats
        label="Ringkasan promo"
        items={[
          { label: 'Total promo', value: rows.length },
          { label: 'Promo aktif', value: activeCount },
          { label: 'Total potongan aktif', value: formatPrice(activeTotal) },
          { label: 'Total pemakaian', value: totalUsage },
        ]}
      />

      <FilterToolbar label="Filter promo">
        <FilterBar variant="single" label="Cari promo">
          <SearchField
            id="promo-search"
            label="Cari promo"
            value={query}
            onChange={setQuery}
            placeholder="Kode atau nama promo"
          />
        </FilterBar>

        <FilterBar label="Status promo">
          <Field id="promo-state-filter" label="Status">
            <select
              id="promo-state-filter"
              value={stateFilter}
              onChange={(event) => setStateFilter(event.target.value)}
            >
              {['Semua', ...Object.values(PROMO_STATE_LABEL)].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>
        </FilterBar>
      </FilterToolbar>

      {promos.length === 0 ? (
        <EmptyState
          title="Belum ada promo."
          description="Tambahkan kode promo agar pelanggan mendapat potongan saat checkout."
          action={
            <Link className="btn btn--sm" to={dashboardFormPath('promo')}>
              Tambah promo
            </Link>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          title="Tidak ada promo yang cocok."
          description="Ubah kata kunci atau filter status untuk melihat promo lain."
        />
      ) : (
        <DataTable
          label="daftar promo"
          columns={columns}
          rows={visible}
          total={promos.length}
          sortable
          pageSize={20}
          emptyTitle="Belum ada promo."
          emptyDescription="Tambahkan kode promo agar pelanggan mendapat potongan saat checkout."
        />
      )}
    </div>
  )
}
