"""Imagem de compartilhamento do site (site/og.png, 1200x630): símbolo, nome e slogan.
Uso: python3 scripts/gerar_og.py [SAIDA]. Ao mudar a imagem, suba o número em og.png?v=N nas páginas do site."""
import os, sys
from PIL import Image, ImageDraw, ImageFont

F = "/usr/share/fonts/opentype/inter/"
LIME, GRAF, OFF = "#C8F135", "#15171C", "#F5F5F0"
SLOGAN = "Treino que sobe com você."
W, H, S = 1200, 630, 4  # S = supersampling
saida = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site", "og.png")

im = Image.new("RGB", (W * S, H * S), GRAF); d = ImageDraw.Draw(im)
h = 180 * S; u = h / 4.6; bw, gap = u * 1.5, u * .55
x0 = (W * S - (3 * bw + 2 * gap)) / 2; y0 = 110 * S
for i, (bh, c) in enumerate(zip([h * .43, h * .7, h], [OFF, OFF, LIME])):
    bx = x0 + i * (bw + gap)
    d.rounded_rectangle([bx, y0 + h - bh, bx + bw, y0 + h], radius=u * .28, fill=c)
d.text((W * S / 2, 431 * S), "DEGRAU", font=ImageFont.truetype(F + "InterDisplay-Black.otf", 112 * S), fill=OFF, anchor="ms")
d.text((W * S / 2, 494 * S), SLOGAN, font=ImageFont.truetype(F + "InterDisplay-ExtraBold.otf", 34 * S), fill=LIME, anchor="ms")
im.resize((W, H), Image.LANCZOS).save(saida)
