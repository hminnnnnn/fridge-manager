-- supabase/migrations/001_initial_schema.sql

-- profiles table
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  display_name text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- expiry_defaults table
create table public.expiry_defaults (
  id serial primary key,
  category text not null,
  storage_type text not null,
  default_days integer not null,
  description text,
  unique (category, storage_type)
);

alter table public.expiry_defaults enable row level security;

create policy "Authenticated users can read expiry_defaults"
  on public.expiry_defaults for select
  to authenticated
  using (true);

-- Seed expiry defaults
insert into public.expiry_defaults (category, storage_type, default_days, description) values
  ('육류', '냉장', 7, '신선 육류 냉장 보관'),
  ('육류', '냉동', 90, '육류 냉동 보관'),
  ('해산물', '냉장', 3, '신선 해산물 냉장 보관'),
  ('해산물', '냉동', 60, '해산물 냉동 보관'),
  ('채소', '냉장', 5, '신선 채소 냉장 보관'),
  ('과일', '냉장', 7, '신선 과일 냉장 보관'),
  ('유제품', '냉장', 14, '유제품 냉장 보관'),
  ('냉동', '냉동', 180, '냉동식품'),
  ('양념', '실온', 365, '양념류 실온 보관'),
  ('음료', '냉장', 30, '음료 냉장 보관');

-- scans table
create table public.scans (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  image_url text not null,
  source text not null check (source in ('coupang', 'kurly', 'wisely', 'manual', 'other')),
  raw_result jsonb,
  processed_items_count integer default 0,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.scans enable row level security;

create policy "Users can CRUD own scans"
  on public.scans for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- fridge_items table
create table public.fridge_items (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  category text not null check (category in ('육류', '해산물', '채소', '과일', '유제품', '냉동', '양념', '음료', '기타')),
  quantity integer not null default 1,
  unit text not null default '개' check (unit in ('개', 'g', 'ml', '팩', '봉', '병', '캔', '박스')),
  purchase_date date not null default current_date,
  expiry_date date not null,
  storage_type text not null default '냉장' check (storage_type in ('냉장', '냉동', '실온')),
  memo text,
  consumed_at timestamptz,
  scan_id uuid references public.scans(id) on delete set null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.fridge_items enable row level security;

create policy "Users can CRUD own fridge_items"
  on public.fridge_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Index for common queries
create index idx_fridge_items_user_expiry on public.fridge_items (user_id, expiry_date)
  where consumed_at is null;

-- Storage bucket for scan images
insert into storage.buckets (id, name, public) values ('scans', 'scans', false);

create policy "Users can upload scan images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'scans' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can view own scan images"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'scans' and (storage.foldername(name))[1] = auth.uid()::text);
