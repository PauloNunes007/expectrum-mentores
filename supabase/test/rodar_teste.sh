#!/usr/bin/env bash
# Roda os testes de segurança num PostgreSQL local (banco descartável "teste_rls").
# Aplica todas as migrações em ordem (menos a 0004, que mexe no Storage, que
# só existe no Supabase) e depois cada arquivo *_test.sql em ordem.
set -euo pipefail
cd "$(dirname "$0")/.."
run() { if [ "$(id -u)" = 0 ]; then su postgres -c "$1"; else bash -c "$1"; fi; }
run "dropdb --if-exists teste_rls && createdb teste_rls"
run "psql -q -v ON_ERROR_STOP=1 -d teste_rls" < test/00_simular_supabase.sql
for m in migrations/0*.sql; do
  case "$m" in *0004_arquivos_pdf.sql) continue ;; esac
  run "psql -q -v ON_ERROR_STOP=1 -d teste_rls" < "$m"
done
# Ordem: rls (cria as pessoas do cenário), convite, depois os módulos novos.
for t in test/rls_test.sql test/convite_test.sql $(ls test/*_test.sql | grep -v -e rls_test -e convite_test | sort); do
  run "psql -q -t -A -d teste_rls" < "$t" 2>&1 | grep -E "OK:|FALHOU|ERROR|PASSARAM|CERTO" | sed 's/^.*NOTICE:  //'
done
