// Uso: node scripts/gerar_exercicios.js [codigo ...]
// Gera as animações dos exercícios de casa/hotel (site/media/exercicios/<codigo>.svg) e a prévia (index.html).
// Cada SVG anima em loop com SMIL (<animate>), sem JavaScript: posição inicial -> final -> inicial, com pausa em cada ponta.
// Reaproveita a geometria e o estilo de scripts/gerar_aparelhos.js (mesma figura, mesmas cores).
const fs = require('fs');
const path = require('path');
const A = require('./gerar_aparelhos.js');
const { C, G, n1, P, add, ang, dist, ik, smooth, seg, circ, rect, arrow, arcArrow } = A;
const OUT = path.join(__dirname, '..', 'site', 'media', 'exercicios');
fs.mkdirSync(OUT, { recursive: true });

const lerp = (a, b, t) => a + (b - a) * t;
const lerpP = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const ease = (t) => 0.5 - 0.5 * Math.cos(Math.PI * t);

// ---------- descritores (cada pose devolve a mesma lista, na mesma ordem) ----------
const L = (pts, w, col) => ({ k: 'line', pts, w, col });
const F = (pts, col) => ({ k: 'fill', pts, col });
const O = (c, r, col, stroke, sw) => ({ k: 'circ', c, r, col, stroke, sw });

// figura de perfil (olhando para a direita). Mesmo desenho do gerador de aparelhos, em partes animáveis.
function figura(o) {
  const Ln = Object.assign({ torso: 150, ua: 85, fa: 80, th: 120, sh: 115, foot: 32 }, o.len || {});
  const H = o.hip, ta = o.torsoAng, fr = o.front || 1;
  const S = P(H, Ln.torso, ta);
  const fo = o.farOff || [-9, -7];
  const arm = (sh, hand, hint) => ik(sh, hand, Ln.ua, Ln.fa, hint);
  const leg = (hip, foot, hint, kneePos) => (kneePos ? [hip, kneePos, P(kneePos, Ln.sh, ang(kneePos, foot))] : ik(hip, foot, Ln.th, Ln.sh, hint));
  const aN = arm(S, o.hand, o.elbow), aF = arm(add(S, fo), o.handF || add(o.hand, fo), o.elbowF || o.elbow);
  const lN = leg(H, o.ankle, o.knee, o.kneePos), lF = leg(add(H, fo), o.ankleF || add(o.ankle, fo), o.kneeF || o.knee, o.kneePosF || (o.kneePos && add(o.kneePos, fo)));
  const u = [Math.cos(A.rad(ta)), Math.sin(A.rad(ta))];
  const v = [Math.cos(A.rad(ta + 90)) * fr, Math.sin(A.rad(ta + 90)) * fr];
  const T = (a, b) => [H[0] + u[0] * a * Ln.torso + v[0] * b, H[1] + u[1] * a * Ln.torso + v[1] * b];
  const shape = [[0.02, 22], [0.33, 20], [0.66, 28], [0.9, 23], [1.04, 7], [1.03, -14], [0.86, -24], [0.48, -18], [0.15, -26], [-0.08, -16], [-0.08, 10]].map(([a, b]) => T(a, b));
  const tilt = (o.headTilt || 0) * fr;
  const neckEnd = P(S, 22, ta + tilt), head = P(neckEnd, 26, ta + tilt);
  const fa = o.footAng ?? 0, faF = o.footAngF ?? fa;
  const parts = {
    far: [L([lF[0], lF[1]], 36, C.far), L([lF[1], lF[2]], 27, C.far), L([lF[2], P(lF[2], Ln.foot, faF)], 15, C.far),
      L([aF[0], aF[1]], 25, C.far), L([aF[1], aF[2]], 21, C.far), O(aF[2], 11, C.far)],
    body: [F(shape, C.body), L([S, neckEnd], 20, C.body), O(head, 26, C.body)],
    legN: [L([lN[0], lN[1]], 38, C.near), L([lN[1], lN[2]], 28, C.near), L([lN[2], P(lN[2], Ln.foot, fa)], 15, C.near)],
    armN: [O(P(S, 4, ta + 180), 17, C.near), L([aN[0], aN[1]], 26, C.near), L([aN[1], aN[2]], 22, C.near), O(aN[2], 11, C.near)],
  };
  return { ...parts, all: [...parts.far, ...parts.body, ...parts.legN, ...parts.armN], S, H, head, hand: aN[2], handF: aF[2], elbow: aN[1], knee: lN[1], ankle: lN[2], ankleF: lF[2] };
}

