-- ZYNTRA listing report intake v1
-- Authenticated reports only; no user can moderate or resolve a report.
begin;
create table directory_private.listing_reports (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references directory_private.service_listings(id) on delete restrict,
  reporter_user_id uuid not null default directory_private.current_user_id() references neon_auth."user"(id) on delete restrict,
  reason text not null check (reason in ('misleading','prohibited','impersonation','harassment','spam','other')),
  details text check (details is null or char_length(details) between 10 and 1000),
  status text not null default 'open' check (status in ('open','in_review','actioned','dismissed')),
  reviewed_by uuid references neon_auth."user"(id) on delete set null,
  reviewed_at timestamptz,
  resolution_note text check (resolution_note is null or char_length(resolution_note) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index listing_reports_queue_idx on directory_private.listing_reports (status,created_at asc);
create index listing_reports_listing_idx on directory_private.listing_reports (listing_id,created_at desc);
create unique index listing_reports_one_open_per_reporter_idx
  on directory_private.listing_reports (reporter_user_id,listing_id)
  where status in ('open','in_review');
alter table directory_private.listing_reports enable row level security;
revoke all on directory_private.listing_reports from public,anonymous,authenticated;
grant usage on schema directory_private to authenticated;
grant select (id,listing_id,reporter_user_id,reason,details,status,created_at,updated_at)
  on directory_private.listing_reports to authenticated;
grant insert (listing_id,reason,details)
  on directory_private.listing_reports to authenticated;
create policy listing_reports_owner_select
  on directory_private.listing_reports for select to authenticated
  using (reporter_user_id=(select directory_private.current_user_id()));
create policy listing_reports_authenticated_insert
  on directory_private.listing_reports for insert to authenticated
  with check (
    reporter_user_id=(select directory_private.current_user_id())
    and exists (
      select 1 from directory_private.service_listings l
      join directory_private.provider_profiles p on p.id=l.provider_id
      where l.id=listing_id and l.listing_status='published'
        and p.profile_status='published'
        and p.owner_user_id<>(select directory_private.current_user_id())
    )
  );
create or replace view public.my_listing_reports
with (security_barrier=true,security_invoker=true)
as select id,listing_id,reason,details,status,created_at,updated_at
from directory_private.listing_reports
where reporter_user_id=(select directory_private.current_user_id())
with local check option;
revoke all on public.my_listing_reports from public,anonymous,authenticated;
grant select on public.my_listing_reports to authenticated;
create or replace function public.submit_listing_report(
  p_listing_id uuid,p_reason text,p_details text default null
) returns uuid
language plpgsql security invoker set search_path=''
as $$
declare report_id uuid;
begin
  insert into directory_private.listing_reports(listing_id,reason,details)
  values(p_listing_id,p_reason,nullif(pg_catalog.btrim(p_details),''))
  returning id into report_id;
  return report_id;
end;
$$;
revoke all on function public.submit_listing_report(uuid,text,text) from public,anonymous,authenticated;
grant execute on function public.submit_listing_report(uuid,text,text) to authenticated;
create or replace function directory_private.set_listing_report_updated_at()
returns trigger language plpgsql set search_path=''
as $$ begin new.updated_at=now(); return new; end; $$;
create trigger listing_reports_set_updated_at
before update on directory_private.listing_reports
for each row execute function directory_private.set_listing_report_updated_at();
comment on table directory_private.listing_reports is
  'Private abuse-report intake. Reporters can create and read only their own reports; moderation status is not user-editable.';
comment on function public.submit_listing_report(uuid,text,text) is
  'Authenticated, owner-excluding listing report submission. Enforced by invoker RLS.';
commit;