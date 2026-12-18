# Moderation Authorization and Audit Foundation

Status: database authorization and audit foundation applied to the dedicated Staging project; no moderator is assigned and no moderation UI is enabled.

## Authorization model

- `directory_private.moderator_roles` is the source of truth for trusted operator assignments.
- Roles are `moderator` and `admin`. A database owner provisions or revokes assignments out of band; ordinary users have no table grants and explicit deny-all RLS policies prevent self-assignment.
- Authorization checks use the authenticated subject (`auth.uid()`) against this table at call time. No user-editable `user_metadata` or stale JWT role claim is trusted.
- Keep `directory_private` out of the Supabase Data API exposed-schema list. The live exposed-schema setting must be verified separately in the Dashboard; this migration does not change it.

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

## Release gates / known limitations

- This migration is not an admin UI and does not make the site private.
- Verify that `directory_private` remains absent from the Data API exposed schemas.
- A moderator/admin must be provisioned before the queue can be used. At the time of Staging verification, the Auth user count was zero, so no real operator account could be assigned.
- Full browser-to-database behavioral testing with real Auth accounts, BFF/HttpOnly sessions, MFA policy, rate limits, and an operator workflow remain launch gates.
- The first version has no separate moderator-management UI; operator assignment remains a database-owner operation.
