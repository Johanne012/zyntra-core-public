-- ZYNTRA moderation audit read boundary v1.
-- Audit data is readable only through an admin-checked RPC; no direct table grants.

begin;

create policy moderator_roles_deny_api_roles
  on directory_private.moderator_roles
  for all to anonymous, authenticated
  using (false)
  with check (false);

create policy moderation_audit_log_deny_api_roles
  on directory_private.moderation_audit_log
  for all to anonymous, authenticated
  using (false)
  with check (false);

create or replace function directory_private.require_admin()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  actor uuid;
begin
  actor := (select directory_private.current_user_id());
  if actor is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;
  if not exists (
    select 1
    from directory_private.moderator_roles mr
    where mr.user_id = actor and mr.role = 'admin'
  ) then
    raise exception 'admin access required' using errcode = '42501';
  end if;
  return actor;
end;
$$;

create or replace function directory_private.moderation_audit_queue(p_limit integer default 50)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  actor uuid;
  safe_limit integer := greatest(1, least(coalesce(p_limit,50),100));
begin
  actor := directory_private.require_admin();
  return coalesce((
    select jsonb_agg(to_jsonb(q) order by q.created_at desc)
    from (
      select a.id,a.actor_user_id,a.entity_type,a.entity_id,a.action,
             a.from_status,a.to_status,a.note,a.created_at
      from directory_private.moderation_audit_log a
      order by a.created_at desc
      limit safe_limit
    ) q
  ), '[]'::jsonb);
end;
$$;

revoke all on function directory_private.require_admin() from public,anonymous,authenticated;
revoke all on function directory_private.moderation_audit_queue(integer) from public,anonymous,authenticated;
grant execute on function directory_private.require_admin() to authenticated;
grant execute on function directory_private.moderation_audit_queue(integer) to authenticated;

create or replace function public.moderation_audit_queue(p_limit integer default 50)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select directory_private.moderation_audit_queue(p_limit);
$$;

revoke all on function public.moderation_audit_queue(integer) from public,anonymous,authenticated;
grant execute on function public.moderation_audit_queue(integer) to authenticated;

comment on function public.moderation_audit_queue(integer) is
  'Admin-only audit history RPC. Ordinary moderators and users are denied.';

commit;
