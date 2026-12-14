import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { formatPrice, formatProductPrice } from '../data/products.js'
import usePageTitle from '../hooks/usePageTitle.js'
import EmptyState from '../components/EmptyState.jsx'
import DataTable from '../components/DataTable.jsx'
import DateRangeFilter from '../components/DateRangeFilter.jsx'
import DetailButton from '../components/DetailButton.jsx'
import Field from '../components/Field.jsx'
import { useFeedback } from '../components/FeedbackProvider.jsx'
import FilterBar from '../components/FilterBar.jsx'
import FilterToolbar from '../components/FilterToolbar.jsx'
import IconAction from '../components/IconAction.jsx'
import MiniStats from '../components/MiniStats.jsx'
import PageHead from '../components/PageHead.jsx'
import SearchField from '../components/SearchField.jsx'
import TableActions from '../components/TableActions.jsx'
import { PUBLIC_PATHS as P, dashboardDetailPath, dashboardFormPath } from '../routes/paths.js'
import { dateOf, inDateRange } from '../utils/filters.js'

export default function ProductAdmin() {
  const { products, deleteProduct } = useStore()
  const { confirm, notify } = useFeedback()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [range, setRange] = useState({ from: '', to: '' })
  const [categoryFilter, setCategoryFilter] = useState('Semua')

  usePageTitle('Kelola paket')

  const filterCategoryOptions = Array.from(
    new Set(products.map((item) => item.category)),
  ).filter(Boolean)
  const visible = products.filter(
    (product) =>
      `${product.name} ${product.category ?? ''}`.toLowerCase().includes(query.toLowerCase()) &&
      (categoryFilter === 'Semua' || product.category === categoryFilter) &&
      inDateRange(dateOf(product), range),
  )
  const catalogValue = products.reduce(
    (sum, product) => sum + (Number(product.price) || 0) * (Number(product.stock) || 0),
    0,
  )
  const prices = products.map((product) => Number(product.price) || 0)

  const columns = [
    {
      key: 'name',
      label: 'Paket',
      rowHeader: true,
      render: (product) => (
        <div className="cell-product">
          <img src={product.image} alt="" loading="lazy" />
          <span>{product.name}</span>
        </div>
      ),
    },
    { key: 'category', label: 'Kategori', render: (product) => product.category || '—' },
    { key: 'duration', label: 'Durasi', render: (product) => product.duration || 'Max 3 hours' },
    { key: 'price', label: 'Harga', render: (product) => formatProductPrice(product) },
    { key: 'stock', label: 'Stok', render: (product) => product.stock },
    {
      key: 'action',
      label: 'Aksi',
      render: (product) => (
        <TableActions>
          <DetailButton to={dashboardDetailPath('paket', product.id)} />
          <IconAction
            icon="plus"
            label="Duplikat paket"
            onClick={() => navigate(dashboardFormPath('paket'))}
          />
          <IconAction
            icon="edit"
            label="Ubah paket"
            onClick={() => navigate(dashboardFormPath('paket', product.id))}
          />
          <IconAction
            icon="trash"
            label="Hapus paket"
            variant="danger"
            onClick={() => handleDelete(product)}
          />
        </TableActions>
      ),
    },
  ]

  async function handleDelete(product) {
    const ok = await confirm({
      title: 'Hapus paket?',
      description: `“${product.name}” akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`,
      confirmLabel: 'Hapus',
      tone: 'danger',
    })
    if (!ok) return
    try {
      await deleteProduct(product.id)
    } catch (deleteError) {
      notify(deleteError.message || 'Paket gagal dihapus.', { tone: 'error' })
    }
  }

  return (
    <div className="page">
      <PageHead
        eyebrow="Konten publik"
        title="Kelola paket"
        subtitle={
          <>
            Form hanya mengisi isi paket: nama, kategori, durasi, deskripsi, daftar isi, harga, dan
            gambar. Checkout tetap di halaman Paket.
          </>
        }
        actions={
          <div className="row-actions">
            <Link className="btn btn--ghost" to={P.packages} target="_blank">
              Lihat halaman Paket
            </Link>
            <Link className="btn" to={dashboardFormPath('paket')}>
              Tambah paket
            </Link>
          </div>
        }
      />

      <MiniStats
        label="Ringkasan katalog"
        items={[
          { label: 'Total paket', value: products.length },
          { label: 'Harga terendah', value: prices.length ? formatPrice(Math.min(...prices)) : '—' },
          { label: 'Harga tertinggi', value: prices.length ? formatPrice(Math.max(...prices)) : '—' },
          { label: 'Nilai stok katalog', value: formatPrice(catalogValue) },
        ]}
      />

      <FilterToolbar label="Filter paket">
        <FilterBar variant="single" label="Cari paket">
          <SearchField
            id="p-search"
            label="Cari paket"
            value={query}
            onChange={setQuery}
            placeholder="Nama paket atau kategori"
          />
        </FilterBar>

        <DateRangeFilter idPrefix="p" from={range.from} to={range.to} onChange={setRange} />

        <FilterBar label="Kategori paket">
          <Field id="p-category-filter" label="Kategori">
            <select
              id="p-category-filter"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              {['Semua', ...filterCategoryOptions].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>
        </FilterBar>
      </FilterToolbar>

      {products.length === 0 ? (
        <EmptyState
          title="Belum ada paket."
          description="Tambahkan paket agar tampil di halaman Paket."
          action={
            <Link className="btn btn--sm" to={dashboardFormPath('paket')}>
              Tambah paket
            </Link>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          title="Tidak ada paket yang cocok."
          description="Ubah kata kunci untuk melihat paket lain."
        />
      ) : (
        <DataTable
          label="katalog paket"
          columns={columns}
          rows={visible}
          total={products.length}
          sortable
          pageSize={20}
          emptyTitle="Belum ada paket."
          emptyDescription="Tambahkan paket agar tampil di halaman Paket."
        />
      )}
    </div>
  )
}
