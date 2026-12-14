// Sumber tunggal untuk URL. Mengubah rute cukup di satu tempat; menu dan
// tautan tidak lagi menyimpan string duplikat yang bisa melenceng.
export const PUBLIC_PATHS = Object.freeze({
  home: '/',
  projects: '/proyek',
  projectDetail: '/proyek/:id',
  packages: '/paket',
  catalog: '/katalog-paket',
  linktree: '/linktree',
  publicLeadForm: '/public-lead-form',
  eventPage: '/acara/:slug',
  eventPrint: '/acara/:slug/cetak',
  login: '/login',
})

export const DASHBOARD_PATHS = Object.freeze({
  root: '/dashboard',
  orders: 'orders',
  orderInvoice: 'orders/:id/invoice',
  orderInvoiceEdit: 'orders/:id/invoice/ubah',
  orderNew: 'orders/baru',
  orderEdit: 'orders/:id/ubah',
  orderDetail: 'orders/:id',
  leads: 'leads',
  leadNew: 'leads/baru',
  leadEdit: 'leads/:id/ubah',
  leadDetail: 'leads/:id',
  clients: 'klien',
  clientNew: 'klien/baru',
  clientEdit: 'klien/:id/ubah',
  clientDetail: 'klien/:id',
  finance: 'keuangan',
  incomeDetail: 'keuangan/pemasukan/:id',
  expenseNew: 'keuangan/pengeluaran/baru',
  expenseEdit: 'keuangan/pengeluaran/:id/ubah',
  expenseDetail: 'keuangan/pengeluaran/:id',
  promos: 'promo',
  promoNew: 'promo/baru',
  promoEdit: 'promo/:id/ubah',
  promoDetail: 'promo/:id',
  calendar: 'kalender',
  packages: 'paket',
  packageNew: 'paket/baru',
  packageEdit: 'paket/:id/ubah',
  packageDetail: 'paket/:id',
  catalog: 'katalog-paket',
  catalogNew: 'katalog-paket/baru',
  catalogEdit: 'katalog-paket/:id/ubah',
  catalogDetail: 'katalog-paket/:id',
  projects: 'proyek',
  projectNew: 'proyek/baru',
  projectEdit: 'proyek/:id/ubah',
  projectDetail: 'proyek/:id',
  linktree: 'linktree',
  eventLinks: 'link-acara',
  eventLinkNew: 'link-acara/baru',
  eventLinkEdit: 'link-acara/:id/ubah',
  templates: 'templates',
  templateNew: 'templates/baru',
  templateEdit: 'templates/:id/ubah',
  templateDetail: 'templates/:id',
  profile: 'profile',
  settings: 'settings',
})

/** Build an absolute dashboard URL from a subpath in DASHBOARD_PATHS. */
export function dashboardPath(subpath = '') {
  return subpath ? `${DASHBOARD_PATHS.root}/${subpath}` : DASHBOARD_PATHS.root
}

/** Rute halaman penuh form tambah/ubah untuk sebuah segmen modul.
 * Tanpa `id` menuju halaman "baru"; dengan `id` menuju halaman "ubah". */
export function dashboardFormPath(segment, id) {
  const base = `${DASHBOARD_PATHS.root}/${segment}`
  return id ? `${base}/${encodeURIComponent(id)}/ubah` : `${base}/baru`
}

/** Rute halaman penuh pratinjau detail untuk sebuah segmen modul. */
export function dashboardDetailPath(segment, id) {
  return `${DASHBOARD_PATHS.root}/${segment}/${encodeURIComponent(id)}`
}

const dashboardModalRoutePatterns = [
  /^\/dashboard\/(?:orders|leads|klien|promo|paket|katalog-paket|proyek|link-acara|templates)\/baru$/,
  /^\/dashboard\/keuangan\/pengeluaran\/baru$/,
  /^\/dashboard\/(?:orders|leads|klien|promo|paket|katalog-paket|proyek|templates)\/[^/]+$/,
  /^\/dashboard\/keuangan\/(?:pemasukan|pengeluaran)\/[^/]+$/,
  /^\/dashboard\/(?:orders|leads|klien|promo|paket|katalog-paket|proyek|link-acara|templates)\/[^/]+\/ubah$/,
  /^\/dashboard\/keuangan\/pengeluaran\/[^/]+\/ubah$/,
  /^\/dashboard\/orders\/[^/]+\/invoice\/ubah$/,
]

export function isDashboardModalPath(pathname) {
  return dashboardModalRoutePatterns.some((pattern) => pattern.test(pathname))
}

export function dashboardModalBackgroundPath(pathname) {
  if (!isDashboardModalPath(pathname)) return null
  const section = pathname.split('/')[2]
  return dashboardPath(section === 'keuangan' ? DASHBOARD_PATHS.finance : section)
}

/** Build the A4 invoice route for a given order ID. */
export function orderInvoicePath(orderId) {
  return `${DASHBOARD_PATHS.root}/${DASHBOARD_PATHS.orders}/${encodeURIComponent(orderId)}/invoice`
}

/** Build the full-page invoice form route for a given order ID. */
export function orderInvoiceEditPath(orderId) {
  return `${DASHBOARD_PATHS.root}/${DASHBOARD_PATHS.orders}/${encodeURIComponent(orderId)}/invoice/ubah`
}

/** Build public detail routes from slugs/IDs. */
export const projectPath = (id) => `${PUBLIC_PATHS.projects}/${encodeURIComponent(id)}`
export const eventPath = (slug) => `/acara/${encodeURIComponent(slug)}`
export const eventPrintPath = (slug) => `/acara/${encodeURIComponent(slug)}/cetak`
