# DEGRAU FIT · Estudo de viabilidade: quanto sobra líquido

**Data:** 30/11/2026 · **Equipe:** contador tributarista, analista financeiro (FP&A), especialista em apps e lojas, marketing de performance e profissional de educação física
**Planilha:** `degrau-viabilidade.xlsx` (mesma pasta). Tem fórmulas, e as células amarelas da aba **Premissas** podem ser editadas. As abas são Por aluno, Regimes, Mensal, Preço mínimo e Ganha-ganha.
**Base interna lida:** `docs/PLANO-COMPLETO.md` (6.4, 8, 8.4), `docs/estudos/PESQUISA-PRECOS-2026-11.md` (4.2 e 4.2b), `docs/NOVAS-RECEITAS-2027.md`, `supabase/functions/asaas-assinatura/index.ts` (cobrança mensal pelo Asaas, cartão ou Pix) e a minuta da SCP do Eduardo (DGR-SCP-2026-001: 10% do resultado, teto de R$ 10 mil por mês, sem fixo).

> **Fatos novos que mudaram o estudo:**
> 1. A operação fica na **G3 (CNPJ 25.064.723/0001-85, futura ZZYON DO BRASIL LTDA.)**, que **já está no Lucro Presumido**. O Simples Nacional é **vedado** porque a sócia é pessoa jurídica (RGO Participações; LC 123, art. 3º, §4º, I). O Simples aparece só como referência.
> 2. As dúvidas são respondidas em até 24h por uma pessoa, pela plataforma, via **WhatsApp Business Platform** (API oficial da Meta, número próprio). O custo das mensagens e da pessoa está rateado no Acompanhado e no Premium.

---

## 1. Resposta curta

- **Pelo site, nenhum plano dá negativo.** No regime atual (Presumido 2026), cada aluno deixa de R$ 22 a R$ 125 por mês depois de impostos, Asaas, equipe e WhatsApp. Esse valor ainda não desconta os custos fixos.
- **O negócio empata com cerca de 111 alunos** na mistura prevista, e não com os 50 do plano antigo. A estrutura nova pesa: equipe para as dúvidas, local de gravação, uniformes e marketing.
- Resultado líquido da empresa por mês, já descontada a parte do Eduardo:

  | Alunos | Resultado | Margem |
  |---|---|---|
  | 50 | **−R$ 2,7 mil** | — |
  | 150 | +R$ 1,4 mil | 9% |
  | 300 | +R$ 6,5 mil | 21% |
  | 600 | +R$ 16,7 mil | 27% |

- **Os preços de hoje do Acompanhado (R$ 119) e do Premium (R$ 249) não se sustentam.**
  - Pelo site, R$ 119 e R$ 249 ficam pouco acima do piso depois dos custos fixos: sobram só R$ 14 e R$ 21 por aluno. O piso a 300 alunos é de R$ 101 e R$ 224.
  - Pela loja, os dois empatam ou ficam abaixo do piso, que é de R$ 119 e R$ 265.
  - O Premium a R$ 249 também não chega a 30% de margem nem antes dos fixos.
  - **Recomendação:** aprovar **R$ 149 e R$ 349**.
- **Loja de apps:** a comissão de 15% tira de R$ 4 a R$ 44 por aluno. O Fundador pela loja fica abaixo do piso. Por isso o Fundador e o Anual são vendidos **só pelo site**.
- **Regime:** **manter o Lucro Presumido** em 2026 (não há escolha, porque a G3 já está nele). Em 2027 a reforma acaba com a vantagem do PIS/COFINS cumulativo, e os dois regimes **quase empatam**. O contador decide em janeiro de 2027 com a projeção da G3 inteira (seção 4).

---

## 2. Premissas principais (todas editáveis na planilha)

