import { useParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import DetailPage from '../../components/DetailPage.jsx'
import { buildPromoDetailSections } from '../../utils/promoUtils.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import { DASHBOARD_PATHS as D, dashboardFormPath, dashboardPath } from '../../routes/paths.js'

// Halaman penuh detail promo (menggantikan modal detail).
export default function PromoDetailPage() {
  const { id } = useParams()
  const { promos, orders } = useStore()
  const promo = promos.find((item) => item.id === id) ?? null

  usePageTitle(promo ? `Promo ${promo.code}` : 'Detail promo')

  const backTo = dashboardPath(D.promos)
  const backLabel = 'Kembali ke promo'

  if (!promo) {
    return (
      <DetailPage eyebrow="Detail promo" title="Promo tidak ditemukan" backTo={backTo} backLabel={backLabel} />
    )
  }

  return (
    <DetailPage
      eyebrow="Detail promo"
      title={promo.code}
      backTo={backTo}
      backLabel={backLabel}
      sections={buildPromoDetailSections(promo, orders)}
      links={[{ label: 'Ubah promo', to: dashboardFormPath('promo', promo.id) }]}
    />
  )
}
