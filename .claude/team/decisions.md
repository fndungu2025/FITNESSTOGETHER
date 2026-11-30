# Decision log

Write down every team decision so all agents share it. Newest at the top.

Format:
```
## D-### YYYY-MM-DD: <title>
- Decided by: <agents involved> (+ owner approval yes/no)
- Decision: ...
- Why: ...
- Affects: taxonomy section / feature / doc
```

## D-006 2026-11-30: Usage tracking is opt-in per account
- Decided by: owner, following legal-compliance-advisor and product-manager (product-manager-04)
- Decision: Sign-up has a separate, unticked box to agree to usage tracking tied to the
  account. Users who do not tick it still get an account; the owner sees their account and
  sign-up date but not their detailed usage. Retention figures cover consenting users.
- Why: Consent requirements in privacy law (for example Washington's My Health My Data Act).
- Affects: D-005 (refines it), sign-up, usage_events, owner dashboard

## D-005 2026-11-30: User accounts and identified usage tracking
- Decided by: owner
- Decision: Users sign in, register and create an account to use the app. Usage
  statistics are tied to the account (not anonymous), so the owner can see which people
  keep using the app.
- Why: The owner wants to know whether people keep using the app and to see who they are.
- Affects: replaces the "Your choices are stored only on this device" promise and the
  "on-device only" assumptions in project-brief.md, taxonomy section 5 and the ranking
  and tech plans. Needs, before launch: a new privacy notice and consent wording, a plan
  for teen (13–17) accounts, decisions on what is stored on the server (in particular the
  optional weight range), and an account system. Legal, product and tech plan the "how"
  (board item coordinator-01).

## D-004 2026-11-30: Teens are not asked their weight
- Decided by: owner, following legal-compliance-advisor and product-manager (M-010)
- Decision: The optional weight-range question is not shown to TEEN users. Switching the
  age group to TEEN deletes any saved weight range.
- Why: Data minimisation for minors; body-image safety.
- Affects: onboarding, stored profile, taxonomy section 5

## D-003 2026-11-30: Hide floor core moves by default for Senior 60+ on Comfort
- Decided by: owner, following physical-therapist-safety-reviewer, product-manager and
  ranking-data-scientist (M-002, M-004)
- Decision: For S60 + COMFORT, floor core videos are hidden by default and replaced by
  their bed, seated or standing version. A visible line says floor versions are hidden; a
  setting ("I can get down to and up from the floor safely") shows them. A video with no
  alternative stays hidden and is logged as a catalogue gap. Other profiles: no hiding,
  floor videos ranked lower with an "Includes floor work" badge. Core only for now;
  extending to all floor work needs PT review.
- Why: Safety for older adults who may not get up from the floor safely.
- Affects: ranking stage 1 (safety gates), taxonomy section 5, UX of results and settings

## D-002 2026-11-30: Registered dietitian added
- Decided by: owner
- Decision: Add a registered-dietitian agent; nutrition is now in the team's scope as
  general, weight-neutral education (no individual meal plans or medical nutrition therapy).
- Why: Owner wants nutrition expertise on the team.
- Affects: roster (PROTOCOL.md), docs/TEAM.md, fitness-team skill routing

## D-001 2026-11-30: Team created
- Decided by: owner
- Decision: An expert team of 16 specialist agents plus a coordinating workflow advises on
  the project. Taxonomy v0.1 is drafted from the live site and needs expert review.
- Why: The owner needs domain, business and technical expertise to finish the product.
- Affects: everything
