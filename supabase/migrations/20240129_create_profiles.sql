
-- 1. Create PROFILES table (Linked to Auth)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text,
  full_name text,
  role text default 'customer',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Enable RLS
alter table public.profiles enable row level security;

-- 3. Create Policies (Allow users to read their own data, Admins to read all)
create policy "Public profiles are viewable by everyone." on public.profiles
  for select using (true);

create policy "Users can insert their own profile." on public.profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile." on public.profiles
  for update using (auth.uid() = id);

-- 4. Function to handle new user signup automatically
create or replace function public.handle_new_user() 
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', 'customer');
  return new;
end;
$$ language plpgsql security definer;

-- 5. Trigger for new signups
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 6. INSERT YOUR ADMIN USER MANUALLY
INSERT INTO public.profiles (id, role, full_name, email)
VALUES (
  '6419e622-3746-42b7-831d-6cfc34e1c3c0', 
  'admin', 
  'Admin Titanz', 
  'admin_titanzan@gmail.com'
)
ON CONFLICT (id) DO UPDATE
SET role = 'admin';
