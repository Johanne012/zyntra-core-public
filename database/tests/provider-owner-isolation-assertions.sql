-- Two-actor owner isolation for provider profiles and draft listings.
-- All synthetic users and records are rolled back.
BEGIN;

INSERT INTO auth.users
  (id,aud,role,email,encrypted_password,email_confirmed_at,
   raw_app_meta_data,raw_user_meta_data,created_at,updated_at,is_sso_user,is_anonymous)
VALUES
  ('11111111-1111-4111-8111-111111111111','authenticated','authenticated',
   'owner-a-fixture@example.invalid','',now(),'{}'::jsonb,'{}'::jsonb,now(),now(),false,false),
  ('22222222-2222-4222-8222-222222222222','authenticated','authenticated',
   'owner-b-fixture@example.invalid','',now(),'{}'::jsonb,'{}'::jsonb,now(),now(),false,false);

INSERT INTO directory_private.provider_profiles
  (id,owner_user_id,slug,display_name,summary,country_code,languages,profile_status)
VALUES
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','11111111-1111-4111-8111-111111111111',
   'owner-a-fixture','Owner A','Synthetic owner A profile for isolation test.','US',ARRAY['en'],'draft'),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','22222222-2222-4222-8222-222222222222',
   'owner-b-fixture','Owner B','Synthetic owner B profile for isolation test.','GB',ARRAY['en'],'draft');

INSERT INTO directory_private.service_listings
  (id,provider_id,category_id,slug,title,description,delivery_mode,
   service_area_country_codes,listing_status,trust_label)
SELECT
  x.listing_id,x.provider_id,c.id,x.slug,x.title,
  'Synthetic listing for provider ownership isolation verification.',
  'remote',ARRAY[x.country_code],'draft','user_submitted_unverified'
FROM (VALUES
  ('cccccccc-cccc-4ccc-8ccc-cccccccccccc'::uuid,'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'::uuid,'owner-a-listing','Owner A listing','US'),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddddd'::uuid,'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'::uuid,'owner-b-listing','Owner B listing','GB')
) AS x(listing_id,provider_id,slug,title,country_code)
CROSS JOIN directory_private.service_categories c
WHERE c.slug='web-design';

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);

DO $$
DECLARE
  v_count integer;
  v_rows integer;
BEGIN
  SELECT count(*) INTO v_count FROM public.my_provider_profiles;
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'Owner A must see exactly one own provider profile; saw %',v_count;
  END IF;

  SELECT count(*) INTO v_count FROM public.my_service_listings;
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'Owner A must see exactly one own draft listing; saw %',v_count;
  END IF;

  UPDATE public.my_provider_profiles
  SET display_name='Unauthorized change'
  WHERE id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN
    RAISE EXCEPTION 'Owner A updated Owner B provider profile';
  END IF;

  UPDATE public.my_service_listings
  SET title='Unauthorized change'
  WHERE id='dddddddd-dddd-4ddd-8ddd-dddddddddddd';
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows <> 0 THEN
    RAISE EXCEPTION 'Owner A updated Owner B listing';
  END IF;

  BEGIN
    INSERT INTO public.my_service_listings
      (provider_id,category_id,slug,title,description,delivery_mode,
       service_area_country_codes,listing_status,trust_label)
    SELECT
      'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',c.id,'forged-owner-listing',
      'Forged listing','This listing must be rejected by owner-scoped RLS.',
      'remote',ARRAY['GB'],'draft','user_submitted_unverified'
    FROM directory_private.service_categories c
    WHERE c.slug='web-design';
    RAISE EXCEPTION 'Owner A inserted a listing under Owner B';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
END;
$$;

RESET ROLE;

DO $$
BEGIN
  IF (SELECT display_name FROM directory_private.provider_profiles
      WHERE id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb') <> 'Owner B' THEN
    RAISE EXCEPTION 'Owner B provider data changed';
  END IF;
  IF (SELECT title FROM directory_private.service_listings
      WHERE id='dddddddd-dddd-4ddd-8ddd-dddddddddddd') <> 'Owner B listing' THEN
    RAISE EXCEPTION 'Owner B listing data changed';
  END IF;
END;
$$;

ROLLBACK;
