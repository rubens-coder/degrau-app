-- 025 · Teste grátis de 7 dias no plano Essencial (decisão do Rubens em 01/12/2026)
--
-- Regra:
--   · 7 dias de acesso grátis, só no Essencial, uma vez por pessoa (conta e CPF). A 1ª cobrança vence no 8º dia.
--   · Quem está no Desafio Sobe 21 não ganha o teste (já testa pelo Desafio).
--   · Se a pessoa cancelar durante o teste, o acesso segue até o fim dos 7 dias e nada é cobrado.
--   · Fora do teste, o acesso só libera com pagamento confirmado (era liberado só por existir a assinatura)
--     e é suspenso quando há cobrança vencida há mais de 3 dias.
--
-- Um teste por pessoa: a tabela guarda a conta (chave) e o CPF embaralhado (sha256), nunca o CPF em claro.

create table if not exists public.teste_gratis (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  cpf_hash       text not null unique,
  assinatura_id  text,
  plano          text not null default 'essencial',
  inicio         date not null,
  fim            date not null,                 -- último dia grátis; a 1ª cobrança vence em fim + 1
  criado_em      timestamptz not null default now()
);
comment on table public.teste_gratis is
  'Teste grátis de 7 dias. Chave natural: user_id (um por conta) e cpf_hash (um por CPF). Só a função asaas-assinatura grava, com upsert.';

alter table public.teste_gratis enable row level security;
-- Sem política: o navegador não lê nem grava. A leitura passa por fn_aluno_acesso (security definer).
revoke all on table public.teste_gratis from anon, authenticated;

create or replace function public.fn_aluno_acesso()
 returns jsonb
 language plpgsql
 stable security definer
 set search_path to 'public', 'extensions'
as $function$
declare a public.alunos; mail text; s record; t public.teste_gratis; hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  tem_pago boolean; atrasada boolean; pago boolean; cort boolean; em_teste boolean;
begin
  select * into a from public.alunos where user_id = auth.uid();
  mail := coalesce(a.email::text, (select email from auth.users where id = auth.uid()));
  select * into t from public.teste_gratis where user_id = auth.uid();

  -- Assinatura mais recente da pessoa: a ativa primeiro; a cancelada só conta se ainda houver período pago.
  select sa.asaas_id, sa.valor, sa.descricao, sa.forma_pagamento, sa.proximo_vencimento, sa.status into s
    from public.asaas_assinaturas sa join public.asaas_clientes c on c.asaas_id = sa.cliente_id
   where (c.user_id = auth.uid() or lower(c.email) = lower(mail))
     and (sa.status = 'ACTIVE' or (sa.status = 'INACTIVE' and sa.proximo_vencimento >= hoje
          and exists (select 1 from public.asaas_pagamentos p where p.assinatura_id = sa.asaas_id and p.status in ('CONFIRMED','RECEIVED','RECEIVED_IN_CASH'))))
   order by (sa.status = 'ACTIVE') desc, sa.atualizado_em desc limit 1;

  tem_pago := s.asaas_id is not null and exists (
    select 1 from public.asaas_pagamentos p where p.assinatura_id = s.asaas_id and p.status in ('CONFIRMED','RECEIVED','RECEIVED_IN_CASH'));
  atrasada := s.asaas_id is not null and exists (
    select 1 from public.asaas_pagamentos p where p.assinatura_id = s.asaas_id and p.status = 'OVERDUE' and p.vencimento < hoje - 3);
  pago := tem_pago and not atrasada;
  em_teste := t.user_id is not null and hoje between t.inicio and t.fim;
  cort := coalesce(a.cortesia_ate >= hoje and coalesce(a.cortesia_de, hoje) <= hoje, false);

  return jsonb_build_object(
    'tem_perfil', a.user_id is not null,
    'assinatura', s.asaas_id is not null and s.status = 'ACTIVE',
    'acesso_ate', case when s.status = 'INACTIVE' then s.proximo_vencimento end,
    'assinatura_id', s.asaas_id, 'valor', s.valor, 'descricao', s.descricao,
    'forma', s.forma_pagamento, 'proximo_vencimento', s.proximo_vencimento,
    -- teste grátis
    'em_teste', em_teste,
    'teste_ate', case when em_teste then t.fim end,
    'teste_cobranca', case when em_teste then t.fim + 1 end,
    'teste_dia', case when em_teste then (hoje - t.inicio) + 1 end,
    'teste_cancelado', em_teste and (s.asaas_id is null or s.status <> 'ACTIVE'),
    'teste_disponivel', t.user_id is null and not coalesce(a.quer_desafio, false) and s.asaas_id is null,
    -- tem assinatura ativa, mas sem pagamento em dia e fora do teste: falta pagar
    'falta_pagar', s.asaas_id is not null and s.status = 'ACTIVE' and not pago and not em_teste,
    'cortesia', cort,
    'cortesia_ate', case when cort then a.cortesia_ate end,
    'desafio_inicio', case when a.quer_desafio and a.cortesia_de > hoje then a.cortesia_de end,
    'desafio_aberto', hoje <= date '2027-01-10' and not coalesce(a.quer_desafio, false),
    'equipe', public.fn_eh_gestor(),
    'fundador_vagas', greatest(0, 50 - (select count(*) from public.asaas_assinaturas where status = 'ACTIVE' and valor = 39.90))::int,
    'liberado', pago or em_teste or cort or public.fn_eh_gestor()
  );
end $function$;

revoke all on function public.fn_aluno_acesso() from public, anon;
grant execute on function public.fn_aluno_acesso() to authenticated;
