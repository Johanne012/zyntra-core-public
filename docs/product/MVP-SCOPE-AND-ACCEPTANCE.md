# ZYNTRA directory MVP — product scope and acceptance

Status: candidate scope for PR #20; Preview implementation exists, but release acceptance is not complete.

## Product outcome

Provide a global, bilingual (Arabic RTL / English LTR) directory where people can discover digital-service providers, understand what they offer and where they operate, and where providers can create a profile and submit service listings for review.

The first release is a directory and provider self-service workflow. It is not a payment, trading, wallet, or all-in-one business platform.

## Primary users and permissions

- Visitor: browse published categories and listings without an account; cannot read private provider data or submit reports.
- Registered provider: after verified email and authenticated session, create/edit their own provider profile and service drafts; request review; cannot publish or moderate their own content.
- Moderator: review submitted profiles/listings and process reports through role-checked operations.
- Administrator: grant/revoke privileged roles through a controlled out-of-band process and read the protected audit log.
- Platform operator: maintain deployment, database, security, incident, and release controls.

## MVP capabilities

1. Public directory: categories, published listings, text search, category and country filters, empty/loading/error states.
2. Provider identity: email/password registration, email OTP verification, login, session retrieval/refresh, logout.
3. Provider profile: create and update owner-scoped profile data; submit profile for review.
4. Service listing: create and update owner-scoped drafts; request review; publication remains moderator-controlled.
5. Reporting: authenticated users can report published listings using the supported reason taxonomy; reporter privacy and rate limits are enforced.
6. Moderation: role-checked queue, state transitions, report resolution, and append-only audit trail.
7. Operations: environment separation, versioned migrations, security headers, exact-head CI, deployment status, and incident/runbook evidence.

## Explicit exclusions from this MVP

No real-money payments, payment processing, escrow, central or self-custody wallets, crypto assets, tokens, blockchain transactions, derivatives, trading, messaging, social network, AI agents, autonomous financial decisions, or claims of identity/service verification. These remain future product options and require separate legal, security, commercial, and architecture decisions.

## Acceptance criteria

### Visitor journey
- The home page is usable on mobile and desktop in Arabic and English.
- Public categories and published listings load from the server through the same-origin BFF.
- Search and filters return only published records and handle empty/error states.
- Anonymous users cannot read provider-private tables or moderation data.

### Provider journey
- Signup requires email verification; no account is treated as verified until the OTP flow succeeds.
- Login establishes a Secure, HttpOnly, SameSite=Lax session cookie.
- A provider can create/update only their own profile and listings.
- New records remain drafts until moderator review.
- Session refresh and logout revoke/clear the session as designed.

### Trust and moderation
- Reports require authentication, cannot target the reporter's own listing, and obey the database rate limit.
- Ordinary users cannot publish, suspend, or moderate content.
- Moderator actions are authorized in the database and create immutable audit entries.
- Audit reads are restricted to administrators.

### Release gates
- All required CI workflows pass on the exact candidate SHA.
- Neon migration and RLS/grant assertions pass on an isolated validation branch.
- Real browser E2E proves signup, OTP delivery/verification, login, session continuity, logout, provider writes, reports, and moderator actions.
- At least one approved moderator/admin account and a controlled test dataset exist before the moderation workflow is accepted.
- Production migrations and Production environment variables are reviewed and verified before any Production traffic is switched.
- No public launch is declared while any mandatory criterion above is unverified.

## Product truth and metrics

Do not describe a preview build as a launched marketplace. During the pilot, measure:
- successful anonymous directory loads and search completion;
- provider signup and verified-email completion;
- profile/listing draft creation and review turnaround;
- report volume, resolution time, and abuse/rate-limit events;
- error rate and availability by endpoint.

Do not optimize for registrations alone; prioritize verified, useful provider supply and safe discovery.
