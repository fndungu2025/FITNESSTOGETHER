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
