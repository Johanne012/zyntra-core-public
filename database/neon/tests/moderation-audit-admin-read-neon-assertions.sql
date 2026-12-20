-- Additional assertions for moderation_audit_admin_read_v1.
begin;
select
  has_table_privilege('authenticated','directory_private.moderator_roles','SELECT') as direct_role_table_access,
  has_table_privilege('authenticated','directory_private.moderation_audit_log','SELECT') as direct_audit_table_access,
  has_function_privilege('anonymous','public.moderation_audit_queue(integer)','EXECUTE') as anon_audit_rpc_access,
  has_function_privilege('authenticated','public.moderation_audit_queue(integer)','EXECUTE') as authenticated_can_call_admin_guarded_audit_rpc;
select n.nspname,p.proname,p.prosecdef as is_security_definer
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where (n.nspname='directory_private' and p.proname in ('require_admin','moderation_audit_queue'))
or (n.nspname='public' and p.proname='moderation_audit_queue')
order by n.nspname,p.proname;
rollback;
