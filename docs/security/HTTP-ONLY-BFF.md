# Browser session security — Neon BFF implementation

The candidate implementation uses Neon Managed Better Auth and Neon Data API behind same-origin Vercel Node functions. Browser JavaScript does not receive or persist auth access/refresh tokens.

## Session boundary

- The browser receives a Secure, HttpOnly, SameSite=Lax session cookie.
- The BFF forwards the upstream Neon Auth session cookie only from server-side code.
- For private data calls, the BFF resolves the session and obtains a short-lived JWT server-side.
- The browser never receives the Neon Data API authorization JWT.
- Session endpoints use `Cache-Control: no-store`; cookies are cleared when the upstream session is expired or logout is requested.

## API allowlists and authorization

- Public reads are restricted to `directory_categories` and `directory_listings`.
- Private table access is restricted to `my_provider_profiles` and `my_service_listings`.
- Private RPC access is restricted to `submit_listing_report`, `moderate_directory_entity`, `moderation_queue`, `moderation_audit_queue`, and `resolve_listing_report`.
- Mutating requests require an exact same-origin check.
- The database's RLS, grants, and role-checked functions are the authorization boundary; hiding the moderation HTML page is not treated as a security control.

## Data isolation

The isolated Neon validation branch has six base tables in the non-exposed `directory_private` schema and public field-limited views. The anonymous role has no USAGE on `directory_private`; authenticated access is constrained by grants, RLS, and owner-scoped views/functions. Do not widen the exposed schema or grant browser roles direct access to private base tables.

## Response hardening

The Vercel project applies a restrictive same-origin Content Security Policy and standard security headers. The BFF returns generic errors and must not expose JWTs, credentials, connection strings, SQL text, or upstream secret values.

## Verification boundaries

- Governance, BFF runtime/security, Neon migration/RLS, and directory database workflows passed on candidate SHA `922d42833d04f0c675749989ec1e9db7cd60e82f`.
- Subsequent design-token and documentation commits require fresh exact-head CI results.
- Live Preview HTTP checks prove public categories, empty listings, unauthenticated session state, and 401 denial for private data without a session.
- Real email OTP delivery, browser signup/login/session refresh/logout, provider writes, reports, and moderator actions remain unverified.
- Neon Production default branch has Auth system tables only; the directory migrations and Vercel Production variables are not configured.
- Signup remains disabled on the Neon branches inspected. Do not enable it until mailbox delivery and browser E2E are proven.
- No Production migration, Production environment variable, public deployment, or access-protection change is authorized by this candidate.

See `docs/operations/DEPLOYMENT-STATUS.md` for current environment state and `docs/architecture/NEON-BFF-API-CONTRACT-v1.md` for endpoint contracts.
