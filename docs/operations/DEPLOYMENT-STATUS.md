# ZYNTRA deployment status

Last checked: 2026-12-20

## Current Vercel deployment

- Project: `zyntra-core`
- Project ID: `prj_8yp6XvtrTemeqWHKIQG1W1Gwdw8n`
- Team: `ZYNTRA` (Hobby)
- Repository: `Johanne012/zyntra-core-public`
- Root directory: `apps/web`
- Production branch: `main`
- Current production deployment: `dpl_GZsbUtyF2mnB8R49MwPMYVuc2N2a`
- Production source SHA: `b06e779049aa43e0885ecb1701047c3fd1ea1ae8`
- Production state: `READY`
- Production alias: https://zyntra-core.vercel.app
- Region: `iad1`
- Vercel SSO protection: enabled for all deployments except custom domains; password protection is disabled.

The current production deployment is the `main` build at `b06e779`. It still uses the pre-BFF static Staging configuration. No Production Supabase environment variables exist. Do not promote the Preview deployment or merge PR #16 into `main` until a dedicated Production backend is provisioned and verified; the new code intentionally fails closed with HTTP 503 when Production configuration is absent. The current production target is SSO-protected and is not a public launch.

## PR #16 — environment-specific BFF

- Branch: `feat/secure-http-only-bff`
- Latest fully tested application/database head before this documentation refresh: `e6b4b805eb8d66988d0bbd1f34809e43aa0cce0b`.
- GitHub Actions run #255: `50593539549`, job `governance-integrity` — success.
- Directory database validation run #4: `50593539540` — PostgreSQL 17.11 and 18.7 both passed on the exact same head.
- The database workflow applies the ordered directory schema/migrations to disposable PostgreSQL, creates a test-only minimal Supabase Auth contract, and runs structural security/grant/RLS/policy/index assertions, moderator authorization, audit immutability, atomic moderation workflow, two-owner profile/listing isolation, five-per-24-hour report-limit behavior, and rollback checks. This proves PostgreSQL behavior; it does not claim live Supabase Auth, Data API configuration, email delivery, or browser E2E.
- Vercel preview deployment for that tested head: `dpl_8VDHgjVv9e8evCXfnQ8khHhPXjZN` — `READY`.
- Tested-head Preview URL: https://zyntra-core-os4oaszhh-zyntra.vercel.app (branch alias: https://zyntra-core-git-feat-secure-http-only-bff-zyntra.vercel.app).
- This status update is documentation-only; check PR #16 and the branch alias for the newest documentation commit/deployment.
- PR #16 remains open and unmerged because Production has no dedicated database or Production environment variables.

The code now reads `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` from deployment environment variables. The browser receives only those public values through same-origin `/api/config`; BFF functions use the same environment values server-side. Missing or malformed configuration fails closed with HTTP 503. Public discovery sends the publishable key in the `apikey` header only; authenticated BFF requests send the user's access token in `Authorization`.

Vercel has these two environment variables scoped only to Preview for branch `feat/secure-http-only-bff`:
- `SUPABASE_URL` → ZYNTRA Staging API URL.
- `SUPABASE_PUBLISHABLE_KEY` → ZYNTRA Staging publishable key (encrypted in Vercel).

There are no Production-target environment variables configured. The latest branch preview was deployed after the Preview variables were created. No production variables, deployment, domain, SSO, or protection settings were changed.

Preview browser integration remains UNVERIFIED: the Browser Use service returned an insufficient-credits error. No shareable protection bypass was created. The preview deployment being READY proves a successful Vercel build/deploy, not successful signup or database round-trips.

## Supabase project separation and database state

The connected Supabase organization is on the Free plan and currently has two ACTIVE_HEALTHY projects:

1. `ZYNTRA Staging` — ref `vsyoxjdjojmyopiwpovf`, region `eu-central-1`. This is the real Staging backend used only by the protected feature-branch preview.
2. `ZYNTRA business` — ref `ijbmdftluptwnglryaqx`, region `eu-central-1`. This is a separate legacy project with orders, organizations, payments, ledger, provider routing, and agents. It does not contain the directory schema and MUST NOT be repurposed as this app's Production database.

