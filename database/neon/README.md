# ZYNTRA Neon database migration set

This directory contains a separately maintained Neon-compatible version of the directory schema. It is deliberately separate from the original Supabase migration history; do not apply these files to Supabase.

## Target and prerequisites

- Target only the isolated Neon validation branch `neon-migration-live-validation` (project `crimson-brook-13724245`, branch `br-holy-unit-bh9xebmo`) while validating this PR. This branch was created from the empty application-schema state of Neon `main`; all ten committed migrations were applied and tested here.
- Database: `zyntra`.
- PostgreSQL 17.
- Neon Managed Better Auth and Neon Data API must already be provisioned on that branch.
- Data API exposes only `public`; it uses the managed Auth JWT role claim, with `anonymous` and `authenticated` roles.
- Do not run this migration set on the Neon project's default `main` branch or any Production database.

## Why this is a separate migration set

Neon Managed Better Auth stores identities in `neon_auth."user"`, not `auth.users`. Its Data API role for public access is `anonymous`, not Supabase's `anon`. The migrations therefore map:
- `auth.users` foreign keys to `neon_auth."user"` (verified UUID primary key).
- `anon` role references to `anonymous`.
- `auth.uid()` policy calls to `directory_private.current_user_id()`.

The managed Neon database includes `auth.uid()` and `auth.user_id()`, but a catalog check on the validation branch found that the `authenticated` role does not have USAGE on schema `auth`. Instead of widening access to the managed Auth schema, migration 001 defines a narrowly scoped SECURITY INVOKER helper in `directory_private`. It reads the request claims established by the verified Neon Data API JWT and is executable only by `authenticated`. It supports the Data API `request.jwt.claims` JSON claim and the single-claim setting used by the disposable PostgreSQL CI fixtures.

## Ordered migrations

Apply exactly once, in this order, as the database owner:

1. `migrations/001-directory-discovery.sql`
2. `migrations/002-provider-self-service.sql`
3. `migrations/003-provider-input-validation.sql`
4. `migrations/004-listing-reporting.sql`
5. `migrations/005-listing-report-rate-limit.sql`
6. `migrations/006-moderation-rbac-audit.sql`
7. `migrations/007-moderation-audit-admin-read.sql`
8. `migrations/008-directory-fk-index-hardening.sql`
9. `migrations/009-directory-select-policy-consolidation.sql`
10. `migrations/010-directory-private-schema-boundary.sql`

Each file is transactional where its upstream migration was transactional. The index-only hardening file intentionally remains non-transactional-compatible as in the original migration history.

## Validation

The CI workflow creates a disposable PostgreSQL instance, bootstraps a minimal `neon_auth."user"` schema contract, applies all ten migrations, then runs:
- Structural, grants, RLS, and view boundary assertions.
- Two-owner profile/listing isolation.
- Public directory and reporting checks.
- Five-per-24-hour report rate limiting.
- Moderator authorization, atomic moderation, admin-only audit access, and append-only audit checks.
- A postflight assertion that every synthetic identity and business fixture was rolled back.

The disposable PostgreSQL fixture validates SQL compatibility and policy behavior; it is not a replacement for Neon integration tests. The real Neon validation branch must separately prove the Data API's JWT claims, anonymous token, session JWT, grants, and owner isolation before any Production migration is considered. The shared Neon email provider requires OTP verification, so the web UI implements the documented `send-verification-otp` and `verify-email` flow. Signup remains disabled on the validation branch until a controlled email-delivery/browser test is arranged.

## Production gate

No Production migration, signup enablement, Vercel Production variable, deployment, paid upgrade, or branch deletion is authorized by this PR. Production remains on its existing state until the full browser E2E and exact-head evidence gates pass.
