-- 013 · Desafio Sobe 21: acesso grátis de 04/01 a 24/01/2027 para quem se inscrever até 10/01/2027
-- (no teste de nível do app, pelo botão na tela de planos, ou pela lista de fundadores marcando o desafio).
-- Aplicada no projeto degrau (qfqfohsjrjvowryovldz) em 29/11/2026.
-- Mudanças: alunos.quer_desafio e alunos.cortesia_de; fn_alunos_protege define a cortesia automaticamente;
-- fn_aluno_acesso libera só entre cortesia_de e cortesia_ate e devolve desafio_inicio e desafio_aberto.
-- (O texto completo das duas funções está no histórico de migrações do Supabase com o nome 013_cortesia_desafio_sobe21.)
alter table public.alunos add column if not exists quer_desafio boolean not null default false;
alter table public.alunos add column if not exists cortesia_de date;
