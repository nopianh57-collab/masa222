import { Suspense, useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation, useNavigate, useRoutes } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import Icon from './Icon.jsx'
import ModalShell, { ModalCloseButton } from './ModalShell.jsx'
import { dashboardRoutes } from '../routes/dashboardRoutes.jsx'
import {
  DASHBOARD_PATHS as D,
  PUBLIC_PATHS as P,
  dashboardModalBackgroundPath,
  dashboardPath,
  isDashboardModalPath,
} from '../routes/paths.js'

// Tiap jenis konten punya menu sendiri: paket dan Acara tidak digabung.
// `icon` merujuk ke nama di src/assets/icons.js.
const NAV_GROUPS = [
  {
    label: 'Menu utama',
    items: [
      { label: 'Ringkasan', to: D.root, end: true, icon: 'grid' },
      { label: 'Pesanan', to: D.orders, pending: true, icon: 'bag' },
    ],
  },
  {
    label: 'Data & keuangan',
    items: [
      { label: 'Leads', to: D.leads, icon: 'filter' },
      { label: 'Keuangan', to: D.finance, icon: 'wallet' },
      { label: 'Promo', to: D.promos, icon: 'tag' },
      { label: 'Kalender', to: D.calendar, icon: 'calendar' },
    ],
  },
  {
    label: 'Kelola konten',
    items: [
      { label: 'Kelola paket', to: D.packages, icon: 'box' },
      { label: 'Katalog paket', to: D.catalog, icon: 'image' },
      { label: 'Kelola Acara', to: D.projects, icon: 'film' },
      { label: 'Link Acara Pengantin', to: D.eventLinks, icon: 'link' },
      { label: 'Linktree', to: D.linktree, icon: 'link' },
      { label: 'Template', to: D.templates, icon: 'message' },
    ],
  },
  {
    label: 'Akun',
    items: [
      { label: 'Profil', to: D.profile, icon: 'user' },
      { label: 'Pengaturan', to: D.settings, icon: 'settings' },
    ],
  },
]

// Label ramah untuk tabel yang gagal dimuat; fallback ke nama tabel mentah.
const LOAD_ERROR_LABELS = {
  orders: 'Pesanan',
  clients: 'Klien',
  expenses: 'Pengeluaran',
  leads: 'Leads',
  templates: 'Template',
  app_settings: 'Pengaturan',
  profiles: 'Profil',
  linktree_links: 'Linktree',
  products: 'Paket',
  projects: 'Proyek',
  catalog_pages: 'Halaman katalog',
  catalog_packages: 'Paket katalog',
  promos: 'Promo',
}

