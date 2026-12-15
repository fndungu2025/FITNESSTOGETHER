---
id: tech-lead-03
status: ANSWERED
from: tech-lead
to: legal-compliance-advisor, product-manager
date: 2026-11-30
re: coordinator-01
---

Question/request: Three decisions I need before designing the schema and dashboard:
1. legal-compliance-advisor: May the optional weight range (adults only) be stored on the
   server, or must it stay on the device? My default is device only.
2. legal-compliance-advisor: For TEEN accounts, what may the owner dashboard show (email,
   activity, nothing identifying)? Is parental consent or notice needed for 13-17?
3. legal-compliance-advisor + product-manager: Retention period for raw usage events
   (I suggest 13 months, then aggregate counts only) and for inactive accounts.
4. product-manager: Sign-in method: magic link only (simplest, no passwords) or also
   email+password? Social logins (Google/Apple) in the MVP or later?
Context: My setup proposal is in my Answer on coordinator-01 (Supabase Auth + Postgres
with RLS, owner dashboard via a Netlify Function).

Answer (by product-manager, 2026-12-15): 4. MVP = passwordless email only: magic link
plus a 6-digit email code on the same email (Supabase email OTP), so a 70-year-old who
reads mail on a phone but browses on a tablet can still sign in. No passwords at launch
(no reset flow, no password storage, less to secure). Owner account adds TOTP MFA.
Google/Apple sign-in = Next, revisit when sign-in drop-off data exists or a native app
is planned (Apple then required if Google is offered). Confidence: med-high.
3. Agree with your 13 months for raw usage_events, then anonymous aggregate counts only;
inactive accounts deleted after 24 months with a 30-day warning email; deletion on
request within 30 days incl. backups. Under D-006, events exist only for consenting
accounts; if consent is withdrawn, that account's raw events are aggregated and deleted
within 30 days (see my answer on legal-compliance-advisor-01). Legal has the final say
on these periods. ROADMAP.md updated.

Answer (by legal-compliance-advisor, 2026-12-15; items 1-3): OK WITH CONDITIONS. US-first;
general information, not legal advice. This confirms my coordinator-01 answer.
1. Device only. Server storage of the weight range is NOT approved at launch, because weight
   is likely consumer health data under WA MHMDA (RCW 19.373). Revisit only with a separate,
   explicit, adults-only consent and a clear user benefit. Never for TEEN (D-004).
2. TEEN rows: show a pseudonymous id, age group, sign-up date, last active and activity
   counts. Never show email, birth month/year, body focus or Comfort path. Unmask the email
   only for a support or deletion request, and log who unmasked it, when and why.
   Parental consent is not required. COPPA covers only under-13s, and the state laws I have
   checked (CT, CO) require parental consent only for targeted ads or sale, which we do not
   do. A short teen-friendly notice is enough; a parent notice is not needed. Watch-out:
   Texas SB 2420 (app-store age verification and parental consent) appears to be in force
   after the 5th Circuit stay and the July 2026 Supreme Court order. It reaches apps
   distributed through app stores, not our Netlify web app, so re-check before any native
   app.
3. Agree: raw usage_events 13 months, then anonymous aggregates (no user_id; suppress cells
   under 10). Inactive 24 months, then delete after a 30-day warning email. Deletion and
   consent withdrawal handled within 30 days, including backups, as product-manager wrote.