The Staging project contains the directory tables under `directory_private`, public field-limited views/RPCs, and four seeded service categories. At the last inspection it had zero Auth users and zero provider profiles, service listings, reports, moderator roles, or audit records. It also contains an older unrelated `core` schema and earlier session migrations; these were not deleted because their ownership/dependencies are not established.

Staging checks are complete. The latest Supabase Issues query reported no security or health findings and only five informational unused-index notices (including indexes in the unrelated `core` schema). The previously observed duplicate authenticated SELECT policies and two unindexed foreign keys were addressed by the hardening migrations now applied to Staging and recorded on `main`. Do not drop unused indexes without representative workload evidence.

The Data API exposed-schema setting remains UNVERIFIED; SQL role/schema grants do not reveal the Dashboard setting. `directory_private` must remain non-exposed.

## Release blockers

1. Create a dedicated, clean Production Supabase project for this directory application. The existing Staging schema is reusable as the source for versioned migrations; the unrelated `ZYNTRA business` project is not. No new project has been created yet.
2. The only connected Supabase organization is on the Free plan and already has two active projects. Confirm the target organization and obtain the exact project cost/plan requirements before provisioning. Do not pause or delete either existing project to make room.
3. Apply the reviewed directory schema and ordered change scripts to Production through migrations; verify table/view/function counts, RLS, grants, indexes, and Supabase issues before directing production traffic.
4. Add Production-target `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` values in Vercel only after the Production project is healthy and verified. The new code intentionally returns 503 if Production variables are absent.
5. Configure and verify Supabase Auth Site URL and allowed redirect URLs for the real production origin and preview origin. The available Supabase connector does not expose the current Auth URL allowlist.
6. Verify the Data API exposed-schema setting and perform real browser/API integration for signup/email delivery/confirmation, login, refresh rotation, logout, provider draft creation, report submission, and moderation.
7. No real moderator/admin Auth users or role assignments exist. The moderation UI is present, but privileged actions are not operational until a real operator account is provisioned securely.
8. Complete a real browser/API integration pass for signup, email confirmation, login, refresh rotation, logout, provider draft creation, reporting, and moderator authorization before public release. The available browser test service previously returned an insufficient-credits error; no browser E2E claim is made.

## Verified controls on Staging

- Supabase Staging project is ACTIVE_HEALTHY (PostgreSQL 17.11); all 19 recorded migrations are applied.
- Directory base tables have RLS enabled and are held in `directory_private`; public views expose a limited set of fields.
- A live read-only SQL check returned `anon_schema_usage=false`, `authenticated_schema_usage=true`, `anon_profile_select=false`, and `authenticated_profile_select=false` for the base table.
- The PostgREST exposed-schema setting returned NULL and remains UNVERIFIED; SQL grants do not prove the Dashboard/Data API exposed-schema configuration.
- Account owners can create drafts and request review; they cannot publish their own profiles or listings.
- Reports are authenticated-only, private to their reporter, exclude self-reporting, reject duplicate open reports, and enforce five reports per account per rolling 24 hours.
- Moderation queue and status-change RPCs enforce moderator roles in the database; audit reads enforce admin roles.
- Staging currently has zero Auth users, zero moderator roles, zero provider profiles, and zero service listings. Four service categories are seeded. No moderator/admin account is provisioned.
- The connected Supabase organization is on the Free plan and has exactly two active projects: `ZYNTRA Staging` and the unrelated legacy `ZYNTRA business`. Do not repurpose or pause either project. A dedicated Production project requires an organization/plan cost decision.
- PR #16 remains open and unmerged; no new Production migration, Production environment variable, or Production deployment from this PR has been made. No moderator/admin role assignment or SSO/protection change has been made.

This record describes observed state, not a production-readiness certification.
