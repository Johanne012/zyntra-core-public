# ZYNTRA deployment and database status

Last live inspection: 2026-12-20 (UTC). This record distinguishes the current Production deployment from the Neon candidate Preview.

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

The default branch currently contains the Neon Auth system schema only; the application directory schema, six private directory tables, and public directory views are **not** present there. Neon Auth is provisioned on this branch, but signup is disabled, email OTP is required, localhost origins are currently allowed, and the only trusted origin observed is the Production Vercel domain. The application BFF is not configured for Vercel Production. Do not treat this branch as a ready application database or enable signup.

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
- No real users, provider profiles, listings, reports, moderator assignments, or audit records.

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
- The follow-up documentation and design-token changes are on the same PR branch. Their new head must receive its own CI results before those changes are considered validated.
- The latest inspected Preview build for the updated branch was still building at the time of this record; the earlier candidate deployment was READY.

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

The candidate now exposes `GET /health` through a same-origin readiness function. It verifies that Neon server configuration is present, obtains a server-side anonymous token, and performs a bounded public-category query. It returns only a generic `ok` or `not_ready` status with `Cache-Control: no-store`; no credentials or infrastructure details are returned. This endpoint can be polled by an external uptime monitor. No external monitor, alert routing, on-call owner, or incident paging integration is currently configured.

## Release blockers

1. Complete real browser E2E for signup, real mailbox OTP delivery and verification, login, session continuity/refresh, logout, provider profile/listing writes, reports, and moderator actions.
2. Provision test identities and moderator/admin roles through a controlled process; validate authorization with real sessions.
3. Seed a small, permissioned pilot dataset; the current validation branch has no real provider supply.
4. Apply the ten reviewed migrations to the dedicated Neon Production branch only after the candidate E2E and database gates pass; then verify schema, grants, RLS, and public views.
5. Set Vercel Production environment variables only after the Production database is verified; verify the exact production origin and Auth trusted-origin policy.
6. Disable localhost origins on the Production Auth branch before real-user activation.
7. Define tested monitoring, alert ownership, backup/restore, incident response, and rollback evidence.
8. Re-run all required CI workflows on the final candidate SHA and confirm the corresponding Preview deployment is READY.

## Operational limits

- Vercel team is on the Hobby plan. The runtime-log API rejected a one-hour query because the plan's retention window is shorter than the requested range; this is not evidence that logs contain no errors.
- A one-day runtime error query returned no clustered runtime errors at inspection time.
- A successful Vercel build proves deployment/build success only; it does not prove the application journeys or database write paths.
- Keep PR #20 Draft and do not merge or promote it until all mandatory release blockers above have evidence.
