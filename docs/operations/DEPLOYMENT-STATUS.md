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
- Current inspected head: `3a5c0ac9dad6053a275846a28fb274726c64d883`
- State: open, Draft. No merge or Production promotion.
- CI workflows were corrected to fetch `github.event.pull_request.head.sha` rather than relying on the pull-request merge commit.
- Exact-head workflow runs for `3a5c0ac9dad6053a275846a28fb274726c64d883` (all four completed successfully; each fetched and checked out that exact SHA):
  - Governance integrity: `50666101493` — success.
  - Neon BFF validation: `50666101556` — success.
  - Neon database validation: `50666101527` — success on PostgreSQL 17.11 and 18.7.
  - Directory database validation: `50666101483` — success on PostgreSQL 17.11 and 18.7.
- Job logs confirm each workflow fetched and checked out the exact PR head SHA `3a5c0ac9dad6053a275846a28fb274726c64d883`.
- The Neon BFF runtime/security suite passed 22 tests; the live Neon anonymous Auth/Data API smoke check returned HTTP 200 for both allowed public tables.
- The Governance integrity job ran the complete `apps/web/tests/*.test.mjs` suite, including accessibility checks for skip links, label associations, unique IDs, keyboard focus, reduced motion, and report live-region feedback.
- The ten ordered Neon migrations and security/owner-isolation/moderation assertions passed on disposable PostgreSQL 17.11 and 18.7 runners. These are CI regression environments, not Production data.
- The latest Vercel READY Preview deployment is `dpl_z4m56TLsp57gZE75nenYmfg3Jepr`, URL `https://zyntra-core-4cg2ymdit-zyntra.vercel.app`, source SHA `321bf13a9873827379de76fe45d84f450ae5de34`. It includes the current app-code changes, but is not the latest documentation/CI head.
- Vercel reported a build-rate-limit failure for the newer PR head; no Preview deployment has been verified for `3a5c0ac9dad6053a275846a28fb274726c64d883`. No paid upgrade was purchased.

### Live Preview checks — READY deployment SHA `321bf13a9873827379de76fe45d84f450ae5de34`

The Vercel authenticated fetch was performed against the actual deployed URL:
- `GET /` → HTTP 200; Arabic RTL directory page and skip navigation are served.
- `GET /styles.css` → HTTP 200; focus-visible styling, skip-link focus styling, and reduced-motion rules are present.
- `GET /moderation.html` → HTTP 200; skip navigation and main landmark are present.
- `GET /moderation.js` → HTTP 200; moderation note controls have accessible names.
- `GET /api/health` → HTTP 200 with `{"status":"ok"}`.
- The Production custom domain `https://zyntra-core.vercel.app/` returned HTTP 200 for the homepage; this is still the older pre-Neon-BFF Production build.
- `GET /api/directory?table=directory_categories...` → HTTP 200; four live Neon categories.
- `GET /api/directory?table=directory_listings...` → HTTP 200; empty array.
- `GET /api/neon-auth?action=session` without a cookie → HTTP 200; `{"user":null}`.
- `GET /api/neon-data?table=my_provider_profiles...` without a cookie → HTTP 401.
- No browser-driven visual or interaction test was performed. The Browser Use service refused to start because its project has insufficient credits. HTTP/source checks are not represented as browser E2E.

## Vercel environment separation

The inspected project environment-variable metadata showed:
- `NEON_AUTH_BASE_URL` and `NEON_DATA_API_URL` scoped to Preview for `release/neon-bff-candidate`.
- The same two keys also exist for the earlier `feat/neon-bff-migration` Preview branch.
- The legacy Supabase variables remain scoped to Preview for `feat/secure-http-only-bff`.
- No Neon Production-target variables were present in the inspected list (`hiddenProductionEnvCount: 0`).

Values were not decrypted or copied into this document. Keep all credentials out of source control, browser code, issue comments, and documentation.

## Health check

The candidate source exposes `GET /api/health` through `apps/web/api/health.js`. It checks server-side Neon configuration, obtains an anonymous token, and performs a bounded public-category query with a four-second timeout. It returns only `ok` or `not_ready` with `Cache-Control: no-store`. A real HTTP check returned `200 {"status":"ok"}` on Preview deployment `dpl_z4m56TLsp57gZE75nenYmfg3Jepr` (SHA `321bf13a9873827379de76fe45d84f450ae5de34`). No external uptime monitor, alert routing, on-call owner, or incident paging integration is configured.

## Release blockers

1. Real mailbox OTP delivery and verification remain unproven. Neon Auth uses the shared Neon sender `auth@mail.myneon.app`; no recipient address has been supplied for a real delivery check.
2. Signup remains disabled on both inspected Neon branches. Do not enable public signup before a real mailbox test and browser E2E.
3. There are zero Auth users on Production and the validation branch; no real provider profiles, service listings, moderator roles, or reports exist. The product has no real provider supply yet.
4. Browser E2E for signup, OTP, login, session continuity, logout, provider writes, reports, and moderation is not complete. Browser Use credits are currently insufficient.
5. Apply the reviewed migrations to the dedicated Neon Production branch only after the real authentication and authorization journeys pass; then verify schema, grants, RLS, and views.
6. Set Vercel Production Neon environment variables only after the Production database is ready; no such variables are currently configured.
7. Disable localhost origins on Production Auth — completed and read back as false.
8. Configure real monitoring, alert ownership, backup/restore, incident response, and rollback evidence.
9. Obtain a READY Vercel Preview deployment for the current PR head; current deployment automation hit the Hobby build-rate limit. No paid upgrade has been authorized.
10. Keep PR #20 Draft and do not merge/promote until the above blockers have evidence.

## Real-environment verification — 2026-12-20

- Production Neon branch `main`: PostgreSQL 17.12; no `directory_private.service_categories` table and no `public.directory_listings` view. Only Neon Auth system tables exist. No application migrations were run.
- Isolated Neon validation branch `neon-migration-live-validation`: PostgreSQL 17.12; six private tables and five public views exist. Direct read-only row counts: 4 categories, 0 provider profiles, 0 listings, 0 moderator roles, 0 reports, 0 audit rows.
- Auth user counts are zero on both the validation and Production branches.
- On the validation branch, live grants confirm anonymous and authenticated roles cannot SELECT private base provider tables; anonymous can SELECT the public listings view; authenticated can SELECT the owner-scoped profile view and execute the report-submission RPC; anonymous cannot execute the report RPC.
- Production Neon Auth `allow_localhost` was changed from true to false and read back as false. Public signup remains disabled; OTP verification is required; trusted origin is `https://zyntra-core.vercel.app`.
- Neon Auth shared email sender is configured, but delivery to a real inbox is not proven. The test-email tool requires an address supplied by the user.
- The Vercel Preview deployment's actual health endpoint and public/private API responses were checked live as detailed above.
- The new source-level accessibility regression suite passed on exact PR head CI. No screen-reader, keyboard-only, or visual browser audit is claimed.

## Operational limits

- Vercel team is on the Hobby plan. The runtime-log API rejected a one-hour query because the plan's retention window is shorter than the requested range; this is not evidence that logs contain no errors.
- A one-day runtime error query returned no clustered runtime errors at inspection time.
- A successful Vercel build proves deployment/build success only; it does not prove the application journeys or database write paths.
- Keep PR #20 Draft and do not merge or promote it until all mandatory release blockers above have evidence.
