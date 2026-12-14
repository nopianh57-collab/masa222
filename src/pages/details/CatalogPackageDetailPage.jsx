import { useParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import DetailPage from '../../components/DetailPage.jsx'
import { buildCatalogDetailSections } from '../../utils/catalogPackageUtils.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import {
  PUBLIC_PATHS,
  DASHBOARD_PATHS as D,
  dashboardFormPath,
  dashboardPath,
} from '../../routes/paths.js'

// Halaman penuh detail paket katalog (menggantikan modal detail).
export default function CatalogPackageDetailPage() {
  const { id } = useParams()
  const { catalogPackages } = useStore()
  const pack = catalogPackages.find((item) => item.id === id) ?? null

  usePageTitle(pack ? `Paket katalog ${pack.name}` : 'Detail paket katalog')

  const backTo = dashboardPath(D.catalog)
  const backLabel = 'Kembali ke katalog'

  if (!pack) {
    return (
      <DetailPage
        eyebrow="Detail paket katalog"
        title="Paket katalog tidak ditemukan"
        backTo={backTo}
        backLabel={backLabel}
      />
    )
  }

  return (
    <DetailPage
      eyebrow="Detail paket katalog"
      title={pack.name}
      backTo={backTo}
      backLabel={backLabel}
      sections={buildCatalogDetailSections(pack)}
      links={[{ label: 'Ubah paket', to: dashboardFormPath('katalog-paket', pack.id) }]}
      actions={[
        {
          label: 'Lihat halaman publik',
          onClick: () => window.open(PUBLIC_PATHS.catalog, '_blank', 'noreferrer'),
        },
      ]}
    />
  )
}
