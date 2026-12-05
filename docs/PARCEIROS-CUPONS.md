# DEGRAU · Parceiros e cupons (decisão do Rubens em 05/12/2026)

Influenciadores, atletas e pilotos divulgam a DEGRAU com um cupom próprio. O aluno ganha desconto e o parceiro ganha comissão. A equipe paga por Pix todo mês.

## Regras

| Item | Regra |
|---|---|
| Desconto do aluno | 10% na 1ª cobrança do plano, ou seja, no período contratado: 1 mês (Essencial, Acompanhado, Premium), 6 meses (Semestral), 12 meses (Anual). Na renovação, volta ao preço cheio. |
| Onde não vale | Plano Fundador e Anual em promoção. Não vale para a conta do próprio parceiro (mesma conta, e-mail ou CPF). |
| Uso | Uma vez por pessoa para cada parceiro (CPF embaralhado + parceiro). Cupom pode ter limite de usos. |
| Renovação | No Semestral e no Anual, o aluno aplica o cupom de outro parceiro na aba Conta, nos 30 dias antes do vencimento. A janela do parceiro anterior fecha e a do novo começa. |
| Comissão | 20% do valor pago pelo aluno (antes da taxa do Asaas) nos primeiros 12 meses. 10% no Acompanhado e no Premium. |
| Comissão ajustável | Por parceiro e por cupom. Vale o cupom, depois o parceiro, depois a regra padrão. Teto configurável, hoje 50%. |
| Mudança de percentual | Vale para as próximas cobranças. O que já foi calculado não muda (o percentual fica gravado em cada comissão). Tudo fica no histórico. |
| Liberação | 30 dias depois do pagamento do aluno. Cobre os 7 dias de arrependimento e o prazo do cartão. |
| Reembolso ou contestação | Desconta a comissão daquela cobrança, com o mesmo percentual. |
| Repasse | Dia 10 de cada mês, para quem tem saldo liberado de R$ 50 ou mais e Pix cadastrado. O Pix é feito pela equipe e marcado como pago no painel. Nada de transferência automática. |
| Forma de pagar | Preferir MEI ou empresa, contra nota fiscal. Pessoa física: RPA, com 11% de INSS do parceiro e 20% de INSS da empresa, e imposto conforme a tabela. Confirmar com o contador. |
| Médicos | Fora por enquanto (regras de publicidade do CFM). |

## Onde está cada coisa

- **Banco:**
  - `supabase/migrations/027_plano_na_assinatura.sql`: plano e preço cheio em cada assinatura. As 50 vagas de fundador agora são contadas pelo plano, não pelo valor. Entra o plano Semestral.
  - `028_parceiros_cupons.sql`: parceiros, dados de Pix, cupons, atribuições (quem trouxe quem), regra padrão, teto e histórico.
  - `029_comissoes_repasses.sql`: comissões, repasses, apuração de hora em hora, repasse no dia 10 e os painéis.
- **Cobrança:**
  - `supabase/functions/asaas-assinatura`: confere o cupom e cobra com desconto. Depois devolve o preço cheio para as próximas cobranças. Tem também a ação `cupom_renovacao`.
  - `supabase/functions/asaas-sync`: devolve o preço cheio quando a 1ª cobrança ainda não existia e apura as comissões a cada 5 minutos.
- **Telas:**
  - `site/app.html`: campo de cupom e preço com desconto na hora de assinar. O cupom na renovação fica na aba Conta.
  - `site/app.js`: guarda o `?cupom=` do link por 30 dias.
  - `site/painel.html` → seção **Parceiros e cupons**, só para o papel admin.
  - `site/parceiro.html` → painel do parceiro (degrau.fit/parceiro).

## Como cadastrar um parceiro

1. Painel → Parceiros e cupons → **Novo parceiro**. Preencha e-mail (o login dele), nome, tipo e, se for o caso, uma comissão diferente do padrão.
2. Logo abaixo, crie o **cupom**, por exemplo `PILOTO`. O painel mostra o link: `degrau.fit/?cupom=PILOTO`.
3. Mande ao parceiro o link do cupom e o endereço **degrau.fit/parceiro**. No primeiro acesso, ele cria uma senha com o mesmo e-mail e cadastra o Pix.
4. Assine o contrato do parceiro (minuta em `docs/CONTRATO-PARCEIRO-MINUTA.md`, depende da revisão do jurídico).

## Privacidade

- O parceiro não vê nome, e-mail nem dado nenhum de aluno. Vê só números somados por mês, e meses com menos de 3 assinaturas aparecem como "<3".
- O CPF do aluno fica só no Asaas. No banco da DEGRAU guardamos apenas a versão embaralhada (sha256).
- Dados de Pix e documento do parceiro: só o admin vê completos. O parceiro vê o próprio documento mascarado.

## Antes de ligar em produção

Teste no sandbox do Asaas, com a migração aplicada num banco de teste:

- [ ] Assinar o Essencial com cupom: a 1ª cobrança sai por R$ 44,91 e a assinatura volta para R$ 49,90. Confirmar no Asaas que a cobrança já criada **não** muda junto (`updatePendingPayments: false`).
- [ ] Essencial com teste grátis + cupom: a cobrança do 8º dia sai com desconto e as seguintes cheias.
- [ ] Semestral e Anual com cupom: R$ 224,91 e R$ 404,10.
- [ ] Cupom na renovação do Anual: a cobrança pendente muda para o valor com desconto (`PUT /payments/{id}`), e a janela do parceiro anterior fecha.
- [ ] Pagamento confirmado → comissão "a liberar"; 30 dias depois → "liberada"; reembolso → estorno.
- [ ] Dia 10: o repasse aparece no painel; "Marcar como pago" fecha as comissões.
- [ ] Parceiro tentando usar o próprio cupom: recusado. Mesmo CPF com o mesmo parceiro duas vezes: recusado.
- [ ] Mesma conta com outro CPF digitado e o mesmo parceiro: recusado.
- [ ] Assinar com cupom no teste grátis e cancelar antes de pagar: o uso do cupom é liberado.
- [ ] Dois pedidos de cupom na mesma renovação ao mesmo tempo: só um vale.
- [ ] No Supabase do degrau, Authentication → "Confirm email" ligado. Sem isso, alguém criaria conta com o e-mail do parceiro e veria o painel dele.

**Data para ligar:** depois da abertura de 12/12, para não mexer na cobrança na semana do lançamento.

## Lojas de aplicativo (para quando o app for para a App Store e o Google Play)

- Hoje a venda é pelo site (Asaas) e as regras das lojas não se aplicam.
- Na App Store, a Apple vai exigir a compra dentro do app também, e fica com 15% a 30% de cada venda. Nesse caso, cada parceiro ganha também um código da Apple (Offer Code). O desconto e a comissão por esse canal precisam ser recalculados.
- No Google Play, o app pode só fazer login, desde que não mostre preço nem botão de assinar fora da loja.
- O parceiro sempre divulga o link do site, e não o da loja.
