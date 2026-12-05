-- Fix Supabase security advisor warnings: lock search_path and revoke public RPC execute on trigger functions
alter function public.set_updated_at() set search_path = public;

revoke all on function public.enforce_shop_verification_integrity() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
