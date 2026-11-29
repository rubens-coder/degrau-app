-- 012 · Retrato do banco de produção (projeto degrau, 29/11/2026), com idempotência.
-- As migrações 008 a 011 foram aplicadas direto no Supabase e só tinham comentários no repositório.
-- Este arquivo registra as colunas, funções, gatilhos e políticas que existem hoje, para o banco poder ser recriado e revisado.
-- Não altera nada em produção se reaplicado (add column if not exists, create or replace, drop/create de políticas e gatilhos).

-- Colunas acrescentadas em 008-011
alter table public.alunos add column if not exists aceite_saude boolean default false;
alter table public.alunos add column if not exists aceite_termos text;
alter table public.alunos add column if not exists cortesia_ate date;
alter table public.alunos add column if not exists pede_presencial boolean default false;
alter table public.alunos add column if not exists treinador_informado text;
alter table public.alunos add column if not exists plano text default 'online';
alter table public.alunos add column if not exists treinador_id uuid;
alter table public.alunos add column if not exists situacao text default 'ativo';
alter table public.gestores add column if not exists papel text default 'admin';
alter table public.gestores add column if not exists nome text;
alter table public.modelos_treino add column if not exists ajuste_pedido text;
alter table public.modelos_treino add column if not exists ajuste_pedido_em timestamptz;
alter table public.modelos_treino add column if not exists observacao_tecnica text;
alter table public.asaas_clientes add column if not exists user_id uuid;

-- Funções
CREATE OR REPLACE FUNCTION public.fn_eh_gestor()
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  select exists (select 1 from public.gestores where user_id = auth.uid());
$function$;

CREATE OR REPLACE FUNCTION public.fn_meu_papel()
 RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  select papel from public.gestores where user_id = auth.uid();
$function$;

CREATE OR REPLACE FUNCTION public.fn_alerta_dor()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
begin
  if new.dor and (tg_op = 'INSERT' or not old.dor) then
    insert into public.alertas (user_id, tipo, detalhe)
    values (new.user_id, 'dor', 'Check-in da semana ' || to_char(new.semana_inicio,'DD/MM') || ': dor em ' || coalesce(nullif(new.dor_local,''),'local não informado'));
  end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.fn_alerta_parq()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
begin
  if not new.parq_ok and (tg_op = 'INSERT' or old.parq_ok is distinct from new.parq_ok) then
    insert into public.alertas (user_id, tipo, detalhe) values (new.user_id, 'parq', 'Respondeu SIM no PAR-Q. Precisa de liberação médica antes de treinar.');
  end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.fn_alunos_protege()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
begin
  if not public.fn_eh_gestor() then
    if tg_op = 'INSERT' then
      new.degrau := 1; new.ciclo := 1; new.cortesia_ate := null;
      new.plano := 'online'; new.treinador_id := null;
      new.inicio_ciclo := (now() at time zone 'America/Sao_Paulo')::date;
      new.situacao := case when new.parq_ok then 'ativo' else 'aguardando_liberacao_medica' end;
    else
      new.degrau := old.degrau; new.ciclo := old.ciclo; new.cortesia_ate := old.cortesia_ate;
      new.inicio_ciclo := old.inicio_ciclo; new.plano := old.plano; new.treinador_id := old.treinador_id;
      new.situacao := case when old.situacao = 'aguardando_liberacao_medica' then old.situacao else new.situacao end;
      new.parq := old.parq; new.parq_ok := old.parq_ok;
    end if;
  end if;
  new.atualizado_em := now();
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.fn_aluno_acesso()
 RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public', 'extensions'
