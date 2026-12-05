-- FasalRakshak AI — Initial Schema & Row-Level Security
-- Target project: promptwars-hackathon

create extension if not exists pgcrypto;

-- Shared updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. User profiles (Farmer or Shopkeeper)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('farmer', 'shopkeeper')),
  full_name text not null check (char_length(trim(full_name)) >= 2),
  phone text,
  district text not null default 'Patna',
  block text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role_district on public.profiles (role, district);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 2. Local agricultural input shops in Bihar
create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id) on delete cascade,
  shop_name text not null check (char_length(trim(shop_name)) >= 2),
  shop_type text not null check (shop_type in ('licensed_dealer', 'pacs_outlet', 'seed_center', 'bio_input_store')),
  license_number text,
  district text not null,
  block text not null,
  address text not null,
  phone text not null,
  lat double precision not null check (lat between 24.0 and 27.6),
  lng double precision not null check (lng between 83.0 and 88.5),
  is_verified boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_shops_district_active on public.shops (district, is_active);

drop trigger if exists trg_shops_updated_at on public.shops;
create trigger trg_shops_updated_at
  before update on public.shops
  for each row execute function public.set_updated_at();

alter table public.shops enable row level security;

create policy "shops_public_read_active"
  on public.shops for select
  to anon, authenticated
  using (is_active = true or auth.uid() = owner_id);

create policy "shops_owner_insert"
  on public.shops for insert
  to authenticated
  with check (
    auth.uid() = owner_id
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'shopkeeper'
    )
  );

create policy "shops_owner_update"
  on public.shops for update
  to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "shops_owner_delete"
  on public.shops for delete
  to authenticated
  using (auth.uid() = owner_id);

-- 3. Shop product availability catalog
create table if not exists public.shop_products (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  product_name text not null check (char_length(trim(product_name)) >= 2),
  active_ingredient text not null,
  category text not null check (category in ('fungicide', 'bactericide', 'insecticide', 'bio_agent', 'micronutrient', 'seed')),
  target_crops text[] not null default '{}',
  target_conditions text[] not null default '{}',
  stock_status text not null check (stock_status in ('in_stock', 'low_stock', 'out_of_stock')),
  unit_label text not null,
  price_inr numeric(10, 2) check (price_inr is null or price_inr >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_shop_products_shop_id on public.shop_products (shop_id);
create index if not exists idx_shop_products_stock on public.shop_products (stock_status);

drop trigger if exists trg_shop_products_updated_at on public.shop_products;
create trigger trg_shop_products_updated_at
  before update on public.shop_products
  for each row execute function public.set_updated_at();

alter table public.shop_products enable row level security;

create policy "shop_products_public_read"
  on public.shop_products for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and (s.is_active = true or s.owner_id = auth.uid())
    )
  );

create policy "shop_products_owner_write"
  on public.shop_products for all
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = auth.uid()
    )
  );

