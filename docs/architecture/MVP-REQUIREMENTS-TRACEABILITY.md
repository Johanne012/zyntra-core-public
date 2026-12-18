# MVP Requirements Traceability — ZYNTRA Directory Discovery

**Status:** PROPOSED — testable requirements baseline; not an implementation specification  
**Date:** 2026-12-18  
**Evidence status:** Requirements are derived from the proposed product scope. No runtime behavior is claimed to exist.

## 1. Purpose and boundary

Translate the proposed non-transactional provider directory into requirements that can be implemented and tested after discovery. This document does not select a framework, database, identity provider, cloud, search engine, or payment provider.

The MVP is limited to public provider/service discovery, provider-managed listings, and a carefully bounded contact handoff. It excludes custody, payments, trading, financial products, internal chat, public social feeds, and complex AI agents.

## 2. Requirement status vocabulary

- **PROPOSED:** candidate requirement awaiting validation.
- **UNPROVEN:** user need or expected outcome has not been validated.
- **BLOCKED:** cannot be implemented safely until a named decision or prerequisite is resolved.
- **PROVEN:** supported by repeatable test evidence on an exact build/commit.
- **DEFERRED:** intentionally outside the MVP.
- **REJECTED:** explicitly excluded from scope.

All requirements below begin as PROPOSED / UNPROVEN.

## 3. Functional requirements and acceptance tests

| ID | User outcome / requirement | Acceptance test (minimum) | Dependencies / controls | Status |
|---|---|---|---|---|
| DISC-01 | Visitor can browse published provider listings without creating an account | Anonymous request returns only published, public fields; draft/suspended/removed entries are absent | Public/private data separation; abuse limits | PROPOSED |
| DISC-02 | Visitor can filter by service category and country/region | Given a known fixture set, filters return only matching published records; empty result is clear | Controlled taxonomy; normalized region fields | PROPOSED |
| DISC-03 | Visitor can understand whether a provider is remote, on-site, or service-area based | Profile displays explicit delivery mode and service coverage; missing data is not inferred | Profile schema; internationalization | PROPOSED |
| DISC-04 | Visitor can see provider languages and public contact options | Only provider-authorized public fields appear; private login/recovery contacts never appear | Field-level publication consent | PROPOSED |
| PROV-01 | Provider can create and edit their own listing | Authenticated provider can create/update own record; another provider cannot read or mutate it | Identity and authorization decision | BLOCKED |
| PROV-02 | Provider can unpublish their own listing | Unpublished listing disappears from public discovery within documented propagation bound | Ownership checks; cache invalidation | PROPOSED |
| PROV-03 | Provider can request listing/account deletion | Request creates trackable workflow; public listing is hidden promptly; deletion lifecycle covers backups/processors | Data lifecycle and jurisdiction review | BLOCKED |
| PROV-04 | Provider can submit examples/portfolio items only when authorized | Invalid or missing rights declaration is rejected; external assets are not copied without permission | IP policy; content moderation | PROPOSED |
| SAFE-01 | Visitor can report a listing | Report is accepted with category and listing reference; reporter's private identity is not exposed publicly | Abuse controls; restricted report access | PROPOSED |
| SAFE-02 | Operator can suspend or remove a listing | Authorized operator action changes public visibility; reason and actor are audited | Role separation; emergency control | BLOCKED |
| SAFE-03 | Listing trust status is truthful | Every public listing is labeled user-submitted/unverified unless a defined check has actually passed | Provenance model; no false verification claims | PROPOSED |
| SAFE-04 | Inquiry handoff does not encourage sharing sensitive data | Contact screen names recipient, warns against sharing credentials/financial/identity data, and does not store content unless explicitly designed | Contact method decision; privacy review | BLOCKED |
| DATA-01 | Public responses contain no private or restricted data | Automated tests inspect API/page payloads and assert absence of private account, report, and security fields | Data classification; API contract | PROPOSED |
| DATA-02 | Data collection is limited to necessary fields | Schema and request validation reject prohibited fields; data map lists purpose and retention trigger | Final data inventory; retention schedule | BLOCKED |
| DATA-03 | Deletion is durable across active systems and backups | Test deletion, backup restore, and deletion replay; deleted records do not reappear publicly | Backup and processor design | BLOCKED |
| OPS-01 | Operator can pause submissions and contact handoff | Authorized emergency switch disables new submissions/contact; test confirms public behavior | Operational runbook; access controls | PROPOSED |
| OPS-02 | Operator can investigate reports without broad data access | Role test proves report access is limited and audit event is generated | Roles; audit model | BLOCKED |
| INTL-01 | Interface supports international text and RTL/LTR | Tests cover Unicode, mixed-direction text, long labels, locale-independent identifiers, and mobile layouts | UI framework decision | PROPOSED |
| INTL-02 | User locale is not treated as legal jurisdiction | API and policy logic require explicit jurisdictional configuration where needed; no inference from language/IP | Legal and product rules | PROPOSED |
| REL-01 | Search and listing pages fail safely | Dependency outage produces understandable error; no private fallback or unsafe partial publication | Runtime architecture; monitoring | PROPOSED |
| ACCESS-01 | Public browsing is accessible and mobile usable | Keyboard navigation, screen-reader labels, contrast, responsive layouts, and basic performance checks pass | UI implementation | PROPOSED |

