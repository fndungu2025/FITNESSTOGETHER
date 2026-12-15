# FitnessTogether data model (accounts, usage, owner dashboard)

Owner: tech-lead. Status: **DRAFT v0.1, 2026-12-15**. Not built yet; no Supabase project
exists. Built on D-003 to D-006 (`.claude/team/decisions.md`), legal-compliance-advisor's
conditions (coordinator-01, legal-compliance-advisor-01) and `docs/ROADMAP.md`.

## 1. Setup and where data lives

| Data | Where | Notes |
|---|---|---|
| Catalogue (videos, tags, safety flags) | Static JSON in the repo, served by Netlify | Unchanged; ranker runs in the browser |
| Account (email, password hash, sessions) | Supabase Auth (`auth.users`) | Email+password or Google (D-007); owner needs MFA |
| Profile (age group, style, focus, consents) | Supabase Postgres `public.profiles` | Row-level security (RLS) |
| Usage events | `public.usage_events` | Only for users who gave tracking consent (D-006) |
| Weight range | **Browser localStorage only** | Never sent to the server (legal); never for TEEN (D-004) |
| Under-13 block | Browser `sessionStorage` flag only | Nothing sent to the server |
| Aggregates, audit logs, dashboard views | Postgres schemas `private` and `dash` | Not reachable through the public API |

- Supabase project region: **US (e.g. us-east-1)**, chosen at creation (cannot be moved
  later). A separate staging project for Netlify deploy previews, with fake data only.
- Plan: **Pro** for production (free projects pause when idle; Pro keeps daily backups
  for 7 days, so deleted data leaves backups within 7 days). Do not enable
  point-in-time recovery beyond 28 days.
- Email: Supabase's built-in mailer is for testing only, so auth and warning emails go
  through a custom SMTP provider with a DPA and log retention set to 30 days or less.
- No third-party analytics, ad pixels or session replay. YouTube via
  `youtube-nocookie.com`, loaded only on click.
- No Supabase secret key anywhere (D-008). SMTP and Google client secrets live only in Supabase Auth settings.

## 2. Tables

### `public.profiles` (one row per account, created by a trigger on `auth.users` insert)
| Column | Type | Rule |
|---|---|---|
| user_id | uuid PK, FK `auth.users` ON DELETE CASCADE | = `auth.uid()` |
| age_group | text | `TEEN`/`A18`/`A40`/`S60`, set from birth month/year at sign-up |
| teen_until | date null | First day of the month the user turns 18; TEEN only. Birth month/year itself is **not** stored |
| movement_style | text null | `COMFORT`/`STANDARD`/`STRENGTH` |
| body_focus | text[] not null default `{}` | Subset of taxonomy section 3 codes, max 2; empty = No preference |
| floor_opt_in | boolean default false | D-003 setting |
| onboarding_completed_at | timestamptz null | Set once when onboarding finishes (metric) |
| terms_version, terms_accepted_at | text, timestamptz | Notice/terms version accepted |
| tracking_consent | boolean default false | D-006; changed only via `set_tracking_consent()` |
| tracking_consent_at | timestamptz null | Time of the latest change |
| marketing_opt_in | boolean default false | CHECK: false when age_group = `TEEN` |
| last_active_on | date null | Set at most once a day by `touch_last_active()`; used **only** for the 24-month deletion rule |
| deletion_warning_sent_at | timestamptz null | Inactive-account warning |
| created_at, updated_at | timestamptz | created_at = sign-up time (metric) |

No weight, BMI, birth date, free text, symptoms or display name.

### `public.usage_events`
| Column | Type | Rule |
|---|---|---|
| id | bigint identity PK | |
| user_id | uuid FK `auth.users` ON DELETE CASCADE | default `auth.uid()` |
| type | enum `session_start`, `video_open`, `workout_done` | Fixed list |
| video_id | text null | Required for `video_open`/`workout_done` (CHECK) |
| created_at | timestamptz default now() | Set by the server; clients cannot set it |

### `public.consent_log` (audit of consent changes, insert via RPC only)
user_id (FK, cascade), kind (`TERMS`/`TRACKING`/`MARKETING`), granted boolean,
policy_version, created_at. Kept for the life of the account (proof of consent); deleted
with the account.

Later (Should): `public.favorites` (user_id, video_id, created_at), select/insert/delete own.

### `private.usage_daily_agg` (no user id)
day, type, video_id, age_group, n. Filled from raw events before they are deleted.

### `private.owner_audit_log`
id, owner_id, action (`UNMASK_TEEN_EMAIL`, `EXPORT_USER_DATA`, `DELETE_USER`),
target_user_id, reason (`SUPPORT`/`DELETION_REQUEST`/`ACCESS_REQUEST`), created_at.
Insert-only; kept 3 years.

### `private.deletion_log`
user_id (random uuid, no email), reason (`USER_REQUEST`/`INACTIVE_24M`/`UNDER_13`),
deleted_at. Proof that deletions ran.

## 3. Row-level security and privileges

