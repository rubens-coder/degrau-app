"""Gera os posts de pré-lançamento e as capas de destaque da DEGRAU (PNG)."""
import os
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "instagram-pre-lancamento")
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
        if raw == "\\n":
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


# ---------- POST 1 · Manifesto (carrossel, 5 telas) ----------
slide("01-manifesto-1.png", "Treino que *sobe* com você.", "Chega de começar e parar. Aqui você evolui um degrau por vez.", tsize=128, page="1/5")
slide("01-manifesto-2.png", "Você não desiste por *preguiça*.", "Desiste porque começa forte demais, sem plano, e mede tudo pela balança.", page="2/5")
slide("01-manifesto-3.png", "Seu nível. Seu tempo. *Seu lugar.*", "Em casa, na academia, no hotel ou no parque, de 20 a 45 minutos. O treino vai aonde você vai.", page="3/5")
slide("01-manifesto-4.png", "A cada 4 semanas, *um degrau acima.*", "Você registra, a gente acompanha, e a planilha nova chega no ponto certo para você continuar evoluindo.", page="4/5")
slide("01-manifesto-5.png", "DEGRAU. *Um por vez.*", "Abertura: sábado, 12/12, às 9h. \\n Comenta *LISTA* para entrar na lista de fundadores.", dark=False, tsize=128, page="5/5")

# ---------- POST 2 · Como funciona (carrossel, 6 telas) ----------
passos = [
    ("Faça o *teste de nível*", "9 perguntas, 3 minutos: objetivo, experiência, onde treina, quanto tempo tem e sua saúde."),
    ("Receba o treino do *seu degrau*", "Planilha montada para o seu nível, para casa ou academia."),
    ("Aprenda *cada exercício*", "Vídeo de frente e de lado, com o erro mais comum e a versão mais fácil e mais difícil."),
    ("Conte como foi a *semana*", "Check-in de 1 minuto: treinos feitos, carga, cintura, cansaço e dor."),
    ("A cada 4 semanas, *planilha nova*", "Mais difícil, no ponto certo. É assim que você não estaciona."),
]
slide("02-como-funciona-1.png", "Como funciona a *DEGRAU*", "5 passos simples. \\n Arrasta para o lado →", tsize=124, page="1/6")
for i, (t, b) in enumerate(passos, start=2):
    def num(d, y, i=i):
        d.text((W - M, H - 170), f"0{i-1}", font=BLACK(300), fill="#262A31", anchor="rs")
    slide(f"02-como-funciona-{i}.png", t, b, page=f"{i}/6", kicker=f"Passo {i-1}", extra=num)

# ---------- POST 3 · Ciclo de 4 semanas (carrossel, 5 telas) ----------
semanas = [("Semana 1", "*Aprender*", "Carga leve, foco total na técnica."),
           ("Semana 2", "*Somar*", "Um pouco mais de volume: mais séries ou repetições."),
           ("Semana 3", "*Desafiar*", "A semana mais forte do ciclo."),
           ("Semana 4", "*Recuperar*", "Menos volume. O corpo assimila e fica mais forte. E aí: degrau novo.")]
slide("03-ciclo-1.png", "Por que seu treino muda a cada *4 semanas*", "Fazer sempre o mesmo treino faz o corpo parar de responder.", page="1/5")
for i, (k, t, b) in enumerate(semanas, start=2):
    def prog(d, y, i=i):
        x0, yb = M, H - 260
        for s in range(4):
            c = LIME if s == i - 2 else "#2A2E36"
            d.rounded_rectangle([x0 + s * 230, yb - 40 - s * 40, x0 + s * 230 + 200, yb], radius=14, fill=c)
    slide(f"03-ciclo-{i}.png", t, b, page=f"{i}/5", kicker=k, tsize=150, extra=prog)

# ---------- POST 4 · Os 5 degraus (carrossel, 6 telas) ----------
niveis = [("Base", "Para quem nunca treinou ou parou há muito tempo. Aprender o movimento e criar o hábito."),
          ("Ritmo", "1 a 3 meses de constância. Mais volume e os primeiros circuitos."),
          ("Força", "3 a 6 meses. Cargas maiores e exercícios mais desafiadores."),
          ("Performance", "6 a 12 meses. Divisão por grupos e técnicas de intensidade."),
          ("Topo", "Mais de 1 ano. Periodização completa para continuar evoluindo.")]
def escada(d, y, ativo=None):
    x0, yb = M, H - 230
    for s in range(5):
        c = LIME if (ativo is None or s == ativo) else "#2A2E36"
        if ativo is None: c = LIME if s == 4 else OFF
        d.rounded_rectangle([x0 + s * 180, yb - 70 - s * 70, x0 + s * 180 + 150, yb], radius=14, fill=c)
