-- Reporting rate-limit assertions (dedicated Staging project).
select indexname,indexdef
from pg_indexes
where schemaname='directory_private'
  and tablename='listing_reports'
  and indexname='listing_reports_reporter_rate_idx';

select tgname,pg_get_triggerdef(oid) as trigger_definition
from pg_trigger
where tgrelid='directory_private.listing_reports'::regclass
  and not tgisinternal
order by tgname;

select prosecdef as is_security_definer,proconfig as function_settings
from pg_proc
where oid='directory_private.enforce_listing_report_rate_limit()'::regprocedure;
