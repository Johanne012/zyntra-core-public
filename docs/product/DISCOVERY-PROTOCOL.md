# Product Discovery Protocol — Global Services & Trade Directory

**Status:** PROPOSED — research protocol, not completed research  
**Date:** 2026-12-18  
**Evidence status:** UNPROVEN; no interviews, commitments, or demand are claimed.

## 1. Decision to make

Determine whether one narrow, repeated cross-border discovery problem is important enough to justify a small directory pilot. Do not validate the entire long-term ZYNTRA platform at once.

The competing hypotheses are:

- **H1 — Provider discovery:** people and small traders struggle to find relevant, reachable providers across borders.
- **H2 — Provider visibility:** small businesses and independent providers struggle to reach credible customers outside their immediate network.
- **H3 — Trust and contact:** the main obstacle is not discovery but confidence in listings and safe first contact.

The research must be able to reject all three.

## 2. Research guardrails

- Start with problem interviews, not a product pitch.
- Ask about recent real behavior, not hypothetical willingness to use an app.
- Do not collect identity documents, payment details, sensitive personal data, or unnecessary contact data.
- Obtain consent before recording or quoting; anonymize notes.
- Do not publish participant details or provider listings without explicit permission.
- Do not describe a participant, provider, or listing as verified unless a defined verification process exists.
- No paid acquisition, paid research panels, or technology purchases are assumed.

## 3. Small, balanced sample

Target **12–18 conversations** as an initial directional sample, not a statistically representative survey:

- 6–9 people who recently searched for a cross-border service or business contact.
- 6–9 small providers or independent service businesses seeking customers beyond their immediate market.
- Include at least two distinct regions and more than one language context where practical.
- Record recruitment source and selection bias; do not claim global representativeness.

If the sample cannot be recruited, record the limitation and do not manufacture evidence.

## 4. Interview script

Ask each participant about a specific recent event:

1. Tell me about the last time you needed to find a provider/customer across a border.
2. What triggered the search, and what did you do first?
3. Which channels or platforms did you try? What did each cost in time, money, or effort?
4. Where did the process fail or become uncertain?
5. How did you judge whether the other party was legitimate and suitable?
6. What happened after first contact? Was there a successful outcome?
7. How often has this happened in the last 3–6 months?
8. What workaround do you use now, and why is it insufficient?
9. What information would you refuse to publish publicly?
10. What would make you stop using a directory or distrust a listing?

Provider follow-ups:
- How do customers currently discover you?
- Which channels generate real inquiries rather than views?
- How do you keep business information accurate?
- Would you maintain a listing? What would make that worthwhile?

Avoid asking “Would you use ZYNTRA?” as evidence of demand.

## 5. Evidence capture

For each conversation, record only:
- Anonymous participant code and broad segment.
- Broad region and language context, only as needed.
- Date and recruitment channel.
- Recent concrete problem and current workaround.
- Frequency and consequence, as reported.
- Existing alternatives and their shortcomings.
- Trust and privacy concerns.
- Verbatim short quotes only with consent.
- Researcher interpretation, clearly separated from participant statements.
- Confidence and unresolved contradictions.

Maintain a simple evidence ledger with source, date, claim, evidence type, confidence, and counter-evidence. Never turn an inference into a participant fact.

## 6. Low-cost manual experiment

Before writing application code:

1. Create a small, manually curated sample of provider profiles using only information providers explicitly authorize for this test.
2. Use a simple no-code document or spreadsheet as the private operator interface; do not expose personal data publicly.
3. Invite a small set of real visitors from the target segment to find a provider for a concrete need.
4. Observe whether they find a relevant match, understand listing limitations, and successfully make contact.
5. Ask providers whether inquiries were relevant and whether they would maintain the listing.
6. Record failed searches, inaccurate data, spam, confusion, and moderation workload—not only successful matches.
7. Delete test data on the agreed schedule and honor withdrawal requests.

This is a concierge experiment, not a public launch, verification service, or production system.

## 7. Measures and decision rules

Track:
- Share of participants with a recent, concrete problem.
- Frequency and consequence of the problem.
- Existing workaround and evidence of dissatisfaction.
- Share of test visitors who find a relevant provider without operator intervention.
- Share of attempted contacts that reach a responsive provider.
- Provider willingness to supply and maintain accurate information.
- Time and manual effort required per successful match.
- Reports, suspicious listings, privacy concerns, and moderation effort.

Do not set arbitrary conversion targets before observing a baseline. Before the experiment, write down what evidence would justify continuing, changing segment, or stopping.

**Continue** only if multiple independent participants describe the same recent problem, the manual test demonstrates a real user outcome, providers will maintain useful data, and the trust/moderation burden appears manageable.

**Change direction** if the problem is real but belongs to a different segment, geography, category, or contact workflow.

**Stop or defer** if the need is infrequent, existing channels solve it adequately, providers will not maintain listings, users do not trust the model, or moderation/privacy costs exceed realistic operating capacity.

## 8. Research outputs required before technology selection

- Interview synthesis with anonymized evidence and counter-evidence.
- Chosen first segment and use case, or explicit decision that none is validated.
- Narrow user journey and acceptance criteria.
- Manual experiment results and limitations.
- Initial category and launch-region shortlist.
- Updated preliminary threat model and data inventory.
- List of legal questions for qualified counsel in intended launch jurisdictions.
- Decision record: proceed to prototype / revise hypothesis / stop.

## 9. Proposed timebox

Run one focused research cycle over **10 working days**, subject to participant availability. If recruitment or evidence quality is insufficient, extend only with a stated reason; do not substitute assumptions for missing evidence.

## 10. Gate

No framework, database, identity provider, payment provider, hosting topology, or production implementation should be selected from this protocol alone. Technology comparison begins only after the user problem, first journey, data needs, trust model, and pilot constraints are evidenced.
