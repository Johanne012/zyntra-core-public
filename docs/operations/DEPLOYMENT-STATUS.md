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

PR #16 is not merged. Its current head is `0c6b489fb3ee28cfd3b7c962a28ea3493b5d9bfb`. GitHub Actions run `50423349907` (job `155578794813`) completed successfully on that exact SHA. The job completed the exact-commit fetch, JavaScript validation including `node --test apps/web/tests/*.test.mjs`, and required governance/security artifact checks. Vercel preview deployment `dpl_Gw6RkBdAsT5N82ZyXhh2NJCXYoup` is READY for the same SHA at `https://zyntra-core-h9uq59wzl-zyntra.vercel.app`. Preview browser integration remains unverified because deployment protection blocks unauthenticated inspection. No protection bypass was created and no SSO settings were changed.

## Supabase project separation

Two Supabase projects are visible in the connected organization:

1. `ZYNTRA Staging` — ref `vsyoxjdjojmyopiwpovf`, ACTIVE_HEALTHY. This is the project hardcoded in `apps/web/config.js` at the current PR #16 head.
2. `ZYNTRA business` — ref `ijbmdftluptwnglryaqx`, ACTIVE_HEALTHY. This is a separate existing project with a different schema: legacy `zyntra_orders`, organization, payment, ledger, provider-route, and agent tables. It does not contain the directory schema/migrations required by this application and MUST NOT be substituted as the directory production backend.

The Vercel project currently has no configured environment variables, including no hidden production variables. Therefore both the current production deployment and the PR preview use the Staging Supabase configuration from the static app config. Do not merge/deploy PR #16 to production until a dedicated production directory backend is identified and a safe configuration split is implemented.

## Release blockers

1. Select or provision a production Supabase project specifically for this directory application. Do not reuse the unrelated `ZYNTRA business` database.
2. Apply and verify the directory migrations in the production project only after confirming the target project and release plan. No production migration has been run.
3. Configure and verify Supabase Auth Site URL and allowed redirect URLs for the intended production origin and preview origin. The connected Supabase tools do not expose the current Auth URL allowlist.
4. Verify the Supabase Data API exposed-schema setting. SQL role grants do not reveal the Dashboard setting; `directory_private` must remain non-exposed.
5. Perform real browser integration for signup/email confirmation, login, refresh rotation, logout, and moderator/admin flows. Existing runtime tests use controlled fetch mocks.
6. Define the intended Vercel access boundary (public directory vs protected preview/internal moderation). Do not weaken deployment protection as a shortcut.

## Verified controls on Staging

- Supabase Staging project is ACTIVE_HEALTHY.
- Security advisors returned no lints at the last check.
- `anon` has no USAGE on `directory_private`; direct table grants for `anon`/`authenticated` in that schema were not present.
- Account owners can create drafts and request review; they cannot publish their own profiles or listings.
- Reports are authenticated-only, private to their reporter, exclude self-reporting, reject duplicate open reports, and enforce five reports per account per rolling 24 hours.
- Moderation queue and status-change RPCs enforce moderator roles in the database; audit reads enforce admin roles.
- Repository main protection ruleset is active.
- Governance integrity CI runs on pushes and pull requests; current PR head CI passed on its exact SHA.

This record describes observed state, not a production-readiness certification. No production database, auth configuration, or deployment was changed during this review.
