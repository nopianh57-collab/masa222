# Struktur Database — Masa Poto

**Platform:** Supabase (Postgres)
**Migrations:** `supabase/migrations/` (24 file, terurut kronologis)
**Prinsip:** Mayoritas tabel bisnis menyimpan payload lengkap di kolom `data jsonb` + kolom-kolom "ringkas" untuk query/index. RLS aktif di semua tabel.

## Daftar Tabel

| Tabel | Akses | Isi |
|---|---|---|
| `products` | publik baca, admin CRUD | Paket/layanan yang dijual |
| `categories` | publik baca | Kategori produk (legacy, sedang di-drop) |
| `projects` | publik baca, admin CRUD | Portfolio proyek/acara |
| `catalog_pages` | admin | Pengaturan halaman `/katalog-paket` (eyebrow, title, description) |
| `catalog_page_items` | admin | Relasi halaman katalog ↔ produk |
| `catalog_packages` | admin CRUD, publik via API | Paket katalog dengan galeri |
| `orders` | anon insert (Menunggu), admin CRUD | Pesanan dari checkout |
| `clients` | anon insert, admin CRUD | Data pelanggan |
| `expenses` | admin only | Pengeluaran operasional |
| `leads` | anon insert via form, admin CRUD | Prospek dari form publik |
| `promos` | admin CRUD | Kode promo diskon |
| `templates` | admin CRUD | Template pesan |
| `profiles` | auth user sendiri | Profil admin |
| `app_settings` | admin | Singleton `id=1`, semua pengaturan |
| `linktree_links` | publik baca, admin CRUD | Tautan halaman linktree |
| `wedding_event_pages` | publik baca (is_published), admin CRUD | Halaman acara digital |

## Detail Kolom Penting

### `products` (dijual di `/paket`)
```
id text PK · name text · category text · price bigint · image text
· data jsonb (payload lengkap: deskripsi, varian, fitur)
· sort_order int · updated_at
```

### `projects` (portfolio `/proyek`)
```
id text PK · name text · category text · year text · image text
· data jsonb · sort_order int · updated_at
```

### `catalog_packages` (`/katalog-paket`)
```
id text PK · category text · name text · tagline text · duration text
· description text · features jsonb[] · sop jsonb[]
· price bigint · image text (sampul = foto pertama)
· images jsonb[] (galeri, maks 10) · sort_order int · timestamps
```

### `orders` (checkout → dashboard)
```
-- Kolom ringkas (untuk list/index)
id text PK · order_date date · status text default 'Menunggu'
· total bigint · subtotal bigint · customer_phone text
· customer_name text · bride_type text · customer_email text
· customer_instagram text · event_name text · event_type text
· event_date text · event_city text · event_address text · home_address text
· promo_code text · discount bigint · settlement_amount bigint
· settlement_date date · data jsonb · created_at
```
`data jsonb` berisi: lines, addOns, proof (data URL bukti DP), settlement.proof, customer detail, dsb.

### `clients`
```
id text PK · name text · phone text · phone_key text (untuk dedup/index)
· email text · instagram text · bride_type text · event_* (nama/tipe/tanggal/kota/alamat)
· home_address text · data jsonb · updated_at
```

### `leads` (`/public-lead-form` → `/dashboard/leads`)
```
id uuid PK · name text (1-120) · whatsapp text (3-30)
· event_category text default 'Wedding' · source text default 'Website'
· event_location text · event_date text · notes text (≤1000)
· status text ∈ {Baru, Dihubungi, Konsultasi, Deal, Batal}
· admin_notes text (≤1000) · attachment_path text (path di bucket privat)
· created_at · updated_at
```
Index: cursor `(created_at desc, id desc)` + varian per status/kategori + GIN trigram untuk pencarian (name, whatsapp, category, source, notes).

### `promos`
```
id text PK · code text · name text · discount bigint (nominal)
· start_date date · end_date date · quota int · active bool
· note text · sort_order int · timestamps
```

### `expenses`
```
id text PK · expense_date date · title text · amount bigint
· category text · data jsonb · updated_at
```

### `templates`
```
id text PK · type text · title text · is_default bool · data jsonb · updated_at
```

### `profiles`
```
id uuid PK → auth.users (cascade) · name text · email text
· data jsonb · updated_at   -- SELECT/UPDATE hanya pemilik
```

### `app_settings`
```
id integer PK check (id = 1)  -- singleton
· data jsonb (hero slides, notifikasi, rekening, dsb) · updated_at
```

### `linktree_links`
```
id uuid PK · title text (1-80) · url text (harus http(s))
· description text (≤160) · is_active bool · sort_order int · timestamps
```

### `wedding_event_pages` (`/acara/:slug`)
```
id uuid PK · slug text UNIQUE (^[a-z0-9]+(-[a-z0-9]+)*$, 1-100)
· bride_name text · groom_name text · cover_image text
· drive_links jsonb[] · is_published bool · timestamps
```

## Storage Buckets

| Bucket | Publik? | Isi | Akses |
|---|---|---|---|
| `assets` | ya | Gambar/video produk, proyek, katalog, promo | publik baca; admin tulis |
| `lead-attachments` | tidak | Lampiran form lead | anon hanya insert prefix `leads/%`; baca admin |
| `order-proofs` | tidak | Bukti transfer (cadangan; saat ini proof di data URL) | admin |
| `wedding-gallery` | ya | Foto galeri acara | publik baca; admin tulis |
| `hero-images` | ya | Slide hero home | publik baca; admin tulis |

## RPC & Fungsi

- **`lead_summary()`** → `jsonb` agregat `{total, new, active, deal}`. `security invoker`, hanya `authenticated` yang boleh execute. Dipakai DashboardHome agar tidak load semua leads.
- **`is_admin()`** → dipakai di policy storage untuk membatasi write bucket privat.

## Ringkasan RLS

| Kelompok | Kebijakan |
|---|---|
| Publik-baca | `products`, `categories`, `projects`, `linktree_links`, `wedding_event_pages` (select untuk anon) |
| Publik-tulis terbatas | `orders` insert hanya status `Menunggu`; `clients` insert bebas; `leads` insert via form |
| Admin-saja | `expenses`, `templates`, `app_settings`, `promos`, `catalog_*`, `leads` (full), `orders`/`clients` (full) — `for all to authenticated` |
| Sendiri | `profiles` select/update by `auth.uid()` |

## Catatan Migrasi Penting

- `20261211130000_orders_booking_fields` — denormalisasi field pengantin/acara ke kolom orders + backfill dari `data`.
- `20261211160000` — tambah subtotal/promo/settlement di orders + field acara di clients.
- `20261211150000` — `catalog_packages.images jsonb[]` (galeri), `image` jadi sampul.
- `20261213070727` — index cursor + trigram leads, RPC `lead_summary()`, lampiran privat.
- `20261211210000_drop_categories` — kategori dihapus dari alur aktif.
- `20261213065120` — optimasi pagination & storage.
