-- 015 · Regras do método e sugestões da equipe
-- metodo_regras: as regras do método DEGRAU, uma por linha (chave natural: chave). Só gestores leem.
--   Mudança de texto e aprovação só pelo responsável técnico (papel 'tecnico'), via fn_regra_salvar / fn_regra_aprovar.
--   Mudou o texto, a regra volta a "aguardando aprovação" e sobe a versão.
-- sugestoes: qualquer gestor sugere mudança numa regra, num treino ou algo geral. Só o técnico aceita ou recusa.
-- O que está aqui orienta; o app só muda de comportamento quando o código for ajustado depois da aprovação.

create table if not exists public.metodo_regras (
  chave         text primary key,
  grupo         text not null,
  ordem         int  not null default 0,
  titulo        text not null,
  texto         text not null,
  versao        int  not null default 1,
  aprovado_em   timestamptz,
  aprovado_por  uuid,
  atualizado_em timestamptz not null default now(),
  atualizado_por uuid
);
comment on table public.metodo_regras is 'Regras do método DEGRAU. Chave natural: chave. Texto e aprovação só pelo técnico (fn_regra_salvar, fn_regra_aprovar).';

create table if not exists public.sugestoes (
  id            bigint generated always as identity primary key,
  alvo_tipo     text not null check (alvo_tipo in ('regra','treino','geral')),
  alvo_ref      text,
  alvo_titulo   text,
  texto         text not null check (length(trim(texto)) > 0),
  autor         uuid not null default auth.uid(),
  autor_nome    text,
  status        text not null default 'pendente' check (status in ('pendente','aceita','recusada')),
  resposta      text,
  respondido_por uuid,
  respondido_em timestamptz,
  criado_em     timestamptz not null default now()
);
comment on table public.sugestoes is 'Sugestões da equipe sobre regras do método e treinos. Só o técnico responde (fn_responder_sugestao).';

alter table public.metodo_regras enable row level security;
alter table public.sugestoes enable row level security;
revoke all on public.metodo_regras from anon;
revoke all on public.sugestoes from anon;

drop policy if exists regras_gestor_le on public.metodo_regras;
create policy regras_gestor_le on public.metodo_regras for select to authenticated using (public.fn_eh_gestor());

drop policy if exists sugestoes_gestor_le on public.sugestoes;
create policy sugestoes_gestor_le on public.sugestoes for select to authenticated using (public.fn_eh_gestor());
drop policy if exists sugestoes_gestor_cria on public.sugestoes;
create policy sugestoes_gestor_cria on public.sugestoes for insert to authenticated
  with check (public.fn_eh_gestor() and autor = auth.uid() and status = 'pendente' and respondido_por is null);

create or replace function public.fn_regra_salvar(p_chave text, p_texto text)
 returns void language plpgsql security definer set search_path to 'public'
as $$
begin
  if coalesce(public.fn_meu_papel(),'') <> 'tecnico' then
    raise exception 'Somente o responsável técnico pode mudar uma regra do método.';
  end if;
  update public.metodo_regras
     set texto = p_texto, versao = versao + 1, aprovado_em = null, aprovado_por = null,
         atualizado_em = now(), atualizado_por = auth.uid()
   where chave = p_chave and texto is distinct from p_texto;
end $$;

create or replace function public.fn_regra_aprovar(p_chave text)
 returns void language plpgsql security definer set search_path to 'public'
as $$
begin
  if coalesce(public.fn_meu_papel(),'') <> 'tecnico' then
    raise exception 'Somente o responsável técnico pode aprovar uma regra do método.';
  end if;
  update public.metodo_regras set aprovado_em = now(), aprovado_por = auth.uid() where chave = p_chave;
end $$;

create or replace function public.fn_responder_sugestao(p_id bigint, p_status text, p_resposta text default null, p_novo_texto text default null)
 returns void language plpgsql security definer set search_path to 'public'
as $$
declare s public.sugestoes;
begin
  if coalesce(public.fn_meu_papel(),'') <> 'tecnico' then
    raise exception 'Somente o responsável técnico pode responder uma sugestão.';
  end if;
  if p_status not in ('aceita','recusada') then raise exception 'Resposta inválida.'; end if;
  update public.sugestoes set status = p_status, resposta = p_resposta, respondido_por = auth.uid(), respondido_em = now()
   where id = p_id returning * into s;
  if s.id is null then raise exception 'Sugestão não encontrada.'; end if;
  -- aceitou e escreveu o texto novo da regra: já grava e aprova a nova versão
  if p_status = 'aceita' and s.alvo_tipo = 'regra' and nullif(trim(coalesce(p_novo_texto,'')),'') is not null then
    perform public.fn_regra_salvar(s.alvo_ref, p_novo_texto);
    perform public.fn_regra_aprovar(s.alvo_ref);
  end if;
end $$;

