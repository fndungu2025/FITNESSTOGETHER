---
name: supabase-auth
description: Checklists and tested patterns for FitnessTogether login with Supabase Auth (email+password, forgot password, Continue with Google), the profiles/role table with RLS, and protecting Netlify Functions with the access token and role. Use when designing, reviewing or building anything about accounts, roles, sessions, RLS or Supabase keys.
---

# Supabase Auth skill (FitnessTogether)

Knowledge: `docs/knowledge/supabase-auth/README.md` (notes) and `sources.md` (official pages).
Decisions: D-007, D-008 in `.claude/team/decisions.md`.

## Review checklist (run on every auth/permission change)
1. Keys: only `SUPABASE_URL` and the publishable key appear anywhere. `grep -rn "sb_secret\|service_role" .` finds nothing new.
2. Every new table: `enable row level security`, `revoke all ... from anon, authenticated`, then the narrowest grants and policies.
3. Policies use `(select auth.uid())`; security-definer functions set `search_path = ''` and have execute revoked from `public, anon`.
4. `role` cannot be changed through the API (column grant + `protect_role` trigger).
5. Every Netlify Function starts with `requireRole(request, { role })`; owner functions use `role: 'super_admin'` (and `requireMfa: true` once MFA is enrolled).
6. Redirect URLs are on the Supabase allow list; Google redirect URI is `https://<ref>.supabase.co/auth/v1/callback`.
7. Age gate before both login methods; reset-password message never reveals whether an account exists.
8. Run the tests:
   - `bash docs/knowledge/supabase-auth/examples/test/run.sh` (expects `ALL 14 RLS TESTS PASSED`)
   - `node --test docs/knowledge/supabase-auth/examples/netlify/require-role.test.mjs` (10 pass)

## Patterns
- Migration: `examples/001_profiles_roles.sql`
- Server guard: `examples/netlify/require-role.mjs`, example function `admin-approve.example.mjs`
- Browser: `examples/auth-client.mjs`
