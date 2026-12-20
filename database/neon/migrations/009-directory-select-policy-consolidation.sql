-- Preserve anonymous published-only reads and authenticated published-or-owner reads,
-- while reducing duplicate permissive SELECT policies for authenticated users.
drop policy if exists profiles_public_published_read on directory_private.provider_profiles;
create policy profiles_public_published_read
  on directory_private.provider_profiles
  for select
  to anonymous
  using (profile_status = 'published');

drop policy if exists provider_profiles_owner_select on directory_private.provider_profiles;
create policy provider_profiles_public_or_owner_select
  on directory_private.provider_profiles
  for select
  to authenticated
  using (
    profile_status = 'published'
    or owner_user_id = (select directory_private.current_user_id())
  );

drop policy if exists listings_public_published_read on directory_private.service_listings;
create policy listings_public_published_read
  on directory_private.service_listings
  for select
  to anonymous
  using (listing_status = 'published');

drop policy if exists service_listings_owner_select on directory_private.service_listings;
create policy service_listings_public_or_owner_select
  on directory_private.service_listings
  for select
  to authenticated
  using (
    listing_status = 'published'
    or exists (
      select 1
      from directory_private.provider_profiles p
      where p.id = service_listings.provider_id
        and p.owner_user_id = (select directory_private.current_user_id())
    )
  );
