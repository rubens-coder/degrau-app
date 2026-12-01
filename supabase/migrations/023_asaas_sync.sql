-- 023 · Rede de segurança do webhook do Asaas (01/12/2026)
-- O webhook da conta G3 não disparou nos testes de 01/12. A função asaas-sync lê o Asaas a cada 5 minutos
-- e grava assinaturas e cobranças com upsert pelo id do Asaas; convive com o asaas-webhook sem duplicar.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Token aleatório gerado dentro do banco e guardado no vault: ninguém precisa vê-lo.
do $$
begin
  if not exists (select 1 from vault.secrets where name = 'asaas_sync_token') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'asaas_sync_token',
      'Token que o pg_cron manda à função asaas-sync (cabeçalho x-sync-token)');
  end if;
end $$;

-- A função asaas-sync confere o token por aqui (só a service role chama).
create or replace function public.asaas_sync_token_ok(p_token text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select coalesce(p_token <> '' and p_token = (
    select decrypted_secret from vault.decrypted_secrets where name = 'asaas_sync_token'
  ), false);
$$;
revoke all on function public.asaas_sync_token_ok(text) from public, anon, authenticated;
grant execute on function public.asaas_sync_token_ok(text) to service_role;

-- A cada 5 minutos
select cron.unschedule(jobid) from cron.job where jobname = 'degrau-asaas-sync';
select cron.schedule(
  'degrau-asaas-sync',
  '*/5 * * * *',
  $$select net.http_post(
      url := 'https://qfqfohsjrjvowryovldz.supabase.co/functions/v1/asaas-sync',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-sync-token', (select decrypted_secret from vault.decrypted_secrets where name = 'asaas_sync_token')
      ),
      body := '{}'::jsonb,
      timeout_milliseconds := 60000
    )$$
);
