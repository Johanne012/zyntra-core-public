-- End-to-end moderation transition assertions on the dedicated Staging database.
-- Synthetic users, provider/listing/report fixtures and audit rows are rolled back.

begin;

create temp table moderation_report_fixture (id uuid);
grant select,insert on moderation_report_fixture to authenticated;

insert into auth.users
  (id,aud,role,email,encrypted_password,email_confirmed_at,
   raw_app_meta_data,raw_user_meta_data,created_at,updated_at,is_sso_user,is_anonymous)
values
  ('11111111-1111-4111-8111-111111111111','authenticated','authenticated',
   'moderator-workflow-fixture@example.invalid','',now(),'{}'::jsonb,'{}'::jsonb,now(),now(),false,false),
  ('22222222-2222-4222-8222-222222222222','authenticated','authenticated',
   'provider-workflow-fixture@example.invalid','',now(),'{}'::jsonb,'{}'::jsonb,now(),now(),false,false),
  ('33333333-3333-4333-8333-333333333333','authenticated','authenticated',
   'reporter-workflow-fixture@example.invalid','',now(),'{}'::jsonb,'{}'::jsonb,now(),now(),false,false);

insert into directory_private.moderator_roles(user_id,role,granted_by)
values ('11111111-1111-4111-8111-111111111111','moderator','11111111-1111-4111-8111-111111111111');

insert into directory_private.provider_profiles
  (id,owner_user_id,slug,display_name,summary,country_code,languages,profile_status)
values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','22222222-2222-4222-8222-222222222222',
   'fixture-provider-workflow','Fixture Provider',
   'This synthetic provider profile exists only inside a rollback test transaction.',
   'US',array['en'],'under_review');

insert into directory_private.service_listings
  (id,provider_id,category_id,slug,title,description,delivery_mode,
   service_area_country_codes,listing_status,trust_label)
select
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  c.id,
  'fixture-listing-workflow',
  'Fixture service listing',
  'This synthetic service listing exists only inside a rollback test transaction.',
  'remote',
  array['US'],
  'under_review',
  'user_submitted_unverified'
from directory_private.service_categories c
where c.slug='web-design' and c.is_active;

-- Moderator publishes the provider profile and listing.
set local role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
select public.moderate_directory_entity(
  'provider_profile','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','published',null
);
select public.moderate_directory_entity(
  'service_listing','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','published',null
);
reset role;

-- Another authenticated user reports the now-published listing.
set local role authenticated;
select set_config('request.jwt.claim.sub','33333333-3333-4333-8333-333333333333',true);
select public.submit_listing_report(
  'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','spam','Synthetic report for workflow assertion.'
);
insert into moderation_report_fixture
select id from directory_private.listing_reports
where listing_id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
reset role;

-- Moderator resolves the report; all writes and audit entries must be atomic.
set local role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
select public.resolve_listing_report(
  (select id from moderation_report_fixture),
  'actioned',
  'Reviewed synthetic report in workflow assertion.'
);
reset role;

do $$
begin
  if (select profile_status from directory_private.provider_profiles
      where id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa') <> 'published' then
    raise exception 'FAIL: provider profile was not published';
  end if;
  if (select listing_status from directory_private.service_listings
      where id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb') <> 'published' then
    raise exception 'FAIL: service listing was not published';
  end if;
  if (select status from directory_private.listing_reports
      where id=(select id from moderation_report_fixture)) <> 'actioned' then
    raise exception 'FAIL: report was not actioned';
  end if;
  if (select count(*) from directory_private.moderation_audit_log
      where entity_id in (
        'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
        (select id from moderation_report_fixture)
      )) <> 3 then
    raise exception 'FAIL: expected exactly three audit records';
  end if;
end;
$$;

select 'PASS: profile/listing publication, report action and three audit entries verified' as verification;
rollback;
