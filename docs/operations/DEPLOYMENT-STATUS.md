# ZYNTRA deployment status

Last checked: 2026-12-18

## Current deployment

- Vercel project: `zyntra-core`
- Project ID: `prj_8yp6XvtrTemeqWHKIQG1W1Gwdw8n`
- Team: `ZYNTRA` (Hobby)
- Repository: `Johanne012/zyntra-core-public`
- Root directory: `apps/web`
- Production branch: `main`
- Deployment ID: `dpl_9vkLYQxZUQEtsgHUYCCGdvtgKo7p`
- Deployment commit: `2e2ef5bb0f2eabc975b3a84f2f42cee91c7880ea`
- Deployment state: `READY`
- Deployment target: `production`
- Default URL: https://zyntra-core.vercel.app
- Build URL: https://zyntra-core-gfod33dnf-zyntra.vercel.app
- Region: `iad1`

## Access boundary

Vercel project settings report SSO protection enabled for all deployments except custom domains. No custom domain is configured. This is therefore a team-protected deployment, not a public launch. Do not attach a public custom domain or disable SSO as part of routine development.

## Release blockers

1. Supabase Auth Site URL and allowed redirect URLs have not been independently read or configured through the available connector. Set and verify them against the intended application origin before allowing real account registration.
2. The browser account flow has not been end-to-end tested with a real email. Email confirmation behavior remains dependent on the Supabase Auth project settings.
3. Browser SDK session persistence is an MVP compromise. Before public production release, move authentication to a server/BFF with secure HttpOnly cookies, add a restrictive Content Security Policy, and run browser-based security tests.
4. No real provider listings exist yet. The directory should remain empty until genuine provider submissions are received and reviewed.
5. Reporting intake is live in Staging, but moderation queue operations and notifications are not automated.

## Verified controls

- Supabase Staging security advisors returned no lints at the last check.
- Anonymous access to account-management and report-management views is denied.
- Account owners can create drafts and request review; they cannot publish their own profiles or listings.
- Reports are authenticated-only, private to their reporter, exclude self-reporting, reject duplicate open reports, and enforce five reports per account per rolling 24 hours.
- The exact deployment commit passed repository CI run `50377804466` (job `155421494788`).

This record describes observed platform state at the time checked. It is not a certification or a claim that the product is production-ready.
