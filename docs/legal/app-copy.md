# App copy: legal and privacy text (legal-compliance-advisor, 2026-12-15)

Paste as written. Do not shorten the safety lines. `[LAWYER]` = needs review by a licensed
attorney before public launch. `[FILL]` = tech-lead fills in the real value.
This is general legal information, not legal advice. Assumed jurisdictions: US (federal +
state privacy laws incl. WA MHMDA, CA, CT, CO), with GDPR/UK GDPR if EU/UK users sign up.

---

## 1. Footer disclaimer (every page)

> FitnessTogether shares general fitness information, not medical advice. Stop right away
> and get medical help if you feel chest pain, dizziness, faintness, shortness of breath
> that doesn't settle, or sharp joint pain. If you are pregnant or recently gave birth,
> recovering from an injury or surgery, or living with a health condition, check with a
> doctor or physical therapist before starting. Videos are made by independent creators;
> we do not control their content. You exercise at your own risk.
> [Privacy notice](/privacy/) · [Terms](/terms/) · [Resources](/resources/)

Short variant (cards, video page under the player):

> General fitness information, not medical advice. Stop if you feel pain or dizziness.
> [Full disclaimer](/terms/#disclaimer)

`[LAWYER]` "at your own risk" / assumption-of-risk wording and its enforceability for minors.

---

## 2. Privacy notice: short version for the login / sign-up page

Place directly above the sign-up buttons, with a link to the full notice.

> **Your privacy, in short**
> - **Age check first.** We ask your birth month and year before you sign up. You must be
>   13 or older. We keep only your age group, not your birth date.
> - **What we keep for your account:** your email address, your age group, your sign-up
>   date and your app settings.
> - **Continue with Google:** Google shares your name, email address and profile picture
>   with us. We use only your email address to run your account. Our sign-in provider
>   (Supabase) may store the name and picture Google sends; we do not show, use or share
>   them. We never ask Google for your contacts, calendar, files or birthday.
> - **Weight is never sent to us.** If you choose to enter it, it stays on this device. We
>   never ask teens for weight.
> - **Usage tracking is your choice.** Only if you tick the box do we link which workouts you
>   open to your account, so we can see whether the app is useful. You can turn it off any
>   time in Account settings. Without it you still get a full account.
> - **No ads, no selling.** We don't sell your data or use it for targeted ads. Teens never
>   get marketing emails.
> - **Delete any time:** Account settings > Delete account removes your account and its data
>   within 30 days. Questions: [FILL contact email].
>
> [Read the full privacy notice](/privacy/)

This build (login gates only the Agent Console): omit the "Usage tracking" bullet and the
D-006 box until account-linked tracking ships; keep everything else. If public sign-up stays
open, `/privacy/` and `/terms/` must be live first (preferred: turn off public sign-ups in
Supabase until ROADMAP 1a).

Facts this text depends on (if any changes, tell legal-compliance-advisor before shipping):
age gate stores age band only; Google scopes are only `openid email profile`; weight
device-only (D-004); D-006 unticked opt-in; delete via `rpc('delete_my_account')` (D-008);
retention 13 months raw events, 24 months inactive then delete; no third-party trackers.

`[LAWYER]` The full privacy notice at `/privacy/` (incl. Washington Consumer Health Data
Privacy Policy, CA/CO/CT rights, GDPR/UK GDPR if applicable, processor list, YouTube API
Services statement, Google Limited Use statement) must be drafted and reviewed before public
launch. The Google OAuth consent screen needs its URL (same domain as the app).

---

## 3. Terms one-liner (sign-up, next to the button; not pre-ticked consent for tracking)

> By creating an account you confirm you are 13 or older and agree to our
> [Terms](/terms/) and have read our [Privacy notice](/privacy/).

Then the separate, unticked box (D-006):

> [ ] Link my workout activity to my account so FitnessTogether can see how the app is used.
> (Optional. You can change this any time.)

`[LAWYER]` Terms of use text at `/terms/` (disclaimer, assumption of risk, creator content,
acceptable use, minors 13–17, governing law, changes).

---

## 4. Video embed notice (in the click-to-load placeholder, before the player loads)

> This video is hosted on YouTube. Nothing loads from YouTube until you press Play. We use
> YouTube's privacy-enhanced mode, but once the video plays, YouTube may store cookies or
> similar data on your device under the
> [Google Privacy Policy](https://policies.google.com/privacy) and
> [YouTube Terms of Service](https://www.youtube.com/t/terms).
> **[Play video]**

Rules: embed from `youtube-nocookie.com` only; no autoplay; no preloading of the iframe or
YouTube thumbnails' scripts before the click (a locally hosted or `i.ytimg.com` static
thumbnail is acceptable but still contacts Google; prefer a plain placeholder for teens).

---

## 5. Agent Console notice (top of `/agents/`, shown every session)

> **Owner-only tool.** Messages you type here, and the project files an agent uses to
> answer, are sent to Anthropic's API to generate replies. Do not paste personal data about
> app users, passwords, API keys or other secrets. Proposed code changes are committed to
> GitHub only when you click Approve; review every diff first.

Conditions: the console must not read the Supabase user tables or send any user data to
Anthropic; only super_admin accounts can open it (server check on every request, D-007).
Anthropic API default: inputs/outputs deleted within 30 days, not used for training by
default (Anthropic privacy center; re-check terms before relying on it).

---

## 6. Must-have links for the Resources page (and footer where noted)

Our own (footer on every page):
- Privacy notice `/privacy/` `[LAWYER]`
- Terms of use and medical disclaimer `/terms/` `[LAWYER]`
- Washington Consumer Health Data Privacy Policy (own link, may be a section of `/privacy/`) `[LAWYER]`

Third-party policies we rely on:
- YouTube Terms of Service: https://www.youtube.com/t/terms
- Google Privacy Policy: https://policies.google.com/privacy
- YouTube API Services Terms of Service: https://developers.google.com/youtube/terms/api-services-terms-of-service
- YouTube API Services Developer Policies: https://developers.google.com/youtube/terms/developer-policies
- Google API Services User Data Policy (Limited Use): https://developers.google.com/terms/api-services-user-data-policy
- Supabase Privacy Policy: https://supabase.com/privacy
- Netlify Privacy Policy: https://www.netlify.com/privacy/
- Anthropic Privacy Policy: https://www.anthropic.com/legal/privacy
- Anthropic Commercial Terms: https://www.anthropic.com/legal/commercial-terms

Safety:
- In the US, call or text 988 (Suicide & Crisis Lifeline) or call 911 in an emergency.

Statement to include in `/privacy/` (required by Google policies; text `[LAWYER]`):
> FitnessTogether's use of information received from Google APIs will adhere to the
> Google API Services User Data Policy, including the Limited Use requirements.
> FitnessTogether uses YouTube API Services.

---

## Before public launch (all `[LAWYER]`)
1. Full privacy notice + WA Consumer Health Data Privacy Policy + terms of use.
2. Whether account-linked workout history is "consumer health data" (WA MHMDA) or
   PHR-identifiable health information (FTC Health Breach Notification Rule).
3. GDPR/UK GDPR (and UK Age Appropriate Design Code) if EU/UK sign-ups are allowed.
4. DPAs signed with Supabase, Netlify, Anthropic; custom SMTP provider DPA.
5. Trademark search on "FitnessTogether".
