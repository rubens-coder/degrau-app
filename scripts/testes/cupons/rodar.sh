#!/bin/bash
# DEGRAU · testes do banco dos cupons de parceiro (migrações 027–029) num Postgres local.
# Uso: PGHOST=/caminho/do/socket PGPORT=5432 PGUSER=postgres scripts/testes/cupons/rodar.sh
# Cria o banco "degrau_teste_cupons", simula o mínimo do Supabase, aplica as migrações duas vezes
# (para provar que podem ser reaplicadas) e roda os cenários. Não toca em nenhum banco de verdade.
AQUI=$(cd "$(dirname "$0")" && pwd)
MIG="$AQUI/../../../supabase/migrations"
P="psql -q"
$P -d postgres -c "drop database if exists degrau_teste_cupons" && $P -d postgres -c "create database degrau_teste_cupons" || exit 1
$P -d degrau_teste_cupons -v ON_ERROR_STOP=1 -f "$AQUI/00_supabase_minimo.sql" >/dev/null || exit 1
for vez in 1 2; do
  for m in 027_plano_na_assinatura 028_parceiros_cupons 029_comissoes_repasses; do
    $P -d degrau_teste_cupons -v ON_ERROR_STOP=1 -f "$MIG/$m.sql" >/dev/null 2>&1 || { echo "FALHOU $m (vez $vez)"; exit 1; }
  done
  echo "migrações aplicadas (vez $vez)"
done
$P -d degrau_teste_cupons -f "$AQUI/10_cenarios.sql" 2>&1