// figura de frente
function figuraFrente(o) {
  const cx = o.cx, sh = o.shY, hp = o.hipY, col = C.near;
  const shape = [[-18, sh - 8], [-50, sh + 6], [-44, sh + 52], [-31, hp - 38], [-38, hp + 6], [0, hp + 18], [38, hp + 6], [31, hp - 38], [44, sh + 52], [50, sh + 6], [18, sh - 8]].map(([x, y]) => [cx + x, y]);
  const sL = [cx - 42, sh + 10], sR = [cx + 42, sh + 10];
  const aL = ik(sL, o.hands[0], o.ua || 80, o.fa || 78, o.elbows[0]);
  const aR = ik(sR, o.hands[1], o.ua || 80, o.fa || 78, o.elbows[1]);
  const hL = [cx - 20, hp], hR = [cx + 20, hp];
  const lgL = o.knees ? [hL, o.knees[0], o.ankles[0]] : ik(hL, o.ankles[0], o.th || 112, o.sh || 106, [-1, 0]);
  const lgR = o.knees ? [hR, o.knees[1], o.ankles[1]] : ik(hR, o.ankles[1], o.th || 112, o.sh || 106, [1, 0]);
  const fL = o.feetDir ? o.feetDir[0] : [-24, 4], fR = o.feetDir ? o.feetDir[1] : [24, 4];
  return [
    L([lgL[0], lgL[1]], 38, col), L([lgL[1], lgL[2]], 28, col), L([lgL[2], add(lgL[2], fL)], 15, col),
    L([lgR[0], lgR[1]], 38, col), L([lgR[1], lgR[2]], 28, col), L([lgR[2], add(lgR[2], fR)], 15, col),
    F(shape, C.body), L([[cx, sh], [cx, sh - 24]], 22, C.body), O([cx, sh - 52], 27, C.body),
    O(sL, 18, col), O(sR, 18, col),
    L([aL[0], aL[1]], 26, col), L([aL[1], aL[2]], 22, col), O(aL[2], 11, col),
    L([aR[0], aR[1]], 26, col), L([aR[1], aR[2]], 22, col), O(aR[2], 11, col),
  ];
}

// halteres e objetos que se movem (verde)
const halterPonta = (c) => [O(c, 19, C.lime, C.dark, 3), O(c, 6, C.dark)]; // halter visto de ponta
const halterEmPe = (c, a) => [L([P(c, 18, a + 180), P(c, 18, a)], 10, C.lime), O(P(c, 18, a + 180), 13, C.lime, C.dark, 3), O(P(c, 18, a), 13, C.lime, C.dark, 3)];

// ---------- cenário (parado) ----------
const chao = (x1 = 90, x2 = 710) => A.seg([[x1, G], [x2, G]], 16, C.tube);
const tapete = (x1, x2) => rect(x1, G - 16, x2 - x1, 12, 6, '#2A2E36', C.gray, 2);
const parede = (x) => rect(x, 40, 26, G - 40, 4, '#2A2E36', C.tube, 3) + seg([[x - 10, G], [x + 36, G]], 16, C.tube);
function cadeira(x, voltadaDireita = true, alpha = 1) {
  // assento de x a x+96, altura 420; encosto do lado de trás
  const back = voltadaDireita ? x : x + 96;
  return `<g opacity="${alpha}">` + seg([[x, 420], [x + 96, 420]], 18, C.tube) + seg([[x + 8, 420], [x + 8, G]], 10, C.tube) + seg([[x + 88, 420], [x + 88, G]], 10, C.tube) +
    seg([[back, 420], [back + (voltadaDireita ? -6 : 6), 270]], 12, C.tube) + `</g>`;
}
const banco = (x1, x2, y = 412) => seg([[x1, y], [x2, y]], 30, C.off) + seg([[x1, y], [x2, y]], 23, C.pad) + seg([[x1 + 30, y + 16], [x1 + 30, G]], 12, C.tube) + seg([[x2 - 30, y + 16], [x2 - 30, G]], 12, C.tube);
const mesa = (x1, x2, y) => seg([[x1, y], [x2, y]], 16, C.tube) + seg([[x1 + 16, y], [x1 + 16, G]], 12, C.tube) + seg([[x2 - 16, y], [x2 - 16, G]], 12, C.tube);
const guia = (a, b) => seg([a, b], 3, C.lime, 'stroke-dasharray="10 10" opacity="0.55"');

// ---------- sequência de tempo ----------
// padrão: 0 -> 1 (1,0 s), pausa 0,25 s, 1 -> 0 (1,0 s), pausa 0,25 s  = 2,5 s por repetição
const VAI_VOLTA = [[0, 1, 1.0], [1, 1, 0.25], [1, 0, 1.0], [0, 0, 0.25]];
// alternado (lado A com s>0, lado B com s<0)
const ALTERNA = [[0, 1, 1.0], [1, 1, 0.3], [1, 0, 0.9], [0, 0, 0.15], [0, -1, 1.0], [-1, -1, 0.3], [-1, 0, 0.9], [0, 0, 0.15]];
const SEGURA = [[0, 1, 1.2], [1, 1, 1.6], [1, 0, 1.0], [0, 0, 0.4]];

function frames(seq, steps = 8) {
  const out = []; // [t, s]
  let time = 0;
  out.push([0, seq[0][0]]);
  for (const [a, b, dur] of seq) {
    if (a === b) { time += dur; out.push([time, b]); continue; }
    for (let i = 1; i <= steps; i++) out.push([time + (dur * i) / steps, lerp(a, b, ease(i / steps))]);
    time += dur;
  }
  return { list: out, total: time };
}

