-- ZYNTRA Directory Discovery v1
-- Isolated, non-transactional provider discovery foundation.
-- Apply only to an isolated Neon validation branch after Neon Managed Better Auth and Data API are provisioned.
-- No payments, wallets, trading, messaging, or identity verification.

begin;

create schema if not exists directory_private;

-- Neon Managed Better Auth does not grant API roles USAGE on schema auth by default.
-- This invoker helper reads the Data API's verified request JWT claims and avoids
-- granting browser roles access to the managed auth schema.
create or replace function directory_private.current_user_id()
returns uuid
language sql stable security invoker set search_path=''
as $neon$
  select coalesce(
    nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub',
    nullif(current_setting('request.jwt.claim.sub',true),'')
  )::uuid
$neon$;
revoke all on function directory_private.current_user_id() from public, anonymous;
grant execute on function directory_private.current_user_id() to authenticated;
revoke all on schema directory_private from public, anonymous, authenticated;

create table if not exists directory_private.service_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name_en text not null check (char_length(name_en) between 2 and 80),
  description_en text,
  display_order integer not null default 100 check (display_order >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists directory_private.provider_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references neon_auth."user"(id) on delete restrict,
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  display_name text not null check (char_length(display_name) between 2 and 120),
  summary text not null check (char_length(summary) between 20 and 1200),
  country_code text check (country_code is null or country_code ~ '^[A-Z]{2}$'),
  region text check (region is null or char_length(region) <= 120),
  languages text[] not null default '{}',
  profile_status text not null default 'draft'
    check (profile_status in ('draft','under_review','published','suspended','removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists directory_private.service_listings (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references directory_private.provider_profiles(id) on delete restrict,
  category_id uuid not null references directory_private.service_categories(id) on delete restrict,
  slug text not null,
  title text not null check (char_length(title) between 5 and 140),
  description text not null check (char_length(description) between 30 and 3000),
  delivery_mode text not null check (delivery_mode in ('remote','on_site','hybrid')),
  service_area_country_codes text[] not null default '{}',
  listing_status text not null default 'draft'
    check (listing_status in ('draft','under_review','published','suspended','removed')),
  trust_label text not null default 'user_submitted_unverified'
    check (trust_label = 'user_submitted_unverified'),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider_id, slug),
  check (array_position(service_area_country_codes, null) is null)
);

create index if not exists directory_listings_publication_idx
  on directory_private.service_listings (category_id, published_at desc)
  where listing_status = 'published';

create index if not exists directory_profiles_publication_idx
  on directory_private.provider_profiles (country_code, slug)
  where profile_status = 'published';

alter table directory_private.service_categories enable row level security;
alter table directory_private.provider_profiles enable row level security;
alter table directory_private.service_listings enable row level security;

revoke all on all tables in schema directory_private from public, anonymous, authenticated;
revoke all on all sequences in schema directory_private from public, anonymous, authenticated;
grant usage on schema directory_private to anonymous, authenticated;

create policy categories_public_active_read
on directory_private.service_categories for select to anonymous, authenticated
using (is_active = true);
create policy profiles_public_published_read
on directory_private.provider_profiles for select to anonymous, authenticated
using (profile_status = 'published');
create policy listings_public_published_read
on directory_private.service_listings for select to anonymous, authenticated
using (listing_status = 'published');

-- Column-level grants prevent exposure of owner_user_id and non-public fields.
grant select (id, slug, name_en, description_en, display_order, is_active)
on directory_private.service_categories to anonymous, authenticated;
grant select (id, slug, display_name, summary, country_code, region, languages, profile_status)
on directory_private.provider_profiles to anonymous, authenticated;
grant select (id, provider_id, category_id, slug, title, description, delivery_mode,
  service_area_country_codes, listing_status, trust_label, published_at)
on directory_private.service_listings to anonymous, authenticated;

-- Public views expose only explicitly approved fields. Base tables remain in a
-- non-exposed schema and are not granted to browser roles.
create or replace view public.directory_categories
with (security_barrier = true, security_invoker = true)
as
select id, slug, name_en, description_en, display_order
from directory_private.service_categories
where is_active = true;

create or replace view public.directory_listings
with (security_barrier = true, security_invoker = true)
as
select
  l.id as listing_id,
  l.slug as listing_slug,
  l.title,
  l.description,
  l.delivery_mode,
  l.service_area_country_codes,
  l.trust_label,
  l.published_at,
  c.slug as category_slug,
  c.name_en as category_name,
  p.slug as provider_slug,
  p.display_name as provider_name,
  p.summary as provider_summary,
  p.country_code as provider_country_code,
  p.region as provider_region,
  p.languages as provider_languages
from directory_private.service_listings l
join directory_private.service_categories c on c.id = l.category_id
join directory_private.provider_profiles p on p.id = l.provider_id
where l.listing_status = 'published'
  and p.profile_status = 'published'
  and c.is_active = true;

revoke all on public.directory_categories from public, anonymous, authenticated;
revoke all on public.directory_listings from public, anonymous, authenticated;
grant select on public.directory_categories to anonymous, authenticated;
grant select on public.directory_listings to anonymous, authenticated;

insert into directory_private.service_categories (slug, name_en, description_en, display_order)
values
  ('web-design', 'Web design', 'Website layout, UX and visual design services.', 10),
  ('website-development', 'Website development', 'Website implementation and maintenance services.', 20),
  ('graphic-design', 'Graphic design', 'Brand identity and digital graphic design services.', 30),
  ('translation-localization', 'Translation and localization', 'Language translation and content localization services.', 40)
on conflict (slug) do update
set name_en = excluded.name_en,
    description_en = excluded.description_en,
    display_order = excluded.display_order;

comment on schema directory_private is
  'Private source tables for the ZYNTRA non-transactional service directory. Not exposed through the Data API.';
comment on view public.directory_listings is
  'Public, field-limited projection of published provider listings. Listings are user-submitted and not verified.';

commit;
