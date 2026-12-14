import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DataTable from '../components/DataTable.jsx'
import DetailButton from '../components/DetailButton.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Field from '../components/Field.jsx'
import { useFeedback } from '../components/FeedbackProvider.jsx'
import FilterBar from '../components/FilterBar.jsx'
import FilterToolbar from '../components/FilterToolbar.jsx'
import IconAction from '../components/IconAction.jsx'
import LeadChatModal from '../components/leads/LeadChatModal.jsx'
import MiniStats from '../components/MiniStats.jsx'
import PageHead from '../components/PageHead.jsx'
import SearchField from '../components/SearchField.jsx'
import TableActions from '../components/TableActions.jsx'
import { useStore } from '../context/StoreContext.jsx'
import {
  LEAD_CATEGORIES,
  LEAD_STATUSES,
  leadStatusTone,
} from '../data/leads.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { PUBLIC_PATHS, dashboardDetailPath, dashboardFormPath } from '../routes/paths.js'
import { copyText } from '../utils/clipboard.js'
import { downloadCsv } from '../utils/csvExport.js'
import { supabase } from '../lib/supabaseClient.js'
import { applyCursorPagination, processPaginatedResponse } from '../lib/pagination.js'

const PAGE_SIZE = 25
const SORT_COLUMNS = [
  { column: 'created_at', ascending: false },
  { column: 'id', ascending: false },
]

