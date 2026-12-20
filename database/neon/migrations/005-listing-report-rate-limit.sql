-- ZYNTRA listing report rate limit v1.
begin;
create index listing_reports_reporter_rate_idx
  on directory_private.listing_reports (reporter_user_id,created_at desc);
create or replace function directory_private.enforce_listing_report_rate_limit()
returns trigger language plpgsql security invoker set search_path=''
as $$
declare recent_count integer;
begin
  if (select directory_private.current_user_id()) is null
     or new.reporter_user_id is distinct from (select directory_private.current_user_id()) then
    raise exception 'reporter identity does not match authenticated user' using errcode='42501';
  end if;
  select count(*) into recent_count
  from directory_private.listing_reports r
  where r.reporter_user_id=(select directory_private.current_user_id())
    and r.created_at > now() - interval '24 hours';
  if recent_count >= 5 then
    raise exception 'report rate limit exceeded' using errcode='P0001';
  end if;
  return new;
end;
$$;
create trigger listing_reports_rate_limit
before insert on directory_private.listing_reports
for each row execute function directory_private.enforce_listing_report_rate_limit();
comment on function directory_private.enforce_listing_report_rate_limit() is
  'Invoker-only rate limit: maximum five reports per authenticated account in a rolling 24-hour window.';
commit;