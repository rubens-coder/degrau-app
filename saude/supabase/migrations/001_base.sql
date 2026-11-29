-- DEGRAU Saúde · base: perfis, médicos, pacientes, agenda, consultas, pagamentos, consentimento, anamnese,
-- prontuário (só acréscimo), documentos e auditoria de acesso. Projeto Supabase degrau-saude (osysojtcgtlqqsctrbqh).
create extension if not exists pgcrypto;

create table public.perfis (
  user_id uuid primary key references auth.users(id) on delete cascade,
  papel text not null default 'paciente' check (papel in ('paciente','medico','gestor')),
  nome text,
  created_at timestamptz not null default now()
);

create table public.medicos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id),
  nome text not null,
  crm text not null,
  uf char(2) not null,
  apresentacao text,
  preco_consulta numeric(10,2) not null default 119,
  preco_aluno_degrau numeric(10,2) not null default 89,
  duracao_min int not null default 20,
  dias_retorno int not null default 30,
  ativo boolean not null default true,
  unique (crm, uf)
);

create table public.pacientes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references auth.users(id) on delete restrict,
  nome text not null,
  cpf text not null unique check (cpf ~ '^[0-9]{11}$'),
  data_nascimento date not null,
  sexo text,
  telefone text,
  email text not null,
  aluno_degrau boolean not null default false,
  asaas_customer_id text unique,
  created_at timestamptz not null default now()
);

create table public.agenda_slots (
  id uuid primary key default gen_random_uuid(),
  medico_id uuid not null references public.medicos(id),
  inicio timestamptz not null,
  fim timestamptz not null,
  status text not null default 'livre' check (status in ('livre','reservado','ocupado','bloqueado')),
  reservado_ate timestamptz,
  unique (medico_id, inicio)
);
create index on public.agenda_slots (medico_id, inicio) where status = 'livre';

create table public.consultas (
  id uuid primary key default gen_random_uuid(),
  medico_id uuid not null references public.medicos(id),
  paciente_id uuid not null references public.pacientes(id),
  slot_id uuid not null unique references public.agenda_slots(id),
  tipo text not null default 'primeira' check (tipo in ('primeira','retorno')),
  consulta_origem_id uuid references public.consultas(id),
  status text not null default 'aguardando_pagamento' check (status in
    ('aguardando_pagamento','confirmada','em_andamento','realizada','cancelada_paciente','cancelada_medico','falta','expirada')),
  valor numeric(10,2) not null,
  motivo text,
  sala_url text,
  remarcacao_usada boolean not null default false,
  created_at timestamptz not null default now(),
  confirmada_em timestamptz,
  cancelada_em timestamptz,
  realizada_em timestamptz
);
create index on public.consultas (paciente_id, created_at desc);
create index on public.consultas (medico_id, status);

create table public.pagamentos (
  asaas_payment_id text primary key,
  consulta_id uuid not null references public.consultas(id),
  valor numeric(10,2) not null,
  status text not null,
  billing_type text,
  invoice_url text,
  pago_em timestamptz,
  estornado_em timestamptz,
  raw jsonb,
  updated_at timestamptz not null default now()
);

create table public.consentimentos (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references public.pacientes(id),
  consulta_id uuid references public.consultas(id),
  versao_termo text not null,
  aceito_em timestamptz not null default now(),
  user_agent text,
  unique (paciente_id, consulta_id, versao_termo)
);

create table public.anamneses (
  consulta_id uuid primary key references public.consultas(id),
  respostas jsonb not null,
  created_at timestamptz not null default now()
);

create table public.prontuario_registros (
  id uuid primary key default gen_random_uuid(),
  consulta_id uuid not null references public.consultas(id),
  paciente_id uuid not null references public.pacientes(id),
  medico_id uuid not null references public.medicos(id),
  tipo text not null check (tipo in ('evolucao','hipotese','conduta','correcao')),
  texto text not null,
  corrige_id uuid references public.prontuario_registros(id),
  created_at timestamptz not null default now()
);
create index on public.prontuario_registros (paciente_id, created_at);