AS $function$
declare a public.alunos; mail text; s record; hoje date := (now() at time zone 'America/Sao_Paulo')::date; pago boolean;
begin
  select * into a from public.alunos where user_id = auth.uid();
  mail := coalesce(a.email::text, (select email from auth.users where id = auth.uid()));
  -- assinatura ativa, ou cancelada mas ainda dentro do período já pago (termos, item 6)
  select sa.asaas_id, sa.valor, sa.descricao, sa.forma_pagamento, sa.proximo_vencimento, sa.status into s
    from public.asaas_assinaturas sa join public.asaas_clientes c on c.asaas_id = sa.cliente_id
   where (c.user_id = auth.uid() or lower(c.email) = lower(mail))
     and (sa.status = 'ACTIVE' or (sa.status = 'INACTIVE' and sa.proximo_vencimento >= hoje
          and exists (select 1 from public.asaas_pagamentos p where p.assinatura_id = sa.asaas_id and p.status in ('CONFIRMED','RECEIVED','RECEIVED_IN_CASH'))))
   order by (sa.status = 'ACTIVE') desc, sa.atualizado_em desc limit 1;
  pago := s.asaas_id is not null;
  return jsonb_build_object(
    'tem_perfil', a.user_id is not null,
    'assinatura', pago and s.status = 'ACTIVE',
    'acesso_ate', case when s.status = 'INACTIVE' then s.proximo_vencimento end,
    'assinatura_id', s.asaas_id, 'valor', s.valor, 'descricao', s.descricao,
    'forma', s.forma_pagamento, 'proximo_vencimento', s.proximo_vencimento,
    'cortesia', coalesce(a.cortesia_ate >= hoje, false),
    'equipe', public.fn_eh_gestor(),
    'fundador_vagas', greatest(0, 50 - (select count(*) from public.asaas_assinaturas where status = 'ACTIVE' and valor = 39.90))::int,
    'liberado', pago or coalesce(a.cortesia_ate >= hoje, false) or public.fn_eh_gestor()
  );
end $function$;

