# DEGRAU · Pendências (atualizado em 01/12/2026)

> **Decisão de 29/11/2026:** crescer em etapas. Agora é a **Etapa 1 (lançamento B2C em 12/12)**. As novas receitas (DEGRAU Pro, academias parceiras, corporativo) entram depois, conforme o negócio andar; ver `docs/NOVAS-RECEITAS-2027.md`.

## Assinaturas da marca (decisão do Rubens em 01/12/2026)
A marca tem duas assinaturas, usadas de forma alternada: **"Treino que sobe com você."** e **"um por vez."**. A hashtag #UmPorVez continua. A camiseta não leva nenhuma das duas, só o símbolo e o nome DEGRAU.
- Onde está cada uma hoje: no site, o título e o fecho usam "Treino que sobe com você." e o parágrafo do topo fecha com "Um por vez."; nas artes novas o rodapé sai com "Treino que sobe com você."; as artes e os vídeos já prontos seguem com "um por vez.".
- [ ] **Logo em vetor com "um por vez."**: a pasta `site/conteudo/marca/dtf/vetor/` só tem a versão com "Treino que sobe com você." (`*-slogan_*`). Gerar também a versão com "um por vez.", se for usar em impressão.
- [ ] **`scripts/traduzir_site.py` está desatualizado**: rodar hoje desfaz traduções feitas à mão e tira espanhol e italiano do seletor. A troca foi feita direto nas páginas traduzidas. Atualizar o script ou aposentar.

## Canva (pasta "DEGRAU – Kit visual") · atualizar quando houver créditos de IA
- [ ] **Guia de marca**: trocar o lema "Um degrau por vez." pelas duas assinaturas, **"Treino que sobe com você."** e **"um por vez."** (capa e slide do logo).
- [ ] **Logo**: incluir a assinatura embaixo do nome ("Treino que sobe com você." ou "um por vez."). Os arquivos com a primeira em vetor estão em `site/conteudo/marca/dtf/vetor/` (`*-slogan_*`).
- [ ] **Guia de marca**: incluir "onde você estiver: casa, academia, hotel, parque" no conceito.
- [ ] **6 modelos de post**: trocar "Casa ou academia" por "Casa, academia ou hotel" e a data do desafio/abertura (abertura 12/12 às 9h; desafio 04/01).
- [ ] **Carrossel "5 erros"**: conferir data e chamada final.
- [ ] Gerar as 3 peças que faltaram por falta de crédito: **modelos de Stories**, **capas dos destaques** e **capa de Reels** (hoje existem versões feitas fora do Canva em degrau.fit/conteudo).
- [ ] Cadastrar o **Brand Kit** no Canva (verde-limão #C8F135, grafite #15171C, off-white #F5F5F0, Archivo Black + Inter, logo).
- [x] Vídeos com personagens para os Reels 🎥 (feitos em 30/11; falta a aprovação do Eduardo, ver abaixo).

## Até 09/12 (reunião de decisão)
- [ ] Eduardo cria conta, entra como Técnico e aprova as planilhas do Degrau 1.
- [ ] Contador: CNAEs, regime, CREF da G3 e NFS-e.
- [x] Asaas de verdade no CNPJ da G3 e zerar os dados de teste (01/12: chave de produção, conta G3 aprovada, banco zerado).
- [ ] Asaas: criar cobrança pela API em produção dá erro 500 "erro desconhecido" (chamado aberto em 01/12). Sem isso o aluno não assina pelo app.
- [ ] Asaas: webhook ativo, mas não envia nenhum evento (Logs de Webhooks vazio). Até resolver, a consulta `asaas-sync` lê o Asaas a cada 5 minutos.
- [ ] Asaas: conta bancária da G3 pendente de aprovação.
- [ ] Termos e privacidade: preencher razão social, CNPJ, endereço, e-mails e DPO; revisão do advogado.
- [ ] Supabase: Site URL = https://degrau.fit e Redirect URLs = https://degrau.fit/**.
- [ ] E-mail @degrau.fit (Google Workspace, código TXT).
- [ ] Gravação dos Reels de exercício (R1 a R7) até 20/12.
- [x] Acesso grátis automático do Desafio Sobe 21 (04/01 a 24/01; inscrição até 10/01, no app ou pela lista). Feito em 29/11.

## Vídeos com IA (Canva, modelo H3 Max) · montagem automática desde 30/11
- [x] Clipes baixados e com a identidade DEGRAU aplicada automaticamente (`scripts/marca_video.py`: selo, título, trilha própria e cartão final).
- [x] Pessoas bonitas e atléticas, com a roupa da Coleção 01 e a placa DEGRAU na academia. Modelo fixa da marca em `site/conteudo/marca/modelo-aluna-1.jpg` (fictícia).
- [x] Conferência quadro a quadro antes de publicar (cortar emendas com salto de posição).
- [x] Semana 30/11 a 07/12: corda naval, kettlebell e hotel. Semana da abertura: agachamento e flexão em 3 níveis (`scripts/gerar_semana_0712.py`).
- [ ] Eduardo aprova a execução de cada vídeo e o carrossel de aquecimento antes de postar.
- [ ] Ao postar, ligar o rótulo "Informações de IA" no Instagram.
- [ ] Corda naval como fundo animado do topo do site; kettlebell e hotel nas seções do site.
