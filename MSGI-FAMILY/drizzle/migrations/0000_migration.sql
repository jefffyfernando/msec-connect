create type public.app_role as enum ('admin', 'moderator', 'user');
create type public.member_category as enum ('student', 'alumni', 'faculty');
create type public.member_status as enum ('pending', 'verified', 'rejected', 'info_requested');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  username text unique,
  email text,
  mobile text unique,
  avatar_url text,
  college text check (college in ('MSEC','MCW')),
  department text,
  admission_year int,
  graduation_year int,
  roll_number text,
  category public.member_category not null default 'student',
  status public.member_status not null default 'pending',
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "own roles readable" on public.user_roles for select to authenticated using (user_id = auth.uid());

create policy "read own or admin" on public.profiles for select to authenticated
  using (id = auth.uid() or public.has_role(auth.uid(), 'admin'));
create policy "update own" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy "admin update" on public.profiles for update to authenticated
  using (public.has_role(auth.uid(), 'admin'));

-- members cannot change their own status/admin note
create or replace function public.protect_profile_status()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then
    new.status := old.status;
    new.admin_note := old.admin_note;
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger profiles_protect before update on public.profiles
for each row execute function public.protect_profile_status();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profiles (id, full_name, username, email, mobile, college, department,
    admission_year, graduation_year, roll_number, category)
  values (
    new.id,
    coalesce(m->>'full_name',''),
    nullif(lower(m->>'username'),''),
    new.email,
    nullif(m->>'mobile',''),
    case when m->>'college' in ('MSEC','MCW') then m->>'college' end,
    m->>'department',
    nullif(m->>'admission_year','')::int,
    nullif(m->>'graduation_year','')::int,
    m->>'roll_number',
    coalesce(nullif(m->>'category','')::public.member_category, 'student')
  );
  insert into public.user_roles (user_id, role) values (new.id, 'user');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- public availability check for username/mobile without exposing data
create or replace function public.is_identifier_taken(_username text, _mobile text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'username', exists(select 1 from public.profiles where username = lower(_username)),
    'mobile', exists(select 1 from public.profiles where mobile = _mobile)
  )
$$;
grant execute on function public.is_identifier_taken(text, text) to anon, authenticated;