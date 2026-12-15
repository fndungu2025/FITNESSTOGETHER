#!/usr/bin/env bash
# Runs the profiles/RLS migration against a throwaway local Postgres 16 and checks 14 cases.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
bin=$(ls -d /usr/lib/postgresql/*/bin | tail -1)
tmp=$(mktemp -d); chmod 777 "$tmp"
run() { if [ "$(id -u)" = 0 ]; then su postgres -s /bin/bash -c "$*"; else bash -c "$*"; fi; }
run "$bin/initdb -D $tmp/db -A trust -U postgres >/dev/null"
run "$bin/pg_ctl -D $tmp/db -o '-k $tmp -c listen_addresses=' -l $tmp/log start >/dev/null"
trap 'run "$bin/pg_ctl -D $tmp/db stop -m fast >/dev/null"; rm -rf "$tmp"' EXIT
psql="psql -X -q -h $tmp -U postgres -d postgres -v ON_ERROR_STOP=1"
$psql -f "$here/mock_supabase.sql"
$psql -f "$here/../001_profiles_roles.sql"
$psql -t -f "$here/rls_test.sql"
