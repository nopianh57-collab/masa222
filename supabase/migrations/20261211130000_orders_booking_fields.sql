-- Selaraskan kolom tabel public.orders dengan struktur Data Pengantin & Acara.
alter table public.orders
  add column if not exists customer_name text not null default '',
  add column if not exists bride_type text not null default '',
  add column if not exists customer_email text not null default '',
  add column if not exists customer_instagram text not null default '',
  add column if not exists event_name text not null default '',
  add column if not exists event_type text not null default '',
  add column if not exists event_date text not null default '',
  add column if not exists event_city text not null default '',
  add column if not exists event_address text not null default '',
  add column if not exists home_address text not null default '';

update public.orders
set
  customer_name = coalesce(data->'customer'->>'name', ''),
  bride_type = coalesce(data->'customer'->>'jenisPengantin', ''),
  customer_email = coalesce(data->'customer'->>'email', ''),
  customer_instagram = coalesce(data->'customer'->>'instagram', ''),
  event_name = coalesce(data->'customer'->>'namaAcara', ''),
  event_type = coalesce(data->'customer'->>'jenisAcara', ''),
  event_date = coalesce(data->'customer'->>'tanggalAcara', ''),
  event_city = coalesce(data->'customer'->>'city', ''),
  event_address = coalesce(data->'customer'->>'address', ''),
  home_address = coalesce(data->'customer'->>'alamatRumah', '')
where data ? 'customer';
