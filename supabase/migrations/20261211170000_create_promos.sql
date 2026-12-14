-- Kode promo: sumber tunggal potongan harga yang dipakai Pesanan, Klien,
-- Keuangan, dan halaman publik /paket. Dikelola dari /dashboard/promo.
-- Kuota pemakaian tidak disimpan sebagai angka berjalan: jumlah pakai selalu
-- dihitung ulang dari pesanan supaya angka promo tidak pernah melenceng.
create table if not exists public.promos (
  id text primary key,
  code text not null default '',
  name text not null default '',
  discount bigint not null default 0,
  start_date date,
  end_date date,
  quota integer not null default 0,
  active boolean not null default true,
  note text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists promos_code_idx
  on public.promos (upper(code));

create index if not exists promos_order_idx
  on public.promos (sort_order, id);

alter table public.promos enable row level security;

revoke all on table public.promos from public, anon, authenticated, service_role;
grant select on public.promos to anon, authenticated;
grant all on table public.promos to authenticated, service_role;

-- Halaman publik /paket perlu membaca promo aktif untuk ditampilkan ke pelanggan.
drop policy if exists "public can read promos" on public.promos;
create policy "public can read promos" on public.promos
  for select to anon, authenticated using (true);

drop policy if exists "admins manage promos" on public.promos;
create policy "admins manage promos" on public.promos
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
