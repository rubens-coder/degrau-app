# Contexto · DEGRAU Cuida (telemedicina e saúde preventiva)
Atualizado em 29/11/2026. Documento para levar a outra conversa ou projeto. Não trata do Eduardo nem da SCP da DEGRAU FIT.

## 1. O que é
- Plataforma de telemedicina e saúde preventiva. A ideia central é **cuidar da saúde, não da doença**.
- **Médica:** Dra. Marilena Celino Cavalcante, **CRM-SC 8733**, clínica geral, **sem RQE**.
- **Ligação com a DEGRAU FIT** (treino on-line, degrau.fit): o aluno que marca alerta no questionário de saúde (PAR-Q) precisa de liberação médica, e a teleconsulta resolve isso dentro do app.
- **Futuro:** serviços para empresas (indústria, comércio, transporte), começando por um piloto na Ícaro Express.
- **Nome:** **DEGRAU Cuida**, aprovado pelo Rubens em 29/11/2026, com a assinatura "Cuidar antes. Um degrau por vez.". Estudo completo na seção 11.

## 2. Empresa e enquadramento
- **Quem opera:** a SPE **DEGRAU FIT Ltda.** (nome a confirmar), com a **RGO Participações como sócia única** e capital de R$ 100 mil. A sede é no mesmo endereço da G3 Serviços, em Joinville/SC. O administrador é o Rubens Gonçalves de Oliveira Junior, que não é sócio.
- **Objeto social já inclui:**
  - consulta médica, inclusive por telemedicina (Lei 14.510/2022 e normas do CFM);
  - nutrição e fisioterapia (só se forem oferecidas);
  - intermediação de serviços de saúde prestados por terceiros habilitados.
- **CNAE sugerido:** 8630-5/03 (consultas). Também 8650-0/02 e 8650-0/04, se houver nutrição e fisioterapia.
- **Regime:** Lucro Presumido. O Simples é vedado porque a sócia é pessoa jurídica.
- **Telemedicina fora da SCP:** o contrato da SCP com o Eduardo exclui a telemedicina do resultado dele. A receita da saúde é apurada em separado.
- **Risco anotado:** saúde e academia on-line no mesmo CNPJ somam os riscos. Avaliar um seguro de responsabilidade civil médica e, com volume, separar a saúde em outra empresa.

## 3. Regras obrigatórias (lei e conselhos)
- **Registro no CRM-SC:** a empresa precisa se registrar no CRM-SC, com a **Dra. Marilena como diretora técnica médica**, antes da primeira consulta (Lei 6.839/1980; Resolução CFM 2.314/2022).
- **Sem RQE:** ela **não pode ser anunciada como especialista**, e "Clínica Médica" é uma especialidade. Usar "Dra. Marilena Celino Cavalcante · Médica · CRM-SC 8733" e "consulta médica on-line". Publicidade segue a Resolução CFM 2.336/2023: sem promessa de resultado e sem antes e depois.
- **Não virar plano de saúde (ANS, Lei 9.656/1998):** a consulta é cobrada **por atendimento**, nunca embutida em mensalidade ou assinatura.
- **Termo de consentimento** da telemedicina aceito pelo paciente antes de cada consulta. A versão do termo fica registrada.
- **Prontuário eletrônico:**
  - nada pode ser editado nem apagado; correção é um registro novo;
  - só a médica lê, e cada acesso fica registrado;
  - guarda por **20 anos** (Lei 13.787/2018).
- **Receita, atestado e pedido de exames:** assinatura digital **ICP-Brasil** da médica, por um serviço de receita digital integrado. **Falta confirmar se ela tem certificado digital** (e-CPF ou certificado em nuvem).
- **LGPD:**
  - dado de saúde é dado sensível;
  - o banco fica separado dos treinos;
  - a empresa cliente (no B2B) vê só dados agregados e anônimos, nunca diagnóstico individual.

