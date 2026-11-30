# Aparelhos da academia · biblioteca DEGRAU

> **Rascunho para revisão do responsável técnico, Eduardo Geremias Lopes, CREF3/SC 009244.**
> Nada desta lista vai ao app antes da aprovação dele.

Lista de 44 aparelhos e estações comuns nas academias brasileiras. Serve de base para a biblioteca visual do app (desenhos em `site/media/aparelhos/<codigo>.svg`).

Regras da lista:
- Nomes genéricos, em português. Nenhum nome de modelo, marca ou logo de fabricante.
- "Parecido com" diz só o **tipo de linha** que costuma ter aquele aparelho (por exemplo, linha de placas selecionáveis, linha articulada carregada com anilhas). Não promete modelo exato. Cada academia tem o seu, e o app precisa funcionar com qualquer um.
- Desenhos marcados com ✏️ já têm protótipo em SVG (hoje, todos). Prévia em `site/media/aparelhos/index.html`; os desenhos saem de `scripts/gerar_aparelhos.js`.

Legenda dos campos: **Músculos** (principais) · **Regulagens** · **Execução** (3 passos) · **Erro comum** · **Mais fácil / Mais difícil** · **Parecido com**.

---

## Pernas

### Leg press 45° · `leg-press-45` ✏️
- **Músculos:** quadríceps, glúteos; posteriores da coxa como auxiliares.
- **Regulagens:** encosto (inclinação), trava de segurança, posição dos pés na plataforma.
- **Execução:** 1) Costas e quadril bem apoiados, pés na largura do quadril no meio da plataforma. 2) Solte a trava e desça até os joelhos dobrarem perto de 90°, sem tirar o quadril do banco. 3) Empurre a plataforma sem travar os joelhos no final.
- **Erro comum:** descer demais e deixar o quadril "enrolar", tirando a lombar do encosto.
- **Mais fácil:** amplitude menor e carga leve. **Mais difícil:** unilateral (uma perna) ou pausa de 2 s embaixo.
- **Parecido com:** leg press inclinado carregado com anilhas, em trilho.

### Leg press horizontal · `leg-press-horizontal` ✏️
- **Músculos:** quadríceps, glúteos.
- **Regulagens:** distância do banco até a plataforma, encosto, pegadores.
- **Execução:** 1) Ajuste o banco para começar com joelhos perto de 90°. 2) Empurre a plataforma até quase estender as pernas. 3) Volte devagar, sem deixar a carga bater.
- **Erro comum:** joelhos fechando para dentro na hora de empurrar.
- **Mais fácil:** carga leve, pés um pouco mais altos. **Mais difícil:** unilateral.
- **Parecido com:** leg press sentado de placas selecionáveis.

### Agachamento no Smith · `smith-agachamento` ✏️
- **Músculos:** quadríceps, glúteos, posteriores da coxa.
- **Regulagens:** altura dos ganchos, travas de segurança (batentes), posição dos pés.
- **Execução:** 1) Barra no alto das costas, pés um pouco à frente da linha da barra. 2) Gire a barra para soltar e desça mantendo o peito aberto. 3) Suba empurrando o chão com o pé inteiro.
- **Erro comum:** deixar os batentes de segurança baixos demais (ou não usá-los).
- **Mais fácil:** agachar até um banco. **Mais difícil:** pausa embaixo ou pés mais juntos.
- **Parecido com:** barra guiada (Smith) com contrapeso.

### Hack (agachamento guiado) · `hack-agachamento` ✏️
- **Músculos:** quadríceps, glúteos.
- **Regulagens:** trava de segurança, apoio dos ombros, posição dos pés.
- **Execução:** 1) Costas no encosto, ombros sob os apoios, pés na largura do quadril. 2) Solte a trava e desça controlando. 3) Suba sem travar os joelhos.
- **Erro comum:** tirar os calcanhares da plataforma.
- **Mais fácil:** amplitude menor. **Mais difícil:** pés mais baixos na plataforma (mais quadríceps).
- **Parecido com:** hack inclinado carregado com anilhas.

