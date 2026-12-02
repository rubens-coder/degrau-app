"""Vídeo institucional DEGRAU (motion graphics, sem áudio), 1080x1920 (Reels/Stories) e 1920x1080 (site).
Uso: python3 scripts/video_institucional.py SAIDA_DIR"""
import os, subprocess, sys, math
from PIL import Image, ImageDraw, ImageFont

OUT = sys.argv[1] if len(sys.argv) > 1 else "."
os.makedirs(OUT, exist_ok=True)
F = "/usr/share/fonts/opentype/inter/"
LIME, GRAF, OFF, GRAY, GRAF3 = (200, 241, 53), (21, 23, 28), (245, 245, 240), (154, 160, 168), (38, 42, 49)
FPS = 30

def fnt(n, s): return ImageFont.truetype(F + n, s)
def ease(t): t = max(0, min(1, t)); return 1 - (1 - t) ** 3
def fade(t, a, b, d=0.35):
    if t < a or t > b: return 0
    return min(1, (t - a) / d, (b - t) / d)

# cenas: (início, fim, função)
def cenas(W, H, k):
    big, mid, small = int(118 * k), int(64 * k), int(40 * k)
    M = int(90 * k)

    def texto(d, linhas, y, t0, t, size, cor_hl=LIME, center=False):
        """linhas: lista de (texto, destaque_bool). Desliza de baixo e aparece."""
        f = fnt("InterDisplay-Black.otf", size)
        maxw = W - 2 * M
        while size > 40 and max(d.textlength(tx.upper(), font=f) for tx, _ in linhas) > maxw:
            size -= 4; f = fnt("InterDisplay-Black.otf", size)
        for i, (tx, hl) in enumerate(linhas):
            p = ease((t - t0 - i * 0.12) / 0.5)
            if p <= 0: continue
            a = int(255 * p)
            cor = (cor_hl if hl else OFF) + (a,)
            yy = y + i * size * 1.05 + (1 - p) * 40 * k
            x = (W - d.textlength(tx.upper(), font=f)) / 2 if center else M
            d.text((x, yy), tx.upper(), font=f, fill=cor)

    def barras(d, x, ybase, h, t, t0, n=3, alturas=None, ativo=None):
        alturas = alturas or [0.43, 0.7, 1.0]
        u = h / 4.6; bw, gap = u * 1.5, u * 0.55
        for i in range(n):
            p = ease((t - t0 - i * 0.15) / 0.45)
            bh = h * alturas[i] * p
            cor = LIME if (i == n - 1 if ativo is None else i == ativo) else OFF
            if bh > 1:
                d.rounded_rectangle([x + i * (bw + gap), ybase - bh, x + i * (bw + gap) + bw, ybase], radius=u * 0.28, fill=cor)
        return n * bw + (n - 1) * gap

    def c_abertura(d, t):  # 0-3.2
        w = 3 * 1.5 * (300 * k / 4.6) + 2 * 0.55 * (300 * k / 4.6)
        barras(d, (W - w) / 2, H * 0.48, 300 * k, t, 0.2)
        p = ease((t - 1.3) / 0.6)
        if p > 0:
            f = fnt("InterDisplay-Black.otf", int(150 * k))
            tw = d.textlength("DEGRAU", font=f)
            d.text(((W - tw) / 2, H * 0.53 + (1 - p) * 30 * k), "DEGRAU", font=f, fill=OFF + (int(255 * p),))
        p2 = ease((t - 2.0) / 0.6)
        if p2 > 0:
            f = fnt("InterDisplay-ExtraBold.otf", int(56 * k))
            tw = d.textlength("Treino que sobe com você.", font=f)
            d.text(((W - tw) / 2, H * 0.53 + 175 * k), "Treino que sobe com você.", font=f, fill=LIME + (int(255 * p2),))

    def c_preguica(d, t):
        texto(d, [("Você não", False), ("desiste por", False), ("preguiça.", True)], H * 0.36, 3.2, t, big)

    def c_porque(d, t):
        texto(d, [("Você desiste", False), ("porque começa", False), ("forte demais.", True)], H * 0.30, 6.6, t, big)
        p = ease((t - 7.6) / 0.5)
        if p > 0:
            f = fnt("Inter-Medium.otf", int(46 * k))
            d.text((M, H * 0.30 + 3 * big * 1.05 + 30 * k), "Sem plano. Medindo tudo pela balança.", font=f, fill=GRAY + (int(255 * p),))

    def c_nivel(d, t):
        texto(d, [("Aqui você", False), ("começa no", False), ("seu nível.", True)], H * 0.22, 10.0, t, big)
        barras(d, M, H * 0.80, 360 * k, t, 10.6, n=5, alturas=[0.2, 0.4, 0.6, 0.8, 1.0], ativo=0)
        p = ease((t - 11.6) / 0.4)
        if p > 0:
            f = fnt("Inter-SemiBold.otf", int(40 * k))
            d.text((M, H * 0.80 + 30 * k), "Degrau 1 · Base", font=f, fill=LIME + (int(255 * p),))

    def c_onde(d, t):
        f = fnt("InterDisplay-Black.otf", big)
        for i, (w, hl) in enumerate([("Em casa.", False), ("Na academia.", False), ("No hotel.", True), ("No parque.", False)]):
            p = ease((t - 13.8 - i * 0.55) / 0.45)
            if p > 0:
                d.text((M, H * 0.27 + i * big * 1.25 + (1 - p) * 40 * k), w.upper(), font=f, fill=(LIME if hl else OFF) + (int(255 * p),))
        p = ease((t - 16.2) / 0.5)
        if p > 0:
            fm = fnt("Inter-Medium.otf", int(46 * k))
            d.text((M, H * 0.27 + 4 * big * 1.25 + 30 * k), "De 20 a 45 minutos. Onde você estiver.", font=fm, fill=GRAY + (int(255 * p),))

    def c_sobe(d, t):
        texto(d, [("A cada", False), ("4 semanas,", False), ("um degrau", True), ("acima.", True)], H * 0.14, 17.6, t, int(104 * k))
        sub = min(4, max(0, int((t - 18.6) / 0.55)))
        barras(d, M, H * 0.82, 420 * k, t, 18.2, n=5, alturas=[0.2, 0.4, 0.6, 0.8, 1.0], ativo=sub)
        nomes = ["Base", "Ritmo", "Força", "Performance", "Topo"]
        f = fnt("Inter-SemiBold.otf", int(40 * k))
        d.text((M, H * 0.82 + 30 * k), f"Degrau {sub+1} · {nomes[sub]}", font=f, fill=LIME)

    def c_cref(d, t):
        texto(d, [("Cada treino", False), ("aprovado por", False), ("um profissional.", True)], H * 0.30, 21.6, t, big)
        p = ease((t - 22.6) / 0.5)
        if p > 0:
            f = fnt("Inter-SemiBold.otf", int(44 * k))
            y = H * 0.30 + 3 * big * 1.05 + 60 * k
            d.rounded_rectangle([M, y, M + 620 * k, y + 90 * k], radius=45 * k, outline=LIME + (int(255 * p),), width=int(4 * k))
            d.text((M + 310 * k, y + 45 * k), "CREF3/SC 009244", font=f, fill=LIME + (int(255 * p),), anchor="mm")
            fm = fnt("Inter-Medium.otf", int(38 * k))
            d.text((M, y + 120 * k), "Resp. técnico: Eduardo Geremias Lopes", font=fm, fill=GRAY + (int(255 * p),))

    def c_final(d, t):
        w = 3 * 1.5 * (240 * k / 4.6) + 2 * 0.55 * (240 * k / 4.6)
        barras(d, (W - w) / 2, H * 0.40, 240 * k, t, 25.0)
        p = ease((t - 25.6) / 0.5)
        if p > 0:
            f = fnt("InterDisplay-Black.otf", int(140 * k))
            tw = d.textlength("DEGRAU", font=f)
            d.text(((W - tw) / 2, H * 0.43), "DEGRAU", font=f, fill=OFF + (int(255 * p),))
            fs = fnt("InterDisplay-ExtraBold.otf", int(54 * k))
            tw = d.textlength("Treino que sobe com você.", font=fs)
            d.text(((W - tw) / 2, H * 0.43 + 165 * k), "Treino que sobe com você.", font=fs, fill=LIME + (int(255 * p),))
        p2 = ease((t - 26.6) / 0.5)
        if p2 > 0:
            for i, (tx, cor, sz) in enumerate([("degrau.fit · @degrau.fit", OFF, 46), ("Abertura: 12/12, às 9h", GRAY, 40)]):
                ff = fnt("Inter-SemiBold.otf", int(sz * k))
                tw = d.textlength(tx, font=ff)
                d.text(((W - tw) / 2, H * 0.72 + i * 70 * k), tx, font=ff, fill=cor + (int(255 * p2),))

    return [(0, 3.2, c_abertura), (3.2, 6.6, c_preguica), (6.6, 10.0, c_porque), (10.0, 13.6, c_nivel),
            (13.6, 17.4, c_onde), (17.4, 21.4, c_sobe), (21.4, 24.8, c_cref), (24.8, 30.0, c_final)]

