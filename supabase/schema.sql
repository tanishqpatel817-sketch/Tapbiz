-- TAPBIZ STARTER DATABASE
-- Run this entire file in Supabase Dashboard > SQL Editor.
-- RLS protects each business profile so owners can only edit their own record.

create extension if not exists pgcrypto;

create table if not exists public.business_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null default '',
  business_name text not null default '',
  job_title text not null default '',
  bio text not null default '',
  phone text not null default '',
  email text not null default '',
  address text not null default '',
  website text not null default '',
  logo_url text not null default '',
  social_links jsonb not null default '{}'::jsonb,
  is_published boolean not null default true,
  show_branding boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists business_profiles_owner_id_idx
  on public.business_profiles(owner_id);
create index if not exists business_profiles_slug_idx
  on public.business_profiles(slug);

alter table public.business_profiles enable row level security;

-- Public visitors can read published cards only.
drop policy if exists "Anyone can read published profiles" on public.business_profiles;
create policy "Anyone can read published profiles"
on public.business_profiles for select
to anon, authenticated
using (is_published = true);

-- Owners can read all of their own profiles, including unpublished ones.
drop policy if exists "Owners can read their profiles" on public.business_profiles;
create policy "Owners can read their profiles"
on public.business_profiles for select
to authenticated
using (auth.uid() = owner_id);

drop policy if exists "Owners can create their profiles" on public.business_profiles;
create policy "Owners can create their profiles"
on public.business_profiles for insert
to authenticated
with check (auth.uid() = owner_id);

drop policy if exists "Owners can update their profiles" on public.business_profiles;
create policy "Owners can update their profiles"
on public.business_profiles for update
to authenticated
using (auth.uid() = owner_id)
with check (auth.uid() = owner_id);

drop policy if exists "Owners can delete their profiles" on public.business_profiles;
create policy "Owners can delete their profiles"
on public.business_profiles for delete
to authenticated
using (auth.uid() = owner_id);

grant select on public.business_profiles to anon, authenticated;
grant insert, update, delete on public.business_profiles to authenticated;

-- NFC inventory foundation. Store the public profile URL on the physical tag.
create table if not exists public.nfc_cards (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.business_profiles(id) on delete cascade,
  card_uid text unique,
  label text not null default 'NFC card',
  status text not null default 'active' check (status in ('active','inactive','lost')),
  created_at timestamptz not null default now()
);

alter table public.nfc_cards enable row level security;

drop policy if exists "Owners can view cards for own profiles" on public.nfc_cards;
create policy "Owners can view cards for own profiles"
on public.nfc_cards for select to authenticated
using (exists (select 1 from public.business_profiles p where p.id = profile_id and p.owner_id = auth.uid()));

drop policy if exists "Owners can manage cards for own profiles" on public.nfc_cards;
create policy "Owners can manage cards for own profiles"
on public.nfc_cards for all to authenticated
using (exists (select 1 from public.business_profiles p where p.id = profile_id and p.owner_id = auth.uid()))
with check (exists (select 1 from public.business_profiles p where p.id = profile_id and p.owner_id = auth.uid()));

grant select, insert, update, delete on public.nfc_cards to authenticated;

-- Optional public bucket for profile logos. Upload authorization should be tightened
-- before enabling direct browser uploads. For this starter, use externally hosted image URLs.
