-- 019 · DEGRAU Pro, etapa 2: papel "personal", convite por link e vínculo do aluno
-- personal: vê e acompanha só os próprios alunos; não vê lista de espera, receita, regras nem outros alunos.
-- O técnico (Eduardo) também é treinador: tem convite e "meus alunos", além de ver tudo como equipe.
-- Vínculo: o aluno abre degrau.fit/app?p=CODIGO -> pedido fica pendente -> o personal confirma (plano presencial).

alter table public.gestores drop constraint if exists gestores_papel_check;
alter table public.gestores add constraint gestores_papel_check check (papel in ('admin','tecnico','atendimento','personal'));
alter table public.gestores add column if not exists codigo_convite text unique;
alter table public.gestores_convites drop constraint if exists gestores_convites_papel_check;
alter table public.gestores_convites add constraint gestores_convites_papel_check check (papel in ('admin','tecnico','atendimento','personal'));
alter table public.alunos add column if not exists treinador_sugerido_id uuid;

-- equipe central = gestores menos personal
create or replace function public.fn_eh_gestor()
 returns boolean language sql stable security definer set search_path to 'public'
as $$ select exists (select 1 from public.gestores where user_id = auth.uid() and papel <> 'personal'); $$;

create or replace function public.fn_eh_treinador()
 returns boolean language sql stable security definer set search_path to 'public'
as $$ select exists (select 1 from public.gestores where user_id = auth.uid() and papel in ('tecnico','personal')); $$;

create or replace function public.fn_eh_meu_aluno(p_user uuid)
 returns boolean language sql stable security definer set search_path to 'public'
as $$ select exists (select 1 from public.alunos where user_id = p_user and treinador_id = auth.uid()); $$;

-- proteção do cadastro do aluno: vínculo só muda pelas funções abaixo (marca degrau.vinculo)
create or replace function public.fn_alunos_protege()
 returns trigger language plpgsql security definer set search_path to 'public'
as $$
declare
  hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  d_ini constant date := date '2027-01-04';
  d_fim constant date := date '2027-01-24';
  d_inscricao constant date := date '2027-01-10';
  pela_lista boolean;
  vinculo boolean := coalesce(current_setting('degrau.vinculo', true), '') = '1';
begin
  if not public.fn_eh_gestor() then
    if tg_op = 'INSERT' then
      new.degrau := 1; new.ciclo := 1; new.cortesia_ate := null; new.cortesia_de := null;
      new.plano := 'online'; new.treinador_id := null; new.treinador_sugerido_id := null;
      new.inicio_ciclo := (now() at time zone 'America/Sao_Paulo')::date;
      new.situacao := case when new.parq_ok then 'ativo' else 'aguardando_liberacao_medica' end;
      pela_lista := exists (select 1 from public.lista_espera l where l.email = lower(new.email::text) and l.quer_desafio);
      if (new.quer_desafio or pela_lista) and hoje <= d_inscricao then
        new.quer_desafio := true; new.cortesia_de := d_ini; new.cortesia_ate := d_fim;
      else
        new.quer_desafio := false;
      end if;
    else
      new.degrau := old.degrau; new.ciclo := old.ciclo; new.inicio_ciclo := old.inicio_ciclo;
      if not vinculo then
        new.plano := old.plano; new.treinador_id := old.treinador_id; new.treinador_sugerido_id := old.treinador_sugerido_id;
      end if;
      new.situacao := case when old.situacao = 'aguardando_liberacao_medica' then old.situacao else new.situacao end;
      new.parq := old.parq; new.parq_ok := old.parq_ok;
      if new.quer_desafio and not old.quer_desafio and hoje <= d_inscricao and old.cortesia_ate is null then
        new.cortesia_de := d_ini; new.cortesia_ate := d_fim;
      else
        new.quer_desafio := old.quer_desafio; new.cortesia_de := old.cortesia_de; new.cortesia_ate := old.cortesia_ate;
      end if;
    end if;
  end if;
  new.atualizado_em := now();
  return new;
end $$;

create or replace function public.fn_meu_convite()
 returns text language plpgsql security definer set search_path to 'public'
as $$
declare c text;
begin
  if not public.fn_eh_treinador() then raise exception 'Somente personal ou técnico.'; end if;
  select codigo_convite into c from public.gestores where user_id = auth.uid();
  while c is null loop
    c := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
    if exists (select 1 from public.gestores where codigo_convite = c) then c := null; end if;
  end loop;
  update public.gestores set codigo_convite = c where user_id = auth.uid() and codigo_convite is null;
  return c;
end $$;

create or replace function public.fn_vincular_por_convite(p_codigo text)
 returns text language plpgsql security definer set search_path to 'public'
as $$
declare g public.gestores;
begin
  select * into g from public.gestores where codigo_convite = upper(trim(p_codigo)) and papel in ('tecnico','personal');
  if g.user_id is null then raise exception 'Convite inválido.'; end if;
  if not exists (select 1 from public.alunos where user_id = auth.uid()) then raise exception 'Faça o teste de nível primeiro.'; end if;
  if exists (select 1 from public.alunos where user_id = auth.uid() and treinador_id = g.user_id) then return coalesce(g.nome, 'seu personal'); end if;
  perform set_config('degrau.vinculo', '1', true);
  update public.alunos set pede_presencial = true, treinador_sugerido_id = g.user_id, treinador_informado = coalesce(g.nome, treinador_informado)
   where user_id = auth.uid();
  return coalesce(g.nome, 'seu personal');
end $$;

create or replace function public.fn_confirmar_aluno(p_aluno uuid, p_aceitar boolean)
 returns void language plpgsql security definer set search_path to 'public'
