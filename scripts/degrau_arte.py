"""Gera os posts de pré-lançamento e as capas de destaque da DEGRAU (PNG)."""
import os
from PIL import Image, ImageDraw, ImageFont

OUT = os.environ.get("DEGRAU_OUT", "out")
os.makedirs(OUT, exist_ok=True)

LIME, GRAF, OFF, GRAY = "#C8F135", "#15171C", "#F5F5F0", "#8A8F98"
F = "/usr/share/fonts/opentype/inter/"
def font(name, size): return ImageFont.truetype(F + name, size)
BLACK = lambda s: font("InterDisplay-Black.otf", s)
XB = lambda s: font("InterDisplay-ExtraBold.otf", s)
MED = lambda s: font("Inter-Medium.otf", s)
SEMI = lambda s: font("Inter-SemiBold.otf", s)

W, H = 1080, 1350
M = 96  # margem


def bars(d, x, y, h, colors, unit=None):
    """Desenha o símbolo (3 barras subindo) com base em (x, y+h)."""
    u = unit or h / 4.6
    bw, gap = u * 1.5, u * 0.55
    hs = [h * 0.43, h * 0.7, h]
    for i, (bh, c) in enumerate(zip(hs, colors)):
        bx = x + i * (bw + gap)
        d.rounded_rectangle([bx, y + h - bh, bx + bw, y + h], radius=u * 0.28, fill=c)
    return 3 * bw + 2 * gap


def header(d, dark=True):
    fg = OFF if dark else GRAF
    acc = LIME if dark else GRAF
    w = bars(d, M, M, 46, [fg, fg, acc])
    d.text((M + w + 18, M + 23), "DEGRAU", font=BLACK(40), fill=fg, anchor="lm")


def footer(d, dark=True, page=None):
    c = GRAY if dark else "#3A3F12"
    d.text((M, H - M), "@degrau.fit", font=SEMI(30), fill=c, anchor="ls")
    d.text((W - M, H - M), page or "Treino que sobe com você.", font=SEMI(30), fill=c, anchor="rs")


def rich(d, x, y, text, fnt, base, hi, maxw, lh=1.08, align="left"):
    """Texto com quebra de linha; palavras entre *asteriscos* saem na cor de destaque."""
    lines, cur = [], []
    for raw in text.split(" "):
        if raw.lower() == "\\n":
            lines.append(cur); cur = []; continue
        test = " ".join(w for w, _ in cur + [(raw.replace("*", ""), 0)])
        if cur and d.textlength(test, font=fnt) > maxw:
            lines.append(cur); cur = []
        cur.append((raw.replace("*", ""), "*" in raw))
    if cur: lines.append(cur)
    size = fnt.size
    for ln in lines:
        lw = d.textlength(" ".join(w for w, _ in ln), font=fnt)
        cx = x if align == "left" else x - lw / 2
        for w, h in ln:
            d.text((cx, y), w, font=fnt, fill=hi if h else base)
            cx += d.textlength(w + " ", font=fnt)
        y += size * lh
    return y


def canvas(dark=True):
    img = Image.new("RGB", (W, H), GRAF if dark else LIME)
    return img, ImageDraw.Draw(img)


def save(img, name):
    img.save(os.path.join(OUT, name))


def slide(name, title, body=None, dark=True, tsize=112, page=None, kicker=None, extra=None):
    img, d = canvas(dark)
    header(d, dark)
    fg, hi, sub = (OFF, LIME, "#B9BDC4") if dark else (GRAF, OFF, "#2B2F14")
    if not dark: hi = GRAF
    y = 300
    if kicker:
        d.text((M, y), kicker.upper(), font=SEMI(34), fill=LIME if dark else GRAF)
        y += 70
    y = rich(d, M, y, title.upper(), BLACK(tsize), fg, hi if dark else GRAF, W - 2 * M, lh=1.04)
    if body:
        y += 40
        y = rich(d, M, y, body, MED(44), sub, LIME if dark else GRAF, W - 2 * M, lh=1.35)
    if extra: extra(d, y)
    footer(d, dark, page)
    save(img, name)


