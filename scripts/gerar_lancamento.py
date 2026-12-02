"""Artes do lançamento (11 a 20/12): feed 4:5 e Stories 9:16.
Uso: DEGRAU_OUT=pasta python3 scripts/gerar_lancamento.py"""
import os
from PIL import Image, ImageDraw
import degrau_arte as A
from degrau_arte import slide, bars, rich, BLACK, MED, SEMI, XB, LIME, GRAF, OFF, GRAY, M

os.makedirs(A.OUT, exist_ok=True)

# ---------- FEED ----------
# 10/12 já é o "Em breve" do pré-lançamento. A partir de 11/12:
slide("L01-amanha.png", "*Amanhã* a gente abre.", "Sábado, 12/12, às 9h: live com o Eduardo e abertura das 50 vagas de fundador. \\n Ative as notificações do perfil.", tsize=140)

slide("L02-abriu-1.png", "*Abriu.* \\n Turma de fundadores.", "50 vagas. Preço de fundador para sempre, enquanto mantiver a assinatura. Arrasta →", dark=False, tsize=130, page="1/4")
slide("L02-abriu-2.png", "O que você *recebe*", "Treino do seu degrau, em casa, na academia ou no hotel. Vídeo de cada exercício. Check-in semanal. Planilha nova a cada 4 semanas. Responsável técnico com CREF.", page="2/4")
def preco(d, y):
    d.text((M, y + 30), "R$ 39,90", font=BLACK(170), fill=LIME)
    d.text((M, y + 230), "por mês · fundador", font=SEMI(40), fill=OFF)
    d.text((M, y + 290), "depois da turma: R$ 49,90", font=MED(34), fill=GRAY)
slide("L02-abriu-3.png", "Preço de *fundador*", None, page="3/4", extra=preco)
slide("L02-abriu-4.png", "Como *entrar*", "1. Acesse degrau.fit (link na bio). \\n 2. Crie sua conta e faça o teste de nível. \\n 3. Assine e comece hoje. \\n Sem fidelidade. 7 dias de arrependimento.", page="4/4")

obj = [("Não tenho *tempo*", "Treinos de 20 a 45 minutos. Você informa o tempo que tem e o treino se adapta."),
       ("Nunca *treinei*", "O Degrau 1 foi feito para você: começa leve, aprende o movimento e só sobe quando estiver pronto."),
       ("Viajo *muito*", "Botão \"Estou viajando\": o treino do dia vira versão de hotel, no mesmo degrau. Sem perder a sequência."),
       ("E se eu não *gostar*?", "Sem fidelidade e com 7 dias de arrependimento com devolução integral. Cancelamento em um clique."),
       ("Quem garante que é *seguro*?", "Questionário de saúde antes de começar e responsável técnico: Eduardo Geremias Lopes, CREF3/SC 009244.")]
slide("L03-duvidas-1.png", "5 *dúvidas* antes de entrar", "Respondidas sem enrolação. Arrasta →", tsize=124, page="1/6")
for i, (t, b) in enumerate(obj, start=2):
    slide(f"L03-duvidas-{i}.png", t, b, page=f"{i}/6", tsize=124)

def contagem(n):
    def f(d, y):
        d.text((M, y + 10), str(n), font=BLACK(300), fill=LIME)
        d.text((M, y + 340), "de 50 vagas restantes", font=SEMI(44), fill=OFF)
    return f
slide("L04-ultimas-vagas.png", "Últimas *vagas*", "Quando fechar, o preço de fundador não volta. Link na bio.", tsize=140)
slide("L05-encerrado.png", "Turma de fundadores *encerrada*.", "Obrigado a quem subiu o primeiro degrau com a gente. \\n Próxima chance: Desafio Sobe 21, grátis, em 04/01.", dark=False, tsize=118)

# ---------- STORIES (1080x1920) ----------
SW, SH = 1080, 1920
def story(name, titulo, corpo=None, dark=True, extra=None, tsize=130):
    img = Image.new("RGB", (SW, SH), GRAF if dark else LIME)
    d = ImageDraw.Draw(img)
    fg = OFF if dark else GRAF
    w = bars(d, M, 170, 56, [fg, fg, LIME if dark else "#FFFFFF"])
    d.text((M + w + 20, 198), "DEGRAU", font=BLACK(48), fill=fg, anchor="lm")
    y = rich(d, M, 520, titulo.upper(), BLACK(tsize), fg, LIME if dark else GRAF, SW - 2 * M, lh=1.04)
    if corpo:
        y = rich(d, M, y + 40, corpo, MED(50), "#B9BDC4" if dark else "#2B2F14", LIME if dark else GRAF, SW - 2 * M, lh=1.35)
    if extra: extra(d, y)
    # área do adesivo (link / enquete / contagem) fica livre entre 1350 e 1650
    d.text((M, SH - 150), "@degrau.fit · Treino que sobe com você.", font=SEMI(36), fill=GRAY if dark else "#3A3F12")
    img.save(os.path.join(A.OUT, name))

story("S01-amanha-9h.png", "Amanhã, *9h*", "Live com o Eduardo + abertura da turma de fundadores. \\n Coloque o lembrete aqui embaixo.")
story("S02-live-agora.png", "Live *agora*", "Treino junto de 20 minutos e tudo sobre a DEGRAU. Entre pelo link abaixo.", dark=False)
story("S03-abriu.png", "*Abriu!*", "50 vagas de fundador por R$ 39,90/mês. \\n Toque no link abaixo.")
for n in (40, 30, 20, 10, 5):
    def big(d, y, n=n):
        d.text((M, y + 20), str(n), font=BLACK(380), fill=LIME)
        d.text((M, y + 440), "vagas restantes", font=SEMI(56), fill=OFF)
    story(f"S04-restam-{n}.png", "Turma de *fundadores*", None, extra=big)
story("S05-ultimas-24h.png", "Últimas *24 horas*", "Depois disso, o preço de fundador não volta. Link abaixo.")
story("S06-duvidas.png", "Ficou alguma *dúvida*?", "Mande na caixinha abaixo que a gente responde nos Stories.")
story("S07-encerrado.png", "*Encerrado.* Obrigado!", "Bem-vindos, fundadores. \\n Desafio Sobe 21 grátis em 04/01.", dark=False)
print(sorted(os.listdir(A.OUT)))
