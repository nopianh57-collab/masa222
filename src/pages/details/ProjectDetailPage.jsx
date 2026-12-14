import { useParams } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import DetailPage from '../../components/DetailPage.jsx'
import { buildProjectDetailSections } from '../../utils/projectAdminUtils.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'
import {
  DASHBOARD_PATHS as D,
  dashboardFormPath,
  dashboardPath,
  projectPath,
} from '../../routes/paths.js'

// Halaman penuh detail proyek (menggantikan modal detail).
export default function ProjectDetailPage() {
  const { id } = useParams()
  const { projects } = useStore()
  const project = projects.find((item) => item.id === id) ?? null

  usePageTitle(project ? `Acara ${project.name}` : 'Detail Acara')

  const backTo = dashboardPath(D.projects)
  const backLabel = 'Kembali ke Acara'

  if (!project) {
    return (
      <DetailPage eyebrow="Detail Acara" title="Acara tidak ditemukan" backTo={backTo} backLabel={backLabel} />
    )
  }

  return (
    <DetailPage
      eyebrow="Detail Acara"
      title={project.name}
      backTo={backTo}
      backLabel={backLabel}
      sections={buildProjectDetailSections(project)}
      links={[{ label: 'Ubah proyek', to: dashboardFormPath('proyek', project.id) }]}
      actions={[
        {
          label: 'Lihat halaman publik',
          onClick: () => window.open(projectPath(project.id), '_blank', 'noreferrer'),
        },
      ]}
    />
  )
}
