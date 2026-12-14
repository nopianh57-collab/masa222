import { useParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import DetailPage from '../../components/DetailPage.jsx'
import { buildOrderDetailSections } from '../../utils/orderUtils.jsx'
import { buildTemplateContext, defaultTemplate, renderTemplate } from '../../data/templates.js'
import { waLink } from '../../data/brand.js'
import usePageTitle from '../../hooks/usePageTitle.js'
import {
  DASHBOARD_PATHS as D,
  dashboardFormPath,
  dashboardPath,
  orderInvoicePath,
} from '../../routes/paths.js'
import { copyText } from '../../utils/clipboard.js'

// Halaman penuh detail pesanan (menggantikan modal detail).
export default function OrderDetailPage() {
  const { id } = useParams()
  const { orders, templates, settings } = useStore()
  const order = orders.find((item) => item.id === id) ?? null

  usePageTitle(order ? `Pesanan ${order.id}` : 'Detail pesanan')

  const backTo = dashboardPath(D.orders)
  const backLabel = 'Kembali ke pesanan'

  if (!order) {
    return (
      <DetailPage
        eyebrow="Detail pesanan"
        title="Pesanan tidak ditemukan"
        backTo={backTo}
        backLabel={backLabel}
      />
    )
  }

  const waTemplate =
    templates.find((item) => item.id === order.waTemplateId) ??
    defaultTemplate(templates, 'whatsapp')
  const waText = renderTemplate(waTemplate?.body, buildTemplateContext(order, settings))

  async function copyMessage(text) {
    try {
      await copyText(text)
    } catch {
      /* clipboard tidak tersedia; abaikan */
    }
  }

  return (
    <DetailPage
      eyebrow="Detail pesanan"
      title={order.id}
      subtitle={order.customer?.name || undefined}
      backTo={backTo}
      backLabel={backLabel}
      sections={buildOrderDetailSections(order, waText)}
      links={[
        { label: 'Buka invoice', to: orderInvoicePath(order.id) },
        { label: 'Ubah pesanan', to: dashboardFormPath(D.orders, order.id) },
      ]}
      actions={[
        { label: 'Salin pesan WhatsApp', onClick: () => copyMessage(waText) },
        {
          label: 'Kirim via WhatsApp',
          onClick: () => window.open(waLink(waText), '_blank', 'noreferrer'),
        },
      ]}
    />
  )
}
