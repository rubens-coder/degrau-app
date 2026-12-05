-- 028 · Parceiros, cupons e atribuições (decisão do Rubens em 05/12/2026)
--
-- Regras combinadas:
--   · Parceiro (influenciador, atleta, piloto) tem um ou mais cupons. Médicos ficam de fora por enquanto (regras do CFM).
--   · O cupom dá 10% de desconto na 1ª cobrança do plano escolhido, ou seja, no período contratado:
--     1 mês no Essencial, Acompanhado e Premium; 6 meses no Semestral; 12 meses no Anual.
--     Não vale no Fundador nem no Anual em promoção. Na renovação o preço volta ao cheio.
--   · Na renovação do Semestral ou do Anual o aluno pode usar o código de outro parceiro: a janela do parceiro anterior
--     fecha e a do novo começa.
--   · Comissão: 20% do valor pago pelo aluno nos primeiros 12 meses (10% no Acompanhado e no Premium).
--     O percentual pode ser ajustado por parceiro e por cupom (cupom > parceiro > padrão), com teto configurável (50%).
--   · Um aluno conta uma vez para cada parceiro (CPF embaralhado + parceiro). Parceiro não ganha sobre a própria conta.
--
-- Tudo aqui é só do servidor: o navegador não lê estas tabelas. Gestor admin e parceiro usam as funções abaixo.

-- ---------- Regra padrão de comissão (uma linha só) ----------
create table if not exists public.comissao_config (
  chave           text primary key default 'padrao' check (chave = 'padrao'),
  desconto_pct    numeric(5,2) not null default 10 check (desconto_pct between 0 and 50),
  pct_padrao      numeric(5,2) not null default 20,
  pct_alto        numeric(5,2) not null default 10,    -- Acompanhado e Premium
  pct_maximo      numeric(5,2) not null default 50 check (pct_maximo between 0 and 100),
  meses_comissao  int          not null default 12 check (meses_comissao between 1 and 36),
  dias_liberacao  int          not null default 30 check (dias_liberacao between 7 and 90),
  repasse_minimo  numeric(10,2) not null default 50 check (repasse_minimo >= 0),
  atualizado_por  uuid,
  atualizado_em   timestamptz not null default now(),
  check (pct_padrao between 0 and pct_maximo),
  check (pct_alto between 0 and pct_maximo)
);
insert into public.comissao_config (chave) values ('padrao') on conflict (chave) do nothing;

-- ---------- Parceiros ----------
create table if not exists public.parceiros (
  id                 uuid primary key default gen_random_uuid(),
  email              extensions.citext not null unique,          -- chave natural; o login do painel usa este e-mail
  nome               text not null check (char_length(nome) between 2 and 120),
  tipo               text not null default 'influenciador' check (tipo in ('influenciador','atleta','piloto','outro')),
  user_id            uuid unique references auth.users(id) on delete set null,  -- ligado no 1º acesso ao painel
  comissao_pct       numeric(5,2) check (comissao_pct between 0 and 100),       -- vazio = usa o padrão
  comissao_pct_alto  numeric(5,2) check (comissao_pct_alto between 0 and 100),  -- vazio = usa o padrão alto
  ativo              boolean not null default true,
  notas              text,
  criado_em          timestamptz not null default now(),
  atualizado_em      timestamptz not null default now()
);

-- Dados para o Pix. Documento sem máscara; a tela do parceiro só mostra os 4 últimos dígitos.
create table if not exists public.parceiros_recebimento (
  parceiro_id   uuid primary key references public.parceiros(id) on delete cascade,
  tipo_pessoa   text not null check (tipo_pessoa in ('pf','mei','pj')),
  documento     text not null check (documento ~ '^(\d{11}|\d{14})$'),
  nome_titular  text not null check (char_length(nome_titular) between 2 and 120),
  chave_pix     text not null check (char_length(chave_pix) between 5 and 140),
  cpf_responsavel text check (cpf_responsavel ~ '^\d{11}$'),  -- MEI e empresa: CPF de quem responde (trava do cupom próprio)
  atualizado_em timestamptz not null default now(),
  check ((tipo_pessoa = 'pf' and char_length(documento) = 11) or (tipo_pessoa in ('mei','pj') and char_length(documento) = 14))
);

