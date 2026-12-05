-- 029 · Comissões e repasses dos parceiros (decisão do Rubens em 05/12/2026)
--
-- Como funciona:
--   · Cada cobrança paga de uma assinatura com atribuição, dentro da janela de 12 meses, gera uma comissão.
--     Base: o valor pago pelo aluno (antes da taxa do Asaas).
--   · O percentual é resolvido no dia em que a cobrança é apurada: cupom > parceiro > padrão, limitado pelo teto.
--     Fica gravado na linha (pct e pct_origem) e nunca muda depois. Mudança de percentual só vale para as próximas.
--   · A comissão fica "a liberar" por 30 dias (cobre os 7 dias de arrependimento e o prazo do cartão).
--   · Reembolso ou contestação gera um estorno com o mesmo percentual do crédito, descontado do saldo do parceiro.
--   · No dia 10 de cada mês, quem tem saldo liberado de R$ 50 ou mais e dados de Pix cadastrados entra no repasse.
--     O Pix é feito pela equipe (nada de transferência automática) e marcado como pago no painel.
--
-- Chaves naturais: comissoes (pagamento_id, tipo); repasses (parceiro_id, competencia).

create table if not exists public.repasses (
  id            bigserial primary key,
  parceiro_id   uuid not null references public.parceiros(id),
  competencia   date not null,                 -- 1º dia do mês do repasse
  valor         numeric(10,2) not null,
  status        text not null default 'a_pagar' check (status in ('a_pagar','pago')),
  -- cópia dos dados de recebimento no dia em que o repasse foi gerado
  tipo_pessoa   text, documento text, nome_titular text, chave_pix text,
  pago_em       timestamptz,
  pago_por      uuid,
  comprovante   text,
  criado_em     timestamptz not null default now(),
  unique (parceiro_id, competencia)
);

create table if not exists public.comissoes (
  id                 bigserial primary key,
  pagamento_id       text not null,
  tipo               text not null check (tipo in ('credito','estorno')),
  assinatura_id      text not null,
  atribuicao_inicio  date not null,
  parceiro_id        uuid not null references public.parceiros(id),
  cupom              extensions.citext,
  plano              text,
  base               numeric(10,2) not null,
  pct                numeric(5,2) not null,
  pct_origem         text not null check (pct_origem in ('cupom','parceiro','padrao','limite')),
  valor              numeric(10,2) not null,  -- negativo no estorno
  pago_em            date not null,
  libera_em          date not null,
  status             text not null default 'a_liberar' check (status in ('a_liberar','liberada','em_repasse','repassada')),
  repasse_id         bigint references public.repasses(id),
  criado_em          timestamptz not null default now(),
  atualizado_em      timestamptz not null default now(),
  unique (pagamento_id, tipo)
);
create index if not exists comissoes_parceiro_idx on public.comissoes (parceiro_id, status);

alter table public.repasses  enable row level security;
alter table public.comissoes enable row level security;
revoke all on public.repasses, public.comissoes from anon, authenticated;