### Cadeira extensora · `cadeira-extensora` ✏️
- **Músculos:** quadríceps.
- **Regulagens:** encosto (alinhar o joelho ao eixo), rolo da canela, amplitude inicial.
- **Execução:** 1) Joelho alinhado com o eixo do aparelho, rolo logo acima do tornozelo. 2) Estique as pernas até quase travar. 3) Volte devagar até o ponto inicial.
- **Erro comum:** joelho fora do eixo e chute rápido, sem controle na volta.
- **Mais fácil:** amplitude menor e carga leve. **Mais difícil:** unilateral ou pausa de 2 s em cima.
- **Parecido com:** linha de placas selecionáveis com came.

### Mesa flexora · `mesa-flexora` ✏️
- **Músculos:** posteriores da coxa; panturrilha como auxiliar.
- **Regulagens:** rolo do tornozelo, amplitude inicial.
- **Execução:** 1) Deite de bruços, joelhos logo depois da borda do banco e alinhados ao eixo. 2) Leve os calcanhares em direção ao glúteo sem tirar o quadril do banco. 3) Volte devagar.
- **Erro comum:** levantar o quadril para "roubar" o movimento.
- **Mais fácil:** amplitude menor. **Mais difícil:** volta em 3 a 4 s.
- **Parecido com:** linha de placas selecionáveis (deitada).

### Cadeira flexora · `cadeira-flexora` ✏️
- **Músculos:** posteriores da coxa.
- **Regulagens:** encosto, apoio das coxas, rolo do tornozelo, amplitude.
- **Execução:** 1) Joelho alinhado ao eixo, coxa presa pelo apoio. 2) Dobre os joelhos levando o rolo para baixo e para trás. 3) Volte devagar.
- **Erro comum:** apoio da coxa frouxo, que deixa o quadril subir.
- **Mais fácil:** carga leve. **Mais difícil:** unilateral.
- **Parecido com:** linha de placas selecionáveis (sentada).

### Cadeira adutora · `cadeira-adutora` ✏️
- **Músculos:** adutores (parte interna da coxa).
- **Regulagens:** abertura inicial, posição dos apoios.
- **Execução:** 1) Sente com as costas apoiadas e as pernas abertas na amplitude confortável. 2) Feche as pernas até os apoios quase se tocarem. 3) Abra devagar.
- **Erro comum:** começar com abertura grande demais.
- **Mais fácil:** abertura menor. **Mais difícil:** pausa de 2 s com as pernas fechadas.
- **Parecido com:** linha de placas selecionáveis (adução/abdução combinada ou separada).

### Cadeira abdutora · `cadeira-abdutora` ✏️
- **Músculos:** glúteo médio e mínimo.
- **Regulagens:** abertura inicial, posição dos apoios.
- **Execução:** 1) Sente com as costas apoiadas, pernas juntas nos apoios. 2) Abra as pernas para os lados. 3) Feche devagar sem deixar a carga bater.
- **Erro comum:** balançar o tronco para abrir.
- **Mais fácil:** amplitude menor. **Mais difícil:** tronco levemente inclinado à frente, com pausa.
- **Parecido com:** linha de placas selecionáveis.

### Panturrilha em pé (máquina) · `panturrilha-em-pe` ✏️
- **Músculos:** panturrilha (gastrocnêmio).
- **Regulagens:** altura dos apoios de ombro.
- **Execução:** 1) Ponta dos pés no degrau, ombros sob os apoios, joelhos estendidos sem travar. 2) Suba na ponta dos pés o mais alto que conseguir. 3) Desça até sentir alongar.
- **Erro comum:** movimento curto e quicado.
- **Mais fácil:** sem carga, segurando em algo. **Mais difícil:** unilateral ou pausa em cima.
- **Parecido com:** linha de placas selecionáveis ou carregada com anilhas.

### Panturrilha sentado · `panturrilha-sentado` ✏️
- **Músculos:** panturrilha (sóleo).
- **Regulagens:** apoio das coxas, trava.
- **Execução:** 1) Sente com a ponta dos pés no degrau e as coxas sob o apoio. 2) Solte a trava e suba na ponta dos pés. 3) Desça até alongar.
- **Erro comum:** soltar a trava sem estar firme.
- **Mais fácil:** carga leve. **Mais difícil:** pausa de 2 s embaixo.
- **Parecido com:** linha carregada com anilhas.

