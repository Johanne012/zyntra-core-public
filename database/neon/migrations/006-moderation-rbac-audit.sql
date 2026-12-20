-- ZYNTRA moderation RBAC and audit foundation v1.
-- Additive only. No role is assigned by this migration.
-- Internal functions live in directory_private (not a Data API exposed schema).
-- Public RPC wrappers are SECURITY INVOKER and delegate to guarded internal functions.

begin;

create table directory_private.moderator_roles (
  user_id uuid primary key references neon_auth."user"(id) on delete cascade,
  role text not null check (role in ('moderator','admin')),
  granted_by uuid,
  created_at timestamptz not null default now()
);
comment on table directory_private.moderator_roles is
  'Trusted operator assignments. No Data API grants; roles are provisioned only by a database owner.';
alter table directory_private.moderator_roles enable row level security;
revoke all on directory_private.moderator_roles from public, anonymous, authenticated;

create table directory_private.moderation_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid not null,
  entity_type text not null check (entity_type in ('provider_profile','service_listing','listing_report')),
  entity_id uuid not null,
  action text not null check (action in ('status_changed','report_marked_in_review','report_actioned','report_dismissed')),
  from_status text not null,
  to_status text not null,
  note text,
  created_at timestamptz not null default now(),
  check (note is null or char_length(note) <= 1000)
);
comment on table directory_private.moderation_audit_log is
  'Append-only record of privileged moderation actions. Actor UUID is retained even if the Auth account is later deleted.';
alter table directory_private.moderation_audit_log enable row level security;
revoke all on directory_private.moderation_audit_log from public, anonymous, authenticated;

create or replace function directory_private.reject_moderation_audit_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'moderation audit log is append-only' using errcode = '55000';
end;
$$;

create trigger moderation_audit_log_no_update
before update or delete on directory_private.moderation_audit_log
for each row execute function directory_private.reject_moderation_audit_mutation();

create or replace function directory_private.require_moderator()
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
    where mr.user_id = actor
      and mr.role in ('moderator','admin')
  ) then
    raise exception 'moderator access required' using errcode = '42501';
  end if;

  return actor;
end;
$$;

create or replace function directory_private.moderation_queue(p_limit integer default 50)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  safe_limit integer := greatest(1, least(coalesce(p_limit, 50), 100));
  actor uuid;
