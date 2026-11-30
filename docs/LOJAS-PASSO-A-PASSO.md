# DEGRAU · contas das lojas em nome da G3 (passo a passo)

**Decisão do Rubens (30/11/2026):** abrir as contas da Apple e do Google já em nome da **G3 SERVIÇOS DE CARGA LTDA., CNPJ 25.064.723/0001-85**, para ganhar tempo. Quando a alteração contratual for registrada (nova razão social ZZYON DO BRASIL LTDA.), atualizamos o nome na Dun & Bradstreet, na Apple e no Google.

Estes cadastros pedem o responsável legal (Rubens), documento, cartão e aceite de contrato. Por isso precisam ser feitos por ele, não pela automação.

## 1. Número D-U-N-S da G3 (grátis)
1. Entre em **developer.apple.com/enroll/duns-lookup** com o Apple ID que já assinou o contrato de desenvolvedor em 28/11.
2. Procure a G3 pelo nome jurídico e pelo endereço da sede. Se aparecer, anote o número de 9 dígitos.
3. Se não aparecer, clique em "submit your information" e preencha:

| Campo | O que pôr |
|---|---|
| Nome jurídico | G3 SERVIÇOS DE CARGA LTDA. (exatamente como no CNPJ) |
| Endereço | O da sede no cartão CNPJ |
| Telefone | Um telefone da empresa |
| Contato | Rubens, com cargo de administrador |
| Site | degrau.fit (ou o site da empresa) |

4. **Prazo:** a Dun & Bradstreet responde por e-mail em 5 a 30 dias. Guarde o número.

## 2. Apple Developer Program como empresa (US$ 99 por ano)
1. Em **developer.apple.com/programs/enroll**, clique em "Start your enrollment" e escolha **Organization**, não Individual.
2. Preencha:

| Campo | O que pôr |
|---|---|
| Nome jurídico | Igual ao do D-U-N-S |
| D-U-N-S | O número recebido |
| Site | degrau.fit (precisa estar no ar, e já está) |
| E-mail de trabalho | De preferência do domínio da empresa |

   A Apple liga ou manda e-mail para confirmar que você pode assinar pela empresa.
3. **Pagamento:** US$ 99 no cartão. A aprovação sai em 1 a 2 semanas.
4. **Depois da aprovação**, no App Store Connect:
   - assinar o contrato de **Paid Apps**;
   - cadastrar a conta bancária da G3 e os dados fiscais;
   - incluir o Eduardo e a equipe como usuários, se precisar.

## 3. Google Play Console como empresa (US$ 25, uma vez só)
1. Em **play.google.com/console/signup**, escolha **Organização**.
2. Preencha:

| Campo | O que pôr |
|---|---|
| Nome jurídico | G3 SERVIÇOS DE CARGA LTDA. |
| D-U-N-S | O mesmo da Apple |
| Endereço e telefone | Da empresa |
| Site | degrau.fit |
| Contato do desenvolvedor | E-mail e telefone que aparecem na loja |

3. **Pagamento:** US$ 25. O Google verifica a empresa e o documento do responsável em alguns dias.
4. **Depois da aprovação:**
   - configurar o perfil de pagamentos da G3;
   - preencher o formulário "Segurança dos dados";
   - fazer a declaração de app de saúde.

## 4. O que o app precisa para ser publicado
- **Documentos:** política de privacidade e termos completos. Falta o endereço da sede, o encarregado de dados e os e-mails.
- **Conta:** botão de apagar a conta dentro do app.
- **Material da loja:**
  - ícone;
  - prints do iPhone, do iPad e do Android;
  - textos da página do app;
  - classificação etária e de conteúdo.
- **Revisão da Apple:** uma conta de teste para o revisor.
- **Assinatura:** à venda dentro do app no iPhone, e configurada no Google Play se for vender por lá.
- **Montagem:** o app embrulhado com Capacitor, em 3 a 4 semanas, com notificação nativa, Apple Saúde e Health Connect.

## 5. Quando a G3 virar ZZYON DO BRASIL LTDA.
1. Atualizar o nome na Dun & Bradstreet. O número D-U-N-S continua o mesmo.
2. Pedir à Apple a troca do nome jurídico pelo formulário de suporte do programa e mandar o novo contrato social.
3. Atualizar o perfil da organização no Google Play Console.
4. Trocar a razão social na política, nos termos e no Asaas.
