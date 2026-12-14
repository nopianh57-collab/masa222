-- Paket katalog: sumber data setiap kartu di halaman publik /katalog-paket.
-- Dikelola penuh (tambah/ubah/hapus) dari dashboard /dashboard/katalog-paket.
-- Kolom dibuat eksplisit agar formulir CRUD mengikuti struktur kartu katalog.
create table if not exists public.catalog_packages (
  id text primary key,
  category text not null default '',
  name text not null,
  tagline text not null default '',
  duration text not null default '',
  description text not null default '',
  features jsonb not null default '[]'::jsonb,
  sop jsonb not null default '[]'::jsonb,
  price bigint not null default 0,
  image text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists catalog_packages_order_idx
  on public.catalog_packages (sort_order, id);

alter table public.catalog_packages enable row level security;

revoke all on table public.catalog_packages from public, anon, authenticated, service_role;
grant select on public.catalog_packages to anon, authenticated;
grant all on public.catalog_packages to authenticated, service_role;

drop policy if exists "public can read catalog packages" on public.catalog_packages;
create policy "public can read catalog packages" on public.catalog_packages
  for select to anon, authenticated using (true);

drop policy if exists "admins manage catalog packages" on public.catalog_packages;
create policy "admins manage catalog packages" on public.catalog_packages
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Isi awal dari paket yang sudah ada agar halaman publik tidak kosong.
-- SOP diisi mengikuti SOP kerja bersama yang berlaku saat ini.
insert into public.catalog_packages (id, category, name, tagline, duration, description, features, sop, price, image, sort_order)
select
  p.id,
  coalesce(p.category, ''),
  coalesce(p.data->>'name', p.name),
  coalesce(p.data->>'tagline', ''),
  coalesce(p.data->>'duration', ''),
  coalesce(p.data->>'description', ''),
  coalesce(p.data->'features', '[]'::jsonb),
  '["DP 50% diterima, lalu tanggal sesi dikunci.","Concept & meeting setelah DP dikonfirmasi.","Pelunasan 3 hari sebelum pengambilan gambar.","Editing foto & video maksimal 2 minggu.","Revisi video 1 kali untuk kesalahan minor.","Produksi album maksimal 1 bulan."]'::jsonb,
  coalesce(p.price, 0),
  p.image,
  p.sort_order
from public.products p
on conflict (id) do nothing;
