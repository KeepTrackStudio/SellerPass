-- SellerPass — MVP v1 은 DB 없이 동작합니다.
-- 로그인·프로젝트 저장·무료 사용량 제한을 붙일 때 이 스키마를 Supabase SQL Editor 에서 실행하세요.
-- (auth.users 는 Supabase Auth 가 만드는 테이블입니다.)

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text,
  plan text not null default 'free' check (plan in ('free', 'pro', 'business')),
  monthly_quota int not null default 3,
  used_this_month int not null default 0,
  quota_reset_at date not null default date_trunc('month', now())::date,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  market_preset text not null check (market_preset in ('smartstore', 'coupang', 'generic')),
  source_file_name text,
  column_mapping jsonb not null default '{}'::jsonb,
  price_settings jsonb not null default '{}'::jsonb,
  last_row_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.conversions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects (id) on delete set null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  market_preset text not null,
  row_count int not null default 0,
  warning_count int not null default 0,
  ai_mode text not null default 'rule' check (ai_mode in ('rule', 'gemini')),
  ai_model text,
  created_at timestamptz not null default now()
);

-- AI 최적화 결과 캐시 (같은 상품명을 다시 번역하지 않도록)
create table if not exists public.optimized_names (
  id uuid primary key default gen_random_uuid(),
  raw_name text not null,
  options text,
  output_name text not null,
  mode text not null check (mode in ('rule', 'gemini')),
  model text,
  name_length_limit int not null default 100,
  created_at timestamptz not null default now(),
  unique (raw_name, options, name_length_limit, mode)
);

create index if not exists conversions_user_idx on public.conversions (user_id, created_at desc);
create index if not exists projects_user_idx on public.projects (user_id, updated_at desc);

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.conversions enable row level security;
alter table public.optimized_names enable row level security;

create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "own projects" on public.projects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own conversions" on public.conversions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- optimized_names 는 서버(서비스 롤)만 쓰고, 로그인 사용자는 자기 것만 읽도록 두지 않는다.
create policy "read optimized names" on public.optimized_names
  for select to authenticated using (true);

-- 회원 가입 시 프로필 자동 생성
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 월 사용량 리셋 + 차감 (변환 1회 = 1건)
create or replace function public.consume_quota(p_user uuid)
returns boolean
language plpgsql
security definer set search_path = public
as $$
declare
  v_quota int;
  v_used int;
begin
  update public.profiles
     set used_this_month = case
           when quota_reset_at < date_trunc('month', now())::date then 0
           else used_this_month
         end,
         quota_reset_at = date_trunc('month', now())::date
   where id = p_user;

  select monthly_quota, used_this_month into v_quota, v_used
    from public.profiles where id = p_user;

  if v_quota is not null and v_quota >= 0 and v_used >= v_quota then
    return false;
  end if;

  update public.profiles set used_this_month = used_this_month + 1 where id = p_user;
  return true;
end;
$$;