| Item | Valor usado | Fonte / status |
|---|---|---|
| Preços | Essencial R$ 49,90 · Fundador R$ 39,90 · Anual R$ 449 (R$ 37,42/mês; promoção R$ 399 em jan/2027, contas abaixo feitas com 399) · Acompanhado R$ 119 → **149** · Premium R$ 249 → **349** | Decididos / proposta |
| Hora do Eduardo | R$ 150 | Decidido (será negociado) |
| Hora do formando | R$ 40 (cenários de R$ 25 e R$ 60) | A definir |
| Hora de quem responde as dúvidas | R$ 30, com piso de 20 h/mês | **Estimativa** |
| Tempo por aluno/mês: Essencial, Fundador e Anual | Eduardo 2 min (aprovar modelos e alertas) | Estimativa |
| Tempo por aluno/mês: Acompanhado | Eduardo 10 min (supervisão) · formando 30 min (2 ajustes de 15) · dúvidas 20 min | Estimativa; **cronometrar 4 semanas** |
| Tempo por aluno/mês: Premium | Eduardo 45 min (30 de chamada + 15 de revisão) · formando 45 min (ajustes + 2 correções de vídeo) · dúvidas 30 min | Estimativa |
| WhatsApp (Meta) | R$ 0,035 por mensagem de serviço ou utilidade; R$ 0,3217 por mensagem de marketing. Acompanhado: 20 + 4 msgs/mês (R$ 0,84). Premium: 30 + 6 msgs/mês (R$ 1,26) | Tabela em R$ desde 01/10/2026, segundo provedores. **Não confirmado na página da Meta.** A conta cobra todas as mensagens, sem a franquia de 1.000 grátis |
| Asaas | Cartão 2,99% + R$ 0,49 · Pix R$ 1,99 · 70% cartão / 30% Pix · sem antecipação | Tabela padrão do Asaas |
| Lojas | Apple 15% (10% + 5% de processamento, pequena empresa) · Google 15% | Apple confirmada (termos do Brasil de 18/06/2026); Google **não confirmado para o Brasil** |
| ISS de Joinville (item 6.04) | **5%** (teto, conservador) | **Não confirmado.** Se for 2% ou 3%, sobra de 2 a 3 pontos a mais da receita |
| CAC (Meta Ads) | R$ 150 por aluno pagante | **Estimativa.** Medir no próprio funil |
| Cancelamento mensal | Essencial 10% · Fundador 6% · Anual 2,5% · Acompanhado 8% · Premium 6% | Meta do plano (7.3) e estimativa |
| Mistura de alunos | Essencial 40% · Fundador 8% · Anual 15% · Acompanhado 27% · Premium 10% | Estimativa (pesquisa de preços 4.2) |
| Custos fixos | **R$ 4.173/mês**: ferramentas R$ 673, contador R$ 600, local R$ 800, uniformes R$ 300, marketing fixo R$ 1.500, seguro e jurídico R$ 300 | Estimativas, exceto os preços de Supabase e Vercel |
| Eduardo | Horas a R$ 150 + **10% do resultado (SCP)**, teto de R$ 10 mil/mês, sem fixo | Minuta da SCP |

---

## 3. Quanto sobra por aluno (Presumido 2026, valores por mês)

| Plano | Preço | Sobra pelo site | Após aquisição (CAC) | Após fixos (300 alunos) | Sobra pela loja | Loja após CAC |
|---|---|---|---|---|---|---|
| Essencial | 49,90 | **34,77** | 19,77 | 5,86 | 29,27 | 14,27 |
| Fundador | 39,90 | 26,61 | 17,61 | 3,70 | 22,40 | 13,40 |
| Anual | 33,25 | 22,05 | 18,30 | 4,39 | 17,83 | 14,08 |
| Acompanhado R$ 119 | 119 | 40,30 | 28,30 | 14,39 | 25,88 | 13,88 |
| **Acompanhado R$ 149** | 149 | **64,77** | 52,77 | 38,86 | 46,48 | 34,48 |
| Premium R$ 249 | 249 | 43,43 | 34,43 | 20,52 | 12,23 | **3,23** |
| **Premium R$ 349** | 349 | **125,00** | 116,00 | 102,09 | 80,90 | 71,90 |

Como ler a tabela:
- **Sobra** = preço − impostos (16,33%) − Asaas − equipe − WhatsApp.
- "Após fixos" rateia os R$ 4.173 entre 300 alunos, ou R$ 13,91 por aluno.
- A SCP do Eduardo (10%) sai depois, do resultado final.

**Leitura:** o Essencial paga os custos fixos, e o dinheiro vem do **Acompanhado a R$ 149** e do **Premium a R$ 349**. No Presumido 2027 (com CBS), o Premium a R$ 249 vendido pela loja fica **negativo** (−R$ 6,52 depois do CAC).

