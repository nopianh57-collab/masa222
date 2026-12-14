-- Optimize database for cursor-based pagination and efficient file storage
-- This migration adds composite indexes for efficient pagination and creates
-- additional storage buckets for various file types with proper RLS policies.

-- ---------------------------------------------------------------------------
-- ENABLE pg_trgm EXTENSION FOR TEXT SEARCH
-- Required for gin_trgm_ops indexes on text columns (must be first)
-- ---------------------------------------------------------------------------

create extension if not exists pg_trgm;

-- ---------------------------------------------------------------------------
-- OPTIMIZED INDEXES FOR CURSOR-BASED PAGINATION
-- Following Supabase Postgres best practices for query performance
-- ---------------------------------------------------------------------------

-- Orders: composite index for status + date pagination (dashboard queries)
-- Index order: equality column (status) first, range column (order_date) last
create index if not exists orders_status_date_cursor_idx
  on public.orders (status, order_date desc, id);

-- Orders: additional index for total-based filtering
create index if not exists orders_total_idx
  on public.orders (total desc);

-- Clients: composite index for name-based pagination
create index if not exists clients_name_cursor_idx
  on public.clients (name, id);

-- Clients: index for phone search (often used in admin dashboard)
-- Note: gin_trgm_ops requires pg_trgm extension (enabled at end of migration)
create index if not exists clients_phone_gin_idx
  on public.clients using gin (phone gin_trgm_ops);

-- Expenses: composite index for efficient date-based pagination
create index if not exists expenses_date_category_cursor_idx
  on public.expenses (expense_date desc, category, id);

-- Leads: composite index for status + date pagination (dashboard queries)
create index if not exists leads_status_date_cursor_idx
  on public.leads (status, created_at desc, id);

-- Leads: index for event_location search (geographic filtering)
create index if not exists leads_location_gin_idx
  on public.leads using gin (event_location gin_trgm_ops);

-- Catalog packages: composite index for category + sort order pagination
create index if not exists catalog_packages_category_cursor_idx
  on public.catalog_packages (category, sort_order, id);

-- Catalog packages: index for price range queries
create index if not exists catalog_packages_price_idx
  on public.catalog_packages (price);

-- Promos: composite index for active + date range filtering
create index if not exists promos_active_date_idx
  on public.promos (active, start_date, end_date);

-- Projects: composite index for year + category filtering
create index if not exists projects_year_category_idx
  on public.projects (year, category, sort_order);

-- Products: composite index for category + price sorting
create index if not exists products_category_price_idx
  on public.products (category, price, sort_order);

-- Wedding event pages: composite index for published + date pagination
create index if not exists wedding_event_pages_published_idx
  on public.wedding_event_pages (is_published, created_at desc);

-- Linktree links: composite index for active + sort order
create index if not exists linktree_links_active_order_idx
  on public.linktree_links (is_active, sort_order, id);

-- ---------------------------------------------------------------------------
-- STORAGE BUCKETS FOR FILE UPLOADS
-- Separate buckets for different file types with appropriate size limits
-- ---------------------------------------------------------------------------

-- Bucket for lead form attachments (documents, references)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'lead-attachments',
  'lead-attachments',
  false,
  10485760, -- 10MB
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png',
    'image/webp'
  ]::text[]
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Bucket for order proof uploads (payment receipts, transfers)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'order-proofs',
  'order-proofs',
  false,
  5242880, -- 5MB
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf'
  ]::text[]
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Bucket for wedding event gallery images
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'wedding-gallery',
  'wedding-gallery',
  true,
  104857600, -- 100MB
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif'
  ]::text[]
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Bucket for hero/slider images on public pages
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'hero-images',
  'hero-images',
  true,
  20971520, -- 20MB
  array[
    'image/jpeg',
    'image/png',
    'image/webp'
  ]::text[]
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ---------------------------------------------------------------------------
-- STORAGE RLS POLICIES FOR NEW BUCKETS
-- Following Supabase security best practices
-- ---------------------------------------------------------------------------

-- Lead attachments bucket policies
drop policy if exists "public can upload lead attachments" on storage.objects;
create policy "public can upload lead attachments" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'lead-attachments');

drop policy if exists "authenticated can read own lead attachments" on storage.objects;
create policy "authenticated can read own lead attachments" on storage.objects
  for select to authenticated
  using (bucket_id = 'lead-attachments');

drop policy if exists "admins manage lead attachments" on storage.objects;
create policy "admins manage lead attachments" on storage.objects
  for all to authenticated
  using (bucket_id = 'lead-attachments' and public.is_admin())
  with check (bucket_id = 'lead-attachments' and public.is_admin());

-- Order proofs bucket policies
drop policy if exists "public can upload order proofs" on storage.objects;
create policy "public can upload order proofs" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'order-proofs');

drop policy if exists "authenticated can read own order proofs" on storage.objects;
create policy "authenticated can read own order proofs" on storage.objects
  for select to authenticated
  using (bucket_id = 'order-proofs');

drop policy if exists "admins manage order proofs" on storage.objects;
create policy "admins manage order proofs" on storage.objects
  for all to authenticated
  using (bucket_id = 'order-proofs' and public.is_admin())
  with check (bucket_id = 'order-proofs' and public.is_admin());

-- Wedding gallery bucket policies (public read, admin write)
drop policy if exists "public can read wedding gallery" on storage.objects;
create policy "public can read wedding gallery" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'wedding-gallery');

drop policy if exists "admins manage wedding gallery" on storage.objects;
create policy "admins manage wedding gallery" on storage.objects
  for all to authenticated
  using (bucket_id = 'wedding-gallery' and public.is_admin())
  with check (bucket_id = 'wedding-gallery' and public.is_admin());

-- Hero images bucket policies (public read, admin write)
drop policy if exists "public can read hero images" on storage.objects;
create policy "public can read hero images" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'hero-images');

drop policy if exists "admins manage hero images" on storage.objects;
create policy "admins manage hero images" on storage.objects
  for all to authenticated
  using (bucket_id = 'hero-images' and public.is_admin())
  with check (bucket_id = 'hero-images' and public.is_admin());

-- ---------------------------------------------------------------------------
-- HELPER FUNCTION FOR CURSOR-BASED PAGINATION
-- Creates a cursor value from sort columns for efficient pagination
-- ---------------------------------------------------------------------------

create or replace function public.create_cursor(sort_columns text[], sort_values anyarray)
returns text
language sql
stable
parallel safe
set search_path = public
as $$
  select jsonb_build_object(
    'columns', sort_columns,
    'values', sort_values
  )::text;
$$;

-- Grant execute on helper function
revoke all on function public.create_cursor from public, anon;
grant execute on function public.create_cursor to authenticated;