## 4. Regras do serviço (aprovadas pelo Rubens)
| Item | Regra |
|---|---|
| Preço | R$ 119 por consulta; R$ 89 para alunos DEGRAU (sugestão, a confirmar) |
| Duração | 20 minutos por horário (ajustável) |
| Retorno | 1 retorno grátis em até 30 dias, mesmo problema, mesma médica |
| Cancelamento até 24h antes | reembolso integral, automático |
| Cancelamento com menos de 24h | pode remarcar 1 vez, sem reembolso |
| Falta (10 min de tolerância) | sem reembolso |
| Médica cancela ou falha técnica | paciente escolhe remarcar ou reembolso integral |
| Reserva do horário | segurada por 15 minutos até o pagamento; depois volta a ficar livre |

Pendente: o advogado precisa conferir a regra de cancelamento com o direito de arrependimento de 7 dias (Código de Defesa do Consumidor, art. 49).

## 5. Pagamento
- É o **mesmo modelo da DEGRAU FIT**: Asaas, com cobrança **avulsa** por consulta (Pix ou cartão) e nota fiscal automática.
- O webhook confirma o pagamento e a consulta é marcada.
- O reembolso automático segue as regras da seção 4.
- **Testes na conta de teste (sandbox) do Asaas; as cobranças de verdade vão para a conta da SPE**, depois que ela estiver aberta e registrada no CRM.
- **Tributos:**
  - ISS item 4.01 da LC 116;
  - presunção de 32% no Lucro Presumido;
  - a partir de 2027, a reforma tributária prevê redução de 60% de IBS/CBS para serviços de saúde (confirmar no anexo da LC 214/2025).

## 6. O que já está construído
**Banco de dados:** Supabase **`degrau-saude`**, ref **`osysojtcgtlqqsctrbqh`**, região São Paulo, organização Icaro Express. Fica separado do banco da DEGRAU FIT (`qfqfohsjrjvowryovldz`).

| Tabela | Para que serve |
|---|---|
| `perfis` | papel de cada usuário: paciente, médico ou gestor |
| `medicos` | Dra. Marilena já cadastrada, com preços, duração e dias de retorno |
| `pacientes` | nome, CPF (único), nascimento, contato, se é aluno DEGRAU, cliente no Asaas |
| `agenda_slots` | horários: livre, reservado, ocupado, bloqueado |
| `consultas` | primeira ou retorno, situação, valor, motivo, sala de vídeo, remarcação usada |
| `pagamentos` | um por cobrança do Asaas (chave = id do Asaas), com status e estorno |
| `consentimentos` | aceite do termo, com versão e data |
| `anamneses` | questionário antes da consulta |
| `prontuario_registros` | evolução, hipótese, conduta e correção; nada pode ser alterado |
| `documentos` | receita, atestado, exames, encaminhamento, com assinatura digital |
| `auditoria_acessos` | quem abriu cada prontuário e quando |

**Funções:**

| Função | O que faz |
|---|---|
| `fn_slots_livres` | agenda pública, sem dados de paciente |
| `fn_gerar_agenda` | médica ou gestor cria os horários por dia e período |
| `fn_reservar` | segura o horário, calcula o valor (retorno sai grátis), registra o consentimento |
| `fn_confirmar_pagamento` | só o servidor (webhook) usa |
| `fn_cancelar` / `fn_remarcar` | aplicam as regras da seção 4 |
| `fn_abrir_prontuario` | só a médica, e registra o acesso |
| `fn_painel_saude` | números para o gestor, sem dados clínicos |

- Uma rotina automática libera a cada 5 minutos as reservas não pagas (`pg_cron`).
- Todas as tabelas têm controle de acesso por usuário (RLS). Os avisos de segurança que restaram são esperados, porque as funções conferem a permissão por dentro.
- **Código:** repositório `rubens-coder/degrau-app`, pasta `saude/` (migrações 001 a 003 e README), branch `claude/quirky-planck-b443q5`. Se o projeto for para outro repositório, basta copiar essa pasta.