### Glúteo na máquina (coice) · `gluteo-maquina` ✏️
- **Músculos:** glúteo máximo; posteriores da coxa.
- **Regulagens:** apoio do peito ou cotovelos, posição do pé na plataforma.
- **Execução:** 1) Apoie o tronco e coloque um pé na plataforma. 2) Empurre a perna para trás até estender o quadril. 3) Volte devagar sem arquear a lombar.
- **Erro comum:** arquear a lombar no final do movimento.
- **Mais fácil:** amplitude menor. **Mais difícil:** pausa de 2 s em cima.
- **Parecido com:** linha de placas selecionáveis.

### Elevação pélvica (máquina ou banco) · `elevacao-pelvica` ✏️
- **Músculos:** glúteo máximo.
- **Regulagens:** altura do banco/encosto, cinto ou almofada da carga.
- **Execução:** 1) Parte de cima das costas no apoio, pés firmes e joelhos a 90° em cima. 2) Suba o quadril até alinhar com o tronco. 3) Desça controlando.
- **Erro comum:** empurrar com a lombar em vez do quadril.
- **Mais fácil:** sem carga, no chão. **Mais difícil:** unilateral.
- **Parecido com:** estação de elevação pélvica carregada ou de placas.

## Costas

### Puxada frontal · `puxada-frontal` ✏️
- **Músculos:** dorsais; bíceps e meio das costas.
- **Regulagens:** apoio das coxas, altura do banco, tipo e largura da pegada.
- **Execução:** 1) Coxas presas, braços estendidos na barra, peito aberto. 2) Puxe a barra até a parte de cima do peito, levando os cotovelos para baixo. 3) Volte estendendo os braços com controle.
- **Erro comum:** jogar o tronco muito para trás e puxar com o embalo.
- **Mais fácil:** carga leve e pegada mais fechada. **Mais difícil:** volta em 3 s ou pausa embaixo.
- **Parecido com:** estação de polia alta com torre de placas.

### Puxada articulada · `puxada-articulada` ✏️
- **Músculos:** dorsais, bíceps.
- **Regulagens:** banco, apoio das coxas, pegada.
- **Execução:** 1) Sente, prenda as coxas e segure as pegadas acima da cabeça. 2) Puxe levando os cotovelos para baixo e para trás. 3) Volte devagar.
- **Erro comum:** encolher os ombros no início.
- **Mais fácil:** carga leve. **Mais difícil:** unilateral.
- **Parecido com:** linha articulada carregada com anilhas.

### Remada sentada (polia baixa) · `remada-sentada` ✏️
- **Músculos:** meio das costas, dorsais; bíceps.
- **Regulagens:** apoio dos pés, tipo de pegada.
- **Execução:** 1) Sente com os joelhos levemente dobrados e o tronco reto, braços estendidos. 2) Puxe o triângulo até o abdômen, juntando as escápulas. 3) Volte estendendo os braços sem curvar as costas.
- **Erro comum:** balançar o tronco para frente e para trás a cada repetição.
- **Mais fácil:** carga leve, pausa curta. **Mais difícil:** pausa de 2 s com a pegada no abdômen.
- **Parecido com:** estação de polia baixa com banco.

### Remada articulada · `remada-articulada` ✏️
- **Músculos:** meio das costas, dorsais, bíceps.
- **Regulagens:** altura do banco, apoio do peito, pegada (neutra ou pronada).
- **Execução:** 1) Peito no apoio, braços estendidos nas pegadas. 2) Puxe levando os cotovelos para trás. 3) Volte devagar.
- **Erro comum:** tirar o peito do apoio.
- **Mais fácil:** carga leve. **Mais difícil:** unilateral.
- **Parecido com:** linha articulada carregada com anilhas ou de placas.

