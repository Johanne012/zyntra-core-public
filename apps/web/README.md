# ZYNTRA Directory Web

Dependency-light, mobile-first directory UI connected to the dedicated Supabase Staging project.

- Static HTML, CSS and browser JavaScript.
- Public discovery reads only field-limited public directory views.
- Account UI loads the pinned official `@supabase/supabase-js@2.120.1` ESM build from jsDelivr.
- Uses only the Supabase publishable key in `config.js`. Never put a service-role or secret key in browser code.
- Auth sessions are persisted by supabase-js in browser storage. This is an MVP tradeoff; before production, prefer a server-rendered/BFF session design with secure, HttpOnly cookies and a restrictive CSP.
- Email confirmation remains controlled by Supabase Auth project settings. Do not disable it for convenience. Before deployment, set the Auth Site URL and allowed redirect URLs to the actual application origin; this repository has no public deployment URL yet.
- Arabic RTL and English LTR are supported.

## Provider self-service
- Email/password sign-up and sign-in.
- Owner-only provider profile creation/editing through `public.my_provider_profiles`.
- Owner-only listing draft creation through `public.my_service_listings`.
- New profiles and listings remain drafts. Browser users cannot publish, verify, suspend, or remove content.
- Public discovery reads only published profiles and listings.

## Limits
No payments, wallets, escrow, messaging, reviews, or identity verification. Contact handoff, moderation operations, account deletion and recovery UX remain follow-up work.

A Vercel deployment exists on the protected production target and requires the team's SSO; it is not a public launch. Supabase Auth Site URL and redirect allow-list still need configuration and verification before real signup can be considered ready. See `docs/operations/DEPLOYMENT-STATUS.md`.

The config points to ZYNTRA Staging, not the business database or production. Serve over HTTP(S), not `file://`.

## Reporting and safety
- Signed-in users can report published listings using a limited reason taxonomy.
- Reports are private; reporters can read only their own submissions.
- A reporter cannot report their own listing; one open/in-review report per reporter per listing is enforced by a database unique index.
- Database-side rate limit: at most five reports per account in a rolling 24-hour window.
- Report status and resolution fields are not exposed to users. Moderation review remains an internal operational process; a report is not itself proof of wrongdoing.