-- ---------- Apuração (roda a cada consulta do Asaas e de hora em hora) ----------
create or replace function public.fn_comissoes_apurar() returns jsonb
language plpgsql security definer set search_path = public as $$
declare cfg comissao_config; hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  n_cred int := 0; n_est int := 0; n_lib int := 0;
begin
  select * into cfg from comissao_config where chave = 'padrao';

  -- 1. Créditos: cobranças pagas dentro da janela de uma atribuição
  with base as (
    select distinct on (p.asaas_id)
           p.asaas_id as pagamento_id, p.assinatura_id, p.valor, p.pago_em,
           a.inicio, a.parceiro_id, a.cupom, a.plano,
           (a.plano in ('acompanhado','premium')) as alto,
           cu.comissao_pct as c_pct, cu.comissao_pct_alto as c_alto,
           pa.comissao_pct as p_pct, pa.comissao_pct_alto as p_alto
      from asaas_pagamentos p
      join atribuicoes a on a.assinatura_id = p.assinatura_id
                        and p.pago_em >= a.inicio
                        and p.pago_em <= a.comissao_ate
                        and (a.encerrada_em is null or p.pago_em < a.encerrada_em)
      join cupons cu on cu.codigo = a.cupom
      join parceiros pa on pa.id = a.parceiro_id
     where p.status in ('CONFIRMED','RECEIVED','RECEIVED_IN_CASH')
       and p.pago_em is not null and coalesce(p.valor, 0) > 0
       and not exists (select 1 from comissoes k where k.pagamento_id = p.asaas_id and k.tipo = 'credito')
     order by p.asaas_id, a.inicio desc
  ), resolvido as (
    select b.*,
           case when b.alto then coalesce(b.c_alto, b.p_alto, cfg.pct_alto) else coalesce(b.c_pct, b.p_pct, cfg.pct_padrao) end as pct_bruto,
           case when b.alto then (case when b.c_alto is not null then 'cupom' when b.p_alto is not null then 'parceiro' else 'padrao' end)
                else (case when b.c_pct is not null then 'cupom' when b.p_pct is not null then 'parceiro' else 'padrao' end) end as origem_bruta
      from base b
  ), ins as (
    insert into comissoes (pagamento_id, tipo, assinatura_id, atribuicao_inicio, parceiro_id, cupom, plano,
                           base, pct, pct_origem, valor, pago_em, libera_em, status)
    select r.pagamento_id, 'credito', r.assinatura_id, r.inicio, r.parceiro_id, r.cupom, r.plano,
           r.valor,
           least(r.pct_bruto, cfg.pct_maximo),
           case when r.pct_bruto > cfg.pct_maximo then 'limite' else r.origem_bruta end,
           round(r.valor * least(r.pct_bruto, cfg.pct_maximo) / 100, 2),
           r.pago_em, r.pago_em + cfg.dias_liberacao,
           case when r.pago_em + cfg.dias_liberacao <= hoje then 'liberada' else 'a_liberar' end
      from resolvido r
    on conflict (pagamento_id, tipo) do nothing
    returning 1
  )
  select count(*) into n_cred from ins;

  -- 2. Estornos: cobrança reembolsada ou contestada depois de gerar crédito. Mesmo percentual do crédito.
  with ins as (
    insert into comissoes (pagamento_id, tipo, assinatura_id, atribuicao_inicio, parceiro_id, cupom, plano,
                           base, pct, pct_origem, valor, pago_em, libera_em, status)
    select k.pagamento_id, 'estorno', k.assinatura_id, k.atribuicao_inicio, k.parceiro_id, k.cupom, k.plano,
           k.base, k.pct, k.pct_origem, -k.valor, k.pago_em,
           greatest(k.libera_em, hoje),
           case when k.status = 'a_liberar' then 'a_liberar' else 'liberada' end
      from comissoes k
      join asaas_pagamentos p on p.asaas_id = k.pagamento_id
     where k.tipo = 'credito'
       and (p.status in ('REFUNDED','REFUND_IN_PROGRESS','DELETED') or p.status like 'CHARGEBACK%')
    on conflict (pagamento_id, tipo) do nothing
    returning 1
  )
  select count(*) into n_est from ins;

  -- 3. Liberação depois de 30 dias
  with up as (
    update comissoes set status = 'liberada', atualizado_em = now()
     where status = 'a_liberar' and libera_em <= hoje
    returning 1
  )
  select count(*) into n_lib from up;

  return jsonb_build_object('creditos', n_cred, 'estornos', n_est, 'liberadas', n_lib);
end $$;
revoke all on function public.fn_comissoes_apurar() from public, anon, authenticated;
grant execute on function public.fn_comissoes_apurar() to service_role;

-- ---------- Repasse do dia 10 ----------
create or replace function public.fn_repasses_gerar() returns jsonb
language plpgsql security definer set search_path = public as $$
declare cfg comissao_config; hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  comp date := date_trunc('month', (now() at time zone 'America/Sao_Paulo'))::date; r record; v_id bigint; n int := 0;
begin
  perform public.fn_comissoes_apurar();
  select * into cfg from comissao_config where chave = 'padrao';
  -- Uma geração por vez, e o repasse leva exatamente as comissões somadas (ids lidos no mesmo passo).
  perform pg_advisory_xact_lock(hashtext('degrau-repasses'));
  for r in
    select k.parceiro_id, sum(k.valor) as saldo, array_agg(k.id) as ids,
           rc.tipo_pessoa, rc.documento, rc.nome_titular, rc.chave_pix
      from comissoes k join parceiros_recebimento rc on rc.parceiro_id = k.parceiro_id
     where k.status = 'liberada' and k.repasse_id is null
     group by k.parceiro_id, rc.tipo_pessoa, rc.documento, rc.nome_titular, rc.chave_pix
    having sum(k.valor) >= cfg.repasse_minimo
  loop
    insert into repasses (parceiro_id, competencia, valor, tipo_pessoa, documento, nome_titular, chave_pix)
    values (r.parceiro_id, comp, r.saldo, r.tipo_pessoa, r.documento, r.nome_titular, r.chave_pix)
    on conflict (parceiro_id, competencia) do nothing
    returning id into v_id;
    if v_id is not null then
      update comissoes set repasse_id = v_id, status = 'em_repasse', atualizado_em = now()
       where id = any(r.ids) and status = 'liberada' and repasse_id is null;
      n := n + 1;
    end if;
    v_id := null;
  end loop;
  return jsonb_build_object('competencia', comp, 'repasses', n);