### Hora do formando: quanto dá para pagar (site, Presumido 2026)

| Plano | Sobra com hora a R$ 25 | Sobra com R$ 40 | Sobra com R$ 60 | Hora máxima sem ficar negativo | Hora máxima com 30% de margem |
|---|---|---|---|---|---|
| Acompanhado R$ 149 | 72,27 | 64,77 | 54,77 | R$ 169 | **R$ 80** |
| Premium R$ 349 | 136,25 | 125,00 | 110,00 | R$ 207 | **R$ 67** |
| Acompanhado R$ 119 | 47,80 | 40,30 | 30,30 | R$ 121 | R$ 49 |
| Premium R$ 249 | 54,68 | 43,43 | 28,43 | R$ 98 | **negativo** |

Com os preços novos, **dá para pagar até R$ 60/h ao formando** e ainda ficar acima de 30% de margem de contribuição. Recomendação para começar: **R$ 40/h**, subindo para R$ 50 a R$ 60 por desempenho.

---

## 4. Regime tributário

### 4.1 Comparação (aba Regimes; margem operacional de 30% antes de tributos)

| Faturamento/mês | Simples V (só ref.) | **Presumido 2026** | Real 2026 | Presumido 2027 | Real 2027 |
|---|---|---|---|---|---|
| R$ 10 mil | 15,5% | **16,3%** | 23,0% | 20,2% | 22,7% |
| R$ 30 mil | 16,8% | **16,3%** | 19,0% | 20,2% | 18,8% |
| R$ 60 mil | 18,1% | **16,3%** | 18,0% | 20,2% | 17,8% |
| R$ 100 mil | 19,1% | **17,5%** | 17,6% | 21,4% | 17,3% |

O Real inclui R$ 600 por mês a mais de contador. O Simples no Anexo III daria de 6% a 13%, mas pede folha igual ou maior que 28% da receita e é vedado à G3.

**Resultado líquido da empresa em cada regime (aba Mensal, mesmos alunos):**

| Alunos | Presumido 26 | Real 26 | Presumido 27 | Real 27 |
|---|---|---|---|---|
| 150 | **1.362** | 992 | 816 | **1.024** |
| 300 | **6.479** | 5.249 | **5.388** | 5.312 |
| 600 | **16.715** | 13.751 | **14.531** | 13.861 |

### 4.2 Recomendação

1. **Dez/2026: Lucro Presumido.** A G3 já está nele, a opção vale para o ano todo e o Presumido ganha em todos os níveis. A carga é de 16,33%: PIS 0,65%, COFINS 3%, IRPJ 4,8%, CSLL 2,88% e ISS 5%.
2. **2027: manter o Presumido como base e fazer a simulação da G3 inteira em janeiro.** A opção é feita no primeiro pagamento do ano e não volta atrás. Com a CBS (~8,8%, não cumulativa) no lugar do PIS/COFINS cumulativo de 3,65%:
   - o Presumido só compensa se o lucro (depois de CBS e ISS) passar de cerca de **32% da receita**, o que equivale a uma margem operacional de ~45% antes de tributos;
   - **o Lucro Real fica melhor** se a G3 tiver prejuízo, margem baixa ou crescimento com muito marketing (fase de 50 a 150 alunos).
3. **Ponto de virada:** o adicional de 10% do IRPJ começa quando o lucro presumido da G3 **inteira** passa de R$ 20 mil por mês, o que equivale a uma receita acima de ~R$ 62,5 mil por mês. Além disso, a LC 224/2025 aumenta a presunção em 10% sobre a receita anual **acima de R$ 5 milhões**. Se a G3 tiver outras receitas, as duas coisas chegam antes.
4. **CNAE:**
   - **9313-1/00 (atividades de condicionamento físico)** é o que cabe para a prescrição e o acompanhamento de treino.
   - 8599-6/04 (treinamento profissional e gerencial) **não** cabe, porque é para empresas e profissionais.
   - 8650-0/04 (fisioterapia) **não** cabe, porque é atividade de saúde regulamentada.
   - Secundários: 8591-1/00 (ensino de esportes) e 6319-4/00 (portal e conteúdo).
   - Para o ISS, o item é o **6.04** da LC 116.
