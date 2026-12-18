# Peta Halaman — Masa Poto

Semua path didefinisikan terpusat di `src/routes/paths.js`. Dashboard memakai layout `DashboardLayout` dengan modal-route (form/detail tampil sebagai modal di atas halaman induk).

## Halaman Publik (`publicRoutes.jsx`)

| URL | Komponen | Fungsi |
|---|---|---|
| `/` | `Home.jsx` | Hero slider, portfolio unggulan, CTA paket/proyek |
| `/proyek` | `Projects.jsx` | Galeri semua proyek |
| `/proyek/:id` | `ProjectDetail.jsx` | Detail satu proyek (galeri, deskripsi) |
| `/paket` | `Paket.jsx` | Daftar paket + keranjang + checkout |
| `/katalog-paket` | `KatalogPaket.jsx` | Kartu katalog paket dgn galeri geser |
| `/public-lead-form` | `PublicLeadForm.jsx` | Form lead publik + upload lampiran |
| `/acara/:slug` | `WeddingEventPage.jsx` | Halaman acara digital per pasangan |
| `/acara/:slug/cetak` | `WeddingEventPrint.jsx` | Versi cetak/A4 |
| `/linktree` | `Linktree.jsx` | Halaman link publik (bio media sosial) |
| `/login` | `Login.jsx` | Login Supabase |

**Redirects:** `/leads` → `/public-lead-form` · `/product/:id`, `/checkout`, `/bag` → `/paket` · `/kategori*` → `/`

## Dashboard (`dashboardRoutes.jsx`, di bawah `/dashboard`)

Layout: sidebar nav (NAV_GROUPS), banner `loadErrors`, lazy-load semua halaman.

### Menu utama

| URL | Komponen | Fungsi |
|---|---|---|
| `/dashboard` | `DashboardHome.jsx` | Statistik pesanan, ringkasan lead (RPC), aktivitas terbaru |
| `/dashboard/orders` | `Orders.jsx` | Tabel pesanan, filter status, export CSV, buat manual |

### Data & keuangan

| URL | Komponen | Fungsi |
|---|---|---|
| `/dashboard/leads` | `LeadsAdmin.jsx` | Tabel leads, paginasi cursor, pencarian, kelola lampiran |
| `/dashboard/keuangan` | `Finance.jsx` | Ringkasan pemasukan/pengeluaran + daftar |
| `/dashboard/promo` | `PromoAdmin.jsx` | CRUD kode promo |
| `/dashboard/kalender` | `Calendar.jsx` | Agenda pesanan & acara |

### Kelola konten

| URL | Komponen | Fungsi |
|---|---|---|
| `/dashboard/paket` | `ProductAdmin.jsx` | CRUD produk/layanan |
| `/dashboard/katalog-paket` | `CatalogAdmin.jsx` | CRUD paket katalog + pengaturan halaman |
| `/dashboard/proyek` | `ProjectAdmin.jsx` | CRUD portfolio proyek |
| `/dashboard/link-acara` | `WeddingEventAdmin.jsx` | CRUD halaman acara digital |
| `/dashboard/linktree` | `LinktreeAdmin.jsx` | CRUD tautan linktree |
| `/dashboard/templates` | `Templates.jsx` | CRUD template pesan |

### Akun

| URL | Komponen | Fungsi |
|---|---|---|
| `/dashboard/profile` | `Profile.jsx` | Profil admin |
| `/dashboard/settings` | `Settings.jsx` | `app_settings` (notifikasi, hero, rekening, dll) |

## Pola Form & Detail (route-modal)

Form tambah/ubah dan detail ditangani sebagai **route modal** — URL tetap full-page-able tapi dirender sebagai `ModalShell` di atas halaman induk (`isDashboardModalPath` di `paths.js`).

| Segmen | Form (`/baru`, `/:id/ubah`) | Detail (`/:id`) |
|---|---|---|
| orders | `OrderFormPage` | `OrderDetailPage` |
| orders invoice | `InvoiceFormPage` (`/:id/invoice/ubah`) | `InvoiceA4` (`/:id/invoice`, cetak) |
| leads | `LeadFormPage` | `LeadDetailPage` |
| keuangan/pengeluaran | `ExpenseFormPage` | `FinanceDetailPage kind="expense"` |
| keuangan/pemasukan | — | `FinanceDetailPage kind="income"` |
| promo | `PromoFormPage` | `PromoDetailPage` |
| paket | `PackageFormPage` | `ProductDetailPage` |
| katalog-paket | `CatalogFormPage` | `CatalogPackageDetailPage` |
| proyek | `ProjectFormPage` | `ProjectDetailPage` (admin) |
| link-acara | `EventLinkFormPage` | inline di WeddingEventAdmin |
| templates | `TemplateFormPage` | `TemplateDetailPage` |
| linktree | inline form | inline list |

## Komponen Bersama

| Komponen | Fungsi |
|---|---|
| `DashboardLayout.jsx` | Sidebar, topbar, banner `loadErrors`, outlet + modal shell |
| `StoreContext.jsx` | Semua state + `save*/delete*` CRUD + auth + `placeOrder` + `loadErrors` |
| `DataTable.jsx` | Tabel admin + EmptyState + pagination |
| `EmptyState.jsx` | Tampilan kosong konsisten |
| `SubmitButton.jsx` | Tombol submit dgn loading state |
| `FeedbackProvider` | Toast/konfirmasi (pengganti `window.confirm`) |
| `ModalShell.jsx` | Dialog native `<dialog>` |
| `CheckoutPanel.jsx` | Keranjang + form checkout + wajib bukti DP |
| `StatusBadge.jsx` | Badge status (warna + bentuk) |
| `InvoiceLineItemsEditor.jsx` | Editor item invoice |

## Catatan Navigasi

- Semua URL dibangun via helper: `dashboardPath()`, `dashboardFormPath()`, `dashboardDetailPath()`, `orderInvoicePath()`, `eventPath()` — tidak ada string path hardcode di komponen.
- Route lama (`/products`, `/bag`, `/klien/*` di dashboard) dialihkan via `<Navigate>`.
