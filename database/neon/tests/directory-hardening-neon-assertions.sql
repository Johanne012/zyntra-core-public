-- Structural assertions for directory database hardening.
do $$
declare
  v_count integer;
begin
  if not exists (
    select 1 from pg_indexes
    where schemaname = 'directory_private'
      and indexname = 'listing_reports_reviewed_by_idx'
  ) then
    raise exception 'Missing listing_reports_reviewed_by_idx';
  end if;

  if not exists (
    select 1 from pg_indexes
    where schemaname = 'directory_private'
      and indexname = 'provider_profiles_owner_user_id_idx'
  ) then
    raise exception 'Missing provider_profiles_owner_user_id_idx';
  end if;

  select count(*) into v_count
  from pg_policies
  where schemaname = 'directory_private'
    and tablename = 'provider_profiles'
    and cmd = 'SELECT'
    and roles = array['authenticated']::name[];
  if v_count <> 1 then
    raise exception 'Expected exactly one authenticated SELECT policy on provider_profiles; got %', v_count;
  end if;

  select count(*) into v_count
  from pg_policies
  where schemaname = 'directory_private'
    and tablename = 'service_listings'
    and cmd = 'SELECT'
    and roles = array['authenticated']::name[];
  if v_count <> 1 then
    raise exception 'Expected exactly one authenticated SELECT policy on service_listings; got %', v_count;
  end if;

  if not (
    select relrowsecurity
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'directory_private' and c.relname = 'provider_profiles'
  ) then
    raise exception 'RLS must remain enabled on provider_profiles';
  end if;

  if not (
    select relrowsecurity
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'directory_private' and c.relname = 'service_listings'
  ) then
    raise exception 'RLS must remain enabled on service_listings';
  end if;
end;
$$;
