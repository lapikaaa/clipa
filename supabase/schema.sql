-- Clipa database schema
-- Run this once in your Supabase project: Dashboard -> SQL Editor -> paste -> Run.
-- Safe to re-run on a fresh project; not written to be idempotent against a
-- partially-applied version, so if a run fails partway, fix the error and
-- re-run the whole file against a clean database.

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type user_role as enum ('brand', 'clipper', 'admin');
create type vertical as enum ('igaming', 'fintech', 'ecommerce', 'mobile_app', 'other');
create type niche as enum ('gaming', 'lifestyle', 'comedy', 'finance', 'other');
create type platform as enum ('tiktok', 'instagram', 'youtube');
create type campaign_status as enum ('draft', 'pending_review', 'active', 'paused', 'completed', 'rejected');
create type clip_status as enum ('submitted', 'approved', 'rejected', 'paid');
create type payout_status as enum ('pending', 'paid');

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

-- One row per authenticated user, mirroring auth.users. Created automatically
-- by the trigger below whenever someone signs up.
create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role user_role not null default 'clipper',
  email text not null,
  created_at timestamptz not null default now()
);

create table brands (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles (id) on delete cascade unique,
  company_name text not null,
  contact_name text not null,
  phone text,
  vertical vertical not null default 'other',
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table clippers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles (id) on delete cascade unique,
  display_name text not null,
  tiktok_handle text,
  instagram_handle text,
  youtube_handle text,
  niche niche not null default 'other',
  payout_method text,
  payout_details text,
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table campaigns (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references brands (id) on delete cascade,
  title text not null,
  description text not null,
  source_material_url text,
  status campaign_status not null default 'draft',
  cpm_rate numeric(10, 2) not null check (cpm_rate > 0),
  total_budget numeric(10, 2) not null check (total_budget > 0),
  per_clip_cap numeric(10, 2),
  allowed_platforms platform[] not null default '{}',
  content_guidelines text,
  brand_safety_notes text,
  start_date date,
  end_date date,
  created_at timestamptz not null default now()
);

create table clips (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns (id) on delete cascade,
  clipper_id uuid not null references clippers (id) on delete cascade,
  platform platform not null,
  posted_url text not null,
  status clip_status not null default 'submitted',
  view_count bigint not null default 0,
  last_view_check timestamptz,
  rejection_reason text,
  submitted_at timestamptz not null default now()
);

create table payouts (
  id uuid primary key default gen_random_uuid(),
  clipper_id uuid not null references clippers (id) on delete cascade,
  amount numeric(10, 2) not null check (amount > 0),
  status payout_status not null default 'pending',
  clip_ids uuid[] not null default '{}',
  method text,
  admin_note text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Derived values: a clip's payout and a campaign's spent budget are computed,
-- not stored as independent fields that could drift out of sync.
-- ---------------------------------------------------------------------------

create function clip_payout_amount(c clips) returns numeric as $$
  select case
    when c.status not in ('approved', 'paid') then 0
    else least(
      (c.view_count::numeric / 1000) * (select cpm_rate from campaigns where id = c.campaign_id),
      coalesce((select per_clip_cap from campaigns where id = c.campaign_id), 'infinity'::numeric)
    )
  end;
$$ language sql stable;

create function campaign_budget_spent(camp campaigns) returns numeric as $$
  select coalesce(sum(clip_payout_amount(clips)), 0) from clips where campaign_id = camp.id;
$$ language sql stable;

-- ---------------------------------------------------------------------------
-- New-user provisioning: every signup gets a profiles row with the role
-- chosen at signup time (passed through auth metadata), so the app never has
-- to create it client-side under RLS.
-- ---------------------------------------------------------------------------

create function handle_new_user() returns trigger as $$
begin
  insert into public.profiles (id, email, role)
  values (
    new.id,
    new.email,
    coalesce((new.raw_user_meta_data ->> 'role')::user_role, 'clipper')
  );
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table profiles enable row level security;
alter table brands enable row level security;
alter table clippers enable row level security;
alter table campaigns enable row level security;
alter table clips enable row level security;
alter table payouts enable row level security;

-- helper: is the current user an admin?
create function is_admin() returns boolean as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$ language sql stable security definer set search_path = public;

-- profiles: everyone can read their own row; admins read all.
create policy "profiles_select_own" on profiles for select using (id = auth.uid() or is_admin());
create policy "profiles_update_own" on profiles for update using (id = auth.uid());

-- brands: owner and admin can read/write; clippers can read brand names on
-- campaigns they're allowed to see (handled via the campaigns policy, not by
-- opening this table broadly).
create policy "brands_select_own_or_admin" on brands for select
  using (profile_id = auth.uid() or is_admin());
create policy "brands_insert_own" on brands for insert
  with check (profile_id = auth.uid());
create policy "brands_update_own_or_admin" on brands for update
  using (profile_id = auth.uid() or is_admin());

-- clippers: same pattern as brands.
create policy "clippers_select_own_or_admin" on clippers for select
  using (profile_id = auth.uid() or is_admin());
create policy "clippers_insert_own" on clippers for insert
  with check (profile_id = auth.uid());
create policy "clippers_update_own_or_admin" on clippers for update
  using (profile_id = auth.uid() or is_admin());

-- campaigns: brand owner sees all their own regardless of status; anyone
-- authenticated sees active campaigns (that's the browse page); admin sees all.
create policy "campaigns_select_active" on campaigns for select
  using (
    status = 'active'
    or is_admin()
    or brand_id in (select id from brands where profile_id = auth.uid())
  );
create policy "campaigns_insert_own_brand" on campaigns for insert
  with check (brand_id in (select id from brands where profile_id = auth.uid()));
create policy "campaigns_update_own_or_admin" on campaigns for update
  using (
    is_admin()
    or brand_id in (select id from brands where profile_id = auth.uid())
  );

-- clips: clipper sees their own; brand sees clips on their own campaigns;
-- admin sees all.
create policy "clips_select_relevant" on clips for select
  using (
    is_admin()
    or clipper_id in (select id from clippers where profile_id = auth.uid())
    or campaign_id in (
      select id from campaigns where brand_id in (select id from brands where profile_id = auth.uid())
    )
  );
create policy "clips_insert_own_clipper" on clips for insert
  with check (clipper_id in (select id from clippers where profile_id = auth.uid()));
create policy "clips_update_relevant" on clips for update
  using (
    is_admin()
    or campaign_id in (
      select id from campaigns where brand_id in (select id from brands where profile_id = auth.uid())
    )
  );

-- payouts: clipper sees their own; admin sees and manages all.
create policy "payouts_select_own_or_admin" on payouts for select
  using (is_admin() or clipper_id in (select id from clippers where profile_id = auth.uid()));
create policy "payouts_insert_admin_only" on payouts for insert
  with check (is_admin());
create policy "payouts_update_admin_only" on payouts for update
  using (is_admin());

-- ---------------------------------------------------------------------------
-- First admin: after you sign up through the app once, run this manually in
-- the SQL editor to promote your own account (replace the email):
--
--   update profiles set role = 'admin' where email = 'you@example.com';
-- ---------------------------------------------------------------------------
