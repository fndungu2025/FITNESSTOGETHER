# FitnessTogether roadmap

Owner: product-manager. Last updated 2026-11-30. The owner has the final word on scope.

Vision: "Find workouts that fit you, by age, by how you like to move, and by what you
want to work on."

Prioritisation: MoSCoW inside each horizon. "Now" = needed for the MVP launch.

## Owner decisions this roadmap is built on
- **D-003**: Senior 60+ on Comfort: floor core videos hidden by default, replaced by bed,
  seated or standing versions; visible "floor versions hidden" line; setting to show them;
  no alternative = stays hidden and is logged as a catalogue gap.
- **D-004**: Teens are never asked their weight; switching to TEEN deletes a saved weight.
- **D-005**: Users register and sign in to use the app; usage is tied to the account so the
  owner can see who keeps using it. Replaces the "stored only on this device" promise.

## Now (MVP)

### Must
1. **Account sign-up and sign-in** (D-005): email + password or email magic link, email
   verification, password reset, sign out. Sign-up asks only email, age group (as a
   bracket, not birth date) and acceptance of terms and privacy notice.
2. **Age gate**: under-13 cannot create an account (neutral age question, no hint about
   the cut-off, no retry loop). Teen 13-17 account rules as set by legal-compliance-advisor.
3. **New privacy notice and consent wording** replacing "stored only on this device";
   signed off by legal-compliance-advisor before launch. Banner text updated.
4. **Onboarding after sign-up**: age group, movement style, body focus (max 2, default No
   preference), optional weight range (not shown to TEEN, D-004). Saved to the account.
5. **Ranked results** with safety exclusions first, then preference ranking; never zero
   results (relax focus, then duration, never safety). D-003 rule for S60 + COMFORT.
6. **Video detail page** with safety notes, regression and progression, "stop and see a
   doctor" red flags.
7. **Usage events tied to the account**, using tech-lead's fixed event list
   (coordinator-01): session_start, video_open (= workout started), workout_done (= workout
   completed, user taps "I did it"). Sign-up and onboarding completion are read from the
   account and profile created_at timestamps. No free text, no symptoms.
8. **Delete my account and data** in settings (removes profile, weight, events).
9. **Edit profile** (change age group, style, focus, weight; remove weight anytime).
10. **Owner dashboard v1** (see below), read-only, owner sign-in only.

### Should
- **Favorites** saved to the account.
- **Workout history** ("You did 3 workouts this week") visible to the user.
- Weekly email reminder, opt-in only, unsubscribe in one tap (off by default for teens
  pending legal).
- Download my data (export).

### Could
- Sign in with Google / Apple.
- Simple weekly goal the user sets ("2 workouts a week") with gentle progress, no streak
  shaming.

### Won't (this release)
- Free-text search (blocked until supportive-message copy is signed off, M-010).
- Social features, public profiles, leaderboards.
- Plans/programmes, payments.

## Next
- UPPER and BACK body focus.
- Extend D-003 floor hiding beyond core (needs PT review).
- Free-text search with the signed-off supportive message.
- Multi-week plans (beginner 4-week starter per persona).
- Dashboard v2: cohort charts by age group and style, catalogue-gap report.
- Personalised ranking from history (with ranking-data-scientist).

## Later
- Community (groups, workout buddies), with moderation and minor protections.
- Paid tier / partnerships (business-strategist).
- Native mobile apps.

## How "people keep using the app" is measured
All metrics are per account, computed daily. Primary activity = **workout started**
(video_open); a session_start alone does not count as "active".

| Metric | Definition | MVP target (to revisit after 4 weeks of data) |
|---|---|---|
| Onboarding completion | accounts with onboarding_completed / accounts signed_up | >= 80% |
| Time to first workout | median minutes from signed_up to first workout_started | < 10 min |
| Activation | % of new accounts with >= 1 workout_started in first 7 days | >= 50% |
| Weekly active users (WAU) | accounts with >= 1 workout_started in the last 7 days | trend up |
| Workouts completed per week | workout_completed per WAU | >= 2 |
| 4-week retention (north star) | % of a sign-up week's cohort with >= 1 workout_started in week 4 (days 22-28) | >= 25% |
| Lapsed | accounts with no workout_started for 14+ days | trend down |

## Owner dashboard v1
One page, owner-only, behind sign-in with an owner role.
1. **Headline tiles**: total accounts, new this week, WAU, 4-week retention, workouts
   completed this week.
2. **Funnel**: signed up -> onboarding completed -> first workout started -> first
   workout completed.
3. **Retention table**: one row per sign-up week, columns week 1-4 (% still active).
4. **People list** (D-005): display name or email, sign-up date, age group, last active
   date, workouts in last 28 days, status (Active / Lapsed / New). Sortable, filterable by
   status and age group. Never shows weight range or body focus; teen rows follow legal
   rules (may be masked).
5. **Top videos**: most started and most completed this week; catalogue gaps (D-003).

## Definition of done (every story)
- Acceptance criteria met and tested.
- Safety review (physical-therapist-safety-reviewer) for any exercise content or ranking
  rule.
- Accessibility check (ux-accessibility-designer): WCAG 2.2 AA, senior-friendly sizes.
- Legal check (legal-compliance-advisor) for anything touching personal data, minors,
  health claims or video licensing.
- Event tracking added where the story affects a metric above.
