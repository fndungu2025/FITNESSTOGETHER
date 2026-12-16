# Memory: legal-compliance-advisor

Private, durable memory for the legal-compliance-advisor agent. Only this agent edits it.
Keep under 200 lines; update or remove outdated lines. No personal data about app users.

## Owner preferences
- D-005 (2026-11-30): owner wants accounts and per-account usage to see who keeps using the
  app. Plan the "how", do not relitigate the "whether".

## Decisions I was part of
- 2026-11-30 M-010 (teen belly-fat question): weight question hidden for TEEN, stored weight
  deleted on switch to TEEN; disordered-eating signals -> on-device static supportive message
  + helplines (988 first), never logged/stored/sent; app copy never makes spot-reduction or
  rapid-loss claims; do not rewrite creator titles. OK WITH CONDITIONS.
- 2026-11-30 M-011: "Core & belly: strength, stability and posture" and teen card line OK.
  Banned phrases (flat belly, burn/lose belly fat, summer/bikini body, melt, shred, lose X lbs,
  in X days, skinny, before/after, etc.) -> EXCLUDE for TEEN (curator override for debunk
  videos), down-rank for adults. No ads targeted at teens.
- 2026-11-30 M-012(a): teen nutrition copy OK with no nutrient-outcome claims; TEEN excludes
  videos promoting supplements, fat burners, detox, fasting, diet products, incl. sponsor
  segments/affiliate links; curator must check description/video for every TEEN-tagged item.

- 2026-11-30 coordinator-01 (D-005 accounts + identified usage): OK WITH CONDITIONS.
  Remove "stored only on this device" at go-live; privacy notice + terms + WA Consumer
  Health Data Privacy Policy; separate unticked consent for account-linked tracking;
  neutral age gate, under-13 blocked; teens: no ads/sale/social/marketing email, masked
  email on owner dashboard; weight stays on device (server NOT approved); retention 13
  months raw events, 24 months inactive -> delete, deletion within 30 days; DPAs, US
  region, no third-party trackers. Tech-lead chose Supabase + Netlify Functions.
  Follow-up legal-compliance-advisor-01 (tech-lead, product-manager).
- 2026-11-30 business-strategist-01 (revenue models, post D-005): (a) contextual ads OK w/
  cond (adult pages only), (b) behavioral ads NO, (c) freemium OK w/ cond (18+ paid),
  (d) affiliate OK w/ cond, (e) B2B OK w/ cond (HIPAA flag if clinics track patients),
  (f) grants aggregate only, min group 10, (g) aggregate analytics OK.

- 2026-12-15 M-006: core cards keep PT M-002(c) breathing + red-flag copy verbatim + "Not
  medical advice. Full disclaimer" link; never "safe for seniors"/"PT-approved"; label OK.
- 2026-12-15 growth-marketer-01(a): myth-busting SEO page OK; query as question in title OK,
  answer up front; meta/OG/slug/alt must not read as a promise; no pixels; teen-safe copy.
  (b) adult-only school outreach OK; student accounts via schools = new review (FERPA).
- 2026-12-15 content-curator-01: PLATFORM_EMBED enough for free curated listings; written
  permission for marketing use, partner badge, sponsored, paid tier, clips. nocookie for all,
  skip MFK for all; re-check on add, every 30 days, before features, on reports.
- 2026-12-15 product-manager-02: reminder email = service msg if no promo; manual export OK
  at launch (30 days, JSON/CSV). BLOCKING: age gate before email on sign-up (COPPA).
- 2026-12-15 tech-lead-03: weight device only; teen rows pseudonymous; no parental consent
  needed for 13-17; retention 13m/24m confirmed.
- 2026-12-15 supabase-auth-engineer-01 (D-007 login): OK WITH CONDITIONS. "Email only kept"
  inaccurate (Supabase stores Google name/picture in auth metadata) -> honest wording; scopes
  openid email profile; age gate guards login too (OAuth auto-creates accounts), age band
  only, under-13 -> delete + block retry; reset emails = transactional, no promo. Recommend
  public sign-ups off until /privacy/ + /terms/ live. Delivered docs/legal/app-copy.md
  (footer, login notice, terms line, embed notice, Agent Console notice, Resources links).

## Facts I verified (with source and date)
- 2026-12-15 Supabase OAuth: identity_data holds provider profile data (supabase.com docs,
  identities); exact Google fields not confirmed in docs, check a test sign-in.
- 2026-12-15 Google API Services User Data Policy: privacy policy URL on OAuth client, same
  domain; prominent disclosure; Limited Use applies to derived data.
- 2026-12-15 Anthropic API: inputs/outputs deleted within 30 days by default, no training by
  default; covered models have mandatory 30-day safety retention from 2026-06-09.
- 2026-12-15 Texas SB 2420 (app store age verification): enjoined Dec 2025, 5th Cir stayed
  injunction June 2026, SCOTUS allowed enforcement July 2026 (SCOTUSblog, MoFo). Applies to
  app-store apps; re-check before native app. Utah status not verified.
- 2026-12-15 YouTube Developer Policies III.E.4.j: must check MFK status via Data API before
  embedding; 30-day refresh/delete for stored titles/descriptions. developers.google.com not
  fetchable from session; thumbnail/paid-access rules unverified.
- CAN-SPAM primary-purpose test (16 CFR 316.3): promo content can make a reminder commercial.
- 2026-11-30 Amended COPPA Rule: effective 2025-06-23, compliance 2026-04-22; neutral age
  collection required for mixed audience; FTC age-verification policy statement 2026-02-25
  (Federal Register 2025-05904; Davis Polk; Toy Association).
- 2026-11-30 CT SB 1295 amendments in force 2026-07-01: flat ban on targeted ads and sale of
  data for 13-17 with actual knowledge/wilful disregard (Wiley, Foley). CO SB 24-041:
  13-17 consent themselves for targeted ads (BCLP).
- 2026-11-30 WA MHMDA: separate consents for collection and sharing; sale needs signed
  authorization; collection without consent only if necessary for requested service
  (Cooley, IAPP).
- 2026-11-30 FTC HBNR amended 2024 (effective 2024-07-29): PHR = "technical capacity to draw
  information from multiple sources"; fitness apps may be covered (FTC, Federal Register
  2024-10855). App-specific analysis needed.
- 2026-11-30 NY Gen Bus Law s391-oo: bans sale of OTC weight-loss / muscle-building
  supplements to under-18s, in force 2024 (Fortune, EBG law blog).
- 2026-11-30 California AB 2030 reportedly signed Sept 2026 (similar ban); effective date not
  verified (NutraIngredients, Haynes Boone). NJ A5487, AK HB326, HI SB2106 pending.
- 2026-11-30 WA MHMDA (RCW 19.373): consumer health data includes "bodily functions, vital
  signs, symptoms, or measurements"; weight likely covered (IAPP, WA AG).
- 2026-11-30 ANAD helpline commonly listed as 1-888-375-7767, but sources conflict on hours
  and one lists another number; verify on anad.org before publishing.
- FTC Gut Check guide (2014) lists implausible weight-loss claims; FTC has challenged
  "tummy flattening" spot-fat-loss claims.

## Open questions / follow-ups
- M-001: taxonomy v0.1 review in my lane still pending.
- Confirm product-manager moves age gate before email in ROADMAP Must 1 (product-manager-02).
- Helpline numbers: re-verify before launch and quarterly.
- Is the app in scope of the UK Online Safety Act (curated search)? Uncertain; check if UK launch.
