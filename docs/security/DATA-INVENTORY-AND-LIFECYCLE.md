# Data Inventory and Privacy Lifecycle — Directory Discovery MVP

**Status:** PRELIMINARY — design baseline only  
**Evidence status:** Proposed data categories; no production collection or processing is claimed.  
**Scope:** Public directory discovery, provider-managed listings, and a possible inquiry handoff.

## 1. Rules

- Collect only fields required for a defined user outcome.
- Separate public listing data from private account, contact, moderation, and security data.
- Do not collect identity documents, financial credentials, payment details, precise location, or sensitive personal data for this MVP.
- A field is not public merely because a provider supplied it.
- Do not select retention periods until purpose, jurisdiction, operational need, and applicable obligations are established. Record a justified period or trigger before launch.
- Deletion from the primary database is not complete if copies remain in backups, logs, exports, or processors without a documented lifecycle.

## 2. Preliminary data inventory

| Data class | Candidate fields | Purpose | Default exposure | Design constraint |
|---|---|---|---|---|
| Public provider listing | Display name, service description, category, country/region, service area, languages, provider-authorized public link | Discovery | Public only after provider submission and publication | Provider must authorize each public field; label unverified |
| Provider account | Login identifier, account ID, authentication metadata | Account access and listing management | Private | Keep separate from public profile; never expose internal identifiers |
| Private contact / recovery | Private email or recovery channel, if necessary | Account recovery and essential notices | Private | Minimize; do not repurpose for marketing without separate lawful basis/consent |
| Inquiry event | Minimal message or handoff metadata, if internal inquiry is later selected | Route a user inquiry | Private to intended parties and authorized operations | Avoid message storage if external handoff meets the need; define abuse controls first |
| Moderation report | Listing reference, report category, limited narrative, evidence pointer | Investigate abuse | Restricted | Do not publish reporter identity; limit access and retention |
| Moderation / audit event | Actor, action, target, timestamp, reason code | Accountability and incident review | Restricted | Append-only where feasible; exclude secrets and unnecessary message content |
| Security telemetry | Request metadata, abuse counters, error events | Detect abuse and diagnose failures | Restricted | Avoid message bodies, credentials, and unnecessary IP retention; document access and expiry |
| Research data | Anonymous participant code, notes, consent status | Validate problem and usability | Research-restricted | Keep consent linkage separately; no unnecessary direct identifiers |

This table is a candidate inventory. Remove fields that are not needed by the validated journey.

## 3. Data classification

- **Public:** deliberately published listing fields only.
- **Private:** account identifiers, private contact and inquiry content.
- **Restricted:** moderation reports, consent linkage, security telemetry, and privileged audit records.
- **Prohibited for MVP:** identity documents, passwords stored in recoverable form, payment credentials, bank details, seed phrases, private keys, and sensitive personal attributes unrelated to directory discovery.

Apply classification to exports, logs, backups, analytics, support tools, and third-party processors—not only the primary data store.

## 4. Lifecycle and access matrix

| Lifecycle event | Required behavior | Evidence to retain |
|---|---|---|
| Collection | Explain purpose; collect minimum fields; obtain required permission/consent | Field purpose and collection point |
| Publication | Explicit provider confirmation of each public field; clear unverified status | Publication event and listing version |
| Update | Provider can correct, unpublish, and request removal | Change history without retaining unnecessary old personal data |
| Inquiry | Disclose recipient and handling before submission; minimize stored content | Delivery status and minimal abuse metadata |
| Moderation | Restrict access by role; record reason and action | Actor, timestamp, target, reason code |
| Account closure | Disable access and stop new processing not needed for closure/security | Closure event and unresolved legal/operational exceptions |
| Deletion | Remove or de-identify data across active systems and processors where required | Completion status, exceptions, and backup expiry rule |
| Backup expiry | Backups expire on a defined schedule; restored data must reapply deletion records | Backup schedule and deletion replay process |
| Export | Restrict, log, and minimize; avoid public links to private data | Export actor, purpose, timestamp |
| Incident | Preserve only evidence needed for response; restrict access | Incident record and retention rationale |

## 5. Access boundaries

- Public visitors: published listing fields only.
- Providers: their own account and listings; no access to other providers' private account data.
- Moderation operator: only data necessary to investigate and resolve a report.
- Technical operator: production access only when needed, time-limited and logged where feasible.
- Researcher: anonymized notes; consent linkage kept separately.
- External processors: only the minimum data required by a documented service purpose and contract.

No role model or authorization implementation is claimed to exist yet.

## 6. Retention schedule — decision required before pilot

Do not invent universal durations. For each class, document:
1. Purpose and whether the data can be avoided.
2. Applicable jurisdiction and legal retention/deletion requirements.
3. Operational/security need.
4. Proposed maximum active retention.
5. Backup and log expiry behavior.
6. Deletion trigger and responsible operator.
7. Any legal hold or incident exception and who can authorize it.

A retention entry without a period or objective deletion trigger is **UNRESOLVED** and blocks collection of that data in a pilot.

## 7. Cross-border and processor questions

Before choosing a launch jurisdiction or processor, identify:
- Entity/controller and processor roles.
- Hosting and backup locations.
- Support and administrative access locations.
- Subprocessors and onward transfers.
- Data subject request and complaint handling.
- Breach notification responsibilities and timelines.
- Applicable privacy, consumer, intermediary, marketing, and recordkeeping rules.

Do not infer governing law from a user's language, IP address, or interface locale. Obtain qualified jurisdiction-specific advice before public launch.

## 8. Required tests before implementation approval

- Public API and page responses contain no private account or reporter data.
- Provider authorization prevents cross-account listing access and mutation.
- Unpublishing removes public discoverability within the documented propagation window.
- Deletion requests cover primary data, processors, exports, logs, and backup expiry/replay.
- Analytics and error logs do not capture secrets, full message content, or unnecessary identifiers.
- Access to reports, audit records, and exports is restricted and logged.
- Retention expiry is testable and does not silently reintroduce deleted data after restore.

## 9. Gate

This document is not a privacy impact assessment, legal opinion, or proof of compliance. No collection or public launch is approved until the actual data flows, purposes, retention schedule, processors, access controls, and applicable jurisdictions are defined and tested.