5. **Reforma tributária:**
   - Em 2026 há só o teste (CBS 0,9% e IBS 0,1%, compensáveis, sem custo prático).
   - Em 2027 entra a CBS e acabam PIS e COFINS.
   - O ISS só começa a cair em 2029.
   - A LC 214, art. 127, dá redução de 30% para profissionais de educação física, mas para uma LTDA de sócia PJ **provavelmente não se aplica**. A planilha usa 0%; trocar para 30% só se o contador confirmar.
6. **E-book (plano 8.4):** livro é imune. No Presumido, a receita do e-book fica fora do ISS e tem PIS/COFINS zero, mas **ainda paga IRPJ e CSLL** (presunção própria). Isso é melhor que no Simples. A venda é separada, com nota própria.

---

## 5. Meios de pagamento

| Opção | Cartão (por R$ 100) | Pix | Observação |
|---|---|---|---|
| **Asaas (em uso)** | 2,99% + R$ 0,49 = **R$ 3,48** | R$ 1,99 fixo (R$ 0,99 nos 3 primeiros meses) | Assinatura, Pix automático e nota fiscal integrada. Cartão em 32 dias; antecipar custa 1,25% ao mês. Parcelado de 7 a 12x: 3,49% |
| Stripe Brasil | 3,99% + R$ 0,39 = R$ 4,38 | 1,19% (por convite) | **Não confirmado** na página oficial |
| Mercado Pago | depende do prazo de recebimento | ~0,99% | **Não confirmado** para assinaturas |

**Recomendação:**
- Ficar no Asaas.
- Empurrar o **Pix** no Anual: R$ 1,99 por ano contra R$ 12,42 no cartão.
- **Não antecipar** recebíveis enquanto houver caixa.
- Não parcelar o Anual em 12x sem rever a taxa de 3,49%.

---

## 6. Lojas de aplicativo (Apple e Google)

| Item | Situação |
|---|---|
| **Apple no Brasil** (desde 18/06/2026, acordo com o CADE) | Compra dentro do app: 21% + 5% de processamento (26%), ou **10% + 5% = 15%** para pequena empresa e assinaturas. Link para pagar fora: 15% (há fonte que cita 10%; não confirmado). Distribuição fora da App Store: 5%. Vale no iOS 26.5 em diante |
| **Google Play** | 15% em assinaturas é a regra conhecida. Taxas novas para o Brasil **ainda não divulgadas** (MobileTime, mar/2026) |

**Dá para vender só pelo site e o app da loja só fazer login?**
- **Google:** sim. O Google aceita app "só de consumo", que não vende nada nem mostra preço ou link de compra.
- **Apple:** é arriscado.
  - A regra 3.1.3(b), de serviços em várias plataformas, deixa acessar o que foi comprado no site **desde que a mesma assinatura também esteja à venda dentro do app**.
  - A exceção de "app leitor" (revista, música, vídeo) não cobre treino.
  - A exceção 3.1.3(d), de serviço pessoa a pessoa em tempo real, cobre só a **videochamada 1:1 do Premium**, não o Acompanhado por chat.
- **Riscos:**
  - rejeição na revisão;
  - remoção do app;
  - o app não pode citar preço nem "assine no site" sem usar o link com comissão.
- **Recomendação:**
  1. Vender **pelo site** (o funil do Instagram já leva para lá).
  2. No iPhone, oferecer também a compra no app (15%), com **preço até 17,6% maior** para empatar a comissão (permitido).
  3. Nunca vender Fundador e Anual pela loja.
  4. No Android, app só de login.
- O link externo da Apple no Brasil (15%) **não economiza nada** em relação à compra no app (10% + 5%) e ainda soma a taxa do Asaas.

---

## 7. Custos de estrutura e ferramentas (R$/mês)

| Item | R$/mês | Status |
|---|---|---|
| Supabase Pro (US$ 25) | 140 | Confirmado (pricing 2026). Uso extra cobra à parte |
| Vercel Pro (US$ 20 por usuário) | 112 | Confirmado |
| Vídeos (Bunny) | 84 | Estimativa |
| E-mail (Resend + caixa) | 140 | Estimativa |
| Domínios | 25 | Estimativa |
| Apple Developer (US$ 99/ano) | 46 | Valor conhecido, não reconfirmado |
| Google Play (US$ 25 uma vez, rateado em 24 meses) | 6 | Valor conhecido, não reconfirmado |
| Canva + ManyChat | 120 | Estimativa |
| WhatsApp: plataforma/BSP | 0 | Cloud API direta (com BSP, R$ 100 a 400) |
| Contador (parte da DEGRAU) | 600 | Estimativa; +R$ 600 se for Lucro Real |
| Local de gravação | 800 | Estimativa |
| Uniformes (R$ 3.600 em 12 meses) | 300 | Estimativa |
| Marketing fixo (fora o CAC) | 1.500 | Plano 8.1 |
| Seguro RC + jurídico/LGPD | 300 | Estimativa |
| **Total** | **R$ 4.173** | |

