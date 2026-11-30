# DEGRAU Pro · piloto com o Eduardo (proposta, 30/11/2026)

Pedido do Rubens: abrir para o Eduardo, como primeiro "personal" da plataforma, cadastrar os alunos presenciais dele, registrar o que dá em cada aula (musculação, Muay Thai, boxe, HIIT, funcional e outras) e acompanhar a avaliação e a evolução. O aluno acompanha tudo pelo app. A base serve, depois, para vender personal com os profissionais que o Eduardo capacitar.

Esta proposta é a primeira etapa do **DEGRAU Pro**, já previsto em `docs/NOVAS-RECEITAS-2027.md` (piloto em jan/27, cobrança a partir de abr/27). Não é um projeto novo: reaproveita o que já existe (plano presencial, `treinador_id` do aluno, check-in, alertas, painel e Asaas).

## O que o personal faz (Eduardo primeiro)
1. **Cadastra o aluno, ou convida pelo link:**
   - o aluno cria a conta no app e já fica vinculado a ele;
   - o aluno presencial que se cadastra hoje já cai para validação dele.
2. **Registra a aula** em 30 segundos pelo celular:
   - data e duração;
   - **modalidade:** musculação, Muay Thai, boxe, HIIT, funcional, mobilidade, corrida ou outra;
   - se foi individual ou turma, e quem estava;
   - **o que foi feito**, por blocos:
     - exercícios da biblioteca, com séries, repetições e carga;
     - **rounds** (ex.: 5 × 3 min de sombra, 1 min de pausa);
     - **intervalos** (ex.: HIIT 40 s / 20 s × 8);
     - texto livre (ex.: "combinações jab-direto-cruzado, defesa de chute baixo");
   - **esforço da aula** (0 a 10), por aluno;
   - observações (dor, evolução, o que corrigir).
3. **Monta o treino** do aluno para os dias sem aula: usa o mesmo editor de treino do Técnico e a biblioteca de exercícios. O personal responde pelo treino dos alunos dele, com o CREF dele.
4. **Faz a avaliação:**
   - peso e medidas;
   - bioimpedância por foto, com a leitura automática já planejada;
   - testes físicos simples (flexões em 1 min, prancha, sentar e levantar em 30 s, frequência cardíaca de repouso);
   - fotos opcionais.
   - O app mostra o gráfico da evolução entre uma avaliação e outra.
5. **Vê a turma dele:** quem veio, quem sumiu, alertas de dor e quem está evoluindo.

## O que o aluno vê no app
- Uma aba **"Meu personal"**:
  - as aulas registradas, com o que foi feito;
  - o treino para os dias sem aula;
  - as avaliações e os gráficos de evolução.
- O cronômetro de **rounds e intervalos** no modo treino guiado, que serve para HIIT e luta.
- Check-in e alerta de dor iguais aos de hoje, que vão para o personal dele.

## Regras e cuidados
- **Cada personal só vê os próprios alunos.** A regra é feita no banco, por RLS.
  - O Eduardo, como responsável técnico da DEGRAU, vê o resumo de todos.
  - O administrador vê os números do negócio, não o detalhe de saúde.
- **Consentimento do aluno** para o personal registrar e ver os dados dele (LGPD): dado de saúde e de avaliação é sensível.
- **Lutas (Muay Thai e boxe):** confirmar com o jurídico o enquadramento no CREF. O Eduardo, com CREF, pode dar. Para instrutor de luta sem CREF, a regra é outra.
- **Sem promessa de resultado e sem dieta**, como em toda a DEGRAU.

## Como isso vira negócio
- **Piloto com o Eduardo e os alunos dele, de dezembro a janeiro:** gera histórico real de evolução e prova de valor.
- **Fevereiro em diante:** os personais que o Eduardo capacitar ("Treinador DEGRAU") entram no Pro. A tabela de preços já está no plano: grátis até 3 alunos, R$ 49 até 30, R$ 89 ilimitado.
- **"Sessões com personal":** o aluno paga pelo app e o personal recebe pela sessão, com o modelo já descrito no plano de novas receitas.
- **Os dados agregados e anônimos de evolução** viram argumento de venda para academias e empresas.

## Ordem sugerida de construção
| Ordem | Entrega | Tempo |
|---|---|---|
| 1 | Editor de treino para o Técnico/personal, com versão, registro e a biblioteca com animações | cerca de 1 semana |
| 2 | Papel "personal", vínculo do aluno, convite por link e regra de acesso por personal | 3 a 4 dias |
| 3 | Registro de aula com modalidade, blocos, rounds e intervalos, esforço e turma | cerca de 1 semana |
| 4 | Avaliação física com gráfico de evolução (usa a leitura de laudo por foto quando ela existir) | cerca de 1 semana |
| 5 | Aba "Meu personal" no app do aluno e cronômetro de rounds no treino guiado | 3 a 4 dias |

## Decisões
1. Começar o piloto com o Eduardo agora, sem cobrança, junto com o lançamento.
2. Lista de modalidades da primeira versão: o Eduardo confirma.
3. Consentimento e regras para lutas: passa pelo jurídico.
