import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { formatPrice, formatProductPrice } from '../data/products.js'
import { catalogCategoryMeta } from '../data/catalogPage.js'
import usePageTitle from '../hooks/usePageTitle.js'
import DataTable from '../components/DataTable.jsx'
import EmptyState from '../components/EmptyState.jsx'
import DetailButton from '../components/DetailButton.jsx'
import Field from '../components/Field.jsx'
import { useFeedback } from '../components/FeedbackProvider.jsx'
import FilterBar from '../components/FilterBar.jsx'
import FilterToolbar from '../components/FilterToolbar.jsx'
import IconAction from '../components/IconAction.jsx'
import MiniStats from '../components/MiniStats.jsx'
import PageHead from '../components/PageHead.jsx'
import SearchField from '../components/SearchField.jsx'
import SubmitButton from '../components/SubmitButton.jsx'
import TableActions from '../components/TableActions.jsx'
import { PUBLIC_PATHS, dashboardDetailPath, dashboardFormPath } from '../routes/paths.js'

export default function CatalogAdmin() {
  const { catalogPage, catalogPackages, saveCatalogPage, deleteCatalogPackage } = useStore()
  const { confirm, notify } = useFeedback()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('Semua')
  const [pageForm, setPageForm] = useState({
    eyebrow: catalogPage.eyebrow,
    title: catalogPage.title,
    description: catalogPage.description,
  })
  const [savingPage, setSavingPage] = useState(false)
  const [pageFeedback, setPageFeedback] = useState('')
  const [pageError, setPageError] = useState('')

  usePageTitle('Kelola katalog paket')

  useEffect(() => {
    setPageForm({
      eyebrow: catalogPage.eyebrow,
      title: catalogPage.title,
      description: catalogPage.description,
    })
  }, [catalogPage])

  const categoryFilterOptions = Array.from(
    new Set(catalogPackages.map((pack) => pack.category).filter(Boolean)),
  )
  const visible = catalogPackages.filter(
    (pack) =>
      `${pack.name} ${pack.tagline ?? ''} ${pack.category ?? ''} ${pack.description ?? ''}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (categoryFilter === 'Semua' || pack.category === categoryFilter),
  )
  const prices = catalogPackages.map((pack) => Number(pack.price) || 0)

  const columns = [
    {
      key: 'name',
      label: 'Paket',
      rowHeader: true,
      render: (pack) => {
        const thumb = pack.image || pack.images?.[0]
        return (
          <div className="cell-product">
            {thumb && <img src={thumb} alt="" loading="lazy" />}
            <span>{pack.name}</span>
          </div>
        )
      },
    },
    {
      key: 'category',
      label: 'Kategori',
      render: (pack) => catalogCategoryMeta(pack.category).label,
    },
    { key: 'tagline', label: 'Tagline', render: (pack) => pack.tagline || '—' },
    { key: 'duration', label: 'Durasi', render: (pack) => pack.duration || '—' },
    { key: 'price', label: 'Harga', render: (pack) => formatProductPrice(pack) },
    {
      key: 'action',
      label: 'Aksi',
      render: (pack) => (
        <TableActions>
          <DetailButton to={dashboardDetailPath('katalog-paket', pack.id)} />
          <IconAction
            icon="edit"
            label="Ubah paket"
            to={dashboardFormPath('katalog-paket', pack.id)}
          />
          <IconAction
            icon="trash"
            label="Hapus paket"
            variant="danger"
            onClick={() => handleDelete(pack)}
          />
        </TableActions>
      ),
    },
  ]

  function openNew() {
    navigate(dashboardFormPath('katalog-paket'))
  }

  async function handleDelete(pack) {
    const ok = await confirm({
      title: 'Hapus paket katalog?',
      description: `Paket “${pack.name}” akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`,
      confirmLabel: 'Hapus',
      tone: 'danger',
    })
    if (!ok) return
    try {
      await deleteCatalogPackage(pack.id)
    } catch (deleteError) {
      notify(deleteError.message || 'Paket katalog gagal dihapus.', { tone: 'error' })
    }
  }

  function updatePageForm(event) {
    const { name, value } = event.target
    setPageForm((current) => ({ ...current, [name]: value }))
  }

  async function handlePageSubmit(event) {
    event.preventDefault()
    setSavingPage(true)
    setPageFeedback('')
    setPageError('')
    try {
      await saveCatalogPage(pageForm)
      setPageFeedback('Pengaturan halaman tersimpan.')
    } catch (saveError) {
      setPageError(saveError.message || 'Pengaturan gagal disimpan.')
    } finally {
      setSavingPage(false)
    }
  }

  return (
    <div className="page catalog-admin">
      <PageHead
        eyebrow="Konten publik"
        title="Katalog paket"
        subtitle="Kelola kartu paket yang tampil di halaman katalog read-only. Setiap paket punya isi dan SOP kerjanya sendiri."
        actions={
          <div className="row-actions">
            <Link className="btn btn--ghost" to={PUBLIC_PATHS.catalog} target="_blank" rel="noreferrer">
              Buka halaman publik
            </Link>
            <button type="button" className="btn" onClick={openNew}>
              Tambah paket
            </button>
          </div>
        }
      />

      <MiniStats
        label="Ringkasan katalog"
        items={[
          { label: 'Total paket', value: catalogPackages.length },
          { label: 'Kategori terpakai', value: categoryFilterOptions.length },
          { label: 'Harga terendah', value: prices.length ? formatPrice(Math.min(...prices)) : '—' },
          { label: 'Harga tertinggi', value: prices.length ? formatPrice(Math.max(...prices)) : '—' },
        ]}
      />

      <FilterToolbar label="Filter paket katalog">
        <FilterBar variant="single" label="Cari paket">
          <SearchField
            id="cp-search"
            label="Cari paket"
            value={query}
            onChange={setQuery}
            placeholder="Nama, kategori, atau deskripsi"
          />
        </FilterBar>

        <FilterBar label="Kategori paket">
          <Field id="cp-category-filter" label="Kategori">
            <select
              id="cp-category-filter"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              {['Semua', ...categoryFilterOptions].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>
        </FilterBar>
      </FilterToolbar>

      {catalogPackages.length === 0 ? (
        <EmptyState
          title="Belum ada paket katalog."
          description="Tambahkan paket agar tampil di halaman Katalog Paket."
          action={
            <button type="button" className="btn btn--sm" onClick={openNew}>
              Tambah paket
            </button>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          title="Tidak ada paket yang cocok."
          description="Ubah kata kunci atau kategori untuk melihat paket lain."
        />
      ) : (
        <DataTable
          label="paket katalog"
          columns={columns}
          rows={visible}
          total={catalogPackages.length}
          sortable
          pageSize={20}
          emptyTitle="Belum ada paket katalog."
          emptyDescription="Tambahkan paket agar tampil di halaman Katalog Paket."
        />
      )}

      <section className="panel" aria-labelledby="catalog-page-title">
        <h2 className="panel__title" id="catalog-page-title">
          Pengaturan halaman
        </h2>
        <p className="panel__note">Teks pembuka di atas daftar paket pada halaman publik.</p>
        <form className="catalog-admin__form" onSubmit={handlePageSubmit}>
          <div className="field-grid">
            <Field label="Eyebrow" htmlFor="catalog-eyebrow" full>
              <input
                id="catalog-eyebrow"
                name="eyebrow"
                value={pageForm.eyebrow}
                onChange={updatePageForm}
                maxLength={120}
              />
            </Field>
            <Field label="Judul halaman" htmlFor="catalog-title" full>
              <input
                id="catalog-title"
                name="title"
                value={pageForm.title}
                onChange={updatePageForm}
                maxLength={120}
                required
              />
            </Field>
            <Field label="Deskripsi" htmlFor="catalog-description" full>
              <textarea
                id="catalog-description"
                name="description"
                value={pageForm.description}
                onChange={updatePageForm}
                rows={4}
                maxLength={600}
              />
            </Field>
          </div>

          {pageError && (
            <p className="field__error" role="alert">
              {pageError}
            </p>
          )}
          {pageFeedback && (
            <p className="saved-flag" role="status">
              {pageFeedback}
            </p>
          )}
          <div className="panel__actions">
            <SubmitButton loading={savingPage}>Simpan pengaturan</SubmitButton>
          </div>
        </form>
      </section>
    </div>
  )
}
