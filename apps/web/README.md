# ZYNTRA Directory Web

Dependency-light, mobile-first directory UI using Neon Managed Better Auth and Neon Data API through same-origin Vercel serverless functions.

- Static HTML, CSS, and browser JavaScript; Arabic RTL and English LTR.
- Public discovery calls `/api/directory`, which permits only `directory_categories` and `directory_listings` and obtains a Neon anonymous token server-side.
- Authentication calls `/api/neon-auth` for signup, login, OTP verification/resend, session lookup, and logout.
- Private provider/report/moderation operations call `/api/neon-data`; the server resolves the HttpOnly session cookie to a short-lived JWT.
- Session credentials remain in Secure, HttpOnly, SameSite=Lax cookies. Browser local/session storage is not used for auth tokens.
- Neon table and RPC names are allowlisted in the BFF; database RLS and role-checked functions remain authoritative.
- No Neon credentials, JWTs, database URLs, or secret keys are shipped to browser code.

## Environment separation

- Current candidate Preview variables `NEON_AUTH_BASE_URL` and `NEON_DATA_API_URL` are scoped only to the `release/neon-bff-candidate` Preview branch.
- The candidate Preview uses the isolated Neon validation branch `neon-migration-live-validation`, not the Neon Production default branch.
- The dedicated Neon project `ZYNTRA Production` exists, but its default branch currently has Neon Auth system tables only; the directory migrations have not been applied there.
- No Neon Production-target Vercel environment variables are configured. Do not promote this candidate or enable real signup until the Production database, origin policy, E2E, and release gates are verified.

## Provider self-service

- Email/password registration and login with email OTP verification.
- Owner-scoped provider profile creation/update through `my_provider_profiles`.
- Owner-scoped service draft creation/update through `my_service_listings`.
- New profiles and listings remain drafts until moderator review.
- Users cannot publish, suspend, or moderate their own content.

## Reporting and moderation

- Signed-in users can report published listings using a limited reason taxonomy.
- Reports are private to their reporters; self-reporting and excessive report submission are prevented by database rules.
- Moderation operations use a limited RPC allowlist and database-enforced roles.
- Audit records are append-only; audit reads are admin-only.
- No real moderator/admin assignment or successful authenticated browser moderation journey is currently proven.

## Limits

This MVP is a digital-services directory. It does not process payments, operate wallets or escrow, execute blockchain transactions, provide trading/derivatives, messaging, reviews, identity verification, or autonomous AI-agent decisions. Those capabilities require separate product, architecture, security, regulatory, and cost decisions.

## Health and readiness

- `GET /health` is a public, non-cacheable readiness check. It returns only `{\"status\":\"ok\"}` when server configuration is valid and the Neon anonymous token plus public categories query succeed; otherwise it returns HTTP 503 with a generic status.
- The endpoint does not expose provider URLs, credentials, SQL errors, or database metadata. It is suitable for an external uptime monitor, but no external alerting service is currently configured.

## Verification

The exact candidate SHA `922d42833d04f0c675749989ec1e9db7cd60e82f` passed governance, Neon BFF, Neon database, and directory database workflows. Subsequent documentation/design-token changes require their own exact-head CI results.

Live Preview HTTP checks confirmed the home page (200), four public categories (200), empty public listings (200), unauthenticated session state (200 with no user), and private provider-data denial without a session (401). These checks do not replace browser E2E.

Real mailbox OTP delivery/verification, login/session continuity, provider writes, reports, moderator actions, and Production migrations remain unverified. See `docs/operations/DEPLOYMENT-STATUS.md` and `docs/product/RELEASE-ROADMAP.md`.
