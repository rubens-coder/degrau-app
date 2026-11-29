-- DEGRAU · 008 · Aprovação técnica (só papel 'tecnico'), pedido de ajuste, equipe e lista de alunos no painel
-- (aplicada no banco em 29/11/2026; ver funções fn_meu_papel, fn_aprovar_modelo, fn_pedir_ajuste_modelo,
--  fn_promover_gestor, fn_equipe e fn_painel_alunos)
alter table public.gestores add column if not exists nome text;
alter table public.modelos_treino add column if not exists ajuste_pedido text, add column if not exists ajuste_pedido_em timestamptz;
