# ADR-0012: Neon Auth and Data API integration boundary

- Status: Proposed; implementation and production readiness are NOT proven.
- Date: 2026-12-20
- Scope: `apps/web` same-origin BFF, Neon Managed Better Auth, Neon Data API.
- Target: isolated feature branch `feat/neon-bff-migration`; never apply this decision directly to `main`.

## Context

The existing browser application calls a Supabase-shaped same-origin BFF. The current server handlers are not provider-neutral:
- `apps/web/config.js` accepts only `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`.
- `apps/web/api/auth.js` calls Supabase Auth routes (`/auth/v1/token`, `/auth/v1/user`, `/auth/v1/signup`, `/auth/v1/logout`) and implements Supabase PKCE exchange.
- `apps/web/api/data.js` calls Supabase REST routes and forwards a Supabase publishable key.
- `apps/web/app.js` performs public directory reads directly against the Supabase REST endpoint.
- `apps/web/moderation.js` uses the BFF's Supabase-compatible RPC interface.

These routes are not interchangeable with Neon Managed Better Auth. Neon Auth uses Better Auth endpoints such as `/sign-in/email`, `/sign-up/email`, and `/get-session`. The Neon Data API accepts a JWT whose `role` claim selects the PostgreSQL role; it does not accept the Supabase publishable-key model as a substitute for a user JWT.

## Verified platform contract

1. Neon Managed Better Auth stores authentication state in the `neon_auth` schema and exposes a REST API.
2. The documented sign-in flow calls `POST {AUTH_BASE_URL}/sign-in/email`; the session flow uses the opaque `__Secure-neon-auth.session_token` cookie. The SDK exposes a JWT as `session.access_token`; the documented raw REST flow can obtain it from the `Set-Auth-Jwt` response header on `GET {AUTH_BASE_URL}/get-session`.
3. The Data API uses the JWT `role` claim to select a PostgreSQL role. `authenticated` is used for signed-in users; `anonymous` is used for anonymous access. A valid signature without the expected role claim is not sufficient.
4. The Data API delegates authorization to PostgreSQL grants and RLS. Public access must be intentionally granted to `anonymous`; private profile/listing operations remain owner-scoped.
5. Neon Auth JWTs are short-lived (approximately 15 minutes); the BFF must obtain/refresh a valid JWT for each protected operation rather than treating the browser's session cookie as a database JWT.

Official references:
- Neon Auth authentication flow: https://neon.com/docs/auth/authentication-flow
- Neon Data API access control: https://neon.com/docs/data-api/access-control
- Neon Auth REST API and session JWT flow: https://neon.com/docs/auth/guides/manage-auth-api

## Decision

Keep the existing same-origin BFF and HttpOnly-cookie security boundary. Replace the provider-specific internals; do not move auth tokens into browser storage and do not call Neon Auth or Data API directly from application JavaScript.

The Neon adapter must:
- Use separate server-only configuration values for the Neon Auth base URL and Data API base URL. Validate HTTPS origins and expected path suffixes; never expose server credentials.
- Proxy Better Auth sign-up/sign-in/sign-out/session operations through same-origin endpoints.
- The upstream Managed Better Auth session cookie is documented as `__Secure-neon-auth.session_token`, opaque, HttpOnly, Secure, and SameSite=None. The BFF must verify the exact cookie contract on the target branch, then proxy the session cookie through a ZYNTRA-origin Secure, HttpOnly cookie. Do not forward the Neon Domain attribute; retain only the validated name/value and necessary expiry attributes, and use SameSite=Lax for same-origin form/API calls unless browser E2E proves a stricter compatible policy.
- Obtain the current JWT from the Better Auth session response (`session.access_token`) or, for the documented raw REST flow, the `Set-Auth-Jwt` response header from `GET /get-session`. Validate which response form the deployed Neon Auth branch returns and cover it in tests. JWTs are short-lived (about 15 minutes); never accept a JWT supplied by browser JavaScript.
- Forward that JWT as `Authorization: Bearer` to the Data API. Keep table/RPC allowlists and same-origin checks.
- Implement public reads through a server endpoint using a Neon anonymous JWT. Anonymous access is read-only and restricted by explicit PostgreSQL grants/RLS.
- Preserve the existing BFF client contract where practical so the UI and moderation screens do not need provider-specific logic.
- Treat email verification and signup enablement as a separate release gate. Do not enable production signup until email delivery and browser verification are demonstrated.

## Compatibility requirements

The original Supabase migrations reference `auth.uid()` and `auth.users`. Neon Managed Better Auth with Data API provides `auth.uid()` and `auth.user_id()` helpers, but the `auth` schema may not grant USAGE to `authenticated` by default. A read-only catalog check on the successful validation branch confirmed both helper functions exist, while `has_schema_privilege('authenticated','auth','USAGE')` returned false. The Neon migration must explicitly grant the minimum required schema usage and verify function invocation under the real Data API role. `auth.users` is not present; identity foreign keys must be adapted to `neon_auth.user` using a verified compatible identifier type.

The migration must explicitly map:
- Supabase `auth.users` identity references to the supported Neon Auth identity contract.
- Supabase `anon` role assumptions to Neon `anonymous`.
- `auth.uid()` policy calls may remain when the Neon-managed helper is present and executable; the migration must grant only the minimum required `USAGE` on schema `auth` and test it under `authenticated`. Do not introduce a custom identity helper unless a reproducible failing test proves it necessary.
- Supabase-specific RPC and error semantics to the Neon Data API behavior.

Do not assume that renaming roles or replacing strings is sufficient. The migration must be rerunnable only where explicitly designed, transactional where possible, and covered by schema, grants, RLS, owner-isolation, public-read, moderation, and audit tests.

## Required implementation sequence

1. Add a provider-neutral config contract and Neon-specific server adapter modules.
2. Add unit tests for URL validation, cookie parsing/reissuing, origin enforcement, token acquisition, token expiry/error handling, and allowlist enforcement.
3. Route public directory reads through the BFF and anonymous JWT; remove direct browser calls to the Data API.
4. Add the Neon-specific SQL migrations and assertions to the repository. Keep them separate from historical Supabase migrations until parity is proven.
5. Add CI that applies the Neon migration set to disposable PostgreSQL and runs structural, RLS, two-owner isolation, public-read, report, moderation, and audit tests.
6. Configure only a dedicated Vercel Preview scope to the Neon validation branch. Do not set Production environment variables.
7. Run browser E2E for signup, email verification, login, session refresh, logout, directory browse, profile/listing ownership, reporting, moderation, and admin audit.
8. Only after exact-head CI and E2E evidence, prepare a separate production migration and release decision.

## Explicit non-goals / safety

- No production branch migration or schema mutation in this ADR.
- No changes to existing Supabase projects or their data.
- No enabling signup on the Neon production branch.
- No secrets, database connection strings, API keys, JWTs, or session-cookie values in source control or logs.
- No direct merge, production deployment, paid-plan upgrade, or deletion of validation branches.

## Acceptance gate

This ADR is a plan, not proof of completion. The Neon adapter is releasable only when every required sequence item has repository evidence, exact-head CI evidence, and successful browser E2E evidence. Until then, keep the application on its current protected Preview configuration and keep Neon production `main` free of application migrations.