### Remada cavalinho (barra T) · `remada-cavalinho` ✏️
- **Músculos:** meio das costas, dorsais, lombar (estabilização).
- **Regulagens:** apoio do peito (quando existe), pegada.
- **Execução:** 1) Tronco inclinado, costas retas, pegada na barra. 2) Puxe em direção ao abdômen. 3) Desça sem arredondar as costas.
- **Erro comum:** arredondar a lombar.
- **Mais fácil:** versão com apoio de peito. **Mais difícil:** sem apoio, com pausa.
- **Parecido com:** estação de barra T, com ou sem apoio de peito.

### Pulldown com braços estendidos (polia) · `pulldown-bracos-estendidos` ✏️
- **Músculos:** dorsais.
- **Regulagens:** altura da polia, pegada (barra ou corda).
- **Execução:** 1) Em pé, tronco levemente inclinado, braços quase estendidos. 2) Leve a barra até as coxas, sem dobrar os cotovelos. 3) Volte devagar.
- **Erro comum:** dobrar os cotovelos e virar uma puxada de tríceps.
- **Mais fácil:** carga leve. **Mais difícil:** pausa embaixo.
- **Parecido com:** polia alta de estação de cabos.

### Barra fixa assistida · `barra-assistida` ✏️
- **Músculos:** dorsais, bíceps.
- **Regulagens:** carga de assistência (mais carga = mais ajuda), apoio dos joelhos ou pés.
- **Execução:** 1) Joelhos no apoio, mãos na pegada. 2) Suba até o queixo passar a pegada. 3) Desça até estender os braços.
- **Erro comum:** achar que mais carga deixa mais difícil (é o contrário).
- **Mais fácil:** mais assistência. **Mais difícil:** menos assistência até a barra livre.
- **Parecido com:** estação de barra e paralela com contrapeso.

### Banco de lombar (extensão 45°) · `banco-lombar` ✏️
- **Músculos:** eretores da espinha, glúteos, posteriores da coxa.
- **Regulagens:** altura do apoio do quadril, apoio dos pés.
- **Execução:** 1) Quadril no apoio, tronco alinhado. 2) Desça o tronco com as costas retas. 3) Suba até alinhar com as pernas, sem passar do ponto.
- **Erro comum:** subir além da linha e hiperestender a lombar.
- **Mais fácil:** amplitude menor. **Mais difícil:** segurar uma anilha no peito.
- **Parecido com:** banco romano/hiperextensão 45°.

## Peito

### Supino máquina · `supino-maquina` ✏️
- **Músculos:** peitoral; tríceps e ombro da frente.
- **Regulagens:** altura do banco, posição inicial das pegadas, encosto.
- **Execução:** 1) Pegadas na linha do meio do peito, costas apoiadas. 2) Empurre até quase estender os braços. 3) Volte devagar até o cotovelo ficar pouco atrás da linha do corpo.
- **Erro comum:** banco alto ou baixo demais, jogando a carga no ombro.
- **Mais fácil:** carga leve, amplitude menor. **Mais difícil:** pausa de 2 s no peito ou unilateral.
- **Parecido com:** linha de placas selecionáveis ou articulada.

### Supino inclinado máquina · `supino-inclinado-maquina` ✏️
- **Músculos:** peitoral (parte de cima), ombro da frente, tríceps.
- **Regulagens:** altura do banco, posição das pegadas.
- **Execução:** 1) Pegadas na altura da parte de cima do peito. 2) Empurre para cima e à frente. 3) Volte devagar.
- **Erro comum:** tirar as costas do encosto.
- **Mais fácil:** carga leve. **Mais difícil:** unilateral.
- **Parecido com:** linha articulada carregada com anilhas.

### Crucifixo máquina (voador) · `voador` ✏️
- **Músculos:** peitoral; ombro da frente.
- **Regulagens:** altura do banco, abertura inicial dos braços.
- **Execução:** 1) Braços abertos na altura do peito, cotovelos levemente dobrados. 2) Feche os braços à frente do peito. 3) Abra devagar até sentir alongar, sem passar da linha dos ombros.
- **Erro comum:** abertura inicial grande demais, forçando o ombro.
- **Mais fácil:** abertura menor. **Mais difícil:** pausa de 2 s com os braços fechados.
- **Parecido com:** linha de placas selecionáveis (às vezes combinada com o crucifixo inverso).

