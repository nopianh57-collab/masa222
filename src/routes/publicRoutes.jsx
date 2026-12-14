import { Navigate } from 'react-router-dom'
import Home from '../pages/Home.jsx'
import Projects from '../pages/Projects.jsx'
import ProjectDetail from '../pages/ProjectDetail.jsx'
import Paket from '../pages/Paket.jsx'
import KatalogPaket from '../pages/KatalogPaket.jsx'
import Linktree from '../pages/Linktree.jsx'
import PublicLeadForm from '../pages/PublicLeadForm.jsx'
import WeddingEventPage from '../pages/WeddingEventPage.jsx'
import WeddingEventPrint from '../pages/WeddingEventPrint.jsx'
import Login from '../pages/Login.jsx'
import { PUBLIC_PATHS as P } from './paths.js'

// Halaman publik: checkout hanya di /paket; /proyek hanya informasi.
// Tautan lama dialihkan agar bookmark tidak menemui halaman kosong.
export const standalonePublicRoutes = [
  { path: P.linktree, element: <Linktree /> },
]

export const publicRoutes = [
  { path: P.home, element: <Home /> },
  { path: P.projects, element: <Projects /> },
  { path: P.projectDetail, element: <ProjectDetail /> },
  { path: P.packages, element: <Paket /> },
  { path: P.catalog, element: <KatalogPaket /> },
  { path: P.publicLeadForm, element: <PublicLeadForm /> },
  { path: '/leads', element: <Navigate to={P.publicLeadForm} replace /> },
  { path: P.eventPrint, element: <WeddingEventPrint /> },
  { path: P.eventPage, element: <WeddingEventPage /> },
  { path: P.login, element: <Login /> },
  { path: '/product/:id', element: <Navigate to={P.projects} replace /> },
  { path: '/checkout', element: <Navigate to={P.packages} replace /> },
  { path: '/bag', element: <Navigate to={P.packages} replace /> },
  { path: '/kategori', element: <Navigate to={P.home} replace /> },
  { path: '/kategori/:slug', element: <Navigate to={P.home} replace /> },
]
