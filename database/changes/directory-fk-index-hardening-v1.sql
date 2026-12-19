-- Add indexes for foreign keys that are not covered by an existing leading index.
-- Safe for existing rows; no data is changed.
create index if not exists listing_reports_reviewed_by_idx
  on directory_private.listing_reports (reviewed_by)
  where reviewed_by is not null;

create index if not exists provider_profiles_owner_user_id_idx
  on directory_private.provider_profiles (owner_user_id);