alter table public.parceiros_recebimento add column if not exists cpf_responsavel text check (cpf_responsavel ~ '^\d{11}$');

-- ---------- Cupons ----------
create table if not exists public.cupons (
  codigo             extensions.citext primary key check (codigo ~ '^[A-Za-z0-9]{3,20}$'),
  parceiro_id        uuid not null references public.parceiros(id) on delete restrict,
  comissao_pct       numeric(5,2) check (comissao_pct between 0 and 100),       -- vazio = usa o do parceiro
  comissao_pct_alto  numeric(5,2) check (comissao_pct_alto between 0 and 100),
  limite_usos        int check (limite_usos > 0),                               -- vazio = sem limite
  ativo              boolean not null default true,
  criado_em          timestamptz not null default now(),
  desativado_em      timestamptz
);
create index if not exists cupons_parceiro_idx on public.cupons (parceiro_id);

-- ---------- Atribuições: qual parceiro trouxe qual assinatura ----------
-- Chave natural: (assinatura_id, inicio). Uma assinatura pode ter mais de uma ao longo do tempo (cupom novo na renovação).
create table if not exists public.atribuicoes (
  assinatura_id          text not null,
  inicio                 date not null,
  cupom                  extensions.citext not null references public.cupons(codigo),
  parceiro_id            uuid not null references public.parceiros(id),
  user_id                uuid references auth.users(id) on delete set null,
  cpf_hash               text not null,
  plano                  text not null,
  valor_cheio            numeric(10,2) not null,
  valor_desconto         numeric(10,2) not null,
  desconto_pagamento_id  text,                 -- cobrança do Asaas que recebeu o desconto
  valor_restaurado       boolean not null default false,  -- o preço cheio já voltou para as próximas cobranças
  comissao_ate           date not null,        -- último dia da janela de comissão (inicio + 12 meses - 1 dia)
  encerrada_em           date,                 -- outro cupom assumiu na renovação a partir deste dia
  criado_em              timestamptz not null default now(),
  primary key (assinatura_id, inicio),
  unique (cpf_hash, parceiro_id)
);
create index if not exists atribuicoes_parceiro_idx on public.atribuicoes (parceiro_id);
-- Uma vez por conta para cada parceiro, além de uma vez por CPF (quem troca o CPF digitado não ganha de novo).
create unique index if not exists atribuicoes_conta_parceiro_uq on public.atribuicoes (user_id, parceiro_id) where user_id is not null;
-- Uma cobrança com desconto pertence a um cupom só (evita dois cupons na mesma renovação).
create unique index if not exists atribuicoes_pagamento_uq on public.atribuicoes (desconto_pagamento_id) where desconto_pagamento_id is not null;

-- ---------- Histórico de mudanças de percentual ----------
create table if not exists public.comissao_alteracoes (
  id        bigserial primary key,
  alvo      text not null check (alvo in ('padrao','parceiro','cupom')),
  alvo_id   text not null,
  campo     text not null,
  antes     numeric(10,2),
  depois    numeric(10,2),
  por       uuid,
  em        timestamptz not null default now()
);

-- ---------- Trava do teto e registro das mudanças ----------
-- A trava roda antes de gravar e só olha o percentual quando ele muda (desativar um parceiro acima de um teto
-- novo continua possível). O registro roda depois de gravar, em gatilhos separados: assim um upsert que vira
-- UPDATE não deixa linha fantasma de "criação" no histórico.
create or replace function public.fn_comissao_trava_tg() returns trigger
language plpgsql security definer set search_path = public as $$
declare mx numeric;
begin
  if tg_op = 'UPDATE' and new.comissao_pct is not distinct from old.comissao_pct
     and new.comissao_pct_alto is not distinct from old.comissao_pct_alto then
    return new;
  end if;
  select pct_maximo into mx from comissao_config where chave = 'padrao';
  if coalesce(new.comissao_pct, 0) > mx or coalesce(new.comissao_pct_alto, 0) > mx then
    raise exception 'A comissão máxima permitida é de % por cento.', mx using errcode = 'check_violation';
  end if;
  return new;
