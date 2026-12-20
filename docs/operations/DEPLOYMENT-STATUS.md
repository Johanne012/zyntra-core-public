# ZYNTRA deployment and database status

Last live inspection: 2026-12-20 (UTC). This record distinguishes Production from the Neon candidate Preview. Reconcile this file against the exact-head CI and live Neon checks below before every release decision.

## Current Production deployment — unchanged

- Vercel project: `zyntra-core`
- Vercel project ID: `prj_8yp6XvtrTemeqWHKIQG1W1Gwdw8n`
- Team: `ZYNTRA` (Hobby)
- Repository: `Johanne012/zyntra-core-public`
- Root directory: `apps/web`
- Production branch: `main`
- Production deployment: `dpl_GZsbUtyF2mnB8R49MwPMYVuc2N2a`
- Production source SHA: `b06e779049aa43e0885ecb1701047c3fd1ea1ae8`
- Deployment state: `READY`
- Production alias: https://zyntra-core.vercel.app
- Vercel SSO protection: enabled for deployments except custom domains.

This is still the pre-Neon-BFF main build. It is not the new Neon candidate. No Production deployment has been promoted from PR #20.

## Neon project state

A dedicated Neon project named `ZYNTRA Production` exists:

- Project ID: `crimson-brook-13724245`
- Region: `aws-eu-central-1`
- PostgreSQL: 17
- Default branch: `main` (`br-holy-rain-bhuurnx2`)

The default branch currently contains the Neon Auth system schema only; the application directory schema, six private directory tables, and public directory views are **not** present there. Neon Auth is provisioned on this branch. Email/password auth is enabled, public signup remains disabled, email OTP verification is required, localhost origins have now been disabled, and the only trusted origin is the Production Vercel domain. The application BFF is not configured for Vercel Production. The Neon shared email sender is configured, but no real recipient delivery or mailbox OTP verification has been proven. Do not treat this branch as a ready application database or enable signup.

## Isolated Neon validation branch

The ten versioned migrations in `database/neon/migrations/001–010` were applied and validated on:

- Branch: `neon-migration-live-validation`
- Branch ID: `br-holy-unit-bh9xebmo`
- Database: `zyntra`
- PostgreSQL: 17

Observed objects:
- Six private tables in `directory_private`: provider profiles, service listings, categories, moderator roles, reports, and moderation audit log.
- Five public views: `directory_categories`, `directory_listings`, `my_provider_profiles`, `my_service_listings`, and `my_listing_reports`.
- Four directory categories.
- No real users, provider profiles, listings, reports, moderator assignments, or audit records. A direct read-only query on 2026-12-20 returned 4 categories and zero provider profiles, listings, moderator roles, and reports.

Other isolated validation branches remain present. Do not delete or repurpose them without a separate cleanup decision.

## PR #20 — Neon BFF release candidate

- PR: https://github.com/Johanne012/zyntra-core-public/pull/20
- Branch: `release/neon-bff-candidate`
- Base: `main`
- Last previously fully validated application/database SHA: `922d42833d04f0c675749989ec1e9db7cd60e82f`
- Exact-head CI on that SHA:
  - Governance integrity: `50662452171` — success.
  - Neon BFF validation: `50662452267` — success.
  - Neon database validation: `50662452274` — success.
  - Directory database validation: `50662452224` — success, PostgreSQL 17.11 and 18.7.