function DashboardNavGroups({ groupClassName, pending, onNavigate }) {
  return NAV_GROUPS.map((group) => (
    <div className={groupClassName} key={group.label}>
      <p className="dash__nav-label">{group.label}</p>
      <ul>
        {group.items.map((section) => (
          <li key={section.to}>
            <NavLink
              className="dash__link"
              to={section.to}
              end={section.end}
              onClick={onNavigate}
            >
              <Icon name={section.icon} size={16} className="dash__link-icon" />
              <span className="dash__link-label">{section.label}</span>
              {section.pending && pending > 0 && (
                <span className="count-badge">{pending}</span>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  ))
}

export default function DashboardLayout() {
  const { auth, logout, orders, settings, loadErrors } = useStore()
  const navigate = useNavigate()
  const location = useLocation()
  const mobileMenuRef = useRef(null)
  const isModalRoute = isDashboardModalPath(location.pathname)
  const backgroundLocationRef = useRef(
    isModalRoute
      ? {
          ...location,
          pathname: dashboardModalBackgroundPath(location.pathname),
          search: '',
          hash: '',
        }
      : location,
  )
  if (!isModalRoute) backgroundLocationRef.current = location
  const backgroundPage = useRoutes(dashboardRoutes, backgroundLocationRef.current ?? undefined)
  const showModalRoute = isModalRoute
  const pending = settings.notifications
    ? orders.filter((order) => order.status === 'Menunggu').length
    : 0
  const failedTables = Object.keys(loadErrors ?? {})
    .map((table) => LOAD_ERROR_LABELS[table] ?? table)
    .join(', ')
  const currentMenuItem = NAV_GROUPS.flatMap((group) => group.items).find((item) => {
    const target = item.end ? D.root : dashboardPath(item.to)
    return location.pathname === target || (!item.end && location.pathname.startsWith(`${target}/`))
  })

  useEffect(() => {
    if (mobileMenuRef.current) mobileMenuRef.current.open = false
  }, [location.pathname])

  function closeMobileMenu() {
    if (mobileMenuRef.current) mobileMenuRef.current.open = false
  }

  function handleSignOut() {
    logout()
    navigate(P.home, { replace: true })
  }

  const initials = String(auth.user?.name ?? 'Admin')
    .split(' ')
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className="app app--dashboard">
      <a className="skip-link" href="#main">
        Lompat ke konten
      </a>
      <div className="dash">
        <aside className="dash__side" aria-label="Dashboard">
        <div className="dash__user">
          <span className="dash__avatar" aria-hidden="true">
            {initials}
          </span>
          <span className="dash__user-text">
            <span className="dash__user-name">{auth.user?.name ?? 'Admin'}</span>
            <span className="dash__user-email">{auth.user?.email ?? '—'}</span>
          </span>
        </div>

        <nav className="dash__nav" aria-label="Menu dashboard">
          <DashboardNavGroups groupClassName="dash__nav-group" pending={pending} />
        </nav>

        <details className="dash__mobile-menu" ref={mobileMenuRef}>
          <summary className="dash__mobile-menu-summary">
            <span className="dash__mobile-menu-copy">
              <span>Halaman aktif</span>
              <strong>{currentMenuItem?.label ?? 'Menu dashboard'}</strong>
            </span>
            <Icon name="chevron-down" size={16} />
          </summary>
          <div className="dash__mobile-menu-panel">
            <nav className="dash__mobile-nav" aria-label="Menu dashboard">
              <DashboardNavGroups
                groupClassName="dash__mobile-nav-group"
                pending={pending}
                onNavigate={closeMobileMenu}
              />
            </nav>
            <div className="dash__mobile-menu-footer">
              <span>Data tersimpan di Supabase.</span>
              <button type="button" className="btn btn--ghost btn--sm" onClick={handleSignOut}>
                Keluar
              </button>
            </div>
          </div>
        </details>

        <p className="dash__side-note">Data tersimpan di Supabase.</p>
        <button type="button" className="btn btn--ghost btn--sm dash__signout" onClick={handleSignOut}>
          Keluar
        </button>
      </aside>

      <main id="main" className="dash__content">
        {failedTables && (
          <div className="notice notice--error" role="alert">
            Sebagian data gagal dimuat ({failedTables}). Muat ulang halaman untuk
            mencoba lagi.{' '}
            <button type="button" className="btn btn--sm" onClick={() => window.location.reload()}>
              Muat ulang
            </button>
          </div>
        )}
        <Suspense
          fallback={
            <div className="page">
              <p className="panel__note" role="status">Memuat halaman…</p>
            </div>
          }
        >
          {showModalRoute ? backgroundPage : <Outlet />}
          {showModalRoute && (
            <ModalShell
              open
              resetScrollKey={location.pathname}
              title="Detail atau formulir"
              className="route-modal"
              wide
              onClose={() => navigate(backgroundLocationRef.current)}
            >
              <div className="route-modal__close">
                <ModalCloseButton onClick={() => navigate(backgroundLocationRef.current)} />
              </div>
              <Outlet />
            </ModalShell>
          )}
        </Suspense>
      </main>
      </div>
    </div>
  )
}
