-- ZYNTRA provider self-service v1
-- Applied to the isolated ZYNTRA Staging project as provider_self_service_v1.
-- Additive owner-scoped write path; publication remains operator-controlled.
begin;
alter table directory_private.provider_profiles alter column owner_user_id set default auth.uid();
create policy provider_profiles_owner_select on directory_private.provider_profiles for select to authenticated using (owner_user_id = (select auth.uid()));
create policy provider_profiles_owner_insert on directory_private.provider_profiles for insert to authenticated with check (owner_user_id = (select auth.uid()) and profile_status = 'draft');
create policy provider_profiles_owner_update on directory_private.provider_profiles for update to authenticated using (owner_user_id = (select auth.uid()) and profile_status in ('draft','under_review')) with check (owner_user_id = (select auth.uid()) and profile_status in ('draft','under_review'));
create policy service_listings_owner_select on directory_private.service_listings for select to authenticated using (exists (select 1 from directory_private.provider_profiles p where p.id = provider_id and p.owner_user_id = (select auth.uid())));
create policy service_listings_owner_insert on directory_private.service_listings for insert to authenticated with check (listing_status = 'draft' and trust_label = 'user_submitted_unverified' and exists (select 1 from directory_private.provider_profiles p where p.id = provider_id and p.owner_user_id = (select auth.uid()) and p.profile_status in ('draft','under_review','published')));
create policy service_listings_owner_update on directory_private.service_listings for update to authenticated using (listing_status in ('draft','under_review') and exists (select 1 from directory_private.provider_profiles p where p.id = provider_id and p.owner_user_id = (select auth.uid()))) with check (listing_status in ('draft','under_review') and trust_label = 'user_submitted_unverified' and exists (select 1 from directory_private.provider_profiles p where p.id = provider_id and p.owner_user_id = (select auth.uid())));
grant select (owner_user_id,created_at,updated_at) on directory_private.provider_profiles to authenticated;
grant select (created_at,updated_at) on directory_private.service_listings to authenticated;
grant insert (owner_user_id,slug,display_name,summary,country_code,region,languages) on directory_private.provider_profiles to authenticated;
grant update (slug,display_name,summary,country_code,region,languages,profile_status) on directory_private.provider_profiles to authenticated;
grant insert (provider_id,category_id,slug,title,description,delivery_mode,service_area_country_codes) on directory_private.service_listings to authenticated;
grant update (category_id,slug,title,description,delivery_mode,service_area_country_codes,listing_status) on directory_private.service_listings to authenticated;
create or replace view public.my_provider_profiles with (security_barrier=true,security_invoker=true) as
select id,slug,display_name,summary,country_code,region,languages,profile_status,created_at,updated_at
from directory_private.provider_profiles where owner_user_id=(select auth.uid()) with local check option;
create or replace view public.my_service_listings with (security_barrier=true,security_invoker=true) as
select id,provider_id,category_id,slug,title,description,delivery_mode,service_area_country_codes,listing_status,trust_label,published_at,created_at,updated_at
from directory_private.service_listings;
revoke all on public.my_provider_profiles from public,anon,authenticated;
revoke all on public.my_service_listings from public,anon,authenticated;
grant select,insert,update on public.my_provider_profiles to authenticated;
grant select,insert,update on public.my_service_listings to authenticated;
create or replace function directory_private.set_updated_at() returns trigger language plpgsql set search_path='' as $$
begin new.updated_at=now(); return new; end;
$$;
create trigger provider_profiles_set_updated_at before update on directory_private.provider_profiles for each row execute function directory_private.set_updated_at();
create trigger service_listings_set_updated_at before update on directory_private.service_listings for each row execute function directory_private.set_updated_at();
comment on view public.my_provider_profiles is 'Authenticated owner-only provider profile view. RLS enforced as invoker.';
comment on view public.my_service_listings is 'Authenticated listing management view. RLS limits writes and draft reads to listing owner.';
commit;

-- ZYNTRA provider input validation v1
begin;
create or replace function directory_private.valid_country_code_array(codes text[])
returns boolean language sql immutable set search_path='' as $$
  select coalesce(bool_and(code ~ '^[A-Z]{2}$'), true)
  from unnest(codes) as item(code);
$$;
alter table directory_private.service_listings
  add constraint service_area_country_codes_valid
  check (directory_private.valid_country_code_array(service_area_country_codes));
comment on function directory_private.valid_country_code_array(text[]) is
  'Validates that each optional service-area country code is a two-letter uppercase code.';
commit;