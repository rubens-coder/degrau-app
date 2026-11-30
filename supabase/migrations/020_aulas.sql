-- 020 · DEGRAU Pro, etapa 3: registro de aula do personal
-- Uma aula = data, modalidade, duração, blocos (exercícios, rounds, intervalos, texto) e os alunos presentes com o esforço de cada um.
-- O personal grava e vê só as próprias aulas; o aluno vê as aulas em que esteve; a equipe central vê tudo.
create table if not exists public.aulas (
  id           bigint generated always as identity primary key,
  personal_id  uuid not null default auth.uid(),
  data         date not null default ((now() at time zone 'America/Sao_Paulo')::date),
  hora         time,
  modalidade   text not null check (modalidade in ('musculacao','funcional','hiit','muay_thai','boxe','mobilidade','corrida','outro')),
  duracao_min  int check (duracao_min between 5 and 240),
  tipo         text not null default 'individual' check (tipo in ('individual','turma')),
  blocos       jsonb not null default '[]'::jsonb,
  observacoes  text,
  criado_em    timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create table if not exists public.aula_alunos (
  aula_id  bigint not null references public.aulas(id) on delete cascade,
  user_id  uuid not null,
  esforco  int check (esforco between 0 and 10),
  obs      text,
  primary key (aula_id, user_id)
);
create index if not exists aulas_personal_data on public.aulas(personal_id, data desc);
create index if not exists aula_alunos_user on public.aula_alunos(user_id);
comment on table public.aulas is 'Aulas registradas pelo personal (DEGRAU Pro). blocos: [{tipo:exercicio|rounds|intervalo|texto,...}].';

alter table public.aulas enable row level security;
alter table public.aula_alunos enable row level security;
revoke all on public.aulas, public.aula_alunos from anon;
grant select, insert, update, delete on public.aulas, public.aula_alunos to authenticated;

create or replace function public.fn_minha_aula(p_aula bigint)
 returns boolean language sql stable security definer set search_path to 'public'
as $$ select exists (select 1 from public.aulas where id = p_aula and personal_id = auth.uid()); $$;
create or replace function public.fn_estive_na_aula(p_aula bigint)
 returns boolean language sql stable security definer set search_path to 'public'
as $$ select exists (select 1 from public.aula_alunos where aula_id = p_aula and user_id = auth.uid()); $$;
revoke all on function public.fn_minha_aula(bigint), public.fn_estive_na_aula(bigint) from anon, public;
grant execute on function public.fn_minha_aula(bigint), public.fn_estive_na_aula(bigint) to authenticated;

drop policy if exists aulas_le on public.aulas;
create policy aulas_le on public.aulas for select to authenticated
  using (personal_id = auth.uid() or public.fn_eh_gestor() or public.fn_estive_na_aula(id));
drop policy if exists aulas_personal_grava on public.aulas;
create policy aulas_personal_grava on public.aulas for insert to authenticated
  with check (public.fn_eh_treinador() and personal_id = auth.uid());
drop policy if exists aulas_personal_muda on public.aulas;
create policy aulas_personal_muda on public.aulas for update to authenticated
  using (personal_id = auth.uid()) with check (personal_id = auth.uid());
drop policy if exists aulas_personal_apaga on public.aulas;
create policy aulas_personal_apaga on public.aulas for delete to authenticated using (personal_id = auth.uid());

drop policy if exists aula_alunos_le on public.aula_alunos;
create policy aula_alunos_le on public.aula_alunos for select to authenticated
  using (user_id = auth.uid() or public.fn_minha_aula(aula_id) or public.fn_eh_gestor());
drop policy if exists aula_alunos_grava on public.aula_alunos;
create policy aula_alunos_grava on public.aula_alunos for insert to authenticated
  with check (public.fn_minha_aula(aula_id) and public.fn_eh_meu_aluno(user_id));
drop policy if exists aula_alunos_muda on public.aula_alunos;
create policy aula_alunos_muda on public.aula_alunos for update to authenticated
  using (public.fn_minha_aula(aula_id)) with check (public.fn_minha_aula(aula_id) and public.fn_eh_meu_aluno(user_id));
drop policy if exists aula_alunos_apaga on public.aula_alunos;
create policy aula_alunos_apaga on public.aula_alunos for delete to authenticated using (public.fn_minha_aula(aula_id));
