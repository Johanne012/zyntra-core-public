# ZYNTRA Directory Web

Dependency-light, mobile-first directory UI connected to a Supabase project selected by the deployment environment.

- Static HTML, CSS and browser JavaScript.
- Public discovery reads only field-limited public directory views.
- Account, profile, listing, and moderation operations use same-origin serverless BFF endpoints. Session tokens are held in Secure, HttpOnly, SameSite=Lax cookies; browser storage is not used for auth tokens.
- `/api/config` serves only the environment's Supabase URL and publishable key. The server reads `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` from Vercel environment variables; no service-role or secret key is accepted or exposed.
- Configure separate Vercel values for Preview and Production. The protected feature-branch Preview is scoped to the Staging Supabase project. Production must point to a separate Production Supabase project; there is no fallback to Staging.
- Email confirmation remains controlled by Supabase Auth project settings. Set the Auth Site URL and allowed redirect URLs to the real application origin before enabling real user registration.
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

The project does not infer or hard-code a Supabase backend. A deployment without valid environment variables fails closed with a configuration error. Serve over HTTP(S), not `file://`.

## Reporting and safety
- Signed-in users can report published listings using a limited reason taxonomy.
- Reports are private; reporters can read only their own submissions.
- A reporter cannot report their own listing; one open/in-review report per reporter per listing is enforced by a database unique index.
- Database-side rate limit: at most five reports per account in a rolling 24-hour window.
- Report status and resolution fields are not exposed to users. Moderation review remains an internal operational process; a report is not itself proof of wrongdoing.
