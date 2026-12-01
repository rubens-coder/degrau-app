"""Aplica a identidade visual DEGRAU num clipe (ex.: os gerados no Canva).
Gera duas versões:
  - <nome>-reels-9x16.mp4 : vertical para Reels/Stories, com selo, título, faixa verde, cartão final e trilha própria.
  - <nome>-site-16x9.mp4  : horizontal para o site, discreta (selo pequeno + tratamento de cor), sem áudio, em loop.
Uso: python3 scripts/marca_video.py ENTRADA.mp4 SAIDA_DIR "Título curto" "Linha de apoio"
"""
import os, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont

F = "/usr/share/fonts/opentype/inter/"
LIME, GRAF, OFF, GRAY = (200, 241, 53), (21, 23, 28), (245, 245, 240), (154, 160, 168)
fnt = lambda n, s: ImageFont.truetype(F + n, s)

def barras(d, x, y, h, cores):
    u = h / 4.6; bw, gap = u * 1.5, u * 0.55
    for i, (bh, c) in enumerate(zip([h * .43, h * .7, h], cores)):
        bx = x + i * (bw + gap); d.rounded_rectangle([bx, y + h - bh, bx + bw, y + h], radius=u * .28, fill=c)
    return 3 * bw + 2 * gap

def selo(d, x, y, h):
    w = barras(d, x, y, h, [OFF, OFF, LIME])
    d.text((x + w + h * 0.35, y + h / 2), "DEGRAU", font=fnt("InterDisplay-Black.otf", int(h * 0.9)), fill=OFF, anchor="lm")

def overlay_reels(W, H, titulo, apoio, path):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    # degradê escuro embaixo e em cima para leitura
    for y in range(H):
        a = int(max(0, (y - H * 0.55) / (H * 0.45)) * 210) or int(max(0, (H * 0.16 - y) / (H * 0.16)) * 150)
        d.line([(0, y), (W, y)], fill=GRAF + (a,))
    selo(d, 70, 90, 54)
    ft = fnt("InterDisplay-Black.otf", 96)
    linhas, cur = [], ""
    for w in titulo.upper().split():
        t = (cur + " " + w).strip()
        if d.textlength(t, font=ft) > W - 140: linhas.append(cur); cur = w
        else: cur = t
    linhas.append(cur)
    y = H - 520 - (len(linhas) - 1) * 100
    for i, l in enumerate(linhas):
        d.text((70, y + i * 100), l, font=ft, fill=LIME if i == len(linhas) - 1 else OFF)
    d.text((70, y + len(linhas) * 100 + 45), apoio, font=fnt("Inter-SemiBold.otf", 42), fill=OFF)
    d.text((70, H - 150), "degrau.fit · Treino que sobe com você.", font=fnt("Inter-SemiBold.otf", 38), fill=GRAY)
    d.rectangle([0, H - 14, W, H], fill=LIME + (255,))
    im.save(path)

def overlay_site(W, H, path):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for y in range(H):  # vinheta leve embaixo para o texto do site
        a = int(max(0, (y - H * 0.5) / (H * 0.5)) * 140)
        d.line([(0, y), (W, y)], fill=GRAF + (a,))
    selo(d, W - 300, H - 90, 40)
    im.save(path)

def cartao_final(W, H, path):
    im = Image.new("RGB", (W, H), GRAF); d = ImageDraw.Draw(im)
    h = 220; w = barras(d, 0, 0, 1, [GRAF] * 3)  # só para medir
    u = h / 4.6; w = 3 * u * 1.5 + 2 * u * .55
    barras(d, (W - w) / 2, H * 0.30, h, [OFF, OFF, LIME])
    f = fnt("InterDisplay-Black.otf", 140)
    d.text((W / 2, H * 0.30 + h + 110), "DEGRAU", font=f, fill=OFF, anchor="mm")
    d.text((W / 2, H * 0.30 + h + 220), "Treino que sobe com você.", font=fnt("InterDisplay-ExtraBold.otf", 56), fill=LIME, anchor="mm")
    d.text((W / 2, H * 0.74), "degrau.fit · @degrau.fit", font=fnt("Inter-SemiBold.otf", 46), fill=OFF, anchor="mm")
    d.text((W / 2, H * 0.74 + 70), "Resp. técnico CREF3/SC 009244", font=fnt("Inter-Medium.otf", 36), fill=GRAY, anchor="mm")
    im.save(path)

