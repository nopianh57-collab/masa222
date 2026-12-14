import { useParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import DetailPage from '../../components/DetailPage.jsx'
import { buildProductDetailSections } from '../../utils/productAdminUtils.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import {
  PUBLIC_PATHS as P,
  DASHBOARD_PATHS as D,
  dashboardFormPath,
  dashboardPath,
} from '../../routes/paths.js'

// Halaman penuh detail paket (menggantikan modal detail).
export default function ProductDetailPage() {
  const { id } = useParams()
  const { products } = useStore()
  const product = products.find((item) => item.id === id) ?? null

  usePageTitle(product ? `Paket ${product.name}` : 'Detail paket')

  const backTo = dashboardPath(D.packages)
  const backLabel = 'Kembali ke paket'

  if (!product) {
    return (
      <DetailPage eyebrow="Detail paket" title="Paket tidak ditemukan" backTo={backTo} backLabel={backLabel} />
    )
  }

  return (
    <DetailPage
      eyebrow="Detail paket"
      title={product.name}
      backTo={backTo}
      backLabel={backLabel}
      sections={buildProductDetailSections(product)}
      links={[{ label: 'Ubah paket', to: dashboardFormPath('paket', product.id) }]}
      actions={[
        {
          label: 'Lihat halaman paket',
          onClick: () => window.open(P.packages, '_blank', 'noreferrer'),
        },
      ]}
    />
  )
}
