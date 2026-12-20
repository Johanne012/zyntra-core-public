-- ZYNTRA reporting v1 assertions (run on the dedicated Staging project).
select
  has_table_privilege('authenticated','public.my_listing_reports','SELECT') as authenticated_can_read_own_reports,
  has_table_privilege('anonymous','public.my_listing_reports','SELECT') as anonymous_report_access_denied,
  has_function_privilege('authenticated','public.submit_listing_report(uuid,text,text)','EXECUTE') as authenticated_can_submit,
  has_function_privilege('anonymous','public.submit_listing_report(uuid,text,text)','EXECUTE') as anonymous_submit_denied;

select schemaname,tablename,policyname,cmd,roles,qual,with_check
from pg_policies
where schemaname='directory_private' and tablename='listing_reports'
order by policyname;

select indexname,indexdef
from pg_indexes
where schemaname='directory_private' and tablename='listing_reports'
order by indexname;
