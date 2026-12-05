-- Os comandos marcados com "deve falhar" precisam mostrar ERROR; o resto, resultado.
\set ON_ERROR_STOP 0
set search_path = public, extensions;
insert into auth.users (id, email) values
 ('00000000-0000-0000-0000-00000000000a','rubens@x.com'),
 ('00000000-0000-0000-0000-00000000000b','piloto@x.com'),
 ('00000000-0000-0000-0000-00000000000c','aluno@x.com');
insert into gestores values ('00000000-0000-0000-0000-00000000000a','admin');
-- como admin
select set_config('t.uid','00000000-0000-0000-0000-00000000000a', false);
select fn_parceiro_salvar('piloto@x.com','Piloto Teste','piloto',30,null) as pid \gset
select fn_cupom_salvar('piloto40', :'pid', 40, null);
select fn_cupom_salvar('piloto', :'pid', null, null);
\echo '--- 60% deve falhar'
select fn_parceiro_salvar('piloto@x.com','Piloto Teste','piloto',60,null);
-- não-admin
select set_config('t.uid','00000000-0000-0000-0000-00000000000c', false);
\echo '--- aluno não pode criar parceiro'
select fn_parceiro_salvar('z@x.com','Z','outro');
select fn_cupom_checar('PILOTO','essencial') as ok_essencial, fn_cupom_checar('PILOTO','fundador') as fundador, fn_cupom_checar('NADA','anual') as nada;
select set_config('t.uid','00000000-0000-0000-0000-00000000000b', false);
select fn_cupom_checar('PILOTO','essencial') as proprio_parceiro;
-- assinaturas e atribuições
insert into asaas_assinaturas (asaas_id, valor, ciclo, status, descricao) values
 ('s1', 44.91,'MONTHLY','ACTIVE','DEGRAU Essencial'),
 ('s2', 44.91,'MONTHLY','ACTIVE','DEGRAU Essencial'),
 ('s3', 314.10,'MONTHLY','ACTIVE','DEGRAU Premium'),
 ('s4', 224.91,'SEMIANNUALLY','ACTIVE','DEGRAU Essencial · Semestral');
insert into atribuicoes (assinatura_id, inicio, cupom, parceiro_id, cpf_hash, plano, valor_cheio, valor_desconto, comissao_ate) values
 ('s1', current_date-40, 'PILOTO40', :'pid', 'h1', 'essencial', 49.90, 44.91, current_date-40 + interval '12 months' - interval '1 day'),
 ('s2', current_date-40, 'PILOTO',   :'pid', 'h2', 'essencial', 49.90, 44.91, current_date-40 + interval '12 months' - interval '1 day'),
 ('s3', current_date-5,  'PILOTO',   :'pid', 'h3', 'premium',  349, 314.10, current_date-5 + interval '12 months' - interval '1 day'),
 ('s4', current_date-2,  'PILOTO',   :'pid', 'h4', 'semestral', 249.90, 224.91, current_date-2 + interval '12 months' - interval '1 day');
\echo '--- mesmo CPF com o mesmo parceiro deve falhar'
insert into atribuicoes (assinatura_id, inicio, cupom, parceiro_id, cpf_hash, plano, valor_cheio, valor_desconto, comissao_ate) values ('s9', current_date, 'PILOTO', :'pid', 'h1', 'essencial', 49.90, 44.91, current_date);
insert into asaas_pagamentos (asaas_id, assinatura_id, valor, status, pago_em) values
 ('p1','s1',44.91,'RECEIVED',current_date-40),
 ('p2','s2',44.91,'RECEIVED',current_date-40),
 ('p3','s3',314.10,'CONFIRMED',current_date-5),
 ('p4','s4',224.91,'RECEIVED',current_date-2),
 ('p5','s4',224.91,'PENDING',null);
