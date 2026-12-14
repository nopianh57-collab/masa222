import { useEffect, useMemo, useState } from 'react'
import EmptyState from './EmptyState.jsx'
import Icon from './Icon.jsx'

// Kolom nominal (harga, total, DP, pelunasan, dst.) dirapatkan ke kanan agar
// angka sejajar antarbaris. `align` pada definisi kolom tetap bisa menimpanya.
const NUMERIC_LABEL = /^(total\b|nilai\b|dp\b|pelunasan|jumlah\b|harga\b|stok\b|sisa\b|poin\b|tahun\b)/i

function isNumericColumn(column) {
  if (column.align === 'left') return false
  return column.align === 'right' || NUMERIC_LABEL.test(column.label)
}

// Kolom bisa diurutkan bila punya `sortValue`, atau bila nilainya di baris
// berupa primitif (action selalu dikecualikan karena tanpa nilai).
function sortAccessor(column, rows) {
  if (typeof column.sortValue === 'function') return column.sortValue
  if (column.key === 'action') return null
  const probe = rows[0]?.[column.key]
  const type = typeof probe
  if (type === 'string' || type === 'number' || type === 'boolean') {
    return (row) => row?.[column.key]
  }
  return null
}

function compareValues(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a ?? '').localeCompare(String(b ?? ''), 'id', { numeric: true, sensitivity: 'base' })
}

// Tabel dashboard memakai satu struktur: caption tersembunyi, header melekat,
// dan label data yang dipakai saat tabel berubah menjadi kartu di layar sempit.
// Kolom: { key, label, render?(row), rowHeader?, align?, sortValue?(row) }.
// `sortable` mengaktifkan urut klik-header; `pageSize` mengaktifkan halaman.
export default function DataTable({
  label,
  columns,
  rows,
  total,
  emptyTitle = 'Belum ada data.',
  emptyDescription,
  emptyAction,
  className = '',
  showIndex = true,
  sortable = false,
  pageSize,
}) {
  const [sort, setSort] = useState(null)
  const [page, setPage] = useState(1)

  // Urutan/halaman kembali ke awal saat data atau pengurutan berubah.
  useEffect(() => {
    setPage(1)
  }, [sort, rows.length, pageSize])

  const sortedRows = useMemo(() => {
    if (!sortable || !sort) return rows
    const column = columns.find((item) => item.key === sort.key)
    const accessor = column ? sortAccessor(column, rows) : null
    if (!accessor) return rows
    const factor = sort.dir === 'desc' ? -1 : 1
    return [...rows].sort((a, b) => compareValues(accessor(a), accessor(b)) * factor)
  }, [rows, columns, sort, sortable])

  const hasPagination = Number.isFinite(pageSize) && pageSize > 0
  const pageCount = hasPagination ? Math.max(1, Math.ceil(sortedRows.length / pageSize)) : 1
  const currentPage = Math.min(page, pageCount)
  const visibleRows = hasPagination
    ? sortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize)
    : sortedRows
  const rowOffset = hasPagination ? (currentPage - 1) * pageSize : 0

  if (rows.length === 0) {
    return (
      <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
    )
  }

  function toggleSort(key) {
    setSort((current) => {
      if (!current || current.key !== key) return { key, dir: 'asc' }
      if (current.dir === 'asc') return { key, dir: 'desc' }
      return null
    })
  }

  return (
    <>
      {typeof total === 'number' && (
        <p className="table-meta">
          Menampilkan <strong>{rows.length}</strong> dari <strong>{total}</strong>{' '}
          {label.toLowerCase()}
        </p>
      )}
      <div className="table-wrap">
        <table className={`table ${className}`.trim()}>
          <caption className="visually-hidden">{label}</caption>
          <thead>
            <tr>
              {showIndex && (
                <th scope="col" className="col-no">
                  No
                </th>
              )}
              {columns.map((column) => {
                const numericClass = isNumericColumn(column) ? 'is-numeric' : undefined
                const headerClassName = [numericClass, column.className].filter(Boolean).join(' ') || undefined
                const accessor = sortable ? sortAccessor(column, rows) : null
                const active = sort?.key === column.key
                const ariaSort = active
                  ? sort.dir === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : undefined

                if (!accessor) {
                  return (
                    <th key={column.key} scope="col" className={headerClassName}>
                      {column.label}
                    </th>
                  )
                }

                return (
                  <th key={column.key} scope="col" className={headerClassName} aria-sort={ariaSort}>
                    <button
                      type="button"
                      className="table-sort"
                      onClick={() => toggleSort(column.key)}
                    >
                      <span>{column.label}</span>
                      <Icon
                        name="chevron-down"
                        size={13}
                        className={`table-sort__icon${
                          active ? ` table-sort__icon--${sort.dir}` : ''
                        }`}
                      />
                    </button>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row, index) => (
              <tr key={row.id ?? index}>
                {showIndex && (
                  <td className="col-no" data-label="No">
                    {rowOffset + index + 1}
                  </td>
                )}
                {columns.map((column) => {
                  const content = column.render
                    ? column.render(row)
                    : (row[column.key] ?? '—')
                  const numericClass = isNumericColumn(column) ? 'is-numeric' : undefined
                  const actionClass = column.key === 'action' ? 'col-action' : undefined
                  const cellClass = [numericClass, actionClass, column.className]
                    .filter(Boolean)
                    .join(' ') || undefined
                  return column.rowHeader ? (
                    <th
                      key={column.key}
                      scope="row"
                      data-label={column.label}
                      className={cellClass}
                    >
                      {content}
                    </th>
                  ) : (
                    <td key={column.key} data-label={column.label} className={cellClass}>
                      {content}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {hasPagination && pageCount > 1 && (
        <nav className="table-pagination" aria-label={`Navigasi halaman ${label}`}>
          <button
            type="button"
            className="btn btn--sm btn--ghost"
            onClick={() => setPage(currentPage - 1)}
            disabled={currentPage <= 1}
          >
            <Icon name="arrow-left" size={14} />
            Sebelumnya
          </button>
          <span className="table-pagination__status" role="status">
            Halaman <strong>{currentPage}</strong> dari <strong>{pageCount}</strong>
          </span>
          <button
            type="button"
            className="btn btn--sm btn--ghost"
            onClick={() => setPage(currentPage + 1)}
            disabled={currentPage >= pageCount}
          >
            Berikutnya
            <Icon name="arrow-right" size={14} />
          </button>
        </nav>
      )}
    </>
  )
}
