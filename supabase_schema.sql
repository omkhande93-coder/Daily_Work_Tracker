-- DailyTrack Supabase Schema
-- Run this SQL in your Supabase Dashboard -> SQL Editor

-- 1. Create tasks table
create table if not exists public.tasks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  notes text default '',
  priority text check (priority in ('high', 'medium', 'low')) default 'medium',
  category text default 'Personal',
  due_date date not null default current_date,
  completed boolean default false,
  completed_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. Create categories table
create table if not exists public.categories (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  color text not null default 'emerald',
  created_at timestamptz default now(),
  unique(user_id, name)
);

-- 3. Helpful index for fast per-user date queries
create index if not exists tasks_user_due_date_idx on public.tasks (user_id, due_date);

-- 4. Enable Row Level Security (RLS) so only YOU can access your tasks
alter table public.tasks enable row level security;
alter table public.categories enable row level security;

-- 5. RLS Policies for tasks
create policy "Users can view their own tasks"
  on public.tasks for select
  using (auth.uid() = user_id);

create policy "Users can insert their own tasks"
  on public.tasks for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own tasks"
  on public.tasks for update
  using (auth.uid() = user_id);

create policy "Users can delete their own tasks"
  on public.tasks for delete
  using (auth.uid() = user_id);

-- 6. RLS Policies for categories
create policy "Users can view their own categories"
  on public.categories for select
  using (auth.uid() = user_id);

create policy "Users can insert their own categories"
  on public.categories for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own categories"
  on public.categories for update
  using (auth.uid() = user_id);

create policy "Users can delete their own categories"
  on public.categories for delete
  using (auth.uid() = user_id);

-- 7. Grant table permissions to authenticated users (required in newer Supabase projects)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.tasks to authenticated;
grant select, insert, update, delete on public.categories to authenticated;

-- 8. Enable Realtime sync on tasks table
alter publication supabase_realtime add table public.tasks;
alter publication supabase_realtime add table public.categories;