create table public.documentos (
  id uuid primary key default gen_random_uuid(),
  consulta_id uuid not null references public.consultas(id),
  tipo text not null check (tipo in ('receita','atestado','exame','encaminhamento','orientacao')),
  provedor text,
  url_externa text,
  assinado boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.auditoria_acessos (
  id bigint generated always as identity primary key,
  user_id uuid,
  recurso text not null,
  registro_id uuid,
  acao text not null,
  em timestamptz not null default now()
);

-- Prontuário: só acréscimo (correção = novo registro do tipo 'correcao')
create or replace function public.fn_bloqueia_alteracao() returns trigger language plpgsql as $$
begin raise exception 'Registro de prontuário não pode ser alterado nem apagado. Use um registro de correção.'; end $$;
create trigger trg_prontuario_imutavel before update or delete on public.prontuario_registros
  for each row execute function public.fn_bloqueia_alteracao();

-- Papéis
create or replace function public.fn_papel() returns text language sql stable security definer set search_path = public as $$
  select coalesce((select papel from perfis where user_id = auth.uid()), 'paciente') $$;
create or replace function public.fn_meu_medico_id() returns uuid language sql stable security definer set search_path = public as $$
  select id from medicos where user_id = auth.uid() $$;
create or replace function public.fn_meu_paciente_id() returns uuid language sql stable security definer set search_path = public as $$
  select id from pacientes where user_id = auth.uid() $$;

create or replace function public.fn_novo_usuario() returns trigger language plpgsql security definer set search_path = public as $$
begin insert into perfis (user_id, nome) values (new.id, new.raw_user_meta_data->>'nome') on conflict do nothing; return new; end $$;
create trigger trg_novo_usuario after insert on auth.users for each row execute function public.fn_novo_usuario();

-- RLS
alter table public.perfis enable row level security;
alter table public.medicos enable row level security;
alter table public.pacientes enable row level security;
alter table public.agenda_slots enable row level security;
alter table public.consultas enable row level security;
alter table public.pagamentos enable row level security;
alter table public.consentimentos enable row level security;
alter table public.anamneses enable row level security;
alter table public.prontuario_registros enable row level security;
alter table public.documentos enable row level security;
alter table public.auditoria_acessos enable row level security;

create policy perfis_proprio on public.perfis for select to authenticated using (user_id = auth.uid());
create policy medicos_publico on public.medicos for select to anon, authenticated using (ativo);
create policy pacientes_proprio on public.pacientes for select to authenticated
  using (user_id = auth.uid() or id in (select paciente_id from consultas where medico_id = fn_meu_medico_id()));
create policy pacientes_insere on public.pacientes for insert to authenticated with check (user_id = auth.uid());
create policy pacientes_atualiza on public.pacientes for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy consultas_ver on public.consultas for select to authenticated
  using (paciente_id = fn_meu_paciente_id() or medico_id = fn_meu_medico_id() or fn_papel() = 'gestor');
create policy pagamentos_ver on public.pagamentos for select to authenticated
  using (fn_papel() = 'gestor' or consulta_id in (select id from consultas where paciente_id = fn_meu_paciente_id()));
create policy consent_ver on public.consentimentos for select to authenticated
  using (paciente_id = fn_meu_paciente_id() or fn_papel() = 'gestor');
create policy anamnese_ver on public.anamneses for select to authenticated
  using (consulta_id in (select id from consultas where paciente_id = fn_meu_paciente_id() or medico_id = fn_meu_medico_id()));
create policy docs_ver on public.documentos for select to authenticated
  using (consulta_id in (select id from consultas where paciente_id = fn_meu_paciente_id() or medico_id = fn_meu_medico_id()));
create policy docs_medico on public.documentos for insert to authenticated
  with check (consulta_id in (select id from consultas where medico_id = fn_meu_medico_id()));
-- prontuário e auditoria: sem policy de leitura direta; a médica lê pela função fn_abrir_prontuario (que registra o acesso)
create policy pront_medico_insere on public.prontuario_registros for insert to authenticated
  with check (medico_id = fn_meu_medico_id() and consulta_id in (select id from consultas where medico_id = fn_meu_medico_id()));

-- Agenda pública (sem dados de paciente)
create or replace function public.fn_slots_livres(p_medico uuid, p_de date, p_ate date)
returns table (id uuid, inicio timestamptz, fim timestamptz) language sql stable security definer set search_path = public as $$
  select id, inicio, fim from agenda_slots
  where medico_id = p_medico and status = 'livre' and inicio > now() + interval '1 hour'
    and inicio >= p_de::timestamptz and inicio < (p_ate + 1)::timestamptz
  order by inicio $$;

-- Gera horários (médica ou gestor)
create or replace function public.fn_gerar_agenda(p_medico uuid, p_de date, p_ate date, p_hora_ini time, p_hora_fim time, p_dias int[])
returns int language plpgsql security definer set search_path = public as $$
declare d date; t time; dur int; n int := 0;
begin
  if not (fn_papel() = 'gestor' or fn_meu_medico_id() = p_medico) then raise exception 'sem permissão'; end if;
  select duracao_min into dur from medicos where id = p_medico;
  d := p_de;
  while d <= p_ate loop
    if extract(isodow from d)::int = any(p_dias) then
      t := p_hora_ini;
      while t + make_interval(mins => dur) <= p_hora_fim loop
        insert into agenda_slots (medico_id, inicio, fim)
        values (p_medico, (d + t) at time zone 'America/Sao_Paulo', (d + t + make_interval(mins => dur)) at time zone 'America/Sao_Paulo')
        on conflict (medico_id, inicio) do nothing;
        n := n + 1; t := t + make_interval(mins => dur);
      end loop;
    end if;
    d := d + 1;
  end loop;
  return n;
end $$;

-- Reserva: segura o horário por 15 min até o pagamento. Retorno em até N dias com a mesma médica sai sem custo.
create or replace function public.fn_reservar(p_slot uuid, p_motivo text, p_versao_termo text)
returns table (consulta_id uuid, valor numeric, tipo text) language plpgsql security definer set search_path = public as $$
declare v_pac uuid := fn_meu_paciente_id(); v_slot agenda_slots; v_med medicos; v_origem uuid; v_valor numeric; v_tipo text := 'primeira'; v_id uuid;
begin
  if v_pac is null then raise exception 'complete seu cadastro antes de agendar'; end if;
  select * into v_slot from agenda_slots where id = p_slot for update;
  if v_slot.id is null or v_slot.status <> 'livre' or v_slot.inicio <= now() + interval '1 hour' then
    raise exception 'horário indisponível'; end if;
  select * into v_med from medicos where id = v_slot.medico_id;
  select c.id into v_origem from consultas c
   where c.paciente_id = v_pac and c.medico_id = v_med.id and c.tipo = 'primeira' and c.status = 'realizada'
     and c.realizada_em >= now() - make_interval(days => v_med.dias_retorno)
     and not exists (select 1 from consultas r where r.consulta_origem_id = c.id and r.status in ('confirmada','realizada','em_andamento'))
   order by c.realizada_em desc limit 1;
  if v_origem is not null then v_tipo := 'retorno'; v_valor := 0;
  else v_valor := case when (select aluno_degrau from pacientes where id = v_pac) then v_med.preco_aluno_degrau else v_med.preco_consulta end;
  end if;
  update agenda_slots set status = case when v_valor = 0 then 'ocupado' else 'reservado' end,
         reservado_ate = case when v_valor = 0 then null else now() + interval '15 minutes' end
   where id = p_slot;
  insert into consultas (medico_id, paciente_id, slot_id, tipo, consulta_origem_id, status, valor, motivo, confirmada_em)
  values (v_med.id, v_pac, p_slot, v_tipo, v_origem, case when v_valor = 0 then 'confirmada' else 'aguardando_pagamento' end,
          v_valor, left(p_motivo, 500), case when v_valor = 0 then now() end)
  returning id into v_id;
  insert into consentimentos (paciente_id, consulta_id, versao_termo, user_agent)
  values (v_pac, v_id, p_versao_termo, current_setting('request.headers', true)::json->>'user-agent');
  return query select v_id, v_valor, v_tipo;
end $$;

-- Libera reservas não pagas
create or replace function public.fn_liberar_reservas_vencidas() returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  with venc as (
    update consultas c set status = 'expirada', cancelada_em = now()
      from agenda_slots s where s.id = c.slot_id and c.status = 'aguardando_pagamento' and s.reservado_ate < now()
    returning c.slot_id)
  update agenda_slots set status = 'livre', reservado_ate = null where id in (select slot_id from venc);
  get diagnostics n = row_count; return n;
end $$;

-- Pagamento confirmado (chamado pelo webhook, com service role)
create or replace function public.fn_confirmar_pagamento(p_consulta uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  update consultas set status = 'confirmada', confirmada_em = now()
   where id = p_consulta and status in ('aguardando_pagamento','expirada');
  update agenda_slots set status = 'ocupado', reservado_ate = null
   where id = (select slot_id from consultas where id = p_consulta);
end $$;

-- Cancelamento pelo paciente: até 24h = reembolso integral; menos de 24h = pode remarcar 1 vez; depois do início = sem reembolso.
create or replace function public.fn_cancelar(p_consulta uuid) returns text language plpgsql security definer set search_path = public as $$
declare c consultas; s agenda_slots; r text;
begin
  select * into c from consultas where id = p_consulta and paciente_id = fn_meu_paciente_id() for update;
  if c.id is null then raise exception 'consulta não encontrada'; end if;
  if c.status not in ('aguardando_pagamento','confirmada') then raise exception 'esta consulta não pode ser cancelada'; end if;
  select * into s from agenda_slots where id = c.slot_id;
  if c.status = 'aguardando_pagamento' or c.valor = 0 then r := 'sem_cobranca';
  elsif s.inicio - now() >= interval '24 hours' then r := 'reembolso_integral';
  elsif s.inicio > now() and not c.remarcacao_usada then r := 'pode_remarcar';
  else r := 'sem_reembolso'; end if;
  if r = 'pode_remarcar' then return r; end if;   -- a remarcação é feita por fn_remarcar
  update consultas set status = 'cancelada_paciente', cancelada_em = now() where id = c.id;
  update agenda_slots set status = 'livre', reservado_ate = null where id = c.slot_id and inicio > now();
  return r;
end $$;

create or replace function public.fn_remarcar(p_consulta uuid, p_novo_slot uuid) returns void language plpgsql security definer set search_path = public as $$
declare c consultas; s agenda_slots;
begin
  select * into c from consultas where id = p_consulta and paciente_id = fn_meu_paciente_id() for update;
  if c.id is null or c.status <> 'confirmada' then raise exception 'consulta não pode ser remarcada'; end if;
  select * into s from agenda_slots where id = c.slot_id;
  if s.inicio - now() < interval '24 hours' and c.remarcacao_usada then raise exception 'remarcação já utilizada'; end if;
  perform 1 from agenda_slots where id = p_novo_slot and status = 'livre' and medico_id = c.medico_id and inicio > now() + interval '1 hour' for update;
  if not found then raise exception 'novo horário indisponível'; end if;
  update agenda_slots set status = 'livre' where id = c.slot_id;
  update agenda_slots set status = 'ocupado' where id = p_novo_slot;
  update consultas set slot_id = p_novo_slot,
         remarcacao_usada = remarcacao_usada or (s.inicio - now() < interval '24 hours') where id = c.id;
end $$;

-- Prontuário: leitura só pela médica, com registro de acesso
create or replace function public.fn_abrir_prontuario(p_paciente uuid)
returns setof public.prontuario_registros language plpgsql security definer set search_path = public as $$
declare v_med uuid := fn_meu_medico_id();
begin
  if v_med is null or not exists (select 1 from consultas where paciente_id = p_paciente and medico_id = v_med) then
    raise exception 'sem permissão'; end if;
  insert into auditoria_acessos (user_id, recurso, registro_id, acao) values (auth.uid(), 'prontuario', p_paciente, 'leitura');
  return query select * from prontuario_registros where paciente_id = p_paciente order by created_at;
end $$;

-- Painel do gestor (sem dados clínicos)
create or replace function public.fn_painel_saude() returns json language plpgsql stable security definer set search_path = public as $$
begin
  if fn_papel() <> 'gestor' then raise exception 'sem permissão'; end if;
  return json_build_object(
    'consultas_mes', (select count(*) from consultas where status in ('confirmada','realizada') and created_at >= date_trunc('month', now())),
    'realizadas_mes', (select count(*) from consultas where status = 'realizada' and realizada_em >= date_trunc('month', now())),
    'faltas_mes', (select count(*) from consultas where status = 'falta' and created_at >= date_trunc('month', now())),
    'receita_mes', (select coalesce(sum(valor),0) from pagamentos where status in ('RECEIVED','CONFIRMED') and pago_em >= date_trunc('month', now())),
    'pacientes', (select count(*) from pacientes),
    'proximas', (select count(*) from consultas c join agenda_slots s on s.id = c.slot_id where c.status = 'confirmada' and s.inicio > now()));
end $$;

revoke all on function public.fn_confirmar_pagamento(uuid) from public, anon, authenticated;
revoke all on function public.fn_liberar_reservas_vencidas() from public, anon, authenticated;
grant execute on function public.fn_slots_livres(uuid, date, date) to anon, authenticated;
grant execute on function public.fn_reservar(uuid, text, text), public.fn_cancelar(uuid), public.fn_remarcar(uuid, uuid),
  public.fn_abrir_prontuario(uuid), public.fn_painel_saude(), public.fn_gerar_agenda(uuid, date, date, time, time, int[]) to authenticated;
