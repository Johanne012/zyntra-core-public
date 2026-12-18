# Preliminary Threat Model — Directory Discovery MVP

**Status:** PRELIMINARY — design input only; not a security assessment or launch approval  
**Date:** 2026-12-18  
**Scope:** Proposed public directory of businesses and digital service providers, with provider-managed listings and a limited inquiry handoff.

## 1. Purpose and limits

This document identifies plausible abuse and failure paths early enough to shape discovery and later architecture. It is based on the proposed product scope, not on deployed code, measured attack data, a completed privacy impact assessment, or jurisdiction-specific legal advice.

**Evidence status:** The assets and threat scenarios below are design assumptions to validate. No control is claimed implemented.

## 2. System boundary and trust zones

Proposed zones:

1. **Public visitor:** anonymous browsing and search.
2. **Provider account:** authenticated creation and management of listings.
3. **Public listing surface:** content submitted by providers and displayed to visitors.
4. **Inquiry handoff:** a controlled route from a visitor to a provider; exact mechanism remains undecided.
5. **Moderation/operations:** privileged review, suspension, unpublishing, abuse response, and deletion handling.
6. **External dependencies:** hosting, identity, email or messaging, analytics, search, and any future verification provider. None is selected.

Trust boundaries exist between anonymous visitors, authenticated providers, public content, privileged operators, and external services.

## 3. Assets and security objectives

| Asset | Security objective |
|---|---|
| Provider account and recovery channel | Prevent takeover; recover safely |
| Listing content and status | Preserve integrity; prevent unauthorized edits or deceptive status |
| Private contact/account data | Minimize collection and prevent unintended disclosure |
| Inquiry endpoints and provider destinations | Resist spam, abuse, enumeration, and malicious links |
| Moderation actions and audit trail | Restrict privilege; preserve accountability |
| Service availability and search quality | Resist scraping, resource exhaustion, and manipulation |
| Secrets and service credentials | Keep confidential; support rapid revocation |

## 4. Threat actors and capabilities

- Malicious or compromised provider seeking to publish scams, impersonation, prohibited offers, or malicious links.
- Anonymous abuser using automation for scraping, spam, enumeration, or denial of service.
- Fraudster impersonating a legitimate business or misusing another party's details.
- Compromised provider account used to alter listings or redirect inquiries.
- Malicious insider or compromised moderator account abusing privileged actions.
- Compromised or misconfigured third-party service exposing data or credentials.
- Ordinary user making mistaken, misleading, or outdated submissions without malicious intent.

## 5. Initial threat register

Likelihood and impact are **initial qualitative estimates**, not measured probabilities. Reassess after the actual journey and data flows are chosen.

| ID | Threat scenario | Initial risk | Required design response |
|---|---|---|---|
| T-01 | Fake provider or impersonation publishes a convincing listing | High | Clear unverified status; report flow; evidence-based moderation; takedown and appeal process |
| T-02 | Listing contains phishing, malware, or deceptive external links | High | URL handling policy; safe link rendering; reporting; moderation; avoid implying endorsement |
| T-03 | Account takeover changes provider details or redirects inquiries | High | Secure authentication and recovery design; sensitive-change notification; session revocation; audit trail |
| T-04 | Public contact data is harvested for spam or harassment | High | Data minimization; no private contact exposure by default; rate limits; controlled handoff |
| T-05 | Inquiry endpoint is abused for spam, harassment, or resource exhaustion | High | Abuse throttling; quotas; bot controls proportionate to risk; monitoring and disable switch |
| T-06 | Search/listing APIs enable bulk scraping or enumeration | Medium–High | Limit bulk extraction; pagination and rate controls; avoid exposing account identifiers |
| T-07 | Malicious listing content causes stored or reflected script injection | High | Context-aware output encoding; strict input handling; safe content model; security tests |
| T-08 | Moderator privileges are abused or compromised | High | Least privilege; strong operator authentication; logged actions; dual control only where justified |
| T-09 | Deletion request leaves personal data in replicas, logs, or vendors | Medium–High | Data inventory; retention schedule; deletion propagation and exception records |
| T-10 | Cross-border data handling violates applicable obligations | High | Determine operating and launch jurisdictions; map transfers and processors; obtain qualified legal review |
| T-11 | Provider content or contact handoff creates unsafe external interaction | Medium–High | User warnings; no guarantee claims; safe redirects; report and block mechanisms |
| T-12 | Third-party outage, compromise, or lock-in disrupts core discovery | Medium | Minimize critical vendors; export/exit plan; failure-mode design; avoid unnecessary integrations |

## 6. Minimum controls required before a public pilot

These are acceptance requirements, not statements that implementation exists:

- Define allowed and prohibited listing categories and publish provider/listing disclaimers.
- Provide report, suspend, unpublish, removal, and appeal paths with an accountable operating owner.
- Minimize personal data and keep private account contact details private by default.
- Specify authentication, account recovery, authorization, session revocation, and privileged-operator controls before selecting identity technology.
- Threat-model and rate-limit all inquiry and search endpoints; provide an emergency disable path.
- Treat all provider-supplied text, images, and URLs as untrusted input.
- Define deletion, retention, backup, log, and third-party processor behavior.
- Establish monitoring and an incident-response route appropriate to the pilot.
- Test authorization boundaries, injection, abuse throttling, enumeration, and failure behavior against the actual implementation.
- Complete jurisdiction-specific privacy, consumer-protection, intermediary, advertising, and marketplace assessment before public launch.

## 7. Explicit non-goals

This threat model does not authorize or design wallets, custody, payments, money transfer, escrow, trading, investment recommendations, identity-document collection, public direct messaging, or automated financial decisions. Any such capability requires a separate scope and threat model.

## 8. Open questions that block architecture decisions

1. Which first user segment and launch jurisdictions will be validated?
2. Which listing categories are allowed, restricted, or prohibited?
3. Will inquiry handoff be an external contact link or a ZYNTRA-hosted form?
4. What personal data is strictly necessary for providers and visitors?
5. Who performs moderation, what response times are feasible, and how are appeals handled?
6. What deletion and retention obligations apply to the selected operating model?
7. What abuse volume and support capacity can a small operator realistically handle?

## 9. Review triggers

Revisit this model when any of the following changes: user segment, launch country, data collected, inquiry mechanism, identity provider, moderation model, analytics, hosting topology, or introduction of payments, messaging, verification, or AI automation.

**Gate:** No production architecture or public launch is approved by this preliminary model. It informs discovery and the later design review.
