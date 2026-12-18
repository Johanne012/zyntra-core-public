# Decision Log

This log records decisions for this clean public repository. A decision is not final merely because it appears here; its status must be explicit.

## D-001 — Separate public repository

- **Status:** ACCEPTED
- **Date:** 2026-12-18
- **Decision:** Use this new public repository as a clean publication surface. Keep the existing private repository separate.
- **Rationale:** Avoid exposing unreviewed history, branches, implementation, secrets, or infrastructure identifiers.
- **Consequences:** Public content is added selectively through reviewed pull requests. No history migration is authorized.

## D-002 — File-by-file publication

- **Status:** ACCEPTED
- **Date:** 2026-12-18
- **Decision:** Do not mirror or bulk-copy the private repository. Review each candidate artifact for relevance, ownership, license, security, privacy, and completeness before publication.
- **Consequences:** The public repository may initially contain governance documents only.

## D-003 — Need-first technology adoption

- **Status:** ACCEPTED
- **Date:** 2026-12-18
- **Decision:** Do not select a framework, database, hosting provider, payment provider, identity provider, or AI provider until a documented requirement and comparative review justify it.
- **Consequences:** No application runtime or dependency stack is declared by this bootstrap.

## D-004 — Evidence-based acceptance

- **Status:** ACCEPTED
- **Date:** 2026-12-18
- **Decision:** Track claims using explicit evidence statuses and bind CI evidence to exact commit SHAs.
- **Consequences:** A green status is never treated as blanket proof of correctness or readiness.

## D-005 — Product and regulated-activity boundary

- **Status:** PROPOSED
- **Date:** 2026-12-18
- **Decision:** Keep real-money movement, custody, trading, and regulated financial operations outside implementation scope until separately assessed and explicitly approved.
- **Reason:** These activities introduce jurisdiction-specific legal, security, financial, and operational obligations.
- **Next step:** Convert to an approved product boundary after requirements and qualified legal review.

## Open decisions

- Initial user segment and narrowly scoped first use case.
- Product requirements and measurable acceptance criteria.
- Data classification and privacy model.
- Architecture and deployment topology.
- Runtime, framework, database, identity, observability, and testing stack.
- CI checks and required status-check policy.
- Jurisdiction and operating-entity analysis for any regulated features.
