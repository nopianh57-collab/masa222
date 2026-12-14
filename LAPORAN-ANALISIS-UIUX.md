# Laporan Analisis UI/UX — Masa Poto

**Tanggal:** 13 Desember 2026
**Cakupan:** Aplikasi web Masa Poto (React 18 + Vite) — halaman publik, dashboard admin, dan sistem komponen bersama.
**Kerangka analisis:** `animate` · `apple-design` · `mobile-native` · `emil-design-eng` · `prototype`
**Mode:** Audit read-only. Laporan ini tidak mengubah kode sumber.

---

## 0. Ringkasan Eksekutif

Secara keseluruhan fondasi desain Masa Poto **sudah kuat**: struktur token CSS rapi (global + dashboard khusus), tipografi Apple-like (body `17px`, `line-height 1.47`, `letter-spacing -0.022em`), `prefers-reduced-motion` sudah dihormati di titik-titik paling berisiko (hero reel, reveal, slider), tidak ada `transition: all`, dan modal berbasis `<dialog>` native yang modern.

Namun ada **tiga kelas masalah sistemik** yang menurunkan kualitas di seluruh aplikasi:

1. **Lapisan mobile belum ada.** Aplikasi belum "terasa native" di ponsel: tidak ada `viewport-fit=cover` + `env(safe-area-inset-*)`, tidak ada `touch-action`, tidak ada proteksi `-webkit-tap-highlight-color`, dan **95 aturan `:hover` tanpa satu pun** dibungkus `@media (hover: hover)` → hover "nyangkut" setelah tap, dan ada risiko auto-zoom pada input (font `13.5px`).
2. **Fragmentasi motion & sistem komponen.** 43 deklarasi breakpoint dengan 14 nilai berbeda, 3 sistem tombol/modal/switch paralel, dan ~24 transisi tanpa perlindungan reduced-motion (padahal hook-nya sudah ada).
3. **Interaksi yang belum "prototype-complete".** 27 pemakaian `window.confirm/alert/prompt` yang memblokir dan tidak bisa di-style, serta banyak form tanpa indikator saving.

### Skor kualitas per aspek

| Aspek | Skor | Status |
| --- | --- | --- |
| Animation & Motion Design | 6.5 / 10 | Baik di hero, lemah konsistensinya |
| Apple Design Principles | 7.5 / 10 | Fondasi kuat, fluiditas belum penuh |
| Mobile Native UI | 4 / 10 | **Prioritas tertinggi** — lapisan platform belum ada |
| UI Component Prototyping | 6 / 10 | Modal & form baik, feedback state kurang |
| Design Review (keseluruhan) | 6 / 10 | Perlu konsolidasi sistem |

---

## 1. Animation & Motion Design

### 1.1 Yang sudah baik

