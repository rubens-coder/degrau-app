-- 027 · Plano gravado em cada assinatura (preparação para os cupons de parceiro, decisão do Rubens em 05/12/2026)
--
-- Por quê: as 50 vagas de fundador eram contadas pelo valor (39,90). Com cupom, o valor da 1ª cobrança muda
-- e a conta por valor deixaria de funcionar. Agora cada assinatura guarda o plano e o preço cheio.
--
--   · plano       fundador, essencial, semestral, anual, acompanhado ou premium. A função asaas-assinatura grava;
--                 quando a assinatura chega por outro caminho (webhook, consulta de 5 minutos, painel do Asaas),
--                 o gatilho deduz o plano pela descrição.
--   · valor_cheio preço de tabela do plano, sem cupom.
--
-- Também entra o plano Semestral (R$ 249,90 a cada 6 meses, ciclo SEMIANNUALLY no Asaas).

alter table public.asaas_assinaturas
  add column if not exists plano       text,
  add column if not exists valor_cheio numeric(10,2);

create or replace function public.fn_plano_da_assinatura(p_descricao text, p_valor numeric, p_ciclo text)
returns text language sql immutable set search_path = '' as $$
  select case
    when p_descricao ilike '%fundador%'                                   then 'fundador'
    when p_descricao ilike '%semestral%' or p_ciclo = 'SEMIANNUALLY'      then 'semestral'
    when p_descricao ilike '%anual%'     or p_ciclo = 'YEARLY'            then 'anual'
    when p_descricao ilike '%premium%'                                    then 'premium'
    when p_descricao ilike '%acompanhado%'                                then 'acompanhado'
    when p_descricao ilike '%essencial%'                                  then 'essencial'
    when p_valor = 39.90                                                  then 'fundador'
    else null
  end;
$$;

create or replace function public.fn_assinatura_plano_tg() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.plano is null then
    new.plano := public.fn_plano_da_assinatura(new.descricao, new.valor, new.ciclo);
  end if;
  if new.valor_cheio is null then
    new.valor_cheio := new.valor;
  end if;
  return new;
end $$;

drop trigger if exists trg_assinatura_plano on public.asaas_assinaturas;
create trigger trg_assinatura_plano before insert or update on public.asaas_assinaturas
  for each row execute function public.fn_assinatura_plano_tg();

-- Assinaturas que já existem
update public.asaas_assinaturas
   set plano = public.fn_plano_da_assinatura(descricao, valor, ciclo)
 where plano is null;
update public.asaas_assinaturas set valor_cheio = valor where valor_cheio is null;

create index if not exists asaas_assinaturas_plano_idx on public.asaas_assinaturas (plano) where status = 'ACTIVE';

-- Painel: fundadores contados pelo plano
CREATE OR REPLACE FUNCTION public.fn_painel_receita()
 RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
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
    'fundadores',     (select count(*) from asaas_assinaturas where status = 'ACTIVE' and plano = 'fundador'),
    'atrasados',      (select count(distinct coalesce(assinatura_id, asaas_id)) from asaas_pagamentos where status = 'OVERDUE'),
    'cancelados_mes', (select count(*) from asaas_assinaturas where cancelado_em >= ini_mes),
    'recebido_mes',   coalesce((select sum(valor_liquido) from asaas_pagamentos
                                where status in ('CONFIRMED','RECEIVED','RECEIVED_IN_CASH') and pago_em >= ini_mes::date), 0)
  ) into r;
  return r;
end $function$;
revoke all on function public.fn_painel_receita() from public, anon;
grant execute on function public.fn_painel_receita() to authenticated;

-- App do aluno: fundadores contados pelo plano; devolve também o plano e o ciclo (para o cupom na renovação)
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
  select sa.asaas_id, sa.valor, sa.descricao, sa.forma_pagamento, sa.proximo_vencimento, sa.status, sa.plano, sa.ciclo into s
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
    'plano', s.plano, 'ciclo', s.ciclo,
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
    'fundador_vagas', greatest(0, 50 - (select count(*) from public.asaas_assinaturas where status = 'ACTIVE' and plano = 'fundador'))::int,
    'liberado', pago or em_teste or cort or public.fn_eh_gestor()
  );
end $function$;

revoke all on function public.fn_aluno_acesso() from public, anon;
grant execute on function public.fn_aluno_acesso() to authenticated;
