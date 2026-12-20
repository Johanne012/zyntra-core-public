-- Run against the dedicated ZYNTRA Staging project after provider_self_service_v1.
-- Metadata assertions: authenticated writes exist, anonymous cannot use owner views,
-- both views are automatically updatable, and owner IDs are not projected.
select
  has_table_privilege('authenticated','public.my_provider_profiles','SELECT') as profile_select,
  has_table_privilege('authenticated','public.my_provider_profiles','INSERT') as profile_insert,
  has_table_privilege('authenticated','public.my_provider_profiles','UPDATE') as profile_update,
  has_table_privilege('anonymous','public.my_provider_profiles','SELECT') as anon_profile_view_access,
  has_table_privilege('authenticated','public.my_service_listings','SELECT') as listing_select,
  has_table_privilege('authenticated','public.my_service_listings','INSERT') as listing_insert,
  has_table_privilege('authenticated','public.my_service_listings','UPDATE') as listing_update;

select table_name,is_updatable,is_insertable_into
from information_schema.views
where table_schema='public'
  and table_name in ('my_provider_profiles','my_service_listings');

select table_name,column_name
from information_schema.columns
where table_schema='public'
  and table_name in ('my_provider_profiles','my_service_listings')
order by table_name,ordinal_position;

-- The validator accepts two-letter uppercase codes and rejects malformed values.
select
  directory_private.valid_country_code_array(array['DZ','FR','CA']) as valid_country_codes_accepted,
  directory_private.valid_country_code_array(array['DZ','fra','1X']) as invalid_country_codes_rejected;