## 7. Próximos passos de construção
1. **Pagamento:** funções do servidor para criar a cobrança no Asaas, receber o webhook e fazer o reembolso. No projeto `degrau-saude` precisam ser cadastrados os segredos ASAAS_API_KEY (sandbox) e ASAAS_WEBHOOK_TOKEN, e um webhook novo no Asaas.
2. **Telas do paciente:** cadastro, escolha de horário, pagamento, termo, questionário de saúde (anamnese), "minhas consultas", cancelar e remarcar.
3. **Sala de vídeo segura** dentro da plataforma, sem WhatsApp. Falta escolher o fornecedor (ex.: Daily, Jitsi com servidor próprio ou JaaS).
4. **Painel da médica:** agenda do dia, prontuário, documentos e marcar falta ou consulta realizada.
5. **Receita e atestado digitais** integrados, com o certificado ICP-Brasil da médica.
6. **Lembretes** por e-mail e WhatsApp.
7. **Endereço do site:** pode ser degrau.fit/saude ou um domínio próprio, se o nome mudar.
8. **Integração com a DEGRAU FIT:** o alerta do PAR-Q leva para o agendamento com o preço de aluno.

## 8. Pendências que dependem de decisão ou de terceiros
- Nome definitivo e domínio.
- Certificado digital da Dra. Marilena.
- Registro da SPE no CRM-SC e conta Asaas da SPE.
- Revisão pelo advogado do termo de consentimento, da política de privacidade e da regra de cancelamento.
- Preço final da consulta.
- Busca de marca no INPI.
- Seguro de responsabilidade civil médica.

## 9. Pesquisas em andamento (equipe de especialistas)
Foram pedidos três estudos. Os resultados serão acrescentados aqui:
1. Portfólio de serviços para empresas, com foco em prevenção: ginástica laboral, riscos psicossociais da NR-1, saúde do motorista, piloto na Ícaro.
2. Riscos jurídicos e tributários do B2B: não virar plano de saúde, limites da médica sem RQE (não pode ser médica do trabalho do PCMSO, a confirmar), retenções, LGPD.
3. Nome e marca ligados ao conceito DEGRAU, com identidade visual derivada.

---
## 10. Resultado do estudo 1 · Serviços para empresas (saúde preventiva)

**Regras que valem para tudo**
- **NR-7:** o responsável pelo PCMSO precisa ser **médico do trabalho**. A Dra. Marilena **não pode coordenar nem assinar o PCMSO**, mas **pode fazer o exame clínico e assinar o ASO como médica examinadora** dentro do PCMSO de um médico do trabalho parceiro. Certeza alta na regra; conferir a numeração dos itens no texto oficial.
- **NR-1:** a parte de saúde mental (riscos psicossociais) entrou no PGR, com fiscalização desde **26/05/2026**.
- **Lei 14.831/2024 (selo de saúde mental):** ainda sem regulamento final. Vender como "preparação para a certificação", nunca como "certificamos".
- **Telemedicina (CFM 2.314/2022):** o atendimento presencial continua sendo a referência. Exige termo de consentimento e prontuário, e caso crônico precisa de acompanhamento presencial.

**Portfólio** (preços estimados; cotar com concorrentes de Joinville antes de publicar)

| # | Serviço | Quem faz | Preço de referência |
|---|---|---|---|
| 1 | Diagnóstico de saúde mental para o PGR (NR-1) | psicólogo parceiro (CRP) | R$ 3 mil a 15 mil por projeto, ou R$ 30 a 80 por funcionário |
| 2 | Teleconsulta clínica como porta de entrada | Dra. Marilena | R$ 8 a 25 por pessoa/mês, ou R$ 90 a 180 a consulta |
| 3 | Check-up preventivo e acompanhamento de pressão, diabetes e obesidade | médica, enfermagem e nutricionista parceiro | R$ 40 a 90 por pessoa na campanha; R$ 30 a 60/mês por pessoa em risco |
| 4 | DEGRAU Movimento (ginástica laboral e treino no app) | educadores físicos (CREF) | R$ 680 a 1.000 por turma/mês; app R$ 10 a 30 por pessoa/mês |
| 5 | Saúde do Motorista (sono, fadiga, alimentação, teleconsulta na estrada) | médica, educador físico e psicólogo | R$ 25 a 50 por motorista/mês |
| 6 | Apoio emocional on-line | psicólogos parceiros | R$ 6 a 20 por pessoa/mês |
| 7 | Palestras, SIPAT e campanhas | todos | R$ 800 a 3.000 por evento |
| 8 | Exames ocupacionais (ASO) com médico do trabalho parceiro | parceiro coordena; Dra. Marilena examina | PCMSO R$ 3 a 10 por pessoa/mês; ASO R$ 50 a 120 |

