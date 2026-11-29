-- DEGRAU · 006 · App do aluno: perfil, exercícios, planilhas (aprovadas pelo Eduardo), treinos, check-ins e alertas

-- Perfil do aluno (1 por usuário)
create table if not exists public.alunos (
  user_id          uuid primary key references auth.users(id) on delete cascade,
  nome             text not null,
  email            extensions.citext,
  whatsapp         text,
  nascimento       date,
  peso_inicial     numeric(5,1),
  altura_cm        int,
  objetivo         text check (objetivo in ('emagrecer','fortalecer','os_dois')),
  experiencia      text check (experiencia in ('nunca','menos_6m','6_24m','mais_2a')),
  local_padrao     text check (local_padrao in ('casa','academia','hotel')),
  dias_semana      int check (dias_semana between 2 and 5),
  minutos          int check (minutos in (20,30,45,60)),
  limitacoes       text,
  parq             jsonb not null default '{}'::jsonb,
  parq_ok          boolean not null default false,
  aceite_termos    text,                          -- versão aceita
  aceite_saude     boolean not null default false, -- consentimento LGPD de dado de saúde
  degrau           int not null default 1 check (degrau between 1 and 5),
  ciclo            int not null default 1 check (ciclo between 1 and 3),
  inicio_ciclo     date not null default ((now() at time zone 'America/Sao_Paulo')::date),
  situacao         text not null default 'ativo' check (situacao in ('ativo','aguardando_liberacao_medica','pausado')),
  cortesia_ate     date,                          -- acesso grátis (desafio, beta, equipe)
  criado_em        timestamptz not null default now(),
  atualizado_em    timestamptz not null default now()
);

-- Biblioteca de exercícios
create table if not exists public.exercicios (
  codigo      text primary key,
  nome        text not null,
  trabalha    text,
  passos      text[] not null default '{}',
  erro_comum  text,
  mais_facil  text,
  mais_dificil text,
  dica        text,
  video_url   text,
  ordem       int
);

-- Modelos de treino: só aparecem para o aluno depois da aprovação do responsável técnico
create table if not exists public.modelos_treino (
  id           bigint generated always as identity primary key,
  degrau       int not null,
  ciclo        int not null,
  local        text not null check (local in ('casa','academia','hotel')),
  treino       text not null check (treino in ('A','B')),
  semana       int not null check (semana between 1 and 4),
  itens        jsonb not null,               -- [{ex, series, reps, descanso, obs}]
  finalizador  jsonb,                        -- {ex, rodadas, trabalho, pausa}
  versao       int not null default 1,
  aprovado_por uuid references auth.users(id),
  aprovado_em  timestamptz,
  observacao_tecnica text,
  unique (degrau, ciclo, local, treino, semana, versao)
);

-- Treinos feitos (1 por aluno por dia)
create table if not exists public.sessoes (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users(id) on delete cascade,
  data        date not null,
  modelo_id   bigint references public.modelos_treino(id),
  local       text,
  registro    jsonb not null default '[]'::jsonb,   -- [{ex, feito:[reps...], carga}]
  esforco     int check (esforco between 0 and 10),
  concluido   boolean not null default false,
  criado_em   timestamptz not null default now(),
  unique (user_id, data)
);

-- Check-in semanal
create table if not exists public.checkins (
  user_id        uuid not null references auth.users(id) on delete cascade,
  semana_inicio  date not null,
  peso           numeric(5,1),
  cintura_cm     numeric(5,1),
  esforco_medio  int check (esforco_medio between 0 and 10),
  dor            boolean not null default false,
  dor_local      text,
  observacao     text,
  criado_em      timestamptz not null default now(),
  primary key (user_id, semana_inicio)
);

-- Alertas para o responsável técnico
create table if not exists public.alertas (
  id           bigint generated always as identity primary key,
  user_id      uuid not null references auth.users(id) on delete cascade,
  tipo         text not null check (tipo in ('parq','dor','sumiu','peso_rapido','outro')),
  detalhe      text,
  criado_em    timestamptz not null default now(),
  resolvido_em timestamptz,
  resolvido_por uuid references auth.users(id),
  nota         text
);

-- ---------- Segurança ----------
alter table public.alunos         enable row level security;
alter table public.exercicios     enable row level security;
alter table public.modelos_treino enable row level security;
alter table public.sessoes        enable row level security;
alter table public.checkins       enable row level security;
alter table public.alertas        enable row level security;

-- aluno: só os próprios dados; gestor: tudo
drop policy if exists alunos_proprio on public.alunos;
create policy alunos_proprio on public.alunos for all to authenticated
  using (user_id = auth.uid() or public.fn_eh_gestor())
  with check (user_id = auth.uid() or public.fn_eh_gestor());
drop policy if exists sessoes_proprio on public.sessoes;
create policy sessoes_proprio on public.sessoes for all to authenticated
  using (user_id = auth.uid() or public.fn_eh_gestor())
  with check (user_id = auth.uid());
drop policy if exists checkins_proprio on public.checkins;
create policy checkins_proprio on public.checkins for all to authenticated
  using (user_id = auth.uid() or public.fn_eh_gestor())
  with check (user_id = auth.uid());