function elemento(desc, vals, dur, keyTimes) {
  const anim = (attr, values) => (new Set(values).size > 1 ? `<animate attributeName="${attr}" dur="${dur}s" repeatCount="indefinite" keyTimes="${keyTimes}" values="${values.join(';')}"/>` : '');
  const f = vals[0];
  if (desc.k === 'line') {
    const ds = vals.map((v) => A.d(v.pts));
    return `<path d="${ds[0]}" fill="none" stroke="${f.col}" stroke-width="${f.w}" stroke-linecap="round" stroke-linejoin="round">${anim('d', ds)}</path>`;
  }
  if (desc.k === 'fill') {
    const ds = vals.map((v) => smooth(v.pts));
    return `<path d="${ds[0]}" fill="${f.col}">${anim('d', ds)}</path>`;
  }
  const xs = vals.map((v) => n1(v.c[0])), ys = vals.map((v) => n1(v.c[1]));
  return `<circle cx="${xs[0]}" cy="${ys[0]}" r="${f.r}" fill="${f.col}"${f.stroke ? ` stroke="${f.stroke}" stroke-width="${f.sw}"` : ''}>${anim('cx', xs)}${anim('cy', ys)}</circle>`;
}

function animar(ex) {
  const { list, total } = frames(ex.seq || VAI_VOLTA);
  const poses = list.map(([, s]) => ex.pose(s));
  const n = poses[0].length;
  poses.forEach((p, i) => { if (p.length !== n) throw new Error(`${ex.code}: pose ${i} com ${p.length} partes (esperado ${n})`); });
  const keyTimes = list.map(([t]) => n1((t / total) * 1000) / 1000).join(';');
  let s = '';
  for (let j = 0; j < n; j++) s += elemento(poses[0][j], poses.map((p) => p[j]), n1(total), keyTimes);
  if (ex.rot) {
    // o grupo inteiro gira (ex.: prancha lateral subindo o quadril)
    const vals = list.map(([, t]) => `${n1(ex.rot.a(t))} ${ex.rot.c[0]} ${ex.rot.c[1]}`);
    s = `<g transform="rotate(${vals[0]})"><animateTransform attributeName="transform" type="rotate" dur="${n1(total)}s" repeatCount="indefinite" keyTimes="${keyTimes}" values="${vals.join(';')}"/>${s}</g>`;
  }
  return { s, total };
}

