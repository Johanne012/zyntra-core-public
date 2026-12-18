# Initial Product Scope — Global Services & Trade Directory

**Status:** PROPOSED — discovery baseline only  
**Date:** 2026-12-18  
**Evidence status:** UNPROVEN; no user research or market validation is claimed.

## 1. Product direction

ZYNTRA's long-term ambition is a global digital platform. The first release must not attempt to implement that entire ambition.

The proposed starting point is a **global directory of businesses and digital service providers**, designed to help people and small traders discover relevant providers across borders and make an initial business inquiry.

This is a deliberately narrow, non-custodial, non-transactional entry point. It can validate whether users will create useful profiles, publish services, discover one another, and initiate legitimate business relationships before ZYNTRA assumes payment, identity, or regulated-finance complexity.

## 2. Initial audience hypothesis

- Individuals and small traders looking for services or business contacts across borders.
- Small businesses and independent service providers seeking discoverability beyond their home market.
- New entrepreneurs who need a clear way to present what they offer and how to be contacted.

These are hypotheses, not validated segments. The first research cycle must identify which group has the strongest repeated problem and willingness to contribute useful listings.

## 3. Proposed first user journey

1. A visitor browses or searches public business and service listings.
2. The visitor opens a listing and reviews its location, service area, description, languages, and publicly supplied contact method.
3. A provider creates an account and submits a profile or service listing.
4. The provider can edit, unpublish, or request deletion of their listing.
5. A visitor contacts the provider through a controlled inquiry handoff; ZYNTRA does not process a payment or guarantee the provider.

## 4. MVP capability boundary

### Candidate capabilities

- Public provider and service profiles.
- Search and filtering by service category, country/region, and supported language.
- Provider-managed listing creation, editing, unpublishing, and deletion request.
- Clear listing status: user-submitted, under review, published, suspended, or removed.
- Basic abuse reporting and moderation workflow.
- Accessible, mobile-first, responsive interface.
- Privacy-conscious contact handoff that does not expose private account data.

### Explicit exclusions for the first release

- Wallets, custody, deposits, withdrawals, money transfer, payment processing, escrow, payouts, or refunds.
- Cryptocurrency issuance, exchange, brokerage, trading, or investment recommendations.
- Credit, lending, insurance, or financial-product distribution.
- Claims that providers, identities, credentials, or listings are verified unless a separately defined verification process and evidence exist.
- Public user-to-user direct messaging until abuse, retention, moderation, and privacy controls are designed.
- Complex AI agents, automated financial decisions, or autonomous account actions.
- Mobile native applications before the responsive web journey is validated.

## 5. Trust, safety, and privacy requirements

- Treat profile and service information as user-generated and potentially inaccurate.
- Never imply that a listing is endorsed, vetted, or guaranteed by ZYNTRA unless a documented verification program exists.
- Provide report, suspend, unpublish, and removal workflows before public launch.
- Minimize personal data; do not expose private email addresses or phone numbers by default.
- Define account recovery, access control, deletion, retention, and audit requirements before selecting identity or storage technology.
- Protect inquiry endpoints against spam, scraping, enumeration, and abusive automation.
- Do not collect identity documents or financial credentials in this MVP.
- Publish clear terms, privacy notices, provider disclaimers, and jurisdiction-specific availability rules after qualified legal review.

## 6. Internationalization requirements

- Do not assume Algeria is the primary market or that one country represents the global user base.
- Store country and region as explicit structured fields; do not infer legal jurisdiction solely from interface language.
- Plan for Unicode, right-to-left and left-to-right layouts, multiple time zones, and localized content.
- Separate user-facing language from provider location and service coverage.
- Do not hard-code one currency or one payment rail into the directory model.

## 7. Validation plan before implementation

The following evidence is required before committing to a runtime or schema:

1. Interview people from at least two candidate user groups in more than one region.
2. Identify the most frequent discovery/contact failure in their current workflow.
3. Test a clickable or manually operated directory prototype with real candidate providers and visitors.
4. Confirm providers can supply accurate listing content and maintain it.
5. Test whether visitors understand the difference between a published listing and a verified provider.
6. Review privacy, consumer-protection, intermediary, advertising, and marketplace obligations in the first intended launch jurisdictions.

Do not treat registrations, page views, or listing counts alone as proof of product-market fit.

## 8. Proposed success signals

- Providers can create and maintain complete, useful listings without assistance.
- Visitors can find a relevant provider and understand the limits of the listing.
- A measurable share of legitimate inquiries reaches providers successfully.
- Abuse, fraudulent listings, complaints, and removal requests can be handled within a defined operational process.
- Repeat provider activity and repeat visitor discovery occur without paid acquisition being assumed.

Numeric targets must be set after baseline research, not invented in advance.

## 9. Decisions still open

- First validated user segment and launch regions.
- Initial service categories and prohibited categories.
- Whether inquiries use external contact handoff or an internal form.
- Moderation staffing, escalation, and provider appeal process.
- Account and data lifecycle requirements.
- Legal entity, operating jurisdictions, and launch availability.
- Technology stack and hosting topology.

## 10. Gate

**Do not start production implementation from this proposal alone.** First validate the problem, user journey, moderation model, privacy requirements, and launch-jurisdiction obligations. Then compare candidate technologies against those requirements using the ZYNTRA technology registry.