O câmbio usado é R$ 5,60 por dólar, já com o IOF de 3,5% do cartão internacional.

---

## 8. Marketing: CAC e cancelamento

- **CAC:** não há dado público confiável de "app de treino no Brasil". Referências:
  - CPM do Meta no Brasil: ~US$ 3,46 (SuperAds, 2025-26);
  - custo por lead de academia: R$ 50 a 200 (Rework, citando WordStream 2024; dado antigo);
  - custo por lead em Health & Fitness, sem recorte por país: US$ 52,98.
- **Premissa: R$ 150 por aluno pagante (estimativa).** Na conta mensal, o CAC repõe só quem cancela, ou seja, CAC × cancelamento. Crescer custa mais. Por exemplo, ir de 150 para 300 alunos em 3 meses pede cerca de R$ 22,5 mil em anúncios, que **não estão no resultado acima**.
- **Cancelamento:** a RevenueCat (2025) mostra que plano mensal caro retém só ~6,7% em 12 meses, contra até 36% no anual barato. Quase 30% dos anuais cancelam a renovação no 1º mês. A meta do plano (menos de 10% → 6% ao mês) é razoável para quem tem acompanhamento humano. **Medir e rever em mar/2027.**

---

## 9. Ganha-ganha

| Parte | O que ganha (cenário de 300 alunos) |
|---|---|
| **Aluno** | No Acompanhado (R$ 149) recebe ~60 min de gente por mês: formando, Eduardo e dúvidas em 24h. Paga **~R$ 149 por hora de atenção**, contra R$ 80 a R$ 175 por sessão de personal (Freela sem Crise). No Premium (R$ 349), 2h por mês, ~R$ 175 por hora, com chamada 1:1 com o responsável técnico. Nada de promessa de quilos ou prazo; dieta é do nutricionista |
| **Eduardo** | R$ 6.345 em horas + R$ 720 de SCP = **R$ 7.065 por mês**, ou **R$ 167 por hora efetiva**, acima dos R$ 150. A 600 alunos: R$ 14,5 mil (R$ 172/h), mas **passa da capacidade** de 60 h/mês. Será preciso subir o preço, limitar vagas ou dividir com um segundo CREF |
| **Formandos** | R$ 2.520 por mês (63 h a R$ 40), com supervisão e experiência que conta como estágio |
| **Atendimento** | R$ 1.260 por mês (42 h a R$ 30) |
| **Empresa (G3)** | R$ 6.479 por mês (21% da receita), depois de tudo e da SCP |
| **Governo** | R$ 5.059 por mês em tributos |

Todos os planos ficam positivos pelo site. A única parte negativa é a empresa abaixo de ~111 alunos, que é o investimento da fase inicial.

---

## 10. Preço mínimo (aba Preço mínimo, Presumido 2026)

| Plano | Piso para nunca ficar negativo (com fixos e CAC, 300 alunos): site | Piso: loja | Preço para 30% de margem (só variáveis): site | Recomendação |
|---|---|---|---|---|
| Essencial | R$ 42,72 | R$ 49,38 | R$ 11,52 | **Manter R$ 49,90** |
| Fundador | R$ 35,37 | R$ 40,64 | R$ 11,52 | Manter R$ 39,90, **só pelo site**, 50 vagas |
| Anual | R$ 27,87/mês (R$ 334/ano) | R$ 33,00 | R$ 9,85 | Manter R$ 399, **só pelo site, no Pix** |
| Acompanhado | R$ 101,36 | R$ 119,05 | R$ 110,09 | **R$ 149** (trimestral a partir de R$ 387 = R$ 129/mês) |
| Premium | R$ 223,85 | R$ 264,56 | R$ 309,63 | **R$ 349**, 10 vagas por turma |

