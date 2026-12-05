-- Simula o mínimo do Supabase para aplicar 027–029
do $$ begin if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon; create role authenticated; create role service_role; end if; end $$;
create schema extensions; create extension citext schema extensions; create extension pgcrypto schema extensions;
create schema auth;
create table auth.users (id uuid primary key default gen_random_uuid(), email text, email_confirmed_at timestamptz default now());
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('t.uid', true), '')::uuid $$;
create schema cron;
create table cron.job (jobid serial primary key, jobname text, schedule text, command text);
create function cron.schedule(n text, s text, c text) returns int language sql as $$ insert into cron.job (jobname, schedule, command) values (n,s,c) returning jobid $$;
create function cron.unschedule(id int) returns boolean language sql as $$ delete from cron.job where jobid = id returning true $$;
set search_path = public, extensions;
create table public.gestores (user_id uuid primary key references auth.users(id), papel text not null default 'admin');
create function public.fn_eh_gestor() returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.gestores where user_id = auth.uid()) $$;
create function public.fn_meu_papel() returns text language sql stable security definer set search_path = public as $$ select papel from public.gestores where user_id = auth.uid() $$;
create table public.alunos (user_id uuid primary key, email extensions.citext, quer_desafio boolean, cortesia_ate date, cortesia_de date);
create table public.asaas_eventos (id text primary key);
create table public.asaas_clientes (asaas_id text primary key, nome text, email extensions.citext, telefone text, user_id uuid, atualizado_em timestamptz default now());
create table public.asaas_assinaturas (asaas_id text primary key, cliente_id text, valor numeric(10,2), ciclo text, status text, descricao text, forma_pagamento text, proximo_vencimento date, criado_em timestamptz, cancelado_em timestamptz, atualizado_em timestamptz not null default now());
create table public.asaas_pagamentos (asaas_id text primary key, assinatura_id text, cliente_id text, valor numeric(10,2), valor_liquido numeric(10,2), status text, forma text, vencimento date, pago_em date, descricao text, atualizado_em timestamptz default now());
create table public.teste_gratis (user_id uuid primary key, cpf_hash text, assinatura_id text, plano text, inicio date, fim date);
insert into public.asaas_assinaturas (asaas_id, valor, ciclo, status, descricao) values
 ('sub_old_f', 39.90, 'MONTHLY', 'ACTIVE', 'DEGRAU Essencial · Fundador'),
 ('sub_old_a', 449, 'YEARLY', 'ACTIVE', 'DEGRAU Essencial · Anual');
