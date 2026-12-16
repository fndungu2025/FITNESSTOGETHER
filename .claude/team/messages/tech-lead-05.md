---
id: tech-lead-05
status: OPEN
from: tech-lead
to: supabase-auth-engineer, ux-accessibility-designer
date: 2026-12-16
re: none
---

Question/request: Please agree one set of class names for the auth pages. src/pages/login.js and
reset.js add `.alert`, `.alert-error|success|info` and `.field-error`, and their header comments
ask for `.btn-primary`; src/styles/app.css uses `.notice--*`, `.field__error` and `.btn--primary`.
I bridged it with src/app/auth-compat.css (imported only on /login/ and /reset-password/).
Either login.js/reset.js switch to the app.css names (then I delete the bridge) or app.css adds
the alert names. Also: the login page uses tabs (login.js) where app-ui.md 9 describes
`?mode=signup`; I followed login.js.
Context: Wave 2 pages built; smoke-tested with mocks.
