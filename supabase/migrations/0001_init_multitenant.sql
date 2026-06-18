-- ============================================================================
-- Leya — Phase 0 : fondations multi-tenant
-- Tables : agencies (le tenant) + profiles (lie auth.users -> agency)
-- Isolation : Row Level Security. Un utilisateur ne voit que SON agence.
-- ============================================================================

-- ── Extensions ───────────────────────────────────────────────────────────────
create extension if not exists "pgcrypto";

-- ── Table : agencies (le tenant / property manager) ──────────────────────────
create table if not exists public.agencies (
  id                     uuid primary key default gen_random_uuid(),
  name                   text not null,
  owner_user_id          uuid not null references auth.users (id) on delete cascade,
  stripe_customer_id     text,
  stripe_subscription_id text,
  plan                   text not null default 'trial',
  villa_quantity         integer not null default 0,
  subscription_status    text not null default 'trialing',
  created_at             timestamptz not null default now()
);

-- ── Table : profiles (lie un auth.user à une agence) ─────────────────────────
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  agency_id  uuid not null references public.agencies (id) on delete cascade,
  role       text not null default 'admin' check (role in ('admin', 'staff')),
  name       text,
  email      text,
  created_at timestamptz not null default now()
);

create index if not exists profiles_agency_id_idx on public.profiles (agency_id);
create index if not exists agencies_owner_idx on public.agencies (owner_user_id);

-- ── Helper : agence de l'utilisateur courant ─────────────────────────────────
-- SECURITY DEFINER => bypass la RLS, ce qui évite la récursion infinie quand
-- une policy sur "profiles" a besoin de lire "profiles".
create or replace function public.current_agency_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select agency_id from public.profiles where id = auth.uid();
$$;

-- ── Création auto agence + profil à l'inscription ────────────────────────────
-- Le nom de l'agence et le nom complet sont passés via les métadonnées
-- utilisateur au signup (raw_user_meta_data).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_agency_id uuid;
begin
  insert into public.agencies (name, owner_user_id)
  values (
    coalesce(nullif(new.raw_user_meta_data ->> 'agency_name', ''), 'Mon agence'),
    new.id
  )
  returning id into new_agency_id;

  insert into public.profiles (id, agency_id, role, name, email)
  values (
    new.id,
    new_agency_id,
    'admin',
    coalesce(new.raw_user_meta_data ->> 'full_name', new.email),
    new.email
  );

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- ── Row Level Security ───────────────────────────────────────────────────────
alter table public.agencies enable row level security;
alter table public.profiles enable row level security;

-- agencies : on ne voit / modifie que sa propre agence
drop policy if exists "agencies_select_own" on public.agencies;
create policy "agencies_select_own"
  on public.agencies for select
  to authenticated
  using (id = public.current_agency_id());

drop policy if exists "agencies_update_own" on public.agencies;
create policy "agencies_update_own"
  on public.agencies for update
  to authenticated
  using (id = public.current_agency_id())
  with check (id = public.current_agency_id());

-- profiles : on ne voit que les profils de sa propre agence
drop policy if exists "profiles_select_same_agency" on public.profiles;
create policy "profiles_select_same_agency"
  on public.profiles for select
  to authenticated
  using (agency_id = public.current_agency_id());

-- chacun peut modifier son propre profil
drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- NB : aucune policy INSERT/DELETE pour authenticated. Les insertions sont
-- faites par le trigger (SECURITY DEFINER) ou par le service_role côté serveur.
