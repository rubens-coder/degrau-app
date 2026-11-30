-- 021 · DEGRAU Pro, etapa 4: avaliação física do aluno com histórico de evolução
-- Chave natural: (user_id, data). Gravar com upsert.
-- O personal grava e vê só os próprios alunos; o aluno vê as próprias; a equipe central vê tudo.
create table if not exists public.avaliacoes (
  id             bigint generated always as identity primary key,
  user_id        uuid not null,
  personal_id    uuid default auth.uid(),
  data           date not null default ((now() at time zone 'America/Sao_Paulo')::date),
  peso           numeric(5,1) check (peso between 25 and 350),
  cintura_cm     numeric(5,1) check (cintura_cm between 40 and 250),
  quadril_cm     numeric(5,1) check (quadril_cm between 40 and 250),
  braco_cm       numeric(4,1) check (braco_cm between 10 and 80),
  coxa_cm        numeric(4,1) check (coxa_cm between 20 and 120),
  gordura_pct    numeric(4,1) check (gordura_pct between 2 and 70),
  massa_magra_kg numeric(5,1) check (massa_magra_kg between 10 and 200),
  fc_repouso     int check (fc_repouso between 30 and 140),
  flexoes_1min   int check (flexoes_1min between 0 and 200),
  prancha_s      int check (prancha_s between 0 and 1200),
  sentar_levantar_30s int check (sentar_levantar_30s between 0 and 80),
  fonte          text not null default 'manual' check (fonte in ('manual','bioimpedancia','laudo')),
  obs            text,
  criado_em      timestamptz not null default now(),
  atualizado_em  timestamptz not null default now(),
  unique (user_id, data)
);
comment on table public.avaliacoes is 'Avaliação física (DEGRAU Pro). Chave natural (user_id, data); gravar com upsert. Dado de saúde: RLS por personal/aluno.';
alter table public.avaliacoes enable row level security;
revoke all on public.avaliacoes from anon;
grant select, insert, update, delete on public.avaliacoes to authenticated;

drop policy if exists avaliacoes_le on public.avaliacoes;
create policy avaliacoes_le on public.avaliacoes for select to authenticated
  using (user_id = auth.uid() or public.fn_eh_meu_aluno(user_id) or public.fn_eh_gestor());
drop policy if exists avaliacoes_grava on public.avaliacoes;
create policy avaliacoes_grava on public.avaliacoes for insert to authenticated
  with check (public.fn_eh_meu_aluno(user_id) and personal_id = auth.uid());
drop policy if exists avaliacoes_muda on public.avaliacoes;
create policy avaliacoes_muda on public.avaliacoes for update to authenticated
  using (public.fn_eh_meu_aluno(user_id)) with check (public.fn_eh_meu_aluno(user_id) and personal_id = auth.uid());
drop policy if exists avaliacoes_apaga on public.avaliacoes;
create policy avaliacoes_apaga on public.avaliacoes for delete to authenticated using (public.fn_eh_meu_aluno(user_id));
