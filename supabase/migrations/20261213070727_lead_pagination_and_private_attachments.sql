-- Keep public lead attachments private and store their object path on the lead.
alter table public.leads
	add column if not exists attachment_path text;

drop index if exists public.leads_created_at_idx;
drop index if exists public.leads_status_idx;
drop index if exists public.leads_status_date_cursor_idx;

create index if not exists leads_page_cursor_idx
	on public.leads (created_at desc, id desc);

create index if not exists leads_status_page_cursor_idx
	on public.leads (status, created_at desc, id desc);

create index if not exists leads_category_page_cursor_idx
	on public.leads (event_category, created_at desc, id desc);

create index if not exists leads_name_search_idx
	on public.leads using gin (name gin_trgm_ops);

create index if not exists leads_whatsapp_search_idx
	on public.leads using gin (whatsapp gin_trgm_ops);

create index if not exists leads_category_search_idx
	on public.leads using gin (event_category gin_trgm_ops);

create index if not exists leads_source_search_idx
	on public.leads using gin (source gin_trgm_ops);

create index if not exists leads_notes_search_idx
	on public.leads using gin (notes gin_trgm_ops);

-- A small aggregate replaces loading every lead just to render dashboard stats.
create or replace function public.lead_summary()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
	select jsonb_build_object(
		'total', count(*),
		'new', count(*) filter (where status = 'Baru'),
		'active', count(*) filter (where status in ('Dihubungi', 'Konsultasi')),
		'deal', count(*) filter (where status = 'Deal')
	)
	from public.leads;
$$;

revoke all on function public.lead_summary() from public, anon, authenticated;
grant execute on function public.lead_summary() to authenticated;

-- Only administrators may read attachments; public visitors can upload only
-- into the lead prefix, and the bucket's MIME/size limits remain authoritative.
drop policy if exists "public can upload lead attachments" on storage.objects;
create policy "public can upload lead attachments" on storage.objects
	for insert to anon
	with check (bucket_id = 'lead-attachments' and name like 'leads/%');

drop policy if exists "authenticated can read own lead attachments" on storage.objects;
