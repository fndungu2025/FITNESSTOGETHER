# MVP flow: screens and acceptance criteria

> **Update 2026-12-15 (D-007, D-008):** login is now email+password plus Continue with Google, owner pages are `super_admin` only, and the Supabase secret/service key is never used. Where this file says magic link, service key or "owner role", follow docs/security.md and docs/knowledge/supabase-auth/ instead. Full rewrite pending (supabase-auth-engineer-01).

Owner: ux-accessibility-designer. Draft 2026-12-15, answering product-manager-01.
Built on D-003 to D-006 and docs/ROADMAP.md ("Now"). Copy marked [copy] still needs a
check by growth-marketer, and consent/age-gate copy needs a check by legal-compliance-advisor.
Senior defaults are still waiting on active-aging-specialist (ux-accessibility-designer-01).

## 0. Flow at a glance

```
S0 Welcome (signed out)
 ├─ Create account → S1 Sign-up → (under 13) S1b Can't create account
 │                         └→ S2 Check your email → magic link → S4 Your workouts setup
 └─ Sign in → S3 Sign-in → S5 Results (or S4 if setup not finished)
S4 Setup → S5 Results → S6 Video detail
S5/S6 header → S7 Settings → S7a Edit choices | S7b Floor setting | S7c Privacy | S8 Delete account
(Should) S9 Favorites
```

## 1. Answers to product-manager-01

**(1) 3 taps or fewer for a 70-year-old?** Yes **after sign-up**, no for the whole journey.
- Setup (S4) is one screen. Age group is pre-filled from birth year; body focus defaults to
  "No preference"; weight defaults to "Prefer not to say". Minimum path: tap **Comfort**
  (1) → tap **Show my workouts** (2). Picking a focus makes it 3.
- Sign-up (S1) adds about 5 actions (type email, birth month, birth year, tick terms,
  Create account) plus a round trip to the email app. That trip is the biggest risk to
  "time to first workout" for older users.
- Mitigation (tech-lead to confirm feasibility): after S1, keep the session open in that
  tab so the user can go on to S4 and S5 while email confirmation is pending. Confirmation
  is then required for the next sign-in, not for the first results. If that is not
  allowed, S2 must say clearly what to do next (see S2).

**(2) Floor line and undo (D-003):** first item in S5 results, above the first card, only
for Senior 60+ on Comfort. Turning it on needs one confirm step; undo sits in the same
line and in S7b. Details under S5 and S7b.

**(3) Empty state and "coming soon":** do not show greyed-out chips. Listed under S4 and S5.

**(4) Accessibility acceptance criteria:** section 3.

## 2. Screens

### S0 Welcome (signed out)
- Headline [copy]: "Find workouts that fit you." Sub: "By age, by how you like to move, and
  by what you want to work on."
- Buttons: **Create account** (primary), **Sign in** (secondary).
- Disclaimer stays: "General fitness information, not medical advice. Check with a doctor
  before starting, especially with an injury, a health condition, pregnancy or if you are
  older."
- Privacy line (legal wording): "Your account saves your choices and the workouts you use,
  to run and improve the app. [Privacy notice] [Consumer health data policy]".
- AC: the phrase "stored only on this device" appears nowhere once accounts are live.
- AC: both links open readable pages without signing in.

### S1 Sign-up (one screen, 3 fields)
Fields, in order (age first: legal-compliance-advisor, product-manager-02, BLOCKING; the
email field must not be shown or collected until the age check passes, so no under-13
email is ever entered — COPPA):
1. **Birth month and year**: two native selects, labelled "Month" and "Year" inside a
   fieldset with legend "When were you born?". Both start at "Select" with no default, no
   hint about age limits, no pre-filled year. "Continue" checks the age on the device;
   under 13 goes to S1b without showing the email field.
2. **Email** (`type=email`, `autocomplete=email`, visible label), shown only after step 1.
3. **Agreements** (fieldset "Agreements"):
   - Required checkbox, unticked: "I agree to the [Terms of use] and have read the
     [Privacy notice]."
   - Optional checkbox, unticked, visually separate, with the word "Optional" in the
     label [copy, legal]: "Optional: link my workout activity (which videos I open and
     finish) to my account so FitnessTogether can see how the app is used. You can change
     this later in Settings."
