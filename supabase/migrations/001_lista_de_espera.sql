-- DEGRAU · 001 · Lista de espera (fundadores e Desafio Sobe 21)
-- Projeto Supabase próprio da DEGRAU. Nada aqui se mistura com Ícaro/ZZYON.

create extension if not exists citext with schema extensions;

create table if not exists public.lista_espera (
  id              uuid primary key default gen_random_uuid(),
  criado_em       timestamptz not null default now(),
  nome            text not null check (length(trim(nome)) between 2 and 120),
  email           extensions.citext not null,
  whatsapp        text check (whatsapp ~ '^[0-9]{10,13}$'),
  local_treino    text check (local_treino in ('casa_sem_equipamento','casa_com_equipamento','academia')),
  objetivo        text check (objetivo in ('emagrecer','fortalecer','os_dois')),
  quer_desafio    boolean not null default true,
  -- de onde veio (etiquetas UTM do Instagram, anúncio, indicação)
  origem          text,
  utm_source      text,
  utm_medium      text,
  utm_campaign    text,
  utm_content     text,
  -- LGPD: consentimento explícito, com data e versão do texto aceito
  aceite_contato  boolean not null check (aceite_contato),
  aceite_versao   text not null default 'v1-2026-11',
  -- quando virar aluno
  convertido_em   timestamptz,
  constraint lista_espera_email_unico unique (email)
);

comment on table public.lista_espera is
  'Pré-cadastro do lançamento da DEGRAU. Chave natural: e-mail. Gravar sempre com upsert.';

-- Segurança: o site grava pela função abaixo; ninguém lê a lista pelo navegador.
alter table public.lista_espera enable row level security;
revoke all on public.lista_espera from anon, authenticated;

-- Inscrição pelo site (upsert pelo e-mail, sem expor a tabela)
create or replace function public.fn_lista_espera_inscrever(
  p_nome text, p_email text, p_whatsapp text default null,
  p_local_treino text default null, p_objetivo text default null,
  p_quer_desafio boolean default true, p_aceite boolean default false,
  p_origem text default null, p_utm_source text default null, p_utm_medium text default null,
  p_utm_campaign text default null, p_utm_content text default null
) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not coalesce(p_aceite, false) then
    raise exception 'É preciso aceitar o contato para entrar na lista.';
  end if;
  insert into public.lista_espera as l
    (nome, email, whatsapp, local_treino, objetivo, quer_desafio, aceite_contato,
     origem, utm_source, utm_medium, utm_campaign, utm_content)
  values
    (trim(p_nome), lower(trim(p_email)), nullif(regexp_replace(coalesce(p_whatsapp,''), '\D', '', 'g'), ''),
     p_local_treino, p_objetivo, coalesce(p_quer_desafio, true), true,
     left(p_origem,100), left(p_utm_source,100), left(p_utm_medium,100), left(p_utm_campaign,100), left(p_utm_content,100))
  on conflict (email) do update set
    nome         = excluded.nome,
    whatsapp     = coalesce(excluded.whatsapp, l.whatsapp),
    local_treino = coalesce(excluded.local_treino, l.local_treino),
    objetivo     = coalesce(excluded.objetivo, l.objetivo),
    quer_desafio = excluded.quer_desafio;
end $$;

revoke all on function public.fn_lista_espera_inscrever from public;
grant execute on function public.fn_lista_espera_inscrever to anon, authenticated;

-- Contador público (só o número, sem dados pessoais)
create or replace function public.fn_lista_espera_total() returns int
language sql stable security definer set search_path = public as $$
  select count(*)::int from public.lista_espera;
$$;
revoke all on function public.fn_lista_espera_total from public;
grant execute on function public.fn_lista_espera_total to anon, authenticated;

-- Painel do gestor (só com a chave de serviço): inscritos por dia e por origem
create or replace view public.vw_lista_espera_por_dia with (security_invoker = true) as
  select (criado_em at time zone 'America/Sao_Paulo')::date as dia,
         coalesce(utm_source, origem, 'direto') as origem,
         count(*)::int as inscritos
  from public.lista_espera
  group by 1, 2
  order by 1 desc, 3 desc;
revoke all on public.vw_lista_espera_por_dia from anon, authenticated;