end $$;
revoke all on function public.fn_repasses_gerar() from public, anon, authenticated;
grant execute on function public.fn_repasses_gerar() to service_role;

-- O admin marca o Pix como feito
create or replace function public.fn_repasse_registrar(p_repasse_id bigint, p_comprovante text default null) returns text
language plpgsql security definer set search_path = public as $$
begin
  if not public.fn_eh_admin() then raise exception 'Somente administrador.'; end if;
  update repasses set status = 'pago', pago_em = now(), pago_por = auth.uid(), comprovante = nullif(trim(p_comprovante), '')
   where id = p_repasse_id and status = 'a_pagar';
  if not found then return 'Repasse não encontrado ou já pago.'; end if;
  update comissoes set status = 'repassada', atualizado_em = now() where repasse_id = p_repasse_id;
  return 'ok';
end $$;
revoke all on function public.fn_repasse_registrar(bigint, text) from public, anon;
grant execute on function public.fn_repasse_registrar(bigint, text) to authenticated;

-- ---------- Painel do gestor (só admin): parceiros, cupons, números, repasses e histórico ----------
create or replace function public.fn_painel_parceiros() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare cfg comissao_config;
begin
  if not public.fn_eh_admin() then raise exception 'Somente administrador.'; end if;
  select * into cfg from comissao_config where chave = 'padrao';
  return jsonb_build_object(
    'config', to_jsonb(cfg),
    'parceiros', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', pa.id, 'nome', pa.nome, 'email', pa.email, 'tipo', pa.tipo, 'ativo', pa.ativo, 'notas', pa.notas,
        'comissao_pct', pa.comissao_pct, 'comissao_pct_alto', pa.comissao_pct_alto,
        'pct_efetivo', least(coalesce(pa.comissao_pct, cfg.pct_padrao), cfg.pct_maximo),
        'pct_efetivo_alto', least(coalesce(pa.comissao_pct_alto, cfg.pct_alto), cfg.pct_maximo),
        'origem', case when pa.comissao_pct is null then 'padrao' else 'parceiro' end,
        'entrou_no_painel', pa.user_id is not null,
        'recebimento', (select jsonb_build_object('tipo_pessoa', rc.tipo_pessoa, 'documento', rc.documento,
                                                  'nome_titular', rc.nome_titular, 'chave_pix', rc.chave_pix, 'atualizado_em', rc.atualizado_em)
                          from parceiros_recebimento rc where rc.parceiro_id = pa.id),
        'cupons', coalesce((select jsonb_agg(jsonb_build_object('codigo', cu.codigo, 'ativo', cu.ativo,
                              'comissao_pct', cu.comissao_pct, 'comissao_pct_alto', cu.comissao_pct_alto, 'limite_usos', cu.limite_usos,
                              'usos', (select count(*) from atribuicoes a where a.cupom = cu.codigo)) order by cu.criado_em)
                             from cupons cu where cu.parceiro_id = pa.id), '[]'::jsonb),
        'vendas', (select count(*) from atribuicoes a where a.parceiro_id = pa.id),
        'ativas', (select count(*) from atribuicoes a join asaas_assinaturas s on s.asaas_id = a.assinatura_id
                    where a.parceiro_id = pa.id and s.status = 'ACTIVE' and a.encerrada_em is null),
        'a_liberar', coalesce((select sum(valor) from comissoes k where k.parceiro_id = pa.id and k.status = 'a_liberar'), 0),
        'saldo',     coalesce((select sum(valor) from comissoes k where k.parceiro_id = pa.id and k.status = 'liberada' and k.repasse_id is null), 0),
        'repassado', coalesce((select sum(valor) from comissoes k where k.parceiro_id = pa.id and k.status = 'repassada'), 0)
      ) order by pa.ativo desc, pa.nome) from parceiros pa), '[]'::jsonb),
    'repasses', coalesce((
      select jsonb_agg(jsonb_build_object('id', r.id, 'parceiro', pa.nome, 'competencia', r.competencia, 'valor', r.valor,
               'status', r.status, 'tipo_pessoa', r.tipo_pessoa, 'documento', r.documento, 'nome_titular', r.nome_titular,
               'chave_pix', r.chave_pix, 'pago_em', r.pago_em, 'comprovante', r.comprovante) order by r.status, r.competencia desc)
        from repasses r join parceiros pa on pa.id = r.parceiro_id
       where r.status = 'a_pagar' or r.pago_em > now() - interval '120 days'), '[]'::jsonb),
    'historico', coalesce((
      select jsonb_agg(x order by (x->>'em') desc) from (
        select jsonb_build_object('alvo', h.alvo,
                 'nome', case h.alvo when 'parceiro' then (select nome from parceiros where id::text = h.alvo_id)
                                     when 'cupom' then h.alvo_id else 'Regra padrão' end,
                 'campo', h.campo, 'antes', h.antes, 'depois', h.depois, 'em', h.em,
                 'por', (select email from auth.users where id = h.por)) as x
          from comissao_alteracoes h order by h.em desc limit 50) t), '[]'::jsonb)
  );
