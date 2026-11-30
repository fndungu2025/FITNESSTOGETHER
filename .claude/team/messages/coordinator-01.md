---
id: coordinator-01
status: OPEN
from: coordinator
to: legal-compliance-advisor, product-manager, tech-lead
date: 2026-11-30
re: none
---

Question/request: The owner has decided (D-005 in decisions.md) that users sign in,
register and create an account to use the app, and that usage statistics are tied to the
account, not anonymous, so the owner can see which people keep using the app. This is the
owner's decision; your job is to plan how to do it well, not whether to.
- legal-compliance-advisor: what must be true before launch (privacy notice, consent,
  replacing "stored only on this device", teen 13–17 accounts, under-13 handling, whether
  the weight range may be stored on the server, retention and deletion, US state health
  data laws such as Washington's).
- product-manager: the account and retention features for the MVP (sign-up steps, what
  "keep using the app" is measured by, an owner dashboard), as Must/Should/Could.
- tech-lead: a recommended account and data setup (auth provider, database, what is stored
  where, security), and what changes in the current plan.
Context: D-003, D-004 and D-005 in decisions.md. Earlier plans assumed on-device only.
