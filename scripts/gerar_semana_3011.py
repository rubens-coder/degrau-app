"""Semana de 30/11 a 06/12/2026: 3 carrosséis (N1-N3), capas e 2 Reels de texto animado (R-A, R-B).
Uso: DEGRAU_OUT=pasta python3 scripts/gerar_semana_3011.py"""
import os, subprocess, tempfile
from PIL import Image, ImageDraw
import degrau_arte as A
from degrau_arte import slide, rich, bars, BLACK, SEMI, MED, LIME, GRAF, OFF, GRAY

os.makedirs(A.OUT, exist_ok=True)

def carrossel(prefixo, capa, telas, cta, capa_clara=False):
    total = len(telas) + 2
    slide(f"{prefixo}-1.png", capa[0], capa[1], dark=not capa_clara, tsize=118, page=f"1/{total}")
    for i, (t, b) in enumerate(telas, start=2):
        slide(f"{prefixo}-{i}.png", t, b, page=f"{i}/{total}", kicker=f"{i-1}", tsize=104)
    slide(f"{prefixo}-{total}.png", cta[0], cta[1], dark=False, tsize=110, page=f"{total}/{total}")

carrossel("N1-hotel",
  ("15 min no *quarto do hotel*", "Sem equipamento e sem barulho para o vizinho. Salva para a próxima viagem →"),
  [("Agachamento *na cadeira*", "Sente e levante da cadeira sem usar as mãos. Desça devagar. 3 séries de 10."),
   ("Flexão na *cama*", "Mãos na beirada de uma cama firme, corpo reto da cabeça aos pés. 3 séries de 8 a 10."),
   ("Ponte de *glúteo*", "Deitado, pés no chão: suba o quadril e segure 2 segundos lá em cima. 3 séries de 12."),
   ("Prancha *curta*", "Antebraços no chão, corpo reto, sem prender a respiração. 3 vezes de 20 a 30 segundos."),
   ("Como *montar*", "Faça os 4 em sequência, descanse 1 minuto e repita 3 vezes. Cerca de 15 minutos.")],
  ("Viajou? *Estou viajando*", "No app da DEGRAU, um botão troca o treino do dia pela versão de hotel. Abertura 12/12."))

carrossel("N2-mitos",
  ("Mito ou *verdade*?", "5 frases que todo mundo já ouviu sobre treino. Arrasta →"),
  [("Agachamento faz mal ao *joelho*?", "MITO. Bem feito e com a carga certa, ele fortalece o joelho. O problema é técnica ruim e exagero."),
   ("Suar mais queima mais *gordura*?", "MITO. Suor é o corpo se resfriando. Calor e roupa grossa não aumentam o resultado."),
   ("Abdominal tira a *barriga*?", "MITO. Não dá para perder gordura num ponto só. Funciona treinar o corpo todo, com constância."),
   ("Preciso treinar todo *dia*?", "MITO. Para quem está começando, 2 a 3 treinos por semana já trazem resultado. Descanso faz parte."),
   ("Treino curto *funciona*?", "VERDADE. 20 a 30 minutos bem feitos, toda semana, valem mais que 2 horas uma vez por mês.")],
  ("Ficou alguma *dúvida*?", "Manda nos comentários. O Eduardo (CREF3/SC 009244) responde."), capa_clara=True)

carrossel("N3-comece",
  ("Comece *aqui*", "3 exercícios para quem nunca treinou ou parou há muito tempo →"),
  [("Sentar e *levantar*", "Da cadeira, sem usar as mãos. É a base para subir escada e levantar do sofá com facilidade."),
   ("Flexão na *parede*", "Mãos na parede na altura do peito, corpo reto: aproxime e afaste. Prepara braços e peito."),
   ("Marcha no *lugar*", "Suba os joelhos, um de cada vez, por 1 minuto. Esquenta o corpo e treina o fôlego."),
   ("Quanto *fazer*", "2 a 3 vezes por semana: 2 séries de 10 dos dois primeiros e 1 minuto de marcha. Achou fácil? É por aí que se começa.")],
  ("Isso é o *Degrau 1*", "Abertura 12/12 às 9h. Desafio Sobe 21 grátis a partir de 04/01. Link na bio."))