end $$;
revoke all on function public.fn_painel_parceiros() from public, anon;
grant execute on function public.fn_painel_parceiros() to authenticated;

-- ---------- Painel do parceiro (parceiro.html) ----------
-- Acha o parceiro da sessão. No 1º acesso liga a conta ao parceiro pelo e-mail cadastrado pela equipe.
create or replace function public.fn_parceiro_da_sessao() returns uuid
language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  if auth.uid() is null then return null; end if;
  select id into v from parceiros where user_id = auth.uid();
  if v is null then
    update parceiros set user_id = auth.uid(), atualizado_em = now()
     where lower(email) = lower((select email from auth.users where id = auth.uid() and email_confirmed_at is not null))
       and user_id is null
    returning id into v;
  end if;
  return v;
end $$;
revoke all on function public.fn_parceiro_da_sessao() from public, anon, authenticated;

-- Liga a conta ao parceiro pelo e-mail no 1º acesso. Mostra só números agregados: nada de nome de aluno,
-- e mês com menos de 3 assinaturas aparece como "<3" (LGPD).
create or replace function public.fn_parceiro_resumo() returns jsonb
language plpgsql security definer set search_path = public as $$
declare pa parceiros; cfg comissao_config;
begin
  if auth.uid() is null then raise exception 'Faça login.'; end if;
  select * into pa from parceiros where id = public.fn_parceiro_da_sessao();
  if pa.id is null then return jsonb_build_object('parceiro', false); end if;
  select * into cfg from comissao_config where chave = 'padrao';

  return jsonb_build_object(
    'parceiro', true,
    'nome', pa.nome, 'ativo', pa.ativo,
    'desconto_pct', cfg.desconto_pct,
    'pct', least(coalesce(pa.comissao_pct, cfg.pct_padrao), cfg.pct_maximo),
    'pct_alto', least(coalesce(pa.comissao_pct_alto, cfg.pct_alto), cfg.pct_maximo),
    'meses', cfg.meses_comissao, 'dias_liberacao', cfg.dias_liberacao, 'repasse_minimo', cfg.repasse_minimo,
    'cupons', coalesce((select jsonb_agg(jsonb_build_object('codigo', cu.codigo, 'ativo', cu.ativo,
                 'pct', least(coalesce(cu.comissao_pct, pa.comissao_pct, cfg.pct_padrao), cfg.pct_maximo),
                 'pct_alto', least(coalesce(cu.comissao_pct_alto, pa.comissao_pct_alto, cfg.pct_alto), cfg.pct_maximo))
                 order by cu.ativo desc, cu.criado_em) from cupons cu where cu.parceiro_id = pa.id), '[]'::jsonb),
    'a_liberar', coalesce((select sum(valor) from comissoes k where k.parceiro_id = pa.id and k.status = 'a_liberar'), 0),
    'saldo',     coalesce((select sum(valor) from comissoes k where k.parceiro_id = pa.id and k.status = 'liberada' and k.repasse_id is null), 0),
    'em_repasse', coalesce((select sum(valor) from comissoes k where k.parceiro_id = pa.id and k.status = 'em_repasse'), 0),
    'repassado', coalesce((select sum(valor) from comissoes k where k.parceiro_id = pa.id and k.status = 'repassada'), 0),
    'ativas', (select case when n < 3 and n > 0 then '<3' else n::text end from (
                 select count(*) n from atribuicoes a join asaas_assinaturas s on s.asaas_id = a.assinatura_id
                  where a.parceiro_id = pa.id and s.status = 'ACTIVE' and a.encerrada_em is null) t),
    'meses_lista', coalesce((
      select jsonb_agg(jsonb_build_object('mes', mes,
               'assinaturas', case when qtd < 3 then '<3' else qtd::text end,
               'comissao', comissao) order by mes desc)
        from (select date_trunc('month', k.pago_em)::date as mes,
                     count(distinct k.assinatura_id) filter (where k.tipo = 'credito') as qtd,
                     sum(k.valor) as comissao
                from comissoes k where k.parceiro_id = pa.id
               group by 1 order by 1 desc limit 24) m), '[]'::jsonb),
    'repasses', coalesce((select jsonb_agg(jsonb_build_object('competencia', r.competencia, 'valor', r.valor, 'status', r.status, 'pago_em', r.pago_em)
                 order by r.competencia desc) from repasses r where r.parceiro_id = pa.id), '[]'::jsonb),
    'recebimento', (select jsonb_build_object('tipo_pessoa', rc.tipo_pessoa,
                       'documento_final', right(rc.documento, 4), 'nome_titular', rc.nome_titular,
                       'chave_pix', case when char_length(rc.chave_pix) > 6
                                         then left(rc.chave_pix, 3) || repeat('•', 4) || right(rc.chave_pix, 3) else '•••' end)
                      from parceiros_recebimento rc where rc.parceiro_id = pa.id)
  );
