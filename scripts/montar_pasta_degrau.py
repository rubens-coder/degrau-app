"""Monta a pasta DEGRAU organizada por data e categoria, a partir do calendário de conteúdo.
Uso: python3 scripts/montar_pasta_degrau.py DESTINO [--zip ARQUIVO.zip]
Estrutura:
  DEGRAU/00-LEIA-ME.md                   calendário completo, na ordem de postagem
  DEGRAU/01-Instagram/AAAA-MM-DD_dia/    um subpasta por dia, com HHhMM_tipo_titulo/ (artes, vídeo e legenda.txt)
  DEGRAU/02-Stories-extras/              stories de reserva (vagas restantes, últimas 24h, etc.)
  DEGRAU/03-Destaques/                   capas dos destaques do perfil
  DEGRAU/04-Marca/                       logos, roupas e modelo de referência
  DEGRAU/05-Documentos/                  plano, pendências, coleção, método e novas receitas
"""
import datetime, os, re, shutil, sys, unicodedata, zipfile

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONT = os.path.join(RAIZ, "site", "conteudo")
src = open(os.path.join(RAIZ, "scripts", "gerar_pagina_conteudo.py"), encoding="utf-8").read()
ini, fim = src.index("def r("), src.index("def fmt(")
ns = {}; exec(src[ini:fim], ns)
POSTS, STORIES_EXTRA, DESTAQUES = ns["POSTS"], ns["STORIES_EXTRA"], ns["DESTAQUES"]
DIAS = ["seg", "ter", "qua", "qui", "sex", "sab", "dom"]

def slug(t, n=40):
    t = unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode()
    t = re.sub(r"[^A-Za-z0-9]+", "-", t).strip("-").lower()
    return t[:n].strip("-")

def categoria(tipo):
    t = tipo.lower()
    return "reels" if "reels" in t else "story" if "story" in t else "carrossel" if "carrossel" in t else "feed"

def arquivo(nome):
    if nome.startswith("video:"):
        return os.path.join(CONT, nome[6:] + ".mp4")
    return os.path.join(CONT, "img", nome + ".jpg")

def montar(destino):
    base = os.path.join(destino, "DEGRAU")
    if os.path.isdir(base): shutil.rmtree(base)
    os.makedirs(base)
    leia = ["# DEGRAU · material de conteúdo", "",
            f"Gerado em {datetime.date.today():%d/%m/%Y} a partir de degrau.fit/conteudo. Cada pasta de dia tem uma subpasta por post, "
            "na ordem do horário, com as artes numeradas, o vídeo (se houver) e a legenda pronta em `legenda.txt`.", "",
            "Antes de postar: Reels com pessoas geradas por IA levam o rótulo \"Informações de IA\"; posts marcados "
            "\"AGUARDA OK DO EDUARDO\" só vão ao ar depois da aprovação dele (CREF3/SC 009244).", "",
            "| Data | Hora | Categoria | Post | Pasta |", "|---|---|---|---|---|"]
    faltando = []
    for d, h, tipo, fs, tit, leg in sorted(POSTS, key=lambda p: (p[0], p[1])):
        dt = datetime.date.fromisoformat(d)
        pdia = f"{d}_{DIAS[dt.weekday()]}"
        cat = categoria(tipo)
        ppost = f"{h.replace(':', 'h')}_{cat}_{slug(tit)}"
        alvo = os.path.join(base, "01-Instagram", pdia, ppost)
        os.makedirs(alvo, exist_ok=True)
        for i, f in enumerate(fs, start=1):
            a = arquivo(f)
            if not os.path.exists(a): faltando.append(a); continue
            ext = os.path.splitext(a)[1]
            nome = f"{i:02d}_{os.path.basename(a)}" if len(fs) > 1 else os.path.basename(a)
            shutil.copy2(a, os.path.join(alvo, nome))
        with open(os.path.join(alvo, "legenda.txt"), "w", encoding="utf-8") as fh:
            fh.write(f"{dt:%d/%m/%Y} ({DIAS[dt.weekday()]}) às {h}\n{tipo}\n\n{tit}\n\n{leg}\n")
        leia.append(f"| {dt:%d/%m} {DIAS[dt.weekday()]} | {h} | {cat} | {tit} | `01-Instagram/{pdia}/{ppost}` |")
    for pasta, nomes in (("02-Stories-extras", STORIES_EXTRA), ("03-Destaques", DESTAQUES)):
        os.makedirs(os.path.join(base, pasta), exist_ok=True)
        for n in nomes:
            a = arquivo(n)
            if os.path.exists(a): shutil.copy2(a, os.path.join(base, pasta))
            else: faltando.append(a)
    shutil.copytree(os.path.join(CONT, "marca"), os.path.join(base, "04-Marca"))
    os.makedirs(os.path.join(base, "05-Documentos"))
    for f in sorted(os.listdir(os.path.join(RAIZ, "docs"))):
        if f.endswith(".md"): shutil.copy2(os.path.join(RAIZ, "docs", f), os.path.join(base, "05-Documentos"))
    if os.path.isdir(os.path.join(RAIZ, "docs", "colecao")):
        shutil.copytree(os.path.join(RAIZ, "docs", "colecao"), os.path.join(base, "05-Documentos", "colecao"))
    with open(os.path.join(base, "00-LEIA-ME.md"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(leia) + "\n")
    return base, faltando

if __name__ == "__main__":
    base, faltando = montar(sys.argv[1])
    if "--zip" in sys.argv:
        z = sys.argv[sys.argv.index("--zip") + 1]
        with zipfile.ZipFile(z, "w", zipfile.ZIP_DEFLATED) as zf:
            for r, _, fs in os.walk(base):
                for f in sorted(fs):
                    p = os.path.join(r, f); zf.write(p, os.path.relpath(p, os.path.dirname(base)))
    print("ok", base, "| arquivos faltando:", len(faltando))
    for f in faltando: print("  falta:", f)
