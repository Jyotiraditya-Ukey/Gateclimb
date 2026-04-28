-- ============================================
-- GATE CS TRACKER - Supabase SQL Schema
-- Run this in your Supabase SQL Editor
-- ============================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================
-- 1. PROFILES TABLE
-- ============================================
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  email text,
  avatar_seed integer default floor(random() * 1000),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS for profiles
alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles for select
  using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);


-- ============================================
-- 2. SESSIONS TABLE
-- ============================================
create table if not exists public.sessions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  subject text not null,
  duration integer not null, -- in seconds
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS for sessions
alter table public.sessions enable row level security;

create policy "Users can view their own sessions"
  on public.sessions for select
  using (auth.uid() = user_id);

create policy "Users can insert their own sessions"
  on public.sessions for insert
  with check (auth.uid() = user_id);

-- Leaderboard: allow reading all sessions for leaderboard calculation
create policy "Sessions are viewable by all for leaderboard"
  on public.sessions for select
  using (true);

-- Index for performance
create index if not exists sessions_user_id_idx on public.sessions(user_id);
create index if not exists sessions_created_at_idx on public.sessions(created_at desc);


-- ============================================
-- 3. SUBJECTS PROGRESS TABLE
-- ============================================
create table if not exists public.subjects_progress (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  subject_name text not null,
  hours numeric(10, 2) default 0,
  pyqs integer default 0,
  confidence integer default 0 check (confidence >= 0 and confidence <= 100),
  status text default 'not_started' check (status in ('not_started', 'in_progress', 'done')),
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, subject_name)
);

-- RLS for subjects_progress
alter table public.subjects_progress enable row level security;

create policy "Users can view all subject progress for leaderboard"
  on public.subjects_progress for select
  using (true);

create policy "Users can insert their own subject progress"
  on public.subjects_progress for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own subject progress"
  on public.subjects_progress for update
  using (auth.uid() = user_id);

-- Index
create index if not exists subjects_progress_user_id_idx on public.subjects_progress(user_id);


-- ============================================
-- 4. ACHIEVEMENTS TABLE
-- ============================================
create table if not exists public.achievements (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users on delete cascade not null,
  achievement_id text not null,
  earned_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, achievement_id)
);

-- RLS for achievements
alter table public.achievements enable row level security;

create policy "Users can view their own achievements"
  on public.achievements for select
  using (auth.uid() = user_id);

create policy "Users can insert their own achievements"
  on public.achievements for insert
  with check (auth.uid() = user_id);

-- Index
create index if not exists achievements_user_id_idx on public.achievements(user_id);


-- ============================================
-- TRIGGER: Auto-update updated_at
-- ============================================
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

create trigger handle_profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();

create trigger handle_subjects_progress_updated_at
  before update on public.subjects_progress
  for each row execute procedure public.handle_updated_at();


-- ============================================
-- TRIGGER: Auto-create profile on signup
-- ============================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, username)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

-- Drop and recreate to ensure it's fresh
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