end $$;
revoke all on function public.fn_parceiro_resumo() from public, anon;
grant execute on function public.fn_parceiro_resumo() to authenticated;

-- O parceiro cadastra ou troca os dados do Pix (upsert pelo parceiro)
drop function if exists public.fn_parceiro_recebimento_salvar(text,text,text,text);
create or replace function public.fn_parceiro_recebimento_salvar(
  p_tipo_pessoa text, p_documento text, p_nome_titular text, p_chave_pix text, p_cpf_responsavel text default null
) returns text
language plpgsql security definer set search_path = public as $$
declare pa_id uuid; doc text := regexp_replace(coalesce(p_documento, ''), '\D', '', 'g');
  resp text := nullif(regexp_replace(coalesce(p_cpf_responsavel, ''), '\D', '', 'g'), '');
begin
  pa_id := public.fn_parceiro_da_sessao();
  if pa_id is null then raise exception 'Conta de parceiro não encontrada.'; end if;
  if p_tipo_pessoa not in ('pf','mei','pj') then raise exception 'Escolha pessoa física, MEI ou empresa.'; end if;
  if p_tipo_pessoa = 'pf' and not public.fn_cpf_valido(doc) then raise exception 'CPF inválido.'; end if;
  if p_tipo_pessoa in ('mei','pj') and not public.fn_cnpj_valido(doc) then raise exception 'CNPJ inválido.'; end if;
  if p_tipo_pessoa in ('mei','pj') and (resp is null or not public.fn_cpf_valido(resp)) then raise exception 'Informe o CPF do responsável pelo MEI ou pela empresa.'; end if;
  if char_length(trim(coalesce(p_chave_pix, ''))) < 5 then raise exception 'Informe a chave Pix.'; end if;
  insert into parceiros_recebimento (parceiro_id, tipo_pessoa, documento, nome_titular, chave_pix, cpf_responsavel)
  values (pa_id, p_tipo_pessoa, doc, trim(p_nome_titular), trim(p_chave_pix), case when p_tipo_pessoa = 'pf' then doc else resp end)
  on conflict (parceiro_id) do update set
    tipo_pessoa = excluded.tipo_pessoa, documento = excluded.documento, nome_titular = excluded.nome_titular,
    chave_pix = excluded.chave_pix, cpf_responsavel = excluded.cpf_responsavel, atualizado_em = now();
  return 'ok';
end $$;
revoke all on function public.fn_parceiro_recebimento_salvar(text,text,text,text,text) from public, anon;
grant execute on function public.fn_parceiro_recebimento_salvar(text,text,text,text,text) to authenticated;

-- ---------- Agendamentos ----------
-- Apuração de hora em hora (a consulta de 5 minutos do Asaas também chama) e repasse todo dia 10, às 8h de Brasília.
select cron.unschedule(jobid) from cron.job where jobname in ('degrau-comissoes-apurar', 'degrau-repasses-dia-10');
select cron.schedule('degrau-comissoes-apurar', '17 * * * *', $$select public.fn_comissoes_apurar()$$);
select cron.schedule('degrau-repasses-dia-10', '0 11 10 * *', $$select public.fn_repasses_gerar()$$);
