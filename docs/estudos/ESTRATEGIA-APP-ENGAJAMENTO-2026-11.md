# DEGRAU · estratégia do app: estímulo, treino guiado e relógios

Proposta de 30/11/2026, a pedido do Rubens. Status: **proposta**, ainda sem aprovação. As mensagens e as regras que falam de treino passam pelo responsável técnico (Eduardo Geremias Lopes, CREF3/SC 009244).

## A ideia em uma frase
O app tem que puxar a pessoa de volta todo dia de treino, guiar o treino do começo ao fim com estímulo visual e sonoro, e comemorar cada degrau. A assinatura segura quem **treina**, não quem só pagou.

## Princípios (valem para tudo abaixo)
- **Constância vale mais que intensidade.** O estímulo é de amigo treinador: convida, não cobra e não culpa.
- **Nunca prometer quilos nem prazo**, e nunca falar de dieta.
- **No máximo 1 mensagem por dia**, nunca entre 21h e 7h, e para desligar basta 1 toque.
- **Dado de saúde é sensível (LGPD).** Ligar relógio ou saúde do celular pede um consentimento próprio, separado, que pode ser desfeito.
- **Toda regra fica no painel**, em "Regras do método", e o Eduardo aprova antes de valer.

## Fase 1 · já no app web, sem depender das lojas (dezembro e janeiro)
O app atual instala pela tela do celular. Dá para fazer quase tudo agora.

### 1. Modo treino guiado (o "play")
- Um botão **▶ Começar treino** abre o treino em tela cheia, com o exercício atual em letra grande, o vídeo, a série atual ("série 2 de 3") e as repetições.
- **Cronômetro com contagem regressiva visível**, para o trabalho e para o descanso. Nos últimos 3 segundos aparecem um bip, a vibração e a voz: "3, 2, 1, vai".
- **A tela não apaga durante o treino**, porque o navegador permite segurar a tela ligada.
- Toque grande para "feito", com registro automático das séries. Ao fim, a escala de esforço e "Treino concluído".
- **iPad e tablet:** em pé ou deitado, com o layout grande para ver de longe, encostado na parede ou no chão. Também dá para espelhar na TV pelo AirPlay ou pelo Chromecast, sem nada extra.
- Usa o que já existe: o cronômetro de descanso, a escala de esforço e o registro em `sessoes`.

### 2. Estímulos (notificação, e-mail e WhatsApp)
| Quando | Mensagem (exemplo, a aprovar) |
|---|---|
| Dia de treino, no horário que a pessoa escolheu | "Treino A de hoje: 30 min. Bora subir mais um degrau?" |
| 2 dias de treino sem abrir o app | "Tudo bem por aí? Um treino curto de 20 min já conta." |
| Domingo à noite | "1 minuto de check-in para a gente ajustar sua semana." |
| Faltam 2 treinos para fechar 80% do ciclo | "Faltam 2 treinos para você poder subir de degrau." |
| Marcos: 1º treino, 3 semanas seguidas, ciclo completo, subiu de degrau | Comemoração e, quando sobe de degrau, aviso da camiseta de conquista |

- **Canais, nesta ordem:**
  - notificação do app: gratuita; no iPhone, só depois que o app está na tela de início (iOS 16.4 ou mais novo);
  - e-mail;
  - WhatsApp, quando a API oficial da Meta estiver contratada. Usa só modelos de utilidade, com o aceite da pessoa.
- **Como roda:**
  - uma tabela de regras de estímulo e uma função agendada no banco;
  - um registro de cada envio, que evita repetir mensagem;
  - as preferências do aluno: horário, canais e silêncio.

### 3. Conquistas visuais
- **Na escada animada:** o degrau atual, a sequência de semanas 🔥 e os selos (1º treino, 10 treinos, ciclo completo, Degrau 2…).
- **Ao subir de degrau:** tela de comemoração e pedido da camiseta de conquista, que já foi decidida.

