-- Promo (potongan nominal) dan pelunasan pada pesanan, sekaligus kolom data
-- pengantin & acara pada klien supaya struktur database sejalan dengan form
-- pesanan terbaru.
alter table public.orders
  add column if not exists subtotal bigint not null default 0,
  add column if not exists promo_code text not null default '',
  add column if not exists discount bigint not null default 0,
  add column if not exists settlement_amount bigint not null default 0,
  add column if not exists settlement_date date;

-- Isi awal: subtotal mengikuti total yang sudah ada.
update public.orders set subtotal = total where subtotal = 0 and total > 0;

alter table public.clients
  add column if not exists instagram text not null default '',
  add column if not exists bride_type text not null default '',
  add column if not exists event_name text not null default '',
  add column if not exists event_type text not null default '',
  add column if not exists event_date text not null default '',
  add column if not exists event_city text not null default '',
  add column if not exists event_address text not null default '',
  add column if not exists home_address text not null default '';
