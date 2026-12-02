"""DEGRAU na parede: gera as peças (STL) e o gabarito em tamanho real.
Uso: python3 parede3d.py LARGURA_MM PASTA_SAIDA"""
import sys, os, json
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
from shapely import affinity
import trimesh

L = float(sys.argv[1]); OUT = sys.argv[2]
F = "/usr/share/fonts/opentype/inter/"
MESA = 300.0          # maior lado que cabe com folga na mesa da H2D (mm)
ESP_GRANDE, ESP_SLOGAN = 15.0, 8.0
SLOGAN = "Treino que sobe com você."
NOMES = ["Base", "Ritmo", "Forca", "Performance", "Topo"]

def bez(p0, p1, p2, p3, n=24):
    return [tuple((1-t)**3*a + 3*(1-t)**2*t*b + 3*(1-t)*t*t*c + t**3*d for a, b, c, d in zip(p0, p1, p2, p3))
            for t in [i/n for i in range(1, n+1)]]
def qbez(p0, p1, p2, n=16):
    return [tuple((1-t)**2*a + 2*(1-t)*t*b + t*t*c for a, b, c in zip(p0, p1, p2)) for t in [i/n for i in range(1, n+1)]]

def glifos(fontfile, text):
    """Lista de (caractere, polígono shapely em unidades da fonte, y para cima)."""
    tt = TTFont(F + fontfile); gs = tt.getGlyphSet(); order = tt.getGlyphOrder()
    font = hb.Font(hb.Face(hb.Blob.from_file_path(F + fontfile)))
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(font, buf)
    out = []; x = 0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        pen = DecomposingRecordingPen(gs); gs[order[info.codepoint]].draw(pen)
        conts = []; cur = []
        for op, a in pen.value:
            if op == "moveTo": cur = [a[0]]
            elif op == "lineTo": cur.append(a[0])
            elif op == "curveTo": cur += bez(cur[-1], *a)
            elif op == "qCurveTo": cur += qbez(cur[-1], *a)
            elif op in ("closePath", "endPath"):
                if len(cur) > 2: conts.append(cur)
                cur = []
        shape = None
        for c in sorted((Polygon(c).buffer(0) for c in conts), key=lambda p: -p.area):
            shape = c if shape is None else shape.symmetric_difference(c)
        if shape is not None and not shape.is_empty:
            out.append((text[info.cluster], affinity.translate(shape, x + pos.x_offset, 0)))
        x += pos.x_advance
    return out, tt["OS/2"].sCapHeight, tt["OS/2"].sxHeight

# ---- composição em milímetros, origem no canto de baixo à esquerda, y para cima ----
g, cap, _ = glifos("InterDisplay-Black.otf", "DEGRAU")
x0 = min(p.bounds[0] for _, p in g); x1 = max(p.bounds[2] for _, p in g)
s = L / (x1 - x0)
nome = [(c, affinity.scale(affinity.translate(p, -x0, 0), s, s, origin=(0, 0))) for c, p in g]
cap_mm = cap * s
bw = L / (5 + 4 * 0.3667); gap = bw * 0.3667; hb_ = L * 0.36; r = bw * 0.187

g2, _, xh = glifos("Inter-SemiBold.otf", SLOGAN)
a0 = min(p.bounds[0] for _, p in g2); a1 = max(p.bounds[2] for _, p in g2)
s2 = L / (a1 - a0)
slog = [(c, affinity.scale(affinity.translate(p, -a0, 0), s2, s2, origin=(0, 0))) for c, p in g2]
desc = -min(p.bounds[1] for _, p in slog); asc = max(p.bounds[3] for _, p in slog)

y_slog = desc                      # linha de base do slogan
y_nome = y_slog + asc + gap * 0.8  # base do nome
y_bar = y_nome + cap_mm + gap      # base das barras
ALT = y_bar + hb_
slog = [(c, affinity.translate(p, 0, y_slog)) for c, p in slog]
nome = [(c, affinity.translate(p, 0, y_nome)) for c, p in nome]