Para 30% de margem **incluindo** os custos fixos e o CAC a 300 alunos, o preço teria de ser R$ 68 (Essencial), R$ 160 (Acompanhado) e R$ 354 (Premium). Com ~600 alunos, o rateio dos fixos cai pela metade e os preços recomendados chegam perto dessa meta.

---

## 11. Riscos e alertas

1. **Capacidade do Eduardo:** a 600 alunos ele precisaria de 85 h/mês. É preciso limitar as vagas do Premium (6 turmas) ou trazer um segundo profissional com CREF.
2. **Formando como estagiário:** exige termo com a faculdade, seguro, supervisão e limite de horas (Lei 11.788). Se virar CLT, os encargos (~70%) comem a margem. Revisar com advogado.
3. **Fundador:** 8% da mistura passa das 50 vagas acima de 625 alunos. Não reabrir.
4. **WhatsApp:** usar mensagens de **marketing** com moderação (R$ 0,32 cada, 9 vezes a de serviço).
5. **Crescer custa caixa:** o CAC das novas vendas não está no resultado do mês. É preciso reservar caixa para os anúncios de fevereiro a maio de 2027.

---

## 12. O que o contador precisa confirmar

1. **ISS de Joinville no item 6.04** (2%, 3% ou 5%) e se o serviço on-line entra no 6.04 ou no 8.02. Isso muda a sobra em 2 a 3 pontos da receita.
2. **Receita e lucro presumido da G3 inteira em 2027.** Disso dependem o adicional do IRPJ (acima de R$ 20 mil de lucro presumido por mês), a LC 224/2025 (acima de R$ 5 milhões por ano) e a **escolha entre Presumido e Real em janeiro de 2027**. Também conta o custo extra de contabilidade no Real.
3. **CBS em 2027:** alíquota efetiva, créditos possíveis (ferramentas, Meta Ads, comissão de loja, local) e se a **redução de 30% para educação física** (LC 214, art. 127) vale para a G3.
4. **Forma de pagar a equipe e retenções:**
   - Eduardo: SCP (10%) mais horas por nota ou RPA, sem risco de "remuneração disfarçada";
   - formandos: estágio ou PJ;
   - pessoa do atendimento;
   - retenções de IR, CSRF e ISS nas notas.
5. **Receita de app de loja e e-book:**
   - se a base dos tributos é o preço cheio ou o líquido da comissão da Apple e do Google;
   - como emitir nota para quem compra pela loja;
   - tratamento do e-book (imune) dentro do Presumido.

---

## Fontes (consultadas em 30/11/2026)

