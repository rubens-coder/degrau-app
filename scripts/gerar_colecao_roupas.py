"""Desenhos técnicos planos (flats) da Coleção 01 DEGRAU · Base. Uso: python3 scripts/gerar_colecao_roupas.py SAIDA_DIR"""
import os, sys
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1] if len(sys.argv) > 1 else "colecao"
os.makedirs(OUT, exist_ok=True)
F = "/usr/share/fonts/opentype/inter/"
LIME, GRAF, OFF, GRAY, PAPER, LINE = "#C8F135", "#15171C", "#F5F5F0", "#8A8F98", "#ECECE6", "#2A2E36"
fnt = lambda n, s: ImageFont.truetype(F + n, s)
S = 4  # supersampling

def P(pts, ox, oy, k): return [(ox + x * k, oy + y * k) for x, y in pts]

def barras(d, x, y, h, cores, k=1):
    u = h / 4.6; bw, gap = u * 1.5, u * .55
    for i, (bh, c) in enumerate(zip([h * .43, h * .7, h], cores)):
        bx = x + i * (bw + gap); d.rounded_rectangle([bx, y + h - bh, bx + bw, y + h], radius=u * .28, fill=c)

def card(nome, tag, desenho, legenda, arquivo, fundo=PAPER):
    W, H = 1080 * S, 1350 * S
    im = Image.new("RGB", (W, H), fundo); d = ImageDraw.Draw(im)
    barras(d, 80 * S, 80 * S, 46 * S, [GRAF, GRAF, LIME])
    d.text((80 * S + 95 * S, 103 * S), "DEGRAU", font=fnt("InterDisplay-Black.otf", 42 * S), fill=GRAF, anchor="lm")
    d.text((W - 80 * S, 103 * S), "COLEÇÃO 01 · BASE", font=fnt("Inter-SemiBold.otf", 28 * S), fill=GRAY, anchor="rm")
    desenho(d, W, H)
    d.text((80 * S, H - 300 * S), tag.upper(), font=fnt("Inter-SemiBold.otf", 28 * S), fill="#5B6B12")
    d.text((80 * S, H - 255 * S), nome.upper(), font=fnt("InterDisplay-Black.otf", 72 * S), fill=GRAF)
    y = H - 160 * S
    for l in legenda:
        d.text((80 * S, y), l, font=fnt("Inter-Medium.otf", 30 * S), fill="#3A3F46"); y += 42 * S
    im.resize((1080, 1350), Image.LANCZOS).save(os.path.join(OUT, arquivo))

# ---------- peças (coordenadas numa grade 0..100, escaladas) ----------
def camiseta(cor, detalhe):
    def f(d, W, H):
        k, ox, oy = 7.2 * S, W / 2 - 50 * 7.2 * S, 230 * S
        corpo = [(22, 18), (36, 10), (42, 14), (50, 16), (58, 14), (64, 10), (78, 18), (96, 36), (84, 46), (76, 38),
                 (76, 100), (24, 100), (24, 38), (16, 46), (4, 36)]
        d.polygon(P(corpo, ox, oy, k), fill=cor, outline=LINE, width=3 * S)
        d.arc([ox + 40 * k, oy + 4 * k, ox + 60 * k, oy + 22 * k], 20, 160, fill=LINE, width=3 * S)
        detalhe(d, ox, oy, k)
    return f

def legging(d, W, H):
    k, ox, oy = 6.6 * S, W / 2 - 50 * 6.6 * S, 190 * S
    perna = [(26, 0), (74, 0), (76, 10), (72, 100), (56, 100), (50, 40), (44, 100), (28, 100), (24, 10)]
    d.polygon(P(perna, ox, oy, k), fill=GRAF, outline=LINE, width=3 * S)
    d.rectangle([ox + 26 * k, oy, ox + 74 * k, oy + 9 * k], fill="#23262D", outline=LINE, width=2 * S)
    # três faixas refletivas subindo pela lateral (degraus)
    for i, (y0, y1) in enumerate([(70, 88), (52, 76), (30, 62)]):
        d.line([ox + (27 - i * 0.6) * k, oy + y1 * k, ox + (25.5 - i * 0.6) * k, oy + y0 * k], fill=LIME, width=int(2.2 * k))
    d.text((ox + 64 * k, oy + 4.5 * k), "um por vez.", font=fnt("Inter-SemiBold.otf", int(2.4 * k)), fill=GRAY, anchor="mm")

def top(d, W, H):
    k, ox, oy = 7 * S, W / 2 - 50 * 7 * S, 300 * S
    pts = [(28, 10), (38, 10), (44, 30), (56, 30), (62, 10), (72, 10), (80, 52), (78, 66), (22, 66), (20, 52)]
    d.polygon(P(pts, ox, oy, k), fill=GRAF, outline=LINE, width=3 * S)
    d.rectangle([ox + 22 * k, oy + 58 * k, ox + 78 * k, oy + 66 * k], fill=LIME)
    barras(d, ox + 46 * k, oy + 40 * k, 8 * k, [OFF, OFF, LIME])

def shorts(d, W, H):
    k, ox, oy = 7 * S, W / 2 - 50 * 7 * S, 280 * S
    pts = [(20, 0), (80, 0), (86, 62), (56, 66), (50, 30), (44, 66), (14, 62)]
    d.polygon(P(pts, ox, oy, k), fill="#2A2E36", outline=LINE, width=3 * S)
    d.rectangle([ox + 20 * k, oy, ox + 80 * k, oy + 8 * k], fill=GRAF)
    d.line([ox + 16 * k, oy + 50 * k, ox + 40 * k, oy + 54 * k], fill=LIME, width=int(1.2 * k))
    barras(d, ox + 70 * k, oy + 48 * k, 7 * k, [OFF, OFF, LIME])

