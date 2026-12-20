-- Structural and privilege assertions against real disposable PostgreSQL.
DO $$
DECLARE
  v_count integer;
  v_rls boolean;
BEGIN
  IF to_regclass('directory_private.service_categories') IS NULL
     OR to_regclass('directory_private.provider_profiles') IS NULL
     OR to_regclass('directory_private.service_listings') IS NULL
     OR to_regclass('directory_private.listing_reports') IS NULL
     OR to_regclass('directory_private.moderator_roles') IS NULL
     OR to_regclass('directory_private.moderation_audit_log') IS NULL THEN
    RAISE EXCEPTION 'Required directory tables are missing';
  END IF;

  IF NOT has_table_privilege('anonymous','public.directory_categories','SELECT')
     OR NOT has_table_privilege('anonymous','public.directory_listings','SELECT') THEN
    RAISE EXCEPTION 'Anonymous published-directory views are not readable';
  END IF;
  IF has_table_privilege('anonymous','directory_private.provider_profiles','SELECT')
     OR has_column_privilege('anonymous','directory_private.provider_profiles','owner_user_id','SELECT') THEN
    RAISE EXCEPTION 'Anonymous direct access to private provider data is present';
  END IF;
  IF NOT has_column_privilege('anonymous','directory_private.provider_profiles','display_name','SELECT') THEN
    RAISE EXCEPTION 'Anonymous public-field grant required by the invoker view is missing';
  END IF;
  IF has_schema_privilege('anonymous','directory_private','USAGE') THEN
    RAISE EXCEPTION 'Anonymous role unexpectedly has private-schema USAGE';
  END IF;
  IF NOT has_schema_privilege('authenticated','directory_private','USAGE') THEN
    RAISE EXCEPTION 'Authenticated role must retain private-schema USAGE for guarded owner views/RPCs';
  END IF;

  IF NOT has_table_privilege('authenticated','public.my_provider_profiles','SELECT')
     OR NOT has_table_privilege('authenticated','public.my_provider_profiles','INSERT')
     OR NOT has_table_privilege('authenticated','public.my_provider_profiles','UPDATE')
     OR has_table_privilege('anonymous','public.my_provider_profiles','SELECT') THEN
    RAISE EXCEPTION 'Provider self-service view privileges are incorrect';
  END IF;
  IF NOT has_table_privilege('authenticated','public.my_service_listings','INSERT')
     OR NOT has_table_privilege('authenticated','public.my_service_listings','UPDATE')
     OR has_table_privilege('anonymous','public.my_service_listings','SELECT') THEN
    RAISE EXCEPTION 'Listing self-service view privileges are incorrect';
  END IF;
  IF NOT has_table_privilege('authenticated','public.my_listing_reports','SELECT')
     OR has_table_privilege('anonymous','public.my_listing_reports','SELECT') THEN
    RAISE EXCEPTION 'Listing report view privileges are incorrect';
  END IF;

  IF NOT has_function_privilege('authenticated','public.submit_listing_report(uuid,text,text)','EXECUTE')
     OR has_function_privilege('anonymous','public.submit_listing_report(uuid,text,text)','EXECUTE')
     OR NOT has_function_privilege('authenticated','public.moderation_queue(integer)','EXECUTE')
     OR has_function_privilege('anonymous','public.moderation_queue(integer)','EXECUTE')
     OR NOT has_function_privilege('authenticated','public.moderate_directory_entity(text,uuid,text,text)','EXECUTE')
     OR has_function_privilege('anonymous','public.moderate_directory_entity(text,uuid,text,text)','EXECUTE')
     OR NOT has_function_privilege('authenticated','public.resolve_listing_report(uuid,text,text)','EXECUTE')
     OR has_function_privilege('anonymous','public.resolve_listing_report(uuid,text,text)','EXECUTE')
     OR NOT has_function_privilege('authenticated','public.moderation_audit_queue(integer)','EXECUTE')
     OR has_function_privilege('anonymous','public.moderation_audit_queue(integer)','EXECUTE') THEN
    RAISE EXCEPTION 'Public RPC execute grants are not least-privilege';
  END IF;

  IF has_table_privilege('authenticated','directory_private.moderator_roles','SELECT')
     OR has_table_privilege('authenticated','directory_private.moderator_roles','INSERT')
     OR has_table_privilege('authenticated','directory_private.moderation_audit_log','SELECT')
     OR has_table_privilege('authenticated','directory_private.moderation_audit_log','UPDATE')
     OR has_table_privilege('authenticated','directory_private.moderation_audit_log','DELETE') THEN
    RAISE EXCEPTION 'Direct moderator-role or audit-table access is present';
  END IF;

  FOR v_rls IN
    SELECT c.relrowsecurity
    FROM pg_class c
    JOIN pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='directory_private'
      AND c.relname IN ('service_categories','provider_profiles','service_listings',
                        'listing_reports','moderator_roles','moderation_audit_log')
  LOOP
    IF NOT v_rls THEN
      RAISE EXCEPTION 'RLS is disabled on a protected directory table';
    END IF;
  END LOOP;

  SELECT count(*) INTO v_count
  FROM pg_policies
  WHERE schemaname='directory_private'
    AND tablename='provider_profiles'
    AND cmd='SELECT'
    AND roles=ARRAY['authenticated']::name[];
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'Expected one authenticated provider SELECT policy; found %',v_count;
  END IF;

  SELECT count(*) INTO v_count
  FROM pg_policies
  WHERE schemaname='directory_private'
    AND tablename='service_listings'
    AND cmd='SELECT'
    AND roles=ARRAY['authenticated']::name[];
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'Expected one authenticated listing SELECT policy; found %',v_count;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE schemaname='directory_private' AND indexname='listing_reports_reporter_rate_idx')
     OR NOT EXISTS (SELECT 1 FROM pg_indexes WHERE schemaname='directory_private' AND indexname='listing_reports_reviewed_by_idx')
     OR NOT EXISTS (SELECT 1 FROM pg_indexes WHERE schemaname='directory_private' AND indexname='provider_profiles_owner_user_id_idx') THEN
    RAISE EXCEPTION 'One or more required directory indexes are missing';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgrelid='directory_private.listing_reports'::regclass
      AND tgfoid='directory_private.enforce_listing_report_rate_limit()'::regprocedure
      AND NOT tgisinternal
  ) THEN
    RAISE EXCEPTION 'Listing report rate-limit trigger is missing';
  END IF;
  IF (SELECT prosecdef FROM pg_proc
      WHERE oid='directory_private.enforce_listing_report_rate_limit()'::regprocedure) THEN
    RAISE EXCEPTION 'Listing report rate-limit trigger function must not be SECURITY DEFINER';
  END IF;

  IF (SELECT count(*) FROM directory_private.service_categories WHERE is_active) <> 4 THEN
    RAISE EXCEPTION 'Expected four active seeded categories';
  END IF;
  IF (SELECT count(*) FROM public.directory_listings) <> 0 THEN
    RAISE EXCEPTION 'Disposable database should not contain seeded listings';
  END IF;
END;
$$;