- **Simples Nacional, tabelas 2026 (LC 123/LC 155):**
  - [Agilize, tabela 2026](https://agilize.com.br/artigos/tabela-anexos-simples-nacional-2026/)
  - [Agilize, Anexo III e Fator R](https://agilize.com.br/blog/gestao-fiscal/anexo-iii-fator-r-6-de-imposto/)
  - [Receita Federal, histórico dos anexos](https://www8.receita.fazenda.gov.br/SimplesNacional/Arquivos/manual/Anexos_LC%20123_Evolucao_Historica.pdf)
- **CNAE 9313-1/00, Anexo III ou V pelo Fator R:** [contabilidade.com](https://contabilidade.com/blog/cnae-9313100-atividades-de-condicionamento-fisico-simples-nacional-fator-r-e-abertura-de-empresa/)
- **Lucro Presumido (32%, 11,33% + ISS):** [Contabeis](https://www.contabeis.com.br/artigos/7983/como-uma-empresa-de-servico-calcula-o-lucro-presumido/), [Contabilizei](https://www.contabilizei.com.br/contabilidade-online/lucro-presumido/)
- **LC 224/2025 (+10% na presunção acima de R$ 5 milhões):**
  - [Conjur, 07/01/2026](https://www.conjur.com.br/2026-jan-07/a-lei-complementar-no-224-2025-e-o-esvaziamento-progressivo-do-lucro-presumido/)
  - [Contabeis](https://www.contabeis.com.br/noticias/75261/lucro-presumido-tera-aumento-de-10-na-base-do-irpj-e-csll-em-2026/)
- **LC 214/2025, art. 127 (redução de 30%, educação física):** [Estratégia](https://www.estrategiaconcursos.com.br/blog/reducao-30-ibs-cbs/), [texto do art. 127](https://modeloinicial.com.br/lei/LCP-214-2025/lei-complementar-214/art-127). A CBS de ~8,8% em 2027 é estimativa de mercado e **não foi confirmada** nesta pesquisa.
- **ISS de Joinville:**
  - [LC 155/2003](https://leismunicipais.com.br/a1/sc/j/joinville/lei-complementar/2003/16/155/lei-complementar-n-155-2003-dispoe-acerca-do-imposto-sobre-servicos-de-qualquer-natureza-issqn-e-sua-lista-de-incidencias-e-da-outras-providencias-2020-12-18-versao-compilada)
  - [tabela contabilidade.com](https://contabilidade.com/tabela-iss/sul/joinville-sc/)
  - A alíquota do 6.04 **não foi confirmada**.
- **Asaas:** [preços e taxas](https://www.asaas.com/precos-e-taxas), [blog](https://blog.asaas.com/taxas-asaas/)
- **Stripe e Mercado Pago:** [quasa.io, out/2026](https://quasa.io/pt/media/stripe-ou-mercado-pago-o-prazo-de-recebimento-vira-parte-da-taxa) (não confirmado nas páginas oficiais)
- **Apple no Brasil:**
  - [Apple Newsroom, 06/2026](https://www.apple.com/newsroom/2026/06/apple-announces-changes-to-ios-in-brazil/)
  - [9to5Mac, 18/06/2026](https://9to5mac.com/2026/06/18/apple-announces-major-app-store-changes-for-brazil-including-alternative-app-marketplaces/)
  - [MacMagazine, 23/12/2025](https://macmagazine.com.br/post/2025/12/23/apple-permitira-compras-externas-e-lojas-alternativas-a-app-store-no-brasil/)
  - [devoria (link externo 15%/10%)](https://devoria.fr/en/blog/app-store-brazil-alternative-payments-commissions)
- **Regra 3.1.3(d) da Apple:** [Conduct Atlas](https://conductatlas.com/platform/apple/apple-app-store-review-guidelines/provision/CA-P-018931/person-to-person-real-time-services-may-use-alternative-payment/), [fórum Apple](https://developer.apple.com/forums/thread/723322)
- **Google Play:**
  - [Tecnoblog](https://tecnoblog.net/noticias/em-vitoria-da-epic-games-google-reduz-taxas-da-play-store-veja-como-ficou/)
  - [MobileTime, 04/03/2026](https://www.mobiletime.com.br/noticias/04/03/2026/google-play-fim-monopoli/)
  - Taxa para o Brasil **não confirmada**.
- **WhatsApp Business Platform (preços em R$, out/2026):** [autoatende](https://autoatende.app.br/artigos/whatsapp-preco-oficial-meta), [startmessaging](https://startmessaging.com/br/blog/preco-api-whatsapp-business-brasil-2026), [L5](https://www.l5.com.br/blog/nova-cobranca-do-whatsapp-business-2026/). **Não confirmado** na página oficial da Meta.
- **Supabase e Vercel:** [supabase.com/pricing](https://supabase.com/pricing.md), [vercel.com/pricing](https://vercel.com/pricing)
- **CAC e anúncios:** [SuperAds Brasil](https://www.superads.ai/facebook-ads-costs/cost-per-lead/fitness-training-centers/brazil), [Rework](https://resources.rework.com/pt/libraries/gym-fitness-growth/social-media-ads-fitness-studios), [adsuploader](https://adsuploader.com/pt/blog/facebook-ads-for-gyms)
- **Retenção:** [RevenueCat, State of Subscription Apps 2025](https://www.revenuecat.com/state-of-subscription-apps-2025/)
- **Preço de personal:** [Freela sem Crise](https://www.freelasemcrise.com.br/quanto-cobrar/personal-trainer) (via `PESQUISA-PRECOS-2026-11.md`)

**Limitações:**
- A leitura direta de páginas (WebFetch) foi bloqueada pela rede do ambiente, por exemplo em buscadorncm.com.br. Os valores vieram de trechos de busca.
- Tempos por aluno, CAC, custos de estrutura e mistura de planos são **estimativas** e devem ser trocados pelos números reais nos primeiros 90 dias.
