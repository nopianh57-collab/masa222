create table if not exists public.leads (
	id uuid primary key default gen_random_uuid(),
	name text not null check (char_length(btrim(name)) between 1 and 120),
	whatsapp text not null check (char_length(btrim(whatsapp)) between 3 and 30),
	event_category text not null default 'Wedding' check (char_length(btrim(event_category)) between 1 and 80),
	source text not null default 'Website' check (char_length(btrim(source)) between 1 and 80),
	event_location text not null default '' check (char_length(event_location) <= 200),
	event_date text not null default '' check (char_length(event_date) <= 40),
	notes text not null default '' check (char_length(notes) <= 1000),
	status text not null default 'Baru' check (status in ('Baru', 'Dihubungi', 'Konsultasi', 'Deal', 'Batal')),
	admin_notes text not null default '' check (char_length(admin_notes) <= 1000),
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now()
);

create index if not exists leads_created_at_idx
	on public.leads (created_at desc);

create index if not exists leads_status_idx
	on public.leads (status);

alter table public.leads enable row level security;

revoke all on table public.leads from public, anon, authenticated, service_role;
grant insert on table public.leads to anon;
grant select, insert, update, delete on table public.leads to authenticated;
grant select, insert, update, delete on table public.leads to service_role;

drop policy if exists "public can submit leads" on public.leads;
create policy "public can submit leads" on public.leads
	for insert to anon, authenticated
	with check (status = 'Baru');

drop policy if exists "admins manage leads" on public.leads;
create policy "admins manage leads" on public.leads
	for all to authenticated
	using ((select public.is_admin()))
	with check ((select public.is_admin()));
