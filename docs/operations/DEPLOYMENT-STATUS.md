# ZYNTRA deployment status

Last checked: 2026-12-19

## Current Vercel deployment

- Project: `zyntra-core`
- Project ID: `prj_8yp6XvtrTemeqWHKIQG1W1Gwdw8n`
- Team: `ZYNTRA` (Hobby)
- Repository: `Johanne012/zyntra-core-public`
- Root directory: `apps/web`
- Production branch: `main`
- Current production deployment: `dpl_D6dH9YEFJ4UzqmtoZjEtbJJZZdwb`
- Production source SHA: `571eab861a0451a52617a979e5a230d2b50302af`
- Production state: `READY`
- Production alias: https://zyntra-core.vercel.app
- Region: `iad1`

The current production deployment is still the older `main` build, which contains a hardcoded Staging Supabase configuration. It has not been changed by PR #16. Do not treat this as a production-ready data boundary.

## PR #16 — environment-specific BFF

- Branch: `feat/secure-http-only-bff`
- Latest head: `6cca1fc680eaa551192067c91754f74cf94a0ca3`
- GitHub Actions run: `50438768316`
- Job: `155629703050`
- Result: success on the exact latest head; JavaScript syntax checks, Node runtime/security tests, and required governance/database artifact checks passed.
- Vercel preview deployment: `dpl_2Svq5Aouvq8o296Dx52RG3DDoMhR`
- Preview state: `READY`
- Preview URL: https://zyntra-core-px9yi9u0o-zyntra.vercel.app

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

Staging security checks were complete and reported no security-category findings. The performance checks reported:
- Two overlapping permissive SELECT policy pairs on provider profiles and service listings.
- Two unindexed foreign keys (`listing_reports.reviewed_by`, `provider_profiles.owner_user_id`).
- Three unused-index notices, including one in the unrelated `core` schema. These are not grounds for deleting indexes without workload evidence.

The Data API exposed-schema setting remains UNVERIFIED; SQL role/schema grants do not reveal the Dashboard setting. `directory_private` must remain non-exposed.

## Release blockers

1. Create a dedicated, clean Production Supabase project for this directory application. The existing Staging schema is reusable as the source for versioned migrations; the unrelated `ZYNTRA business` project is not. No new project has been created yet.
2. The only connected Supabase organization is on the Free plan and already has two active projects. Confirm the target organization and obtain the exact project cost/plan requirements before provisioning. Do not pause or delete either existing project to make room.
3. Apply the reviewed directory schema and ordered change scripts to Production through migrations; verify table/view/function counts, RLS, grants, indexes, and Supabase issues before directing production traffic.
4. Add Production-target `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` values in Vercel only after the Production project is healthy and verified. The new code intentionally returns 503 if Production variables are absent.
5. Configure and verify Supabase Auth Site URL and allowed redirect URLs for the real production origin and preview origin. The available Supabase connector does not expose the current Auth URL allowlist.
6. Verify the Data API exposed-schema setting and perform real browser/API integration for signup/email delivery/confirmation, login, refresh rotation, logout, provider draft creation, report submission, and moderation.
7. No real moderator/admin Auth users or role assignments exist. The moderation UI is present, but privileged actions are not operational until a real operator account is provisioned securely.
8. Define the intended Vercel access boundary (public directory vs protected preview/internal moderation). Do not weaken deployment protection as a shortcut.

## Verified controls on Staging

- Supabase Staging project is ACTIVE_HEALTHY.
- Directory base tables have RLS enabled and are held in `directory_private`; public views expose a limited set of fields.
- `anon` has no USAGE on `directory_private`; direct table grants for `anon`/`authenticated` in that schema were not present at the last grant inspection.
- Account owners can create drafts and request review; they cannot publish their own profiles or listings.
- Reports are authenticated-only, private to their reporter, exclude self-reporting, reject duplicate open reports, and enforce five reports per account per rolling 24 hours.
- Moderation queue and status-change RPCs enforce moderator roles in the database; audit reads enforce admin roles.
- PR #16 remains open and unmerged; no production migration, production configuration change, production deployment, or moderator/admin role assignment has been made.

This record describes observed state, not a production-readiness certification.
