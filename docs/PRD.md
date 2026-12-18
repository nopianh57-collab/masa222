# PRD — Masa Poto

**Produk:** Website portfolio + toko paket fotografi/videografi Pernikahan & Acara
**Stack:** React 18 + Vite, Supabase (Postgres + Auth + Storage + RLS), react-router-dom
**Status:** Produksi (data live di Supabase)

---

## 1. Ringkasan

Masa Poto adalah platform dua sisi:

- **Sisi publik** — calon pengantin/pelanggan melihat portfolio, paket, katalog, mengajukan lead, dan checkout pesanan dengan upload bukti bayar.
- **Sisi admin (`/dashboard`)** — owner mengelola pesanan, leads, keuangan, promo, konten (paket, katalog, proyek/acara, template), link publik, profil, dan pengaturan.

Semua data bisnis tersimpan di Supabase; frontend tidak menyimpan data bisnis di localStorage (kecuali keranjang belanja yang ephemeral).

## 2. Persona

| Persona | Kebutuhan |
|---|---|
| Calon pengantin / klien | Lihat hasil karya, bandingkan paket, ajukan pertanyaan (lead), pesan paket + upload bukti DP |
| Admin (owner) | Kelola pesanan end-to-end (verifikasi bayar → produksi → serah terima), leads, keuangan, konten publik |
| Pengunjung umum | Lihat portfolio proyek, linktree, halaman acara pernikahan publik |

## 3. Fitur per Modul

### 3.1 Publik

| Fitur | Deskripsi |
|---|---|
| Home | Hero slider, portfolio unggulan, CTA ke paket/proyek |
| Proyek (`/proyek`, `/proyek/:id`) | Galeri hasil karya per acara |
| Paket (`/paket`) | Daftar paket + keranjang + checkout (butuh upload bukti DP) |
| Katalog paket (`/katalog-paket`) | Kartu katalog dengan galeri foto geser-horizontal |
| Lead form (`/public-lead-form`) | Form lead publik; lampiran disimpan privat di bucket `lead-attachments` |
| Halaman acara (`/acara/:slug`) | Halaman undangan digital per pasangan (drive links, cover) |
| Cetak acara (`/acara/:slug/cetak`) | Versi cetak/A4 halaman acara |
| Linktree (`/linktree`) | Halaman link publik untuk bio media sosial |
| Login (`/login`) | Auth Supabase (email/password) |

### 3.2 Dashboard Admin

| Modul | Route | Operasi |
|---|---|---|
| Ringkasan | `/dashboard` | Statistik pesanan, status, aktivitas terbaru |
| Pesanan | `/dashboard/orders` | CRUD penuh + status workflow + invoice A4 + settlement chat |
| Leads | `/dashboard/leads` | CRUD + paginasi cursor + pencarian + lampiran privat |
| Keuangan | `/dashboard/keuangan` | Pemasukan (dari orders) + CRUD pengeluaran |
| Promo | `/dashboard/promo` | CRUD kode promo diskon nominal + kuota + periode |
| Kalender | `/dashboard/kalender` | Agenda pesanan/acara |
| Kelola paket | `/dashboard/paket` | CRUD produk/layanan |
| Katalog paket | `/dashboard/katalog-paket` | CRUD paket katalog + halaman katalog |
| Kelola Acara | `/dashboard/proyek` | CRUD proyek/portofolio |
| Link Acara Pengantin | `/dashboard/link-acara` | CRUD halaman acara digital |
| Linktree | `/dashboard/linktree` | CRUD tautan linktree |
| Template | `/dashboard/templates` | CRUD template pesan (WA/IG/email) |
| Profil / Pengaturan | `/dashboard/profile`, `/settings` | Data profil + `app_settings` (notifikasi, hero slides, dsb) |

## 4. Aturan Bisnis Penting

1. **Checkout publik** hanya bisa membuat order berstatus `Menunggu` (ditegakkan RLS `with check (status='Menunggu')`). Admin tidak bisa insert order lewat jalur anon.
2. **Bukti bayar** — checkout mewajibkan upload bukti DP; disimpan sebagai data URL di `orders.data.proof`. Pelunasan punya `settlement.proof` tersendiri.
3. **Promo** — diskon nominal divalidasi terhadap `start_date`/`end_date`/`quota`/`active` saat checkout; tersimpan di `orders.promo_code` + `discount`.
4. **Status pesanan** — alur: `Menunggu` → diproses → selesai/dll; perubahan status tercatat di aktivitas dashboard.
5. **Invoice A4** — route `/dashboard/orders/:id/invoice` (cetak) dan `/invoice/ubah` (edit) memakai `InvoiceLineItemsEditor`.
6. **Lead pipeline** — status: `Baru`, `Dihubungi`, `Konsultasi`, `Deal`, `Batal`. Agregat dashboard lewat RPC `lead_summary()`.
7. **Aset** — gambar/video diunggah ke bucket `assets`; lampiran lead ke `lead-attachments` (privat); bucket lain: `order-proofs`, `wedding-gallery`, `hero-images`.

## 5. Non-Fungsional

- **RLS aktif di semua tabel** — data privat tidak bocor ke anon (terverifikasi: orders/expenses/leads return kosong/401 untuk anon).
- **Aksesibilitas** — label asli, `role="alert"/"status"`, focus ring, tap target ≥24px, hover hanya di `@media (hover:hover)`, `prefers-reduced-motion` dihormati.
- **Mobile-first** — safe-area insets, input ≥16px di coarse pointer, tanpa overflow horizontal.
- **Error visibility** — kegagalan fetch tabel dicatat di `loadErrors` dan ditampilkan sebagai banner global di dashboard (bukan empty state palsu).
- **Performa** — lazy-load semua halaman dashboard, index DB untuk paginasi/pencarian (GIN trigram untuk leads), aset dioptimalkan.

## 6. Di Luar Scope (saat ini)

- Payment gateway otomatis (masih manual: transfer + bukti upload)
- Notifikasi WhatsApp/email otomatis (template ada, pengiriman manual)
- Multi-admin roles (satu role admin via `is_admin()`)
- Uji end-to-end CRUD butuh kredensial admin (belum teruji submit nyata)
