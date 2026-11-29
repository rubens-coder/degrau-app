-- DEGRAU · 004 · Asaas: clientes, assinaturas, pagamentos e eventos do webhook
-- O Asaas é a origem desses dados. A função asaas-webhook grava aqui com upsert pelo id do Asaas.

create table if not exists public.asaas_eventos (
  id           text primary key,              -- id do evento no Asaas (idempotência)
  evento       text not null,
  recebido_em  timestamptz not null default now(),
  processado   boolean not null default false,
  erro         text,
  payload      jsonb not null
);

create table if not exists public.asaas_clientes (
  asaas_id      text primary key,
  nome          text,
  email         extensions.citext,
  telefone      text,
  atualizado_em timestamptz not null default now()
);
create index if not exists asaas_clientes_email_idx on public.asaas_clientes (email);

create table if not exists public.asaas_assinaturas (
  asaas_id           text primary key,
  cliente_id         text,
  valor              numeric(10,2),
  ciclo              text,                    -- MONTHLY, YEARLY...
  status             text,                    -- ACTIVE, INACTIVE, EXPIRED
  descricao          text,
  forma_pagamento    text,
  proximo_vencimento date,
  criado_em          timestamptz,
  cancelado_em       timestamptz,
  atualizado_em      timestamptz not null default now()
);

create table if not exists public.asaas_pagamentos (
  asaas_id      text primary key,
  assinatura_id text,
  cliente_id    text,
  valor         numeric(10,2),
  valor_liquido numeric(10,2),
  status        text,                         -- PENDING, CONFIRMED, RECEIVED, OVERDUE, REFUNDED...
  forma         text,                         -- CREDIT_CARD, PIX, BOLETO
  vencimento    date,
  pago_em       date,
  descricao     text,
  atualizado_em timestamptz not null default now()
);
create index if not exists asaas_pagamentos_assinatura_idx on public.asaas_pagamentos (assinatura_id);

-- Tudo só no servidor: navegador não lê estas tabelas
alter table public.asaas_eventos     enable row level security;
alter table public.asaas_clientes    enable row level security;
alter table public.asaas_assinaturas enable row level security;
alter table public.asaas_pagamentos  enable row level security;
revoke all on public.asaas_eventos, public.asaas_clientes, public.asaas_assinaturas, public.asaas_pagamentos from anon, authenticated;

-- Números de receita para o painel (só gestor)
create or replace function public.fn_painel_receita() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare r jsonb; ini_mes timestamptz := date_trunc('month', now() at time zone 'America/Sao_Paulo') at time zone 'America/Sao_Paulo';
begin
  if not public.fn_eh_gestor() then raise exception 'acesso negado'; end if;
  select jsonb_build_object(
    'conectado',      exists (select 1 from asaas_eventos),
    'mrr',            coalesce((select sum(case ciclo when 'YEARLY' then valor/12 when 'SEMIANNUALLY' then valor/6
                                                      when 'QUARTERLY' then valor/3 when 'WEEKLY' then valor*52/12
                                                      when 'BIWEEKLY' then valor*26/12 else valor end)
                                from asaas_assinaturas where status = 'ACTIVE'), 0),
    'ativos',         (select count(*) from asaas_assinaturas where status = 'ACTIVE'),
    'fundadores',     (select count(*) from asaas_assinaturas where status = 'ACTIVE' and valor = 39.90),
    'atrasados',      (select count(distinct coalesce(assinatura_id, asaas_id)) from asaas_pagamentos where status = 'OVERDUE'),
    'cancelados_mes', (select count(*) from asaas_assinaturas where cancelado_em >= ini_mes),
    'recebido_mes',   coalesce((select sum(valor_liquido) from asaas_pagamentos
                                where status in ('CONFIRMED','RECEIVED','RECEIVED_IN_CASH') and pago_em >= ini_mes::date), 0)
  ) into r;
  return r;
end $$;
revoke all on function public.fn_painel_receita from public, anon;
grant execute on function public.fn_painel_receita to authenticated;
