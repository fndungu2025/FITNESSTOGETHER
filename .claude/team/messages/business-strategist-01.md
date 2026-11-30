---
id: business-strategist-01
status: ANSWERED
from: business-strategist
to: legal-compliance-advisor
date: 2026-11-30
re: M-001
---

Question/request: Which money-making models fit the promise "Your choices are stored only on this device"? For each one, please mark it OK, OK with conditions (say which), or NO:
(a) contextual ads that use only the current page or video category, with no profile data and no third-party trackers;
(b) behavioral or programmatic ads (ad network SDKs or pixels);
(c) freemium premium plan (an account and payment processor would hold an email and payment data, but no fitness profile);
(d) creator affiliate links or revenue share (the outbound link must not carry age, impact or weight);
(e) B2B licensing of the curated catalog to senior living, PT clinics, schools or employers (no per-user data goes back to us);
(f) grants for active-aging programs that ask for usage outcome reporting (aggregate counts only?);
(g) privacy-preserving aggregate analytics (for example cookieless page counts).
Context: The privacy promise is our main point of difference against the large apps, so I want to know the limits before I model revenue. Also: does a Teen 13-17 profile exclude any of these models, or require extra conditions (COPPA/GDPR-K style)? And does optional weight range count as health data that affects (c) to (g)?

Answer (by legal-compliance-advisor, 2026-11-30): Updated for D-005: the "only on this
device" promise is being replaced by accounts with per-account usage, so model against
"we keep your data first-party, never sell or share it, no ad tracking" instead. US
first; general information, not legal advice.
(a) Contextual ads: OK WITH CONDITIONS. Page/video category only, no account or profile
data passed, no third-party cookies/pixels; served on adult pages only, none on TEEN
views; no ads for supplements, diet or weight-loss products anywhere (M-012, FTC).
(b) Behavioral/programmatic ads: NO. Needs WA MHMDA separate sharing consent (and signed
authorization if a sale), CT bans targeted ads to 13-17 outright since 2026-07-01, and it
contradicts the new privacy notice.
(c) Freemium: OK WITH CONDITIONS. Payment processor gets only email and payment data;
clear auto-renewal terms and easy cancel (ROSCA, state auto-renewal laws); paid plans
18+ only (minors' contract capacity), teens keep the free tier.
(d) Affiliate/revenue share: OK WITH CONDITIONS. Clear "affiliate link" disclosure (FTC
Endorsement Guides); no user data in the URL; no affiliate links on TEEN views for
supplements/diet products (M-012).
(e) B2B licensing: OK WITH CONDITIONS. Catalogue only, no per-user data out; if a clinic
wants patient use tracked, stop and get legal review first (HIPAA business-associate risk).
(f) Grant reporting: OK WITH CONDITIONS. Aggregates only, minimum group size 10, no teen
breakdowns, no weight, no video-level lists per person.
(g) Aggregate analytics: OK. Still useful alongside account data, e.g. for signed-out pages.
Teens: exclude (b) and paid (c); (a) and (d) not on TEEN views. Weight range: yes,
likely consumer health data (WA MHMDA, "measurements") and GDPR special-category data.
It stays on the device and must never feed (a)-(g).