FOTOS_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "video_fotos")
FUNDOS = [(0, 3.2, "014"), (3.2, 6.6, "088"), (6.6, 10.0, "000"), (10.0, 13.6, "112"),
          (13.6, 17.4, "112"), (17.4, 21.4, "012"), (21.4, 24.8, "114")]
_cache = {}
def fundo(W, H, t):
    for a, b, n in FUNDOS:
        if a <= t < b:
            if n not in _cache:
                _cache[n] = Image.open(os.path.join(FOTOS_DIR, f"img-{n}.png")).convert("RGB")
            im = _cache[n]
            p = (t - a) / (b - a)
            z = 1.0 + 0.12 * p                      # zoom lento
            esc = max(W / im.width, H / im.height) * z
            nw, nh = int(im.width * esc), int(im.height * esc)
            # foco: no vertical, centraliza na pessoa (terço central/direito da imagem)
            fx = {"014": 0.55, "012": 0.55, "088": 0.45, "112": 0.55, "000": 0.75, "114": 0.6}[n]
            x = int((nw - W) * fx + (p - 0.5) * 30)
            y = int((nh - H) * 0.5)
            img = im.resize((nw, nh), Image.LANCZOS).crop((x, y, x + W, y + H))
            # escurece para o texto ler bem (mais embaixo e em cima)
            if ("ov", W, H) not in _cache:
                ov = Image.new("L", (W, H))
                for yy in range(H):
                    ov.paste(int(150 + 80 * abs(yy / H - 0.55) * 2), (0, yy, W, yy + 1))
                _cache[("ov", W, H)] = ov
            ov = _cache[("ov", W, H)]
            img = Image.composite(Image.new("RGB", (W, H), GRAF), img, ov)
            alpha = fade(t, a, b, 0.3)
            if alpha < 1:
                img = Image.blend(Image.new("RGB", (W, H), GRAF), img, alpha)
            return img
    return Image.new("RGB", (W, H), GRAF)