end $$;

create or replace function public.fn_comissao_log_tg() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_alvo text := case tg_table_name when 'parceiros' then 'parceiro' else 'cupom' end;
  v_id text := coalesce(to_jsonb(new)->>'codigo', to_jsonb(new)->>'id');
  a_pct numeric := case when tg_op = 'UPDATE' then old.comissao_pct end;
  a_alto numeric := case when tg_op = 'UPDATE' then old.comissao_pct_alto end;
begin
  if (tg_op = 'INSERT' and new.comissao_pct is not null) or (tg_op = 'UPDATE' and new.comissao_pct is distinct from old.comissao_pct) then
    insert into comissao_alteracoes (alvo, alvo_id, campo, antes, depois, por) values (v_alvo, v_id, 'comissao_pct', a_pct, new.comissao_pct, auth.uid());
  end if;
  if (tg_op = 'INSERT' and new.comissao_pct_alto is not null) or (tg_op = 'UPDATE' and new.comissao_pct_alto is distinct from old.comissao_pct_alto) then
    insert into comissao_alteracoes (alvo, alvo_id, campo, antes, depois, por) values (v_alvo, v_id, 'comissao_pct_alto', a_alto, new.comissao_pct_alto, auth.uid());
  end if;
  return null;
end $$;

drop trigger if exists trg_parceiros_comissao on public.parceiros;
create trigger trg_parceiros_comissao before insert or update on public.parceiros
  for each row execute function public.fn_comissao_trava_tg();
drop trigger if exists trg_cupons_comissao on public.cupons;
create trigger trg_cupons_comissao before insert or update on public.cupons
  for each row execute function public.fn_comissao_trava_tg();
drop trigger if exists trg_parceiros_comissao_log_i on public.parceiros;
create trigger trg_parceiros_comissao_log_i after insert on public.parceiros
  for each row execute function public.fn_comissao_log_tg();
drop trigger if exists trg_parceiros_comissao_log_u on public.parceiros;
create trigger trg_parceiros_comissao_log_u after update on public.parceiros
  for each row execute function public.fn_comissao_log_tg();
drop trigger if exists trg_cupons_comissao_log_i on public.cupons;
create trigger trg_cupons_comissao_log_i after insert on public.cupons
  for each row execute function public.fn_comissao_log_tg();
drop trigger if exists trg_cupons_comissao_log_u on public.cupons;
create trigger trg_cupons_comissao_log_u after update on public.cupons
  for each row execute function public.fn_comissao_log_tg();

create or replace function public.fn_comissao_config_log_tg() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.pct_padrao is distinct from old.pct_padrao then
    insert into comissao_alteracoes (alvo, alvo_id, campo, antes, depois, por) values ('padrao','padrao','pct_padrao', old.pct_padrao, new.pct_padrao, auth.uid());
  end if;
  if new.pct_alto is distinct from old.pct_alto then
    insert into comissao_alteracoes (alvo, alvo_id, campo, antes, depois, por) values ('padrao','padrao','pct_alto', old.pct_alto, new.pct_alto, auth.uid());
  end if;
  if new.pct_maximo is distinct from old.pct_maximo then
    insert into comissao_alteracoes (alvo, alvo_id, campo, antes, depois, por) values ('padrao','padrao','pct_maximo', old.pct_maximo, new.pct_maximo, auth.uid());
  end if;
  if new.desconto_pct is distinct from old.desconto_pct then
    insert into comissao_alteracoes (alvo, alvo_id, campo, antes, depois, por) values ('padrao','padrao','desconto_pct', old.desconto_pct, new.desconto_pct, auth.uid());
  end if;
  return new;
end $$;
drop trigger if exists trg_comissao_config_log on public.comissao_config;
create trigger trg_comissao_config_log after update on public.comissao_config
  for each row execute function public.fn_comissao_config_log_tg();

-- ---------- Ninguém lê pelo navegador ----------
alter table public.comissao_config        enable row level security;
alter table public.parceiros              enable row level security;
alter table public.parceiros_recebimento  enable row level security;
alter table public.cupons                 enable row level security;
alter table public.atribuicoes            enable row level security;
alter table public.comissao_alteracoes    enable row level security;
revoke all on public.comissao_config, public.parceiros, public.parceiros_recebimento, public.cupons,
              public.atribuicoes, public.comissao_alteracoes from anon, authenticated;

