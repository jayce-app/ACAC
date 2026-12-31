-- If you already ran schema.sql, run this upgrade in Supabase SQL Editor.

create table if not exists public.member_jobs (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  location text not null default '',
  start_date date not null,
  end_date date not null,
  status text not null check (status in ('scheduled', 'in_progress', 'done')) default 'scheduled',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint member_jobs_dates check (end_date >= start_date)
);

create index if not exists member_jobs_member_id_start_date_idx
  on public.member_jobs (member_id, start_date);

alter table public.member_jobs enable row level security;

drop policy if exists "Members read own jobs" on public.member_jobs;
create policy "Members read own jobs"
  on public.member_jobs for select
  to authenticated
  using (member_id = auth.uid() and public.is_approved_member());

drop policy if exists "Members insert own jobs" on public.member_jobs;
create policy "Members insert own jobs"
  on public.member_jobs for insert
  to authenticated
  with check (member_id = auth.uid() and public.is_approved_member());

drop policy if exists "Members update own jobs" on public.member_jobs;
create policy "Members update own jobs"
  on public.member_jobs for update
  to authenticated
  using (member_id = auth.uid() and public.is_approved_member())
  with check (member_id = auth.uid() and public.is_approved_member());

drop policy if exists "Members delete own jobs" on public.member_jobs;
create policy "Members delete own jobs"
  on public.member_jobs for delete
  to authenticated
  using (member_id = auth.uid() and public.is_approved_member());
