---
id: tech-lead-03
status: OPEN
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