### Crossover (polias altas) · `crossover` ✏️
- **Músculos:** peitoral; ombro da frente.
- **Regulagens:** altura das polias, tipo de pegador, posição dos pés.
- **Execução:** 1) Um passo à frente, braços abertos e cotovelos levemente dobrados. 2) Feche os braços em arco, levando as mãos à frente do quadril. 3) Volte abrindo devagar.
- **Erro comum:** dobrar e esticar os cotovelos (vira um empurrar).
- **Mais fácil:** carga leve, base mais firme. **Mais difícil:** unilateral ou pausa com as mãos juntas.
- **Parecido com:** estação de cabos com duas torres e polias reguláveis.

### Supino no Smith · `smith-supino` ✏️
- **Músculos:** peitoral, tríceps, ombro da frente.
- **Regulagens:** posição do banco, altura dos ganchos, batentes de segurança.
- **Execução:** 1) Barra alinhada com o meio do peito. 2) Desça até perto do peito. 3) Empurre até quase estender.
- **Erro comum:** banco desalinhado, com a barra descendo no pescoço ou na barriga.
- **Mais fácil:** batentes altos (amplitude menor). **Mais difícil:** pausa no peito.
- **Parecido com:** barra guiada (Smith).

### Paralelas assistidas · `paralelas-assistidas` ✏️
- **Músculos:** peitoral (parte de baixo), tríceps.
- **Regulagens:** carga de assistência, apoio dos joelhos.
- **Execução:** 1) Mãos nas barras, joelhos no apoio. 2) Desça dobrando os cotovelos até perto de 90°. 3) Suba empurrando.
- **Erro comum:** descer demais e forçar o ombro.
- **Mais fácil:** mais assistência. **Mais difícil:** menos assistência.
- **Parecido com:** estação de barra e paralela com contrapeso.

## Ombros

### Desenvolvimento máquina · `desenvolvimento-maquina` ✏️
- **Músculos:** ombros; tríceps.
- **Regulagens:** altura do banco, pegada (neutra ou pronada).
- **Execução:** 1) Pegadas na altura dos ombros, costas apoiadas. 2) Empurre para cima até quase estender os braços. 3) Desça devagar até a altura dos ombros.
- **Erro comum:** arquear a lombar para empurrar.
- **Mais fácil:** carga leve, amplitude menor. **Mais difícil:** unilateral.
- **Parecido com:** linha de placas selecionáveis ou articulada.

### Elevação lateral máquina · `elevacao-lateral-maquina` ✏️
- **Músculos:** ombro (parte do meio).
- **Regulagens:** altura do banco (ombro alinhado ao eixo), apoio dos braços.
- **Execução:** 1) Ombro alinhado ao eixo, braços nos apoios. 2) Suba os braços até a linha dos ombros. 3) Desça devagar.
- **Erro comum:** encolher os ombros e usar o trapézio.
- **Mais fácil:** carga leve. **Mais difícil:** pausa de 1 s em cima.
- **Parecido com:** linha de placas selecionáveis.

### Crucifixo inverso máquina · `crucifixo-inverso` ✏️
- **Músculos:** ombro (parte de trás), meio das costas.
- **Regulagens:** altura do banco, posição inicial das pegadas.
- **Execução:** 1) Peito no encosto, braços à frente na altura dos ombros. 2) Abra os braços para trás. 3) Volte devagar.
- **Erro comum:** dobrar muito os cotovelos e virar uma remada.
- **Mais fácil:** carga leve. **Mais difícil:** pausa com os braços abertos.
- **Parecido com:** linha de placas selecionáveis (voador inverso).

### Face pull na polia · `face-pull` ✏️
- **Músculos:** ombro (parte de trás), manguito rotador, meio das costas.
- **Regulagens:** altura da polia (na linha do rosto), corda.
- **Execução:** 1) Segure a corda com os braços estendidos. 2) Puxe em direção ao rosto, abrindo os cotovelos. 3) Volte devagar.
- **Erro comum:** carga alta e tronco balançando.
- **Mais fácil:** carga leve. **Mais difícil:** pausa de 2 s.
- **Parecido com:** polia regulável de estação de cabos.

## Braços

