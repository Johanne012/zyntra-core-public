-- Enforce the five-report rolling 24-hour limit for one authenticated reporter.
-- Uses six distinct published listings to avoid the duplicate-open-report constraint.
BEGIN;

INSERT INTO auth.users
  (id,aud,role,email,encrypted_password,email_confirmed_at,
   raw_app_meta_data,raw_user_meta_data,created_at,updated_at,is_sso_user,is_anonymous)
VALUES
  ('88888888-8888-4888-8888-888888888888','authenticated','authenticated',
   'reporter-rate-fixture@example.invalid','',now(),'{}'::jsonb,'{}'::jsonb,now(),now(),false,false),
  ('99999999-9999-4999-8999-999999999999','authenticated','authenticated',
   'provider-rate-fixture@example.invalid','',now(),'{}'::jsonb,'{}'::jsonb,now(),now(),false,false);

INSERT INTO directory_private.provider_profiles
  (id,owner_user_id,slug,display_name,summary,country_code,languages,profile_status)
VALUES
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','99999999-9999-4999-8999-999999999999',
   'rate-limit-provider','Rate Limit Provider',
   'Synthetic published provider for report-rate behavior test.',
   'US',ARRAY['en'],'published');

INSERT INTO directory_private.service_listings
  (id,provider_id,category_id,slug,title,description,delivery_mode,
   service_area_country_codes,listing_status,trust_label,published_at)
SELECT x.listing_id,'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',c.id,x.slug,x.title,
       'Synthetic published listing for report-rate behavior test.',
       'remote',ARRAY['US'],'published','user_submitted_unverified',now()
FROM (VALUES
  ('d1d1d1d1-d1d1-41d1-81d1-d1d1d1d1d101'::uuid,'rate-listing-1','Rate listing one'),
  ('d2d2d2d2-d2d2-42d2-82d2-d2d2d2d2d202'::uuid,'rate-listing-2','Rate listing two'),
  ('d3d3d3d3-d3d3-43d3-83d3-d3d3d3d3d303'::uuid,'rate-listing-3','Rate listing three'),
  ('d4d4d4d4-d4d4-44d4-84d4-d4d4d4d4d404'::uuid,'rate-listing-4','Rate listing four'),
  ('d5d5d5d5-d5d5-45d5-85d5-d5d5d5d5d505'::uuid,'rate-listing-5','Rate listing five'),
  ('d6d6d6d6-d6d6-46d6-86d6-d6d6d6d6d606'::uuid,'rate-listing-6','Rate listing six')
) AS x(listing_id,slug,title)
CROSS JOIN directory_private.service_categories c
WHERE c.slug='web-design';

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','88888888-8888-4888-8888-888888888888',true);

DO $$
DECLARE
  v_listing_id uuid;
  v_rate_limited boolean := false;
BEGIN
  FOREACH v_listing_id IN ARRAY ARRAY[
    'd1d1d1d1-d1d1-41d1-81d1-d1d1d1d1d101'::uuid,
    'd2d2d2d2-d2d2-42d2-82d2-d2d2d2d2d202'::uuid,
    'd3d3d3d3-d3d3-43d3-83d3-d3d3d3d3d303'::uuid,
    'd4d4d4d4-d4d4-44d4-84d4-d4d4d4d4d404'::uuid,
    'd5d5d5d5-d5d5-45d5-85d5-d5d5d5d5d505'::uuid
  ] LOOP
    PERFORM public.submit_listing_report(v_listing_id,'spam',NULL);
  END LOOP;

  BEGIN
    PERFORM public.submit_listing_report(
      'd6d6d6d6-d6d6-46d6-86d6-d6d6d6d6d606',
      'spam',
      NULL
    );
  EXCEPTION WHEN SQLSTATE 'P0001' THEN
    IF SQLERRM <> 'report rate limit exceeded' THEN
      RAISE;
    END IF;
    v_rate_limited := true;
  END;

  IF NOT v_rate_limited THEN
    RAISE EXCEPTION 'Sixth report was not rejected by the five-per-24-hour limit';
  END IF;

  IF (SELECT count(*) FROM public.my_listing_reports) <> 5 THEN
    RAISE EXCEPTION 'Expected exactly five accepted reports before the sixth was rejected';
  END IF;
END;
$$;

RESET ROLE;
ROLLBACK;
