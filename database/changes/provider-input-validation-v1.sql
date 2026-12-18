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