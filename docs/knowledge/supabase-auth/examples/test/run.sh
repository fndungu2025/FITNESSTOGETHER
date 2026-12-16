#!/usr/bin/env bash
# Runs the profiles migrations against a throwaway local Postgres and checks
# 14 RLS cases (001) + 12 age-group cases (002).
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
repo=$(cd "$here/../../../../.." && pwd)
bin=$(ls -d /usr/lib/postgresql/*/bin | tail -1)
# The example copy must match the real migration file.
mig="$repo/supabase/migrations/20261216000000_profiles_age_group.sql"
if [ -f "$mig" ] && ! cmp -s "$mig" "$here/../002_profiles_age_group.sql"; then
  echo "002 example differs from $mig" >&2; exit 1
fi
tmp=$(mktemp -d); chmod 777 "$tmp"
run() { if [ "$(id -u)" = 0 ]; then su postgres -s /bin/bash -c "$*"; else bash -c "$*"; fi; }
run "$bin/initdb -D $tmp/db -A trust -U postgres >/dev/null"
run "$bin/pg_ctl -D $tmp/db -o '-k $tmp -c listen_addresses=' -l $tmp/log start >/dev/null"
trap 'run "$bin/pg_ctl -D $tmp/db stop -m fast >/dev/null"; rm -rf "$tmp"' EXIT
psql="psql -X -q -h $tmp -U postgres -d postgres -v ON_ERROR_STOP=1"
$psql -f "$here/mock_supabase.sql"
$psql -f "$here/../001_profiles_roles.sql"
$psql -t -f "$here/rls_test.sql"
$psql -f "$here/../002_profiles_age_group.sql"
$psql -t -f "$here/age_group_test.sql"