### Rosca na polia baixa · `rosca-polia` ✏️
- **Músculos:** bíceps.
- **Regulagens:** altura da polia, pegada (barra, corda ou alça).
- **Execução:** 1) Em pé, cotovelos ao lado do corpo. 2) Suba a pegada dobrando os cotovelos. 3) Desça devagar até estender.
- **Erro comum:** levar os cotovelos para frente e balançar o tronco.
- **Mais fácil:** carga leve. **Mais difícil:** unilateral ou volta em 3 s.
- **Parecido com:** polia baixa de estação de cabos.

### Rosca Scott máquina · `rosca-scott-maquina` ✏️
- **Músculos:** bíceps.
- **Regulagens:** altura do banco (axila no topo do apoio), pegada.
- **Execução:** 1) Braços no apoio, axila encostada no topo. 2) Dobre os cotovelos subindo a pegada. 3) Desça devagar sem travar.
- **Erro comum:** soltar o peso de uma vez no final.
- **Mais fácil:** amplitude menor. **Mais difícil:** unilateral.
- **Parecido com:** linha de placas selecionáveis ou articulada.

### Tríceps na polia alta · `triceps-polia` ✏️
- **Músculos:** tríceps.
- **Regulagens:** altura da polia, pegada (barra ou corda).
- **Execução:** 1) Cotovelos ao lado do corpo, antebraços na horizontal. 2) Estenda os cotovelos levando a pegada para baixo. 3) Volte devagar sem afastar os cotovelos.
- **Erro comum:** cotovelos subindo e descendo junto.
- **Mais fácil:** carga leve. **Mais difícil:** unilateral ou pausa embaixo.
- **Parecido com:** polia alta de estação de cabos.

### Tríceps máquina (mergulho sentado) · `triceps-maquina` ✏️
- **Músculos:** tríceps; peitoral como auxiliar.
- **Regulagens:** altura do banco, posição das pegadas.
- **Execução:** 1) Sente com as costas apoiadas e segure as pegadas ao lado do corpo. 2) Empurre para baixo até estender os braços. 3) Volte devagar.
- **Erro comum:** inclinar o tronco à frente para usar o peito.
- **Mais fácil:** carga leve. **Mais difícil:** pausa embaixo.
- **Parecido com:** linha de placas selecionáveis.

## Core

### Abdominal máquina · `abdominal-maquina` ✏️
- **Músculos:** reto abdominal.
- **Regulagens:** altura do banco, apoio dos pés, apoio do peito ou pegadas.
- **Execução:** 1) Sente com o apoio no peito ou as mãos nas pegadas. 2) Enrole o tronco à frente contraindo o abdômen. 3) Volte devagar.
- **Erro comum:** puxar com os braços em vez de usar o abdômen.
- **Mais fácil:** carga leve, amplitude menor. **Mais difícil:** pausa de 2 s contraído.
- **Parecido com:** linha de placas selecionáveis.

### Elevação de pernas na paralela (cadeira do capitão) · `elevacao-pernas-paralela` ✏️
- **Músculos:** abdômen (parte de baixo), flexores do quadril.
- **Regulagens:** nenhuma (apoio dos antebraços e costas).
- **Execução:** 1) Antebraços nos apoios, costas encostadas. 2) Suba os joelhos até a altura do quadril. 3) Desça devagar sem balançar.
- **Erro comum:** balançar as pernas para ganhar impulso.
- **Mais fácil:** joelhos dobrados e amplitude menor. **Mais difícil:** pernas estendidas.
- **Parecido com:** estação de barra e paralela.

### Rotação de tronco na polia (Pallof) · `pallof-polia` ✏️
- **Músculos:** oblíquos, transverso do abdômen (antirrotação).
- **Regulagens:** altura da polia (na linha do peito), alça.
- **Execução:** 1) De lado para a polia, alça junto ao peito. 2) Estenda os braços à frente sem deixar o tronco girar. 3) Volte a alça ao peito.
- **Erro comum:** ficar perto demais da polia e não sentir carga.
- **Mais fácil:** carga leve, base larga. **Mais difícil:** base estreita ou ajoelhado em um joelho.
- **Parecido com:** polia regulável de estação de cabos.

