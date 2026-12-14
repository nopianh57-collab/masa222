import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import {
  TEMPLATE_TYPES,
  buildTemplateContext,
  defaultTemplate,
  renderTemplate,
} from '../data/templates.js'
import usePageTitle from '../hooks/usePageTitle.js'
import EmptyState from '../components/EmptyState.jsx'
import DataTable from '../components/DataTable.jsx'
import DateRangeFilter from '../components/DateRangeFilter.jsx'
import DetailButton from '../components/DetailButton.jsx'
import Field from '../components/Field.jsx'
import { useFeedback } from '../components/FeedbackProvider.jsx'
import IconAction from '../components/IconAction.jsx'
import FilterBar from '../components/FilterBar.jsx'
import FilterToolbar from '../components/FilterToolbar.jsx'
import MiniStats from '../components/MiniStats.jsx'
import PageHead from '../components/PageHead.jsx'
import SearchField from '../components/SearchField.jsx'
import TableActions from '../components/TableActions.jsx'
import TemplatePreviewPanel from '../components/templates/TemplatePreviewPanel.jsx'
import {
  TEMPLATE_PLACEHOLDERS,
  templateTypeLabel,
} from '../utils/templateUtils.jsx'
import { dashboardDetailPath, dashboardFormPath } from '../routes/paths.js'
import { copyText } from '../utils/clipboard.js'
import { dateOf, inDateRange } from '../utils/filters.js'

export default function Templates() {
  const { templates, deleteTemplate, orders, settings } = useStore()
  const { confirm, notify } = useFeedback()
  const [previewId, setPreviewId] = useState('')
  const [sampleOrderId, setSampleOrderId] = useState('')
  const [copied, setCopied] = useState(false)
  const [query, setQuery] = useState('')
  const [range, setRange] = useState({ from: '', to: '' })
  const [typeFilter, setTypeFilter] = useState('Semua')
  const [defaultFilter, setDefaultFilter] = useState('Semua')
  const navigate = useNavigate()

  usePageTitle('Template')

  const visible = templates.filter((template) => {
    const text = `${template.title} ${template.body ?? ''}`.toLowerCase()
    const matchesType = typeFilter === 'Semua' || template.type === typeFilter
    const matchesDefault =
      defaultFilter === 'Semua' ||
      (defaultFilter === 'Default' ? Boolean(template.isDefault) : !template.isDefault)
    return (
      text.includes(query.toLowerCase()) &&
      matchesType &&
      matchesDefault &&
      inDateRange(dateOf(template), range)
    )
  })

  const columns = [
    { key: 'title', label: 'Judul', rowHeader: true, render: (template) => template.title },
    { key: 'type', label: 'Jenis', render: (template) => templateTypeLabel(template.type) },
    { key: 'isDefault', label: 'Default', render: (template) => (template.isDefault ? 'Ya' : '—') },
    {
      key: 'action',
      label: 'Aksi',
      render: (template) => (
        <TableActions>
          <DetailButton to={dashboardDetailPath('templates', template.id)} />
          <IconAction
            icon="image"
            label="Pratinjau template"
            onClick={() => setPreviewId(template.id)}
          />
          <IconAction
            icon="edit"
            label="Ubah template"
            onClick={() => navigate(dashboardFormPath('templates', template.id))}
          />
          <IconAction
            icon="trash"
            label="Hapus template"
            variant="danger"
            onClick={() => handleDelete(template)}
          />
        </TableActions>
      ),
    },
  ]

  const selected =
    templates.find((template) => template.id === previewId) ??
    defaultTemplate(templates, 'invoice') ??
    templates[0]
  const sampleOrder = orders.find((order) => order.id === sampleOrderId) ?? orders[0] ?? {}
  const context = buildTemplateContext(sampleOrder, settings)
  const rendered = renderTemplate(selected?.body, context)

  function openNew() {
    navigate(dashboardFormPath('templates'))
  }

  async function handleDelete(template) {
    const ok = await confirm({
      title: 'Hapus template?',
      description: `Template “${template.title}” akan dihapus permanen.`,
      confirmLabel: 'Hapus',
      tone: 'danger',
    })
    if (!ok) return
    try {
      await deleteTemplate(template.id)
      if (previewId === template.id) setPreviewId('')
    } catch (deleteError) {
      notify(deleteError.message || 'Template gagal dihapus.', { tone: 'error' })
    }
  }

  async function handleCopy() {
    if (!selected) return
    try {
      setCopied(await copyText(rendered))
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="page">
      <PageHead
        eyebrow="Dokumen pesanan"
        title="Template"
        subtitle="Kelola catatan invoice dan pesan WhatsApp. Template bisa dipakai saat mengubah pesanan dan muncul di invoice A4."
        actions={
          <button type="button" className="btn" onClick={openNew}>
            Tambah template
          </button>
        }
      />

      <section className="panel template-help" aria-label="Placeholder template">
        <h2 className="panel__title">Placeholder yang tersedia</h2>
        <p className="panel__note">
          Tulis placeholder di dalam teks template; nilainya diisi otomatis dari data pesanan.
        </p>
        <ul className="tag-list">
          {TEMPLATE_PLACEHOLDERS.map((placeholder) => (
            <li key={placeholder}>
              <code>{placeholder}</code>
            </li>
          ))}
        </ul>
      </section>

      <MiniStats
        label="Ringkasan template"
        items={[
          { label: 'Total template', value: templates.length },
          {
            label: 'Catatan invoice',
            value: templates.filter((template) => template.type === 'invoice').length,
          },
          {
            label: 'Pesan WhatsApp',
            value: templates.filter((template) => template.type === 'whatsapp').length,
          },
          {
            label: 'Template default',
            value: templates.filter((template) => template.isDefault).length,
          },
        ]}
      />

      <FilterToolbar label="Filter template">
        <FilterBar variant="single" label="Cari template">
          <SearchField
            id="t-search"
            label="Cari template"
            value={query}
            onChange={setQuery}
            placeholder="Judul atau isi template"
          />
        </FilterBar>

        <DateRangeFilter idPrefix="t" from={range.from} to={range.to} onChange={setRange} />

        <FilterBar label="Jenis dan status template">
          <Field id="t-type-filter" label="Jenis template">
            <select
              id="t-type-filter"
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
            >
              <option value="Semua">Semua</option>
              {TEMPLATE_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </Field>
          <Field id="t-default-filter" label="Status">
            <select
              id="t-default-filter"
              value={defaultFilter}
              onChange={(event) => setDefaultFilter(event.target.value)}
            >
              {['Semua', 'Default', 'Bukan default'].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>
        </FilterBar>
      </FilterToolbar>

      {templates.length === 0 ? (
        <EmptyState
          title="Belum ada template."
          description="Tambahkan template catatan invoice atau pesan WhatsApp."
          action={
            <button type="button" className="btn btn--sm" onClick={openNew}>
              Tambah template
            </button>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          title="Tidak ada template yang cocok."
          description="Ubah kata kunci atau filter untuk melihat template lain."
        />
      ) : (
        <DataTable
          label="daftar template"
          columns={columns}
          rows={visible}
          total={templates.length}
          sortable
          pageSize={20}
          emptyTitle="Belum ada template."
          emptyDescription="Tambahkan template catatan invoice atau pesan WhatsApp."
        />
      )}

      <TemplatePreviewPanel
        templates={templates}
        selected={selected}
        orders={orders}
        sampleOrderId={sampleOrder?.id ?? ''}
        onSelectOrder={setSampleOrderId}
        rendered={rendered}
        copied={copied}
        onSelect={setPreviewId}
        onCopy={handleCopy}
      />
    </div>
  )
}
