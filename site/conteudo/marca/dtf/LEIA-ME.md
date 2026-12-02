# DEGRAU · logo para DTF

Logo redesenhada em vetor em 01/12/2026, a partir da logo oficial (`logo-degrau-*.png`, na pasta acima). Mesmo desenho, mesmas cores e mesma letra (Inter Display Black). A logo antiga só existia em PNG pequeno, com fundo e com o "U" cortado na borda.

## O que mandar para a gráfica

- **`vetor/`**: SVG e PDF, com as letras já convertidas em curvas. É o arquivo que a gráfica prefere, porque aumenta para qualquer tamanho sem perder qualidade.
- **`pronto-300dpi/`**: PNG com fundo transparente, 300 dpi, já no tamanho de impressão. O tamanho em centímetros está no nome do arquivo. Serve para a gráfica que pede PNG.

Não espelhe a arte. A gráfica espelha na hora de imprimir.

## Qual cor usar

| Arquivo | Onde vai |
|---|---|
| `para-tecido-escuro` | camiseta grafite ou preta (barras e nome em off-white, última barra verde-limão) |
| `para-tecido-claro` | camiseta off-white ou branca (barras e nome em grafite, última barra verde-limão) |
| `uma-cor-branco` | garrafa e brinde escuro ou colorido, quando só uma cor fica mais limpo ou mais barato |
| `uma-cor-preto` | garrafa inox, branca ou clara |

Cores da marca: verde-limão `#C8F135`, grafite `#15171C`, off-white `#F5F5F0`.

## Tamanhos na camiseta (adulto)

| Posição | Arte | Largura | Altura |
|---|---|---|---|
| Peito esquerdo | símbolo | 7 cm | 5,8 cm |
| Peito esquerdo | logo deitada | 10 cm | 2,1 cm |
| Frente, no centro | logo deitada | 28 cm | 5,8 cm |
| Frente, no centro | logo em pé | 22 cm | 15,6 cm |
| Costas | logo deitada | 28 cm | 5,8 cm |
| Manga | símbolo | 5 cm | 4,1 cm |

Na frente, o topo da arte fica de 7 a 9 cm abaixo da gola. No peito esquerdo, o centro da arte fica uns 9 cm abaixo do ombro e 10 cm para o lado do centro da camiseta. Para tamanho P e infantil, reduza a arte grande para 22 a 24 cm.

A marca tem duas assinaturas, usadas de forma alternada: **"Treino que sobe com você."** e **"um por vez."** (decisão do Rubens em 01/12/2026). Os vetores desta pasta trazem a primeira. **Na camiseta não vai slogan**, só o símbolo e o nome DEGRAU (decisão do Rubens em 01/12/2026). O slogan existe em vetor (`slogan_*` e `*-slogan_*`) para outros usos.

## Garrafa térmica e brindes

DTF de camiseta é aplicado com prensa quente e **não serve para garrafa**. Para garrafa, copo, caneca e squeeze, o processo é o **DTF UV**: um adesivo de transferência aplicado a frio, que gruda em inox, vidro e plástico rígido. Peça "DTF UV" à gráfica.

| Arte | Largura | Altura |
|---|---|---|
| Logo em pé | 5 cm | 3,5 cm |
| Logo deitada | 7 cm | 1,5 cm |
| Símbolo | 4 cm | 3,3 cm |
| Símbolo pequeno (tampa, chaveiro, caderno) | 2,5 cm | 2,1 cm |

Em garrafa, a arte não deve passar de 7 cm de largura, porque a curva distorce e a borda descola. O DTF UV aguenta lavagem à mão. Lava-louças e esponja áspera encurtam a vida dele.

## Termocolante impresso em 3D (pasta `termocolante-3d`)

É verdade que dá para imprimir a logo bem fina e passar para a camiseta. A peça sai com 0,4 mm (2 camadas), vai sobre o tecido coberta com papel manteiga e é prensada a quente. O plástico amolece e entra na trama.

- **Use TPU**, que é flexível. Com **PLA** também gruda, mas ele é rígido: racha quando o tecido estica e tende a soltar na lavagem. PLA serve para teste ou peça de enfeite, não para roupa de treino.
- Arquivos: símbolo de 7 cm e logo deitada de 10 cm. Cada um tem `branco.stl` e `verde-limao.stl`, já na posição certa um em relação ao outro. Abra os dois juntos no fatiador como um objeto só e dê um filamento a cada parte.
- Camada de 0,2 mm, 2 camadas, mesa lisa. Deixe esfriar antes de soltar.
- Prensa: 150 a 160 °C por 15 a 20 segundos, com pressão firme e papel manteiga por cima. Com ferro de passar funciona, sem vapor. Espere esfriar para tirar o papel.
- Teste num retalho primeiro. No dry-fit, comece com a temperatura mais baixa.
- A barra verde-limão fica à direita. Se colocar a peça virada, a escada desce em vez de subir.

Esses arquivos não foram testados em impressão nem em prensa.

## Cuidados

- O verde-limão é uma cor muito viva e a impressão costuma sair um pouco mais apagada que na tela. Peça uma **prova impressa** antes de fechar o lote.
- Em tecido escuro o DTF leva uma base branca por baixo. Os PNGs têm borda seca, sem pixel meio transparente, para essa base não aparecer como contorno.
- Se um dia o slogan for impresso em DTF, só junto da logo com 20 cm de largura ou mais, ou sozinho com pelo menos 10 cm. Menor que isso a letra fica fina demais.
- Dry-fit (poliamida e poliéster) pede prensa mais fria que algodão. Avise a gráfica qual é o tecido.

## Como refazer

`python3 scripts/marca/gerar_logo_dtf.py site/conteudo/marca/dtf/vetor`, rodado na raiz do repositório `degrau-app`, recria os SVG. Precisa das fontes Inter em `/usr/share/fonts/opentype/inter/` e dos pacotes `fonttools` e `uharfbuzz`.