### Banco de abdominal declinado · `banco-abdominal-declinado` ✏️
- **Músculos:** reto abdominal.
- **Regulagens:** inclinação do banco, apoio dos pés.
- **Execução:** 1) Pés presos, costas no banco. 2) Enrole o tronco subindo até metade do caminho. 3) Desça devagar.
- **Erro comum:** puxar a cabeça com as mãos.
- **Mais fácil:** banco menos inclinado. **Mais difícil:** mais inclinado ou com anilha no peito.
- **Parecido com:** banco declinado regulável.

## Cardio e funcional

### Esteira · `esteira` ✏️
- **Músculos:** pernas e sistema cardiorrespiratório.
- **Regulagens:** velocidade, inclinação, botão de parada de emergência (clipe).
- **Execução:** 1) Prenda o clipe de segurança e comece devagar. 2) Aumente a velocidade aos poucos, passada natural. 3) Reduza antes de parar.
- **Erro comum:** segurar na barra o tempo todo com inclinação alta.
- **Mais fácil:** caminhada plana. **Mais difícil:** caminhada inclinada ou intervalos.
- **Parecido com:** esteira ergométrica comercial.

### Bicicleta ergométrica · `bike-ergometrica` ✏️
- **Músculos:** quadríceps, glúteos, cardiorrespiratório.
- **Regulagens:** altura do banco (joelho quase estendido embaixo), distância do guidão, carga.
- **Execução:** 1) Ajuste o banco na altura do quadril em pé. 2) Pedale com o joelho levemente dobrado no ponto mais baixo. 3) Controle a carga para conseguir conversar (ritmo leve) ou faça intervalos.
- **Erro comum:** banco baixo demais, forçando o joelho.
- **Mais fácil:** carga leve. **Mais difícil:** intervalos.
- **Parecido com:** bicicleta vertical ou horizontal comercial.

### Elíptico (transport) · `eliptico` ✏️
- **Músculos:** pernas, braços, cardiorrespiratório.
- **Regulagens:** carga, inclinação da rampa (quando tem).
- **Execução:** 1) Pés inteiros nos pedais, mãos nas alças. 2) Movimento contínuo, empurrando e puxando as alças. 3) Mantenha o tronco reto.
- **Erro comum:** apoiar o peso nas alças.
- **Mais fácil:** carga leve. **Mais difícil:** intervalos ou sem as mãos.
- **Parecido com:** elíptico comercial.

### Remo ergométrico · `remo-ergometrico` ✏️
- **Músculos:** pernas, costas, braços, cardiorrespiratório.
- **Regulagens:** resistência do ar (amortecedor), posição dos pés.
- **Execução:** 1) Empurre com as pernas primeiro. 2) Incline o tronco levemente para trás e puxe a manopla até o abdômen. 3) Volte na ordem inversa: braços, tronco, pernas.
- **Erro comum:** puxar só com os braços.
- **Mais fácil:** resistência baixa e ritmo leve. **Mais difícil:** intervalos.
- **Parecido com:** remo de resistência a ar ou magnética.

### Escada (simulador de degraus) · `escada-ergometrica` ✏️
- **Músculos:** glúteos, quadríceps, cardiorrespiratório.
- **Regulagens:** velocidade, parada de emergência.
- **Execução:** 1) Segure levemente nas laterais. 2) Suba com o pé inteiro em cada degrau. 3) Mantenha o tronco reto.
- **Erro comum:** se pendurar nas laterais.
- **Mais fácil:** velocidade baixa. **Mais difícil:** sem as mãos ou intervalos.
- **Parecido com:** escada rolante de academia (stair climber).

---

**Total:** 44 aparelhos. Protótipos desenhados: 44 (✏️).

## O que o Eduardo precisa revisar
- Músculos principais e auxiliares de cada aparelho.
- Os 3 passos de execução, os ângulos citados (por exemplo, "perto de 90°") e os erros comuns.
- As variações mais fácil e mais difícil (ordem de progressão).
- Quais aparelhos ficam fora da primeira versão do app.
- Pontos de regulagem marcados nos desenhos (números verdes).
