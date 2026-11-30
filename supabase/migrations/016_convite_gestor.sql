-- 016 · convite de equipe para quem ainda não tem conta
-- Antes: o painel só adicionava à equipe quem já tinha conta em degrau.fit/app.
-- Agora: se a pessoa ainda não tem conta, o convite fica guardado; quando ela criar a conta
-- (pelo app ou pelo painel do Supabase), entra na equipe sozinha com o papel escolhido.
create table if not exists public.gestores_convites (
  email        text primary key,
  papel        text not null check (papel in ('admin','tecnico','atendimento')),
  nome         text,
  convidado_por uuid,
  criado_em    timestamptz not null default now()
);
comment on table public.gestores_convites is 'Convites de equipe pendentes. Chave natural: email (minúsculo). Aplicado no cadastro pelo gatilho fn_aplicar_convite_gestor.';
alter table public.gestores_convites enable row level security;
revoke all on public.gestores_convites from anon, authenticated;
drop policy if exists convites_admin_le on public.gestores_convites;
create policy convites_admin_le on public.gestores_convites for select to authenticated using (public.fn_meu_papel() = 'admin');
grant select on public.gestores_convites to authenticated;

create or replace function public.fn_promover_gestor(p_email text, p_papel text, p_nome text default null)
 returns text language plpgsql security definer set search_path to 'public'
as $$
declare uid uuid; em text := lower(trim(p_email));
begin
  if coalesce(public.fn_meu_papel(),'') <> 'admin' then raise exception 'Somente administrador.'; end if;
  if p_papel not in ('admin','tecnico','atendimento') then raise exception 'Papel inválido.'; end if;
  select id into uid from auth.users where lower(email) = em;
  if uid is null then
    insert into public.gestores_convites (email, papel, nome, convidado_por) values (em, p_papel, p_nome, auth.uid())
    on conflict (email) do update set papel = excluded.papel, nome = coalesce(excluded.nome, public.gestores_convites.nome), convidado_por = excluded.convidado_por, criado_em = now();
    return 'Convite guardado. Quando ' || em || ' criar a conta em degrau.fit/app, entra na equipe sozinho(a).';
  end if;
  insert into public.gestores (user_id, papel, nome) values (uid, p_papel, p_nome)
  on conflict (user_id) do update set papel = excluded.papel, nome = coalesce(excluded.nome, public.gestores.nome);
  delete from public.gestores_convites where email = em;
  return 'ok';
end $$;

create or replace function public.fn_aplicar_convite_gestor()
 returns trigger language plpgsql security definer set search_path to 'public'
as $$
declare c public.gestores_convites;
begin
  select * into c from public.gestores_convites where email = lower(new.email);
  if c.email is not null then
    insert into public.gestores (user_id, papel, nome) values (new.id, c.papel, c.nome)
    on conflict (user_id) do update set papel = excluded.papel, nome = coalesce(excluded.nome, public.gestores.nome);
    delete from public.gestores_convites where email = c.email;
  end if;
  return new;
end $$;
revoke all on function public.fn_aplicar_convite_gestor() from anon, authenticated, public;

drop trigger if exists trg_aplicar_convite_gestor on auth.users;
create trigger trg_aplicar_convite_gestor after insert on auth.users
  for each row execute function public.fn_aplicar_convite_gestor();
