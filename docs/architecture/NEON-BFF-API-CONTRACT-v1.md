# Neon BFF API contract v1

Status: describes the implementation in `release/neon-bff-candidate`; not a claim that every journey has passed browser E2E.

## Common rules

- Browser requests are same-origin and use `credentials: same-origin`.
- Session credentials are held in a Secure, HttpOnly, SameSite=Lax cookie; browser code must not persist auth tokens.
- Public reads use a short-lived anonymous Neon token server-side.
- Private operations require a valid session; the server resolves the session to a short-lived JWT and forwards it to the Neon Data API.
- Table and RPC names are allowlisted. Never accept arbitrary schema/table/RPC names from the client.
- Mutating requests require the exact same-origin check.
- Responses use JSON. Auth/session responses are `Cache-Control: no-store`; public directory responses may be cached briefly.

## Public directory

### `GET /api/directory`

Required query parameter:
- `table`: `directory_categories` or `directory_listings`.

Optional query parameters:
- `select`, `order`, `limit`.

Other table names return `404 Resource not allowed`; unsupported query parameters return HTTP 400. Non-GET methods return HTTP 405.

The route obtains an anonymous token on the server, calls only the allowlisted public resource, and returns the upstream JSON result. Public views expose published directory data only.

## Authentication

### `GET /api/neon-auth?action=session`
Returns `{ "user": null }` when no valid session exists; returns the current user when a valid session is present. Expired sessions are cleared and represented as unauthenticated.

### POST actions on `/api/neon-auth?action=...`
- `signup`: accepts `email`, `password`, optional `name`.
- `login`: accepts `email`, `password`.
- `resend-verification`: accepts `email`.
- `verify-email`: accepts `email`, six-digit `otp`.
- `logout`: revokes the upstream session when present and clears the browser cookie.

Mutating auth actions reject invalid origins and non-POST methods. Passwords are never returned. Signup remains disabled in the current Neon validation and default branches; successful delivery of an OTP to a real mailbox is not yet proven.

## Authenticated data

### `/api/neon-data`

Allowed tables:
- `my_provider_profiles`
- `my_service_listings`

Allowed table methods: GET, POST, PATCH. Allowed query keys: `select`, `order`, `limit`, `provider_id`, `id`, `in`.

Allowed RPCs:
- `submit_listing_report`
- `moderate_directory_entity`
- `moderation_queue`
- `moderation_audit_queue`
- `resolve_listing_report`

RPCs are POST-only. The server requires a valid session before accessing private data. Database RLS and role-checked functions remain the authoritative authorization boundary.

## Expected error classes

- 400: malformed request/body or unsupported query parameter.
- 401: missing/expired session for private data.
- 403: invalid origin or denied operation.
- 404: unknown action/resource/RPC.
- 405: unsupported HTTP method.
- 502: upstream authentication/database service failure.
- 503: missing or invalid server-side Neon configuration.

Do not leak upstream credentials, JWTs, database connection strings, SQL details, or secret values in error responses.

## Known limitations / unverified behavior

- No browser E2E proof for signup, real OTP delivery, login, session refresh, logout, provider writes, reports, and moderator operations.
- The candidate validation database has no real user/provider/listing/report/moderator records.
- The Production Neon default branch has not received the application migration set.
- This contract covers the directory MVP only; it is not the API contract for future wallets, payments, blockchain, accounting, or AI-agent services.
