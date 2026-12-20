# ZYNTRA directory MVP — release roadmap

This roadmap is a sequence of evidence gates, not a promise of dates. A phase advances only when its exit evidence is recorded against the exact candidate SHA and target environment.

## Phase 0 — Scope and governance
- [x] Define the first product as a global digital-services directory, not the full future ZYNTRA platform.
- [x] Keep wallets, payments, crypto, trading, messaging, and autonomous agents out of the MVP.
- [x] Use PR-based changes, exact-SHA CI, isolated database validation, and explicit production gates.
- [x] Consolidate the accepted scope, roadmap, API contract, and design tokens into versioned repository documentation: `docs/product/MVP-SCOPE-AND-ACCEPTANCE.md`, this roadmap, `docs/architecture/NEON-BFF-API-CONTRACT-v1.md`, and `docs/design/DESIGN-SYSTEM.md`.

Exit: product scope and acceptance criteria are versioned and match the implementation.

## Phase 1 — Preview foundation
- [x] Same-origin Vercel BFF for Neon Auth and Neon Data API.
- [x] Secure, HttpOnly, SameSite=Lax session-cookie handling.
- [x] Public directory reads through an allowlisted API route.
- [x] Provider profile/listing operations and moderation UI in the candidate branch.
- [x] Ten ordered Neon migrations committed and applied to isolated validation branches.
- [x] Governance, BFF, Neon database, and directory database CI pass on candidate SHA `922d42833d04f0c675749989ec1e9db7cd60e82f`.
- [x] Preview home, public categories, empty listing response, anonymous session state, and unauthenticated private-data denial manually checked.
- [ ] Real browser E2E; the available browser automation path previously reported insufficient credits.
- [ ] Real email OTP delivery and verification.

Exit: a real provider can register, verify, sign in, create a profile/listing, submit a report, and sign out in a browser; a moderator can complete the review workflow.

## Phase 2 — Pilot data and operations
- [ ] Seed a small, permissioned pilot dataset through an approved process; do not fabricate provider records.
- [ ] Provision named moderator/admin accounts through a secure controlled process.
- [ ] Verify moderation queue, report handling, audit access, and abuse controls with real authenticated roles.
- [ ] Define operational alerts, log retention, incident ownership, backup/restore test, and support runbooks.
- [ ] Test accessibility, keyboard navigation, mobile layout, Arabic RTL, and English LTR in a real browser.

Exit: repeatable pilot operations with real test identities and recoverable data.

## Phase 3 — Production readiness
- [x] A dedicated Neon project named `ZYNTRA Production` exists.
- [x] Neon Auth integration exists on its default branch.
- [ ] Apply the ten versioned application migrations to the Production project only after validation and approval.
- [ ] Verify Production schema, RLS, grants, indexes, public views, and role boundaries.
- [ ] Set and verify Production Vercel environment variables only after the database is healthy.
- [ ] Verify trusted origins, localhost policy, email delivery, session lifecycle, and security headers for the real production origin.
- [ ] Complete browser/API regression against the Production candidate without exposing the app publicly.
- [ ] Confirm backup/restore, incident response, rate limits, and rollback procedure.

Exit: Production has the correct schema and configuration; all security and operational acceptance evidence is attached to the exact release SHA.

## Phase 4 — Controlled public launch
- [ ] Promote only the reviewed candidate SHA.
- [ ] Start with limited provider onboarding and moderated publication.
- [ ] Monitor errors, latency, OTP delivery, abuse reports, and provider onboarding.
- [ ] Roll back on defined release-stop conditions.
- [ ] Expand regions/categories only when moderation and support capacity are adequate.

Exit: stable measured operation with no unresolved release-critical security or data-integrity issues.

## Phase 5 — Future platform expansion (separate decisions)
Potential later work: provider payments, cross-border settlement, wallets, accounting, blockchain assets, business workspaces, AI gateway/agents, and advanced analytics. Each requires a separate business case, architecture decision, regulatory review, threat model, cost model, and isolated proof of need. None is implied by completion of this directory MVP.