def corta_vento(d, W, H):
    k, ox, oy = 7 * S, W / 2 - 50 * 7 * S, 230 * S
    corpo = [(24, 16), (38, 6), (50, 12), (62, 6), (76, 16), (96, 64), (86, 70), (76, 40), (76, 100), (24, 100), (24, 40), (14, 70), (4, 64)]
    d.polygon(P(corpo, ox, oy, k), fill="#2F333B", outline=LINE, width=3 * S)
    d.line([ox + 50 * k, oy + 12 * k, ox + 50 * k, oy + 100 * k], fill=LINE, width=int(0.8 * k))
    d.polygon(P([(38, 6), (50, 0), (62, 6), (50, 14)], ox, oy, k), fill="#23262D", outline=LINE)
    d.rectangle([ox + 24 * k, oy + 94 * k, ox + 76 * k, oy + 100 * k], fill=LIME)
    d.text((ox + 50 * k, oy + 108 * k), "dobra dentro do próprio bolso · vai na mala", font=fnt("Inter-Medium.otf", int(2.6 * k)), fill=GRAY, anchor="mm")

def acessorios(d, W, H):
    k = 7 * S; ox = W / 2 - 50 * k; oy = 260 * S
    # boné
    d.pieslice([ox + 4 * k, oy + 4 * k, ox + 44 * k, oy + 44 * k], 180, 360, fill=GRAF, outline=LINE, width=2 * S)
    d.rounded_rectangle([ox + 30 * k, oy + 22 * k, ox + 54 * k, oy + 27 * k], radius=2 * k, fill="#23262D")
    barras(d, ox + 18 * k, oy + 10 * k, 7 * k, [OFF, OFF, LIME])
    # garrafa
    d.rounded_rectangle([ox + 64 * k, oy + 4 * k, ox + 80 * k, oy + 52 * k], radius=4 * k, fill=GRAF, outline=LINE, width=2 * S)
    d.rectangle([ox + 67 * k, oy, ox + 77 * k, oy + 5 * k], fill=LIME)
    d.text((ox + 72 * k, oy + 30 * k), "DEGRAU", font=fnt("InterDisplay-Black.otf", int(2.6 * k)), fill=OFF, anchor="mm")
    # meias
    for i, x in enumerate([14, 30]):
        d.polygon(P([(x, 60), (x + 10, 60), (x + 10, 86), (x + 16, 92), (x + 14, 98), (x, 94)], ox, oy, k), fill=OFF, outline=LINE, width=2 * S)
        d.rectangle([ox + x * k, oy + 62 * k, ox + (x + 10) * k, oy + 65 * k], fill=LIME)
    # toalha
    d.rounded_rectangle([ox + 56 * k, oy + 62 * k, ox + 92 * k, oy + 96 * k], radius=2 * k, fill="#2A2E36", outline=LINE, width=2 * S)
    d.rectangle([ox + 56 * k, oy + 90 * k, ox + 92 * k, oy + 93 * k], fill=LIME)

def det_camiseta(d, ox, oy, k):
    barras(d, ox + 60 * k, oy + 26 * k, 6 * k, [OFF, OFF, LIME])  # peito esquerdo de quem veste

def det_conquista(n, nome):
    def f(d, ox, oy, k):
        d.text((ox + 50 * k, oy + 46 * k), str(n), font=fnt("InterDisplay-Black.otf", int(26 * k)), fill=LIME, anchor="mm")
        d.text((ox + 50 * k, oy + 66 * k), f"DEGRAU {n} · {nome.upper()}", font=fnt("InterDisplay-Black.otf", int(4.2 * k)), fill=OFF, anchor="mm")
        d.text((ox + 50 * k, oy + 74 * k), "conquistada, não comprada.", font=fnt("Inter-Medium.otf", int(2.8 * k)), fill=GRAY, anchor="mm")
    return f

card("Camiseta Base", "Unissex · dry-fit", camiseta(GRAF, det_camiseta),
     ["Poliamida com elastano, toque gelado, secagem rápida.", "Grafite, off-white e verde-limão. Símbolo no peito esquerdo."], "01-camiseta-base.png")
card("Legging Degraus", "Feminina · cintura alta", legging,
     ["Três faixas refletivas subindo pela lateral, como degraus.", "Compressão média, não transparente, bolso lateral para celular."], "02-legging-degraus.png")
card("Top Base", "Feminino · médio impacto", top,
     ["Alças largas, bojo removível, faixa verde-limão no elástico.", "Combina com a Legging Degraus."], "03-top-base.png")
card("Short 2 em 1", "Masculino · com bermuda interna", shorts,
     ["Tecido leve com bermuda de compressão por dentro.", "Bolso para celular na interna, cordão verde-limão."], "04-short-2em1.png")
card("Corta-vento Viagem", "Unissex · linha 'onde você estiver'", corta_vento,
     ["Leve, repele água, dobra dentro do próprio bolso.", "Pensado para quem treina no hotel e na rua."], "05-corta-vento.png")
card("Acessórios", "Boné · garrafa · meias · toalha", acessorios,
     ["Itens de entrada e de kit de boas-vindas.", "Brinde do plano anual e da turma de fundadores."], "06-acessorios.png")
for n, nome in [(1, "Base"), (2, "Ritmo"), (3, "Força"), (4, "Performance"), (5, "Topo")]:
    card(f"Camiseta Degrau {n}", "Edição de conquista · não está à venda", camiseta(GRAF, det_conquista(n, nome)),
         [f"Quem sobe para o Degrau {n} no app ganha esta camiseta.", "Número grande nas costas, só para assinantes."], f"07-conquista-degrau-{n}.png", fundo="#DDE6B8" if n == 5 else PAPER)
print(sorted(os.listdir(OUT)))
