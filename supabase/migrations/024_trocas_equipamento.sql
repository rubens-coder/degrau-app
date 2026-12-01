-- 024 · Equipamento de casa e trocas por equipamento (01/12/2026)
-- O aluno diz o que tem em casa (elástico, halter ou kettlebell). No treino de casa, o app troca o exercício
-- pela versão com o equipamento, mantendo séries, repetições e descanso (regra 1 da tabela de trocas).
-- Só vale a troca aprovada pelo responsável técnico. Tudo abaixo entra como rascunho, sem aprovação.

alter table public.alunos add column if not exists equipamentos_casa text[] not null default '{}';
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'alunos_equipamentos_casa_ck') then
    alter table public.alunos add constraint alunos_equipamentos_casa_ck
      check (equipamentos_casa <@ array['elastico','halter']::text[]);
  end if;
end $$;

create table if not exists public.trocas_equipamento (
  ex_origem    text not null references public.exercicios(codigo),
  equipamento  text not null check (equipamento in ('halter','elastico')),
  ex_troca     text not null references public.exercicios(codigo),
  degrau_max   int  not null default 2 check (degrau_max between 1 and 5),
  aprovado_em  timestamptz,
  aprovado_por uuid,
  criado_em    timestamptz not null default now(),
  primary key (ex_origem, equipamento)
);
comment on table public.trocas_equipamento is
  'Troca de exercício por equipamento de casa. Chave natural: exercício de origem + equipamento. Só vale com aprovado_em preenchido pelo responsável técnico.';

alter table public.trocas_equipamento enable row level security;
drop policy if exists trocas_le on public.trocas_equipamento;
create policy trocas_le on public.trocas_equipamento for select to authenticated
  using (aprovado_em is not null or public.fn_eh_gestor());
grant select on public.trocas_equipamento to authenticated;

create or replace function public.fn_troca_aprovar(p_origem text, p_equipamento text, p_aprovar boolean default true)
 returns void language plpgsql security definer set search_path to 'public'
as $$
begin
  if coalesce(public.fn_meu_papel(),'') <> 'tecnico' then
    raise exception 'Somente o responsável técnico pode aprovar uma troca de exercício.';
  end if;
  update public.trocas_equipamento
     set aprovado_em = case when p_aprovar then now() else null end,
         aprovado_por = case when p_aprovar then auth.uid() else null end
   where ex_origem = p_origem and equipamento = p_equipamento;
end $$;
revoke all on function public.fn_troca_aprovar(text, text, boolean) from public, anon;
grant execute on function public.fn_troca_aprovar(text, text, boolean) to authenticated;

-- Rascunho para o Degrau 1 e 2, tirado de docs/TABELA-DE-TROCAS.md (coluna Halteres/KB e coluna Elástico).
-- Sem troca proposta: dobradiça de quadril, abdução de quadril e prancha com joelhos (não há versão de degrau 1-2 na biblioteca).
insert into public.trocas_equipamento (ex_origem, equipamento, ex_troca) values
  ('agachamento_cadeira',   'halter',   'agachamento_goblet'),
  ('agachamento_cadeira',   'elastico', 'agachamento_elastico'),
  ('passada_tras',          'halter',   'passada_tras_halteres'),
  ('passada_tras',          'elastico', 'passada_tras_elastico'),
  ('ponte_gluteo',          'halter',   'ponte_gluteo_peso'),
  ('ponte_gluteo',          'elastico', 'ponte_gluteo_elastico'),
  ('flexao_inclinada',      'halter',   'supino_halteres_chao'),
  ('flexao_inclinada',      'elastico', 'supino_elastico'),
  ('superman_y',            'halter',   'remada_unilateral_halter'),
  ('superman_y',            'elastico', 'remada_sentada_elastico'),
  ('dead_bug',              'halter',   'dead_bug_halter'),
  ('dead_bug',              'elastico', 'dead_bug_elastico'),
  ('perdigueiro',           'halter',   'caminhada_mala'),
  ('perdigueiro',           'elastico', 'pallof_elastico'),
  ('panturrilha',           'halter',   'panturrilha_halteres'),
  ('panturrilha',           'elastico', 'panturrilha_elastico'),
  ('marcha',                'halter',   'marcha_halteres'),
  ('polichinelo_sem_salto', 'elastico', 'polichinelo_elastico')
on conflict (ex_origem, equipamento) do nothing;
