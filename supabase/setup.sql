-- Run this once in Supabase → SQL → New query → Run
-- Project: Shima Onsen Trip

-- 1) Shared trip document (one row for the whole board)
create table if not exists public.trip_state (
  id text primary key default 'main',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.trip_state enable row level security;

-- Soft shared board: anyone with the app link can read/write.
-- (App already has a client password gate.)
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

-- Seed happens from the app on first load.

-- 2) Public image bucket for uploaded photos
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