-- ---------- Validação de CPF e CNPJ ----------
create or replace function public.fn_cpf_valido(p text) returns boolean
language plpgsql immutable set search_path = '' as $$
declare s int; d int; k int; i int;
begin
  if p !~ '^\d{11}$' or p ~ '^(\d)\1{10}$' then return false; end if;
  foreach k in array array[9, 10] loop
    s := 0;
    for i in 1..k loop s := s + substr(p, i, 1)::int * (k + 2 - i); end loop;
    d := (s * 10) % 11 % 10;
    if d <> substr(p, k + 1, 1)::int then return false; end if;
  end loop;
  return true;
end $$;

create or replace function public.fn_cnpj_valido(p text) returns boolean
language plpgsql immutable set search_path = '' as $$
declare pesos int[]; s int; d int; k int; i int;
begin
  if p !~ '^\d{14}$' or p ~ '^(\d)\1{13}$' then return false; end if;
  foreach k in array array[12, 13] loop
    pesos := case k when 12 then array[5,4,3,2,9,8,7,6,5,4,3,2] else array[6,5,4,3,2,9,8,7,6,5,4,3,2] end;
    s := 0;
    for i in 1..k loop s := s + substr(p, i, 1)::int * pesos[i]; end loop;
    d := case when s % 11 < 2 then 0 else 11 - s % 11 end;
    if d <> substr(p, k + 1, 1)::int then return false; end if;
  end loop;
  return true;
end $$;

-- ---------- Funções do gestor (só papel admin) ----------
create or replace function public.fn_eh_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.fn_meu_papel(), '') = 'admin';
$$;
revoke all on function public.fn_eh_admin() from public, anon;
grant execute on function public.fn_eh_admin() to authenticated;

-- Cria ou atualiza um parceiro (upsert pelo e-mail). Percentual vazio = usa o padrão.
create or replace function public.fn_parceiro_salvar(
  p_email text, p_nome text, p_tipo text default 'influenciador',
  p_comissao_pct numeric default null, p_comissao_pct_alto numeric default null,
  p_ativo boolean default true, p_notas text default null
) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if not public.fn_eh_admin() then raise exception 'Somente administrador.'; end if;
  if coalesce(trim(p_email), '') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'E-mail inválido.'; end if;
  insert into parceiros (email, nome, tipo, comissao_pct, comissao_pct_alto, ativo, notas)
  values (lower(trim(p_email)), trim(p_nome), coalesce(p_tipo, 'influenciador'), p_comissao_pct, p_comissao_pct_alto, coalesce(p_ativo, true), p_notas)
  on conflict (email) do update set
    nome = excluded.nome, tipo = excluded.tipo, comissao_pct = excluded.comissao_pct,
    comissao_pct_alto = excluded.comissao_pct_alto, ativo = excluded.ativo, notas = excluded.notas, atualizado_em = now()
  returning id into v_id;
  return v_id;
end $$;

-- Cria ou atualiza um cupom (upsert pelo código). Para trocar um código vazado: desative o antigo e crie outro.
create or replace function public.fn_cupom_salvar(
  p_codigo text, p_parceiro_id uuid, p_comissao_pct numeric default null, p_comissao_pct_alto numeric default null,
  p_limite_usos int default null, p_ativo boolean default true
) returns text
language plpgsql security definer set search_path = public as $$
declare v text := upper(trim(p_codigo));
begin
  if not public.fn_eh_admin() then raise exception 'Somente administrador.'; end if;
  if v !~ '^[A-Z0-9]{3,20}$' then raise exception 'O código deve ter de 3 a 20 letras ou números, sem espaço.'; end if;
  if exists (select 1 from cupons where codigo = v and parceiro_id <> p_parceiro_id) then
    raise exception 'Este código já pertence a outro parceiro.';
  end if;
  insert into cupons (codigo, parceiro_id, comissao_pct, comissao_pct_alto, limite_usos, ativo)
  values (v, p_parceiro_id, p_comissao_pct, p_comissao_pct_alto, p_limite_usos, coalesce(p_ativo, true))
  on conflict (codigo) do update set
    comissao_pct = excluded.comissao_pct, comissao_pct_alto = excluded.comissao_pct_alto,
    limite_usos = excluded.limite_usos, ativo = excluded.ativo,
    desativado_em = case when excluded.ativo then null else coalesce(cupons.desativado_em, now()) end;
  return v;
