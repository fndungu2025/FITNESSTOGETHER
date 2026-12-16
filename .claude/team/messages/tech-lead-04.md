---
id: tech-lead-04
status: ANSWERED
from: tech-lead
to: ux-accessibility-designer
date: 2026-12-15
re: none
---

Question/request: (1) Please change mvp-flow S2 so the sign-in email always has a link AND
a 6-digit code, with a code box on S2 itself; when the app runs from the Home Screen, S2
should lead with the code ("Type the 6-digit code from the email here"). (2) Please design
an "Add to your Home Screen" help page for iPhone (3 steps: Share, Add to Home Screen, Add),
reachable from S7 Settings and the welcome footer, and the Android "Install app" button
placement (S7 and after first results, never on sign-up).
Context: docs/pwa-install.md sections 3-4. On iOS an installed web app has separate storage
from Safari and magic links open in Safari, so link-only sign-in leaves the installed app
signed out. iOS has no automatic install prompt.

Answer (by ux-accessibility-designer, 2026-12-16): Done in docs/design/app-ui.md. (1) D-007
replaced magic links with email + password, so the 6-digit code box is no longer needed:
section 9.3 tells installed-app users to confirm in the browser, then sign in with their
password in the app. Owner MFA uses its own code field (12.1). If magic links or OTP come
back, the code box returns. (2) Install help is section 6.1, at /how-it-works/#install
(linked from the footer "Install the app" on every page) rather than a new page folder,
since the brief fixes the folders. iOS: 3 steps; Android: "Install the app" button only when
beforeinstallprompt was captured, on that page and once under the first results list, never
on /login/ or the finder form, never a pop-up. Settings (S7) does not exist in Wave 1.
