-- Phase 3 Security & Feature Hardening Migration
-- 1. Add collection_instructions to shop_enquiries and is_demo flag to shops
alter table public.shops
  add column if not exists is_demo boolean not null default false;

alter table public.shop_enquiries
  add column if not exists collection_instructions text;

-- 2. Prevent self-registered shopkeepers from self-verifying (is_verified) or faking demo flags
create or replace function public.enforce_shop_verification_integrity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_user not in ('postgres', 'service_role', 'supabase_admin') then
    if tg_op = 'INSERT' then
      new.is_verified := false;
      new.is_demo := false;
    elsif tg_op = 'UPDATE' then
      new.is_verified := old.is_verified;
      new.is_demo := old.is_demo;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enforce_shop_verification on public.shops;
create trigger trg_enforce_shop_verification
  before insert or update on public.shops
  for each row execute function public.enforce_shop_verification_integrity();

-- 3. Auto-create public.profiles row on auth.users signup (works even when email confirmation is enabled)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
  safe_role text;
  safe_name text;
  safe_district text;
begin
  requested_role := coalesce(new.raw_user_meta_data ->> 'role', 'farmer');
  if requested_role in ('farmer', 'shopkeeper') then
    safe_role := requested_role;
  else
    safe_role := 'farmer';
  end if;

  safe_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1), 'Farmer User');
  if char_length(safe_name) < 2 then
    safe_name := 'User';
  end if;

  safe_district := coalesce(nullif(trim(new.raw_user_meta_data ->> 'district'), ''), 'Patna');

  insert into public.profiles (id, role, full_name, phone, district, block)
  values (
    new.id,
    safe_role,
    safe_name,
    nullif(trim(new.raw_user_meta_data ->> 'phone'), ''),
    safe_district,
    nullif(trim(new.raw_user_meta_data ->> 'block'), '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