- Button **Create account**. Sign-up uses an emailed sign-in link (no password field), so
  there are only 3 fields and nothing to memorise (WCAG 3.3.8).
- No marketing-email checkbox here. The adult weekly reminder (Should) is offered later in
  S7c, only to 18+ accounts.

Acceptance criteria
- AC1.1 Neither checkbox is pre-ticked; the form cannot be submitted without the terms box;
  it can be submitted without the tracking box, and the account works fully (D-006).
- AC1.2 The tracking choice is saved with a timestamp and the wording version.
- AC1.3 Errors appear after submit, next to the field, in text (not colour only), and are
  summarised at the top with links to each field; focus moves to the summary.
  Example: "Enter your email address, like name@example.com."
- AC1.4 Entered values are kept after an error (WCAG 3.3.7).
- AC1.5 Under 13 by month and year → S1b. Nothing is sent to the server, no account is
  created, only a short session flag is set (legal).
- AC1.6 13-17 → teen account; age group set to TEEN; high-privacy defaults (no marketing
  email, no weight question, no social features).

### S1b Can't create an account (under 13)
- [copy, legal]: "Sorry, you can't create an account right now. FitnessTogether is for
  people aged 13 and over." Link: "Back to start".
- AC: no "try again" or "change birth date" path in the same session; neutral tone; no
  mention of which date would have worked.

### S2 Check your email
- "We've sent a sign-in link to name@example.com. Open it on this device to continue."
- Buttons: **Resend link** (enabled after 30 s with a visible countdown that is not
  announced every second), **Use a different email**.
- Help line: "Can't find it? Check your spam or junk folder."
- AC: page focus lands on the heading; resend success is announced in a polite live region.

### S3 Sign in
- Email field, **Email me a sign-in link** (primary). "Use a password instead" reveals a
  password field with a show/hide toggle and a "Forgot password?" link (only for users who
  set a password).
- AC: paste and password managers allowed (`autocomplete=current-password`); no CAPTCHA
  puzzles (WCAG 3.3.8); errors do not say whether an email has an account.
- AC: after sign-in, users with finished setup go to S5; others to S4.

### S4 Your workouts setup (one screen, replaces the two-step onboarding)
Sections in this order, each a fieldset with a legend:

1. **Age group** (read-only line): "Age group: 60 and over, from your birth date." Label
   wording waits on active-aging-specialist (ux-accessibility-designer-01).
2. **How do you like to move?** (required, radio cards, nothing pre-selected):
   - Comfort: "Low impact. No jumping, at least one foot on the floor. Seated options."
   - Standard: "A mix of low and moderate impact, with easier swaps for any jumps."
   - Strength-focus: "Building strength and power with weights or bands."
3. **What do you want to work on?** (optional, checkbox chips, up to 2):
   "No preference" is selected by default. Live focuses: Legs & glutes, Core & belly,
   Full body, Cardio & conditioning, Mobility & flexibility, Balance & stability.
   - Picking any focus clears "No preference"; clearing all re-selects it.
   - A 3rd pick is not accepted and a polite message says "You can pick up to 2. Unselect
     one to choose another." Nothing is silently unselected.
   - Coming soon pattern: under the chips, one plain-text line, "Coming soon: Arms, chest &
     shoulders; Back & posture." No disabled chips (they cannot be focused, often fail
     contrast, and confuse screen-reader users).
   - Core & belly chip subtitle [copy]: "Strength, stability and posture" (no fat-loss claim).
4. **Weight range** (adults only, never rendered for TEEN, D-004): collapsed by default
   behind "Add a weight range (optional)". Options: **Prefer not to say** (first, default,
   same size as the others), Under 60 kg, 60-85 kg, 85-110 kg, 110 kg and over, with lb
   shown next to kg. Note: "Optional. Only used to show low-impact options first. Kept on
   this device only, never on your account, never shared. No BMI."
5. If on-device choices from the old site exist (Roadmap 4a): a box at the top, "We found
   choices saved on this device. [Use them] [Start fresh]". Nothing moves to the account
   until "Use them" is tapped.
- Button **Show my workouts** (sticky at the bottom on small screens, must not cover focused
  fields, WCAG 2.4.11).