**Painel da empresa (LGPD)**
- Só números agregados, com mínimo de 10 pessoas por recorte.
- Nunca diagnóstico ou CID individual.
- Consentimento separado do funcionário.

**Piloto na Ícaro Express (90 dias, de 60 a 80 motoristas e pessoal de galpão)**
- **Serviços:** 1, 2, 4 e 5, mais a campanha do 3.
- **Metas:**
  - diagnóstico de saúde mental em pelo menos 70% e incluído no PGR até o dia 45;
  - rastreio de pressão, IMC e sono em pelo menos 80% dos motoristas;
  - ginástica laboral com adesão de pelo menos 60% e queixa de dor 20% menor;
  - faltas curtas 15% menores que no trimestre anterior;
  - pelo menos 70% das teleconsultas resolvidas sem ir ao pronto-socorro;
  - satisfação (NPS) de pelo menos 60.
- **Cuidados:**
  - contrato com preço de mercado, porque é venda entre empresas do grupo;
  - dado de saúde individual nunca vai para o RH;
  - o PCMSO da Ícaro continua com o médico do trabalho atual.

---
## 11. Resultado do estudo 3 · Nome e marca

**Recomendação principal: DEGRAU Cuida**
- **Assinatura:** "Cuidar antes. Um degrau por vez."
- **Posicionamento:** prevenção que sobe com você. O foco é hábito, rotina e acompanhamento, não doença.
- **Produto-âncora:** **Degrau 0 · Liberação médica**, o degrau antes do Degrau 1.

**Reservas:**
1. **DEGRAU Saúde:** o caminho mais seguro, se o INPI recusar "Cuida".
2. **Corrimão:** marca própria para empresas, "Corrimão, by DEGRAU: o apoio da sua equipe".

**Outras opções avaliadas:** DEGRAU Zero, Pulso, Vital, Base, Patamar, Prumo e Fôlego. "Base" confunde com o Degrau 1. "Pulso" e "Fôlego" puxam para especialidade (cardiologia e pneumologia). "Prumo" esbarra na Prumo Logística.

**Risco de nome:** existe a "Próximo Degrau", rede de clínicas para autismo em São Paulo, que usa "Degrau" em saúde (classe 44 do INPI). Fazer a busca no INPI com advogado antes de registrar "DEGRAU + saúde". Não foi possível consultar o INPI nem o registro.br daqui.
- **Domínios a conferir:** degraucuida.com.br, degrausaude.com.br, corrimao.com.br.
- **Sem custo:** cuida.degrau.fit ou saude.degrau.fit.

**Publicidade (CFM 2.336/2023):**
- **Não usar:** "Medicina Preventiva", "do Esporte", "do Trabalho", "Clínica Médica", "Especialista".
- **Toda peça leva:** "Dra. Marilena Celino Cavalcante · Médica · CRM-SC 8733".

**Ideias para ligar saúde e DEGRAU:**
1. **Degrau 0:**
   - alerta no PAR-Q leva à teleconsulta antes do treino;
   - sem alerta, vira um check-up de partida opcional.
2. **Painel por degrau:** ao fim de cada ciclo, o aluno registra pressão, sono, disposição e cintura, sem meta de peso.
3. **Patamar de revisão:** retorno curto com a médica entre os Degraus 3 e 4.
4. **Selo "Empresa que Cuida · DEGRAU":** para empresas com mais de 60% da equipe no Degrau 0.
5. **DEGRAU Cuida na Estrada:** saúde do motorista.
6. **Posts:**
   - "Antes do Degrau 1, existe o Degrau 0";
   - "5 perguntas que a médica faz antes do seu primeiro treino";
   - "Cuidar não é tratar. É chegar antes."

