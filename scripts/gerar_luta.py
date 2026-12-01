"""Carrossel "Quem ensina, treina junto" (boxe e Muay Thai com o Eduardo e o Rubens).
Fotos ilustrativas geradas por IA, com autorização dos dois; aviso na imagem e rótulo "Informações de IA" ao postar.
Uso: DEGRAU_OUT=pasta python3 scripts/gerar_luta.py"""
import os
from PIL import Image, ImageDraw
import degrau_arte as A
from degrau_arte import rich, bars, BLACK, SEMI, MED, LIME, GRAF, OFF, W, H, M

os.makedirs(A.OUT, exist_ok=True)
IMG = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site", "conteudo", "img")


def tela(nome, foto, kicker, titulo, corpo, page, alt=780):
    img = Image.new("RGB", (W, H), LIME)
    ft = Image.open(os.path.join(IMG, foto)).convert("RGB")
    ft = ft.resize((W, int(ft.height * W / ft.width)))
    img.paste(ft.crop((0, 0, W, alt)), (0, 0))
    d = ImageDraw.Draw(img, "RGBA")
    # logo sobre a foto, com faixa escura suave
    d.rectangle([0, 0, W, 190], fill=(21, 23, 28, 120))
    w = bars(d, M, 70, 46, [OFF, OFF, LIME])
    d.text((M + w + 18, 93), "DEGRAU", font=BLACK(40), fill=OFF, anchor="lm")
    t = "imagem ilustrativa gerada por IA"
    tw = d.textlength(t, font=SEMI(22))
    d.rounded_rectangle([W - M - tw - 24, alt - 64, W - M, alt - 22], radius=12, fill=(21, 23, 28, 190))
    d.text((W - M - 12, alt - 43), t, font=SEMI(22), fill="#E6E8EB", anchor="rm")
    # painel verde
    y = alt + 56
    d.text((M, y), kicker.upper(), font=SEMI(32), fill=GRAF)
    y = rich(d, M, y + 52, titulo.upper(), BLACK(84), GRAF, OFF, W - 2 * M, lh=1.02)
    rich(d, M, y + 24, corpo, MED(38), "#2B2F14", GRAF, W - 2 * M, lh=1.3)
    d.text((M, H - 60), "@degrau.fit", font=SEMI(28), fill="#3A3F12", anchor="ls")
    d.text((W - M, H - 60), page, font=SEMI(28), fill="#3A3F12", anchor="rs")
    img.save(os.path.join(A.OUT, nome))


if __name__ == "__main__":
    tela("L-luta-1.png", "P-boxe-eduardo-rubens.jpg", "Boxe",
         "Quem ensina, *treina junto*.",
         "O Eduardo, nosso responsável técnico, no treino de boxe.", "1/2")
    tela("L-luta-2.png", "P-muaythai-eduardo-rubens.jpg", "Muay Thai",
         "Um degrau *por vez*.",
         "Técnica primeiro, intensidade depois. É assim que se evolui sem parar.", "2/2")
    print(sorted(f for f in os.listdir(A.OUT) if f.startswith("L-luta")))