Acceptance criteria
- AC4.1 Minimum path is 2 taps (style + Show my workouts).
- AC4.2 If style is missing on submit: message at the style group, focus moves there.
- AC4.3 TEEN: weight section is absent from the DOM, not just hidden.
- AC4.4 Style and focus are saved to the account; weight range only to localStorage.
- AC4.5 Setup-completed timestamp is written (used for the onboarding-completion metric).

### S5 Results
Top of page, in order:
1. Summary line: "Workouts for you: 60 and over · Comfort · Core & belly [Change]".
2. **Floor line (only S60 + COMFORT, D-003)**, a bordered info box, not a toast:
   "Floor versions of core workouts are hidden for you. We show seated, standing or bed
   versions instead." Button: **I can get down to and up from the floor safely**.
   - Tapping it opens a short dialog: "Only turn this on if you can get down to the floor
     and back up on your own, without help." Buttons **Show floor versions** /
     **Keep them hidden** (default focus on Keep them hidden).
   - When on, the line reads "Floor versions are shown. [Hide them again]". One tap hides
     them again, no dialog.
   - The change is announced in a polite live region ("Floor versions are now shown"), and
     focus stays on the box.
   - Never dismissible, never collapsed, so the hiding is never silent.
3. Ranked cards.

Card content (each card is an `<article>` with the title as a heading and a single link):
- Thumbnail with alt text describing who is shown and what they do (never body-shape words).
- Title, creator, duration ("20 min"), intensity in words plus number ("Easy, 3 of 10").
- Fit label: "Good fit for you" or "Good with changes".
- "Why this" line, 1-3 reasons in text, e.g. "Low impact · Seated option · Core & belly".
- Badges in text, never colour or icon only: "Includes floor work" (other profiles,
  D-003), "Chair option", "Captions".
- Favorite button (Should): `aria-pressed`, accessible name "Save Seated core, 20 min".

Empty and thin results (never zero, never relax safety):
- Fewer than 3 matches for the focus: add the nearest results and say so at the top
  [copy]: "We have only a few Core & belly workouts for your choices yet, so we added some
  Full body workouts too." [Change choices]
- Nothing at all after safety rules (rare catalogue gap): "We don't have workouts for this
  mix yet. We're adding more." Buttons: **See all workouts for 60 and over on Comfort**,
  **Change choices**. Logged as a catalogue gap.

Acceptance criteria
- AC5.1 Floor line shows only for S60 + COMFORT and only when at least one floor core item
  was hidden or swapped.
- AC5.2 Setting defaults to off for every account; changing it here or in S7b updates both.
- AC5.3 Reading order with a screen reader: summary, floor line, cards in rank order.
- AC5.4 Each card is one tab stop for the link plus one for the favorite button.

### S6 Video detail
Order on the page:
1. Title, duration, intensity, fit label.
2. **Before you start** (always visible, above the video): 2-3 safety cues, e.g. "Keep a
   sturdy chair or counter within reach." Final list from active-aging-specialist and PT.
3. Video: YouTube privacy-enhanced embed, captions on by default, no autoplay, real
   `title` on the iframe.
4. **Make it easier** (regression) and **Make it harder** (progression).
5. **Stop and see a doctor if** you feel chest pain, dizziness, or sharp joint pain.
6. **I did it** button (completion). Confirmation: "Nice work. Saved to your history."
   Neutral, no calories, no body talk.
- AC6.1 Events are sent only if the account gave tracking consent; the UI is identical
  either way.
- AC6.2 Videos without captions show "No captions" on the card and detail page.
- AC6.3 Flashing-risk videos carry a warning before play (WCAG 2.3.1).

### S7 Settings
- **S7a Your choices**: style, focus, weight (adults; "Remove my weight range" button),
  same controls as S4. Age group shown read-only with "Based on your birth date".
- **S7b Floor workouts** (only S60 + COMFORT): switch "I can get down to and up from the
  floor safely", off by default, with the same explanation as S5.
