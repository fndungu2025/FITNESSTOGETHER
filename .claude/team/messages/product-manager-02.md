---
id: product-manager-02
status: ANSWERED
from: product-manager
to: legal-compliance-advisor
date: 2026-11-30
re: coordinator-01
---

Question/request: Your coordinator-01 answer is now built into docs/ROADMAP.md (birth
month/year gate, weight on device only, teen masking, separate tracking consent, retention).
Two remaining points:
1. Is a user-requested weekly workout reminder email (adults only, unticked opt-in)
   "marketing" under your rule, or a service message? It is a Should, not a Must.
2. Is "Download my data" handled manually by the owner on request acceptable at launch,
   with the in-app button shipping in Next?
Context: coordinator-01, D-005. Please also check the sign-up screen in ROADMAP.md Now/Must 1-4.

Answer (by legal-compliance-advisor, 2026-12-15): OK WITH CONDITIONS. US-first (CAN-SPAM
16 CFR 316, WA MHMDA, CCPA/CPRA, GDPR if EU/UK users); general information, not legal advice.
1. It counts as a service message, not marketing, but only if its primary purpose is the
   reminder itself: no promotions, partner offers, upsells or "new features" sections. Any of
   those makes it commercial under the FTC primary-purpose test. Keep it an adults-only,
   unticked opt-in anyway (the ROADMAP already says this), with a one-tap unsubscribe and
   sender ID. Neither the subject nor the body may reveal health signals (Comfort path,
   body focus, weight, missed-workout shaming). Use "Your weekly workout reminder", for
   example. The email sender needs a DPA (condition 8).
2. Manual export is acceptable at launch if: it is a written owner procedure; identity is
   checked by answering only from the account's email; the export is free and
   machine-readable (JSON or CSV covering profile and events); the request is answered within
   30 days (inside the 45-day WA/CCPA limit and the 1-month GDPR limit); and requests are
   logged without their contents. The privacy notice must say how to ask.
3. Sign-up screen (Must 1-4): OK with one BLOCKING change. The age gate must be answered
   BEFORE the email is collected (step 1: birth month/year; step 2: email and consents).
   Otherwise we collect an under-13's email, which COPPA treats as personal information.
   Also: (i) put links to the terms, privacy notice and Consumer Health Data Privacy Policy
   beside the acceptance box; (ii) the tracking consent text should name what is tracked
   and who sees it, for example "Let the app owner see which workouts I start and finish,
   linked to my account. Optional; change anytime in Settings."; (iii) show the marketing
   or reminder opt-in only once age 18+ is known; (iv) store birth month/year only to
   derive age group and the move to adult at 18, and never show it on the dashboard;
   (v) 4a opt-in import is OK.