drop policy if exists alertas_le on public.alertas;
create policy alertas_le on public.alertas for select to authenticated using (public.fn_eh_gestor());
drop policy if exists alertas_gestor_atualiza on public.alertas;
create policy alertas_gestor_atualiza on public.alertas for update to authenticated
  using (public.fn_eh_gestor()) with check (public.fn_eh_gestor());
drop policy if exists exercicios_le on public.exercicios;
create policy exercicios_le on public.exercicios for select to authenticated using (true);
drop policy if exists exercicios_gestor on public.exercicios;
create policy exercicios_gestor on public.exercicios for update to authenticated
  using (public.fn_eh_gestor()) with check (public.fn_eh_gestor());
drop policy if exists modelos_le on public.modelos_treino;
create policy modelos_le on public.modelos_treino for select to authenticated
  using (aprovado_em is not null or public.fn_eh_gestor());

revoke all on public.alunos, public.exercicios, public.modelos_treino, public.sessoes, public.checkins, public.alertas from anon;
grant select, insert, update on public.alunos to authenticated;
grant select, update on public.exercicios to authenticated;
grant select on public.modelos_treino to authenticated;
grant select, insert, update on public.sessoes to authenticated;
grant select, insert, update on public.checkins to authenticated;
grant select, update on public.alertas to authenticated;

-- O aluno não pode mudar o próprio degrau, ciclo, situação ou cortesia
create or replace function public.fn_alunos_protege() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.fn_eh_gestor() then
    if tg_op = 'INSERT' then
      new.degrau := 1; new.ciclo := 1; new.cortesia_ate := null;
      new.inicio_ciclo := (now() at time zone 'America/Sao_Paulo')::date;
      new.situacao := case when new.parq_ok then 'ativo' else 'aguardando_liberacao_medica' end;
    else
      new.degrau := old.degrau; new.ciclo := old.ciclo; new.cortesia_ate := old.cortesia_ate;
      new.inicio_ciclo := old.inicio_ciclo;
      new.situacao := case when old.situacao = 'aguardando_liberacao_medica' then old.situacao else new.situacao end;
      new.parq := old.parq; new.parq_ok := old.parq_ok;
    end if;
  end if;
  new.atualizado_em := now();
  return new;
end $$;
drop trigger if exists trg_alunos_protege on public.alunos;
create trigger trg_alunos_protege before insert or update on public.alunos
  for each row execute function public.fn_alunos_protege();

-- Alertas automáticos: PAR-Q com "sim" e dor no check-in
create or replace function public.fn_alerta_parq() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not new.parq_ok and (tg_op = 'INSERT' or old.parq_ok is distinct from new.parq_ok) then
    insert into public.alertas (user_id, tipo, detalhe) values (new.user_id, 'parq', 'Respondeu SIM no PAR-Q. Precisa de liberação médica antes de treinar.');
  end if;
  return new;
end $$;
drop trigger if exists trg_alerta_parq on public.alunos;
create trigger trg_alerta_parq after insert or update of parq_ok on public.alunos
  for each row execute function public.fn_alerta_parq();

create or replace function public.fn_alerta_dor() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.dor and (tg_op = 'INSERT' or not old.dor) then
    insert into public.alertas (user_id, tipo, detalhe)
    values (new.user_id, 'dor', 'Check-in da semana ' || to_char(new.semana_inicio,'DD/MM') || ': dor em ' || coalesce(nullif(new.dor_local,''),'local não informado'));
  end if;
  return new;
end $$;
drop trigger if exists trg_alerta_dor on public.checkins;
create trigger trg_alerta_dor after insert or update of dor on public.checkins
  for each row execute function public.fn_alerta_dor();

-- Acesso ao conteúdo: assinatura ativa no Asaas (pelo e-mail), cortesia ou equipe
create or replace function public.fn_aluno_acesso() returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare a public.alunos; ativa boolean; mail text;
begin
  select * into a from public.alunos where user_id = auth.uid();
  mail := coalesce(a.email::text, (select email from auth.users where id = auth.uid()));
  select exists (
    select 1 from public.asaas_assinaturas s join public.asaas_clientes c on c.asaas_id = s.cliente_id
    where s.status = 'ACTIVE' and lower(c.email) = lower(mail)) into ativa;
  return jsonb_build_object(
    'tem_perfil', a.user_id is not null,
    'assinatura', coalesce(ativa,false),
    'cortesia', coalesce(a.cortesia_ate >= (now() at time zone 'America/Sao_Paulo')::date, false),
    'equipe', public.fn_eh_gestor(),
    'liberado', coalesce(ativa,false) or coalesce(a.cortesia_ate >= (now() at time zone 'America/Sao_Paulo')::date, false) or public.fn_eh_gestor()
  );
end $$;
revoke all on function public.fn_aluno_acesso from public, anon;
grant execute on function public.fn_aluno_acesso to authenticated;

-- Aprovação técnica de um modelo (só gestor)
create or replace function public.fn_aprovar_modelo(p_id bigint, p_obs text default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.fn_eh_gestor() then raise exception 'acesso negado'; end if;
  update public.modelos_treino set aprovado_por = auth.uid(), aprovado_em = now(), observacao_tecnica = p_obs where id = p_id;
end $$;
revoke all on function public.fn_aprovar_modelo from public, anon;
grant execute on function public.fn_aprovar_modelo to authenticated;