slide("04-degraus-1.png", "Os 5 *degraus*", "Você começa onde está. E sobe quando estiver pronto.", tsize=140, page="1/6", extra=lambda d, y: escada(d, y))
for i, (n, b) in enumerate(niveis, start=2):
    slide(f"04-degraus-{i}.png", f"*{n}*", b, page=f"{i}/6", kicker=f"Degrau {i-1}", tsize=150,
          extra=lambda d, y, a=i-2: escada(d, y, a))

# ---------- POST 5 · Frase (único, fundo limão) ----------
slide("05-frase.png", "20 minutos *feitos* valem mais que 1 hora *sonhada*.", None, dark=False, tsize=118)

# ---------- POST 6 · Quem está por trás (único) ----------
def selo(d, y):
    d.rounded_rectangle([M, y + 20, M + 520, y + 110], radius=45, outline=LIME, width=4)
    d.text((M + 260, y + 65), "CREF3/SC 009244", font=SEMI(38), fill=LIME, anchor="mm")
slide("06-responsavel-tecnico.png", "Quem está por *trás*", "Eduardo Geremias Lopes, Profissional de Educação Física e responsável técnico da DEGRAU. Cada treino passa pelo olhar dele antes de chegar até você.", tsize=118, extra=selo)

# ---------- POST 7 · Fundadores (único) ----------
slide("07-fundadores.png", "*50 vagas* de fundador", "Quem entra primeiro paga menos: preço de fundador enquanto mantiver a assinatura. \\n Comenta *LISTA* para garantir seu lugar.", tsize=124)

# ---------- POST 8 · Desafio Sobe 21 (único) ----------
def data(d, y):
    d.rounded_rectangle([M, y + 20, M + 470, y + 120], radius=20, fill=LIME)
    d.text((M + 235, y + 70), "COMEÇA 04/01", font=BLACK(50), fill=GRAF, anchor="mm")
slide("08-desafio-sobe-21.png", "Desafio *Sobe 21*", "21 dias de treino guiado, de graça, para você começar o ano subindo o primeiro degrau.", tsize=140, kicker="Grátis", extra=data)

# ---------- POST 9 · Em breve (único, fundo limão) ----------
img, d = canvas(dark=False)
bars(d, M, 300, 260, [GRAF, GRAF, "#FFFFFF"])
d.text((M, 680), "DEGRAU", font=BLACK(190), fill=GRAF)
d.text((M, 880), "um por vez.", font=XB(84), fill=GRAF)
d.text((M, 1030), "TREINO ONLINE · ABERTURA 12/12 ÀS 9H", font=SEMI(34), fill="#2B2F14")
footer(d, dark=False, page="em breve")
save(img, "09-em-breve.png")

# ---------- Capas de destaque (1080x1920) ----------
def destaque(name, label, icon):
    img = Image.new("RGB", (1080, 1920), GRAF)
    d = ImageDraw.Draw(img)
    cx, cy, r = 540, 860, 300
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=LIME, width=14)
    icon(d, cx, cy)
    d.text((cx, cy + r + 120), label, font=BLACK(84), fill=OFF, anchor="mm")
    img.save(os.path.join(OUT, name))

def ic_bars(d, cx, cy):
    u = 280 / 4.6 * 1.2; bars(d, cx - (4.5 * u + 1.1 * u) / 2, cy - 140, 280, [OFF, OFF, LIME], unit=u)
def ic_txt(t, s=230):
    return lambda d, cx, cy: d.text((cx, cy), t, font=BLACK(s), fill=LIME, anchor="mm")
def ic_person(d, cx, cy):
    d.ellipse([cx - 70, cy - 170, cx + 70, cy - 30], fill=LIME)
    d.rounded_rectangle([cx - 140, cy, cx + 140, cy + 170], radius=90, fill=LIME)
def ic_cycle(d, cx, cy):
    for s in range(4):
        d.rounded_rectangle([cx - 190 + s * 100, cy + 120 - (s + 1) * 60, cx - 110 + s * 100, cy + 120], radius=10, fill=LIME if s == 3 else OFF)

destaque("D1-comece-aqui.png", "COMECE AQUI", ic_bars)
destaque("D2-como-funciona.png", "COMO FUNCIONA", ic_cycle)
destaque("D3-quem-somos.png", "QUEM SOMOS", ic_person)
destaque("D4-desafio.png", "DESAFIO", ic_txt("21"))
destaque("D5-duvidas.png", "DÚVIDAS", ic_txt("?", 300))
destaque("D6-resultados.png", "RESULTADOS", ic_txt("↗", 300))

print(sorted(os.listdir(OUT)))
