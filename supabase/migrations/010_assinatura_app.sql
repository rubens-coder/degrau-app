-- DEGRAU · 010 · Assinatura pelo app: cliente do Asaas ligado ao usuário (externalReference = user_id)
alter table public.asaas_clientes add column if not exists user_id uuid references auth.users(id);
create index if not exists asaas_clientes_user_idx on public.asaas_clientes (user_id);
-- fn_aluno_acesso passa a reconhecer a assinatura pelo user_id (ou e-mail) e devolve dados da assinatura e vagas de fundador.
