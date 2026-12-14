import { Outlet, useLocation } from 'react-router-dom'
import GlobalNav from './GlobalNav.jsx'
import Footer from './Footer.jsx'

export function StandaloneLayout() {
  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Lompat ke konten
      </a>
      <main id="main" className="main main--linktree">
        <Outlet />
      </main>
    </div>
  )
}

export default function Layout() {
  const { pathname } = useLocation()

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Lompat ke konten
      </a>
      <GlobalNav />
      <main id="main" className={`main${pathname === '/' ? ' main--home' : ''}`}>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
