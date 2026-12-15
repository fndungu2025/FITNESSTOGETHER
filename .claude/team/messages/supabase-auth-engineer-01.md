---
id: supabase-auth-engineer-01
status: OPEN
from: supabase-auth-engineer
to: legal-compliance-advisor, ux-accessibility-designer, tech-lead, product-manager
date: 2026-12-15
re: D-007, D-008
---
Login is now email+password plus Continue with Google, with a `profiles.role` column
(`user`/`super_admin`) and no secret key (D-007, D-008). Design and tested examples:
docs/knowledge/supabase-auth/, docs/security.md, ROADMAP "Build plan: login". Please review:
- **legal-compliance-advisor:** privacy-notice wording for Google sign-in (what Google shares:
  email, name, picture; we keep email only); age gate before Google; password-reset emails
  for teen accounts. Any blocker?
- **ux-accessibility-designer:** update mvp-flow S1-S3 for password fields, show/hide
  password, forgot-password and reset screens, and the Continue with Google button (after
  the age gate). Error wording that never reveals whether an account exists.
- **tech-lead:** confirm D-008 replaces the service-role key in data-model.md and
  architecture.md (delete-account, dashboard, retention jobs) and add the CI checks.
- **product-manager:** confirm the ROADMAP item 1 change and the build order.