end $$;

-- Regra padrão. Baixar o teto não mexe em comissões já apuradas; as próximas respeitam o teto novo.
create or replace function public.fn_comissao_config_salvar(
  p_pct_padrao numeric, p_pct_alto numeric, p_pct_maximo numeric, p_desconto_pct numeric default null
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r comissao_config;
begin
  if not public.fn_eh_admin() then raise exception 'Somente administrador.'; end if;
  update comissao_config set
    pct_padrao = p_pct_padrao, pct_alto = p_pct_alto, pct_maximo = p_pct_maximo,
    desconto_pct = coalesce(p_desconto_pct, desconto_pct),
    atualizado_por = auth.uid(), atualizado_em = now()
  where chave = 'padrao' returning * into r;
  return to_jsonb(r);
end $$;

revoke all on function public.fn_parceiro_salvar(text,text,text,numeric,numeric,boolean,text) from public, anon;
revoke all on function public.fn_cupom_salvar(text,uuid,numeric,numeric,int,boolean) from public, anon;
revoke all on function public.fn_comissao_config_salvar(numeric,numeric,numeric,numeric) from public, anon;
grant execute on function public.fn_parceiro_salvar(text,text,text,numeric,numeric,boolean,text) to authenticated;
grant execute on function public.fn_cupom_salvar(text,uuid,numeric,numeric,int,boolean) to authenticated;
grant execute on function public.fn_comissao_config_salvar(numeric,numeric,numeric,numeric) to authenticated;

-- ---------- Conferência do cupom na tela de planos do app ----------
-- Só diz se o cupom vale para o plano e qual o preço. Não revela o nome do parceiro.
create or replace function public.fn_cupom_checar(p_codigo text, p_plano text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare c record; cfg comissao_config; usos int;
begin
  if auth.uid() is null then return jsonb_build_object('valido', false, 'motivo', 'Faça login.'); end if;
  select cu.codigo, cu.ativo, cu.limite_usos, pa.ativo as parceiro_ativo, pa.user_id, pa.email
    into c from cupons cu join parceiros pa on pa.id = cu.parceiro_id where cu.codigo = upper(trim(p_codigo));
  if c.codigo is null or not c.ativo or not c.parceiro_ativo then
    return jsonb_build_object('valido', false, 'motivo', 'Cupom não encontrado ou encerrado.');
  end if;
  if p_plano not in ('essencial','semestral','anual','acompanhado','premium') then
    return jsonb_build_object('valido', false, 'motivo', 'O cupom não vale para este plano.');
  end if;
  if c.user_id = auth.uid() or lower(c.email) = lower((select email from auth.users where id = auth.uid())) then
    return jsonb_build_object('valido', false, 'motivo', 'O cupom não vale para a conta do próprio parceiro.');
  end if;
  if exists (select 1 from atribuicoes a join cupons cu2 on cu2.codigo = c.codigo
              where a.user_id = auth.uid() and a.parceiro_id = cu2.parceiro_id) then
    return jsonb_build_object('valido', false, 'motivo', 'Você já usou um cupom deste parceiro.');
  end if;
  if c.limite_usos is not null then
    select count(*) into usos from atribuicoes where cupom = c.codigo;
    if usos >= c.limite_usos then return jsonb_build_object('valido', false, 'motivo', 'Este cupom já atingiu o limite de usos.'); end if;
  end if;
  select * into cfg from comissao_config where chave = 'padrao';
  return jsonb_build_object('valido', true, 'codigo', c.codigo, 'desconto_pct', cfg.desconto_pct);
end $$;
revoke all on function public.fn_cupom_checar(text,text) from public, anon;
grant execute on function public.fn_cupom_checar(text,text) to authenticated;