- **S7c Privacy**: tracking switch reflecting the sign-up choice ("Link my workout activity
  to my account"), as easy to turn off as on; links to the notices; adults only: weekly
  reminder email opt-in (Should); Download my data (Should).
- **Sign out**.
- **Delete my account and data** (link styled as a destructive action, goes to S8).

### S8 Delete account
- Screen explains in plain words what is deleted: "Your account, your choices, your
  workout history and the weight range on this device. This can't be undone. We finish
  deleting within 30 days, including backups."
- Buttons: **Delete my account** (red with text, not colour alone) and **Keep my account**.
- No typing "DELETE" (hard for some older and motor-impaired users); instead a fresh
  sign-in link or password check if the session is older than 15 minutes.
- After: "Your account is deleted." Local data cleared; user lands on S0.
- AC8.1 Focus starts on the heading; the destructive button is not the default focus.

### S9 Favorites (Should)
- List of saved cards, same card pattern; empty state: "No favorites yet. Tap Save on any
  workout to keep it here."

## 3. Accessibility acceptance criteria (definition of done)

Every story must pass all of these; failures block release.

Standards and testing
- A1 WCAG 2.2 level AA, including the 2.2 additions: 2.4.11 focus not obscured, 2.5.7
  dragging alternatives, 2.5.8 target size, 3.2.6 consistent help, 3.3.7 redundant entry,
  3.3.8 accessible authentication.
- A2 Automated check (axe or Lighthouse) with zero serious/critical issues, plus a manual
  pass with keyboard only, VoiceOver on iOS Safari and NVDA or TalkBack on one other device.

Size and text
- A3 Tap targets at least 48 x 48 CSS px with 8 px spacing (our rule; WCAG AA minimum is
  24 px, 44 px is AAA).
- A4 Body text at least 18 px, line height at least 1.5; no text below 16 px.
- A5 Text resize to 200% and reflow at 320 px wide with no loss of content or sideways
  scrolling (1.4.4, 1.4.10); text-spacing overrides do not break layout (1.4.12).

Colour and contrast (dark theme)
- A6 Text 4.5:1, large text and UI parts (borders, focus rings, chip outlines) 3:1.
- A7 Theme teal #0f766e is about 3.4:1 on a near-black background: allowed for button
  fills (white text on #0f766e is about 5.5:1) and large text, **not** for body text or
  links on dark. Use a lighter teal such as #2dd4bf for text and links. Recheck against
  the real background colour.
- A8 Nothing is shown by colour alone (selected chips show a check mark and "selected"
  state; errors have icons plus text).

Keyboard, focus and screen readers
- A9 Every control works by keyboard in a logical order; visible focus ring at least 2 px
  with 3:1 contrast; no keyboard traps; dialogs trap focus while open and return it after.
- A10 Native elements first: radio inputs for style, checkboxes for focus chips and
  consents, `<select>` for birth month and year, fieldset and legend for every group.
- A11 Every screen has one `<h1>`, landmarks (header, main, nav), and a page title that
  changes per screen ("Results - FitnessTogether").
- A12 On route changes, focus moves to the new `<h1>`.
- A13 Status messages (max-2 focus, floor setting change, resend, saved favorite) use a
  polite live region (4.1.3).
- A14 Cards: accessible name = title plus duration; fit label and reasons readable as text;
  icon-only buttons have names.

Media and motion
- A15 Videos have captions (on by default); a "Captions" badge shows which do.
- A16 No autoplay; `prefers-reduced-motion` turns off transitions and animated thumbnails.
- A17 No content flashes more than 3 times a second; flagged videos warn first.

Forms and time
- A18 Labels always visible (no placeholder-only labels); input purpose via `autocomplete`.
- A19 No time limits on forms; the sign-in link expiry is stated in S2.

Inclusive content
- A20 Weight-neutral copy; "Prefer not to say" first and equal in size; no BMI, no
  calorie counts, no spot-reduction claims; imagery shows a range of ages, bodies and
  abilities.
- A21 Plain language, around a reading age of 12, checked for every new string.

## 4. Usability checks before launch
Run the S0 to S6 path with at least one participant per persona: 70-year-old on Comfort
with a phone at 200% text; adult 40-59 with a knee concern; teen 13-17 (with parental
consent for the session); screen-reader user. Measure time from S0 to first video start
and count of errors on S1.

## 5. Open points (not blockers)
- Where the floor setting is stored: PM (M-004) said device only, tech-lead's profile table
  has `floor_opt_in` on the server. Either works for this UX; tech-lead and PM to settle.
- Age group editing: the roadmap lists "change age group", but age group now comes from
  birth date. This spec shows it read-only; changing the birth date would need a support
  path (legal and PM to confirm).
- Results before email confirmation (S2 mitigation): tech-lead to confirm.
