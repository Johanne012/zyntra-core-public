# Moderation Authorization and Audit Foundation

Status: database foundation proposed for Staging validation; no moderator is assigned and no moderation UI is enabled.

## Authorization model

- `directory_private.moderator_roles` is the source of truth for trusted operator assignments.
- Roles are `moderator` and `admin`. A database owner provisions or revokes assignments out of band; ordinary users have no table grants or RLS policy that would permit self-assignment.
- Authorization checks use the authenticated subject (`auth.uid()`) against this table at call time. No user-editable `user_metadata` or stale JWT role claim is trusted.
- The project currently has only `public` exposed through the Data API plus its platform GraphQL schema; `directory_private` must remain non-exposed.

## RPC boundary

The three public RPC functions are `SECURITY INVOKER` wrappers:
- `moderation_queue(limit)`
- `moderate_directory_entity(type,id,new_status,note)`
- `resolve_listing_report(report_id,new_status,note)`

They delegate to `SECURITY DEFINER` implementations in the non-exposed `directory_private` schema. Each privileged implementation checks the current caller's role before reading or changing data. Every definer function pins `search_path = ''` and schema-qualifies database objects. No service-role or secret key is used by the browser.

## State transitions

- Provider profiles and service listings: `under_review -> published|removed`; `published -> suspended|removed`; `suspended -> published|removed`.
- Reports: `open -> in_review|actioned|dismissed`; `in_review -> actioned|dismissed`. Terminal report outcomes require a reason note of at least five characters. The existing database vocabulary `actioned` is retained (the product UI may label this “resolved”).
- Removal and suspension of profiles/listings require an operator note.

## Audit

`directory_private.moderation_audit_log` stores actor UUID, entity, transition, note, and timestamp. Direct table access is revoked; update/delete are rejected by a trigger. Each moderation mutation and its audit insert run in the same database transaction.

## Operational provisioning

No moderator is created by the migration. After confirming the intended operator's Supabase Auth user UUID, a database owner can provision one using a privileged SQL session:

```sql
insert into directory_private.moderator_roles (user_id, role, granted_by)
values ('<AUTH_USER_UUID>', 'admin', '<GRANTING_ADMIN_UUID>');
```

Do not execute this with a publishable key or from browser code. Revoke access by deleting the corresponding role row through the same privileged channel.

## Release gates / known limitations

- This migration is not an admin UI and does not make the site private.
- `directory_private` must not be added to Supabase's exposed schemas. Verify Data API exposure settings before release.
- The public RPC functions are safe only while the internal role table remains inaccessible and each implementation continues checking `auth.uid()`.
- A moderator must be provisioned before any authenticated account can use the queue.
- Full behavioral testing with separate real Auth users, BFF/HttpOnly sessions, MFA policy, rate limits, and an operator workflow remain launch gates.
- The first version has no separate moderator-management UI; operator assignment remains a database-owner operation.
