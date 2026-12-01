"""DEGRAU deitada (3 degraus + nome à direita): peças em STL.
Uso: python3 parede_h.py LARGURA_MM ESPESSURA_MM PASTA [--slogan] [--so-simbolo]"""
import sys, os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'parede3d.py')).read()
exec(src.split('# ---- composição')[0].replace('L = float(sys.argv[1]); OUT = sys.argv[2]', ''))
L = float(sys.argv[1]); ESP = float(sys.argv[2]); OUT = sys.argv[3]
COM_SLOGAN = '--slogan' in sys.argv; SO_SIMBOLO = '--so-simbolo' in sys.argv
g, cap, _ = glifos("InterDisplay-Black.otf", "DEGRAU")
x0 = min(p.bounds[0] for _, p in g); x1 = max(p.bounds[2] for _, p in g)
# em unidades de H (altura da barra maior) = 1
u = 1/4.6; bw, gap, r = 1.5*u, 0.55*u, 0.28*u; sim_w = 3*bw + 2*gap
sc = 0.6 / cap; nome_w = (x1 - x0) * sc
total = sim_w if SO_SIMBOLO else sim_w + 0.23 + nome_w
Hmm = L / total
pecas = []
for i, k in enumerate([0.43, 0.7, 1.0]):
    bx = i*(bw+gap)*Hmm; rr = r*Hmm
    ret = box(bx+rr, rr, bx+bw*Hmm-rr, k*Hmm-rr).buffer(rr, resolution=32)
    pecas.append((f"barra-{i+1}", "verde-limao" if i == 2 else "branco", ret, ESP))
y_base = 0
if not SO_SIMBOLO:
    tx = (sim_w + 0.23) * Hmm; ty = 0.2 * Hmm
    for k, (c, p) in enumerate(g):
        p = affinity.translate(affinity.scale(affinity.translate(p, -x0, 0), sc*Hmm, sc*Hmm, origin=(0, 0)), tx, ty)
        pecas.append((f"nome-{k+1}-{c}", "branco", p, ESP))
    if COM_SLOGAN:
        g2, _, xh = glifos("Inter-SemiBold.otf", "Treino que sobe com você.")
        a0 = min(p.bounds[0] for _, p in g2); a1 = max(p.bounds[2] for _, p in g2); s2 = nome_w*Hmm/(a1-a0)
        sl = [affinity.scale(affinity.translate(p, -a0, 0), s2, s2, origin=(0, 0)) for _, p in g2]
        top = max(p.bounds[3] for p in sl)
        sl = [affinity.translate(p, tx, -0.12*Hmm - top) for p in sl]
        pecas.append(("slogan", "branco", unary_union(sl), min(ESP, 6.0)))
os.makedirs(OUT, exist_ok=True)
allp = unary_union([p for _, _, p, _ in pecas]); X0, Y0, X1, Y1 = allp.bounds
junto = '--junto' in sys.argv   # peças na posição final, um arquivo por cor (para o termocolante)
if junto:
    for cor in ("branco", "verde-limao"):
        ms = []
        for n, c, p, e in pecas:
            if c != cor: continue
            for pp in (p.geoms if p.geom_type == "MultiPolygon" else [p]):
                ms.append(trimesh.creation.extrude_polygon(affinity.translate(pp, -X0, -Y0), e))
        trimesh.util.concatenate(ms).export(f"{OUT}/{cor}.stl")
else:
    for n, c, p, e in pecas:
        b0 = p.bounds
        ms = [trimesh.creation.extrude_polygon(affinity.translate(pp, -b0[0], -b0[1]), e) for pp in (p.geoms if p.geom_type == "MultiPolygon" else [p])]
        trimesh.util.concatenate(ms).export(f"{OUT}/{c}_{n}.stl")
        print(f"{c:12s} {n:12s} {b0[2]-b0[0]:6.0f} x {b0[3]-b0[1]:4.0f} x {e:.1f} mm")
svgp = ""
for n, c, p, e in pecas:
    for pp in (p.geoms if p.geom_type == "MultiPolygon" else [p]):
        d = "".join("M" + " L".join(f"{x-X0:.2f} {Y1-y:.2f}" for x, y in ring.coords) + "Z" for ring in [pp.exterior, *pp.interiors])
        svgp += f'<path d="{d}" fill="{"#eef7c8" if c=="verde-limao" else "#e6e6e6"}" stroke="#000" stroke-width="0.5" fill-rule="evenodd"/>'
open(f"{OUT}/composicao.svg", "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {X1-X0:.2f} {Y1-Y0:.2f}">{svgp}</svg>')
print(f"conjunto {X1-X0:.0f} x {Y1-Y0:.0f} mm, espessura {ESP} mm")
