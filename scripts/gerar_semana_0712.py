"""Semana da abertura (07 a 13/12/2026): carrossel N4-aquecimento e o selo de nível dos Reels "3 níveis".
Uso: DEGRAU_OUT=pasta python3 scripts/gerar_semana_0712.py
Os Reels R F/RG são gerados no Canva; depois de aplicar marca_video.py, use niveis() para pôr o selo de cada degrau."""
import os, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageColor
import degrau_arte as A
from degrau_arte import slide, bars, BLACK, SEMI, LIME, GRAF, OFF

os.makedirs(A.OUT, exist_ok=True)

def carrossel(prefixo, capa, telas, cta, capa_clara=False):
    total = len(telas) + 2
    slide(f"{prefixo}-1.png", capa[0], capa[1], dark=not capa_clara, tsize=118, page=f"1/{total}")
    for i, (t, b) in enumerate(telas, start=2):
        slide(f"{prefixo}-{i}.png", t, b, page=f"{i}/{total}", kicker=f"{i-1}", tsize=104)
    slide(f"{prefixo}-{total}.png", cta[0], cta[1], dark=False, tsize=110, page=f"{total}/{total}")

def selo_nivel(path, n, nome, W=1080, H=1920):
    """Selo transparente 'DEGRAU n · Nome' para sobrepor no vídeo."""
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    x, y = 70, 230
    d.rounded_rectangle([x, y, x + 560, y + 150], radius=28, fill=ImageColor.getrgb(GRAF) + (225,))
    w = bars(d, x + 34, y + 38, 74, [LIME if i < {1: 1, 3: 2, 5: 3}.get(n, 1) else OFF for i in range(3)])
    d.text((x + 34 + w + 26, y + 52), f"DEGRAU {n}", font=BLACK(54), fill=LIME, anchor="lm")
    d.text((x + 34 + w + 26, y + 108), nome, font=SEMI(38), fill=OFF, anchor="lm")
    im.save(path)

def niveis(entrada, saida, faixas):
    """faixas: [(inicio_s, fim_s, n, nome), ...] sobre o vídeo já com a marca (1080x1920)."""
    tmp = tempfile.mkdtemp(); cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", entrada]
    for i, (_, _, n, nome) in enumerate(faixas):
        p = f"{tmp}/n{i}.png"; selo_nivel(p, n, nome); cmd += ["-i", p]
    f, last = "", "0:v"
    for i, (a, b, _, _) in enumerate(faixas, start=1):
        f += f"[{last}][{i}:v]overlay=0:0:enable='between(t,{a},{b})'[v{i}];"; last = f"v{i}"
    cmd += ["-filter_complex", f.rstrip(";"), "-map", f"[{last}]", "-map", "0:a?", "-c:v", "libx264", "-crf", "20",
            "-c:a", "copy", "-movflags", "+faststart", saida]
    subprocess.run(cmd, check=True)

if __name__ == "__main__" and len(sys.argv) == 1:
    carrossel("N4-aquecimento",
      ("Aquecimento de *5 minutos*", "Antes de qualquer treino, em casa, na academia ou no hotel. Salva →"),
      [("Marcha no *lugar*", "Suba os joelhos, um de cada vez, balançando os braços. 1 minuto."),
       ("Círculos de *braço*", "Braços abertos, círculos pequenos que vão crescendo. 30 segundos para frente e 30 para trás."),
       ("Agachamento *curto*", "Desça só até onde for confortável e suba devagar. 10 vezes."),
       ("Abre e *fecha*", "Passo para o lado abrindo os braços, volta e troca de lado. 1 minuto, sem pular."),
       ("Inclinação com *rotação*", "Pés afastados, leve a mão até o joelho oposto e volte. 10 de cada lado.")],
      ("Agora sim: *treino*", "Na DEGRAU o aquecimento já vem no treino do dia. Abertura sábado, 12/12, às 9h."))
    print(sorted(f for f in os.listdir(A.OUT) if f.startswith("N4")))
