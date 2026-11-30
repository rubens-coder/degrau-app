-- 018 · editor de treino do responsável técnico
-- O técnico edita um treino no painel: troca exercícios (só da biblioteca), séries, repetições, descanso e finalizador.
-- Cada salvamento cria uma VERSÃO NOVA, já aprovada por quem salvou; as versões antigas ficam guardadas.
-- O app do aluno sempre usa a versão aprovada mais nova (já era assim: order by versao desc).
alter table public.modelos_treino
  add column if not exists criado_por uuid,
  add column if not exists criado_em timestamptz default now(),
  add column if not exists base_id bigint,
  add column if not exists motivo text;
alter table public.exercicios add column if not exists animacao_url text;
comment on column public.modelos_treino.base_id is 'Versão de origem quando a versão foi criada pelo editor.';
comment on column public.exercicios.animacao_url is 'Animação ou desenho do exercício (/media/exercicios ou /media/aparelhos).';

create or replace function public.fn_salvar_modelo(p_base_id bigint, p_itens jsonb, p_finalizador jsonb default null, p_motivo text default null)
 returns bigint language plpgsql security definer set search_path to 'public'
as $$
declare b public.modelos_treino; novo bigint; it jsonb; v int;
begin
  if coalesce(public.fn_meu_papel(),'') <> 'tecnico' then
    raise exception 'Somente o responsável técnico pode editar treinos.';
  end if;
  select * into b from public.modelos_treino where id = p_base_id;
  if b.id is null then raise exception 'Treino não encontrado.'; end if;
  if jsonb_typeof(p_itens) <> 'array' or jsonb_array_length(p_itens) = 0 then raise exception 'O treino precisa de pelo menos 1 exercício.'; end if;
  for it in select * from jsonb_array_elements(p_itens) loop
    if not exists (select 1 from public.exercicios where codigo = it->>'ex') then
      raise exception 'Exercício fora da biblioteca: %', it->>'ex';
    end if;
    if coalesce((it->>'series')::int,0) not between 1 and 10 then raise exception 'Séries de 1 a 10 (%).', it->>'ex'; end if;
    if coalesce(trim(it->>'reps'),'') = '' then raise exception 'Informe as repetições (%).', it->>'ex'; end if;
    if coalesce((it->>'descanso')::int,-1) not between 0 and 600 then raise exception 'Descanso de 0 a 600 s (%).', it->>'ex'; end if;
  end loop;
  if p_finalizador is not null and jsonb_typeof(p_finalizador) = 'object' then
    if not exists (select 1 from public.exercicios where codigo = p_finalizador->>'ex') then
      raise exception 'Finalizador fora da biblioteca: %', p_finalizador->>'ex';
    end if;
  else
    p_finalizador := null;
  end if;
  select coalesce(max(versao),0) + 1 into v from public.modelos_treino
   where degrau = b.degrau and ciclo = b.ciclo and local = b.local and treino = b.treino and semana = b.semana;
  insert into public.modelos_treino (degrau, ciclo, local, treino, semana, itens, finalizador, versao,
                                     aprovado_por, aprovado_em, observacao_tecnica, criado_por, criado_em, base_id, motivo)
  values (b.degrau, b.ciclo, b.local, b.treino, b.semana, p_itens, p_finalizador, v,
          auth.uid(), now(), p_motivo, auth.uid(), now(), b.id, p_motivo)
  returning id into novo;
  return novo;
end $$;
revoke all on function public.fn_salvar_modelo(bigint, jsonb, jsonb, text) from anon, public;
grant execute on function public.fn_salvar_modelo(bigint, jsonb, jsonb, text) to authenticated;

-- animações já publicadas (mesmo código)
update public.exercicios set animacao_url = '/media/exercicios/' || codigo || '.svg'
 where animacao_url is null and codigo in ('agachamento_cadeira','agachamento_goblet','passada_tras','ponte_gluteo','elevacao_pelvica',
   'dobradica_quadril','flexao_inclinada','supino_halteres','desenvolvimento_halteres','prancha','prancha_joelhos','dead_bug',
   'perdigueiro','superman_y','abducao_quadril','panturrilha','marcha','polichinelo_sem_salto');
update public.exercicios set animacao_url = '/media/aparelhos/' || replace(codigo,'_','-') || '.svg'
 where animacao_url is null and codigo in ('cadeira_flexora','puxada_frontal');
update public.exercicios set animacao_url = '/media/aparelhos/leg-press-45.svg' where codigo = 'leg_press' and animacao_url is null;
update public.exercicios set animacao_url = '/media/aparelhos/remada-sentada.svg' where codigo = 'remada_baixa' and animacao_url is null;
