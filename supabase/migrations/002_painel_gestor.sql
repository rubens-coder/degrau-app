-- DEGRAU · 002 · Painel do gestor (acesso só para quem está em public.gestores)

create table if not exists public.gestores (
  user_id   uuid primary key references auth.users(id) on delete cascade,
  papel     text not null default 'admin' check (papel in ('admin','tecnico','atendimento')),
  criado_em timestamptz not null default now()
);
alter table public.gestores enable row level security;
revoke all on public.gestores from anon, authenticated;

create or replace function public.fn_eh_gestor() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.gestores where user_id = auth.uid());
$$;
revoke all on function public.fn_eh_gestor from public, anon;
grant execute on function public.fn_eh_gestor to authenticated;

-- Acompanhamento comercial de cada inscrito (para "quem chamar")
alter table public.lista_espera
  add column if not exists status text not null default 'novo'
    check (status in ('novo','contatado','no_desafio','assinante','sem_interesse')),
  add column if not exists notas text,
  add column if not exists atualizado_em timestamptz;

drop policy if exists lista_espera_gestor_le on public.lista_espera;
create policy lista_espera_gestor_le on public.lista_espera
  for select to authenticated using (public.fn_eh_gestor());
drop policy if exists lista_espera_gestor_atualiza on public.lista_espera;
create policy lista_espera_gestor_atualiza on public.lista_espera
  for update to authenticated using (public.fn_eh_gestor()) with check (public.fn_eh_gestor());
grant select, update (status, notas, atualizado_em) on public.lista_espera to authenticated;

-- Resumo do painel (só gestor)
CREATE OR REPLACE FUNCTION public.fn_painel_resumo()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r jsonb; hoje date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  if not public.fn_eh_gestor() then raise exception 'acesso negado'; end if;
  select jsonb_build_object(
    'total',        count(*),
    'hoje',         count(*) filter (where (criado_em at time zone 'America/Sao_Paulo')::date = hoje),
    'ultimos_7',    count(*) filter (where criado_em >= now() - interval '7 days'),
    'desafio',      count(*) filter (where quer_desafio),
    'com_whatsapp', count(*) filter (where whatsapp is not null),
    'por_status',   coalesce((select jsonb_object_agg(status, n) from (select status, count(*) n from lista_espera group by 1) s), '{}'::jsonb),
    'por_local',    coalesce((select jsonb_object_agg(coalesce(local_treino,'nao_informado'), n) from (select local_treino, count(*) n from lista_espera group by 1) s), '{}'::jsonb),
    'por_objetivo', coalesce((select jsonb_object_agg(coalesce(objetivo,'nao_informado'), n) from (select objetivo, count(*) n from lista_espera group by 1) s), '{}'::jsonb),
    'por_origem',   coalesce((select jsonb_agg(jsonb_build_object('origem', o, 'n', n) order by n desc)
                               from (select coalesce(nullif(utm_source,''), case when origem ilike '%instagram%' then 'instagram' when origem is null or origem = '' then 'direto' else 'outros sites' end) o, count(*) n
                                     from lista_espera group by 1) s), '[]'::jsonb),
    'por_dia',      coalesce((select jsonb_agg(jsonb_build_object('dia', d, 'n', coalesce(n,0)) order by d)
                               from (select gs::date d from generate_series(hoje - 29, hoje, interval '1 day') gs) dd
                               left join (select (criado_em at time zone 'America/Sao_Paulo')::date dia, count(*) n from lista_espera group by 1) x on x.dia = dd.d), '[]'::jsonb)
  ) into r from public.lista_espera;
  return r;
end $function$;
revoke all on function public.fn_painel_resumo from public, anon;
grant execute on function public.fn_painel_resumo to authenticated;