- **Hero reel scroll-driven** di [Home.jsx](file:///d:/masapoto/src/pages/Home.jsx) pakai `requestAnimationFrame` dengan interpolasi lerp (`shown += delta * 0.22`), menggerakkan CSS custom properties (`--expand`, `--head-progress`, `--reel-scale`) — pendekatan yang benar dan hemat performa karena hanya memicu compositing.
- **`prefers-reduced-motion` sudah dihormati** di 3 titik kritis JS/CSS: [useReveal.js](file:///d:/masapoto/src/hooks/useReveal.js#L11), [HeroSlider.jsx](file:///d:/masapoto/src/components/HeroSlider.jsx#L15), [Home.jsx](file:///d:/masapoto/src/pages/Home.jsx#L84), plus guard CSS di [overrides.css](file:///d:/masapoto/src/styles/overrides.css#L75), [public.css](file:///d:/masapoto/src/styles/public.css#L1218), [public-pages.css](file:///d:/masapoto/src/styles/public-pages.css#L646), dan [responsive.css](file:///d:/masapoto/src/styles/responsive.css#L163).
- **Tidak ada `transition: all`** di seluruh codebase (diverifikasi: 0 match) — praktik yang sangat baik.
- Curve editorial `--wf-ease: cubic-bezier(0.25, 1, 0.3, 1)` di [public.css](file:///d:/masapoto/src/styles/public.css) adalah `ease-out` modern yang tepat untuk entrance.

### 1.2 Temuan

| # | Temuan | Bukti | Dampak |
| --- | --- | --- | --- |
| M1 | **Dropdown navigasi muncul instan** — `.gnav__submenu` men-toggle `opacity`/`translate` tapi **tidak punya `transition`** | [components.css#L179-L202](file:///d:/masapoto/src/styles/components.css#L179-L202) | Transisi terasa "kaku", tidak konsisten dengan hero yang halus |
| M2 | **`:hover` tanpa gating pointer** — 95 aturan di 17 file, **0** dibungkus `@media (hover: hover)` | terbanyak: [dashboard/controls.css](file:///d:/masapoto/src/styles/dashboard/controls.css) (18), [dashboard/themes-responsive.css](file:///d:/masapoto/src/styles/dashboard/themes-responsive.css) (16), `public-pages.css` (13) | Di sentuh, hover "nyangkut" setelah tap → elemen tampak ter-highlight permanen |
| M3 | **Tidak ada `:active` state** pada kontrol utama (mis. `.icon-action`) | [ui-components.css#L20-L58](file:///d:/masapoto/src/styles/ui-components.css#L20-L58) | Tombol tidak memberi umpan balik "ditekan" → terasa kurang responsif (melanggar prinsip Response Apple) |
| M4 | **Popover tanpa `transform-origin`** `.gnav__submenu` | [components.css#L179](file:///d:/masapoto/src/styles/components.css#L179) | Jika ditambah scale animation, tidak tumbuh dari trigger |
| M5 | **~24 transisi tanpa guard reduced-motion** (transisi `0.15s`/`0.2s` pada kontrol dashboard) | [dashboard/controls.css#L21](file:///d:/masapoto/src/styles/dashboard/controls.css#L21), dasbor lain | Pengguna yang memilih "reduce motion" tetap melihat animasi |
| M6 | **Satu-satunya `ease-in-out`** di seluruh app | [ui-components.css#L429](file:///d:/masapoto/src/styles/ui-components.css#L429) (`.hero-slider__slide`) | `ease-in-out` terasa lambat di awal; slide sebaiknya `ease-out` |

### 1.3 Rekomendasi (format Before / After / Why)

| Before | After | Why |
| --- | --- | --- |
| `.gnav__submenu { ... translate: 0 -6px; }` (tanpa transition) | tambah `transition: opacity 180ms var(--wf-ease), translate 180ms var(--wf-ease); transform-origin: top;` | Dropdown harus muncul halus & tumbuh dari trigger |
| `.icon-action:hover { ... }` | bungkus dalam `@media (hover: hover) and (pointer: fine) { … }` | Hover hanya untuk perangkat berpointer presisi |
| (tanpa `:active`) | `.icon-action:active { scale: 0.97; }` | Umpan balik tekan instan = kunci rasa responsif |
| `.hero-slider__slide { transition: opacity 0.5s ease-in-out }` | `transition: opacity 500ms ease-out` | `ease-out` memberi kesan cepat di awal |
| transisi `0.15s ease` polos | bungkus di `@media (prefers-reduced-motion: reduce) { * { transition-duration: 1ms !important } }` (global sekali) | Hormati preferensi sekali, bukan per-aturan |

---

## 2. Keselarasan dengan Apple Design Principles

Acuan: *Designing Fluid Interfaces* (WWDC 2018) — **Response, Direct Manipulation, Interruptibility, Momentum, Spatial Consistency, Materials, Typography, Restraint**.

### 2.1 Yang selaras

- **Typography.** Body `17px`/`1.47059`/`-0.022em` di [base.css#L13-L23](file:///d:/masapoto/src/styles/base.css#L13-L23) mengikuti optical sizing Apple dengan tepat.
- **Materials.** Navbar `backdrop-filter: saturate(180%) blur(20px)` di [components.css#L100-L107](file:///d:/masapoto/src/styles/components.css#L100-L107) — persis resep translucency Apple.
- **Direct Manipulation.** Hero reel bereaksi langsung ke posisi scroll (mapping 1:1) — inilah "interaksi langsung" yang benar.
- **Restraint.** Tidak ada animasi dekoratif berlebihan; tidak ada `transition: all`.

### 2.2 Kesenjangan

| Prinsip Apple | Kondisi Saat Ini | Gap |
| --- | --- | --- |
| **Response (kill latency)** | Kontrol tanpa `:active`; hover nyangkut di sentuh | Umpan balik tekan hilang → terasa lambat |
| **Spatial Consistency** | Dropdown instan tanpa arah; slide `ease-in-out` | Gerak tidak konsisten antar komponen |
| **Interruptibility** | Hero reel lancar, tapi transisi CSS lain kaku (`0.15s ease` seragam) | Perlu kurva & durasi yang konsisten |
| **Momentum / Projection** | Belum ada (belum ada drag/gesture) | Belum relevan, tapi slide/carousel bisa ditingkatkan |
| **Fokus/target** | `--target-size` sudah `44px` di `pointer: coarse` ✅ | Baik |

### 2.3 Rekomendasi
1. Adopsi **skala motion tunggal**: `--dur-fast: 150ms`, `--dur-base: 200ms`, `--dur-slow: 300ms`, dan **satu kurva** `--ease-out` (pakai `--wf-ease` yang sudah ada) di `tokens.css`.
2. Tambahkan `:active { scale: 0.97 }` pada semua tombol & `:active` visual pada kartu/list.
3. Untuk pengalaman "fluid", pertimbangkan **spring** untuk modal/drawer (mis. Motion/Framer Motion) sebagai peningkatan lanjutan — bukan keharusan saat ini.

---

## 3. Kesesuaian dengan Mobile Native UI

Ini adalah **area terlemah** dan berdampak paling besar. Diverifikasi lewat grep: **tidak ada satu pun** `safe-area-inset`, `touch-action`, `-webkit-tap-highlight-color`, atau `@media (hover: hover)` di seluruh `src`.

### 3.1 Temuan

| # | Temuan | Bukti | Dampak di ponsel |
| --- | --- | --- | --- |
| N1 | **Viewport tanpa `viewport-fit=cover`** | [index.html#L5](file:///d:/masapoto/index.html#L5) hanya `width=device-width, initial-scale=1` | Konten tidak bisa memanfaatkan area notch; aman-tapi-terpotong |
| N2 | **Tidak ada `env(safe-area-inset-*)`** | 0 match di `src` | Elemen bawah (tombol aksi, bottom-nav) bisa tertutup home-indicator iPhone |
| N3 | **Tidak ada `touch-action: manipulation`** | 0 match | Tap berpotensi tertunda 300ms & double-tap-zoom |
| N4 | **Tidak ada `-webkit-tap-highlight-color`** | 0 match | Kilatan abu-abu/biru default browser saat tap |
| N5 | **95 `:hover` tanpa `@media (hover: hover)`** | lihat M2 | Hover nyangkut setelah tap (gejala paling umum "terasa seperti website") |
| N6 | **Input `font-size: 13.5px`** | [dashboard/controls.css#L253](file:///d:/masapoto/src/styles/dashboard/controls.css#L253) | iOS Safari **auto-zoom** halaman saat fokus input (<16px) |
| N7 | **`overscroll-behavior` hanya `contain` di container scroll** | [overrides.css](file:///d:/masapoto/src/styles/overrides.css#L416) dkk.; tidak di `html, body` | Pull-to-refresh browser bisa membajak scroll halaman |
| N8 | **`100svh` hanya di 3 tempat, `100dvh` di 1 tempat** | [public-pages.css#L701](file:///d:/masapoto/src/styles/public-pages.css#L701), [dashboard/sidebar.css#L6](file:///d:/masapoto/src/styles/dashboard/sidebar.css#L6) | Tinggi layout lain masih berisiko pakai `100vh` statis |
| N9 | **Tidak ada `<meta name="theme-color">`** | [index.html](file:///d:/masapoto/index.html) | Warna status bar browser tidak menyatu dengan UI |

### 3.2 Rekomendasi (satu deklarasi per masalah)

**a. Viewport & notch** — [index.html#L5](file:///d:/masapoto/index.html#L5):
```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)" />
```

**b. Lapisan platform global** (tambahkan di `base.css`):
```css
html { touch-action: manipulation; }
html, body { overscroll-behavior: none; }
* { -webkit-tap-highlight-color: transparent; }

/* Area aman untuk shell aplikasi & elemen menempel tepi */
.app-shell {
  padding-inline: env(safe-area-inset-left) env(safe-area-inset-right);
  padding-block-end: env(safe-area-inset-bottom);
}
```

**c. Cegah auto-zoom iOS** — naikkan font input dashboard dari `13.5px` → `16px` (atau gunakan `@media (max-width: 640px)` khusus).

**d. Tinggi viewport dinamis** — ganti `100vh` → `100dvh` untuk kerangka aplikasi, dan `100svh` untuk hero.

**e. Gating hover** (global, sekali):
```css
@media (hover: none) {
  /* netralkan efek hover-only agar tidak nyangkut */
  .icon-action:hover, .gnav__submenu a:hover { /* reset */ }
}
```
Lebih baik: bungkus tiap `:hover` di dalam `@media (hover: hover) and (pointer: fine)`.

---

## 4. Penilaian UI Component Prototyping

### 4.1 Modal — baik
[ModalShell.jsx](file:///d:/masapoto/src/components/ModalShell.jsx) memakai `<dialog>` native + `showModal()`, `closedby="any"`, klik-luar-tutup, dan `aria-labelledby`. Ini fondasi dialog yang benar dan aksesibel. **Catatan:** 9 modal lain (`OrderProofModal`, `LeadChatModal`, `OrderCheckoutModal`, `SettlementModal`, dll.) perlu diaudit apakah semuanya memakai `ModalShell` atau menduplikasi pola.

### 4.2 Temuan

| # | Temuan | Bukti | Dampak |
| --- | --- | --- | --- |
| C1 | **27 `window.confirm/alert/prompt`** memblokir & tidak bisa di-style | 13 file; terbanyak [Orders.jsx](file:///d:/masapoto/src/pages/Orders.jsx) (7) | UX tidak konsisten, tidak bisa di-i18n/di-style, memblokir main thread |
| C2 | **3 sistem tombol/modal/switch paralel** (publik `.icon-action`, dashboard `.dash`, editorial `.wf-*`) | 3 set token terpisah | Duplikasi & inkonsistensi visual |
| C3 | **~70–80% duplikasi** di `pages/forms/` & `pages/details/` | struktur form/detail serupa | Pemeliharaan sulit, perbaikan harus diulang |
| C4 | **~10 dari 15 form tanpa indikator saving** | halaman CRUD admin | Pengguna tidak tahu submit berhasil/gagal → klik berulang |
| C5 | **StatusBadge hanya membedakan lewat warna** | komponen status | Tidak ramah buta warna (WCAG 1.4.1) |
| C6 | **`outline: none` pada input dashboard** | [controls.css#L267](file:///d:/masapoto/src/styles/dashboard/controls.css#L267) | Dinonaktifkan tapi diganti ring `box-shadow: 0 0 0 3px #e5ecfd` (kontras sangat rendah) |
| C7 | **43 deklarasi breakpoint, 14 nilai** (480/560/640/700/720/734/735/833/860/900/980/1068/1087/1100) | `responsive.css:88` pakai `734px`, `components.css:424` pakai `735px` | Layout "pecah" tak konsisten antar halaman |

### 4.3 Rekomendasi
1. **Ganti semua `window.confirm/alert/prompt`** dengan komponen `ConfirmDialog` berbasis `ModalShell` + toast (`sonner` sudah tersedia via skill `ask-sonner`).
2. **Satukan indikator submit**: buat komponen `SubmitButton` dengan state `idle | loading | success | error` (matikan tombol + spinner saat loading) → terapkan ke semua form.
3. **StatusBadge**: tambahkan ikon/shape pembeda, bukan hanya warna.
4. **Konsolidasi breakpoint** ke set tunggal: `480 · 640 · 768 · 1024` (atau `560 · 720 · 900` sesuai desain) dan hapus nilai liar (734/735/833/860).
5. **Tingkatkan kontras focus ring** input dashboard: `#e5ecfd` → warna aksen transparan-minimal 3:1.

---

## 5. Design Review Menyeluruh

### 5.1 Peta masalah lintas aspek

```
Kualitas Terbaik  ▲  Hero reel motion (rAF, reduced-motion) ✅
                  │  Modal <dialog> native ✅
                  │  Tidak ada transition:all ✅
                  │  Token CSS rapi ✅
                  │
                  │  43 breakpoint / 14 nilai ⚠
                  │  3 sistem komponen ⚠
                  ▼  0 touch-action / safe-area / tap-highlight ❌
                     95 :hover tanpa gating ❌
                     27 native dialog pemanggil ❌
```

### 5.2 Akar masalah
1. **Lapisan platform mobile belum dibangun** — gaya ditulis desktop-first, verifikasi di emulator (yang tidak mereproduksi sticky hover, tap delay, notch).
2. **Pertumbuhan organik tanpa sistem** — 3 sistem desain muncul karena dashboard dan publik tumbuh terpisah.
3. **Pola feedback belum distandarkan** — loading/saving/error state tidak konsisten.

---

## 6. Daftar Perbaikan Prioritas

**P0 = blocker pengalaman mobile / aksesibilitas. P1 = konsistensi & polish. P2 = peningkatan.**

| Pri | ID | Perbaikan | Aspek | Dampak | Upaya |
| --- | --- | --- | --- | --- | --- |
| **P0** | N3,N4,N5 | `touch-action: manipulation` + `-webkit-tap-highlight-color` + gating `:hover` | Mobile | Hapus lag tap, kilatan, hover nyangkut | S |
| **P0** | N6 | Input font ≥16px (cegah auto-zoom iOS) | Mobile | UX mobile krusial | S |
| **P0** | N1,N2 | `viewport-fit=cover` + `env(safe-area-inset-*)` | Mobile | Konten tak terpotong notch/home-indicator | S |
| **P0** | N7 | `overscroll-behavior: none` di `html, body` | Mobile | Scroll tak dibajak pull-to-refresh | S |
| **P0** | M3 | `:active` state pada semua tombol | Motion/Apple | Umpan balik tekan instan | S |
| **P1** | N8 | `100vh` → `100dvh`/`100svh` | Mobile | Tinggi layout benar di mobile | S |
| **P1** | M1,M4 | Transisi + `transform-origin` pada dropdown | Motion | Transisi halus & konsisten | S |
| **P1** | M5 | Guard `prefers-reduced-motion` global | Motion | Hormati preferensi pengguna | S |
| **P1** | C1 | Ganti 27 `window.confirm/alert/prompt` → `ConfirmDialog`+toast | Prototyping | UX konsisten & non-blocking | M |
| **P1** | C7 | Konsolidasi 43 breakpoint ke 3–4 nilai | Prototyping | Layout konsisten | M |
| **P1** | C4 | `SubmitButton` dengan state loading/success | Prototyping | Cegah submit ganda | M |
| **P1** | N9 | `<meta name="theme-color">` | Mobile | Status bar menyatu | S |
| **P1** | C6 | Kontras focus ring input dashboard | A11y | Fokus terlihat jelas | S |
| **P2** | C5 | StatusBadge: ikon/shape selain warna | A11y | Ramah buta warna | S |
| **P2** | C2,C3 | Konsolidasi 3 sistem desain / de-duplikasi form | Prototyping | Pemeliharaan | L |
| **P2** | M2 (CSS) | Bungkus tiap `:hover` di `@media (hover: hover)` | Motion | Presisi per-komponen | M |
| **P2** | M6 | `ease-in-out` → `ease-out` pada slide | Motion | Kesan lebih cepat | S |

*(Upaya: S = kecil/1 file, M = sedang/beberapa file, L = besar/refactor)*

---

## 7. Panduan Implementasi (urutan yang dapat diikuti)

### Langkah 0 — Fondasi token motion (1 file)
Di `src/styles/tokens.css`, tambahkan:
```css
:root {
  --dur-fast: 150ms;
  --dur-base: 200ms;
  --dur-slow: 300ms;
  --ease-out: cubic-bezier(0.25, 1, 0.3, 1); /* = --wf-ease */
}
```

### Langkah 1 — Lapisan platform mobile (P0)
**1a.** `index.html`: tambah `viewport-fit=cover` & `theme-color` (lihat §3.2a).
**1b.** `src/styles/base.css`: tambah blok platform (lihat §3.2b).
**1c.** `src/styles/dashboard/controls.css`: input `13.5px` → `16px` pada `@media (max-width: 640px)`.

### Langkah 2 — Gating hover & `:active` (P0)
Untuk setiap blok `:hover` (mulai dari 3 file terpadat: `dashboard/controls.css`, `dashboard/themes-responsive.css`, `public-pages.css`):
```css
@media (hover: hover) and (pointer: fine) {
  /* pindahkan aturan :hover ke sini */
}
```
Tambahkan ke semua tombol:
```css
button:active, .icon-action:active, .icon-btn:active { scale: 0.97; }
```

### Langkah 3 — Guard reduced-motion global (P1)
Di akhir `base.css`:
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 1ms !important;
    transition-duration: 1ms !important;
    scroll-behavior: auto !important;
  }
}
```

### Langkah 4 — Dropdown navbar (P1)
```css
.gnav__submenu {
  transform-origin: top;
  transition: opacity var(--dur-base) var(--ease-out),
              translate var(--dur-base) var(--ease-out),
              visibility var(--dur-base);
}
```

### Langkah 5 — Dialog pengganti `window.confirm` (P1)
Buat `src/components/ConfirmDialog.jsx` berbasis `ModalShell` + `sonner` untuk notifikasi. Migrasi bertahap mulai dari [Orders.jsx](file:///d:/masapoto/src/pages/Orders.jsx) (7 pemakaian).

### Langkah 6 — Indikator submit (P1)
Buat `src/components/SubmitButton.jsx` dengan props `loading`, `disabled`. Terapkan pada 10 form yang belum punya indikator saving.

### Langkah 7 — Konsolidasi breakpoint (P1)
Ganti semua `734px`, `735px`, `833px`, `860px` → set baku (`480 / 640 / 768 / 1024`). Mulai dari [responsive.css#L88](file:///d:/masapoto/src/styles/responsive.css#L88) & [components.css#L424](file:///d:/masapoto/src/styles/components.css#L424).

---

## 8. Checklist Verifikasi (setelah implementasi)

**Di perangkat asli (bukan emulator):**
- [ ] Tap tombol tidak ada kilatan & tidak lag
- [ ] Hover tidak nyangkut setelah tap
- [ ] Fokus input **tidak** memicu zoom halaman
- [ ] Konten bawah tidak tertutup home-indicator (uji iPhone ber-notch)
- [ ] Scroll halaman tidak memicu pull-to-refresh
- [ ] Status bar browser sewarna dengan UI

**Verifikasi kode:**
- [ ] `grep -r "safe-area-inset" src` → ada hasil
- [ ] `grep -r "touch-action" src` → ada hasil
- [ ] `grep -c ":hover" src/styles` yang dibungkus `@media (hover: hover)` = total `:hover`
- [ ] `grep -r "window.confirm\|window.alert\|window.prompt" src` → 0 hasil
- [ ] Setiap `<form>` submit punya state loading

---

## 9. Lampiran — Metode & Batasan

- **Metode:** analisis statis (Grep/Read) atas `src/**` + pembacaan 5 skill panduan. Semua angka temuan telah diverifikasi ulang.
- **Batasan:** tidak dijalankan di perangkat asli; verifikasi visual/hardware perlu dilakukan manual (lihat §8). Tidak ada perubahan kode yang dilakukan sesuai mode audit read-only.
- **Langkah berikutnya (opsional):** laporan ini dapat ditindaklanjuti sebagai rencana implementasi per-P0 → P1 → P2, atau dipecah menjadi task terpisah per file.
