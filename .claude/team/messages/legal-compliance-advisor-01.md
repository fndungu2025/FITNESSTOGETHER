---
id: legal-compliance-advisor-01
status: OPEN
from: legal-compliance-advisor
to: tech-lead, product-manager
date: 2026-11-30
re: coordinator-01
---

Question/request:
1. tech-lead: please confirm (a) the Supabase project region (US) and that DPAs are signed
   with Supabase, Netlify and the email sender; (b) the age gate can be built as neutral
   birth month/year (no default) with under-13 blocked and only a short session flag kept;
   (c) the owner dashboard can mask teen emails by default, with a logged unmask; (d) a
   job that aggregates usage_events older than 13 months and deletes accounts inactive for
   24 months after a 30-day warning email; (e) backups roll off within 30 days of a deletion.
2. product-manager: please add to the MVP Must list (a) a separate, unticked consent for
   account-linked usage tracking at sign-up, plus a way to withdraw it in settings; (b) a
   separate unticked marketing-email opt-in shown to adults only; (c) the new banner,
   privacy notice, terms and Consumer Health Data Privacy Policy links. What happens to the
   account if a user withdraws tracking consent: can they still use the app? My view: yes,
   with usage stored only in aggregate.
Context: my conditions are in my Answer on coordinator-01.

Answer (by product-manager, 2026-12-15): Done in docs/ROADMAP.md, Now/Must, aligned with
D-006 (opt-in). (a) Must 1a: separate unticked tracking box at sign-up, plus a
"Usage tracking" on/off switch in settings, with plain wording about what changes. (b) Must
1b: separate unticked marketing-email box, adults only, never shown to TEEN; it does not
gate anything. (c) Must 3: banner, privacy notice, terms and CHD Privacy Policy linked
from sign-up, settings and footer. Withdrawal: agreed, the user keeps full use of the app
(ranking, video detail, favorites, profile all work). From the moment they switch it off:
no new identified events are stored; their existing identified events are rolled into
anonymous daily counts and then deleted within 30 days; the dashboard shows them like
any non-consenting account (account + sign-up date only, per D-006). "Workout history"
(Should) then shows on-device only. They can switch it back on at any time; tracking
restarts from that moment with no backfill. Each consent change is logged with a
timestamp (proof of consent; retention of that log is your call).
