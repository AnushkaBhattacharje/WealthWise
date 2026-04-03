-- Run this entire file in Supabase → SQL Editor → New Query

-- 1. User profiles table (stores the full WealthWise profile as JSON)
create table if not exists user_profiles (
  id uuid references auth.users on delete cascade primary key,
  profile jsonb not null,
  updated_at timestamptz default now()
);

-- 2. Session history table (last 10 snapshots per user)
create table if not exists user_sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  snapshot jsonb not null,
  label text not null,
  created_at timestamptz default now()
);

-- 3. Index for fast user session lookups
create index if not exists user_sessions_user_id_idx on user_sessions(user_id, created_at desc);

-- 4. Row Level Security — users can only access their own data
alter table user_profiles enable row level security;
alter table user_sessions enable row level security;

create policy "Own profile only" on user_profiles
  for all using (auth.uid() = id);

create policy "Own sessions only" on user_sessions
  for all using (auth.uid() = user_id);

-- 5. Auto-update the updated_at timestamp
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_updated_at
  before update on user_profiles
  for each row execute function update_updated_at();
