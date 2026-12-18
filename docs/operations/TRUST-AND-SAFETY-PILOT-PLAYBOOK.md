# Trust and Safety Pilot Playbook — Directory MVP

**Status:** PROPOSED — operating procedure for a small, manually managed pilot  
**Evidence status:** No moderation team, response SLA, or operational capability is claimed to exist.

## 1. Operating principle

A directory that publishes user-submitted provider information must be able to correct, suspend, and remove it. Do not open public submissions until a named operator can handle reports and emergency removal. If the operator is unavailable, pause new submissions or publication rather than leave unsafe content unmanaged.

This playbook assumes a small pilot and does not assume paid staff, automated moderation, or 24/7 coverage.

## 2. Listing state model

| State | Meaning | Public visibility | Allowed next actions |
|---|---|---|---|
| Draft | Provider is preparing a submission | No | Edit, submit, delete |
| Submitted | Awaiting the pilot's basic policy checks | No | Review, request correction, reject |
| Published — unverified | Meets publication rules; identity/service not independently verified | Yes, with clear label | Edit, report, suspend, unpublish |
| Needs correction | Missing, inconsistent, or potentially misleading information | No or limited according to documented rule | Provider edits, operator rechecks |
| Suspended | Temporarily hidden due to credible concern or policy breach | No | Investigate, reinstate, remove |
| Removed | Listing no longer published | No | Appeal or closure record |
| Deletion requested | Provider requests deletion of account/listing data | No new publication | Verify requester proportionately; execute lifecycle process |

Do not use “verified”, “trusted”, “approved provider”, or equivalent language unless a separately specified verification procedure supports the exact claim.

## 3. Report categories

Provide simple categories:
- Impersonation or false affiliation.
- Scam, deceptive offer, or suspicious payment request.
- Malicious or unsafe external link.
- Prohibited or illegal content.
- Harassment, threats, or exposure of private information.
- Incorrect, outdated, or unauthorized listing information.
- Other safety concern.

Collect only the listing reference, category, and a short optional explanation. Do not require a reporter to submit identity documents or sensitive details.

## 4. Triage priority

| Priority | Example | Immediate action |
|---|---|---|
| P0 — urgent | Credible threat of physical harm, exposed sensitive personal data, active malicious link, account compromise with ongoing harm | Hide or disable affected content/path immediately where possible; preserve minimal evidence; escalate to appropriate authorities/platforms when warranted |
| P1 — high | Credible impersonation, scam reports with specific evidence, repeated abuse, compromised provider account | Temporarily suspend affected listing or inquiry route; investigate before reinstatement |
| P2 — normal | Inaccurate category, outdated description, non-urgent policy concern | Queue correction or review; restrict visibility if the content is materially misleading |
| P3 — low | Cosmetic edits, general feedback, duplicate listing | Handle in normal maintenance |

These are triage classes, not promised response-time SLAs. Publish support hours and realistic response expectations before accepting public reports.

## 5. Minimal review procedure

1. Record the report with a unique internal reference and timestamp.
2. Check whether the report identifies a specific listing and a concrete concern.
3. If immediate harm is plausible, hide the listing or disable the relevant handoff while investigating.
4. Review only evidence necessary to decide the report; do not collect unrelated personal data.
5. Choose and record: no action, correction requested, temporary suspension, removal, or escalation.
6. Notify the provider where safe and appropriate; do not expose reporter identity by default.
7. Provide a simple appeal route for non-urgent decisions.
8. Close the case with reason, action, and any follow-up date.
9. Apply the data retention and deletion rules to report evidence.

Do not promise that reports will always be resolved within a fixed time until actual capacity has been measured.

## 6. Emergency controls

Before a pilot, the operator must know how to:
- Unpublish a single listing quickly.
- Disable all new submissions.
- Disable inquiry handoff globally or by affected category.
- Revoke a compromised provider session or access credential.
- Publish a service notice if discovery or contact is unsafe.
- Preserve minimal incident evidence without exposing it publicly.

Test these controls in a non-production rehearsal. A control that exists only in a document is not operationally ready.

## 7. Abuse patterns and response

- **Spam submissions:** throttle or pause submissions; deduplicate; require correction or additional friction only where proportionate.
- **Scraping:** reduce bulk exposure; apply rate limits; avoid exposing private identifiers; monitor unusual access.
- **Fake or misleading providers:** label unverified status; request correction; suspend when credible evidence indicates deception.
- **Malicious URLs:** avoid unsafe automatic previews; use safe link handling; remove or suspend suspicious destinations.
- **Harassment / doxxing:** hide affected content, restrict access to reports, and follow an incident response path.
- **Provider account takeover:** suspend sensitive changes and listing publication; revoke sessions; use the documented recovery process.
- **Coordinated false reports:** do not treat report volume alone as proof; assess evidence and preserve appeal.

## 8. Small-operator capacity limits

For a one-person or very small pilot:
- Limit the pilot to one narrow category and a small, manually curated provider set.
- Keep publication approval manual.
- Do not enable public direct messaging or internal message storage.
- Do not promise round-the-clock support.
- Pause new listings when the queue exceeds safe handling capacity.
- Do not add high-risk categories (financial services, medical, legal, employment, housing, or other regulated/high-impact services) without a separate policy and legal review.
- Track time spent per report and per listing; use the data to decide whether the operating model is sustainable.

## 9. Operational metrics

Track weekly:
- New submissions and published listings.
- Reports by category and priority.
- Time to first triage and time to closure (actual observed, not promised).
- Listings corrected, suspended, removed, or reinstated.
- Repeat offenders and suspected coordinated abuse.
- Appeal outcomes.
- Inquiry handoff failures and complaints.
- Operator hours and backlog.
- Privacy or security incidents and deletion requests.

Do not optimize for listing count while ignoring report backlog, quality, or harm.

## 10. Pilot start / pause / stop gates

**Start only if:** report channel works; an accountable operator is named; listing state and unverified labels are visible; takedown and inquiry-disable controls have been rehearsed; privacy and retention rules are defined; prohibited categories are documented.

**Pause new submissions or inquiries if:** operator capacity is exceeded, emergency controls fail, a serious incident is unresolved, or the listing quality cannot be maintained.

**Stop the pilot if:** repeated serious abuse cannot be contained, privacy obligations cannot be met, or safe operation requires staffing or cost beyond the approved limit.

## 11. Gate

This is a proposed manual playbook, not evidence that moderation is staffed, automated, or legally sufficient. No public submission or inquiry feature should be enabled until the operating owner, support hours, escalation route, and emergency controls are real and tested.