pecas = []  # (arquivo, cor, polígono, espessura)
for i in range(5):
    h = hb_ * (0.28 + 0.18 * i); bx = i * (bw + gap)
    ret = box(bx + r, y_bar + r, bx + bw - r, y_bar + h - r).buffer(r, resolution=24)
    cor = "verde-limao" if i == 4 else "grafite"
    if h > MESA:   # não cabe inteira na mesa: divide ao meio
        meio = y_bar + h / 2
        pecas.append((f"barra-{i+1}-{NOMES[i]}_parte-de-baixo", cor, ret.intersection(box(bx-1, y_bar-1, bx+bw+1, meio)), ESP_GRANDE))
        pecas.append((f"barra-{i+1}-{NOMES[i]}_parte-de-cima", cor, ret.intersection(box(bx-1, meio, bx+bw+1, y_bar+h+1)), ESP_GRANDE))
    else:
        pecas.append((f"barra-{i+1}-{NOMES[i]}", cor, ret, ESP_GRANDE))
for k, (c, p) in enumerate(nome):
    pecas.append((f"nome-{k+1}-{c}", "grafite", p, ESP_GRANDE))
# slogan: um arquivo por palavra, letras já na distância certa
pal = []; atual = []; idx = 0
for ch in SLOGAN:
    if ch == " ":
        pal.append(atual); atual = []
    else:
        atual.append(slog[idx][1]); idx += 1
pal.append(atual)
for k, (w, ps) in enumerate(zip(SLOGAN.split(" "), pal)):
    nomearq = w.replace("ê", "e").replace(".", "")
    pecas.append((f"slogan-{k+1}-{nomearq}", "grafite", unary_union(ps), ESP_SLOGAN))

os.makedirs(OUT + "/pecas-stl", exist_ok=True)
rel = []; svg = ""
for nomea, cor, poly, esp in pecas:
    partes = list(poly.geoms) if poly.geom_type == "MultiPolygon" else [poly]
    bx0, by0, bx1, by1 = poly.bounds
    malhas = [trimesh.creation.extrude_polygon(affinity.translate(pp, -bx0, -by0), esp) for pp in partes]
    m = trimesh.util.concatenate(malhas)
    m.export(f"{OUT}/pecas-stl/{cor}_{nomea}.stl")
    rel.append(dict(peca=nomea, cor=cor, larg=round(bx1-bx0), alt=round(by1-by0), esp=esp, soltas=len(partes),
                    cabe=(bx1-bx0) <= 320 and (by1-by0) <= 320, vol=sum(x.volume for x in malhas)/1000))
    fill = "#C8F135" if cor == "verde-limao" else "#15171C"
    for pp in partes:
        d = "M" + " L".join(f"{x:.2f} {ALT-y:.2f}" for x, y in pp.exterior.coords) + "Z"
        for it in pp.interiors: d += "M" + " L".join(f"{x:.2f} {ALT-y:.2f}" for x, y in it.coords) + "Z"
        svg += f'<path d="{d}" fill="{fill}" fill-rule="evenodd"/>'
open(f"{OUT}/composicao.svg", "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {L:.2f} {ALT:.2f}" width="{L:.2f}mm" height="{ALT:.2f}mm">{svg}</svg>')
json.dump(dict(L=L, ALT=ALT, pecas=rel, cap=cap_mm, xh=xh*s2, bw=bw, hb=hb_), open(f"{OUT}/medidas.json", "w"), indent=1)
print(f"conjunto {L:.0f} x {ALT:.0f} mm | letra do nome {cap_mm:.0f} mm | barra {bw:.0f} mm de largura, a maior com {hb_:.0f} mm | slogan: altura do x {xh*s2:.0f} mm")
for r_ in rel: print(f"{r_['cor']:12s} {r_['peca']:38s} {r_['larg']:4d} x {r_['alt']:4d} x {r_['esp']:.0f} mm  soltas={r_['soltas']} cabe={r_['cabe']} vol={r_['vol']:.0f} cm3")
