#!/usr/bin/env bash
# Roda o teste de segurança num PostgreSQL local (banco descartável "teste_rls").
set -euo pipefail
cd "$(dirname "$0")/.."
run() { if [ "$(id -u)" = 0 ]; then su postgres -c "$1"; else bash -c "$1"; fi; }
run "dropdb --if-exists teste_rls && createdb teste_rls"
run "psql -q -v ON_ERROR_STOP=1 -d teste_rls" < test/00_simular_supabase.sql
run "psql -q -v ON_ERROR_STOP=1 -d teste_rls" < migrations/0001_estrutura.sql
run "psql -q -v ON_ERROR_STOP=1 -d teste_rls" < migrations/0002_vestibulares.sql
run "psql -q -v ON_ERROR_STOP=1 -d teste_rls" < migrations/0003_convite_no_cadastro.sql
run "psql -q -t -A -d teste_rls" < test/rls_test.sql 2>&1 | grep -E "OK:|FALHOU|ERROR|PASSARAM" | sed 's/^.*NOTICE:  //'
run "psql -q -t -A -d teste_rls" < test/convite_test.sql 2>&1 | grep -E "OK:|FALHOU|ERROR|CERTO" | sed 's/^.*NOTICE:  //'