begin
  actor := directory_private.require_moderator();

  return jsonb_build_object(
    'profiles', coalesce((
      select jsonb_agg(to_jsonb(q) order by q.created_at asc)
      from (
        select p.id, p.owner_user_id, p.display_name, p.summary,
               p.country_code, p.region, p.profile_status, p.created_at
        from directory_private.provider_profiles p
        where p.profile_status = 'under_review'
        order by p.created_at asc
        limit safe_limit
      ) q
    ), '[]'::jsonb),
    'listings', coalesce((
      select jsonb_agg(to_jsonb(q) order by q.created_at asc)
      from (
        select l.id, l.provider_id, p.display_name as provider_name,
               l.title, l.description, l.delivery_mode,
               l.service_area_country_codes, l.listing_status,
               l.trust_label, l.created_at
        from directory_private.service_listings l
        join directory_private.provider_profiles p on p.id = l.provider_id
        where l.listing_status = 'under_review'
        order by l.created_at asc
        limit safe_limit
      ) q
    ), '[]'::jsonb),
    'reports', coalesce((
      select jsonb_agg(to_jsonb(q) order by q.created_at asc)
      from (
        select r.id, r.listing_id, l.title as listing_title,
               r.reporter_user_id, r.reason, r.details, r.status, r.created_at
        from directory_private.listing_reports r
        join directory_private.service_listings l on l.id = r.listing_id
        where r.status in ('open','in_review')
        order by r.created_at asc
        limit safe_limit
      ) q
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function directory_private.moderate_directory_entity(
  p_entity_type text,
  p_entity_id uuid,
  p_new_status text,
  p_note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid;
  old_status text;
  clean_note text := nullif(pg_catalog.btrim(p_note), '');
begin
  actor := directory_private.require_moderator();

  if p_entity_id is null
     or p_entity_type not in ('provider_profile','service_listing')
     or p_new_status not in ('published','removed','suspended') then
    raise exception 'invalid moderation request' using errcode = '22023';
  end if;
  if clean_note is not null and char_length(clean_note) > 1000 then
    raise exception 'moderation note is too long' using errcode = '22023';
  end if;
  if p_new_status in ('removed','suspended') and clean_note is null then
    raise exception 'a note is required for removal or suspension' using errcode = '22023';
  end if;

  if p_entity_type = 'provider_profile' then
    select profile_status into old_status
    from directory_private.provider_profiles
    where id = p_entity_id
    for update;
    if not found then
      raise exception 'provider profile not found' using errcode = 'P0002';
    end if;
    if not (
      (old_status = 'under_review' and p_new_status in ('published','removed'))
      or (old_status = 'published' and p_new_status in ('suspended','removed'))
      or (old_status = 'suspended' and p_new_status in ('published','removed'))
    ) then
      raise exception 'invalid provider profile status transition' using errcode = '22023';
    end if;
    update directory_private.provider_profiles
      set profile_status = p_new_status
      where id = p_entity_id;
  else
    select listing_status into old_status
    from directory_private.service_listings
    where id = p_entity_id
    for update;
    if not found then
      raise exception 'service listing not found' using errcode = 'P0002';
    end if;
    if not (
      (old_status = 'under_review' and p_new_status in ('published','removed'))
      or (old_status = 'published' and p_new_status in ('suspended','removed'))
      or (old_status = 'suspended' and p_new_status in ('published','removed'))
    ) then
      raise exception 'invalid service listing status transition' using errcode = '22023';
    end if;
    update directory_private.service_listings
      set listing_status = p_new_status,
          published_at = case
            when p_new_status = 'published' then coalesce(published_at, now())
            else published_at
          end
      where id = p_entity_id;
  end if;

  insert into directory_private.moderation_audit_log
    (actor_user_id,entity_type,entity_id,action,from_status,to_status,note)
  values
    (actor,p_entity_type,p_entity_id,'status_changed',old_status,p_new_status,clean_note);
end;
$$;

create or replace function directory_private.resolve_listing_report(
  p_report_id uuid,
  p_new_status text,
  p_note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor uuid;
  old_status text;
  clean_note text := nullif(pg_catalog.btrim(p_note), '');
  audit_action text;
begin
  actor := directory_private.require_moderator();

  if p_report_id is null or p_new_status not in ('in_review','actioned','dismissed') then
    raise exception 'invalid report moderation request' using errcode = '22023';
  end if;
  if p_new_status in ('actioned','dismissed')
     and (clean_note is null or char_length(clean_note) < 5) then
    raise exception 'a resolution note of at least five characters is required' using errcode = '22023';
  end if;
  if clean_note is not null and char_length(clean_note) > 1000 then
    raise exception 'resolution note is too long' using errcode = '22023';
  end if;

  select status into old_status
  from directory_private.listing_reports
  where id = p_report_id
  for update;
  if not found then
    raise exception 'listing report not found' using errcode = 'P0002';
  end if;
  if old_status not in ('open','in_review')
     or (old_status = 'in_review' and p_new_status = 'in_review') then
    raise exception 'invalid report status transition' using errcode = '22023';
  end if;

  update directory_private.listing_reports
  set status = p_new_status,
      reviewed_by = actor,
      reviewed_at = now(),
      resolution_note = case when p_new_status = 'in_review' then null else clean_note end
  where id = p_report_id;

  audit_action := case
    when p_new_status = 'in_review' then 'report_marked_in_review'
    when p_new_status = 'actioned' then 'report_actioned'
    else 'report_dismissed'
  end;

  insert into directory_private.moderation_audit_log
    (actor_user_id,entity_type,entity_id,action,from_status,to_status,note)
  values
    (actor,'listing_report',p_report_id,audit_action,old_status,p_new_status,clean_note);
end;
$$;

-- Private implementation functions are callable only by signed-in database API users;
-- each function performs its own trusted role lookup.
revoke all on function directory_private.require_moderator() from public, anonymous, authenticated;
revoke all on function directory_private.moderation_queue(integer) from public, anonymous, authenticated;
revoke all on function directory_private.moderate_directory_entity(text,uuid,text,text) from public, anonymous, authenticated;
revoke all on function directory_private.resolve_listing_report(uuid,text,text) from public, anonymous, authenticated;
grant usage on schema directory_private to authenticated;
grant execute on function directory_private.require_moderator() to authenticated;
grant execute on function directory_private.moderation_queue(integer) to authenticated;
grant execute on function directory_private.moderate_directory_entity(text,uuid,text,text) to authenticated;
grant execute on function directory_private.resolve_listing_report(uuid,text,text) to authenticated;

-- Exposed RPC surface: invoker wrappers only. The privileged work and checks remain
-- inside non-exposed directory_private functions.
create or replace function public.moderation_queue(p_limit integer default 50)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select directory_private.moderation_queue(p_limit);
$$;

create or replace function public.moderate_directory_entity(
  p_entity_type text,
  p_entity_id uuid,
  p_new_status text,
  p_note text default null
)
returns void
language sql
security invoker
set search_path = ''
as $$
  select directory_private.moderate_directory_entity(
    p_entity_type,p_entity_id,p_new_status,p_note
  );
$$;

create or replace function public.resolve_listing_report(
  p_report_id uuid,
  p_new_status text,
  p_note text default null
)
returns void
language sql
security invoker
set search_path = ''
as $$
  select directory_private.resolve_listing_report(
    p_report_id,p_new_status,p_note
  );
$$;

revoke all on function public.moderation_queue(integer) from public, anonymous, authenticated;
revoke all on function public.moderate_directory_entity(text,uuid,text,text) from public, anonymous, authenticated;
revoke all on function public.resolve_listing_report(uuid,text,text) from public, anonymous, authenticated;
grant execute on function public.moderation_queue(integer) to authenticated;
grant execute on function public.moderate_directory_entity(text,uuid,text,text) to authenticated;
grant execute on function public.resolve_listing_report(uuid,text,text) to authenticated;

comment on function public.moderation_queue(integer) is
  'Moderator-only queue RPC. Returns profiles/listings under review and open/in-review reports.';
comment on function public.moderate_directory_entity(text,uuid,text,text) is
  'Moderator-only status transition for provider profiles and service listings; writes immutable audit record.';
comment on function public.resolve_listing_report(uuid,text,text) is
  'Moderator-only report workflow; terminal outcomes require a resolution note and write immutable audit record.';

commit;
