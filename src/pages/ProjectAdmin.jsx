import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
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
import { PUBLIC_PATHS, dashboardDetailPath, dashboardFormPath, projectPath } from '../routes/paths.js'
import { dateOf, inDateRange } from '../utils/filters.js'

export default function ProjectAdmin() {
  const { projects, deleteProject } = useStore()
  const { confirm, notify } = useFeedback()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [range, setRange] = useState({ from: '', to: '' })
  const [categoryFilter, setCategoryFilter] = useState('Semua')
  const [locationFilter, setLocationFilter] = useState('Semua')
  const [yearFilter, setYearFilter] = useState('Semua')

  usePageTitle('Kelola Acara')

  const visible = projects.filter(
    (project) =>
      `${project.name} ${project.category ?? ''} ${project.location ?? ''}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      inDateRange(dateOf(project), range) &&
      (categoryFilter === 'Semua' || project.category === categoryFilter) &&
      (locationFilter === 'Semua' || project.location === locationFilter) &&
      (yearFilter === 'Semua' || project.year === yearFilter),
  )
  const categoryOptions = Array.from(
    new Set(projects.map((item) => item.category)),
  ).filter(Boolean)
  const locationOptions = Array.from(new Set(projects.map((project) => project.location).filter(Boolean)))
  const yearOptions = Array.from(new Set(projects.map((project) => project.year).filter(Boolean))).sort()

  const columns = [
    {
      key: 'name',
      label: 'Acara',
      rowHeader: true,
      render: (project) => (
        <div className="cell-product">
          <img src={project.image} alt="" loading="lazy" />
          <span>{project.name}</span>
        </div>
      ),
    },
    { key: 'category', label: 'Kategori', render: (project) => project.category || '—' },
    { key: 'location', label: 'Lokasi', render: (project) => project.location || '—' },
    { key: 'year', label: 'Tahun', render: (project) => project.year || '—' },
    {
      key: 'action',
      label: 'Aksi',
      render: (project) => (
        <TableActions>
          <DetailButton to={dashboardDetailPath('proyek', project.id)} />
          <IconAction
            icon="arrow-right"
            label="Lihat Acara"
            to={projectPath(project.id)}
            target="_blank"
          />
          <IconAction
            icon="edit"
            label="Ubah Acara"
            onClick={() => navigate(dashboardFormPath('proyek', project.id))}
          />
          <IconAction
            icon="trash"
            label="Hapus Acara"
            variant="danger"
            onClick={() => handleDelete(project)}
          />
        </TableActions>
      ),
    },
  ]

  async function handleDelete(project) {
    const ok = await confirm({
      title: 'Hapus Acara?',
      description: `Acara “${project.name}” akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`,
      confirmLabel: 'Hapus',
      tone: 'danger',
    })
    if (!ok) return
    try {
      await deleteProject(project.id)
    } catch (deleteError) {
      notify(deleteError.message || 'Acara gagal dihapus.', { tone: 'error' })
    }
  }

  return (
    <div className="page">
      <PageHead
        title="Kelola Acara"
        subtitle="Atur dokumentasi yang tampil di halaman Acara dan beranda. Pengelolaan ini terpisah dari katalog paket."
        actions={
          <div className="row-actions">
            <Link className="btn btn--ghost" to={PUBLIC_PATHS.projects} target="_blank">
              Lihat halaman Acara
            </Link>
            <Link className="btn" to={dashboardFormPath('proyek')}>
              Tambah Acara
            </Link>
          </div>
        }
      />

      <MiniStats
        label="Ringkasan Acara"
        items={[
          { label: 'Total Acara', value: projects.length },
          { label: 'Kategori', value: categoryOptions.length },
          { label: 'Lokasi', value: locationOptions.length },
          { label: 'Tahun terbaru', value: yearOptions.at(-1) ?? '—' },
        ]}
      />

      <FilterToolbar label="Filter Acara">
        <FilterBar variant="single" label="Cari Acara">
          <SearchField
            id="pr-search"
            label="Cari Acara"
            value={query}
            onChange={setQuery}
            placeholder="Nama, kategori, atau lokasi"
          />
        </FilterBar>

        <DateRangeFilter idPrefix="pr" from={range.from} to={range.to} onChange={setRange} />

        <FilterBar label="Kategori, lokasi, dan tahun">
          <Field id="pr-category-filter" label="Kategori">
            <select
              id="pr-category-filter"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              {['Semua', ...categoryOptions].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>
          <Field id="pr-location-filter" label="Lokasi">
            <select
              id="pr-location-filter"
              value={locationFilter}
              onChange={(event) => setLocationFilter(event.target.value)}
            >
              {['Semua', ...locationOptions].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>
          <Field id="pr-year-filter" label="Tahun">
            <select
              id="pr-year-filter"
              value={yearFilter}
              onChange={(event) => setYearFilter(event.target.value)}
            >
              {['Semua', ...yearOptions].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>
        </FilterBar>
      </FilterToolbar>

      {projects.length === 0 ? (
        <EmptyState
          title="Belum ada Acara."
          description="Tambahkan dokumentasi Acara agar tampil di halaman Acara."
          action={
            <Link className="btn btn--sm" to={dashboardFormPath('proyek')}>
              Tambah Acara
            </Link>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          title="Tidak ada Acara yang cocok."
          description="Ubah kata kunci atau filter untuk melihat Acara lain."
        />
      ) : (
        <DataTable
          label="daftar Acara"
          columns={columns}
          rows={visible}
          total={projects.length}
          sortable
          pageSize={20}
          emptyTitle="Belum ada Acara."
          emptyDescription="Tambahkan dokumentasi Acara agar tampil di halaman Acara."
        />
      )}
    </div>
  )
}