RLS is on for every `public` table; `private` and `dash` schemas are not exposed to the API
and have no grants for `anon`/`authenticated`.

- **profiles**: select and update only where `user_id = auth.uid()`. No insert (trigger)
  and no delete (account deletion cascades). Column grants: users may update only
  `age_group, movement_style, body_focus, floor_opt_in, onboarding_completed_at`. A
  trigger blocks changing `TEEN` to an adult group before `teen_until`, and sets
  `marketing_opt_in = false` if a user moves to `TEEN`.
- **usage_events**: insert only, with
  `WITH CHECK (user_id = auth.uid() AND EXISTS (select 1 from profiles p where p.user_id = auth.uid() and p.tracking_consent))`;
  column grant `insert(type, video_id)`. No select, update or delete for users in the
  MVP (the Should "my history" adds a select-own policy later).
- **consent_log**: select own; writes only through security-definer functions
  `set_tracking_consent(bool)` and `set_marketing_opt_in(bool)` (the latter refuses TEEN).
- **Owner** (superseded by D-007/D-008): identified by `public.profiles.role = 'super_admin'` (set by hand in the SQL editor; see docs/knowledge/supabase-auth)
  **and** an MFA session (`auth.jwt()->>'aal' = 'aal2'`), checked by `private.is_owner()`.
- Tests: pgTAP/SQL tests in CI for every policy (user A cannot read or write user B; no
  events without consent; teen cannot opt into marketing; non-owner cannot call `dash`).

## 4. Sign-up and age gate

1. Neutral birth month + year selects, no default, no hint about the minimum age.
2. Under 13: no account is created and nothing is sent to the server; a
   `sessionStorage` flag (cleared when the tab closes) stops an immediate retry.
3. 13+: the app calls Supabase sign-up with `age_group` and `teen_until` only. A Supabase
   "before user created" auth hook rejects missing or inconsistent values.
4. If an under-13 account is later found, the owner deletes it (reason `UNDER_13`).
5. A daily job moves teens to `A18` on `teen_until` and clears it; marketing stays off
   until the user opts in.

## 5. Scheduled jobs

| Job | Runs | What it does |
|---|---|---|
| `aggregate_and_purge_events` | pg_cron, daily | Adds events older than 13 months to `usage_daily_agg`, then deletes them |
| `on_tracking_withdrawn` | Inside `set_tracking_consent(false)` | Adds that user's raw events to `usage_daily_agg` and deletes them; no new events accepted (matches product-manager on legal-compliance-advisor-01) |
| `teen_birthday` | pg_cron, daily | TEEN to A18 when `teen_until` <= today |
| `inactive_accounts` | Netlify scheduled function, daily | `last_active_on` older than 23 months and no warning: send a warning email, set `deletion_warning_sent_at`. Warning 30+ days old and still inactive: delete via the Auth admin API, write `deletion_log`. Any activity clears the warning |
| `delete_my_account` | Netlify function, on request | Verifies the user's token, deletes the auth user (cascades profile, events, consent log), writes `deletion_log`. The app clears localStorage. Immediate in the database; backups roll off within 7 days (Pro) |

## 6. Owner dashboard (SQL views in `dash`)

Views are read through security-definer functions `dash.get_<view>()` that first check
`private.is_owner()`; the owner page calls them with the owner's own session (no service
key in the browser). Usage-based figures use consenting accounts only; the consent rate is
shown so the owner knows how representative they are. "Started" = `video_open`.

| View | Content |
|---|---|
| `dash.v_tiles` | total accounts, new this week, consent rate, WAU, latest 4-week retention, workouts completed this week |
| `dash.v_funnel` | signed up (created_at) -> onboarding completed -> first started -> first completed, per sign-up week |
| `dash.v_cohort_retention` | per sign-up week (consenting): cohort size, % with >= 1 started in days 1-7, 8-14, 15-21, 22-28 |
| `dash.v_people` | consenting accounts only: label, sign-up date, age group, last started, started in last 28 days, status (New < 7 days; Lapsed = no start for 14+ days; else Active). Label = email for adults, `T-` + 8-character hash for TEEN. Never weight, body focus or style |
| `dash.v_people_nonconsenting` | accounts without tracking consent: label (teen masked) and sign-up date only (D-006), plus a count |
| `dash.v_top_videos` | per week: video_id, started, completed |

Teen email unmask: `dash.unmask_email(user_id, reason)` returns the email only for
`SUPPORT`/`DELETION_REQUEST` and writes `owner_audit_log` in the same transaction.
Catalogue gaps (D-003) come from a CI script over the catalogue JSON, not from the database.

## 7. Before launch (owner actions)

- Create the production project in a US region on the Pro plan; enable MFA for the owner.
- Accept/sign the DPAs: Supabase (in the dashboard's legal documents), Netlify (its DPA),
  the SMTP provider. Keep copies.
- Turn on leaked-password protection; set the email provider's log retention to 30 days
  or less; do not log emails or tokens in Netlify function logs.
- Write the incident/breach plan (legal-compliance-advisor).
