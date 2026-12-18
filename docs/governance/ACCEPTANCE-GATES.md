# Engineering Acceptance Gates

**Status:** Proposed baseline

A change advances only when the gates relevant to its risk have evidence. A checklist without evidence is not a pass.

## Gate 0 — Need and scope

- User problem and intended outcome are stated.
- In-scope and out-of-scope behavior is explicit.
- Success and failure conditions are observable.
- The smallest useful deliverable is identified.

## Gate 1 — Design and dependency review

- Architecture and data flows are documented at the appropriate level.
- Alternatives are compared.
- Each dependency has a justified need and reviewed version, license, maintenance, security, compatibility, total cost, lock-in, and portability.
- Unknowns and assumptions are explicitly recorded.

## Gate 2 — Security, privacy, and legal review

- Threat boundaries and trust assumptions are documented.
- Secrets and sensitive data are excluded from source control.
- Data collection, retention, deletion, and access controls are specified where relevant.
- Jurisdiction-specific legal questions are identified and referred to qualified counsel where needed.

## Gate 3 — Implementation and verification

- Changes are isolated and reproducible.
- Tests exercise the actual behavior and relevant failure cases.
- CI results identify the exact commit SHA, run, job, and checks.
- No sleep-based concurrency assertions or substitute test backends are used to claim production-equivalent behavior.
- Known failures and skipped tests remain visible.

## Gate 4 — Release readiness

- All automated checks required for the change have passed on the exact candidate SHA.
- Operational monitoring, rollback, support, and incident handling are ready where applicable.
- User-facing claims match verified capabilities.
- No independent human reviewer, reviewer quorum, or manual code-review sign-off is a mandatory merge condition.
- The repository owner retains control over whether and when to merge or release.
- Actions with material legal, security, financial, privacy, or production impact still require explicit owner authorization; automated checks do not grant that authority.

## Evidence vocabulary

Use PROVEN, UNPROVEN, UNVERIFIED, FAILED, RISK, BLOCKED, DEFERRED, and RESOLVED as defined in [CONTRIBUTING.md](../../CONTRIBUTING.md).

## No false completion

A passing check is limited to its stated scope. Documentation-only CI does not validate runtime behavior. A prototype does not establish production readiness. An unresolved gate must remain visible rather than being silently waived.
