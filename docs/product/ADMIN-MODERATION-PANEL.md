# Admin Moderation Panel — Design & Scope

Status: Implemented as a preview on PR #16; not yet merged or production-released. CI passes on the PR head recorded in `docs/operations/DEPLOYMENT-STATUS.md`.

## Purpose

Provide an internal-only surface for platform operators to:

1. Review provider profiles and service listings submitted for review.
2. Process user reports (abuse, spam, policy violations).
3. Change publication state (publish / unpublish / suspend / reject) with audit trail.
4. View rate-limit and abuse signals without exposing reporter identity to the public.

This panel is a **release blocker** for any public launch that accepts real provider submissions or public reports.

## Access model

- Strictly internal. Not reachable from the public directory origin without authentication.
- Current preview: `/moderation.html` on the existing Vercel preview origin, backed by same-origin BFF cookies and database-enforced moderator/admin roles. The preview URL itself is not treated as an access-control boundary; the RPC role checks are authoritative.
- Roles (minimum):
  - `moderator` — can view queue, change listing/profile status, resolve reports.
  - `admin` — can view full audit log. Role assignment remains a privileged out-of-band operation and is not exposed in the UI.
- No browser-exposed service-role key. All privileged writes go through server-side functions or a BFF that holds secrets.

## Core views

### 1. Review Queue (Profiles & Listings)

Columns / cards:
- Entity type (profile / listing)
- Title / display name
- Owner account (internal ID only)
- Current status (`draft` `under_review` | `published` | `rejected` | `suspended`)
- Submitted at
- Country / category
- Open report count (if any)

Actions:
- Approve → set `published`
- Request changes / Reject → set `rejected` + optional internal note
- Suspend → set `suspended`
- View full draft content and history

### 2. Reports Queue

- Report ID, listing, reason taxonomy, submitted at, status (`open` | `in_review` | `resolved` | `dismissed`)
- Reporter is visible only to moderators (never in public UI)
- Link to the reported listing and any related open reports
- Resolution notes + final status

### 3. Audit Log

Append-only record of:
- Who performed the action (moderator ID)
- What changed (old → new status)
- Timestamp
- Optional free-text rationale

### 4. First-preview scope

- Queue cards for profiles and listings awaiting review.
- Publish or remove profiles/listings; a note is required for removal.
- Move reports to in-review, actioned, or dismissed; resolution notes are required for terminal decisions.
- Admin-only audit log read.

Dashboard counts, moderator management, notifications, and rate-limit analytics are deferred.

## Data & security requirements

- All status transitions must be performed by privileged database functions or server-side code that enforces role checks.
- RLS / grants must deny ordinary authenticated users from writing status fields (already the case for owner views).
- Moderator actions write an immutable audit row.
- No soft-delete of reports; resolution only.
- Prefer server-rendered or BFF-backed UI with HttpOnly session cookies once the broader auth hardening work is done.

## Out of scope for first version

- Automated AI moderation
- Public appeal flow
- Payment / wallet / messaging tools
- Full user account management (beyond the context of a reported listing)

## Acceptance criteria (first shippable version)

1. A moderator can list all `under_review` profiles and listings.
2. A moderator can publish or reject a listing; the owner sees the new status but cannot reverse it.
3. A moderator can open a report, view the listing, and mark the report resolved/dismissed with a note.
4. Every status change creates an audit record.
5. The panel's privileged data/actions are denied to anonymous and ordinary authenticated users by the database RPC role checks. The HTML page itself is not secret and must not be treated as a security boundary.
6. No service-role key appears in browser code; the BFF stores access/refresh tokens in Secure HttpOnly cookies and forwards user JWTs to Supabase.

## Implementation notes

- Implemented in `apps/web/moderation.html`, `moderation.js`, and `moderation.css`.
- BFF routes use explicit table/RPC allowlists; database functions enforce moderator/admin roles and append-only audit logging.
- The BFF and moderation UI are on PR #16 preview. Do not merge/deploy until the browser integration and exposed-schema checks are completed.
- Keep Arabic + English support consistent with the public UI.

## Related

- `docs/operations/DEPLOYMENT-STATUS.md` — lists moderation queue as a release blocker.
- `docs/operations/TRUST-AND-SAFETY-PILOT-PLAYBOOK.md`
- PRs #11 (provider self-service) and #12 (reporting).