def run(cmd): subprocess.run(cmd, check=True)

def main(entrada, saida, titulo, apoio):
    os.makedirs(saida, exist_ok=True)
    nome = os.path.splitext(os.path.basename(entrada))[0]
    tmp = tempfile.mkdtemp()
    grade = "eq=contrast=1.08:saturation=0.85:brightness=-0.03,colorbalance=gs=0.03:bs=-0.02"
    # --- Reels 9:16: recorte central, cor da marca, overlay, + cartão final de 2,5 s
    overlay_reels(1080, 1920, titulo, apoio, f"{tmp}/ov_r.png"); cartao_final(1080, 1920, f"{tmp}/fim.png")
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", entrada, "-i", f"{tmp}/ov_r.png",
         "-filter_complex", f"[0:v]scale=-2:1920,crop=1080:1920,{grade},fps=30[v];[v][1:v]overlay=0:0,format=yuv420p[o]",
         "-map", "[o]", "-an", "-c:v", "libx264", "-crf", "20", f"{tmp}/a.mp4"])
    run(["ffmpeg", "-y", "-loglevel", "error", "-loop", "1", "-t", "2.5", "-i", f"{tmp}/fim.png",
         "-vf", "fps=30,format=yuv420p,fade=t=in:st=0:d=0.4", "-c:v", "libx264", "-crf", "20", f"{tmp}/b.mp4"])
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{tmp}/a.mp4", "-i", f"{tmp}/b.mp4",
         "-filter_complex", "[0:v]setsar=1[x];[1:v]setsar=1[y];[x][y]concat=n=2:v=1[o]", "-map", "[o]", "-c:v", "libx264", "-crf", "20",
         "-movflags", "+faststart", f"{tmp}/mudo.mp4"])
    # trilha própria da DEGRAU (scripts/trilha.py), mixada com o som ambiente do clipe quando houver
    import trilha, wave, numpy as np
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{tmp}/mudo.mp4"],
                               capture_output=True, text=True).stdout.strip() or 10)
    x = (trilha.gerar(dur, sum(map(ord, nome))) * 32767).astype(np.int16)
    with wave.open(f"{tmp}/som.wav", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(trilha.SR); w.writeframes(np.stack([x, x], 1).tobytes())
    tem_audio = bool(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", entrada],
                                    capture_output=True, text=True).stdout.strip())
    if tem_audio:
        filtro = "[1:a]volume=0.35[amb];[2:a]volume=0.9[mus];[mus][amb]amix=inputs=2:duration=first:normalize=0[a]"
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{tmp}/mudo.mp4", "-i", entrada, "-i", f"{tmp}/som.wav",
             "-filter_complex", filtro, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-shortest",
             "-movflags", "+faststart", os.path.join(saida, f"{nome}-reels-9x16.mp4")])
    else:
        run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{tmp}/mudo.mp4", "-i", f"{tmp}/som.wav", "-map", "0:v", "-map", "1:a",
             "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-shortest", "-movflags", "+faststart",
             os.path.join(saida, f"{nome}-reels-9x16.mp4")])
    # --- Site 16:9: discreto, leve, sem áudio
    overlay_site(1280, 720, f"{tmp}/ov_s.png")
    run(["ffmpeg", "-y", "-loglevel", "error", "-i", entrada, "-i", f"{tmp}/ov_s.png",
         "-filter_complex", f"[0:v]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,{grade},fps=30[v];[v][1:v]overlay=0:0,format=yuv420p[o]",
         "-map", "[o]", "-an", "-c:v", "libx264", "-crf", "26", "-preset", "slow", "-movflags", "+faststart",
         os.path.join(saida, f"{nome}-site-16x9.mp4")])
    print("ok", saida)

if __name__ == "__main__":
    main(*sys.argv[1:5])