## 4. Non-functional requirements

| ID | Requirement | Verification approach | Status |
|---|---|---|---|
| NFR-SEC-01 | Least privilege for provider, moderator, and operator actions | Negative authorization tests for every protected read/write path | PROPOSED |
| NFR-SEC-02 | Secrets are never stored in source control or public client bundles | Secret scanning plus build artifact inspection | PROPOSED |
| NFR-SEC-03 | Abuse controls protect search, reports, and submissions | Deterministic rate-limit, enumeration, spam, and payload-size tests | PROPOSED |
| NFR-PRIV-01 | Data purpose, access, retention, and deletion are explicit | Data-flow review and lifecycle tests | PROPOSED |
| NFR-REL-01 | Listing publication is consistent across moderation state changes | Concurrent update and stale-cache tests | PROPOSED |
| NFR-OBS-01 | Operational logs support diagnosis without capturing sensitive content | Log fixture tests and redaction checks | PROPOSED |
| NFR-PORT-01 | Data can be exported in documented, non-proprietary formats | Export/import round-trip test using synthetic data | PROPOSED |
| NFR-COST-01 | Hosting and third-party costs are observable and have a shutdown path | Cost model, budget alerts, resource inventory, and teardown rehearsal | PROPOSED |
| NFR-I18N-01 | Text, dates, and regions are not hard-coded to one country | Locale test suite and schema review | PROPOSED |
| NFR-MAINT-01 | Dependencies are minimal, pinned, licensed, and maintained | Registry record for each production dependency; update and vulnerability process | PROPOSED |

No numeric availability, latency, or traffic targets are invented here. Establish them after the pilot's expected workload and budget are known.

## 5. Cross-cutting security and privacy controls

- Public listing data is separated from private account and restricted moderation/security data.
- Provider ownership is checked server-side on every protected operation; client-supplied owner IDs are never trusted.
- Publication is a state transition, not a direct client-controlled boolean.
- Reports and moderation actions have restricted access and auditable reason codes.
- External links are displayed safely; no automatic execution or unsafe preview of submitted content.
- Search endpoints resist enumeration, scraping, and abusive request rates.
- Deletion requests trigger a lifecycle process across active systems, exports, processors, logs, and backups.
- Logs omit passwords, tokens, message bodies, private contact fields, and unnecessary identifiers.
- Any future verification badge must identify the exact check performed, its date, and its limits.

## 6. Core conceptual entities — provisional only

- **ProviderAccount:** private account identity and status.
- **ProviderProfile:** public-facing, provider-authorized identity and service summary.
- **ServiceListing:** category, description, delivery mode, service area, languages, status, and timestamps.
- **PortfolioItem:** provider-submitted example with rights/provenance declaration.
- **Report:** restricted safety report and triage status.
- **ModerationAction:** actor, target, reason, state transition, timestamp.
- **InquiryHandoff:** minimal event record only if required by the selected contact flow.
- **AuditEvent:** security- and operations-relevant action metadata.

