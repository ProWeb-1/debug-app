-- ─────────────────────────────────────────────────────────────────────────────
-- Debug Tracker — Supabase schema
-- Run this in the Supabase SQL editor (Dashboard → SQL Editor → New query)
-- ─────────────────────────────────────────────────────────────────────────────

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ── Profiles (mirrors auth.users) ────────────────────────────────────────────
create table public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  email      text not null,
  name       text,
  created_at timestamptz default now()
);

-- Auto-create profile on user sign-up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Projects ──────────────────────────────────────────────────────────────────
create table public.projects (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  description text,
  created_by  uuid references public.profiles(id) on delete set null,
  created_at  timestamptz default now()
);

-- ── Project members ───────────────────────────────────────────────────────────
create type public.member_role as enum ('analyst', 'dev', 'client');

create table public.project_members (
  id          uuid primary key default uuid_generate_v4(),
  project_id  uuid not null references public.projects(id) on delete cascade,
  profile_id  uuid not null references public.profiles(id) on delete cascade,
  role        public.member_role not null default 'dev',
  created_at  timestamptz default now(),
  unique(project_id, profile_id)
);

-- ── Rounds ────────────────────────────────────────────────────────────────────
create table public.rounds (
  id           uuid primary key default uuid_generate_v4(),
  project_id   uuid not null references public.projects(id) on delete cascade,
  number       integer not null,
  label        text,
  created_at   timestamptz default now(),
  completed_at timestamptz,
  unique(project_id, number)
);

-- ── Issues ────────────────────────────────────────────────────────────────────
create type public.issue_status as enum (
  'OPEN', 'IN_PROGRESS', 'FIXED', 'VERIFIED', 'WONT_FIX', 'WORKAROUND', 'NEEDS_CLARIFICATION'
);

create type public.issue_severity as enum ('P1', 'P2', 'P3');

create table public.issues (
  id            uuid primary key default uuid_generate_v4(),
  round_id      uuid not null references public.rounds(id) on delete cascade,
  issue_number  integer not null,
  event_name    text not null,
  param         text not null,
  severity      public.issue_severity not null default 'P2',
  status        public.issue_status not null default 'OPEN',
  description   text not null,
  expected      text,
  actual        text,
  reproduce     text,
  created_by    uuid references public.profiles(id) on delete set null,
  created_at    timestamptz default now()
);

-- ── Messages ─────────────────────────────────────────────────────────────────
create table public.messages (
  id          uuid primary key default uuid_generate_v4(),
  issue_id    uuid not null references public.issues(id) on delete cascade,
  author_id   uuid not null references public.profiles(id) on delete cascade,
  message     text,
  status_from public.issue_status,
  status_to   public.issue_status,
  created_at  timestamptz default now()
);

-- ── Screenshots ───────────────────────────────────────────────────────────────
create table public.screenshots (
  id          uuid primary key default uuid_generate_v4(),
  message_id  uuid not null references public.messages(id) on delete cascade,
  file_path   text not null,
  file_name   text not null,
  created_at  timestamptz default now()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- Row Level Security
-- ─────────────────────────────────────────────────────────────────────────────

alter table public.profiles       enable row level security;
alter table public.projects       enable row level security;
alter table public.project_members enable row level security;
alter table public.rounds         enable row level security;
alter table public.issues         enable row level security;
alter table public.messages       enable row level security;
alter table public.screenshots    enable row level security;

-- Helper: is the current user a member of a project?
create or replace function public.is_project_member(p_project_id uuid)
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.project_members
    where project_id = p_project_id
    and profile_id = auth.uid()
  );
$$;

-- Helper: get current user's role in a project
create or replace function public.project_role(p_project_id uuid)
returns text language sql security definer as $$
  select role::text from public.project_members
  where project_id = p_project_id and profile_id = auth.uid()
  limit 1;
$$;

-- Profiles: everyone can read their own; anyone can read members of shared projects
create policy "profiles_read" on public.profiles for select
  using (
    id = auth.uid()
    or exists (
      select 1 from public.project_members pm1
      join public.project_members pm2 using (project_id)
      where pm1.profile_id = auth.uid() and pm2.profile_id = profiles.id
    )
  );

create policy "profiles_update_own" on public.profiles for update
  using (id = auth.uid());

-- Projects: members can see their projects
create policy "projects_read" on public.projects for select
  using (is_project_member(id));

create policy "projects_insert" on public.projects for insert
  with check (created_by = auth.uid());

-- Project members: visible to all project members; managed by analysts
create policy "members_read" on public.project_members for select
  using (is_project_member(project_id));

create policy "members_insert" on public.project_members for insert
  with check (
    project_role(project_id) = 'analyst'
    or (
      -- Allow first member (creator) to add themselves
      not exists (select 1 from public.project_members where project_id = project_members.project_id)
    )
  );

-- Rounds: all project members can read; analysts can insert
create policy "rounds_read" on public.rounds for select
  using (is_project_member(project_id));

create policy "rounds_insert" on public.rounds for insert
  with check (project_role(project_id) = 'analyst');

-- Issues: all members can read; analysts can insert; no one can delete
create policy "issues_read" on public.issues for select
  using (
    exists (
      select 1 from public.rounds r
      where r.id = round_id and is_project_member(r.project_id)
    )
  );

create policy "issues_insert" on public.issues for insert
  with check (
    exists (
      select 1 from public.rounds r
      where r.id = round_id and project_role(r.project_id) = 'analyst'
    )
  );

create policy "issues_update_status" on public.issues for update
  using (
    exists (
      select 1 from public.rounds r
      where r.id = round_id and is_project_member(r.project_id)
    )
  );

-- Messages: all members can read; analysts and devs can insert
create policy "messages_read" on public.messages for select
  using (
    exists (
      select 1 from public.issues i
      join public.rounds r on r.id = i.round_id
      where i.id = issue_id and is_project_member(r.project_id)
    )
  );

create policy "messages_insert" on public.messages for insert
  with check (
    author_id = auth.uid()
    and exists (
      select 1 from public.issues i
      join public.rounds r on r.id = i.round_id
      where i.id = issue_id and project_role(r.project_id) in ('analyst', 'dev')
    )
  );

-- Screenshots: follow message visibility
create policy "screenshots_read" on public.screenshots for select
  using (
    exists (
      select 1 from public.messages m
      join public.issues i on i.id = m.issue_id
      join public.rounds r on r.id = i.round_id
      where m.id = message_id and is_project_member(r.project_id)
    )
  );

create policy "screenshots_insert" on public.screenshots for insert
  with check (
    exists (
      select 1 from public.messages m
      join public.issues i on i.id = m.issue_id
      join public.rounds r on r.id = i.round_id
      where m.id = message_id and project_role(r.project_id) in ('analyst', 'dev')
    )
  );

-- ─────────────────────────────────────────────────────────────────────────────
-- Storage bucket
-- ─────────────────────────────────────────────────────────────────────────────

-- Create the screenshots bucket (run separately if needed)
insert into storage.buckets (id, name, public)
values ('screenshots', 'screenshots', false)
on conflict (id) do nothing;

-- Storage policies (screenshots bucket is private — signed URLs only)
create policy "screenshots_upload" on storage.objects for insert
  with check (
    bucket_id = 'screenshots'
    and auth.uid() is not null
  );

create policy "screenshots_read_signed" on storage.objects for select
  using (
    bucket_id = 'screenshots'
    and auth.uid() is not null
  );
