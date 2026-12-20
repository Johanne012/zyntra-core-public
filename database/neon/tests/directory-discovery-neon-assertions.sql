-- Read-only acceptance checks for Directory Discovery v1.
select
  to_regclass('directory_private.service_categories') is not null as categories_table_exists,
  to_regclass('directory_private.provider_profiles') is not null as profiles_table_exists,
  to_regclass('directory_private.service_listings') is not null as listings_table_exists,
  to_regclass('public.directory_categories') is not null as public_categories_view_exists,
  to_regclass('public.directory_listings') is not null as public_listings_view_exists;

select
  c.relname as table_name,
  c.relrowsecurity as rls_enabled,
  has_table_privilege('anonymous', c.oid, 'SELECT') as anon_can_read_base_table,
  has_table_privilege('authenticated', c.oid, 'SELECT') as authenticated_can_read_base_table
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'directory_private'
  and c.relkind = 'r'
order by c.relname;

select
  has_table_privilege('anonymous', 'public.directory_categories', 'SELECT') as anon_can_read_categories_view,
  has_table_privilege('anonymous', 'public.directory_listings', 'SELECT') as anon_can_read_listings_view,
  (select count(*) from public.directory_categories) as active_category_count,
  (select count(*) from public.directory_listings) as published_listing_count;

select
  has_column_privilege('anonymous', 'directory_private.service_categories', 'slug', 'SELECT') as anon_can_read_category_slug,
  has_column_privilege('anonymous', 'directory_private.provider_profiles', 'display_name', 'SELECT') as anon_can_read_public_provider_name,
  has_column_privilege('anonymous', 'directory_private.provider_profiles', 'owner_user_id', 'SELECT') as anon_can_read_private_owner_id;