- Current inspected PR head: `2bf30605f0d6ec04a6dd9a0e319c76815b752feb` (PR #20 remains Draft/open).
- Exact-head runs started for this head: Governance `50665498708` — success; Neon BFF `50665498677` — success; Neon DB `50665498698` — PostgreSQL 18.7 success and PostgreSQL 17.11 still running at last poll; Directory DB `50665498683` — PostgreSQL 18.7 success and PostgreSQL 17.11 still running at last poll.
- The latest source changes include central design tokens, skip navigation, visible keyboard focus, reduced-motion handling, explicit label/control associations for listing reports, polite live feedback, and source-level accessibility regression tests.
- No Vercel deployment record was found yet for the current exact head at the last check. The earlier Preview deployment must not be treated as deployment evidence for this newer SHA.

### Live Preview checks performed

On the candidate Preview origin:
- `GET /` → HTTP 200; Arabic RTL page and provider workflows are rendered.
- `GET /api/directory?table=directory_categories&select=*` → HTTP 200; four categories.
- `GET /api/directory?table=directory_listings&select=*` → HTTP 200; empty array.
- `GET /api/neon-auth?action=session` without a cookie → HTTP 200; `{"user":null}`.
- `GET /api/neon-data?table=my_provider_profiles&select=*` without a cookie → HTTP 401.
- Requesting a non-allowlisted public table → HTTP 404.
- `/health` is not an implemented route and returns HTTP 404; do not use it as a health signal.

These are direct HTTP checks, not browser E2E. No successful signup, OTP delivery, login, session refresh, provider write, report submission, or moderator action is claimed.

## Vercel environment separation

The inspected project environment-variable metadata showed:
- `NEON_AUTH_BASE_URL` and `NEON_DATA_API_URL` scoped to Preview for `release/neon-bff-candidate`.
- The same two keys also exist for the earlier `feat/neon-bff-migration` Preview branch.
- The legacy Supabase variables remain scoped to Preview for `feat/secure-http-only-bff`.
- No Neon Production-target variables were present in the inspected list.

Values were not decrypted or copied into this document. Keep all credentials out of source control, browser code, issue comments, and documentation.

## Health check

The candidate source contains `GET /api/health`, implemented by `apps/web/api/health.js`. It verifies that Neon server configuration is present, obtains a server-side anonymous token, and performs a bounded public-category query with a four-second timeout. It returns only a generic `ok` or `not_ready` status with `Cache-Control: no-store`; no credentials or infrastructure details are returned. The source exists, but a successful HTTP response on the current exact Preview deployment has not yet been verified. No external monitor, alert routing, on-call owner, or incident paging integration is currently configured.

## Release blockers

1. Complete real browser E2E for signup, real mailbox OTP delivery and verification, login, session continuity/refresh, logout, provider profile/listing writes, reports, and moderator actions.
2. Provision test identities and moderator/admin roles through a controlled process; validate authorization with real sessions.
3. Seed a small, permissioned pilot dataset; the current validation branch has no real provider supply.
4. Apply the ten reviewed migrations to the dedicated Neon Production branch only after the candidate E2E and database gates pass; then verify schema, grants, RLS, and public views.
5. Set Vercel Production environment variables only after the Production database is verified; verify the exact production origin and Auth trusted-origin policy.
6. Disable localhost origins on the Production Auth branch before real-user activation.
7. Define tested monitoring, alert ownership, backup/restore, incident response, and rollback evidence.
8. Re-run all required CI workflows on the final candidate SHA and confirm the corresponding Preview deployment is READY.


## Real-environment verification — 2026-12-20 follow-up

- Production Neon branch `main` was queried read-only: PostgreSQL 17.12; the `directory_private.service_categories` table and `public.directory_listings` view are absent. Only Neon Auth system tables exist. No production application migrations were run.
- Isolated validation branch `neon-migration-live-validation` was queried read-only: PostgreSQL 17.12; all six directory private tables and five public views exist. Live row counts: four categories, zero provider profiles, zero listings, zero moderator roles, zero reports.
- Production Neon Auth was read and its `allow_localhost` setting was changed from true to false. A subsequent read confirmed false. Production signup remains disabled; email verification remains required; the only trusted origin remains `https://zyntra-core.vercel.app`.
- Neon Auth uses the shared Neon sender `auth@mail.myneon.app`. This is configuration evidence only; no real mailbox delivery or OTP verification is claimed. The test-email tool requires an explicitly user-supplied recipient address, which has not been provided.
- Browser Use could not run because the connected Browser Use project reported insufficient credits. No browser E2E or visual accessibility audit is claimed.
- The exact-head accessibility source regression test was added at `apps/web/tests/accessibility-source.test.mjs`. It checks unique IDs, static label targets, skip navigation, dynamic report labels/live region, moderation note accessible names, focus visibility, and reduced-motion support. This is a source regression check, not a substitute for assistive-technology or browser testing.
- The current Preview URL is not considered verified for the current head until Vercel reports a deployment for SHA `2bf30605f0d6ec04a6dd9a0e319c76815b752feb` and the deployment is checked directly.

## Operational limits

- Vercel team is on the Hobby plan. The runtime-log API rejected a one-hour query because the plan's retention window is shorter than the requested range; this is not evidence that logs contain no errors.
- A one-day runtime error query returned no clustered runtime errors at inspection time.
- A successful Vercel build proves deployment/build success only; it does not prove the application journeys or database write paths.
- Keep PR #20 Draft and do not merge or promote it until all mandatory release blockers above have evidence.