**Identidade visual:**
- **Base da DEGRAU:** grafite #15171C, off-white #F5F5F0, Archivo Black + Inter e as três barras.
- **Cor de apoio:** pêssego #FFB59E. Sobre off-white, usar a versão escura #A63D24. O verde-limão continua sendo a cor dos botões.
- **Símbolo:** as três barras mais um "degrau zero" à esquerda, em pêssego ou tracejado. Na versão para empresas, uma linha por cima (o corrimão).
- **Evitar:** cruz, estetoscópio, eletrocardiograma, azul-hospital, jaleco em consultório e antes e depois.

---
## 12. Resultado do estudo 2 · Jurídico e tributário dos serviços para empresas
Parecer preliminar. A validação final é do contador e de advogado com OAB/SC.

1. **Não virar plano de saúde (Lei 9.656/1998).**
   - **Por quê:** mensalidade por funcionário com consulta garantida e "ilimitada" chama a atenção da ANS. A AGU já tratou esse tipo de produto como cartão de desconto (Parecer 53/2024), mas reabriu o tema (Parecer 10/2025).
   - **Programas de prevenção** (laboral, palestras, NR-1, motorista): preço fixo por programa ou por hora.
   - **Teleconsulta:** cobrada por uso depois de feita, com teto mensal de consultas.
   - **Coberturas:** nunca incluir exames, internação nem reembolso.
   - **Contrato e linguagem:** o contrato diz que "não é plano de saúde". Não usar as palavras "plano", "cobertura" e "ilimitado".
   - Certeza média.
2. **Registros.**
   - **CRM-SC** da empresa, com diretor técnico médico. Confirmar no CRM que a Dra. Marilena pode ser diretora técnica sem RQE.
   - **CREF3/SC.**
   - **CRN-10 e CRP-12**, se a empresa contratar nutricionista e psicólogo. Psicólogo on-line precisa de cadastro no e-Psi.
   - **Prefeitura:** confirmar alvará sanitário e cadastro no CNES.
   - **PCMSO:** só médico do trabalho (NR-7; Resolução CFM 2.376/2024). Perguntar ao CRM se ela pode fazer o ASO como examinadora.
3. **Imposto no Lucro Presumido.**
   - **Presunção:** 32% para todos os serviços. A presunção de 8% de serviço hospitalar não vale para consulta.
   - **Receita acima de R$ 5 milhões por ano:** 35,2%, pela LC 224/2025, que está suspensa em algumas decisões judiciais.
   - **ISS em Joinville:**

     | Serviço | Item da LC 116 |
     |---|---|
     | Medicina | 4.01 |
     | Nutrição | 4.10 |
     | Psicologia | 4.16 |
     | Atividade física | 6.04 |
     | Treinamento | 8.02 |
     | Assessoria | 17.01 |

   - **Retenções quando o cliente é empresa:**
     - IRRF de 1,5% e 4,65% de PIS, Cofins e CSLL sobre medicina, psicologia e nutrição.
     - Ginástica não aparece na lista. Certeza média.
     - **INSS de 11% por cessão de mão de obra:** evitar com contrato por entrega (aulas e horários definidos e gestão da DEGRAU, sem profissional à disposição do cliente). Vale pedir uma Solução de Consulta à Receita.
   - Cada serviço em linha própria no contrato e na nota.
4. **Reforma tributária (2027).**
   - **Consulta médica:** redução de 60% de IBS/CBS (LC 214/2025, art. 130, Anexo III). Certeza alta.
   - **Educação física:** redução de 30% (art. 127), estendida a empresas fiscalizadas pelo CREF (§3º). Certeza média; conferir o texto consolidado com a LC 227/2026.
   - **Crédito para o cliente:** pode ser barrado como "uso e consumo pessoal" do empregado. Ajuda ligar o programa ao PGR da NR-1 ou a acordo coletivo.
