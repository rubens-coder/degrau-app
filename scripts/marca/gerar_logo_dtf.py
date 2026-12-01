"""Gera a logo da DEGRAU em vetor (SVG com texto em curvas) para DTF."""
import os, sys, json
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

OUT = sys.argv[1]
F = "/usr/share/fonts/opentype/inter/"
LIME, GRAF, OFF = "#C8F135", "#15171C", "#F5F5F0"
WHITE, BLACKC = "#FFFFFF", "#000000"

def text_path(fontfile, text, cap_h=None, x_h=None):
    """Devolve (path_d, largura, altura) com o topo das letras em y=0 e a base em y=altura."""
    tt = TTFont(F + fontfile); gs = tt.getGlyphSet()
    upm = tt["head"].unitsPerEm
    os2 = tt["OS/2"]
    ref = os2.sCapHeight if cap_h else os2.sxHeight
    s = (cap_h or x_h) / ref
    blob = hb.Blob.from_file_path(F + fontfile); font = hb.Font(hb.Face(blob))
    buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties(); hb.shape(font, buf)
    pen = SVGPathPen(gs, ntos=lambda v: f"{v:.3f}".rstrip("0").rstrip("."))
    x = 0; first = None; last = 0
    order = tt.getGlyphOrder()
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        name = order[info.codepoint]
        g = gs[name]
        # sidebearing: alinhar a borda esquerda real em 0
        tp = TransformPen(pen, (s, 0, 0, -s, (x + pos.x_offset) * s, ref * s))
        g.draw(tp)
        x += pos.x_advance
    from fontTools.pens.boundsPen import BoundsPen
    # bounds reais
    bp = BoundsPen(gs); x2 = 0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        g = gs[order[info.codepoint]]
        g.draw(TransformPen(bp, (s, 0, 0, -s, x2 * s, ref * s))); x2 += pos.x_advance
    xmin, ymin, xmax, ymax = bp.bounds
    return pen.getCommands(), (xmin, ymin, xmax, ymax)

def bars(h, cols):
    u = h / 4.6; bw, gap, r = u * 1.5, u * 0.55, u * 0.28
    out = []
    for i, (k, c) in enumerate(zip([0.43, 0.7, 1.0], cols)):
        bh = h * k
        out.append(f'<rect x="{i*(bw+gap):.3f}" y="{h-bh:.3f}" width="{bw:.3f}" height="{bh:.3f}" rx="{r:.3f}" fill="{c}"/>')
    return "".join(out), 3 * bw + 2 * gap

def svg(w, h, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.3f} {h:.3f}" '
            f'width="{w:.3f}" height="{h:.3f}">{body}</svg>')

H = 100.0
SLOGAN = "Treino que sobe com você."

def slogan_path(largura):
    """Slogan ajustado para ocupar exatamente a largura pedida."""
    d, (a0, b0, a1, b1) = text_path("Inter-SemiBold.otf", SLOGAN, x_h=10)
    return text_path("Inter-SemiBold.otf", SLOGAN, x_h=10 * largura / (a1 - a0))

def horizontal(fg, acc, assinatura=False, sig=None):
    b, bw = bars(H, [fg, fg, acc])
    cap = H * 0.6
    d, (x0, y0, x1, y1) = text_path("InterDisplay-Black.otf", "DEGRAU", cap_h=cap)
    tx = bw + H * 0.23 - x0
    ty = (H - cap) / 2
    body = b + f'<path transform="translate({tx:.3f} {ty:.3f})" d="{d}" fill="{fg}"/>'
    W = tx + x1; Ht = H
    if assinatura:   # slogan embaixo do nome, na mesma largura dele
        d2, (a0, b0, a1, b1) = slogan_path(x1 - x0)
        sy = H + H * 0.12 - b0
        body += f'<path transform="translate({tx + x0 - a0:.3f} {sy:.3f})" d="{d2}" fill="{sig or fg}"/>'
        Ht = sy + b1
    return svg(W, Ht, body)

def vertical(fg, acc, assinatura=False, sig=None):
    b, bw = bars(H, [fg, fg, acc])
    cap = H * 0.46
    d, (x0, y0, x1, y1) = text_path("InterDisplay-Black.otf", "DEGRAU", cap_h=cap)
    tw = x1 - x0; W = max(tw, bw)
    ty = H + H * 0.373
    body = f'<g transform="translate({(W-bw)/2:.3f} 0)">{b}</g>'
    body += f'<path transform="translate({(W-tw)/2 - x0:.3f} {ty:.3f})" d="{d}" fill="{fg}"/>'
    Ht = ty + cap
    if assinatura:
        d2, (a0, b0, a1, b1) = slogan_path(tw)
        sy = Ht + H * 0.12 - b0
        body += f'<path transform="translate({(W-tw)/2 - a0:.3f} {sy:.3f})" d="{d2}" fill="{sig or fg}"/>'
        Ht = sy + b1
    return svg(W, Ht, body)

def simbolo(fg, acc):
    b, bw = bars(H, [fg, fg, acc]); return svg(bw, H, b)

def assinatura(fg):
    d, (x0, y0, x1, y1) = slogan_path(500)
    return svg(x1 - x0, y1 - y0, f'<path transform="translate({-x0:.3f} {-y0:.3f})" d="{d}" fill="{fg}"/>')

# versões de cor: nome -> (cor principal, cor de destaque)
CORES = {
    "para-tecido-escuro": (OFF, LIME),
    "para-tecido-claro": (GRAF, LIME),
    "uma-cor-branco": (WHITE, WHITE),
    "uma-cor-preto": (GRAF, GRAF),
}
os.makedirs(OUT, exist_ok=True)
for cn, (fg, acc) in CORES.items():
    open(f"{OUT}/degrau-horizontal_{cn}.svg", "w").write(horizontal(fg, acc))
    open(f"{OUT}/degrau-vertical_{cn}.svg", "w").write(vertical(fg, acc))
    open(f"{OUT}/degrau-simbolo_{cn}.svg", "w").write(simbolo(fg, acc))
    sig = LIME if cn == "para-tecido-escuro" else fg
    open(f"{OUT}/degrau-horizontal-slogan_{cn}.svg", "w").write(horizontal(fg, acc, True, sig))
    open(f"{OUT}/degrau-vertical-slogan_{cn}.svg", "w").write(vertical(fg, acc, True, sig))
    open(f"{OUT}/slogan_{cn}.svg", "w").write(assinatura(fg))
print(len(os.listdir(OUT)), "svgs")
