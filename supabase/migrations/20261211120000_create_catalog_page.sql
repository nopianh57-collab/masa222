-- Halaman katalog read-only yang kontennya diatur dari dashboard.
create table if not exists public.catalog_pages (
  id text primary key,
  eyebrow text not null default '',
  title text not null,
  description text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.catalog_page_items (
  page_id text not null references public.catalog_pages (id) on delete cascade,
  product_id text not null references public.products (id) on delete cascade,
  sort_order integer not null default 0,
  primary key (page_id, product_id)
);

create index if not exists catalog_page_items_order_idx
  on public.catalog_page_items (page_id, sort_order);

alter table public.catalog_pages enable row level security;
alter table public.catalog_page_items enable row level security;

revoke all on table public.catalog_pages from public, anon, authenticated, service_role;
revoke all on table public.catalog_page_items from public, anon, authenticated, service_role;
grant select on public.catalog_pages, public.catalog_page_items to anon, authenticated;
grant all on public.catalog_pages, public.catalog_page_items to authenticated, service_role;

drop policy if exists "public can read catalog pages" on public.catalog_pages;
create policy "public can read catalog pages" on public.catalog_pages
  for select to anon, authenticated using (true);

drop policy if exists "public can read catalog page items" on public.catalog_page_items;
create policy "public can read catalog page items" on public.catalog_page_items
  for select to anon, authenticated using (true);

drop policy if exists "admins manage catalog pages" on public.catalog_pages;
create policy "admins manage catalog pages" on public.catalog_pages
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins manage catalog page items" on public.catalog_page_items;
create policy "admins manage catalog page items" on public.catalog_page_items
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into public.catalog_pages (id, eyebrow, title, description)
values (
  'katalog-paket',
  'Katalog photography & videography',
  'Masa Poto',
  'Setiap momen berjalan dengan caranya sendiri—membawa sesuatu yang tak selalu bisa dijelaskan. Kami tidak tergesa memahaminya, melainkan tinggal lebih lama di dalamnya, hingga ia menemukan bentuknya sendiri untuk disampaikan. Kami bukan sekadar melihat, kami memahami apa yang ingin diingat.'
)
on conflict (id) do nothing;

insert into public.catalog_page_items (page_id, product_id, sort_order)
select 'katalog-paket', id, sort_order from public.products
on conflict (page_id, product_id) do nothing;
