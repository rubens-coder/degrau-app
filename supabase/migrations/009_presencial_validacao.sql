-- DEGRAU · 009 · Aluno presencial se cadastra pelo app e a equipe valida no painel
alter table public.alunos
  add column if not exists pede_presencial boolean not null default false,
  add column if not exists treinador_informado text;
-- fn_alunos_protege passa a proteger plano e treinador_id; fn_painel_alunos devolve pede_presencial e treinador_informado.
