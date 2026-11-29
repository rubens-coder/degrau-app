create extension if not exists pg_cron;
select cron.schedule('saude-liberar-reservas', '*/5 * * * *', $$select public.fn_liberar_reservas_vencidas()$$);
insert into public.medicos (nome, crm, uf, apresentacao)
values ('Dra. Marilena Celino Cavalcante', '8733', 'SC', 'Médica · consulta on-line')
on conflict (crm, uf) do nothing;