as $$
declare a public.alunos;
begin
  select * into a from public.alunos where user_id = p_aluno;
  if a.user_id is null then raise exception 'Aluno não encontrado.'; end if;
  if not (public.fn_eh_gestor() or (public.fn_eh_treinador() and a.treinador_sugerido_id = auth.uid())) then
    raise exception 'Este pedido não é seu.';
  end if;
  perform set_config('degrau.vinculo', '1', true);
  if p_aceitar then
    update public.alunos set plano = 'presencial', treinador_id = coalesce(a.treinador_sugerido_id, auth.uid()),
           pede_presencial = false, treinador_sugerido_id = null where user_id = p_aluno;
  else
    update public.alunos set pede_presencial = false, treinador_sugerido_id = null where user_id = p_aluno;
  end if;
end $$;

create or replace function public.fn_desvincular_aluno(p_aluno uuid)
 returns void language plpgsql security definer set search_path to 'public'
as $$
begin
  if not (public.fn_eh_gestor() or public.fn_eh_meu_aluno(p_aluno)) then raise exception 'Este aluno não é seu.'; end if;
  perform set_config('degrau.vinculo', '1', true);
  update public.alunos set plano = 'online', treinador_id = null where user_id = p_aluno;
end $$;

create or replace function public.fn_meus_alunos()
 returns table(user_id uuid, nome text, email text, whatsapp text, situacao text, degrau int, ciclo int, local_padrao text,
               pendente boolean, ultimo_treino date, treinos_ciclo int, ultimo_checkin date, alertas_abertos int, criado_em timestamptz)
 language sql stable security definer set search_path to 'public'
as $$
  select a.user_id, a.nome, a.email::text, a.whatsapp, a.situacao, a.degrau, a.ciclo, a.local_padrao,
         (a.treinador_sugerido_id = auth.uid() and a.pede_presencial),
         (select max(data) from sessoes s where s.user_id = a.user_id and s.concluido),
         (select count(*)::int from sessoes s where s.user_id = a.user_id and s.concluido and s.data >= a.inicio_ciclo),
         (select max(semana_inicio) from checkins c where c.user_id = a.user_id),
         (select count(*)::int from alertas al where al.user_id = a.user_id and al.resolvido_em is null),
         a.criado_em
    from public.alunos a
   where public.fn_eh_treinador() and (a.treinador_id = auth.uid() or (a.treinador_sugerido_id = auth.uid() and a.pede_presencial))
   order by 9 desc, a.nome;
$$;

create or replace function public.fn_promover_gestor(p_email text, p_papel text, p_nome text default null)
 returns text language plpgsql security definer set search_path to 'public'
as $$
declare uid uuid; em text := lower(trim(p_email));
begin
  if coalesce(public.fn_meu_papel(),'') <> 'admin' then raise exception 'Somente administrador.'; end if;
  if p_papel not in ('admin','tecnico','atendimento','personal') then raise exception 'Papel inválido.'; end if;
  select id into uid from auth.users where lower(email) = em;
  if uid is null then
    insert into public.gestores_convites (email, papel, nome, convidado_por) values (em, p_papel, p_nome, auth.uid())
    on conflict (email) do update set papel = excluded.papel, nome = coalesce(excluded.nome, public.gestores_convites.nome), convidado_por = excluded.convidado_por, criado_em = now();
    return 'Convite guardado. Quando ' || em || ' criar a conta em degrau.fit/app, entra na equipe sozinho(a).';
  end if;
  insert into public.gestores (user_id, papel, nome) values (uid, p_papel, p_nome)
  on conflict (user_id) do update set papel = excluded.papel, nome = coalesce(excluded.nome, public.gestores.nome);
  delete from public.gestores_convites where email = em;
  return 'ok';
end $$;

-- o personal lê os próprios alunos e o que eles registram
drop policy if exists alunos_treinador_le on public.alunos;
create policy alunos_treinador_le on public.alunos for select to authenticated
  using (public.fn_eh_treinador() and (treinador_id = auth.uid() or treinador_sugerido_id = auth.uid()));
drop policy if exists sessoes_treinador_le on public.sessoes;
create policy sessoes_treinador_le on public.sessoes for select to authenticated using (public.fn_eh_meu_aluno(user_id));
drop policy if exists checkins_treinador_le on public.checkins;
create policy checkins_treinador_le on public.checkins for select to authenticated using (public.fn_eh_meu_aluno(user_id));
drop policy if exists alertas_treinador_le on public.alertas;
create policy alertas_treinador_le on public.alertas for select to authenticated using (public.fn_eh_meu_aluno(user_id));
drop policy if exists alertas_treinador_atualiza on public.alertas;
create policy alertas_treinador_atualiza on public.alertas for update to authenticated
  using (public.fn_eh_meu_aluno(user_id)) with check (public.fn_eh_meu_aluno(user_id));
drop policy if exists exercicios_treinador_le on public.exercicios;

revoke all on function public.fn_meu_convite(), public.fn_vincular_por_convite(text), public.fn_confirmar_aluno(uuid, boolean),
  public.fn_desvincular_aluno(uuid), public.fn_meus_alunos(), public.fn_eh_treinador(), public.fn_eh_meu_aluno(uuid) from anon, public;
grant execute on function public.fn_meu_convite(), public.fn_vincular_por_convite(text), public.fn_confirmar_aluno(uuid, boolean),
  public.fn_desvincular_aluno(uuid), public.fn_meus_alunos(), public.fn_eh_treinador(), public.fn_eh_meu_aluno(uuid) to authenticated;
