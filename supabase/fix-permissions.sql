-- Run this in Supabase → SQL → New query → Run
-- Fixes: permission denied for table trip_state + missing image bucket

-- Ensure table exists
create table if not exists public.trip_state (
  id text primary key default 'main',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Grants (required in addition to RLS)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.trip_state to anon, authenticated;

alter table public.trip_state enable row level security;

drop policy if exists "trip_state_select" on public.trip_state;
create policy "trip_state_select"
  on public.trip_state for select
  to anon, authenticated
  using (true);

drop policy if exists "trip_state_insert" on public.trip_state;
create policy "trip_state_insert"
  on public.trip_state for insert
  to anon, authenticated
  with check (true);

drop policy if exists "trip_state_update" on public.trip_state;
create policy "trip_state_update"
  on public.trip_state for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "trip_state_delete" on public.trip_state;
create policy "trip_state_delete"
  on public.trip_state for delete
  to anon, authenticated
  using (true);

-- Image uploads bucket
insert into storage.buckets (id, name, public)
values ('trip-images', 'trip-images', true)
on conflict (id) do update set public = true;

drop policy if exists "trip_images_read" on storage.objects;
create policy "trip_images_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'trip-images');

drop policy if exists "trip_images_insert" on storage.objects;
create policy "trip_images_insert"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'trip-images');

drop policy if exists "trip_images_update" on storage.objects;
create policy "trip_images_update"
  on storage.objects for update
  to anon, authenticated
  using (bucket_id = 'trip-images')
  with check (bucket_id = 'trip-images');

drop policy if exists "trip_images_delete" on storage.objects;
create policy "trip_images_delete"
  on storage.objects for delete
  to anon, authenticated
  using (bucket_id = 'trip-images');
