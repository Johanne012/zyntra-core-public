# ZYNTRA deployment status

Last checked: 2026-12-18

## Current deployment

- Vercel project: `zyntra-core`
- Project ID: `prj_8yp6XvtrTemeqWHKIQG1W1Gwdw8n`
- Team: `ZYNTRA` (Hobby)
- Repository: `Johanne012/zyntra-core-public`
- Root directory: `apps/web`
- Production branch: `main`
- Source commit on main at last check: `571eab861a0451a52617a979e5a230d2b50302af`
- Deployment state: `READY`
- Deployment target: `production`
- Default URL: https://zyntra-core.vercel.app
- Region: `iad1`

## Access boundary (observed)

Vercel project settings previously reported SSO protection for deployments. Independent observation on 2026-12-18 shows the production URL (`https://zyntra-core.vercel.app`) returns HTTP 200 and serves the public directory UI without an interactive SSO challenge.

This means either:
1. SSO protection is not currently enforced on the default production hostname, or
2. Protection applies only to certain paths / preview deployments / the Vercel dashboard.

**Action required:** Verify Protection settings in the Vercel project dashboard and either re-enable SSO for all traffic or explicitly document that the current deployment is intentionally public while remaining behind remaining Auth and moderation gates.

Do not attach a public custom domain until Auth redirects, email confirmation, moderation queue, and session hardening are closed.

## Release blockers

1. Supabase Auth Site URL and allowed redirect URLs have not been independently read or configured through the available connector. Set and verify them against the intended application origin before allowing real account registration.
2. The browser account flow has not been end-to-end tested with a real email. Email confirmation behavior remains dependent on the Supabase Auth project settings.
3. HttpOnly BFF and restrictive CSP are implemented on PR #16 and its Vercel preview is READY. CI passes on the exact PR head `72271ad66180977d0a16a9c6b69fc869efbe5b16`; real signup, email confirmation, login, refresh rotation, logout, and role-based UI flows remain unverified because browser integration testing could not run.
4. Supabase Data API exposed-schema configuration remains UNVERIFIED; the connected Supabase tools do not expose this setting. Compensating Staging hardening is PROVEN: `anon` has no `USAGE` on `directory_private`, authenticated retains it only for guarded RPC wrappers, internal tables grant no direct API privileges, and SQL boundary assertions pass. Verify the exposed-schema list in Supabase Data API settings before assigning moderator/admin roles.
5. No real provider listings or moderator/admin assignments exist yet. The directory should remain empty until genuine provider submissions are received and reviewed.
6. The bilingual moderation workspace is implemented on PR #16 preview at `/moderation.html`; it is not in production until the PR is merged. Queue and action RPCs enforce moderator role in the database; audit reads enforce admin role.
7. Clarify and enforce the intended Vercel access boundary (SSO vs public).

## Verified controls

- Supabase Staging security advisors returned no lints at the last check.
- Anonymous access to account-management and report-management views is denied.
- Account owners can create drafts and request review; they cannot publish their own profiles or listings.
- Reports are authenticated-only, private to their reporter, exclude self-reporting, reject duplicate open reports, and enforce five reports per account per rolling 24 hours.
- Repository branch protection (`protect-main` ruleset) is active on `main`.
- Governance integrity CI runs on push to main and (after the fetch reliability fix) on pull requests.

This record describes observed platform state at the time checked. It is not a certification or a claim that the product is production-ready.