### 4. Medir, para saber se está funcionando
- **O funil:** recebeu o estímulo, abriu, começou, concluiu e registrou.
- **Fidelidade:** retenção no 1º, no 7º e no 30º dia, e o percentual de treinos feitos no ciclo.
- **Saídas e retornos:** cancelamentos e "voltou depois do estímulo".
- **Onde ver:** tudo no painel, para ajustar texto e horário pelos dados.

**Esforço estimado:** de 2 a 3 semanas. O modo treino guiado e as notificações ficam prontos antes do Desafio Sobe 21 (04/01).

## Fase 2 · apps nas lojas e relógios (a partir de março de 2027, com as contas da PJ)
**Caminho recomendado:** embrulhar o app atual num app nativo (Capacitor). Assim um código só serve para o iPhone, o Android e o iPad, e cada um ganha só as partes nativas que precisa. É mais rápido e barato que refazer do zero.

| Peça | O que faz | Observação |
|---|---|---|
| Notificação nativa | Mais confiável que a do navegador, inclusive no iPhone | Vem junto com o app da loja |
| **Apple Watch** (app companheiro) | Mostra o treino do dia; dá o play no relógio; contagem regressiva com toque no pulso; frequência cardíaca; grava o treino no Saúde do iPhone | O mais pedido pelo público premium. Precisa de um app próprio para o relógio |
| Live Activity / Dynamic Island | Cronômetro do descanso na tela bloqueada do iPhone | Estímulo visual sem abrir o app |
| **Android e Wear OS** (Health Connect) | Grava os treinos e lê passos e batimentos, com permissão | Cobre Samsung, Pixel e outros relógios Android |
| **Garmin** | Envia o treino estruturado ao relógio; lê a atividade feita | Pede cadastro e aprovação no programa de parceiros da Garmin. Fica por último |
| iPad | O mesmo app em tela grande | Já sai do mesmo código |

**Ordem sugerida, de mais pessoas atingidas para menos:**
1. App da loja com notificação nativa e Saúde do iPhone e Health Connect.
2. Apple Watch e Live Activity.
3. Wear OS.
4. Garmin.

**Esforço estimado:**
| Peça | Tempo |
|---|---|
| App nas lojas | 2 a 3 semanas |
| Apple Watch | 4 a 6 semanas |
| Garmin | 3 a 4 semanas, mais o prazo de aprovação deles |

**Venda:** continua pelo site. Na loja da Apple, a compra dentro do app é opcional, mas tem que existir, e lá o preço pode ser maior, porque a Apple cobra 15%. Os detalhes estão no estudo de viabilidade.

## O olhar de cada especialista
- **Educação física (Eduardo):** os textos dos estímulos, o cronômetro de cada exercício (tempo e descanso), os sinais de alerta e os limites (dor, tontura, nada de forçar sequência). O relógio mede, mas não diagnostica.
- **Produto e engenharia:** a Fase 1 aproveita o app e o banco atuais. Na Fase 2, um código só para iPhone, Android e iPad, e apps próprios só para os relógios.
- **Marketing e retenção:** o estímulo é o que segura a assinatura. Mensagem curta, no horário da pessoa e comemorando a evolução. Medir e testar versões.
- **Jurídico e LGPD:** consentimento separado para notificação, WhatsApp e dados do relógio. Política de privacidade atualizada antes de ligar os relógios. Apagar os dados do relógio quando a pessoa desligar.
- **Financeiro:**
  - notificação e e-mail custam quase nada;
  - o WhatsApp cobra por mensagem e já está no estudo de viabilidade;
  - os apps dos relógios são investimento de 2027, depois da validação da Fase 1;
  - as contas das lojas custam US$ 99 por ano na Apple e US$ 25 uma única vez no Google.

## Decisões que o Rubens precisa tomar
1. Aprovar o início da Fase 1: modo treino guiado, notificações e conquistas.
2. O Eduardo aprovar os textos dos estímulos e os tempos do cronômetro.
3. Abrir as contas da Apple e do Google em nome da PJ, com o número D-U-N-S.
4. Confirmar a ordem da Fase 2: Apple Watch primeiro e Garmin por último.
