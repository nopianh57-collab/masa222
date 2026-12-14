import { useParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import DetailPage from '../../components/DetailPage.jsx'
import { buildTemplateDetailSections } from '../../utils/templateUtils.jsx'
import { buildTemplateContext, renderTemplate } from '../../data/templates.js'
import { waLink } from '../../data/brand.js'
import usePageTitle from '../../hooks/usePageTitle.js'
import { DASHBOARD_PATHS as D, dashboardFormPath, dashboardPath } from '../../routes/paths.js'

// Halaman penuh detail template (menggantikan modal detail).
export default function TemplateDetailPage() {
  const { id } = useParams()
  const { templates, orders, settings } = useStore()
  const template = templates.find((item) => item.id === id) ?? null
  const context = buildTemplateContext(orders[0] ?? {}, settings)

  usePageTitle(template ? `Template ${template.title}` : 'Detail template')

  const backTo = dashboardPath(D.templates)
  const backLabel = 'Kembali ke template'

  if (!template) {
    return (
      <DetailPage
        eyebrow="Detail template"
        title="Template tidak ditemukan"
        backTo={backTo}
        backLabel={backLabel}
      />
    )
  }

  const isWhatsapp = template.type === 'whatsapp'

  return (
    <DetailPage
      eyebrow={isWhatsapp ? 'Detail chat template' : 'Detail template'}
      title={template.title}
      backTo={backTo}
      backLabel={backLabel}
      sections={buildTemplateDetailSections(template, context)}
      links={[{ label: 'Ubah template', to: dashboardFormPath('templates', template.id) }]}
      actions={
        isWhatsapp
          ? [
              {
                label: 'Kirim via WhatsApp',
                onClick: () =>
                  window.open(
                    waLink(renderTemplate(template.body, context)),
                    '_blank',
                    'noreferrer',
                  ),
              },
            ]
          : []
      }
    />
  )
}
