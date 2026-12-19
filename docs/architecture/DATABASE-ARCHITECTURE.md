# Database Architecture and Evolution Policy

## Decision

Use managed PostgreSQL through Supabase as the primary relational database for the directory MVP. Do not introduce a second database engine or a third database project merely to obtain "scalability". Keep one canonical relational model and scale it deliberately as measured workload requires.

## Logical boundaries

- `directory_private`: canonical provider, listing, category, report, moderation-role, and moderation-audit data. Keep this schema out of the exposed Data API schemas.
- `public`: only explicitly designed API views and RPC wrappers. Views that read protected tables must use `security_invoker = true`; privileged functions require a documented authorization boundary.
- Supabase-managed schemas (`auth`, `storage`, `vault`, etc.) remain platform-owned. Application migrations must not modify platform internals.
- The legacy `core` schema in the current Staging project is preserved and is not a source for directory business logic.

## Security and integrity

- Enable RLS on every application table in an exposed schema; retain RLS on private application tables as defense in depth.
- Grant only the minimum required table, view, and function privileges. RLS controls row visibility; schema exposure and SQL grants control API reachability.
- Use explicit owner predicates, immutable audit records, constrained state transitions, foreign keys, unique constraints, and idempotency where applicable.
- Never place service-role or secret keys in browser code.
- Keep user-editable metadata out of authorization decisions.

## Schema and migration discipline

- Treat versioned SQL change files in `database/changes` as the reviewed source of truth.
- Add a deterministic assertion file in `database/tests` for each security- or integrity-relevant change.
- Apply changes in Staging first, run database advisors and targeted tests, then promote the same reviewed migration to Production.
- Never edit `main` directly. Use a branch and PR; require CI against the exact head SHA before merge.
- Do not make destructive cleanup based only on unused-index notices or empty-table observations.

## Growth path (need-first)

1. Start with normalized PostgreSQL tables, foreign keys, unique/check constraints, targeted B-tree indexes, and RLS.
2. Measure slow queries and table growth before adding composite/partial indexes, query changes, or caching.
3. Add pagination and bounded query shapes before considering read replicas.
4. Consider partitioning only when table size, write volume, retention, or maintenance windows demonstrate a measurable need.
5. Add search infrastructure, queues, analytics stores, vector search, or a separate service only when a concrete workload cannot be handled economically and safely by the current stack.
6. Keep object storage for user media; store metadata and ownership in PostgreSQL.

## Environment separation

- Staging is for preview and migration verification.
- Production must be a separate Supabase project with separate credentials, Auth redirect settings, backups, and Vercel Production environment variables.
- The legacy `ZYNTRA business` project is isolated; it contains unrelated legacy commerce, payment, ledger, provider-routing, and agent-registry tables. Do not repurpose it for the directory MVP.
- A new Production project is not provisioned by this change. Provisioning remains gated on the user's organization selection and an explicit cost decision if the quote is nonzero.

## Current Staging hardening recorded

- Added indexes for `directory_private.listing_reports.reviewed_by` and `directory_private.provider_profiles.owner_user_id`.
- Consolidated duplicate authenticated SELECT policies on provider profiles and service listings while retaining anonymous published-only reads and authenticated owner visibility.
- The database linter reports no security or health findings after these changes. Remaining unused-index notices are not treated as defects because Staging currently has no user data or workload from which to infer index usefulness.
