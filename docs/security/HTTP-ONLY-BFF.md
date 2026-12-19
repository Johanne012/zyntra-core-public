# Browser session security — implementation status

The browser no longer receives Supabase access or refresh tokens. Authentication is proxied through same-origin Vercel Node functions under `/api`; the functions store tokens in Secure, HttpOnly, SameSite=Lax cookies and refresh rotated refresh tokens server-side.

The data function only permits the provider-owned views and an explicit RPC allowlist. Supabase receives the user's access token, so database authorization and RLS remain authoritative. The publishable key is public by design; no service-role or secret key is used.

CSRF protection: state-changing requests require an exact same-origin `Origin` match. Cookies are HttpOnly, Secure and SameSite=Lax. The frontend adapter does not persist tokens in browser storage.

Response hardening: the Vercel project-root `vercel.json` applies a restrictive CSP and standard browser security headers.

## Verification boundaries

- Structural tests and JavaScript syntax checks run in GitHub Actions.
- Real email confirmation, sign-in, refresh rotation, and sign-out still require a real test account and a deployed preview; they are not claimed as integration-tested here.
- Confirm Supabase Auth Site URL and redirect allow-list before public signup.
- Confirm `directory_private` is absent from Supabase Data API exposed schemas in the Supabase Dashboard/API. A SQL `current_setting('pgrst.db_schemas')` query returned NULL and does not prove the schema is hidden.
- No service-role key, production database migration, access-control change, or public deployment is part of this change.