5. **LGPD.**
   - **Controladora:** a DEGRAU, dos dados clínicos.
   - **Base legal:** tutela da saúde (art. 11, II, f). Consentimento só para o que for extra, e o funcionário pode recusar sem sofrer nada.
   - **A empresa cliente vê:** só dados agregados e anônimos, com mínimo sugerido de 10 pessoas por recorte.
   - **A empresa cliente nunca vê:** diagnóstico, CID, frequência ou nome de quem foi atendido (Código de Ética Médica, arts. 73 e 76).
   - **Prontuário:** guardado por 20 anos.
6. **Cláusulas essenciais do contrato com empresas.**
   - Objeto por serviço, com preço próprio.
   - "Não é plano de saúde".
   - Responsáveis técnicos, com autonomia clínica.
   - PCMSO e ASO fora do escopo, ou com médico do trabalho parceiro.
   - **LGPD:**
     - papéis de cada parte e anonimização;
     - aviso de incidente em 48 horas;
     - destino dos dados no fim do contrato.
   - Execução por entrega, sem subordinação.
   - Retenções e ISS por serviço.
   - Urgência encaminhada ao SAMU ou ao SUS.
   - Seguro de responsabilidade civil, reajuste e rescisão.

**Ainda a conferir:**
- art. 111 da IN RFB 2.110/2022 (lista de cessão de mão de obra);
- alíquotas e retenção de ISS de Joinville;
- código NBS de psicologia e nutrição no Anexo III.

---
## 13. No ar em 29/11/2026 (ambiente de testes)

**Páginas:**

| Endereço | O que é |
|---|---|
| **degrau.fit/cuida** | página de apresentação |
| **degrau.fit/cuida/app** | app do paciente: conta, dados com CPF, escolha do horário, termo de consentimento v1, pagamento pelo Asaas, questionário antes da consulta, minhas consultas e cancelamento |
| **degrau.fit/cuida/medica** | painel da médica: agenda do dia, abrir horários, ficha com dados e questionário, prontuário (só acréscimo, com registro de acesso), link da sala e marcar como realizada, falta ou cancelada |

**Funções do servidor (projeto degrau-saude):**
- **cuida-pagamento:** cria a cobrança avulsa no Asaas, com externalReference "cuida:<consulta>". No cancelamento, apaga a cobrança pendente ou pede o estorno integral, conforme a regra.
- **cuida-webhook:** confirma a consulta quando o pagamento entra. Se o pagamento chegar depois de a reserva vencer e o horário já tiver sido ocupado, faz o estorno automático.
- O webhook da DEGRAU FIT passou a ignorar as cobranças "cuida:", para não misturar receitas.

**Agenda de teste:** 90 horários (seg a sex, 14h às 17h, de 30/11 a 11/12).

**Para funcionar de ponta a ponta, falta configurar:**
1. **Segredos no Supabase degrau-saude** (Edge Functions → Secrets):
   - ASAAS_API_KEY: a chave do sandbox, a mesma da DEGRAU;
   - ASAAS_WEBHOOK_TOKEN: um token novo.
2. **Webhook novo no Asaas sandbox:**
   - URL: https://osysojtcgtlqqsctrbqh.supabase.co/functions/v1/cuida-webhook;
   - token igual ao do item 1;
   - eventos de Cobranças.
3. **Supabase degrau-saude → Authentication → URL Configuration:**
   - Site URL: https://degrau.fit/cuida/app;
   - Redirect URLs: https://degrau.fit/**.
4. **Contas:** a Dra. Marilena cria a conta em degrau.fit/cuida/app e o Rubens também; depois, ligar a conta dela ao cadastro de médica e a dele ao papel de gestor (feito pelo Claude, por SQL).

**Próximas etapas:**
1. Sala de vídeo integrada (hoje a médica cola um link de sala segura).
2. Receita e atestado digitais com ICP-Brasil.
3. Remarcação dentro do app.
4. Estorno automático quando a médica cancela.
5. Conferir no banco da DEGRAU FIT o "sou aluno" (hoje o paciente só declara).
6. Lembretes por e-mail e WhatsApp.
7. Painel do gestor.
8. Ofertas para empresas.