def render(W, H, nome, fotos=False):
    k = min(W / 1080, H / 1920) if H > W else H / 1080 * 0.9
    sc = cenas(W, H, k)
    dur = 30.0
    path = os.path.join(OUT, nome)
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                           "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20",
                           "-movflags", "+faststart", path], stdin=subprocess.PIPE)
    for n in range(int(dur * FPS)):
        t = n / FPS
        img = fundo(W, H, t) if fotos else Image.new("RGB", (W, H), GRAF)
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(layer)
        for a, b, fn in sc:
            if a - 0.01 <= t < b:
                alpha = fade(t, a, b, 0.3)
                fn(d, t)
                if alpha < 1:
                    r, g, bb, aa = layer.split()
                    aa = aa.point(lambda v: int(v * alpha))
                    layer = Image.merge("RGBA", (r, g, bb, aa))
        img.paste(layer, (0, 0), layer)
        # barra de progresso discreta (degraus)
        ImageDraw.Draw(img).rectangle([0, H - 8, int(W * t / dur), H], fill=LIME)
        ff.stdin.write(img.tobytes())
    ff.stdin.close(); ff.wait()
    print("ok", path)

render(1080, 1920, "DEGRAU-institucional-9x16.mp4")
render(1080, 1920, "DEGRAU-institucional-pessoas-9x16.mp4", fotos=True)