revoke all on function public.fn_regra_salvar(text,text) from anon, public;
revoke all on function public.fn_regra_aprovar(text) from anon, public;
revoke all on function public.fn_responder_sugestao(bigint,text,text,text) from anon, public;
grant execute on function public.fn_regra_salvar(text,text) to authenticated;
grant execute on function public.fn_regra_aprovar(text) to authenticated;
grant execute on function public.fn_responder_sugestao(bigint,text,text,text) to authenticated;

-- Regras atuais (docs/KIT-METODO-E-INSTAGRAM.md, seção 3, e site). Todas aguardam a aprovação do Eduardo.
insert into public.metodo_regras (chave, grupo, ordem, titulo, texto) values
 ('degrau-1','1. Os 5 degraus',1,'Degrau 1 · Base','Para quem nunca treinou ou parou há muito tempo. Foco: aprender o movimento e criar hábito, 2 a 3 dias por semana. Esforço alvo de 6 a 7 numa escala de 0 a 10 (sobram 3 ou 4 repetições).'),
 ('degrau-2','1. Os 5 degraus',2,'Degrau 2 · Ritmo','De 1 a 3 meses de constância. Mais volume e primeiros circuitos.'),
 ('degrau-3','1. Os 5 degraus',3,'Degrau 3 · Força','De 3 a 6 meses. Cargas maiores e menos repetições nos exercícios básicos.'),
 ('degrau-4','1. Os 5 degraus',4,'Degrau 4 · Performance','De 6 a 12 meses. Divisão por grupos musculares e técnicas de intensidade.'),
 ('degrau-5','1. Os 5 degraus',5,'Degrau 5 · Topo','Mais de 1 ano. Periodização com ondulação de carga.'),
 ('ciclo-semana-1','2. Ciclo de 4 semanas',1,'Semana 1 · Aprender','Adaptação: carga leve e foco na técnica.'),
 ('ciclo-semana-2','2. Ciclo de 4 semanas',2,'Semana 2 · Construir','Sobe o volume: mais séries ou mais repetições.'),
 ('ciclo-semana-3','2. Ciclo de 4 semanas',3,'Semana 3 · Desafiar','A semana mais pesada do ciclo.'),
 ('ciclo-semana-4','2. Ciclo de 4 semanas',4,'Semana 4 · Recuperar','Alívio: o volume cai de 30% a 40% e a pessoa é reavaliada. Depois começa o próximo ciclo.'),
 ('evolucao-dupla-progressao','3. Regra de evolução',1,'Dupla progressão','Se a pessoa fez todas as séries no topo da faixa de repetições (ex.: 3×12 numa faixa de 8 a 12) com esforço de até 8 numa escala de 0 a 10, a carga sobe na semana seguinte e as repetições voltam ao começo da faixa.'),
 ('evolucao-sem-carga','3. Regra de evolução',2,'Em casa, sem carga para subir','Aumenta as repetições, diminui o descanso ou troca para uma variação mais difícil (agachamento → agachamento búlgaro; flexão inclinada → flexão no chão).'),
 ('evolucao-subir-degrau','3. Regra de evolução',3,'Subir de degrau','Sobe quando completa 2 ciclos com pelo menos 80% dos treinos feitos e passa num teste simples de força e constância. (O teste ainda precisa ser definido pelo responsável técnico.)'),
 ('evolucao-segurar-degrau','3. Regra de evolução',4,'Segurar o degrau','Se fez menos de 60% dos treinos do ciclo, repete o degrau e recebe uma mensagem de incentivo, nunca de cobrança.'),
 ('evolucao-viajando','3. Regra de evolução',5,'Estou viajando','Com um toque, o treino do dia vira a versão sem equipamento para quarto de hotel ou academia do hotel, no mesmo degrau. A sequência de treinos não se perde.'),
 ('seguranca-parq','4. Segurança',1,'PAR-Q antes de começar','Todo aluno responde as 7 perguntas do PAR-Q. Com qualquer "sim", só começa depois da liberação médica, conferida pela equipe.'),
 ('seguranca-alertas','4. Segurança',2,'Alertas para o profissional','O sistema nunca decide sozinho. Gera alerta para o responsável técnico quando há dor relatada, perda de peso acima de 1% do peso por semana por 3 semanas seguidas, ou 2 semanas sem nenhum treino.'),
 ('seguranca-checkin','4. Segurança',3,'Check-in semanal','1 minuto por semana: peso, cintura, treinos feitos, carga no exercício principal, cansaço (0 a 10), dor (sim ou não, e onde) e foto opcional, nunca obrigatória.'),
 ('seguranca-promessas','4. Segurança',4,'Sem promessas e sem dieta','Nunca prometer quilos nem prazo. Nunca prescrever dieta: plano alimentar é trabalho do nutricionista.')
on conflict (chave) do nothing;
