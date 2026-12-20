-- Every synthetic identity and business fixture must be rolled back by its test.
DO $$
BEGIN
  IF (SELECT count(*) FROM neon_auth."user") <> 0
     OR (SELECT count(*) FROM directory_private.moderator_roles) <> 0
     OR (SELECT count(*) FROM directory_private.provider_profiles) <> 0
     OR (SELECT count(*) FROM directory_private.service_listings) <> 0
     OR (SELECT count(*) FROM directory_private.listing_reports) <> 0
     OR (SELECT count(*) FROM directory_private.moderation_audit_log) <> 0 THEN
    RAISE EXCEPTION 'Integration tests left synthetic Auth or business records behind';
  END IF;
END;
$$;
