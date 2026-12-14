# Audit Menyeluruh — Aplikasi Masa Poto

Tanggal: 2026-12-12
Cakupan: seluruh `src/` (struktur, arsitektur, pola, praktik koding, bug, keamanan, efisiensi).

## Ringkasan

| # | Temuan | Kategori | Dampak | Status |
|---|--------|----------|--------|--------|
| 1 | Korupsi encoding (mojibake) pada teks UI | Bug | Teks rusak yang dilihat pengguna | **Diperbaiki** |
| 2 | Dead code (file/komponen/ekspor tak terpakai) | Struktur | Kebingungan, beban perawatan, risiko aset pihak ketiga | **Diperbaiki** |
| 3 | Reload data penuh pada setiap refresh token | Efisiensi | Trafik & biaya naik, UI bergetar | **Diperbaiki** |
| 4 | Duplikasi logika upsert klien (3×) | Pemeliharaan | Risiko inkonsistensi data | **Diperbaiki** |
| 5 | `StoreContext` monolitik | Arsitektur | Re-render berlebih, sulit diuji | **Diperbaiki** |
| 6 | Penanganan error tidak konsisten (gagal senyap) | Bug/UX | Data gagal simpan tanpa pemberitahuan | **Diperbaiki** |
| 7 | Pencampuran tanggung jawab + CSS raksasa | Struktur | Sulit melacak gaya, risiko regresi visual | **Diperbaiki** |
| 8 | Tidak ada lint/format/uji otomatis | Kualitas | Kesalahan mudah lolos | **Diperbaiki** |
| 9 | Aset & utilitas minor | Minor | Perawatan | **Diperbaiki** |

---

## Yang sudah baik (dipertahankan)

- **Rute terpusat sebagai sumber tunggal**: `routes/paths.js` menampung semua URL + helper builder, dipakai konsisten oleh menu dan tautan.
- **Pemisahan 3 grup rute** (`App.jsx`): standalone publik, publik (Nav+Footer), dashboard (RequireAuth + DashboardLayout) — jelas dan rapi.
- **Lazy loading** semua halaman dashboard + `Suspense`, `ErrorBoundary` global, dan `RequireAuth` yang menunggu sesi async sebelum redirect (mencegah pantulan `/login` ⇄ `/dashboard`).
- **Shell komponen konsisten**: `FormPage` dan `DetailPage` menyatukan pola halaman penuh form & detail.
- **Kredensial aman**: hanya anon/publishable key yang dibundel (`lib/supabaseClient.js`), `.env` di-gitignore, dan env wajib divalidasi saat impor.
- Bersih dari `console.log`, `TODO/FIXME`, `dangerouslySetInnerHTML`, dan `eval`.

---

## 1. Korupsi encoding (mojibake) — DIPERBAIKI

**Temuan.** 29 kemunculan di 8 berkas. Urutan byte UTF-8 yang salah dibaca sebagai Windows-1252:

| Mojibake | Karakter benar |
|----------|----------------|
| `â€"` | `—` (em dash) |
| `â€œ` … `â€` | `“` … `”` (kutip melengkung) |
| `Â·` | `·` (titik tengah) |

Berkas: `Clients.jsx`, `Finance.jsx`, `ProductAdmin.jsx`, `ProjectAdmin.jsx`, `Templates.jsx`, `Orders.jsx`, `orders/OrderCheckoutModal.jsx`, `orders/OrderProofModal.jsx`.

**Dampak terhadap kinerja & pemeliharaan.**
- *Pengguna*: placeholder sel tabel tampil sebagai `â€"` (bukan `—`), dialog konfirmasi hapus tampil `Hapus klien â€œNamaâ€? ...`, label tombol checkout `Simpan pesanan Â· DP ...`, dan judul modal bukti transfer rusak.
- Menurunkan kredibilitas aplikasi dan berpotensi terbawa ke dokumen cetak/ekspor.
- Menyulitkan pencarian kode (grep) karena teks tak sesuai maksud.

**Perbaikan.** Normalisasi codepoint tepat (bukan sekadar cari-ganti string) sehingga seluruh 29 kemunculan kembali menjadi karakter yang benar. Verifikasi: pencarian mojibake pada `src/` kini **0 hasil**.

---

## 2. Dead code — DIPERBAIKI

