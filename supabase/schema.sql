-- ============================================================================
-- ContentFlow — Supabase schema
-- Run this once in the Supabase SQL editor (Project → SQL Editor → New query).
-- Safe to re-run: uses IF NOT EXISTS / CREATE OR REPLACE where possible.
-- ============================================================================

create extension if not exists "uuid-ossp";

-- ----------------------------------------------------------------------------
-- profiles
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  email text unique not null,
  avatar_url text,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now()
);

create index if not exists profiles_username_idx on public.profiles (lower(username));

alter table public.profiles enable row level security;

drop policy if exists "Profiles are viewable by authenticated users" on public.profiles;
create policy "Profiles are viewable by authenticated users"
  on public.profiles for select
  to authenticated
  using (true);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Lets the login screen resolve "username" -> email without exposing the
-- profiles table to anonymous SELECTs. SECURITY DEFINER bypasses RLS safely
-- because it only ever returns a single email column.
create or replace function public.get_email_by_username(lookup_username text)
returns text
language sql
security definer
set search_path = public
as $$
  select email from public.profiles where lower(username) = lower(lookup_username) limit 1;
$$;

grant execute on function public.get_email_by_username(text) to anon, authenticated;

-- Lets the signup form check username availability before creating an
-- account, without granting anonymous SELECT access to the profiles table.
create or replace function public.is_username_taken(check_username text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists(select 1 from public.profiles where lower(username) = lower(check_username));
$$;

grant execute on function public.is_username_taken(text) to anon, authenticated;

-- Auto-create a profile the moment a new auth user is created. This runs
-- server-side with elevated privileges, so it works even when "Confirm
-- email" is enabled and the client has no session yet right after signUp().
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, username, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- categories (seeded, but editable per-workspace in the future)
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default uuid_generate_v4(),
  name text unique not null,
  color text not null default '#7C3AED',
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

drop policy if exists "Categories are viewable by authenticated users" on public.categories;
create policy "Categories are viewable by authenticated users"
  on public.categories for select
  to authenticated
  using (true);

insert into public.categories (name, color) values
  ('Creatives', '#7C3AED'),
  ('Long Videos', '#22D3EE'),
  ('Reels', '#F472B6'),
  ('Scripts', '#FBBF24'),
  ('Ideas', '#34D399'),
  ('Meetings', '#818CF8'),
  ('Personal', '#F87171')
on conflict (name) do nothing;

-- ----------------------------------------------------------------------------
-- tasks
-- ----------------------------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text,
  category text not null default 'Ideas',
  assigned_to uuid references public.profiles(id) on delete set null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  deadline_date date,
  deadline_time time,
  priority text not null default 'low' check (priority in ('low', 'medium', 'high', 'urgent')),
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'done')),
  labels text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists tasks_status_idx on public.tasks (status);
create index if not exists tasks_assigned_to_idx on public.tasks (assigned_to);
create index if not exists tasks_deadline_idx on public.tasks (deadline_date, deadline_time);

alter table public.tasks enable row level security;

drop policy if exists "Tasks are viewable by authenticated users" on public.tasks;
create policy "Tasks are viewable by authenticated users"
  on public.tasks for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users can create tasks" on public.tasks;
create policy "Authenticated users can create tasks"
  on public.tasks for insert
  to authenticated
  with check (auth.uid() = created_by);

drop policy if exists "Creators and assignees can update tasks" on public.tasks;
create policy "Creators and assignees can update tasks"
  on public.tasks for update
  to authenticated
  using (auth.uid() = created_by or auth.uid() = assigned_to)
  with check (true);

drop policy if exists "Creators can delete their tasks" on public.tasks;
create policy "Creators can delete their tasks"
  on public.tasks for delete
  to authenticated
  using (auth.uid() = created_by);

-- Auto-manage updated_at / completed_at
create or replace function public.handle_task_update()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  if new.status = 'done' and old.status is distinct from 'done' then
    new.completed_at = now();
  elsif new.status <> 'done' then
    new.completed_at = null;
  end if;
  return new;
end;
$$;

drop trigger if exists tasks_before_update on public.tasks;
create trigger tasks_before_update
  before update on public.tasks
  for each row execute function public.handle_task_update();

-- ----------------------------------------------------------------------------
-- comments
-- ----------------------------------------------------------------------------
create table if not exists public.comments (
  id uuid primary key default uuid_generate_v4(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists comments_task_id_idx on public.comments (task_id);

alter table public.comments enable row level security;

drop policy if exists "Comments are viewable by authenticated users" on public.comments;
create policy "Comments are viewable by authenticated users"
  on public.comments for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users can add comments" on public.comments;
create policy "Authenticated users can add comments"
  on public.comments for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Authors can delete their comments" on public.comments;
create policy "Authors can delete their comments"
  on public.comments for delete
  to authenticated
  using (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- activity_logs
-- ----------------------------------------------------------------------------
create table if not exists public.activity_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete cascade,
  action text not null,
  details text,
  created_at timestamptz not null default now()
);

create index if not exists activity_logs_created_at_idx on public.activity_logs (created_at desc);

alter table public.activity_logs enable row level security;

drop policy if exists "Activity is viewable by authenticated users" on public.activity_logs;
create policy "Activity is viewable by authenticated users"
  on public.activity_logs for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users can log activity" on public.activity_logs;
create policy "Authenticated users can log activity"
  on public.activity_logs for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Auto-log task lifecycle events
create or replace function public.log_task_activity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.activity_logs (user_id, task_id, action, details)
    values (new.created_by, new.id, 'created', new.title);
  elsif tg_op = 'UPDATE' then
    if new.status is distinct from old.status then
      insert into public.activity_logs (user_id, task_id, action, details)
      values (coalesce(new.assigned_to, new.created_by), new.id, 'status_changed', new.status);
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists tasks_activity_insert on public.tasks;
create trigger tasks_activity_insert
  after insert on public.tasks
  for each row execute function public.log_task_activity();

drop trigger if exists tasks_activity_update on public.tasks;
create trigger tasks_activity_update
  after update on public.tasks
  for each row execute function public.log_task_activity();

-- ----------------------------------------------------------------------------
-- reports
-- ----------------------------------------------------------------------------
create table if not exists public.reports (
  id uuid primary key default uuid_generate_v4(),
  generated_by uuid not null references public.profiles(id) on delete cascade,
  month text not null,
  stats jsonb not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.reports enable row level security;

drop policy if exists "Reports are viewable by authenticated users" on public.reports;
create policy "Reports are viewable by authenticated users"
  on public.reports for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users can create reports" on public.reports;
create policy "Authenticated users can create reports"
  on public.reports for insert
  to authenticated
  with check (auth.uid() = generated_by);

-- ----------------------------------------------------------------------------
-- Realtime: broadcast row-level changes on these tables (idempotent)
-- ----------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'tasks'
  ) then
    alter publication supabase_realtime add table public.tasks;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'comments'
  ) then
    alter publication supabase_realtime add table public.comments;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'activity_logs'
  ) then
    alter publication supabase_realtime add table public.activity_logs;
  end if;
end $$;
