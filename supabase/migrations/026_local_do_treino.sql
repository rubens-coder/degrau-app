-- 026 · Lugar do treino, só se o aluno quiser compartilhar (ideia do Rubens, 01/12/2026)
--
-- Regra:
--   · Desligado por padrão. O aluno liga na aba Conta e pode desligar quando quiser.
--   · O lugar é guardado de forma aproximada: 2 casas decimais de latitude e longitude (cerca de 1 km).
--     O tipo da coluna já arredonda, então o ponto exato nunca fica no banco.
--   · Treino de casa nunca guarda lugar, mesmo com o compartilhamento ligado.
--   · Ao desligar, os lugares já guardados são apagados.
--   · Quem vê: o próprio aluno, a equipe DEGRAU e o personal dele (as mesmas regras de acesso da tabela sessoes).
--
-- As travas ficam no banco, para valer mesmo se a tela errar.

alter table public.alunos
  add column if not exists compartilha_local    boolean not null default false,
  add column if not exists compartilha_local_em timestamptz;

alter table public.sessoes
  add column if not exists lat   numeric(4,2),
  add column if not exists lon   numeric(5,2),
  add column if not exists lugar text;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'sessoes_lugar_ck') then
    alter table public.sessoes add constraint sessoes_lugar_ck check (
      (lat is null) = (lon is null)
      and (lat is null or (lat between -90 and 90 and lon between -180 and 180))
      and (lugar is null or char_length(lugar) <= 60)
    );
  end if;
end $$;

-- Sem consentimento, ou em treino de casa, o lugar não é gravado.
create or replace function public.fn_sessoes_lugar() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  if new.local = 'casa'
     or not coalesce((select a.compartilha_local from public.alunos a where a.user_id = new.user_id), false) then
    new.lat := null; new.lon := null; new.lugar := null;
  end if;
  if new.lugar is not null then
    new.lugar := nullif(btrim(new.lugar), '');
  end if;
  return new;
end $$;

drop trigger if exists trg_sessoes_lugar on public.sessoes;
create trigger trg_sessoes_lugar before insert or update on public.sessoes
  for each row execute function public.fn_sessoes_lugar();

-- Guarda quando o aluno ligou e apaga os lugares quando ele desliga.
create or replace function public.fn_alunos_compartilha_local() returns trigger
language plpgsql security definer set search_path to 'public' as $$
begin
  if new.compartilha_local and not old.compartilha_local then
    new.compartilha_local_em := now();
  elsif old.compartilha_local and not new.compartilha_local then
    new.compartilha_local_em := null;
    update public.sessoes set lat = null, lon = null, lugar = null
     where user_id = new.user_id and (lat is not null or lugar is not null);
  end if;
  return new;
end $$;

drop trigger if exists trg_alunos_compartilha_local on public.alunos;
create trigger trg_alunos_compartilha_local before update of compartilha_local on public.alunos
  for each row execute function public.fn_alunos_compartilha_local();

revoke all on function public.fn_sessoes_lugar() from public, anon, authenticated;
revoke all on function public.fn_alunos_compartilha_local() from public, anon, authenticated;
