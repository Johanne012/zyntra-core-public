-- ZYNTRA moderation RBAC and audit behavioral assertions.
-- Run on dedicated Staging after moderation_rbac_audit_v1 and moderation_audit_admin_read_v1.
-- Synthetic Auth users, role rows, and audit fixtures are rolled back in full.

begin;

insert into auth.users
  (id,aud,role,email,encrypted_password,email_confirmed_at,
   raw_app_meta_data,raw_user_meta_data,created_at,updated_at,is_sso_user,is_anonymous)
values
  ('11111111-1111-4111-8111-111111111111','authenticated','authenticated',
   'moderator-fixture@example.invalid','',now(),'{}'::jsonb,'{}'::jsonb,now(),now(),false,false),
  ('22222222-2222-4222-8222-222222222222','authenticated','authenticated',
   'admin-fixture@example.invalid','',now(),'{}'::jsonb,'{}'::jsonb,now(),now(),false,false),
  ('33333333-3333-4333-8333-333333333333','authenticated','authenticated',
   'ordinary-fixture@example.invalid','',now(),'{}'::jsonb,'{}'::jsonb,now(),now(),false,false);

insert into directory_private.moderator_roles(user_id,role,granted_by)
values
  ('11111111-1111-4111-8111-111111111111','moderator','22222222-2222-4222-8222-222222222222'),
  ('22222222-2222-4222-8222-222222222222','admin','22222222-2222-4222-8222-222222222222');

select
  has_table_privilege('anon','directory_private.moderator_roles','SELECT') as anon_cannot_read_roles,
  has_table_privilege('authenticated','directory_private.moderator_roles','INSERT') as users_cannot_assign_roles,
  has_table_privilege('authenticated','directory_private.moderation_audit_log','SELECT') as users_cannot_read_audit_directly,
  has_table_privilege('authenticated','directory_private.moderation_audit_log','UPDATE') as users_cannot_update_audit,
  has_table_privilege('authenticated','directory_private.moderation_audit_log','DELETE') as users_cannot_delete_audit,
  has_function_privilege('anon','public.moderation_queue(integer)','EXECUTE') as anon_cannot_open_queue,
  has_function_privilege('anon','public.moderation_audit_queue(integer)','EXECUTE') as anon_cannot_open_audit,
  has_function_privilege('authenticated','public.moderation_queue(integer)','EXECUTE') as authenticated_can_call_guarded_queue,
  has_function_privilege('authenticated','public.moderate_directory_entity(text,uuid,text,text)','EXECUTE') as authenticated_can_call_guarded_action,
  has_function_privilege('authenticated','public.resolve_listing_report(uuid,text,text)','EXECUTE') as authenticated_can_call_guarded_report_action;

-- Moderator can read the work queue, but not the audit history.
set local role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
select public.moderation_queue(10) as moderator_queue;
do $$
begin
  begin
    perform public.moderation_audit_queue(10);
    raise exception 'FAIL: moderator unexpectedly read admin audit';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;

-- Admin can read audit history.
set local role authenticated;
select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
select public.moderation_audit_queue(10) as admin_audit_queue;
reset role;

-- Ordinary authenticated users cannot read the moderation queue.
set local role authenticated;
select set_config('request.jwt.claim.sub','33333333-3333-4333-8333-333333333333',true);
do $$
begin
  begin
    perform public.moderation_queue(10);
    raise exception 'FAIL: ordinary user unexpectedly accessed moderation queue';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;

-- Audit rows cannot be altered or deleted, even by the table owner while the trigger is enabled.
do $$
declare audit_id uuid;
begin
  insert into directory_private.moderation_audit_log
    (actor_user_id,entity_type,entity_id,action,from_status,to_status,note)
  values
    ('22222222-2222-4222-8222-222222222222','listing_report',
     '44444444-4444-4444-8444-444444444444',
     'report_marked_in_review','open','in_review','assertion fixture')
  returning id into audit_id;

  begin
    update directory_private.moderation_audit_log set note='tampered' where id=audit_id;
    raise exception 'FAIL: audit update unexpectedly succeeded';
  exception when sqlstate '55000' then null;
  end;

  begin
    delete from directory_private.moderation_audit_log where id=audit_id;
    raise exception 'FAIL: audit delete unexpectedly succeeded';
  exception when sqlstate '55000' then null;
  end;
end;
$$;

select 'PASS: moderator queue allowed; admin-only audit enforced; ordinary user denied; audit immutable' as verification;
rollback;
