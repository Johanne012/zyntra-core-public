# Contributing

## Required workflow

1. Create a focused branch from the current `main`.
2. Keep each pull request narrow and explain the user or engineering need.
3. Include the exact files changed, risks, alternatives considered, and verification commands with their outputs.
4. Open a pull request; do not push changes directly to `main`.
5. Address recorded feedback when applicable and rerun relevant automated checks against the final pull-request head SHA.

No independent human reviewer, reviewer quorum, or manual code-review sign-off is required by this project workflow. The repository ruleset requires a pull request but currently requires zero approving reviews. The repository owner controls merge and release decisions. This does not authorize bypassing security, privacy, legal, or production safeguards.

## Evidence standard

Use these labels consistently:

- **PROVEN** — supported by the exact artifact, commit, command, and result.
- **UNPROVEN** — a claim or design not yet demonstrated.
- **UNVERIFIED** — evidence has not been independently checked.
- **FAILED** — a check ran and failed.
- **RISK** — a known exposure or unresolved concern.
- **BLOCKED** — progress depends on an unavailable prerequisite.
- **DEFERRED** — intentionally postponed with a reason and revisit condition.
- **RESOLVED** — a previously recorded issue has been addressed and verified.

A green CI run proves only the checks that ran on the exact SHA tested. It does not prove product correctness, security, legal compliance, or production readiness.

## Change discipline

- Do not introduce dependencies without a documented need and review of maintenance, license, security, compatibility, cost, lock-in, and portability.
- Do not add production credentials, real customer data, or live service configuration.
- Do not copy code, migrations, secrets, repository history, or infrastructure identifiers from another repository without explicit review and approval.
- Prefer small, reversible, independently verifiable changes.
