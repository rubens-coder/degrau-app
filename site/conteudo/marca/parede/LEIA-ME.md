# DEGRAU na parede da academia

Logo deitada: 3 degraus (2 brancos e 1 verde-limão) e o nome DEGRAU à direita. Para imprimir na Bambu Lab H2D e montar na parede.

**Tamanho: 1,00 m de largura por 21 cm de altura** (28,5 cm com o slogan embaixo). O espaço entre a barra fixa e o armário foi estimado pela foto em 1,6 m. Confira antes de imprimir.

## Peças (pasta `pecas-stl`)

| Peça | Tamanho | Espessura | Cor |
|---|---|---|---|
| Barra 1 | 6,8 × 8,9 cm | 15 mm | branco |
| Barra 2 | 6,8 × 14,5 cm | 15 mm | branco |
| Barra 3 | 6,8 × 20,7 cm | 15 mm | verde-limão |
| Letras D, E, G, R, A, U | cerca de 12,4 cm de altura | 15 mm | branco |
| Slogan "Treino que sobe com você." (opcional) | 70 × 5,3 cm, letras soltas | 6 mm | branco |

O nome do arquivo começa pela cor. Para fazer em grafite em vez de branco, é só trocar o filamento: o arquivo é o mesmo. Todas as peças cabem na mesa, várias por vez. O slogan tem 70 cm e não cabe inteiro: no fatiador, separe o objeto em partes e distribua as letras em duas mesas.

## Impressão

- PLA fosco, 10% de preenchimento e 3 paredes.
- A face que encosta na mesa sai mais lisa. Para usá-la na frente, espelhe a peça no fatiador.
- As peças foram conferidas como sólidos fechados, mas não passaram pelo fatiador da Bambu.

## Montagem

1. Imprima o gabarito em tamanho real: `gabarito-tamanho-real_em-A4.pdf` (8 folhas A4 deitadas, em 100%, sem "ajustar à página") ou a folha única, em gráfica com plotter.
2. Emende, cole na parede com fita crepe e confira com nível.
3. Recorte uma peça por vez do gabarito e cole a peça impressa no lugar.
4. Fixação com fita dupla face de espuma acrílica (tipo VHB), sem furar o porcelanato. Limpe a parede com álcool antes.

## Outro tamanho

`python3 scripts/marca/gerar_parede.py 1200 15 saida --slogan`, rodado na raiz do repositório `degrau-app`, gera as peças com 1,20 m de largura e 15 mm de espessura. Os dois arquivos `.py` precisam ficar na mesma pasta. Precisa das fontes Inter e dos pacotes `fonttools`, `uharfbuzz`, `shapely`, `trimesh` e `mapbox_earcut`.