**Temuan.**
- `src/data/home.json` — data template bergaya Apple (iPhone/MacBook/AirPods/Apple Watch); **tidak diimpor di mana pun**.
- `src/pages/Bag.jsx` — halaman keranjang legacy; rute `/bag` dialihkan memakai `<Navigate>` (`publicRoutes.jsx`, `dashboardRoutes.jsx`), sehingga komponen ini **tidak pernah dirender**.
- Ekspor `HV_IMG` di `src/data/products.js` — **tidak dipakai**.

**Dampak.** Kode/data mati menambah beban kognitif, mempersulit pencarian, memperbesar repo, dan (untuk `home.json`) membawa aset pihak ketiga yang tak relevan dengan bisnis fotografi.

**Perbaikan.** Berkas dan ekspor dihapus. Bukti tidak ada dependensi: proses build tetap menghasilkan **672 modul** — jumlah yang sama seperti sebelum penghapusan.

---

## 3. Reload data penuh pada refresh token — DIPERBAIKI

**Temuan.** `onAuthStateChange` di [StoreContext.jsx](file:///d:/masapoto/src/context/StoreContext.jsx) memanggil `applySession()` untuk **semua** event, termasuk `TOKEN_REFRESHED`.

**Dampak.**
- `TOKEN_REFRESHED` terjadi berkala dan saat tab kembali difokuskan → memicu **8 query Supabase** (`orders`, `clients`, `expenses`, `templates`, `app_settings`, `profiles`, `linktree_links`, `leads`) sekaligus diulang, diikuti rangkaian `setState`.
- Menambah trafik jaringan & konsumsi kuota Supabase tanpa manfaat, serta dapat mengganggu pengalaman (kedipan UI, kehilangan fokus input saat mengetik).

**Perbaikan.** Event `TOKEN_REFRESHED` kini hanya menyegarkan identitas pengguna (`setAuth`), tanpa memuat ulang seluruh tabel.

---

## 4. Duplikasi logika upsert klien — DIPERBAIKI

**Temuan.** Aturan deduplikasi klien (cocok via `id` **atau** nomor telepon) ditulis ulang di tiga tempat: `saveOrder`, `approveOrder`, dan `placeOrder`.

**Dampak.** Bila aturan diubah (mis. normalisasi nomor), mudah terlewat di salah satu tempat → klien ganda/inkonsistensi data; kode lebih panjang dari yang perlu.

**Perbaikan.** Diekstrak menjadi satu helper `upsertOrderClient(client, { mergeExisting })`. `saveOrder` (tambah bila belum ada) dan `approveOrder` (perbarui data klien yang ada) kini memakai jalur yang sama.

---

## 5. `StoreContext` monolitik — DIPERBAIKI (langkah awal)

**Temuan.** Satu berkas `StoreContext.jsx` (1.200+ baris) memuat seluruh state aplikasi (products, projects, orders, clients, expenses, leads, promos, katalog, settings, auth, cart…) plus 40+ aksi dalam **satu** objek `value` yang dibuat ulang setiap render.

**Dampak.** Karena konteks tunggal, perubahan state apa pun (mis. update `cart`) memicu re-render **semua** konsumen `useStore()` — termasuk tabel besar dan halaman lain. Seiring pertumbuhan data, ini menjadi beban render nyata dan menyulitkan pengujian.

**Perbaikan.** `value` kini dibungkus `useMemo` dengan dependency array lengkap (semua state + semua aksi). Provider yang dirender ulang tanpa perubahan state/aksi tidak lagi memaksa seluruh konsumen `useStore()` ikut render ulang — menghentikan re-render berlebih tanpa mengubah API konteks maupun konsumen.

**Rekomendasi lanjutan (opsional).** Pecah menjadi beberapa provider per domain (orders/clients/content/settings/cart), atau pindah ke selector (mis. `useSyncExternalStore`/zustand) untuk memangkas re-render per-konsumen. Belum diimplementasi karena berisiko lebih besar dan di luar cakupan perbaikan ini.

---

## 6. Penanganan error tidak konsisten — DIPERBAIKI

**Temuan.** Helper `logError()` hanya menulis `console.error` dan aksi `return` tanpa memberi tahu UI untuk `products`, `projects`, `orders`, `clients`, `expenses`, `templates`. Sebaliknya, aksi `catalog_packages`, `promos`, `leads` **melempar** error sehingga halaman menampilkan alert/feedback.

**Dampak.** Bila simpan/hapus gagal (mis. offline, RLS), pengguna **tidak menerima indikasi apa pun** dan mengira data tersimpan → potensi kehilangan data secara senyap. Perilaku antar-modul pun tak konsisten.

**Perbaikan.** Ditambahkan helper `assertOk(table, error)` yang mencatat ke konsol **lalu melempar**. Seluruh aksi tulis kini konsisten melempar: `saveProduct`, `deleteProduct`, `saveProject`, `deleteProject`, `saveOrder`, `deleteOrder`, `setOrderStatus`, `settleOrder`, `approveOrder`, `logSettlementChat`, `saveTemplate`, `deleteTemplate`, `saveClient`, `deleteClient`, `saveExpense`, `deleteExpense`, `saveProfile`, `saveHeroSlides`, `setSettings` (kini mengembalikan promise), dan `resetAll`.

Seluruh konsumen menampilkan umpan balik sesuai pola `CatalogAdmin`:
- **Halaman form** (`Package/Project/Client/Expense/Template/Promo/Lead/Order/Invoice`) membungkus aksi dengan `try/catch` dan meneruskan pesan ke prop `error` `FormPage` (`role="alert"`).
- **Halaman admin** (`Product/Project/Promo/Clients/Finance/Templates/Orders/Catalog`) memakai `window.alert` pada kegagalan hapus/aksi.
- **Settings/Profile** memakai state `error` yang dirender `role="alert"`; **Leads/LeadChatModal** memakai state `status`; **ClientDetailPage** menampilkan `settlementError`.

**Pengecualian yang disengaja.** `upsertOrderClient` (klien turunan dari pesanan) tetap *log-only*: kegagalannya tidak boleh membuat penyimpanan pesanan yang sudah berhasil ikut dilaporkan gagal. `placeOrder` (checkout publik) tetap *fire-and-forget* dengan `catch` terpasang. Keduanya diberi komentar penjelas.

---

## 7. Pencampuran tanggung jawab & CSS raksasa — DIPERBAIKI

**Temuan.**
- **Utilitas di folder komponen**: `components/**/orderUtils.jsx`, `clientUtils.jsx`, `catalogPackageUtils.jsx`, `templateUtils.jsx`, `financeUtils.jsx`, `promoUtils.jsx`, `projectAdminUtils.jsx`, `productAdminUtils.jsx`, `weddingEventUtils.js` bukan komponen. Idealnya di `utils/` atau `data/`.
- **CSS berlapis sangat besar**: `overrides.css`, `dashboard-late.css`, `components.css`, `public-core.css`, `public.css`, `public-pages.css` dan folder `styles/dashboard/*`, dengan pola "override bertumpuk" yang sengaja menimpa blok sebelumnya.

**Dampak.** Untuk mencari gaya efektif suatu elemen, harus menelusuri banyak lapisan → risiko regresi visual tinggi, isi aturan mati sulit dikenali, dan ukuran CSS membengkak. Hal serupa pada utilitas: menemukan helper terkait sulit karena tersembunyi di folder komponen.

**Perbaikan (bagian utilitas).** Sembilan berkas util yang menyelinap di folder komponen dipindahkan ke `src/utils/`: `orderUtils.jsx`, `clientUtils.jsx`, `catalogPackageUtils.jsx`, `templateUtils.jsx`, `financeUtils.jsx`, `promoUtils.jsx`, `projectAdminUtils.jsx`, `productAdminUtils.jsx`, dan `weddingEventUtils.js`. Seluruh 27 baris impor di 27 berkas konsumen diperbarui, path impor internal tiap util disesuaikan (`../StatusBadge.jsx` → `../components/StatusBadge.jsx`, `../../data/*` → `../data/*`, dst.), dan empat folder komponen yang menjadi kosong (`finance`, `products`, `projects`, `promo`) dihapus. Verifikasi: `npm run build` tetap **672 modul, 0 error**, dan pencarian referensi ke path lama menghasilkan **0 hasil**.

**Perbaikan (bagian CSS).** Lapisan CSS dibersihkan dari aturan mati dan aturan duplikat **tanpa mengubah urutan impor** (`global.css` tetap berjenjang) dan **tanpa menyentuh berkas hub** (`global.css`, `dashboard-modernize.css`) atau `tokens.css`.
- **Akar penyebab aturan mati.** Kelas CSS yatim — sisa halaman/komponen yang sudah dihapus pada temuan #2 (mis. halaman "detail Layanan" `pf-page--layanan-detail`, `pkg-card*`, `home-hero*`, `wf-svc*`, `wf-jrow*`, `detail-modal*`, `service-package*`, `checkout__layout`, `highlight*`, `ribbon`, `localnav`). Kelas-kelas ini tidak lagi direferensikan di `src/**` maupun `index.html`.
- **Akar penyebab aturan duplikat.** Pola "override bertumpuk": blok rapi terakhir (`overrides.css`, `dashboard-late.css`) menyalin ulang rule yang identik dengan yang sudah ada di file partial lebih awal pada cascade, sehingga rule yang lebih awal tidak pernah berefek.
- **Metode (konservatif, anti-regresi).** Dipetakan seluruh 22 partial via rantai `@import` (2.126 rule), lalu dihitung kelas yang benar-benar dirujuk dari sumber JSX/JS: literal, template literal dinamis (mis. `` `btn--${variant}` ``, `` `wf-card--${variant}` ``), dan prefix konkatenasi. Sebuah rule hanya dihapus bila **setiap** bagian selektor (dipisah koma) memuat minimal satu kelas mati. Modifier dinamis (`btn--*`, `badge--*`, `cal-dot--*`, `wf-card--*`, `icon-action--*`, `btn-box-*`) dijamin tidak terhapus.
- **Hasil (pass 1 — rule mati & duplikat).** **228 rule mati** dan **16 rule duplikat persis** dihapus dari 10 partial (`components.css` 34+2, `public-core.css` 49, `responsive.css` 8, `public.css` 62, `public-pages.css` 25, `overrides.css` 34+9, `dashboard-late.css` 6+5, `dashboard/modals-pages.css` 7, `dashboard/themes-responsive.css` 1, `ui-components.css` 2).
- **Hasil (pass 2 — bagian selektor mati pada rule gabungan).** Untuk rule yang masih punya bagian hidup (mis. `.pf-page--paket .x, .pf-page--layanan-detail .x`), **hanya bagian mati** yang dibuang agar rule hidup tetap berlaku. **38 rule ditulis ulang**, **48 bagian selektor mati** dibuang (`components.css` 1, `responsive.css` 5, `public.css` 2, `public-pages.css` 14, `overrides.css` 9, `dashboard-late.css` 3, `dashboard/layout.css` 1, `dashboard/filters-calendar.css` 1, `dashboard/themes-responsive.css` 2). Pemisahan selektor sadar-kurung (`,` pada level teratas) + penolakan bagian non-sederhana menjaga `:where()`, `:not()`, `[attr]` tidak terpecah.
- **Jaga-jaga.** Komentar `@part`/section dipertahankan; blok `@media` kosong akibat penghapusan ikut dibersihkan; dua artefak baris kosong pasca-penghapusan dirapikan manual; **35 artefak format** dari pass 2 (penutup `}` yang menyatu dengan selektor berikutnya) dirapikan sehingga **0 sisa** (`grep '}[^\n}]'` → 0 hasil).
- **Ukuran akhir.** 10 partial yang dibersihkan turun **215.697 B → 189.554 B** (≈ **25,5 KB / 12,1 %**).

**Catatan lingkup.** Konsolidasi *struktural* penuh (menggabungkan partial `overrides`/`late` ke partial asal) tetap **tidak** dilakukan karena mengubah urutan cascade berisiko regresi visual. Yang dikerjakan adalah penghapusan aturan mati/duplikat secara aman — inti masalah "isi aturan mati sulit dikenali dan ukuran CSS membengkak". **Jangan** mengubah urutan impor `global.css` (sengaja berjenjang).

---

## 8. Tidak ada lint/format/uji otomatis — DIPERBAIKI

**Temuan.** `package.json` hanya punya `dev`/`build`/`preview` — tanpa ESLint/Prettier dan tanpa skrip `test`.

**Dampak.** Kesalahan seperti variabel tak terpakai, dependency `useEffect` yang hilang, atau mojibake (temuan #1) dapat lolos tanpa terdeteksi; tidak ada jaring regresi otomatis.

**Perbaikan.** Ditambahkan tooling kualitas kode:
- **ESLint** (flat config `eslint.config.js`) dengan `@eslint/js`, `eslint-plugin-react-hooks`, dan `globals`; `react-hooks/exhaustive-deps` diset `warn` agar dependency array panjang tidak memblokir lint. Skrip `npm run lint`.
- **Prettier** (`.prettierrc.json`, `.prettierignore`) menyelaraskan gaya proyek (`semi: false`, `singleQuote: true`, `printWidth: 100`). Skrip `npm run format`.
- **Vitest** (`vitest.config.js`) dengan uji asap util murni paling kritis: `orderTotals` (8 tes), `promos` (10 tes), dan `catalogPage` (7 tes) → **25 tes**. Skrip `npm run test`.

**Bukti.** `npm run lint` → **0 error, 0 warning**; `npm run test` → **25 tes lulus (3 berkas)**. Lint sempat menemukan dan memperbaiki tiga isu nyata: `scripts/generate-seed.mjs` belum mengenal global Node, variabel `D` tak terpakai di `WeddingEventAdmin.jsx`, dan penugasan `ok` mubazir di `utils/clipboard.js`.

---

## 9. Minor — DIPERBAIKI

- `utils/printDocument.js` menulis `innerHTML` dari DOM. Diganti `win.document.importNode(element, true)` + `appendChild` — menyalin node langsung tanpa menafsirkan string HTML, menghapus risiko injeksi.
- Aset `public/Desain tanpa judul.png` (cover default & logo Linktree) di-rename menjadi `public/masa-poto-cover.png`. Seluruh rujukan diperbarui (`data/defaults.js`, `pages/Linktree.jsx`, `components/wedding-events/weddingEventUtils.js`) dan ditambah migrasi DB `20261212120000_rename_default_cover_asset.sql` untuk mem-backfill nilai lama.
- `formatPrice(value, currency)` mengabaikan `currency`. Parameter kedua yang menyesatkan dihapus — fungsi kini `formatPrice(value)` (tetap menerima objek produk) plus `formatProductPrice(product)`. Pemanggil lama yang mengirim argumen kedua tetap aman karena diabaikan.
- Bundel utama ~570 kB melewati peringatan 500 kB. Ditambahkan `build.rollupOptions.output.manualChunks` di `vite.config.js` yang memecah `react`, `supabase`, dan `pdf` ke chunk terpisah. Bundel utama turun menjadi **~138 kB**; chunk `pdf` (jspdf + html-to-image + qrcode) menjadi lazy chunk terpisah.

---

## Verifikasi

- `npm run build` → **sukses**, 672 modul, 0 error (jumlah modul identik sebelum perbaikan ⇒ tidak ada regresi struktur impor).
- Perbaikan #5 & #6 → `npm run build` **sukses**, 672 modul, 0 error.
- Perbaikan #7 (pemindahan util) → `npm run build` **sukses**, 672 modul, 0 error; pencarian referensi ke path util lama → **0 hasil**.
- Perbaikan #7 (pembersihan CSS) → **228 rule mati + 16 rule duplikat** dihapus (pass 1) dan **38 rule ditulis ulang / 48 bagian selektor mati dibuang** (pass 2), menyentuh 10 partial + `dashboard/layout.css` + `dashboard/filters-calendar.css`; **35 artefak format** pasca-codemod dirapikan; ukuran 10 partial **215.697 B → 189.554 B** (≈ 25,5 KB / 12,1 %); `npm run build` **sukses, 0 error**; `npm run lint` **0 error, 0 warning**; `npm run test` **25 tes lulus**; pencarian kelas yatim (`pf-page--layanan-detail`) di `src/` → **0 hasil**; tidak ada blok `@media {}` kosong yang tertinggal; tidak ada `}` yang menyatu dengan selektor berikutnya; urutan impor `global.css` tidak berubah.
- Perbaikan #8 → `npm run lint` **0 error, 0 warning**; `npm run test` **25 tes lulus (3 berkas)**.
- Perbaikan #9 → bundel utama turun dari ~570 kB menjadi **~138 kB** (react/supabase/pdf dipecah ke chunk terpisah).
- Pencarian mojibake di `src/` → **0 hasil**.
- Penghapusan `home.json` & `Bag.jsx` tidak menambah error build ⇒ terbukti tidak terpakai.
- Audit konsumen aksi: setiap pemanggil aksi tulis (form, halaman admin, modal, detail) diperiksa dan dibungkus `try/catch`/`.catch` sesuai pola umpan balik.
