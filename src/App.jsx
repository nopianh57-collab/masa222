import { useEffect } from 'react'
import { useLocation, useRoutes } from 'react-router-dom'
import Layout, { StandaloneLayout } from './components/Layout.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import DashboardLayout from './components/DashboardLayout.jsx'
import NotFound from './pages/NotFound.jsx'
import { publicRoutes, standalonePublicRoutes } from './routes/publicRoutes.jsx'
import { dashboardRoutes } from './routes/dashboardRoutes.jsx'
import { DASHBOARD_PATHS, isDashboardModalPath } from './routes/paths.js'

// Pemisahan router & DOM shell:
// 1. Standalone publik (/linktree) tanpa navbar/footer.
// 2. Publik (/paket, /proyek, /public-lead-form, dll.) dengan GlobalNav + Footer.
// 3. Dashboard (/dashboard/*) berdiri sendiri dengan RequireAuth + DashboardLayout.
const routes = [
  {
    element: <StandaloneLayout />,
    children: standalonePublicRoutes,
  },
  {
    path: `${DASHBOARD_PATHS.root}/*`,
    element: (
      <RequireAuth>
        <DashboardLayout />
      </RequireAuth>
    ),
    children: dashboardRoutes,
  },
  {
    element: <Layout />,
    children: [
      ...publicRoutes,
      { path: '*', element: <NotFound /> },
    ],
  },
]

function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (isDashboardModalPath(pathname)) return
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (target) {
        target.scrollIntoView({ block: 'start', behavior: 'instant' })
        return
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname, hash])

  return null
}

export default function App() {
  return (
    <ErrorBoundary>
      <ScrollManager />
      {useRoutes(routes)}
    </ErrorBoundary>
  )
}