Do not treat this as a finalized relational schema. Normalize and constrain it only after the data lifecycle and access model are agreed.

## 7. Architecture decision gate — blocking questions

Do not select a stack until these questions have evidence-backed answers:

### Product and workload
- Which one user segment and service category passed discovery?
- Is anonymous public search essential?
- Is provider account creation required before listing submission?
- Is external contact handoff sufficient, or is an internal inquiry endpoint necessary?
- What are expected listing volume, search volume, peak traffic, and operator capacity?

### Identity and authorization
- Which account types exist in the pilot?
- Is email/password, passkey, or federated identity necessary?
- What account recovery and deletion behavior is required?
- How are moderator/operator roles granted, revoked, and audited?

### Data and jurisdiction
- What exact fields are collected and why?
- Which legal entity and launch jurisdictions apply?
- Where may data, backups, logs, and support access reside?
- What retention/deletion obligations apply?
- Which processors and subprocessors are unavoidable?

### Operations and resilience
- Who handles reports, appeals, and urgent takedowns?
- What service availability is actually affordable?
- What is the restore procedure and recovery objective?
- What is the monthly cost ceiling and kill switch?

### Portability and lock-in
- Can profiles, categories, reports, and audit records be exported?
- Can the application be moved to another host without proprietary data loss?
- Are database, auth, storage, search, and analytics replaceable behind clear interfaces?
- What are exit costs and migration tests?

## 8. Technology selection rules

Evaluate candidates using the existing [ZYNTRA Technology Registry](../technology/REGISTRY.md). For each candidate record:
- Official documentation and independent evidence.
- Version, license, maintenance activity, security history, compatibility.
- Total cost at pilot and growth scenarios.
- Data residency, subprocessors, portability, and exit plan.
- Operational burden for a phone-first solo founder.
- A bounded proof-of-concept with synthetic data before production adoption.

Classify each as **integrate / optional add-on / external service / experiment / reject**. Do not add dependencies to this repository merely to make the architecture look complete.

## 9. Release gates

**Gate A — Discovery:** segment, repeated problem, provider supply, and successful concierge outcome documented.

**Gate B — Policy and operations:** prohibited categories, privacy notice, retention schedule, report handling, appeal process, and emergency controls defined.

**Gate C — Architecture:** data flows, identity, authorization, hosting jurisdictions, export, costs, and portability decisions recorded.

**Gate D — Implementation:** acceptance tests exist for every MUST requirement; security and privacy tests run on exact commit.

**Gate E — Pilot:** synthetic-data rehearsals pass; real provider consent exists; rollback and takedown are tested; support capacity is declared.

**Gate F — Public launch:** jurisdiction-specific legal review and operational readiness are approved by the project owner.

## 10. Explicitly deferred or rejected

| Capability | Decision | Reason |
|---|---|---|
| Wallets, custody, deposits, withdrawals, payment processing | REJECTED for MVP | Regulated and high-risk; unrelated to validating discovery |
| Crypto trading, investment products, tokens | REJECTED for MVP | Separate regulatory, security, and product domain |
| Escrow, payouts, refunds, dispute resolution | DEFERRED indefinitely | Requires transaction operations and legal model |
| Public direct messages | DEFERRED | Abuse, privacy, retention, and moderation complexity |
| Public reviews and ratings | DEFERRED | Need evidence of real service relationship and fraud controls |
| AI matching and autonomous agents | DEFERRED | No validated need or cost/accuracy baseline |
| Native mobile apps | DEFERRED | Responsive web must validate first |
| Paid placement | DEFERRED | Trust and ranking neutrality must be established |

## 11. Completion definition

This document is ready to inform implementation planning only when discovery and blocking decisions in Section 7 are resolved. A passing document-integrity workflow proves only that required files and selected text checks exist; it does not prove that product requirements are met or that the system is secure.
