-- ZYNTRA moderation RBAC and audit assertions.
-- Run on the dedicated Staging project after moderation_rbac_audit_v1.
-- This file checks privileges, exposure, function modes and append-only guards.
-- Behavioral role checks are also exercised with JWT claim simulation below.

begin;

select
  has_table_privilege('anon','directory_private.moderator_roles','SELECT') as anon_cannot_read_roles,
  has_table_privilege('authenticated','directory_private.moderator_roles','INSERT') as users_cannot_assign_roles,
  has_table_privilege('authenticated','directory_private.moderation_audit_log','SELECT') as users_cannot_read_audit_directly,
  has_table_privilege('authenticated','directory_private.moderation_audit_log','UPDATE') as users_cannot_update_audit,
  has_table_privilege('authenticated','directory_private.moderation_audit_log','DELETE') as users_cannot_delete_audit,
  has_function_privilege('anon','public.moderation_queue(integer)','EXECUTE') as anon_cannot_open_queue,
  has_function_privilege('authenticated','public.moderation_queue(integer)','EXECUTE') as authenticated_can_call_guarded_queue,
  has_function_privilege('authenticated','public.moderate_directory_entity(text,uuid,text,text)','EXECUTE') as authenticated_can_call_guarded_action,
  has_function_privilege('authenticated','public.resolve_listing_report(uuid,text,text)','EXECUTE') as authenticated_can_call_guarded_report_action;

select
  n.nspname as schema_name,
  p.proname,
  p.prosecdef as is_security_definer
from pg_proc p
join pg_namespace n on n.oid=p.pronamespace
where (n.nspname='directory_private' and p.proname in
  ('require_moderator','moderation_queue','moderate_directory_entity','resolve_listing_report'))
   or (n.nspname='public' and p.proname in
  ('moderation_queue','moderate_directory_entity','resolve_listing_report'))
order by n.nspname,p.proname;

-- A caller without an authenticated subject must fail closed.
set local role authenticated;
select set_config('request.jwt.claim.sub','',true);
select set_config('request.jwt.claim.role','authenticated',true);
do $$
begin
  begin
    perform public.moderation_queue(10);
    raise exception 'FAIL: unauthenticated caller unexpectedly accessed moderation queue';
  exception when insufficient_privilege then
    raise notice 'PASS: unauthenticated caller denied';
  end;
end;
$$;
reset role;

-- Audit rows cannot be altered or deleted, even by the table owner while the trigger is enabled.
do $$
declare
  audit_id uuid;
begin
  insert into directory_private.moderation_audit_log
    (actor_user_id,entity_type,entity_id,action,from_status,to_status,note)
  values
    (gen_random_uuid(),'listing_report',gen_random_uuid(),
     'report_marked_in_review','open','in_review','assertion fixture')
  returning id into audit_id;

  begin
    update directory_private.moderation_audit_log set note='tampered' where id=audit_id;
    raise exception 'FAIL: audit update unexpectedly succeeded';
  exception when object_not_in_prerequisite_state then
    raise notice 'PASS: audit update rejected';
  end;

  begin
    delete from directory_private.moderation_audit_log where id=audit_id;
    raise exception 'FAIL: audit delete unexpectedly succeeded';
  exception when object_not_in_prerequisite_state then
    raise notice 'PASS: audit delete rejected';
  end;
end;
$$;

rollback;
