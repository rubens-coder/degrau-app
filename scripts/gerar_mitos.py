"""Série "Mito ou verdade?" (7 posts, um por semana) no mesmo modelo das artes que já estão no Instagram.
Rascunho: os textos precisam da aprovação do Eduardo antes de ir ao ar.
Regras: nada de prometer quilos ou prazo, nada de dieta.
Uso: DEGRAU_OUT=pasta python3 scripts/gerar_mitos.py"""
import os
import degrau_arte as A
from PIL import Image, ImageDraw
from degrau_arte import canvas, header, footer, rich, save, BLACK, SEMI, MED, LIME, GRAF, OFF, W, H, M

os.makedirs(A.OUT, exist_ok=True)

MITOS = [
    # Fora daqui (já estão no carrossel N2-mitos, aprovado em 30/11): agachamento x joelho, suor,
    # abdominal x barriga, treinar todo dia e treino curto.
    ("Musculação deixa a mulher *grandona*.",
     "Ganhar muito músculo leva anos de treino específico. O que a força traz é firmeza, postura e disposição."),
    ("Sem dor no dia seguinte, o treino *não funcionou*.",
     "Dor muscular não mede resultado. O que mostra evolução é fazer um pouco mais, com boa técnica, semana após semana."),
    ("Treinar em casa *não dá resultado*.",
     "O corpo responde ao esforço, não ao endereço. Com plano e progressão, casa, hotel e academia funcionam."),
    ("Alongar antes do treino *evita lesão*.",
     "O que prepara o corpo é aquecer com movimento. O alongamento parado fica melhor no final."),
    ("Se parar de treinar, o músculo *vira gordura*.",
     "Músculo e gordura são tecidos diferentes: um não vira o outro. Parado, o músculo diminui. Voltando, ele responde de novo."),
    ("Caminhada *não conta* como treino.",
     "Conta, e é um ótimo começo. Para continuar evoluindo, some treino de força 2 a 3 vezes por semana."),
    ("Depois dos 50, *peso* não é para você.",
     "Treino de força é um dos melhores aliados com a idade: cuida dos músculos, dos ossos e do equilíbrio. Começando leve e no seu ritmo."),
]


def mito(n, titulo, verdade):
    img, d = canvas(dark=True)
    header(d, True)
    y = 290
    d.text((M, y), "MITO", font=SEMI(36), fill=LIME)
    y = rich(d, M, y + 66, titulo.upper(), BLACK(100), OFF, LIME, W - 2 * M, lh=1.04)
    y += 56
    d.text((M + 44, y - 4), "VERDADE", font=SEMI(36), fill=LIME)
    fim = rich(d, M + 44, y + 58, verdade, MED(44), "#D9DCE0", LIME, W - 2 * M - 44, lh=1.35)
    d.rounded_rectangle([M, y, M + 10, fim], radius=5, fill=LIME)
    footer(d, True, page="mito ou verdade")
    save(img, f"M{n}-mito.png")


FOTO_7 = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fotos", "mito-50mais-ia.jpg")


def mito_foto(n, titulo, verdade, foto, alt=700, corte=0.13):
    """Versão com foto no topo (imagem gerada por IA, com aviso)."""
    img, d = canvas(dark=True)
    ft = Image.open(foto).convert("RGB")
    esc = W / ft.width
    ft = ft.resize((W, int(ft.height * esc)))
    topo = int(ft.height * corte)
    img.paste(ft.crop((0, topo, W, topo + alt)), (0, 0))
    # degradê da foto para o fundo
    grad = Image.new("L", (1, 220))
    for i in range(220): grad.putpixel((0, i), int(255 * (i / 219) ** 1.6))
    cor = Image.new("RGB", (W, 220), GRAF)
    img.paste(cor, (0, alt - 220), grad.resize((W, 220)))
    d = ImageDraw.Draw(img)
    # faixa escura atrás do logo
    topo_grad = Image.new("L", (1, 200))
    for i in range(200): topo_grad.putpixel((0, i), int(170 * (1 - i / 199)))
    img.paste(Image.new("RGB", (W, 200), GRAF), (0, 0), topo_grad.resize((W, 200)))
    d = ImageDraw.Draw(img)
    header(d, True)
    d.text((W - M, alt - 22), "imagem ilustrativa gerada por IA", font=SEMI(22), fill="#9AA0A8", anchor="rm")
    y = alt - 40
    d.text((M, y), "MITO", font=SEMI(34), fill=LIME)
    y = rich(d, M, y + 58, titulo.upper(), BLACK(76), OFF, LIME, W - 2 * M, lh=1.04)
    y += 34
    d.text((M + 44, y - 4), "VERDADE", font=SEMI(34), fill=LIME)
    fim = rich(d, M + 44, y + 52, verdade, MED(38), "#D9DCE0", LIME, W - 2 * M - 44, lh=1.3)
    d.rounded_rectangle([M, y, M + 10, fim], radius=5, fill=LIME)
    footer(d, True, page="mito ou verdade")
    save(img, f"M{n}-mito-foto.png")


if __name__ == "__main__":
    for i, (t, v) in enumerate(MITOS, start=1):
        mito(i, t, v)
    mito_foto(7, *MITOS[6], FOTO_7)
    print(sorted(f for f in os.listdir(A.OUT) if f.startswith("M")))