select fn_comissoes_apurar();
select pagamento_id, tipo, base, pct, pct_origem, valor, status from comissoes order by pagamento_id, tipo;
\echo '--- muda parceiro para 35% e apura de novo: linhas antigas iguais'
select set_config('t.uid','00000000-0000-0000-0000-00000000000a', false);
select fn_parceiro_salvar('piloto@x.com','Piloto Teste','piloto',35,null);
insert into asaas_pagamentos values ('p6','s2',null,49.90,null,'RECEIVED',null,null,current_date-10,null);
select fn_comissoes_apurar();
select pagamento_id, pct, pct_origem, valor from comissoes where tipo='credito' order by 1;
\echo '--- estorno de p4'
update asaas_pagamentos set status='REFUNDED' where asaas_id='p4';
select fn_comissoes_apurar();
select pagamento_id, tipo, pct, valor, status from comissoes where pagamento_id='p4';
\echo '--- teto 25 com cupom de 40 já existente: falha porque o cupom passa do teto?'
select fn_comissao_config_salvar(20,10,25);
insert into asaas_pagamentos values ('p7','s1',null,49.90,null,'RECEIVED',null,null,current_date-1,null);
select fn_comissoes_apurar();
select pagamento_id, pct, pct_origem, valor from comissoes where pagamento_id='p7';
select fn_comissao_config_salvar(20,10,50);
\echo '--- repasse: sem dados de Pix não gera'
select fn_repasses_gerar();
select set_config('t.uid','00000000-0000-0000-0000-00000000000b', false);
select fn_parceiro_recebimento_salvar('pf','111.444.777-35','Piloto Teste','piloto@x.com');
select fn_parceiro_recebimento_salvar('pf','111.444.777-36','Piloto Teste','piloto@x.com');
update comissao_config set repasse_minimo = 10;
select fn_repasses_gerar();
select id, valor, status, chave_pix from repasses;
select jsonb_pretty(fn_parceiro_resumo());
select set_config('t.uid','00000000-0000-0000-0000-00000000000a', false);
select fn_repasse_registrar((select id from repasses limit 1), 'pix-123');
select status, count(*), sum(valor) from comissoes group by 1;
select jsonb_pretty(fn_painel_parceiros()->'historico');
\echo '--- revisão: MEI sem CPF do responsável (ERRO esperado) e com CPF'
select set_config('t.uid','00000000-0000-0000-0000-00000000000b', false);
select fn_parceiro_recebimento_salvar('mei','11.222.333/0001-81','Piloto ME','piloto@x.com');
select fn_parceiro_recebimento_salvar('mei','11.222.333/0001-81','Piloto ME','piloto@x.com','111.444.777-35');
select tipo_pessoa, documento, cpf_responsavel from parceiros_recebimento;
\echo '--- revisão: teto baixo não impede desativar cupom acima do teto'
select set_config('t.uid','00000000-0000-0000-0000-00000000000a', false);
select fn_comissao_config_salvar(20,10,25);
select codigo, ativo, comissao_pct from cupons;
update cupons set ativo = false where comissao_pct > 25;
select codigo, ativo, comissao_pct from cupons;
select fn_comissao_config_salvar(20,10,50);
\echo '--- revisão: histórico sem linhas fantasmas (upsert igual não grava)'
select count(*) as antes from comissao_alteracoes;
select fn_parceiro_salvar('piloto@x.com','Piloto Teste','piloto',35,null);
select count(*) as depois_igual from comissao_alteracoes;
\echo '--- revisão: e-mail não confirmado não vira parceiro'
insert into auth.users (id, email, email_confirmed_at) values ('00000000-0000-0000-0000-0000000000ee','falso@x.com',null);
insert into parceiros (email, nome, tipo) values ('falso@x.com','Falso','outro') on conflict (email) do nothing;
select set_config('t.uid','00000000-0000-0000-0000-0000000000ee', false);
select fn_parceiro_resumo()->>'parceiro' as parceiro_deve_ser_false, (select user_id from parceiros where email='falso@x.com') is null as nao_ligou;
