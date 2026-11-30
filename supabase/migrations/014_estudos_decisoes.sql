-- 014 · estudos e decisões da DEGRAU, com a justificativa de cada uma
-- Um registro por estudo ou decisão. Chave natural: chave (texto curto, estável). Gravar sempre com upsert.
-- Só gestores leem e escrevem (RLS). O documento completo fica no repositório (campo documento).
create table if not exists public.estudos_decisoes (
  chave          text primary key,
  tipo           text not null check (tipo in ('estudo','decisao','pendencia')),
  titulo         text not null,
  data_ref       date not null default (now() at time zone 'America/Sao_Paulo')::date,
  status         text not null default 'proposta' check (status in ('proposta','aprovado','pendente','substituido')),
  resumo         text not null,
  justificativa  text,
  dados          jsonb not null default '{}'::jsonb,
  documento      text,
  aprovado_por   text,
  criado_em      timestamptz not null default now(),
  atualizado_em  timestamptz not null default now()
);
comment on table public.estudos_decisoes is 'Estudos e decisões da DEGRAU com a justificativa. Chave natural: chave. Gravar com upsert.';

alter table public.estudos_decisoes enable row level security;
drop policy if exists estudos_gestor_le on public.estudos_decisoes;
create policy estudos_gestor_le on public.estudos_decisoes for select to authenticated using (public.fn_eh_gestor());
drop policy if exists estudos_gestor_grava on public.estudos_decisoes;
create policy estudos_gestor_grava on public.estudos_decisoes for all to authenticated
  using (public.fn_eh_gestor()) with check (public.fn_eh_gestor());
revoke all on public.estudos_decisoes from anon;
