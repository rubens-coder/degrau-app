-- 027 · Intensidade em degraus, com frequencímetro (ideia do Rubens, 01/12/2026)
--
-- Regra:
--   · O aluno liga o frequencímetro na aba Conta (desligado por padrão). Batimento é dado de saúde:
--     só é guardado com esse consentimento, e ao desligar o que foi guardado é apagado.
--   · A barra tem 5 degraus. O degrau sai do batimento como % da frequência máxima estimada pela idade.
--   · A fórmula e os limites de cada degrau são regra do método: ficam na tabela faixas_intensidade e
--     só aparecem para o aluno depois de aprovados pelo responsável técnico. Abaixo entra um RASCUNHO.
--   · O treino guarda só o resumo: batimento médio, máximo e segundos em cada degrau. Nada batida a batida.

create table if not exists public.faixas_intensidade (
  chave         text primary key default 'padrao' check (chave = 'padrao'),
  formula       text  not null default '220-idade' check (formula in ('220-idade', '208-0.7*idade')),
  limites       int[] not null default '{60,70,80,90}',   -- % da FC máxima onde começam os degraus 2, 3, 4 e 5
  nomes         text[] not null default '{Leve,Moderado,Forte,Muito forte,Máximo}',
  aprovado_em   timestamptz,
  aprovado_por  uuid,
  atualizado_em timestamptz not null default now(),
  atualizado_por uuid,
  constraint faixas_limites_ck check (
    array_length(limites, 1) = 4 and array_length(nomes, 1) = 5
    and limites[1] between 40 and 95 and limites[4] between 45 and 99
    and limites[1] < limites[2] and limites[2] < limites[3] and limites[3] < limites[4]
  )
);
comment on table public.faixas_intensidade is
  'Faixas de intensidade (5 degraus) por % da frequência cardíaca máxima estimada. Uma linha só (chave padrao). Só vale para o aluno com aprovado_em preenchido pelo responsável técnico.';

alter table public.faixas_intensidade enable row level security;
drop policy if exists faixas_le on public.faixas_intensidade;
create policy faixas_le on public.faixas_intensidade for select to authenticated
  using (aprovado_em is not null or public.fn_eh_gestor());
revoke all on public.faixas_intensidade from anon;
grant select on public.faixas_intensidade to authenticated;

-- Rascunho inicial (faixas clássicas de 10 em 10). Fica aguardando o responsável técnico.
insert into public.faixas_intensidade (chave) values ('padrao') on conflict (chave) do nothing;

-- Mudar as faixas: só o técnico. Mudou, volta a aguardar aprovação.
create or replace function public.fn_faixas_salvar(p_formula text, p_limites int[])
 returns void language plpgsql security definer set search_path to 'public'
as $$
begin
  if coalesce(public.fn_meu_papel(),'') <> 'tecnico' then
    raise exception 'Somente o responsável técnico pode mudar as faixas de intensidade.';
  end if;
  update public.faixas_intensidade
     set formula = p_formula, limites = p_limites, aprovado_em = null, aprovado_por = null,
         atualizado_em = now(), atualizado_por = auth.uid()
   where chave = 'padrao';
end $$;

create or replace function public.fn_faixas_aprovar(p_aprovar boolean default true)
 returns void language plpgsql security definer set search_path to 'public'
as $$
begin
  if coalesce(public.fn_meu_papel(),'') <> 'tecnico' then
    raise exception 'Somente o responsável técnico pode aprovar as faixas de intensidade.';
  end if;
  update public.faixas_intensidade
     set aprovado_em = case when p_aprovar then now() else null end,
         aprovado_por = case when p_aprovar then auth.uid() else null end
   where chave = 'padrao';
end $$;

revoke all on function public.fn_faixas_salvar(text, int[]) from public, anon;
revoke all on function public.fn_faixas_aprovar(boolean) from public, anon;
grant execute on function public.fn_faixas_salvar(text, int[]) to authenticated;
grant execute on function public.fn_faixas_aprovar(boolean) to authenticated;

-- Consentimento do aluno e resumo de batimentos no treino
alter table public.alunos
  add column if not exists usa_frequencimetro    boolean not null default false,
  add column if not exists usa_frequencimetro_em timestamptz;

alter table public.sessoes
  add column if not exists fc_media  int,
  add column if not exists fc_max    int,
  add column if not exists fc_faixas int[];   -- segundos em cada um dos 5 degraus

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'sessoes_fc_ck') then
    alter table public.sessoes add constraint sessoes_fc_ck check (
      (fc_media is null or fc_media between 30 and 240)
      and (fc_max is null or fc_max between 30 and 240)
      and (fc_media is null or fc_max is null or fc_media <= fc_max)
      and (fc_faixas is null or (array_length(fc_faixas, 1) = 5 and 0 <= all(fc_faixas) and 86400 >= all(fc_faixas)))
    );
  end if;
end $$;

-- Sem consentimento, o batimento não é gravado.
create or replace function public.fn_sessoes_fc() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  if (new.fc_media is not null or new.fc_max is not null or new.fc_faixas is not null)
     and not coalesce((select a.usa_frequencimetro from public.alunos a where a.user_id = new.user_id), false) then
    new.fc_media := null; new.fc_max := null; new.fc_faixas := null;
  end if;
  return new;
end $$;

drop trigger if exists trg_sessoes_fc on public.sessoes;
create trigger trg_sessoes_fc before insert or update on public.sessoes
  for each row execute function public.fn_sessoes_fc();

-- Guarda quando o aluno ligou e apaga os batimentos quando ele desliga.
create or replace function public.fn_alunos_usa_frequencimetro() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  if new.usa_frequencimetro and not old.usa_frequencimetro then
    new.usa_frequencimetro_em := now();
  elsif old.usa_frequencimetro and not new.usa_frequencimetro then
    new.usa_frequencimetro_em := null;
    update public.sessoes set fc_media = null, fc_max = null, fc_faixas = null
     where user_id = new.user_id and (fc_media is not null or fc_max is not null or fc_faixas is not null);
  end if;
  return new;
end $$;

drop trigger if exists trg_alunos_usa_frequencimetro on public.alunos;
create trigger trg_alunos_usa_frequencimetro before update of usa_frequencimetro on public.alunos
  for each row execute function public.fn_alunos_usa_frequencimetro();

revoke all on function public.fn_sessoes_fc() from public, anon, authenticated;
revoke all on function public.fn_alunos_usa_frequencimetro() from public, anon, authenticated;
