-- TX Ropers Construction — public project photos
-- Run in a NEW Supabase project (do not reuse ACAC).
-- SQL Editor → New query → paste → Run.

create extension if not exists "pgcrypto";

create table if not exists public.project_photos (
  id uuid primary key default gen_random_uuid(),
  src text not null,
  thumb_src text not null,
  title text not null default '',
  storage_path text not null,
  thumb_path text not null,
  created_at timestamptz not null default now()
);

alter table public.project_photos enable row level security;

drop policy if exists "Public can read project photos" on public.project_photos;
create policy "Public can read project photos"
  on public.project_photos
  for select
  using (true);

drop policy if exists "Authenticated users can add project photos" on public.project_photos;
create policy "Authenticated users can add project photos"
  on public.project_photos
  for insert
  to authenticated
  with check (true);

drop policy if exists "Authenticated users can delete project photos" on public.project_photos;
create policy "Authenticated users can delete project photos"
  on public.project_photos
  for delete
  to authenticated
  using (true);

insert into storage.buckets (id, name, public)
values ('project-photos', 'project-photos', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can read project photo files" on storage.objects;
create policy "Public can read project photo files"
  on storage.objects
  for select
  using (bucket_id = 'project-photos');

drop policy if exists "Authenticated users can upload project photo files" on storage.objects;
create policy "Authenticated users can upload project photo files"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'project-photos');

drop policy if exists "Authenticated users can update project photo files" on storage.objects;
create policy "Authenticated users can update project photo files"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'project-photos')
  with check (bucket_id = 'project-photos');

drop policy if exists "Authenticated users can delete project photo files" on storage.objects;
create policy "Authenticated users can delete project photo files"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'project-photos');
