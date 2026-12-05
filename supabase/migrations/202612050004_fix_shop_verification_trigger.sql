-- Fix shop verification integrity trigger: use SECURITY INVOKER so current_user reflects the actual PostgREST caller ('authenticated' vs 'postgres'/'service_role')
create or replace function public.enforce_shop_verification_integrity()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user not in ('postgres', 'service_role', 'supabase_admin')
     or coalesce(auth.role(), '') not in ('', 'service_role') then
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
