#!/usr/bin/env bash
# Roda os testes de segurança num PostgreSQL local (banco descartável "teste_rls").
# Aplica todas as migrações em ordem (o Storage é simulado em 00_simular_supabase.sql)
# e depois cada arquivo *_test.sql em ordem.
set -euo pipefail
cd "$(dirname "$0")/.."
run() { if [ "$(id -u)" = 0 ]; then su postgres -c "$1"; else bash -c "$1"; fi; }
run "dropdb --if-exists teste_rls && createdb teste_rls"
run "psql -q -v ON_ERROR_STOP=1 -d teste_rls" < test/00_simular_supabase.sql
for m in migrations/0*.sql; do
  run "psql -q -v ON_ERROR_STOP=1 -d teste_rls" < "$m"
done
# Ordem importa: cada teste usa o que os anteriores criaram. Teste novo entra no fim da lista.
for t in rls convite catalogo listas arquivos; do
  t="test/${t}_test.sql"
  run "psql -q -t -A -d teste_rls" < "$t" 2>&1 | grep -E "OK:|FALHOU|ERROR|PASSARAM|CERTO" | sed 's/^.*NOTICE:  //'
done
