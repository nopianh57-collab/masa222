import { lazy } from 'react'
import { Navigate } from 'react-router-dom'
import NotFound from '../pages/NotFound.jsx'
import { DASHBOARD_PATHS as D, PUBLIC_PATHS as P, dashboardPath } from './paths.js'

const DashboardHome = lazy(() => import('../pages/DashboardHome.jsx'))
const Orders = lazy(() => import('../pages/Orders.jsx'))
const InvoiceA4 = lazy(() => import('../pages/InvoiceA4.jsx'))
const LeadsAdmin = lazy(() => import('../pages/LeadsAdmin.jsx'))
const Clients = lazy(() => import('../pages/Clients.jsx'))
const Finance = lazy(() => import('../pages/Finance.jsx'))
const PromoAdmin = lazy(() => import('../pages/PromoAdmin.jsx'))
const Calendar = lazy(() => import('../pages/Calendar.jsx'))
const ProductAdmin = lazy(() => import('../pages/ProductAdmin.jsx'))
const CatalogAdmin = lazy(() => import('../pages/CatalogAdmin.jsx'))
const ProjectAdmin = lazy(() => import('../pages/ProjectAdmin.jsx'))
const Templates = lazy(() => import('../pages/Templates.jsx'))
const LinktreeAdmin = lazy(() => import('../pages/LinktreeAdmin.jsx'))
const WeddingEventAdmin = lazy(() => import('../pages/WeddingEventAdmin.jsx'))
const Profile = lazy(() => import('../pages/Profile.jsx'))
const Settings = lazy(() => import('../pages/Settings.jsx'))

// Halaman penuh form tambah/ubah (pengganti modal).
const ClientFormPage = lazy(() => import('../pages/forms/ClientFormPage.jsx'))
const OrderFormPage = lazy(() => import('../pages/forms/OrderFormPage.jsx'))
const InvoiceFormPage = lazy(() => import('../pages/forms/InvoiceFormPage.jsx'))
const LeadFormPage = lazy(() => import('../pages/forms/LeadFormPage.jsx'))
const PackageFormPage = lazy(() => import('../pages/forms/PackageFormPage.jsx'))
const CatalogFormPage = lazy(() => import('../pages/forms/CatalogFormPage.jsx'))
const ProjectFormPage = lazy(() => import('../pages/forms/ProjectFormPage.jsx'))
const PromoFormPage = lazy(() => import('../pages/forms/PromoFormPage.jsx'))
const TemplateFormPage = lazy(() => import('../pages/forms/TemplateFormPage.jsx'))
const ExpenseFormPage = lazy(() => import('../pages/forms/ExpenseFormPage.jsx'))
const EventLinkFormPage = lazy(() => import('../pages/forms/EventLinkFormPage.jsx'))

// Halaman penuh pratinjau detail (pengganti modal detail).
const OrderDetailPage = lazy(() => import('../pages/details/OrderDetailPage.jsx'))
const ClientDetailPage = lazy(() => import('../pages/details/ClientDetailPage.jsx'))
const LeadDetailPage = lazy(() => import('../pages/details/LeadDetailPage.jsx'))
const FinanceDetailPage = lazy(() => import('../pages/details/FinanceDetailPage.jsx'))
const PromoDetailPage = lazy(() => import('../pages/details/PromoDetailPage.jsx'))
const ProductDetailPage = lazy(() => import('../pages/details/ProductDetailPage.jsx'))
const CatalogPackageDetailPage = lazy(() => import('../pages/details/CatalogPackageDetailPage.jsx'))
const ProjectDetailPage = lazy(() => import('../pages/details/ProjectDetailPage.jsx'))
const TemplateDetailPage = lazy(() => import('../pages/details/TemplateDetailPage.jsx'))

// Rute di bawah /dashboard. Path bersifat relatif terhadap layout dashboard.
export const dashboardRoutes = [
  { index: true, element: <DashboardHome /> },
  { path: D.orders, element: <Orders /> },
  { path: D.orderNew, element: <OrderFormPage /> },
  { path: D.orderEdit, element: <OrderFormPage /> },
  { path: D.orderDetail, element: <OrderDetailPage /> },
  { path: D.orderInvoice, element: <InvoiceA4 /> },
  { path: D.orderInvoiceEdit, element: <InvoiceFormPage /> },
  { path: D.leads, element: <LeadsAdmin /> },
  { path: D.leadNew, element: <LeadFormPage /> },
  { path: D.leadEdit, element: <LeadFormPage /> },
  { path: D.leadDetail, element: <LeadDetailPage /> },
  { path: D.clients, element: <Clients /> },
  { path: D.clientNew, element: <ClientFormPage /> },
  { path: D.clientEdit, element: <ClientFormPage /> },
  { path: D.clientDetail, element: <ClientDetailPage /> },
  { path: D.finance, element: <Finance /> },
  { path: D.incomeDetail, element: <FinanceDetailPage kind="income" /> },
  { path: D.expenseNew, element: <ExpenseFormPage /> },
  { path: D.expenseEdit, element: <ExpenseFormPage /> },
  { path: D.expenseDetail, element: <FinanceDetailPage kind="expense" /> },
  { path: D.promos, element: <PromoAdmin /> },
  { path: D.promoNew, element: <PromoFormPage /> },
  { path: D.promoEdit, element: <PromoFormPage /> },
  { path: D.promoDetail, element: <PromoDetailPage /> },
  { path: D.calendar, element: <Calendar /> },
  { path: D.packages, element: <ProductAdmin /> },
  { path: D.packageNew, element: <PackageFormPage /> },
  { path: D.packageEdit, element: <PackageFormPage /> },
  { path: D.packageDetail, element: <ProductDetailPage /> },
  { path: D.catalog, element: <CatalogAdmin /> },
  { path: D.catalogNew, element: <CatalogFormPage /> },
  { path: D.catalogEdit, element: <CatalogFormPage /> },
  { path: D.catalogDetail, element: <CatalogPackageDetailPage /> },
  { path: D.projects, element: <ProjectAdmin /> },
  { path: D.projectNew, element: <ProjectFormPage /> },
  { path: D.projectEdit, element: <ProjectFormPage /> },
  { path: D.projectDetail, element: <ProjectDetailPage /> },
  { path: D.linktree, element: <LinktreeAdmin /> },
  { path: D.eventLinks, element: <WeddingEventAdmin /> },
  { path: D.eventLinkNew, element: <EventLinkFormPage /> },
  { path: D.eventLinkEdit, element: <EventLinkFormPage /> },
  { path: D.templates, element: <Templates /> },
  { path: D.templateNew, element: <TemplateFormPage /> },
  { path: D.templateEdit, element: <TemplateFormPage /> },
  { path: D.templateDetail, element: <TemplateDetailPage /> },
  { path: D.profile, element: <Profile /> },
  { path: D.settings, element: <Settings /> },
  { path: 'products', element: <Navigate to={dashboardPath(D.packages)} replace /> },
  { path: 'bag', element: <Navigate to={P.packages} replace /> },
  { path: '*', element: <NotFound /> },
]