function safeSearchTerm(value) {
  return value.trim().replace(/[%,_()\\"]/g, ' ').replace(/\s+/g, ' ')
}

export default function LeadsAdmin() {
  const { saveLead, deleteLead, templates, settings, saveTemplate } = useStore()
  const { confirm, prompt } = useFeedback()
  const [leads, setLeads] = useState([])
  const [summary, setSummary] = useState({ total: 0, new: 0, active: 0, deal: 0 })
  const [hasNextPage, setHasNextPage] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [pageCursors, setPageCursors] = useState([null])
  const [pageIndex, setPageIndex] = useState(0)
  const [refreshKey, setRefreshKey] = useState(0)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('Semua')
  const [categoryFilter, setCategoryFilter] = useState('Semua')
  const [chatLead, setChatLead] = useState(null)
  const [copiedLink, setCopiedLink] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  usePageTitle('Kelola Leads')

  const publicFormUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${PUBLIC_PATHS.publicLeadForm}`
      : PUBLIC_PATHS.publicLeadForm

  const visible = leads
  const currentCursor = pageCursors[pageIndex] ?? null

  useEffect(() => {
    let active = true
    setLoading(true)
    setLoadError('')

    const timer = window.setTimeout(async () => {
      try {
        let request = supabase
          .from('leads')
          .select('id,name,whatsapp,event_category,source,event_location,event_date,status,created_at,attachment_path,notes,admin_notes')
          .order('created_at', { ascending: false })
          .order('id', { ascending: false })

        if (statusFilter !== 'Semua') request = request.eq('status', statusFilter)
        if (categoryFilter !== 'Semua') request = request.eq('event_category', categoryFilter)
        const searchTerm = safeSearchTerm(query)
        const searchFilter = searchTerm
          ? ['name', 'whatsapp', 'event_category', 'source', 'event_location', 'notes']
            .map((column) => `${column}.ilike.%${searchTerm}%`)
            .join(',')
          : null

        request = applyCursorPagination(request, {
          cursor: currentCursor,
          limit: PAGE_SIZE,
          sortColumns: SORT_COLUMNS,
          orFilter: searchFilter,
        })
        const response = await request
        if (response.error) throw response.error
        const page = processPaginatedResponse(response, PAGE_SIZE, SORT_COLUMNS)
        if (active) {
          setLeads(page.data)
          setHasNextPage(page.hasNextPage)
        }
      } catch (requestError) {
        if (active) setLoadError(requestError.message || 'Leads gagal dimuat. Silakan coba lagi.')
      } finally {
        if (active) setLoading(false)
      }
    }, query ? 250 : 0)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [currentCursor, categoryFilter, query, refreshKey, statusFilter])

  useEffect(() => {
    let active = true
    supabase.rpc('lead_summary').then(({ data, error: summaryError }) => {
      if (!active) return
      if (summaryError) setLoadError(summaryError.message || 'Ringkasan leads gagal dimuat.')
      else setSummary(data ?? { total: 0, new: 0, active: 0, deal: 0 })
    })
    return () => { active = false }
  }, [refreshKey])

  function resetPagination() {
    setPageCursors([null])
    setPageIndex(0)
  }

  async function handleCopyLink() {
    const ok = await copyText(publicFormUrl)
    if (ok) {
      setCopiedLink(true)
      window.setTimeout(() => setCopiedLink(false), 1800)
    } else {
      prompt({
        title: 'Salin link form publik',
        description: 'Penyalinan otomatis gagal. Pilih dan salin link di bawah.',
        inputLabel: 'Link form publik',
        defaultValue: publicFormUrl,
        confirmLabel: 'Tutup',
      })
    }
  }

  async function handleQuickStatus(lead, nextStatus) {
    try {
      await saveLead({ ...lead, status: nextStatus })
      setRefreshKey((current) => current + 1)
    } catch (saveError) {
      setError(saveError?.message || 'Status lead gagal diperbarui.')
    }
  }

  async function handleDelete(lead) {
    const ok = await confirm({
      title: 'Hapus lead?',
      description: `Lead “${lead.name}” akan dihapus permanen.`,
      confirmLabel: 'Hapus',
      tone: 'danger',
    })
    if (!ok) return
    try {
      await deleteLead(lead.id)
      setRefreshKey((current) => current + 1)
    } catch (deleteError) {
      setError(deleteError?.message || 'Lead gagal dihapus.')
    }
  }

  function handleExportCsv() {
    const headers = [
      'Tanggal Masuk',
      'Nama',
      'WhatsApp',
      'Kategori Acara',
      'Sumber',
      'Lokasi Acara',
      'Tanggal Acara',
      'Status',
      'Catatan',
      'Catatan Admin',
    ]
    const rows = visible.map((lead) => [
      lead.created_at ? lead.created_at.slice(0, 10) : '',
      lead.name,
      lead.whatsapp,
      lead.event_category,
      lead.source,
      lead.event_location,
      lead.event_date,
      lead.status,
      lead.notes,
      lead.admin_notes,
    ])
    downloadCsv('leads-masapoto.csv', headers, rows)
  }

  async function handleOpenAttachment(lead) {
    const attachmentTab = window.open('about:blank', '_blank')
    if (attachmentTab) attachmentTab.opener = null
    const { data, error: attachmentError } = await supabase.storage
      .from('lead-attachments')
      .createSignedUrl(lead.attachment_path, 300)
    if (attachmentError || !data?.signedUrl) {
      attachmentTab?.close()
      setError(attachmentError?.message || 'Lampiran tidak dapat dibuka.')
      return
    }
    if (attachmentTab) attachmentTab.location.href = data.signedUrl
  }

  const columns = [
    {
      key: 'name',
      label: 'Nama & Kontak',
      rowHeader: true,
      render: (lead) => (
        <div>
          <strong>{lead.name}</strong>
          <div className="muted">{lead.whatsapp}</div>
        </div>
      ),
    },
    {
      key: 'event_category',
      label: 'Kategori & Sumber',
      render: (lead) => (
        <div>
          <span>{lead.event_category}</span>
          <div className="muted">Sumber: {lead.source}</div>
        </div>
      ),
    },
    {
      key: 'event',
      label: 'Lokasi & Tanggal',
      render: (lead) => (
        <div>
          <span>{lead.event_location || '—'}</span>
          <div className="muted">{lead.event_date || 'Tanggal belum diisi'}</div>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (lead) => (
        <div className="lead-status-cell">
          <span className={`badge badge--${leadStatusTone(lead.status)}`}>{lead.status}</span>
          <select
            aria-label={`Ubah status ${lead.name}`}
            className="lead-status-select"
            value={lead.status}
            onChange={(event) => handleQuickStatus(lead, event.target.value)}
          >
            {LEAD_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      ),
    },
    {
      key: 'created_at',
      label: 'Masuk',
      render: (lead) => (lead.created_at ? lead.created_at.slice(0, 10) : '—'),
    },
    {
      key: 'attachment_path',
      label: 'Lampiran',
      render: (lead) => lead.attachment_path ? (
        <button type="button" className="link-btn" onClick={() => handleOpenAttachment(lead)}>
          Buka lampiran
        </button>
      ) : '—',
    },
    {
      key: 'action',
      label: 'Aksi',
      render: (lead) => (
        <TableActions>
          <IconAction
            icon="whatsapp"
            label={`Chat WhatsApp ${lead.name}`}
            onClick={() => setChatLead(lead)}
          />
          <DetailButton label={`Detail ${lead.name}`} to={dashboardDetailPath('leads', lead.id)} />
          <IconAction
            icon="edit"
            label={`Ubah lead ${lead.name}`}
            onClick={() => navigate(dashboardFormPath('leads', lead.id))}
          />
          <IconAction
            icon="trash"
            label={`Hapus ${lead.name}`}
            variant="danger"
            onClick={() => handleDelete(lead)}
          />
        </TableActions>
      ),
    },
  ]

  return (
    <div className="page">
      <PageHead
        eyebrow="Data & CRM"
        title="Kelola Leads"
        subtitle="Pantau calon klien yang masuk dari form konsultasi publik maupun input admin."
        actions={
          <div className="row-actions">
            <button type="button" className="btn btn--ghost" onClick={handleCopyLink}>
              {copiedLink ? 'Link tersalin' : 'Salin link form'}
            </button>
            <Link
              className="btn btn--ghost"
              to={PUBLIC_PATHS.publicLeadForm}
              target="_blank"
              rel="noreferrer"
            >
              Buka form publik
            </Link>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={handleExportCsv}
              disabled={visible.length === 0}
            >
              Export CSV halaman
            </button>
            <Link className="btn" to={dashboardFormPath('leads')}>
              + Tambah lead
            </Link>
          </div>
        }
      />

      <MiniStats
        label="Ringkasan leads"
        items={[
          { label: 'Total leads', value: summary.total },
          { label: 'Baru', value: summary.new },
          { label: 'Dihubungi / Konsultasi', value: summary.active },
          { label: 'Deal', value: summary.deal },
        ]}
      />

      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}

      <FilterToolbar>
        <SearchField
          id="lead-search"
          label="Cari lead"
          value={query}
          onChange={(value) => {
            setQuery(value)
            resetPagination()
          }}
          placeholder="Cari nama, WhatsApp, lokasi..."
        />
        <Field label="Kategori" htmlFor="lead-filter-cat">
          <select
            id="lead-filter-cat"
            value={categoryFilter}
            onChange={(event) => {
              setCategoryFilter(event.target.value)
              resetPagination()
            }}
          >
            <option value="Semua">Semua kategori</option>
            {LEAD_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </Field>
      </FilterToolbar>

      <FilterBar label="Filter status lead" variant="tabs">
        {['Semua', ...LEAD_STATUSES].map((status) => (
          <button
            key={status}
            type="button"
            className={`chip${statusFilter === status ? ' is-active' : ''}`}
            aria-pressed={statusFilter === status}
            onClick={() => {
              setStatusFilter(status)
              resetPagination()
            }}
          >
            {status}
          </button>
        ))}
      </FilterBar>

      {loadError && (
        <p className="field__error" role="alert">
          {loadError}
        </p>
      )}

      {loading && visible.length === 0 ? (
        <p className="panel__note" role="status">Memuat leads...</p>
      ) : visible.length === 0 ? (
        <EmptyState
          title="Belum ada lead yang cocok."
          description="Bagikan link form publik kepada calon klien atau tambah lead secara manual."
          action={
            <button
              type="button"
              className="btn btn--sm"
              onClick={() => navigate(dashboardFormPath('leads'))}
            >
              Tambah lead
            </button>
          }
        />
      ) : (
        <DataTable
          label="Leads"
          columns={columns}
          rows={visible}
          total={!query && statusFilter === 'Semua' && categoryFilter === 'Semua' ? summary.total : undefined}
        />
      )}

      <nav className="row-actions" aria-label="Navigasi halaman leads">
        <button
          type="button"
          className="btn btn--ghost"
          disabled={pageIndex === 0 || loading}
          onClick={() => setPageIndex((index) => Math.max(0, index - 1))}
        >
          Sebelumnya
        </button>
        <span className="panel__note" aria-live="polite">Halaman {pageIndex + 1}</span>
        <button
          type="button"
          className="btn btn--ghost"
          disabled={!hasNextPage || loading}
          onClick={() => {
            const lastLead = leads.at(-1)
            const nextCursor = lastLead
              ? JSON.stringify({
                  columns: SORT_COLUMNS,
                  values: SORT_COLUMNS.map(({ column }) => lastLead[column]),
                })
              : null
            if (!nextCursor) return
            setPageCursors((cursors) => [...cursors.slice(0, pageIndex + 1), nextCursor])
            setPageIndex((index) => index + 1)
          }}
        >
          Berikutnya
        </button>
      </nav>

      <LeadChatModal
        open={Boolean(chatLead)}
        lead={chatLead}
        templates={templates}
        settings={settings}
        onClose={() => setChatLead(null)}
        onSaveTemplate={saveTemplate}
      />
    </div>
  )
}
