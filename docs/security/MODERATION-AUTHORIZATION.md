# Moderation Authorization and Audit Foundation

Status: database authorization and audit foundation applied to the dedicated Staging project; bilingual moderation UI and HttpOnly BFF are implemented on PR #16 preview. No moderator is assigned.

## Authorization model

- `directory_private.moderator_roles` is the source of truth for trusted operator assignments.
- Roles are `moderator` and `admin`. A database owner provisions or revokes assignments out of band; ordinary users have no table grants and explicit deny-all RLS policies prevent self-assignment.
- Authorization checks use the authenticated subject (`auth.uid()`) against this table at call time. No user-editable `user_metadata` or stale JWT role claim is trusted.
- Keep `directory_private` out of the Supabase Data API exposed-schema list. The live exposed-schema setting remains UNVERIFIED because the connected Supabase tools do not expose that project setting.
- Additional Staging hardening: `USAGE` on `directory_private` has been revoked from `anon`; verification query confirms `anon_usage=false` and `authenticated_usage=true`. All internal tables deny direct `anon` and `authenticated` table privileges, with RLS enabled.

## RPC boundary

Public RPC functions are `SECURITY INVOKER` wrappers:
- `moderation_queue(limit)` — moderator/admin queue for profiles, listings, and reports.
- `moderate_directory_entity(type,id,new_status,note)` — moderator/admin status transitions.
- `resolve_listing_report(report_id,new_status,note)` — moderator/admin report workflow.
- `moderation_audit_queue(limit)` — admin-only audit history.

They delegate to `SECURITY DEFINER` implementations in the non-exposed `directory_private` schema. Each privileged implementation checks the current caller's role before reading or changing data. Every definer function pins `search_path = ''` and schema-qualifies database objects. No service-role or secret key is used by the browser.

## State transitions

- Provider profiles and service listings: `under_review -> published|removed`; `published -> suspended|removed`; `suspended -> published|removed`.
- Reports: `open -> in_review|actioned|dismissed`; `in_review -> actioned|dismissed`. Terminal report outcomes require a reason note of at least five characters. The existing database vocabulary `actioned` is retained (the product UI may label this “resolved”).
- Removal and suspension of profiles/listings require an operator note.

## Audit

`directory_private.moderation_audit_log` stores actor UUID, entity, transition, note, and timestamp. Direct table access is revoked and explicit deny-all RLS policies are installed. Update/delete are rejected by a trigger. Each moderation mutation and its audit insert run in the same database transaction. Only an `admin` can read audit history through `moderation_audit_queue`; moderators cannot.

## Operational provisioning

No moderator is created by the migrations. After confirming the intended operator's Supabase Auth user UUID, a database owner can provision one using a privileged SQL session:

```sql
insert into directory_private.moderator_roles (user_id, role, granted_by)
values ('<AUTH_USER_UUID>', 'admin', '<GRANTING_ADMIN_UUID>');
```

Do not execute this with a publishable key or from browser code. Revoke access by deleting the corresponding role row through the same privileged channel.

## Staging verification

- A synthetic moderator could read the queue.
- The same moderator was denied audit history.
- A synthetic admin could read audit history.
- An ordinary authenticated user was denied the queue.
- Audit UPDATE and DELETE were rejected.
- All synthetic Auth users, role rows, and audit fixtures were rolled back; the final database counts were zero.
- Supabase Security Advisor returned no lints after the explicit deny-all policies were added.
- After revoking schema `USAGE` from `anon`, the live privilege query returned `anon_usage=false`, `authenticated_usage=true`; Security Issues returned zero findings and Security Advisor returned no lints.

## Release gates / known limitations

- The moderation page is implemented at `/moderation.html` on the PR #16 preview; the page itself is not an access-control boundary. Database RPC checks are authoritative.
- Verify that `directory_private` remains absent from the Data API exposed schemas through Supabase Dashboard/API; this specific setting is still UNVERIFIED.
- A moderator/admin must be provisioned before the queue can be used. Staging has zero Auth users, so no real operator account is assigned.
- Browser integration with a real signup, email confirmation, login, PKCE callback, refresh rotation, and logout remains UNVERIFIED. CI now includes deterministic mocked runtime tests for login, PKCE callback and cookie flags.
- Supabase Auth Site URL and Redirect URL allow-list must include the preview/production callback URL before email confirmation works. Connected Supabase tools do not expose those Auth URL settings.
- MFA policy and notifications remain deferred; operator assignment stays a database-owner operation.