-- 4. Saved farmer crop screening reports
create table if not exists public.crop_reports (
  id uuid primary key default gen_random_uuid(),
  farmer_id uuid not null references public.profiles(id) on delete cascade,
  mode text not null check (mode in ('single', 'whole_plant', 'advisory_only')),
  status text not null check (status in ('success', 'uncertain', 'unknown', 'inconsistent', 'unsupported_crop')),
  predicted_class text,
  crop text not null,
  organ text,
  condition text,
  confidence double precision check (confidence is null or (confidence >= 0 and confidence <= 1)),
  healthy_probability double precision check (healthy_probability is null or (healthy_probability >= 0 and healthy_probability <= 1)),
  energy double precision,
  conformal_set jsonb not null default '[]'::jsonb,
  field_context jsonb not null default '{}'::jsonb,
  guidance_snapshot jsonb not null default '{}'::jsonb,
  recovery_status text not null default 'active' check (recovery_status in ('active', 'improving', 'recovered', 'escalated')),
  district text not null default 'Patna',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_crop_reports_farmer_created on public.crop_reports (farmer_id, created_at desc);

drop trigger if exists trg_crop_reports_updated_at on public.crop_reports;
create trigger trg_crop_reports_updated_at
  before update on public.crop_reports
  for each row execute function public.set_updated_at();

alter table public.crop_reports enable row level security;

create policy "crop_reports_farmer_own"
  on public.crop_reports for all
  to authenticated
  using (auth.uid() = farmer_id)
  with check (auth.uid() = farmer_id);

-- 5. Farmer recovery tracking logs
create table if not exists public.recovery_logs (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.crop_reports(id) on delete cascade,
  farmer_id uuid not null references public.profiles(id) on delete cascade,
  day_number integer not null default 1 check (day_number >= 0 and day_number <= 365),
  trend text not null check (trend in ('improving', 'stable', 'worsening')),
  treatment_applied text,
  notes text,
  followup_healthy_prob double precision check (followup_healthy_prob is null or (followup_healthy_prob >= 0 and followup_healthy_prob <= 1)),
  followup_confidence double precision check (followup_confidence is null or (followup_confidence >= 0 and followup_confidence <= 1)),
  followup_status text,
  created_at timestamptz not null default now()
);

create index if not exists idx_recovery_logs_report_id on public.recovery_logs (report_id, created_at desc);
create index if not exists idx_recovery_logs_farmer_id on public.recovery_logs (farmer_id);

alter table public.recovery_logs enable row level security;

create policy "recovery_logs_farmer_own"
  on public.recovery_logs for all
  to authenticated
  using (
    auth.uid() = farmer_id
    and exists (
      select 1 from public.crop_reports cr
      where cr.id = report_id and cr.farmer_id = auth.uid()
    )
  )
  with check (
    auth.uid() = farmer_id
    and exists (
      select 1 from public.crop_reports cr
      where cr.id = report_id and cr.farmer_id = auth.uid()
    )
  );

-- 6. Farmer -> Shopkeeper enquiries
create table if not exists public.shop_enquiries (
  id uuid primary key default gen_random_uuid(),
  farmer_id uuid not null references public.profiles(id) on delete cascade,
  shop_id uuid not null references public.shops(id) on delete cascade,
  report_id uuid references public.crop_reports(id) on delete set null,
  crop text not null,
  condition_label text not null,
  requested_input text not null,
  farmer_note text,
  farmer_phone text,
  status text not null default 'pending' check (status in ('pending', 'quoted', 'ready_for_pickup', 'completed', 'unavailable')),
  shop_reply text,
  quoted_price_inr numeric(10, 2) check (quoted_price_inr is null or quoted_price_inr >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_shop_enquiries_farmer on public.shop_enquiries (farmer_id, created_at desc);
create index if not exists idx_shop_enquiries_shop on public.shop_enquiries (shop_id, status, created_at desc);

drop trigger if exists trg_shop_enquiries_updated_at on public.shop_enquiries;
create trigger trg_shop_enquiries_updated_at
  before update on public.shop_enquiries
  for each row execute function public.set_updated_at();

alter table public.shop_enquiries enable row level security;

create policy "shop_enquiries_farmer_read"
  on public.shop_enquiries for select
  to authenticated
  using (auth.uid() = farmer_id);

create policy "shop_enquiries_farmer_insert"
  on public.shop_enquiries for insert
  to authenticated
  with check (
    auth.uid() = farmer_id
    and (
      report_id is null
      or exists (
        select 1 from public.crop_reports cr
        where cr.id = report_id and cr.farmer_id = auth.uid()
      )
    )
  );

create policy "shop_enquiries_shopkeeper_read"
  on public.shop_enquiries for select
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = auth.uid()
    )
  );

create policy "shop_enquiries_shopkeeper_update"
  on public.shop_enquiries for update
  to authenticated
  using (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.shops s
      where s.id = shop_id and s.owner_id = auth.uid()
    )
  );