# ---------- Reels de texto animado (9:16) ----------
RW, RH = 1080, 1920
def card_reel(path, linhas, destaque_ultima=False, pequeno=None):
    im = Image.new("RGB", (RW, RH), GRAF); d = ImageDraw.Draw(im)
    w = bars(d, 90, 150, 54, [OFF, OFF, LIME])
    d.text((90 + w + 20, 177), "DEGRAU", font=BLACK(46), fill=OFF, anchor="lm")
    y = 700
    for i, l in enumerate(linhas):
        cor = LIME if (destaque_ultima and i == len(linhas) - 1) else OFF
        y = rich(d, 90, y, l.upper(), BLACK(104), cor, LIME, RW - 180, lh=1.05) + 30
    if pequeno: rich(d, 90, y + 30, pequeno, SEMI(44), GRAY, GRAY, RW - 180, lh=1.3)
    d.text((90, RH - 170), "@degrau.fit · Treino que sobe com você.", font=SEMI(40), fill=GRAY)
    d.rectangle([0, RH - 16, RW, RH], fill=LIME)
    im.save(path)

def fim_reel(path, linha):
    im = Image.new("RGB", (RW, RH), GRAF); d = ImageDraw.Draw(im)
    h = 220; u = h / 4.6; w = 3 * u * 1.5 + 2 * u * .55
    bars(d, (RW - w) / 2, 560, h, [OFF, OFF, LIME])
    d.text((RW / 2, 560 + h + 110), "DEGRAU", font=BLACK(140), fill=OFF, anchor="mm")
    d.text((RW / 2, 560 + h + 220), "Treino que sobe com você.", font=BLACK(56), fill=LIME, anchor="mm")
    d.text((RW / 2, 1400), linha, font=SEMI(48), fill=OFF, anchor="mm")
    d.text((RW / 2, 1470), "degrau.fit · @degrau.fit", font=SEMI(40), fill=GRAY, anchor="mm")
    im.save(path)

def reel(nome, cards, fim, dur=2.4):
    tmp = tempfile.mkdtemp(); arqs = []
    for i, (ls, dest, peq) in enumerate(cards):
        p = f"{tmp}/c{i}.png"; card_reel(p, ls, dest, peq); arqs.append(p)
    p = f"{tmp}/fim.png"; fim_reel(p, fim); arqs.append(p)
    durs = [dur] * len(cards) + [3.0]; fade = 0.35
    cmd = ["ffmpeg", "-y", "-loglevel", "error"]
    for a, t in zip(arqs, durs): cmd += ["-loop", "1", "-t", str(t), "-i", a]
    f, off, last = "", 0.0, "0:v"
    for i in range(1, len(arqs)):
        off += durs[i - 1] - fade
        out = f"v{i}"
        f += f"[{last}][{i}:v]xfade=transition=fade:duration={fade}:offset={off:.2f}[{out}];"
        last = out
    f += f"[{last}]fps=30,format=yuv420p[o]"
    cmd += ["-filter_complex", f, "-map", "[o]", "-c:v", "libx264", "-crf", "20", "-movflags", "+faststart", os.path.join(A.OUT, nome + ".mp4")]
    mudo = f"{tmp}/mudo.mp4"; cmd[-1] = mudo
    subprocess.run(cmd, check=True)
    # trilha própria (scripts/trilha.py), sem música de terceiros
    import trilha, wave, numpy as np
    seg = sum(durs) - fade * (len(durs) - 1)
    x = (trilha.gerar(seg, sum(map(ord, nome))) * 32767).astype(np.int16)
    with wave.open(f"{tmp}/som.wav", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(trilha.SR); w.writeframes(np.stack([x, x], 1).tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mudo, "-i", f"{tmp}/som.wav", "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-shortest", "-movflags", "+faststart",
                    os.path.join(A.OUT, nome + ".mp4")], check=True)
    Image.open(arqs[0]).save(os.path.join(A.OUT, nome + "-capa.png"))

reel("RA-preguica", [
    (["Você não desistiu por *preguiça.*"], False, None),
    (["Você começou *forte demais.*"], False, None),
    (["Sem *plano.*"], False, None),
    (["E mediu tudo pela *balança.*"], False, None),
    (["Aqui é diferente:", "um degrau por vez."], True, "Treino no seu nível, em casa, na academia ou no hotel."),
  ], "Abertura 12/12 · 9h")

reel("RB-iniciante", [
    (["Todo iniciante na *1ª semana:*"], False, None),
    (["Dia 1:", "\"vou treinar *todo dia!*\""], False, None),
    (["Dia 2:", "não consegue *sentar.*"], False, None),
    (["Dia 3:", "\"acho que não é *pra mim.*\""], False, None),
    (["Começando no degrau certo,", "isso não acontece."], True, "Teste de nível de 3 minutos no app."),
  ], "Abertura 12/12 · 9h")

print(sorted(f for f in os.listdir(A.OUT) if f[:2] in ("N1", "N2", "N3", "RA", "RB")))