CREATE OR REPLACE FUNCTION public.fn_aprovar_modelo(p_id bigint, p_obs text DEFAULT NULL::text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
begin
  if coalesce(public.fn_meu_papel(),'') <> 'tecnico' then
    raise exception 'Somente o responsável técnico pode aprovar planilhas.';
  end if;
  update public.modelos_treino
     set aprovado_por = auth.uid(), aprovado_em = now(), observacao_tecnica = p_obs, ajuste_pedido = null, ajuste_pedido_em = null
   where id = p_id;
end $function$;

CREATE OR REPLACE FUNCTION public.fn_pedir_ajuste_modelo(p_id bigint, p_texto text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
begin
  if coalesce(public.fn_meu_papel(),'') <> 'tecnico' then
    raise exception 'Somente o responsável técnico pode pedir ajuste.';
  end if;
  update public.modelos_treino
     set ajuste_pedido = p_texto, ajuste_pedido_em = now(), aprovado_por = null, aprovado_em = null
   where id = p_id;
end $function$;

CREATE OR REPLACE FUNCTION public.fn_equipe()
 RETURNS TABLE(user_id uuid, nome text, email text, papel text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  select g.user_id, g.nome, u.email::text, g.papel from public.gestores g join auth.users u on u.id = g.user_id
  where public.fn_eh_gestor() order by g.criado_em;
$function$;

CREATE OR REPLACE FUNCTION public.fn_promover_gestor(p_email text, p_papel text, p_nome text DEFAULT NULL::text)
 RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
declare uid uuid;
begin
  if coalesce(public.fn_meu_papel(),'') <> 'admin' then raise exception 'Somente administrador.'; end if;
  if p_papel not in ('admin','tecnico','atendimento') then raise exception 'Papel inválido.'; end if;
  select id into uid from auth.users where lower(email) = lower(trim(p_email));
  if uid is null then return 'Esta pessoa ainda não criou a conta em degrau.fit/app.'; end if;
  insert into public.gestores (user_id, papel, nome) values (uid, p_papel, p_nome)
  on conflict (user_id) do update set papel = excluded.papel, nome = coalesce(excluded.nome, public.gestores.nome);
  return 'ok';
end $function$;

CREATE OR REPLACE FUNCTION public.fn_painel_alunos()
 RETURNS TABLE(user_id uuid, nome text, email text, whatsapp text, plano text, situacao text, degrau integer, ciclo integer, inicio_ciclo date, local_padrao text, cortesia_ate date, treinador text, assinatura boolean, ultimo_treino date, treinos_ciclo integer, criado_em timestamp with time zone, pede_presencial boolean, treinador_informado text)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  select a.user_id, a.nome, a.email::text, a.whatsapp, a.plano, a.situacao, a.degrau, a.ciclo, a.inicio_ciclo, a.local_padrao,
         a.cortesia_ate, g.nome,
         exists (select 1 from asaas_assinaturas s join asaas_clientes c on c.asaas_id = s.cliente_id
                 where s.status = 'ACTIVE' and lower(c.email) = lower(a.email::text)),
         (select max(data) from sessoes s where s.user_id = a.user_id and s.concluido),
         (select count(*)::int from sessoes s where s.user_id = a.user_id and s.concluido and s.data >= a.inicio_ciclo),
         a.criado_em, a.pede_presencial, a.treinador_informado
  from public.alunos a left join public.gestores g on g.user_id = a.treinador_id
  where public.fn_eh_gestor()
  order by a.pede_presencial desc, a.criado_em desc;
$function$;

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
    'fundadores',     (select count(*) from asaas_assinaturas where status = 'ACTIVE' and valor = 39.90),
    'atrasados',      (select count(distinct coalesce(assinatura_id, asaas_id)) from asaas_pagamentos where status = 'OVERDUE'),
    'cancelados_mes', (select count(*) from asaas_assinaturas where cancelado_em >= ini_mes),
    'recebido_mes',   coalesce((select sum(valor_liquido) from asaas_pagamentos
                                where status in ('CONFIRMED','RECEIVED','RECEIVED_IN_CASH') and pago_em >= ini_mes::date), 0)
  ) into r;
  return r;
end $function$;

-- Gatilhos
drop trigger if exists trg_alerta_dor on public.checkins;
CREATE TRIGGER trg_alerta_dor AFTER INSERT OR UPDATE OF dor ON public.checkins FOR EACH ROW EXECUTE FUNCTION fn_alerta_dor();
drop trigger if exists trg_alerta_parq on public.alunos;
CREATE TRIGGER trg_alerta_parq AFTER INSERT OR UPDATE OF parq_ok ON public.alunos FOR EACH ROW EXECUTE FUNCTION fn_alerta_parq();
drop trigger if exists trg_alunos_protege on public.alunos;
CREATE TRIGGER trg_alunos_protege BEFORE INSERT OR UPDATE ON public.alunos FOR EACH ROW EXECUTE FUNCTION fn_alunos_protege();

-- Políticas (RLS)
drop policy if exists alertas_gestor_atualiza on public.alertas;
create policy alertas_gestor_atualiza on public.alertas for update to authenticated using (fn_eh_gestor()) with check (fn_eh_gestor());
drop policy if exists alertas_le on public.alertas;
create policy alertas_le on public.alertas for select to authenticated using (fn_eh_gestor());
drop policy if exists alunos_proprio on public.alunos;
create policy alunos_proprio on public.alunos for all to authenticated using (((user_id = auth.uid()) OR fn_eh_gestor())) with check (((user_id = auth.uid()) OR fn_eh_gestor()));
drop policy if exists checkins_proprio on public.checkins;
create policy checkins_proprio on public.checkins for all to authenticated using (((user_id = auth.uid()) OR fn_eh_gestor())) with check ((user_id = auth.uid()));
drop policy if exists exercicios_gestor on public.exercicios;
create policy exercicios_gestor on public.exercicios for update to authenticated using (fn_eh_gestor()) with check (fn_eh_gestor());
drop policy if exists exercicios_le on public.exercicios;
create policy exercicios_le on public.exercicios for select to authenticated using (true);
drop policy if exists lista_espera_gestor_atualiza on public.lista_espera;
create policy lista_espera_gestor_atualiza on public.lista_espera for update to authenticated using (fn_eh_gestor()) with check (fn_eh_gestor());
drop policy if exists lista_espera_gestor_le on public.lista_espera;
create policy lista_espera_gestor_le on public.lista_espera for select to authenticated using (fn_eh_gestor());
drop policy if exists modelos_le on public.modelos_treino;
create policy modelos_le on public.modelos_treino for select to authenticated using (((aprovado_em IS NOT NULL) OR fn_eh_gestor()));
drop policy if exists sessoes_proprio on public.sessoes;
create policy sessoes_proprio on public.sessoes for all to authenticated using (((user_id = auth.uid()) OR fn_eh_gestor())) with check ((user_id = auth.uid()));