function svgDoc(ex, inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" role="img" aria-labelledby="${ex.code}-t ${ex.code}-d">
<title id="${ex.code}-t">${ex.name}</title>
<desc id="${ex.code}-d">${ex.alt}</desc>
<defs>
<marker id="ah" viewBox="0 0 10 10" refX="4" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="${C.lime}"/></marker>
<filter id="blur" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="8"/></filter>
</defs>
<ellipse cx="400" cy="${G + 6}" rx="300" ry="16" fill="#000" opacity="0.32" filter="url(#blur)"/>
${inner}
</svg>
`;
}

// ============================================================
// Exercícios
// ============================================================
const E = [];
const ex = (o) => E.push(o);

// ---- agachamentos (pé parado, quadril vai para trás e para baixo) ----
function agacha({ fundo, taFim, maos, extra }) {
  return (s) => {
    const H = lerpP([370, 290], fundo, s);
    const ta = lerp(-88, taFim, s);
    const S = P(H, 150, ta);
    let hand, elbow = [0, 1];
    if (maos === 'frente') hand = add(S, [150, 14]);
    else if (maos === 'goblet') { hand = P(P(S, -34, ta), 32, ta + 90); elbow = [0.3, 1]; }
    else hand = P(S, 150, 96);
    const f = figura({ hip: H, torsoAng: ta, headTilt: lerp(-4, 22, s), hand, elbow, ankle: [404, 516], knee: [1, 0], footAng: 0, len: maos === 'goblet' ? { ua: 70, fa: 66 } : undefined });
    let props = [];
    if (maos === 'goblet') props = halterEmPe(P(f.hand, 8, ta + 90), ta);
    return [...f.far, ...f.body, ...f.legN, ...f.armN, ...props, ...(extra ? extra(f) : [])];
  };
}
ex({ code: 'agachamento_cadeira', group: 'pernas', prog: 'agachamento', nivel: 1, name: 'Agachamento até a cadeira', mus: 'coxas e glúteos',
  alt: 'Pessoa de pé na frente da cadeira leva o quadril para trás até encostar de leve no assento e volta a subir.',
  bg: () => chao() + cadeira(214), pose: agacha({ fundo: [296, 394], taFim: -58, maos: 'frente' }),
  fg: () => arrow([[520, 200], [520, 330]]) });
ex({ code: 'agachamento_livre', group: 'progressao', prog: 'agachamento', nivel: 2, name: 'Agachamento livre', mus: 'coxas e glúteos',
  alt: 'Pessoa de pé agacha levando o quadril para trás até as coxas ficarem perto da horizontal e volta.',
  bg: () => chao(), pose: agacha({ fundo: [294, 414], taFim: -54, maos: 'frente' }), fg: () => arrow([[520, 200], [520, 340]]) });
ex({ code: 'agachamento_goblet', group: 'pernas', prog: 'agachamento', nivel: 3, name: 'Agachamento goblet', mus: 'coxas, glúteos e tronco',
  alt: 'Pessoa segura um halter em pé junto ao peito e agacha com o tronco firme.',
  bg: () => chao(), pose: agacha({ fundo: [298, 414], taFim: -60, maos: 'goblet' }), fg: () => arrow([[520, 200], [520, 340]]) });
ex({ code: 'agachamento_bulgaro', group: 'progressao', prog: 'agachamento', nivel: 4, name: 'Agachamento búlgaro', mus: 'coxas, glúteos e equilíbrio',
  alt: 'Pessoa com o pé de trás apoiado no assento da cadeira desce o joelho de trás em direção ao chão e volta.',
  bg: () => chao() + cadeira(170, true),
  pose: (s) => {
    const H = lerpP([352, 296], [338, 392], s);
    const ta = lerp(-86, -78, s);
    const f = figura({ hip: H, torsoAng: ta, headTilt: lerp(-4, 8, s), hand: P(P(H, 150, ta), 150, 98), elbow: [0, 1], ankle: [440, 516], knee: [1, 0], ankleF: [262, 400], kneeF: [0, 1], footAng: 0, footAngF: 200, farOff: [-4, -4] });
    return [...f.far, ...f.body, ...f.legN, ...f.armN];
  }, fg: () => arrow([[540, 220], [540, 340]]) });

ex({ code: 'passada_tras', group: 'pernas', name: 'Passada para trás com apoio', mus: 'coxas, glúteos e equilíbrio',
  alt: 'Pessoa com uma mão no encosto da cadeira dá um passo grande para trás e desce até os joelhos perto de 90°.',
  bg: () => chao() + cadeira(282, false, 0.55),
  pose: (s) => {
    const H = lerpP([364, 290], [282, 402], s);
    const aF = lerpP([370, 516], [150, 504], s);
    aF[1] -= 34 * Math.sin(Math.PI * Math.min(1, s * 1.3));
    const f = figura({ hip: H, torsoAng: -88, headTilt: -4, hand: P(P(H, 150, -88), 150, 96), handF: [372, 268], elbow: [0, 1], elbowF: [0, 1],
      ankle: [400, 516], knee: [1, 0], ankleF: aF, kneeF: [0, 1], footAng: 0, footAngF: lerp(0, 25, s), farOff: [-4, -4] });
    return [...f.far, ...f.body, ...f.legN, ...f.armN];
  }, fg: () => arrow([[200, 440], [130, 440]]) });

ex({ code: 'ponte_gluteo', group: 'pernas', name: 'Ponte de glúteo', mus: 'glúteos e parte de trás da coxa',
  alt: 'Pessoa deitada de barriga para cima, joelhos dobrados e pés no chão, sobe o quadril até alinhar ombros e joelhos e desce.',
  bg: () => chao() + tapete(110, 640),
  pose: (s) => {
    const S = [236, 496];
    const H = lerpP([370, 496], [386, 418], s);
    const f = figura({ hip: H, torsoAng: ang(H, S), len: { torso: dist(H, S) }, headTilt: 0, hand: [394, 514], elbow: [0, -1], ankle: [492, 504], knee: [0, -1], footAng: 0 });
    return [...f.far, ...f.body, ...f.legN, ...f.armN];
  }, fg: () => arrow([[600, 470], [600, 380]]) });

ex({ code: 'elevacao_pelvica', group: 'pernas', name: 'Elevação pélvica', mus: 'glúteos',
  alt: 'Pessoa com as costas apoiadas no banco e o peso sobre o quadril sobe o quadril até alinhar com os joelhos e desce.',
  bg: () => chao() + banco(140, 300, 412),
  pose: (s) => {
    const S = [294, 386];
    const H = lerpP([394, 464], [404, 394], s);
    const f = figura({ hip: H, torsoAng: ang(H, S), len: { torso: dist(H, S) }, headTilt: lerp(50, 10, s), hand: add(H, [4, -40]), elbow: [0.3, -1], ankle: [516, 516], knee: [0.3, -1], footAng: 0, len: { torso: dist(H, S), ua: 60, fa: 56 } });
    return [...f.far, ...f.body, ...f.legN, ...halterPonta(add(H, [6, -38])), ...f.armN];
  }, fg: () => arrow([[600, 470], [600, 370]]) });

ex({ code: 'dobradica_quadril', group: 'pernas', name: 'Dobradiça de quadril', mus: 'parte de trás da coxa, glúteos e lombar',
  alt: 'Pessoa em pé com as mãos na cintura leva o quadril para trás e inclina o tronco com as costas retas, depois volta.',
  bg: () => chao(),
  pose: (s) => {
    const H = lerpP([368, 290], [318, 300], s);
    const ta = lerp(-90, -38, s);
    const f = figura({ hip: H, torsoAng: ta, headTilt: 0, hand: P(P(H, 18, ta), 26, ta + 90), elbow: [-1, -0.3], ankle: [384, 516], knee: [1, 0], footAng: 0, len: { ua: 70, fa: 64 } });
    return [...f.far, ...f.body, ...f.legN, ...f.armN];
  }, fg: (s) => arcArrow([318, 300], 232, -84, -46) + guia(P([318, 300], -30, -38), P([318, 300], 230, -38)) });

ex({ code: 'abducao_quadril', group: 'pernas', name: 'Abdução de quadril deitado', mus: 'lateral do glúteo',
  alt: 'Pessoa deitada de lado, perna de baixo dobrada, sobe a perna de cima esticada um pouco acima do quadril e desce.',
  bg: () => chao() + tapete(90, 700), wrap: 'translate(96 64) rotate(-90 400 400)',
  pose: (s) => {
    const cx = 400;
    const a = lerp(4, 30, s);
    const top = P([cx + 20, 300], 214, 90 - a);
    return figuraFrente({ cx, shY: 168, hipY: 300, hands: [[cx - 40, 26], [cx + 46, 292]], elbows: [[1, 0], [1, 0]], ua: 80, fa: 78,
      knees: [[cx - 46, 392], P([cx + 20, 300], 110, 90 - a)], ankles: [[cx - 16, 470], top], feetDir: [[10, 18], P([0, 0], 22, 90 - a + 40)] });
  }, fg: () => arcArrow([496, 444], 200, -8, -34) });

ex({ code: 'panturrilha', group: 'pernas', name: 'Elevação de panturrilha', mus: 'panturrilhas e tornozelos',
  alt: 'Pessoa em pé com as mãos apoiadas na parede sobe na ponta dos pés, segura e desce devagar.',
  bg: () => chao(120, 700) + parede(560),
  pose: (s) => {
    const fa = lerp(0, 52, s);
    const toe = [422, 522];
    const ankle = P(toe, -32, fa);
    const dy = ankle[1] - 516;
    const H = [384, 292 + dy];
    const f = figura({ hip: H, torsoAng: -84, headTilt: -4, hand: [548, 206 + dy * 0.2], elbow: [0, 1], ankle, knee: [1, 0], footAng: fa });
    return [...f.far, ...f.body, ...f.legN, ...f.armN];
  }, fg: () => arrow([[470, 480], [470, 410]]) });

// ---- empurrar ----
function circInter(c1, r1, c2, r2) {
  const dd = dist(c1, c2);
  const a = (r1 * r1 - r2 * r2 + dd * dd) / (2 * dd);
  const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const m = [c1[0] + (a * (c2[0] - c1[0])) / dd, c1[1] + (a * (c2[1] - c1[1])) / dd];
  const p1 = [m[0] + (h * (c2[1] - c1[1])) / dd, m[1] - (h * (c2[0] - c1[0])) / dd];
  const p2 = [m[0] - (h * (c2[1] - c1[1])) / dd, m[1] + (h * (c2[0] - c1[0])) / dd];
  return [p1, p2];
}
function flexao({ apoio, hand, dIni, dFim, joelhos, footAng = 70 }) {
  return (s) => {
    const R = joelhos ? 120 + 150 : 232 + 150;
    // ombro: no círculo do corpo reto, o ponto acima e mais perto da linha da mão
    const S = circInter(apoio, R, hand, lerp(dIni, dFim, s)).filter((p) => p[1] < hand[1] + 10).sort((a, b) => Math.abs(a[0] - hand[0] + 8) - Math.abs(b[0] - hand[0] + 8))[0];
    const H = lerpP(apoio, S, (joelhos ? 120 : 232) / R);
    const ta = ang(H, S);
    const tq = [Math.cos(A.rad(ta + 180)), Math.sin(A.rad(ta + 180))]; // cotovelo aponta para os pés
    const o = { hip: H, torsoAng: ta, headTilt: 0, hand, elbow: tq, footAng, farOff: [-6, -6] };
    if (joelhos) Object.assign(o, { kneePos: apoio, ankle: add(apoio, [-110, -14]), footAng: 196 });
    else Object.assign(o, { ankle: apoio, knee: [0, -1] });
    const f = figura(o);
    return [...f.far, ...f.body, ...f.legN, ...f.armN];
  };
}
ex({ code: 'flexao_parede', group: 'progressao', prog: 'flexao', nivel: 1, name: 'Flexão na parede', mus: 'peito, ombros e tríceps',
  alt: 'Pessoa de pé com as mãos na parede, corpo reto, dobra os cotovelos levando o peito perto da parede e empurra de volta.',
  bg: () => chao(120, 700) + parede(600), pose: flexao({ apoio: [356, 512], hand: [590, 206], dIni: 158, dFim: 92, footAng: 0 }),
  fg: () => guia([350, 520], [560, 150]) });
ex({ code: 'flexao_inclinada', group: 'empurrar', prog: 'flexao', nivel: 2, name: 'Flexão inclinada', mus: 'peito, ombros, tríceps e abdômen',
  alt: 'Pessoa com as mãos numa mesa firme e o corpo reto como uma prancha dobra os cotovelos levando o peito perto do apoio e empurra de volta.',
  bg: () => chao() + mesa(500, 680, 404), pose: flexao({ apoio: [180, 500], hand: [528, 392], dIni: 158, dFim: 86 }),
  fg: () => '' });
ex({ code: 'flexao_joelhos', group: 'progressao', prog: 'flexao', nivel: 3, name: 'Flexão com joelhos', mus: 'peito, ombros, tríceps e abdômen',
  alt: 'Pessoa com joelhos e mãos no chão, linha reta dos joelhos à cabeça, desce o peito perto do chão e empurra de volta.',
  bg: () => chao() + tapete(120, 620), pose: flexao({ apoio: [300, 502], hand: [518, 510], dIni: 156, dFim: 84, joelhos: true }), fg: () => '' });
ex({ code: 'flexao_chao', group: 'progressao', prog: 'flexao', nivel: 4, name: 'Flexão no chão', mus: 'peito, ombros, tríceps e abdômen',
  alt: 'Pessoa em prancha alta, mãos sob os ombros, desce o peito perto do chão com o corpo reto e empurra de volta.',
  bg: () => chao() + tapete(90, 640), pose: flexao({ apoio: [150, 500], hand: [496, 510], dIni: 156, dFim: 82 }), fg: () => '' });

ex({ code: 'supino_halteres', group: 'empurrar', name: 'Supino com halteres', mus: 'peito, ombros e tríceps',
  alt: 'Pessoa deitada no banco desce os halteres até a linha do peito, cotovelos um pouco abaixo do banco, e empurra para cima.',
  bg: () => chao() + banco(220, 510, 424),
  pose: (s) => {
    const H = [456, 398];
    const S = P(H, 150, 180);
    const hand = lerpP(add(S, [8, -156]), add(S, [16, -46]), s);
    const f = figura({ hip: H, torsoAng: 180, headTilt: 0, hand, elbow: [0.3, 1], ankle: [572, 516], knee: [0, -1], footAng: 0 });
    return [...f.far, ...f.body, ...f.legN, ...f.armN, ...halterPonta(f.hand)];
  }, fg: () => arrow([[400, 230], [400, 330]]) });

ex({ code: 'desenvolvimento_halteres', group: 'empurrar', name: 'Desenvolvimento com halteres sentado', mus: 'ombros e tríceps',
  alt: 'Pessoa sentada com encosto, halteres na altura das orelhas, empurra para cima e desce até a altura das orelhas.',
  bg: () => chao() + cadeira(262, true),
  pose: (s) => {
    const H = [320, 398];
    const S = P(H, 150, -90);
    const hand = lerpP(add(S, [26, -40]), add(S, [14, -136]), s);
    const f = figura({ hip: H, torsoAng: -90, headTilt: -4, hand, elbow: [1, 1], ankle: [444, 516], knee: [1, -1], footAng: 0, len: { ua: 62, fa: 78 } });
    return [...f.far, ...f.body, ...f.legN, ...f.armN, ...halterPonta(f.hand)];
  }, fg: () => arrow([[470, 210], [470, 100]]) });

// ---- core ----
function prancha(joelhos) {
  return (s) => {
    const el = [470, 512];
    const S = [470, 427];
    const hand = [550, 512];
    let H, o;
    if (joelhos) {
      const K = [300, 508];
      const Hline = P(K, 120, ang(K, S)); // quadril na linha joelho-ombro
      H = lerpP([306, 392], Hline, s);
      o = { kneePos: K, ankle: add(K, [-110, -12]), footAng: 196 };
    } else {
      const toe = [102, 500];
      const Hline = P(toe, 232, ang(toe, S));
      const Hk = [300, 392]; // joelhos no chão, quadril alto
      H = lerpP(Hk, Hline, s);
      const kneeDown = [300, 508];
      const kp = lerpP(kneeDown, P(toe, 115, ang(toe, S)), s);
      o = { kneePos: kp, ankle: toe, footAng: 70 };
    }
    const f = figura(Object.assign({ hip: H, torsoAng: ang(H, S), len: { torso: dist(H, S) }, headTilt: 0, hand, elbow: [-0.2, 1], farOff: [-6, -6] }, o));
    return [...f.far, ...f.body, ...f.legN, ...f.armN];
  };
}
ex({ code: 'prancha', group: 'core', name: 'Prancha', mus: 'abdômen e tronco', seq: SEGURA,
  alt: 'Pessoa apoiada nos antebraços, cotovelos sob os ombros, tira os joelhos do chão e segura em linha reta da cabeça aos calcanhares.',
  bg: () => chao(60, 720) + tapete(70, 640), pose: prancha(false), fg: () => guia([96, 486], [500, 404]) });
ex({ code: 'prancha_joelhos', group: 'core', name: 'Prancha com joelhos', mus: 'abdômen e tronco', seq: SEGURA,
  alt: 'Pessoa apoiada nos antebraços e joelhos leva o quadril à frente até formar uma linha reta dos joelhos à cabeça e segura.',
  bg: () => chao() + tapete(120, 640), pose: prancha(true), fg: () => guia([290, 494], [500, 404]) });

ex({ code: 'dead_bug', group: 'core', name: 'Dead bug', mus: 'abdômen profundo e controle da lombar', seq: ALTERNA,
  alt: 'Pessoa de barriga para cima, braços para o teto e joelhos a 90°, estica um braço e a perna oposta devagar, volta e troca.',
  bg: () => chao() + tapete(100, 700),
  pose: (s) => {
    const H = [420, 496];
    const S = P(H, 150, 180);
    const a = Math.max(0, s), b = Math.max(0, -s);
    const braco = (t) => P(S, 158, lerp(-86, -172, t));
    const perna = (t) => P(H, lerp(166, 228, t), lerp(-46, -10, t));
    const f = figura({ hip: H, torsoAng: 180, headTilt: 0, hand: braco(a), handF: add(braco(b), [-9, -7]), elbow: [1, 0], elbowF: [1, 0],
      ankle: perna(b), ankleF: add(perna(a), [-9, -7]), knee: [-1, -1], kneeF: [-1, -1], footAng: lerp(0, -30, b), footAngF: lerp(0, -30, a) });
    return [...f.far, ...f.body, ...f.legN, ...f.armN];
  }, fg: () => '' });

ex({ code: 'perdigueiro', group: 'core', name: 'Perdigueiro', mus: 'lombar, glúteos e equilíbrio', seq: ALTERNA,
  alt: 'Pessoa em quatro apoios estica um braço à frente e a perna oposta para trás na linha do tronco, volta e troca.',
  bg: () => chao() + tapete(80, 700),
  pose: (s) => {
    const H = [304, 392], S = [452, 372];
    const a = Math.max(0, s), b = Math.max(0, -s);
    const braco = (t) => P(S, lerp(146, 150, t), lerp(90, -4, t));
    const perna = (t) => lerpP([186, 504], P(H, 232, 184), t);
    const f = figura({ hip: H, torsoAng: ang(H, S), len: { torso: dist(H, S), ua: 75, fa: 72 }, headTilt: 0, hand: braco(a), handF: add(braco(b), [-6, -4]), elbow: [-1, 0], elbowF: [-1, 0],
      ankle: perna(b), ankleF: add(perna(a), [-6, -4]), knee: [1, 1], kneeF: [1, 1], footAng: lerp(180, 100, b), footAngF: lerp(180, 100, a), farOff: [-6, -4] });
    return [...f.far, ...f.body, ...f.legN, ...f.armN];
  }, fg: () => guia([60, 380], [650, 360]) });

ex({ code: 'superman_y', group: 'core', name: 'Superman em Y', mus: 'costas, ombros e postura',
  alt: 'Pessoa deitada de barriga para baixo, braços à frente em Y, tira braços e peito um pouco do chão olhando para o chão, segura e desce.',
  seq: [[0, 1, 1.0], [1, 1, 0.8], [1, 0, 1.0], [0, 0, 0.3]],
  bg: () => chao(60, 740) + tapete(70, 730),
  pose: (s) => {
    const H = [450, 500];
    const ta = lerp(180, 192, s);
    const S = P(H, 150, ta);
    const hand = P(S, 158, lerp(181, 198, s));
    const f = figura({ hip: H, torsoAng: ta, front: -1, headTilt: 0, hand, elbow: [0, -1], ankle: [676, lerp(508, 500, s)], knee: [0, 1], footAng: 10 });
    return [...f.far, ...f.body, ...f.legN, ...f.armN];
  }, fg: () => arrow([[150, 470], [150, 400]]) });

// ---- cardio leve ----
ex({ code: 'marcha', group: 'cardio', name: 'Marcha estacionária', mus: 'coração e fôlego (sem impacto)', seq: [[0, 1, 0.45], [1, 0, 0.45], [0, -1, 0.45], [-1, 0, 0.45]],
  alt: 'Pessoa marcha no lugar subindo bem os joelhos e mexendo os braços no ritmo.',
  bg: () => chao(),
  pose: (s) => {
    const a = Math.max(0, s), b = Math.max(0, -s);
    const H = [380, 290 - 6 * Math.abs(s)];
    const S = P(H, 150, -88);
    const perna = (t) => lerpP([392, 516], [490, 404], t);
    const frente = add(S, [82, 104]), tras = add(S, [-52, 136]), meio = P(S, 152, 92);
    const braco = (fw, bk) => (fw > 0 ? lerpP(meio, frente, fw) : lerpP(meio, tras, bk));
    const f = figura({ hip: H, torsoAng: -88, headTilt: -4, hand: braco(b, a), handF: add(braco(a, b), [-9, -7]), elbow: [0, 1],
      ankle: perna(a), ankleF: add(perna(b), [-9, 0]), knee: [1, -0.3], footAng: lerp(0, 40, a), footAngF: lerp(0, 40, b) });
    return [...f.far, ...f.body, ...f.legN, ...f.armN];
  }, fg: () => '' });

ex({ code: 'polichinelo_sem_salto', group: 'cardio', name: 'Polichinelo sem salto', mus: 'coração e fôlego (sem impacto)', seq: [[0, 1, 0.55], [1, 1, 0.1], [1, 0, 0.55], [0, -1, 0.55], [-1, -1, 0.1], [-1, 0, 0.55]],
  alt: 'Pessoa de frente abre uma perna para o lado enquanto sobe os braços, volta e troca de lado.',
  bg: () => chao(),
  pose: (s) => {
    const cx = 400, a = Math.abs(s);
    const R = s > 0 ? 1 : 0, Lf = s < 0 ? 1 : 0;
    const pe = (lado, abre) => { const base = [cx + lado * 36, 514]; const p = [base[0] + lado * 86 * abre, 514 - 26 * Math.sin(Math.PI * abre)]; return p; };
    const mao = (lado) => lerpP([cx + lado * 56, 334], [cx + lado * 122, 30], a);
    return figuraFrente({ cx, shY: 168, hipY: 300, hands: [mao(-1), mao(1)], elbows: [[-1, 0.2], [1, 0.2]], ankles: [pe(-1, a * Lf), pe(1, a * R)] });
  }, fg: () => '' });

// ============================================================
const GRUPOS = [
  ['pernas', 'Pernas'], ['empurrar', 'Empurrar'], ['core', 'Core'], ['cardio', 'Cardio leve'],
];
function indexHtml() {
  const card = (e) => `      <article class="card">
        <figure><img src="${e.code}.svg" alt="${e.name}: ${e.alt}" width="800" height="600"></figure>
        <div class="info">${e.nivel ? `<span class="nivel">Nível ${e.nivel}</span>` : ''}<h3>${e.name}</h3><p class="code">${e.code}</p><p class="mus"><b>Trabalha:</b> ${e.mus}.</p></div>
      </article>`;
  const secoes = GRUPOS.map(([id, t]) => `  <section id="${id}" class="grupo"><h2>${t}</h2><div class="grid">
${E.filter((e) => e.group === id).map(card).join('\n')}
  </div></section>`).join('\n');
  const prog = (p, t) => `    <h3 class="sub">${t}</h3><div class="grid prog">
${E.filter((e) => e.prog === p).sort((a, b) => a.nivel - b.nivel).map(card).join('\n')}
    </div>`;
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Exercícios DEGRAU</title>
<meta name="theme-color" content="#15171C">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
:root{--lime:#C8F135;--graf:#15171C;--graf2:#1E2128;--line:#2A2E36;--off:#F5F5F0;--gray:#9AA0A8;--soft:#C4C8CE}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{background:var(--graf);color:var(--off);font-family:Inter,system-ui,sans-serif;font-size:16px;line-height:1.55;-webkit-font-smoothing:antialiased}
.wrap{max-width:1280px;margin:0 auto;padding:40px 16px 64px}
.kicker{color:var(--lime);font-weight:700;font-size:13px;letter-spacing:.12em;text-transform:uppercase;margin-bottom:10px}
h1{font-family:"Archivo Black",Inter,sans-serif;text-transform:uppercase;font-size:clamp(28px,4vw,44px);line-height:1.05}
h1 .hl{color:var(--lime)}
.lead{color:var(--soft);max-width:720px;margin-top:12px}
.aviso{display:inline-block;margin-top:18px;border:1.5px solid var(--lime);color:var(--lime);border-radius:999px;padding:6px 14px;font-size:13px;font-weight:600}
nav.grupos{position:sticky;top:0;z-index:5;display:flex;flex-wrap:wrap;gap:8px;margin:28px -16px 0;padding:12px 16px;background:rgba(21,23,28,.92);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
nav.grupos a{color:var(--off);text-decoration:none;border:1px solid var(--line);border-radius:999px;padding:6px 12px;font-size:14px;font-weight:600}
nav.grupos a:hover{border-color:var(--lime)}
.grupo{padding-top:36px;scroll-margin-top:64px}
.grupo h2{font-family:"Archivo Black",Inter,sans-serif;text-transform:uppercase;font-size:24px;border-left:4px solid var(--lime);padding-left:12px}
h3.sub{font-family:"Archivo Black",Inter,sans-serif;text-transform:uppercase;font-size:16px;color:var(--soft);margin-top:22px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px;margin-top:16px}
.card{background:var(--graf2);border:1px solid var(--line);border-radius:18px;overflow:hidden}
.card figure{background:radial-gradient(120% 90% at 50% 20%,#262A32 0%,#1B1E24 70%);border-bottom:1px solid var(--line)}
.card img{display:block;width:100%;height:auto;aspect-ratio:4/3}
.info{padding:14px 16px 16px}
.info h3{font-family:"Archivo Black",Inter,sans-serif;text-transform:uppercase;font-size:17px;line-height:1.15}
.nivel{display:inline-block;background:var(--lime);color:var(--graf);font-weight:800;font-size:12px;border-radius:999px;padding:2px 10px;margin-bottom:8px}
.code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;color:var(--gray);margin-top:4px}
.mus{color:var(--soft);font-size:14px;margin-top:8px}
.mus b{color:var(--off);font-weight:600}
footer{margin-top:48px;color:var(--gray);font-size:13px;border-top:1px solid var(--line);padding-top:18px}
</style>
</head>
<body>
<main class="wrap">
  <p class="kicker">Casa e hotel · animações · protótipo</p>
  <h1>Como fazer <span class="hl">cada exercício</span></h1>
  <p class="lead">${E.length} animações próprias da DEGRAU, em loop: posição inicial, posição final e volta, com uma pausa curta em cada ponta. A figura mostra o caminho do movimento; halteres em verde. Sem aparelho, ou com halter e cadeira.</p>
  <span class="aviso">Rascunho: aguarda revisão do Eduardo Geremias Lopes, CREF3/SC 009244</span>
  <nav class="grupos" aria-label="Grupos">${GRUPOS.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}<a href="#progressoes">Progressões</a></nav>
${secoes}
  <section id="progressoes" class="grupo"><h2>Progressões</h2>
${prog('flexao', 'Flexão: parede → inclinada → joelhos → chão')}
${prog('agachamento', 'Agachamento: até a cadeira → livre → goblet → búlgaro')}
  </section>
  <footer>DEGRAU · animações de exercícios · desenhos próprios, sem marcas. Uso interno até a aprovação técnica. Gerado por scripts/gerar_exercicios.js.</footer>
</main>
</body>
</html>
`;
}

function main() {
  const only = process.argv.slice(2);
  const list = only.length ? E.filter((e) => only.includes(e.code)) : E;
  for (const e of list) {
    const { s } = animar(e);
    const inner = (e.bg ? e.bg() : '') + (e.wrap ? `<g transform="${e.wrap}">${s}</g>` : s) + (e.fg ? e.fg() : '');
    fs.writeFileSync(path.join(OUT, `${e.code}.svg`), svgDoc(e, inner));
  }
  fs.writeFileSync(path.join(OUT, 'index.html'), indexHtml());
  console.log(`ok: ${list.length} animações, index com ${E.length}`);
}
if (require.main === module) main();
module.exports = { E };
