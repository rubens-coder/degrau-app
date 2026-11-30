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
// Exercícios novos da tabela de trocas (docs/TABELA-DE-TROCAS.md)
// Cada um: pad (padrão), equip (corpo | halter | elastico), degrau, inclui (variações que usam a mesma animação)
// ============================================================

// mistura dois conjuntos de parâmetros da figura (números e pontos), para animar por quadros-chave
function mix(a, b, t) {
  if (a === undefined) return b;
  if (b === undefined) return a;
  if (typeof a === 'number') return lerp(a, b, t);
  if (Array.isArray(a)) return a.map((x, i) => mix(x, b[i], t));
  if (typeof a === 'object') { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = mix(a[k], b[k], t); return o; }
  return a;
}
function keyAt(keys, s) {
  const n = keys.length - 1;
  const x = Math.max(0, Math.min(n, s));
  const i = Math.min(n - 1, Math.floor(x));
  return mix(keys[i], keys[i + 1], x - i);
}
// resolve ângulos em pontos: hAng/hDist (mão), hAngF (mão de trás), aAng/aDist (tornozelo)
function resolve(o) {
  o = { ...o };
  const S = P(o.hip, (o.len && o.len.torso) || 150, o.torsoAng);
  if (o.hAng !== undefined) o.hand = P(S, o.hDist || 156, o.hAng);
  if (o.hAngF !== undefined) o.handF = add(P(S, o.hDistF || o.hDist || 156, o.hAngF), o.farOff || [-9, -7]);
  if (o.aAng !== undefined) o.ankle = P(o.hip, o.aDist || 226, o.aAng);
  if (o.aAngF !== undefined) o.ankleF = add(P(o.hip, o.aDistF || o.aDist || 226, o.aAngF), o.farOff || [-9, -7]);
  if (o.handRel) o.hand = add(S, o.handRel);
  if (o.handRelF) o.handF = add(add(S, o.handRelF), o.farOff || [-9, -7]);
  return o;
}
// pose por quadros-chave + objetos: props(f, o, s) -> { pre, mid, leg, post } (listas de tamanho fixo)
function kp(keys, props) {
  return (s) => {
    const o = resolve(keyAt(keys, s));
    const f = figura(o);
    const pr = props ? props(f, o, s) : {};
    return [...(pr.pre || []), ...f.far, ...(pr.mid || []), ...f.body, ...f.legN, ...(pr.leg || []), ...f.armN, ...(pr.post || [])];
  };
}
const elastico = (pts) => L(pts, 6, C.lime);
const pePonto = (f) => add(f.ankle, [10, 8]);
const halteres = (f) => ({ mid: halterPonta(f.handF), post: halterPonta(f.hand) });
const S_ = (o) => P(o.hip, 150, o.torsoAng);
const ombroFrente = (ta) => ({ hand: undefined, handRelFn: ta }); // marcador (não usado)
// mãos na frente dos ombros (elástico ou "rack")
const rack = (hip, ta) => add(P(P(hip, 150, ta), -8, ta), [Math.cos(A.rad(ta + 90)) * 30, Math.sin(A.rad(ta + 90)) * 30]);
const cintura = (hip, ta) => P(P(hip, 20, ta), 26, ta + 90);
const porta = (x, alpha = 1) => `<g opacity="${alpha}">` + rect(x, 40, 22, G - 40, 3, '#2A2E36', C.tube, 3) + `</g>`;
const ancora = (c) => circ(c, 8, C.dark, C.lime, 4);
const degrau = (x1, x2, top = 488) => rect(x1, top, x2 - x1, G - top - 6, 6, C.pad, C.off, 4);

// ---------- AGACHAR ----------
const SQ0 = { hip: [370, 290], torsoAng: -88, headTilt: -4, ankle: [404, 516], knee: [1, 0], footAng: 0, elbow: [0, 1], len: { ua: 70, fa: 66 } };
const SQ1 = { hip: [298, 412], torsoAng: -58, headTilt: 20 };
const comRack = (k) => ({ ...k, hand: rack(k.hip || SQ0.hip, k.torsoAng) });
ex({ code: 'agachamento_elastico', pad: 'agachar', equip: 'elastico', degrau: '1-3', name: 'Agachamento com elástico sob os pés', inclui: 'agachamento com elástico duplo (mais tensão)',
  mus: 'coxas e glúteos', alt: 'Pessoa pisa no elástico, segura as pontas na frente dos ombros e agacha levando o quadril para trás.',
  bg: () => chao(),
  pose: kp([comRack(SQ0), comRack({ ...SQ0, ...SQ1 })], (f) => ({ post: [elastico([pePonto(f), f.hand])] })), fg: () => arrow([[540, 200], [540, 330]]) });

function bulgaroKeys(maos) {
  const k = (H, ta) => ({ hip: H, torsoAng: ta, headTilt: -2, ankle: [440, 516], knee: [1, 0], ankleF: [262, 400], kneeF: [0, 1], footAng: 0, footAngF: 200, farOff: [-4, -4], elbow: [0, 1], len: { ua: 70, fa: 66 },
    ...(maos === 'rack' ? { hand: rack(H, ta) } : { hAng: 96, hAngF: 96, hDist: 152, len: {} }) });
  return [k([352, 296], -86), k([338, 392], -80)];
}
ex({ code: 'agachamento_bulgaro_halteres', pad: 'agachar', equip: 'halter', degrau: '4-5', name: 'Agachamento búlgaro com halteres', inclui: 'búlgaro com halteres do padrão avançar',
  mus: 'coxas, glúteos e equilíbrio', alt: 'Pessoa com o pé de trás no assento da cadeira e um halter em cada mão desce o joelho de trás em direção ao chão e volta.',
  bg: () => chao() + cadeira(170, true), pose: kp(bulgaroKeys('baixo'), halteres), fg: () => arrow([[560, 220], [560, 340]]) });
ex({ code: 'agachamento_bulgaro_elastico', pad: 'agachar', equip: 'elastico', degrau: '4-5', name: 'Búlgaro com elástico', inclui: 'búlgaro com elástico do padrão avançar',
  mus: 'coxas, glúteos e equilíbrio', alt: 'Pessoa pisa no elástico com o pé da frente, segura as pontas nos ombros e desce o joelho de trás.',
  bg: () => chao() + cadeira(170, true), pose: kp(bulgaroKeys('rack'), (f) => ({ post: [elastico([pePonto(f), f.hand])] })), fg: () => arrow([[560, 220], [560, 340]]) });

// ---------- AVANÇAR ----------
function passadaKeys(maos) {
  const m = (H) => (maos === 'rack' ? { hand: rack(H, -88), len: { ua: 70, fa: 66 } } : maos === 'cintura' ? { hand: cintura(H, -88), elbow: [-1, -0.3], len: { ua: 70, fa: 64 } } : { hAng: 94, hAngF: 94, hDist: 152 });
  return [
    { hip: [364, 290], torsoAng: -88, headTilt: -4, elbow: [0, 1], ankle: [400, 516], knee: [1, 0], ankleF: [370, 516], kneeF: [0, 1], footAng: 0, footAngF: 0, farOff: [-4, -4], ...m([364, 290]) },
    { hip: [286, 392], torsoAng: -88, headTilt: -4, elbow: [0, 1], ankle: [400, 516], knee: [1, 0], ankleF: [160, 502], kneeF: [0, 1], footAng: 0, footAngF: 25, farOff: [-4, -4], ...m([282, 402]) },
  ];
}
ex({ code: 'passada_tras_halteres', pad: 'avancar', equip: 'halter', degrau: '1-2', name: 'Passada para trás com halteres', inclui: 'com halteres leves',
  mus: 'coxas, glúteos e equilíbrio', alt: 'Pessoa com um halter em cada mão dá um passo grande para trás e desce até os joelhos perto de 90°.',
  bg: () => chao(), pose: kp(passadaKeys('baixo'), halteres), fg: () => arrow([[200, 440], [130, 440]]) });
ex({ code: 'passada_tras_elastico', pad: 'avancar', equip: 'elastico', degrau: '1-2', name: 'Passada para trás com elástico', inclui: '',
  mus: 'coxas, glúteos e equilíbrio', alt: 'Pessoa pisa no elástico com o pé da frente, segura as pontas nos ombros e dá um passo grande para trás.',
  bg: () => chao(), pose: kp(passadaKeys('rack'), (f) => ({ post: [elastico([pePonto(f), f.hand])] })), fg: () => arrow([[200, 440], [130, 440]]) });

function afundoKeys(maos) {
  const m = (H, ta) => (maos === 'rack' ? { hand: rack(H, ta), len: { ua: 70, fa: 66 } } : maos === 'cintura' ? { hand: cintura(H, ta), elbow: [-1, -0.3], len: { ua: 70, fa: 64 } } : { hAng: 95, hAngF: 95, hDist: 152 });
  const k = (H) => ({ hip: H, torsoAng: -88, headTilt: -4, elbow: [0, 1], ankle: [452, 516], knee: [1, 0], ankleF: [250, 502], kneeF: [0, 1], footAng: 0, footAngF: 34, farOff: [-4, -4], ...m(H, -88) });
  return [k([352, 298]), k([350, 384])];
}
ex({ code: 'afundo', pad: 'avancar', equip: 'corpo', degrau: '3', name: 'Afundo parado', inclui: 'búlgaro com 3 s na descida é o agachamento_bulgaro com outro ritmo',
  mus: 'coxas, glúteos e equilíbrio', alt: 'Pessoa com um pé à frente e outro atrás, mãos na cintura, desce o joelho de trás em direção ao chão e sobe sem mexer os pés.',
  bg: () => chao(), pose: kp(afundoKeys('cintura')), fg: () => arrow([[560, 220], [560, 330]]) });
ex({ code: 'afundo_halteres', pad: 'avancar', equip: 'halter', degrau: '3', name: 'Afundo com halteres', inclui: '',
  mus: 'coxas, glúteos e equilíbrio', alt: 'Pessoa em passada parada, um halter em cada mão, desce o joelho de trás em direção ao chão e sobe.',
  bg: () => chao(), pose: kp(afundoKeys('baixo'), halteres), fg: () => arrow([[560, 220], [560, 330]]) });
ex({ code: 'afundo_elastico', pad: 'avancar', equip: 'elastico', degrau: '3', name: 'Afundo com elástico', inclui: '',
  mus: 'coxas, glúteos e equilíbrio', alt: 'Pessoa pisa no elástico com o pé da frente, segura as pontas nos ombros e faz o afundo parado.',
  bg: () => chao(), pose: kp(afundoKeys('rack'), (f) => ({ post: [elastico([pePonto(f), f.hand])] })), fg: () => arrow([[560, 220], [560, 330]]) });

// ---------- DOBRADIÇA ----------
const RDL = (H, ta, extra = {}) => ({ hip: H, torsoAng: ta, headTilt: 0, ankle: [384, 516], knee: [1, 0], footAng: 0, hAng: 92, hAngF: 92, hDist: 150, elbow: [0, 1], ...extra });
ex({ code: 'terra_romeno_halteres', pad: 'dobradica', equip: 'halter', degrau: '1-3', name: 'Terra romeno com halteres', inclui: 'dobradiça com halter leve',
  mus: 'parte de trás da coxa, glúteos e lombar', alt: 'Pessoa com um halter em cada mão leva o quadril para trás e desce os halteres rente às pernas com as costas retas, depois volta.',
  bg: () => chao(), pose: kp([RDL([368, 290], -90), RDL([316, 302], -32)], halteres), fg: () => arcArrow([316, 302], 232, -84, -40) });
function rdl1(elas) {
  return kp([
    RDL([368, 290], -90, { ankleF: [362, 516], kneeF: [1, 0], footAngF: 0, hAngF: 100, farOff: [-4, -4] }),
    RDL([336, 300], -16, { aAngF: 164, aDistF: 228, kneeF: [0, 1], footAngF: 80, hAngF: 100, farOff: [-4, -4] }),
  ], (f) => ({ mid: [], post: elas ? [elastico([pePonto(f), f.hand])] : halterPonta(f.hand) }));
}
ex({ code: 'terra_romeno_unilateral', pad: 'dobradica', equip: 'halter', degrau: '4-5', name: 'Terra romeno com 1 perna', inclui: '',
  mus: 'parte de trás da coxa, glúteos e equilíbrio', alt: 'Pessoa em uma perna, halter na mão, inclina o tronco à frente enquanto a outra perna vai para trás na mesma linha, e volta.',
  bg: () => chao(), pose: rdl1(false), fg: () => arcArrow([336, 300], 232, -84, -26) });
ex({ code: 'terra_romeno_unilateral_elastico', pad: 'dobradica', equip: 'elastico', degrau: '4-5', name: 'Terra romeno com elástico, 1 perna', inclui: '',
  mus: 'parte de trás da coxa, glúteos e equilíbrio', alt: 'Pessoa pisa no elástico com o pé de apoio e faz o terra romeno em uma perna segurando a ponta do elástico.',
  bg: () => chao(), pose: rdl1(true), fg: () => arcArrow([336, 300], 232, -84, -26) });
ex({ code: 'bom_dia_elastico', pad: 'dobradica', equip: 'elastico', degrau: '3', name: 'Bom-dia com elástico', inclui: '',
  mus: 'parte de trás da coxa, glúteos e lombar', alt: 'Pessoa pisa no elástico, passa a outra ponta atrás dos ombros e inclina o tronco à frente com as costas retas.',
  bg: () => chao(),
  pose: kp([{ ...RDL([368, 290], -90), hAng: undefined, hAngF: undefined, hand: add(P([368, 290], 150, -90), [8, 30]), elbow: [0, 1], len: { ua: 64, fa: 60 } },
    { ...RDL([318, 300], -36), hAng: undefined, hAngF: undefined, hand: add(P([318, 300], 150, -36), P([0, 0], 30, 54)), elbow: [0, 1], len: { ua: 64, fa: 60 } }],
  (f, o) => ({ post: [elastico([pePonto(f), P(f.S, 14, o.torsoAng - 90)])] })), fg: () => arcArrow([318, 300], 232, -84, -44) });

function ponteKeys(extra0 = {}, extra1 = {}) {
  const S = [236, 496];
  const k = (H, e) => ({ hip: H, torsoAng: ang(H, S), len: { torso: dist(H, S) }, headTilt: 0, hand: [394, 514], elbow: [0, -1], ankle: [492, 504], knee: [0, -1], footAng: 0, ...e });
  return [k([370, 496], extra0), k([386, 418], extra1)];
}
ex({ code: 'ponte_gluteo_peso', pad: 'dobradica', equip: 'halter', degrau: '1-2', name: 'Ponte de glúteo com peso', inclui: '',
  mus: 'glúteos e parte de trás da coxa', alt: 'Pessoa deitada com um halter sobre o quadril, segurando com as mãos, sobe o quadril até alinhar ombros e joelhos e desce.',
  bg: () => chao() + tapete(110, 640),
  pose: (s) => { const o = keyAt(ponteKeys(), s); o.hand = add(o.hip, [4, -34]); o.elbow = [0.3, -1]; o.len = { ...o.len, ua: 62, fa: 58 }; const f = figura(o); return [...f.far, ...f.body, ...f.legN, ...halterPonta(add(o.hip, [6, -32])), ...f.armN]; },
  fg: () => arrow([[600, 470], [600, 380]]) });
ex({ code: 'ponte_gluteo_elastico', pad: 'dobradica', equip: 'elastico', degrau: '1-2', name: 'Ponte de glúteo com elástico nos joelhos', inclui: '',
  mus: 'glúteos (inclusive a lateral)', alt: 'Pessoa deitada com um mini elástico acima dos joelhos sobe o quadril empurrando os joelhos para fora.',
  bg: () => chao() + tapete(110, 640),
  pose: kp(ponteKeys(), (f) => { const a = ang(f.knee, f.H); const c = P(f.knee, 26, a); return { leg: [L([P(c, 22, a + 90), P(c, 22, a - 90)], 12, C.lime)] }; }),
  fg: () => arrow([[600, 470], [600, 380]]) });
ex({ code: 'ponte_gluteo_unilateral', pad: 'dobradica', equip: 'corpo', degrau: '3', name: 'Ponte de glúteo com 1 perna', inclui: '',
  mus: 'glúteos e parte de trás da coxa', alt: 'Pessoa deitada com um pé no chão e a outra perna esticada sobe o quadril até alinhar ombros e joelho.',
  bg: () => chao() + tapete(110, 680),
  pose: kp(ponteKeys({ aAng: -32, ankleF: [484, 504], kneeF: [0, -1], footAng: -20 }, { aAng: -10, ankleF: [484, 504], kneeF: [0, -1], footAng: -10 })),
  fg: () => arrow([[640, 470], [640, 380]]) });
ex({ code: 'elevacao_pelvica_unilateral', pad: 'dobradica', equip: 'corpo', degrau: '4-5', name: 'Elevação pélvica com 1 perna no sofá', inclui: 'elevação pélvica no sofá (2 pernas) usa a animação elevacao_pelvica, sem o peso',
  mus: 'glúteos', alt: 'Pessoa com as costas apoiadas no sofá, um pé no chão e a outra perna esticada, sobe o quadril até alinhar com o joelho.',
  bg: () => chao() + banco(140, 300, 412),
  pose: (s) => {
    const S = [294, 386];
    const H = lerpP([394, 464], [404, 394], s);
    const f = figura({ hip: H, torsoAng: ang(H, S), len: { torso: dist(H, S), ua: 66, fa: 60 }, headTilt: lerp(50, 10, s), hand: add(H, [-6, -30]), elbow: [0.3, -1],
      ankle: P(H, 226, lerp(-36, -12, s)), knee: [0, -1], ankleF: [516, 516], kneeF: [0.3, -1], footAng: -14, footAngF: 0 });
    return [...f.far, ...f.body, ...f.legN, ...f.armN];
  }, fg: () => arrow([[640, 470], [640, 370]]) });

// ---------- corpo reto (flexões e remadas com o corpo inclinado) ----------
function corpoReto({ apoio, hand, d0, d1, joelhos, escolha = 'mao', front = 1, footAng = 70, ankleRel = [-110, -14], extraProps, headTilt = 0 }) {
  return (s) => {
    const R = joelhos ? 270 : 382;
    const cand = circInter(apoio, R, hand, lerp(d0, d1, s));
    const S = escolha === 'mao' ? cand.filter((p) => p[1] < hand[1] + 10).sort((a, b) => Math.abs(a[0] - hand[0] + 8) - Math.abs(b[0] - hand[0] + 8))[0]
      : escolha === 'atras' ? cand.sort((a, b) => a[0] - b[0])[0] : escolha === 'cima' ? cand.sort((a, b) => a[1] - b[1])[0] : cand.sort((a, b) => b[1] - a[1])[0];
    const H = lerpP(apoio, S, (joelhos ? 120 : 232) / R);
    const ta = ang(H, S);
    const o = { hip: H, torsoAng: ta, front, headTilt, hand, elbow: [Math.cos(A.rad(ta + 180)), Math.sin(A.rad(ta + 180))], footAng, farOff: [-6, -6] };
    if (joelhos) Object.assign(o, { kneePos: apoio, ankle: add(apoio, ankleRel), footAng: 196 });
    else Object.assign(o, { ankle: apoio, knee: [0, -1] });
    const f = figura(o);
    const pr = extraProps ? extraProps(f, o, s) : {};
    return [...(pr.pre || []), ...f.far, ...f.body, ...f.legN, ...f.armN, ...(pr.post || [])];
  };
}

// ---------- EMPURRAR NA HORIZONTAL ----------
ex({ code: 'supino_halteres_chao', pad: 'empurrar_h', equip: 'halter', degrau: '1-2', name: 'Supino com halteres no chão', inclui: '',
  mus: 'peito, ombros e tríceps', alt: 'Pessoa deitada no chão, joelhos dobrados, desce os halteres até os cotovelos encostarem no chão e empurra para cima.',
  bg: () => chao() + tapete(110, 640),
  pose: kp([{ hip: [430, 496], torsoAng: 180, headTilt: 0, handRel: [8, -156], elbow: [1, 0], ankle: [540, 512], knee: [0, -1], footAng: 0 },
    { hip: [430, 496], torsoAng: 180, headTilt: 0, handRel: [62, -64], elbow: [1, 0.4], ankle: [540, 512], knee: [0, -1], footAng: 0 }], (f) => ({ post: halterPonta(f.hand) })),
  fg: () => arrow([[200, 330], [200, 430]]) });
ex({ code: 'supino_elastico', pad: 'empurrar_h', equip: 'elastico', degrau: '1-3', name: 'Supino em pé com elástico', inclui: 'supino com elástico, pausa de 1 s',
  mus: 'peito, ombros e tríceps', alt: 'Pessoa de costas para a porta, elástico preso nela na altura do peito, empurra as mãos para a frente e volta devagar.',
  bg: () => chao(120, 700) + porta(170) + ancora([196, 230]),
  pose: kp([{ hip: [350, 290], torsoAng: -86, headTilt: -4, handRel: [78, 30], elbow: [-0.4, 1], ankle: [362, 516], ankleF: [330, 516], knee: [1, 0], footAng: 0 },
    { hip: [350, 290], torsoAng: -86, headTilt: -4, handRel: [160, 14], elbow: [0, 1], ankle: [362, 516], ankleF: [330, 516], knee: [1, 0], footAng: 0 }],
  (f) => ({ pre: [elastico([[196, 230], f.hand])] })), fg: () => arrow([[560, 190], [650, 190]]) });
ex({ code: 'flexao_elastico', pad: 'empurrar_h', equip: 'elastico', degrau: '4-5', name: 'Flexão com elástico nas costas', inclui: '',
  mus: 'peito, ombros, tríceps e abdômen', alt: 'Pessoa em prancha alta com o elástico passando por cima das costas e preso nas mãos desce o peito e empurra de volta.',
  bg: () => chao() + tapete(90, 640),
  pose: corpoReto({ apoio: [150, 500], hand: [496, 510], d0: 156, d1: 82, extraProps: (f, o) => ({ post: [elastico([f.hand, P(P(f.S, -20, o.torsoAng), 26, o.torsoAng - 90), add(f.hand, [-8, -2])])] }) }), fg: () => '' });
ex({ code: 'flexao_pes_elevados', pad: 'empurrar_h', equip: 'corpo', degrau: '4-5', name: 'Flexão com pés elevados', inclui: '',
  mus: 'peito (parte de cima), ombros e tríceps', alt: 'Pessoa com os pés no assento da cadeira e as mãos no chão desce o peito com o corpo reto e empurra de volta.',
  bg: () => chao(60, 720) + tapete(380, 680) + cadeira(110, false), pose: corpoReto({ apoio: [180, 404], hand: [556, 510], d0: 156, d1: 84 }), fg: () => '' });

// ---------- EMPURRAR PARA CIMA ----------
const DEV = (handRel, extra = {}) => ({ hip: [350, 290], torsoAng: -90, headTilt: -4, handRel, elbow: [1, 1], ankle: [366, 516], ankleF: [338, 516], knee: [1, 0], footAng: 0, len: { ua: 62, fa: 78 }, ...extra });
ex({ code: 'desenvolvimento_halteres_em_pe', zoom: 0.88, pad: 'empurrar_v', equip: 'halter', degrau: '3-5', name: 'Desenvolvimento em pé com halteres', inclui: 'desenvolvimento com 1 braço em pé',
  mus: 'ombros, tríceps e tronco', alt: 'Pessoa em pé, halteres na altura das orelhas, empurra para cima sem arquear a lombar e desce até as orelhas.',
  bg: () => chao(), pose: kp([DEV([26, -40]), DEV([14, -136])], (f) => ({ post: halterPonta(f.hand) })), fg: () => arrow([[500, 200], [500, 90]]) });
ex({ code: 'desenvolvimento_elastico', zoom: 0.88, pad: 'empurrar_v', equip: 'elastico', degrau: '1-5', name: 'Desenvolvimento com elástico sob os pés', inclui: 'em pé com elástico · com 1 braço',
  mus: 'ombros e tríceps', alt: 'Pessoa pisa no elástico, segura as pontas na altura das orelhas e empurra para cima.',
  bg: () => chao(), pose: kp([DEV([26, -40]), DEV([14, -136])], (f) => ({ post: [elastico([pePonto(f), f.hand])] })), fg: () => arrow([[500, 200], [500, 90]]) });
ex({ code: 'prancha_toque_ombro', pad: 'empurrar_v', equip: 'corpo', degrau: '1-2', name: 'Prancha alta com toque no ombro', inclui: '',
  mus: 'ombros, abdômen e tronco', alt: 'Pessoa em prancha alta, sem girar o quadril, tira uma mão do chão, toca o ombro oposto e volta.',
  bg: () => chao() + tapete(90, 640),
  pose: (s) => {
    const base = corpoReto({ apoio: [150, 500], hand: [496, 510], d0: 156, d1: 156 });
    const R = 382, cand = circInter([150, 500], R, [496, 510], 156).filter((p) => p[1] < 520).sort((a, b) => Math.abs(a[0] - 488) - Math.abs(b[0] - 488))[0];
    const H = lerpP([150, 500], cand, 232 / R), ta = ang(H, cand);
    const hand = lerpP([496, 510], P(cand, 40, ta + 90), s);
    hand[1] -= 24 * Math.sin(Math.PI * s);
    const f = figura({ hip: H, torsoAng: ta, headTilt: 0, hand, handF: [490, 506], elbow: [-1, 0.3], elbowF: [Math.cos(A.rad(ta + 180)), Math.sin(A.rad(ta + 180))], ankle: [150, 500], knee: [0, -1], footAng: 70, farOff: [-6, -6] });
    return [...f.far, ...f.body, ...f.legN, ...f.armN];
  }, fg: () => '' });
ex({ code: 'y_parede', zoom: 0.88, pad: 'empurrar_v', equip: 'corpo', degrau: '1-2', name: 'Y na parede', inclui: '',
  mus: 'ombros, parte de cima das costas e postura', alt: 'Pessoa de costas para a parede desliza os braços para cima em Y sem tirar costas e braços da parede.',
  bg: () => chao(120, 700) + parede(250),
  pose: kp([DEV([4, -58], { hip: [320, 290], ankle: [346, 516], ankleF: [320, 516], elbow: [-0.4, 1] }), DEV([-4, -140], { hip: [320, 290], ankle: [346, 516], ankleF: [320, 516], elbow: [-0.4, 1] })]),
  fg: () => arrow([[420, 210], [420, 90]]) });
function pike(apoio, hand, d0, d1) {
  return (s) => {
    // pernas retas do pé ao quadril; tronco do quadril ao ombro; ombro a uma distância "d" da mão
    const H = lerpP(P(apoio, 232, -58), P(apoio, 232, -54), s);
    const cand = circInter(H, 150, hand, lerp(d0, d1, s)).sort((a, b) => b[0] - a[0])[0];
    const ta = ang(H, cand);
    const f = figura({ hip: H, torsoAng: ta, headTilt: 0, hand, elbow: [-1, -0.2], ankle: apoio, knee: [-1, 0], footAng: 60, farOff: [-6, -6] });
    return [...f.far, ...f.body, ...f.legN, ...f.armN];
  };
}
ex({ code: 'flexao_pike', pad: 'empurrar_v', equip: 'corpo', degrau: '4-5', name: 'Flexão pike no chão', inclui: '',
  mus: 'ombros e tríceps', alt: 'Pessoa com o quadril alto em V invertido dobra os cotovelos levando a cabeça em direção ao chão, à frente das mãos, e empurra de volta.',
  bg: () => chao() + tapete(120, 640), pose: pike([200, 512], [470, 510], 154, 86), fg: () => arrow([[560, 330], [560, 440]]) });
ex({ code: 'flexao_pike_cadeira', pad: 'empurrar_v', equip: 'corpo', degrau: '3', name: 'Flexão pike inclinada na cadeira', inclui: '',
  mus: 'ombros e tríceps', alt: 'Pessoa com as mãos no assento da cadeira e o quadril alto dobra os cotovelos levando a cabeça em direção ao assento e empurra de volta.',
  bg: () => chao(60, 720) + cadeira(450, false), pose: pike([200, 512], [486, 412], 150, 84), fg: () => arrow([[600, 220], [600, 320]]) });

// ---------- PUXAR NA HORIZONTAL ----------
ex({ code: 'remada_unilateral_halter', pad: 'puxar_h', equip: 'halter', degrau: '1-5', name: 'Remada com 1 braço apoiada', inclui: 'remada com 1 braço pesada, pausa no alto',
  mus: 'meio das costas, dorsais e bíceps', alt: 'Pessoa com um joelho e uma mão apoiados no banco ou na cama puxa o halter até o lado do quadril, cotovelo junto ao corpo.',
  bg: () => chao() + banco(280, 560, 424),
  pose: kp([{ hip: [330, 300], torsoAng: -4, headTilt: 0, handRel: [-5, 156], elbow: [-0.6, -1], handF: [480, 404], elbowF: [-1, 0], ankle: [262, 516], knee: [1, 0], kneePosF: [326, 408], ankleF: [214, 404], footAng: 0, footAngF: 180, farOff: [-4, -4] },
    { hip: [330, 300], torsoAng: -4, headTilt: 0, handRel: [-58, 50], elbow: [-0.6, -1], handF: [480, 404], elbowF: [-1, 0], ankle: [262, 516], knee: [1, 0], kneePosF: [326, 408], ankleF: [214, 404], footAng: 0, footAngF: 180, farOff: [-4, -4] }],
  (f) => ({ post: halterPonta(f.hand) })), fg: () => arrow([[600, 470], [600, 360]]) });
ex({ code: 'remada_curvada_halteres', pad: 'puxar_h', equip: 'halter', degrau: '3', name: 'Remada curvada com halteres', inclui: '',
  mus: 'meio das costas, dorsais e bíceps', alt: 'Pessoa com o tronco inclinado e as costas retas puxa os halteres até o quadril e desce devagar.',
  bg: () => chao(),
  pose: kp([{ ...RDL([324, 300], -38), hAng: undefined, hAngF: undefined, handRel: [-5, 150], handRelF: [-5, 150] }, { ...RDL([324, 300], -38), hAng: undefined, hAngF: undefined, handRel: [-34, 92], handRelF: [-34, 92], elbow: [-1, -0.6] }], halteres),
  fg: () => arrow([[560, 470], [560, 380]]) });
ex({ code: 'remada_sentada_elastico', pad: 'puxar_h', equip: 'elastico', degrau: '1-2', name: 'Remada sentada com elástico nos pés', inclui: '',
  mus: 'meio das costas e bíceps', alt: 'Pessoa sentada no chão com o elástico nos pés puxa as pontas até o abdômen, juntando as escápulas.',
  bg: () => chao() + tapete(120, 640),
  pose: kp([{ hip: [250, 496], torsoAng: -86, headTilt: -6, handRel: [150, 52], elbow: [0, 1], ankle: [480, 504], knee: [0, -1], footAng: -70 },
    { hip: [250, 496], torsoAng: -86, headTilt: -6, handRel: [52, 92], elbow: [-1, 0.3], ankle: [480, 504], knee: [0, -1], footAng: -70 }],
  (f) => ({ post: [elastico([add(f.ankle, [18, -16]), f.hand])] })), fg: () => arrow([[420, 300], [320, 300]]) });
ex({ code: 'remada_elastico_porta', pad: 'puxar_h', equip: 'elastico', degrau: '3-5', name: 'Remada com elástico ancorado na porta', inclui: 'remada com elástico, 3 s na volta',
  mus: 'meio das costas, dorsais e bíceps', alt: 'Pessoa de frente para a porta, elástico preso nela na altura do peito, puxa os cotovelos para trás e volta devagar.',
  bg: () => chao(120, 700) + porta(600) + ancora([600, 236]),
  pose: kp([{ hip: [330, 290], torsoAng: -86, headTilt: -4, handRel: [150, 40], elbow: [0, 1], ankle: [346, 516], knee: [1, 0], footAng: 0 },
    { hip: [330, 290], torsoAng: -86, headTilt: -4, handRel: [34, 72], elbow: [-1, 0.3], ankle: [346, 516], knee: [1, 0], footAng: 0 }],
  (f) => ({ post: [elastico([[600, 236], f.hand])] })), fg: () => arrow([[520, 170], [420, 170]]) });
ex({ code: 'remada_toalha_porta', pad: 'puxar_h', equip: 'corpo', degrau: '1-2', name: 'Remada na toalha presa na porta', inclui: '',
  mus: 'meio das costas e bíceps', alt: 'Pessoa segura uma toalha presa na maçaneta da porta, inclina o corpo reto para trás e puxa o peito em direção à porta.',
  bg: () => chao(120, 700) + porta(600) + circ([598, 246], 9, C.tube),
  pose: corpoReto({ apoio: [556, 512], hand: [588, 246], d0: 156, d1: 124, escolha: 'atras', footAng: -24, headTilt: 0,
    extraProps: (f) => ({ post: [L([[598, 246], f.hand], 10, C.lime)] }) }), fg: () => arrow([[330, 140], [420, 140]]) });
ex({ code: 'remada_invertida_mesa', pad: 'puxar_h', equip: 'corpo', degrau: '3-5', name: 'Remada invertida embaixo da mesa', inclui: 'com pés elevados (pés na cadeira): mesma animação',
  mus: 'costas, bíceps e abdômen', alt: 'Pessoa deitada embaixo de uma mesa muito firme segura a borda e puxa o peito até a mesa com o corpo reto.',
  bg: () => chao(30, 720) + mesa(360, 640, 330),
  pose: corpoReto({ apoio: [60, 506], hand: [376, 344], d0: 152, d1: 72, escolha: 'baixo', front: -1, footAng: -70 }), fg: () => arrow([[480, 470], [480, 390]]) });

// ---------- PUXAR DE CIMA ----------
const PULL = (hAng, extra = {}) => ({ hip: [430, 496], torsoAng: 180, headTilt: 0, hAng, hAngF: hAng, elbow: [1, -0.3], ankle: [540, 512], knee: [0, -1], footAng: 0, ...extra });
ex({ code: 'pullover_chao', pad: 'puxar_v', equip: 'halter', degrau: '1-2', name: 'Pullover com halter no chão', inclui: '',
  mus: 'dorsais, peito e tríceps', alt: 'Pessoa deitada no chão segura um halter com as duas mãos acima do peito e leva os braços para trás da cabeça, quase até o chão, e volta.',
  bg: () => chao(60, 720) + tapete(70, 640), pose: kp([PULL(-88), PULL(-176)], (f) => ({ post: halterPonta(f.hand) })), fg: () => arcArrow([280, 496], 190, -100, -160) });
ex({ code: 'pullover_banco', pad: 'puxar_v', equip: 'halter', degrau: '3-5', name: 'Pullover no banco', inclui: 'pullover pesado',
  mus: 'dorsais, peito e tríceps', alt: 'Pessoa deitada no banco segura um halter acima do peito e leva os braços para trás da cabeça até a linha do banco, e volta.',
  bg: () => chao() + banco(220, 510, 424),
  pose: kp([PULL(-88, { hip: [456, 398], ankle: [572, 516] }), PULL(-182, { hip: [456, 398], ankle: [572, 516] })], (f) => ({ post: halterPonta(f.hand) })), fg: () => arcArrow([306, 398], 190, -100, -165) });
const AJ = (H, extra = {}) => ({ hip: H, torsoAng: -90, headTilt: -6, kneePos: [H[0] + 4, 508], ankle: [H[0] - 108, 500], footAng: 180, elbow: [0, 1], farOff: [-6, -6], ...extra });
ex({ code: 'puxada_elastico', pad: 'puxar_v', equip: 'elastico', degrau: '1-3', name: 'Puxada com elástico no alto da porta', inclui: 'puxada com 1 braço com elástico',
  mus: 'dorsais e bíceps', alt: 'Pessoa ajoelhada de frente para a porta, elástico preso no alto, puxa as mãos até a altura dos ombros levando os cotovelos para baixo.',
  bg: () => chao(120, 700) + tapete(220, 520) + porta(610) + ancora([610, 70]),
  pose: kp([AJ([384, 388], { handRel: [73, -138] }), AJ([384, 388], { handRel: [40, -34], elbow: [0.2, 1] })], (f) => ({ post: [elastico([[610, 70], f.hand])] })),
  fg: () => arrow([[470, 120], [470, 220]]) });
function barraKeys() {
  const k = (H) => ({ hip: H, torsoAng: -90, headTilt: -6, hand: [408, 66], elbow: [1, 0], ankle: add(H, [-86, 150]), knee: [1, 0.2], footAng: 100 });
  return [k([396, 372]), k([396, 262])];
}
const barraFundo = () => chao(200, 640) + rect(470, 40, 20, G - 40, 3, '#2A2E36', C.tube, 3) + seg([[408, 66], [470, 66]], 10, C.tube) + circ([408, 66], 9, C.tube);
ex({ code: 'barra_fixa', zoom: 0.88, pad: 'puxar_v', equip: 'corpo', degrau: '3-5', name: 'Barra fixa', inclui: 'barra fixa só a descida lenta: mesma animação, subir com ajuda e descer em 3 a 5 s',
  mus: 'dorsais, bíceps e abdômen', alt: 'Pessoa pendurada na barra com os braços esticados sobe até o queixo passar a barra e desce devagar.',
  bg: barraFundo, pose: kp(barraKeys()), fg: () => arrow([[560, 300], [560, 190]]) });
ex({ code: 'barra_assistida_elastico', zoom: 0.88, pad: 'puxar_v', equip: 'elastico', degrau: '4-5', name: 'Barra fixa assistida com elástico', inclui: '',
  mus: 'dorsais e bíceps', alt: 'Pessoa com um joelho apoiado num elástico preso na barra sobe até o queixo passar a barra e desce devagar.',
  bg: barraFundo, pose: kp(barraKeys(), (f) => ({ post: [elastico([[400, 70], add(f.knee, [0, 18]), [416, 70]])] })), fg: () => arrow([[560, 300], [560, 190]]) });
const PRONO = (ta, hAng, hDist, extra = {}) => ({ hip: [450, 500], torsoAng: ta, front: -1, headTilt: 0, hAng, hDist, elbow: [1, -0.6], ankle: [676, 508], knee: [0, 1], footAng: 10, ...extra });
ex({ code: 'superman_w', pad: 'puxar_v', equip: 'corpo', degrau: '1-2', name: 'Superman em W', inclui: '',
  mus: 'costas, ombros e postura', alt: 'Pessoa deitada de barriga para baixo tira o peito do chão e puxa os cotovelos para trás, formando um W, olhando para o chão.',
  bg: () => chao(60, 740) + tapete(70, 730), pose: kp([PRONO(180, 181, 156), PRONO(190, 214, 66, { len: { ua: 70, fa: 66 } })]), fg: () => arrow([[150, 470], [150, 400]]) });
ex({ code: 'puxada_toalha_chao', pad: 'puxar_v', equip: 'corpo', degrau: '1-2', name: 'Puxada deslizando a toalha', inclui: '',
  mus: 'dorsais e parte de cima das costas', alt: 'Pessoa deitada de barriga para baixo, mãos sobre uma toalha à frente, puxa a toalha deslizando no chão até os cotovelos ficarem ao lado do corpo.',
  bg: () => chao(60, 740) + tapete(70, 730),
  pose: kp([PRONO(181, 181, 156, { elbow: [1, 0.3] }), PRONO(181, 182, 64, { elbow: [1, 0.3], len: { ua: 70, fa: 66 } })], (f) => ({ post: [L([add(f.hand, [-20, 12]), add(f.hand, [20, 12])], 8, C.lime)] })),
  fg: () => arrow([[120, 440], [220, 440]]) });

// ---------- ABDÔMEN: SEGURAR O TRONCO RETO ----------
function deadBug(propsFn) {
  return (s) => {
    const H = [420, 496];
    const S = P(H, 150, 180);
    const a = Math.max(0, s), b = Math.max(0, -s);
    const perna = (t) => P(H, lerp(166, 228, t), lerp(-46, -10, t));
    const hand = P(S, 156, -88);
    const f = figura({ hip: H, torsoAng: 180, headTilt: 0, hand, handF: add(hand, [-9, -7]), elbow: [1, 0],
      ankle: perna(b), ankleF: add(perna(a), [-9, -7]), knee: [-1, -1], kneeF: [-1, -1], footAng: lerp(0, -30, b), footAngF: lerp(0, -30, a) });
    return [...f.far, ...f.body, ...f.legN, ...f.armN, ...propsFn(f)];
  };
}
ex({ code: 'dead_bug_halter', pad: 'anti_extensao', equip: 'halter', degrau: '1-2', name: 'Dead bug segurando um halter', inclui: '',
  mus: 'abdômen profundo e controle da lombar', seq: ALTERNA, alt: 'Pessoa de barriga para cima segura um halter com os braços esticados para o teto e estica uma perna de cada vez, sem tirar a lombar do chão.',
  bg: () => chao() + tapete(100, 700), pose: deadBug((f) => halterPonta(f.hand)), fg: () => '' });
ex({ code: 'dead_bug_elastico', pad: 'anti_extensao', equip: 'elastico', degrau: '1-3', name: 'Dead bug com elástico', inclui: 'com elástico mais tenso',
  mus: 'abdômen profundo e controle da lombar', seq: ALTERNA, alt: 'Pessoa de barriga para cima segura o elástico preso atrás da cabeça com os braços esticados e estica uma perna de cada vez.',
  bg: () => chao() + tapete(100, 700) + rect(70, 380, 22, 152, 3, '#2A2E36', C.tube, 3) + ancora([92, 470]), pose: deadBug((f) => [elastico([[92, 470], f.hand])]), fg: () => '' });
function planksAlta(handFn, props) {
  const cand = circInter([150, 500], 382, [496, 510], 156).filter((p) => p[1] < 520).sort((a, b) => Math.abs(a[0] - 488) - Math.abs(b[0] - 488))[0];
  const H = lerpP([150, 500], cand, 232 / 382), ta = ang(H, cand);
  return (s) => {
    const hand = handFn(s, cand, ta);
    const f = figura({ hip: H, torsoAng: ta, headTilt: 0, hand, handF: [490, 506], elbow: [-0.3, -1], elbowF: [Math.cos(A.rad(ta + 180)), Math.sin(A.rad(ta + 180))], ankle: [150, 500], knee: [0, -1], footAng: 70, farOff: [-6, -6] });
    return [...f.far, ...f.body, ...f.legN, ...f.armN, ...(props ? props(f) : [])];
  };
}
ex({ code: 'prancha_arrasto_halter', pad: 'anti_extensao', equip: 'halter', degrau: '3-5', name: 'Prancha com arrasto de halter', inclui: 'prancha com arrasto pesado',
  mus: 'abdômen, ombros e tronco', alt: 'Pessoa em prancha alta, sem girar o quadril, passa a mão por baixo do corpo e arrasta o halter de um lado para o outro.',
  bg: () => chao() + tapete(90, 640),
  pose: planksAlta((s) => { const h = lerpP([496, 510], [404, 510], s); h[1] -= 10 * Math.sin(Math.PI * s); return h; }, (f) => halterPonta(add(f.hand, [0, -6]))), fg: () => arrow([[480, 560], [400, 560]]) });
ex({ code: 'prancha_alcance', pad: 'anti_extensao', equip: 'corpo', degrau: '3-5', name: 'Prancha com alcance alternado', inclui: 'prancha longa com alcance',
  mus: 'abdômen, ombros e tronco', alt: 'Pessoa em prancha nos antebraços estica um braço à frente sem girar o quadril, volta e troca.',
  bg: () => chao(60, 720) + tapete(70, 640),
  pose: (s) => {
    const S = [470, 427], toe = [102, 500];
    const H = P(toe, 232, ang(toe, S));
    const hand = lerpP([550, 512], P(S, 158, -6), s);
    const f = figura({ hip: H, torsoAng: ang(H, S), len: { torso: dist(H, S) }, headTilt: 0, hand, handF: [544, 508], elbow: [-0.2, 1], kneePos: P(toe, 115, ang(toe, S)), ankle: toe, footAng: 70, farOff: [-6, -6] });
    return [...f.far, ...f.body, ...f.legN, ...f.armN];
  }, fg: () => arrow([[600, 470], [680, 400]]) });

// ---------- ABDÔMEN: RESISTIR À ROTAÇÃO E À INCLINAÇÃO ----------
function caminhada(alto) {
  return (s) => {
    const H = [380, 290 - 4 * Math.abs(s)];
    const ta = -88;
    const S = P(H, 150, ta);
    const passo = 64 * s;
    const lift = (x) => 14 * Math.max(0, Math.sin(Math.PI * x));
    const hand = alto ? P(S, 156, -86) : P(S, 152, 92);
    const f = figura({ hip: H, torsoAng: ta, headTilt: -4, hand, handF: add(P(S, 150, lerp(98, 82, (s + 1) / 2)), [-9, -7]), elbow: alto ? [1, 0] : [0, 1], elbowF: [0, 1],
      ankle: [392 + passo, 516 - lift(s)], ankleF: [383 - passo, 516 - lift(-s)], knee: [1, 0], footAng: 0 });
    return [...f.far, ...f.body, ...f.legN, ...f.armN, ...halterPonta(f.hand)];
  };
}
const CAMINHA = [[0, 1, 0.55], [1, -1, 1.1], [-1, 0, 0.55]];
ex({ code: 'caminhada_mala', pad: 'anti_rotacao', equip: 'halter', degrau: '1-3', name: 'Caminhada com 1 halter de um lado', inclui: 'caminhada pesada de 1 lado',
  mus: 'abdômen lateral, ombros e pegada', seq: CAMINHA, alt: 'Pessoa caminha devagar segurando um halter de um lado só, sem inclinar o tronco.',
  bg: () => chao(), pose: caminhada(false), fg: () => '' });
ex({ code: 'caminhada_halter_alto', zoom: 0.88, pad: 'anti_rotacao', equip: 'halter', degrau: '4-5', name: 'Caminhada com 1 halter no alto', inclui: '',
  mus: 'abdômen, ombros e estabilidade', seq: CAMINHA, alt: 'Pessoa caminha devagar com um braço esticado para cima segurando um halter, sem arquear a lombar.',
  bg: () => chao(), pose: caminhada(true), fg: () => '' });
function pallofKeys(ajoelhado, acima) {
  const base = ajoelhado ? AJ([384, 388]) : { hip: [380, 290], torsoAng: -90, headTilt: -6, ankle: [388, 518], knee: [1, 0], footAng: 0 };
  const S0 = P(base.hip, 150, -90);
  return [{ ...base, hand: add(S0, [40, 62]), elbow: [0, 1] }, { ...base, hand: acima ? P(S0, 154, -82) : add(S0, [150, 60]), elbow: acima ? [1, 0] : [0, 1] }];
}
function pallofEx(code, nome, degrau, ajoelhado, acima, alt) {
  const y = ajoelhado ? 302 : 212;
  ex({ code, zoom: acima ? 0.88 : undefined, pad: 'anti_rotacao', equip: 'elastico', degrau, name: nome, inclui: code === 'pallof_elastico' ? 'Pallof com elástico em pé (também em anti-extensão)' : '', mus: 'oblíquos e abdômen profundo', alt,
    bg: () => chao(120, 700) + (ajoelhado ? tapete(220, 520) : '') + porta(190, 0.6) + ancora([212, y]),
    pose: kp(pallofKeys(ajoelhado, acima), (f) => ({ pre: [elastico([[212, y], f.hand])] })),
    fg: () => (acima ? arrow([[500, y - 20], [500, y - 130]]) : arrow([[480, y + 2], [580, y + 2]])) });
}
pallofEx('pallof_elastico', 'Pallof com elástico', '1-5', false, false, 'Pessoa de lado para a porta, elástico preso na altura do peito, empurra as mãos à frente sem deixar o tronco girar e volta.');
pallofEx('pallof_ajoelhado_elastico', 'Pallof ajoelhado com elástico', '3', true, false, 'Pessoa ajoelhada de lado para a porta empurra o elástico à frente sem girar o tronco.');
pallofEx('pallof_acima_elastico', 'Pallof com braços acima da cabeça', '4-5', false, true, 'Pessoa de lado para a porta leva as mãos do peito para o alto da cabeça sem deixar o tronco girar nem a lombar arquear.');

// prancha lateral: figura de frente, girada para ficar quase deitada, apoiada no antebraço de baixo
function pranchaLateral({ joelhos, eleva }) {
  const cx = 400;
  const rot = joelhos ? -69 : -76; // ângulo final do corpo (quadril alto)
  const c = joelhos ? [400, 420] : [400, 514];
  const sL = [cx - 42, 178];
  const elbow = P(sL, 85, 90 - rot);
  return {
    rot: { c, a: (s) => (eleva ? rot : lerp(rot - 5, rot, s)) },
    pose: (s) => {
      const a = eleva ? lerp(2, 28, s) : 2;
      const topo = joelhos ? undefined : P([cx + 20, 300], 214, 90 - a);
      const knees = joelhos ? [[cx - 8, 420], [cx + 10, 418]] : [lerpP([cx - 20, 300], [cx - 12, 514], 0.52), P([cx + 20, 300], 110, 90 - a)];
      const ankles = joelhos ? [[cx - 6, 452], [cx + 12, 450]] : [[cx - 12, 514], topo];
      return figuraFrente({ cx, shY: 168, hipY: 300, hands: [P(elbow, 30, -rot - 0), [cx + 46, 292]], elbows: [P([0, 0], 1, 90 - rot), [1, 0]], ua: 85, fa: 30,
        knees, ankles, feetDir: [[-10, 18], [12, 18]] });
    },
  };
}
for (const [code, nome, degrau, j, e, alt] of [
  ['prancha_lateral_joelhos', 'Prancha lateral com joelhos', '1-2', true, false, 'Pessoa de lado, apoiada no antebraço e nos joelhos, sobe o quadril até formar uma linha reta e segura.'],
  ['prancha_lateral', 'Prancha lateral', '3', false, false, 'Pessoa de lado, apoiada no antebraço e nos pés, sobe o quadril até formar uma linha reta da cabeça aos pés e segura.'],
  ['prancha_lateral_elevacao', 'Prancha lateral com elevação da perna', '4-5', false, true, 'Pessoa em prancha lateral sobe a perna de cima e desce, sem deixar o quadril cair.'],
]) {
  const pl = pranchaLateral({ joelhos: j, eleva: e });
  ex({ code, pad: 'anti_rotacao', equip: 'corpo', degrau, name: nome, inclui: '', mus: 'abdômen lateral e glúteo médio', alt, seq: e ? VAI_VOLTA : SEGURA,
    bg: () => chao(60, 740) + tapete(70, 730), rot: pl.rot, pose: pl.pose, wrap: j ? 'translate(190 88)' : 'translate(200 0)', fg: () => '' });
}

// ---------- PANTURRILHA ----------
function pant({ degrauX, maos, umaPerna, parede }) {
  return (s) => {
    const fa = degrauX ? lerp(-22, 50, s) : lerp(0, 52, s);
    const toe = degrauX ? [degrauX + 18, 486] : [422, 522];
    const ankle = P(toe, -32, fa);
    const dy = ankle[1] - (degrauX ? 480 : 516);
    const H = [384, (degrauX ? 256 : 292) + dy];
    const S = P(H, 150, -86);
    let hand, elbow = [0, 1], handF;
    if (maos === 'parede') hand = [parede - 12, 206 + dy * 0.2];
    else if (maos === 'rack') hand = rack(H, -86);
    else hand = P(S, 152, 94);
    if (maos === 'parede' && umaPerna === 'halter') handF = add(P(S, 152, 94), [-9, -7]);
    const o = { hip: H, torsoAng: -86, headTilt: -4, hand, handF, elbow, ankle, knee: [1, 0], footAng: fa, len: maos === 'rack' ? { ua: 70, fa: 66 } : undefined };
    if (umaPerna) Object.assign(o, { ankleF: add(H, [-70, 160]), kneeF: [1, 0], footAngF: 100 });
    else Object.assign(o, { footAngF: fa });
    const f = figura(o);
    const props = [];
    if (maos === 'baixo') props.push(...halterPonta(f.hand));
    if (maos === 'rack') props.push(elastico([add(toe, [-8, 2]), f.hand]));
    const mid = maos === 'baixo' || umaPerna === 'halter' ? halterPonta(f.handF) : [];
    return [...f.far, ...mid, ...f.body, ...f.legN, ...f.armN, ...props];
  };
}
ex({ code: 'panturrilha_halteres', pad: 'panturrilha', equip: 'halter', degrau: '1-3', name: 'Panturrilha em pé com halteres', inclui: 'panturrilha no degrau com halteres: mesma animação, com o degrau',
  mus: 'panturrilhas', alt: 'Pessoa em pé com um halter em cada mão sobe na ponta dos pés, segura e desce devagar.',
  bg: () => chao(), pose: pant({ maos: 'baixo' }), fg: () => arrow([[480, 480], [480, 410]]) });
ex({ code: 'panturrilha_unilateral_halter', pad: 'panturrilha', equip: 'halter', degrau: '4-5', name: 'Panturrilha com 1 perna e halter', inclui: '',
  mus: 'panturrilhas e equilíbrio', alt: 'Pessoa em uma perna no degrau, mão na parede e halter na outra mão, desce o calcanhar abaixo do degrau e sobe na ponta do pé.',
  bg: () => chao(120, 700) + degrau(384, 470) + parede(560), pose: pant({ degrauX: 384, maos: 'parede', parede: 560, umaPerna: 'halter' }), fg: () => arrow([[510, 470], [510, 400]]) });
ex({ code: 'panturrilha_elastico', pad: 'panturrilha', equip: 'elastico', degrau: '1-3', name: 'Panturrilha com elástico', inclui: 'panturrilha no degrau com elástico',
  mus: 'panturrilhas', alt: 'Pessoa no degrau pisa no elástico, segura as pontas nos ombros e sobe na ponta dos pés.',
  bg: () => chao() + degrau(384, 470), pose: pant({ degrauX: 384, maos: 'rack' }), fg: () => arrow([[530, 470], [530, 400]]) });
ex({ code: 'panturrilha_degrau', pad: 'panturrilha', equip: 'corpo', degrau: '3', name: 'Panturrilha no degrau', inclui: '',
  mus: 'panturrilhas e tornozelos', alt: 'Pessoa com a ponta dos pés no degrau e as mãos na parede desce os calcanhares abaixo do degrau e sobe na ponta dos pés.',
  bg: () => chao(120, 700) + degrau(384, 470) + parede(560), pose: pant({ degrauX: 384, maos: 'parede', parede: 560 }), fg: () => arrow([[510, 470], [510, 400]]) });
ex({ code: 'panturrilha_degrau_unilateral', pad: 'panturrilha', equip: 'corpo', degrau: '4-5', name: 'Panturrilha no degrau com 1 perna', inclui: '',
  mus: 'panturrilhas e equilíbrio', alt: 'Pessoa em uma perna no degrau, mãos na parede, desce o calcanhar abaixo do degrau e sobe na ponta do pé.',
  bg: () => chao(120, 700) + degrau(384, 470) + parede(560), pose: pant({ degrauX: 384, maos: 'parede', parede: 560, umaPerna: true }), fg: () => arrow([[510, 470], [510, 400]]) });

// ---------- CARDIO ----------
function marchaPose({ rapido, halter, elas }) {
  return (s) => {
    const a = Math.max(0, s), b = Math.max(0, -s);
    const ta = rapido ? -84 : -88;
    const H = [380, 290 - (rapido ? 10 : 6) * Math.abs(s)];
    const S = P(H, 150, ta);
    const perna = (t) => lerpP([392, 516], rapido ? [470, 430] : [490, 404], t);
    const frente = rapido ? add(S, [70, 70]) : add(S, [82, 104]), tras = rapido ? add(S, [-50, 100]) : add(S, [-52, 136]), meio = rapido ? add(S, [20, 110]) : P(S, 152, 92);
    const braco = (fw, bk) => (fw > 0 ? lerpP(meio, frente, fw) : lerpP(meio, tras, bk));
    const f = figura({ hip: H, torsoAng: ta, headTilt: -4, hand: braco(b, a), handF: add(braco(a, b), [-9, -7]), elbow: rapido ? [-0.3, 1] : [0, 1],
      ankle: perna(a), ankleF: add(perna(b), [-9, 0]), knee: [1, -0.3], footAng: lerp(0, 40, a), footAngF: lerp(0, 40, b), len: rapido ? { ua: 80, fa: 72 } : undefined });
    const pre = elas ? [elastico([[200, 300], P(H, 10, 0)])] : [];
    return [...pre, ...f.far, ...(halter ? halterPonta(f.handF) : []), ...f.body, ...f.legN, ...f.armN, ...(halter ? halterPonta(f.hand) : [])];
  };
}
const MARCHA = [[0, 1, 0.45], [1, 0, 0.45], [0, -1, 0.45], [-1, 0, 0.45]];
const CORRE = [[0, 1, 0.3], [1, 0, 0.3], [0, -1, 0.3], [-1, 0, 0.3]];
ex({ code: 'marcha_halteres', pad: 'cardio', equip: 'halter', degrau: '1-2', name: 'Marcha com halteres leves', inclui: '', mus: 'coração, fôlego e pernas', seq: MARCHA,
  alt: 'Pessoa marcha no lugar subindo os joelhos e balançando os braços com um halter leve em cada mão.', bg: () => chao(), pose: marchaPose({ halter: true }), fg: () => '' });
ex({ code: 'corrida_estacionaria', pad: 'cardio', equip: 'corpo', degrau: '3', name: 'Corrida estacionária', inclui: '', mus: 'coração e fôlego', seq: CORRE,
  alt: 'Pessoa corre no lugar, apoiando a ponta dos pés, com os braços dobrados no ritmo. No hotel, sem bater os pés.', bg: () => chao(), pose: marchaPose({ rapido: true }), fg: () => '' });
ex({ code: 'corrida_estacionaria_elastico', pad: 'cardio', equip: 'elastico', degrau: '3', name: 'Corrida estacionária com elástico', inclui: '', mus: 'coração, fôlego e pernas', seq: CORRE,
  alt: 'Pessoa com um elástico na cintura preso atrás corre no lugar inclinando o corpo à frente.', bg: () => chao(120, 700) + porta(178, 0.6) + ancora([200, 300]), pose: marchaPose({ rapido: true, elas: true }), fg: () => '' });
ex({ code: 'polichinelo_elastico', pad: 'cardio', equip: 'elastico', degrau: '1-2', name: 'Polichinelo sem salto com elástico nos braços', inclui: '', mus: 'coração, fôlego e ombros',
  seq: [[0, 1, 0.55], [1, 1, 0.1], [1, 0, 0.55], [0, -1, 0.55], [-1, -1, 0.1], [-1, 0, 0.55]],
  alt: 'Pessoa de frente abre uma perna para o lado enquanto sobe os braços abrindo o elástico, volta e troca de lado.', bg: () => chao(),
  pose: (s) => {
    const cx = 400, a = Math.abs(s);
    const R = s > 0 ? 1 : 0, Lf = s < 0 ? 1 : 0;
    const pe = (lado, abre) => [cx + lado * 36 + lado * 86 * abre, 514 - 26 * Math.sin(Math.PI * abre)];
    const mao = (lado) => lerpP([cx + lado * 56, 334], [cx + lado * 122, 30], a);
    return [...figuraFrente({ cx, shY: 168, hipY: 300, hands: [mao(-1), mao(1)], elbows: [[-1, 0.2], [1, 0.2]], ankles: [pe(-1, a * Lf), pe(1, a * R)] }), elastico([mao(-1), mao(1)])];
  }, fg: () => '' });
ex({ code: 'swing_kettlebell', pad: 'cardio', equip: 'halter', degrau: '3-5', name: 'Swing com kettlebell', inclui: 'swing com kettlebell leve',
  mus: 'glúteos, parte de trás da coxa, fôlego', alt: 'Pessoa leva o kettlebell para trás entre as pernas com as costas retas e estende o quadril com força, subindo o peso até a altura do peito.',
  bg: () => chao(),
  pose: kp([{ hip: [318, 302], torsoAng: -34, headTilt: 0, hAng: 104, hDist: 150, elbow: [0, 1], ankle: [384, 516], ankleF: [370, 516], knee: [1, 0], footAng: 0 },
    { hip: [370, 290], torsoAng: -90, headTilt: -4, hAng: -2, hDist: 156, elbow: [0, 1], ankle: [384, 516], ankleF: [370, 516], knee: [1, 0], footAng: 0 }],
  (f) => { const a = ang(f.elbow, f.hand); const kb = P(f.hand, 22, a); return { post: [O(kb, 21, C.lime, C.dark, 3), O(P(kb, 2, a), 7, C.dark)] }; }),
  fg: () => arcArrow([370, 290], 200, 60, -8) });
ex({ code: 'subida_degrau', pad: 'cardio', equip: 'corpo', degrau: '3', name: 'Subida no degrau', inclui: '', mus: 'coxas, glúteos e fôlego',
  alt: 'Pessoa apoia um pé inteiro no degrau, sobe empurrando com essa perna até ficar em pé em cima e desce com controle.',
  bg: () => chao() + degrau(400, 560, 470),
  pose: (s) => {
    const H = lerpP([352, 300], [446, 236], s);
    const af = [lerp(330, 452, s), lerp(516, 466, s) - 40 * Math.sin(Math.PI * s)];
    const f = figura(resolve({ hip: H, torsoAng: lerp(-80, -88, s), headTilt: -4, hAng: 94, hAngF: 94, hDist: 150, elbow: [0, 1], ankle: [468, 466], knee: [1, 0], ankleF: af, kneeF: [1, 0], footAng: 0, footAngF: lerp(30, 0, s), farOff: [-4, -4] }));
    return [...f.far, ...f.body, ...f.legN, ...f.armN];
  }, fg: () => arrow([[600, 400], [600, 300]]) });
(() => {
  const cand = circInter([150, 500], 382, [496, 510], 156).filter((p) => p[1] < 520).sort((a, b) => Math.abs(a[0] - 488) - Math.abs(b[0] - 488))[0];
  const Hp = lerpP([150, 500], cand, 232 / 382);
  const K = [
    { hip: [370, 290], torsoAng: -88, headTilt: -4, hand: P(P([370, 290], 150, -88), 150, 94), elbow: [0, 1], ankle: [404, 516], knee: [1, 0], footAng: 0 },
    { hip: [330, 420], torsoAng: -26, headTilt: 0, hand: [496, 510], elbow: [-1, -1], ankle: [404, 516], knee: [1, -0.2], footAng: 0 },
    { hip: Hp, torsoAng: ang(Hp, cand), headTilt: 0, hand: [496, 510], elbow: [-1, -1], ankle: [150, 500], knee: [0, -1], footAng: 70 },
  ];
  ex({ code: 'burpee_sem_salto', pad: 'cardio', equip: 'corpo', degrau: '4-5', name: 'Burpee sem salto', inclui: 'burpee completo (casa): acrescenta a flexão e o salto no final',
    mus: 'corpo todo e fôlego', seq: [[0, 1, 0.7], [1, 2, 0.7], [2, 2, 0.3], [2, 1, 0.7], [1, 0, 0.7], [0, 0, 0.3]],
    alt: 'Pessoa agacha e apoia as mãos no chão, leva os pés para trás um de cada vez até a prancha, volta os pés e sobe, sem salto.',
    bg: () => chao() + tapete(90, 640), pose: kp(K), fg: () => '' });
})();

// padrão e equipamento dos exercícios que já existiam
const BASE = {
  agachamento_cadeira: ['agachar', 'corpo', '1-2'], agachamento_livre: ['agachar', 'corpo', '1-3'], agachamento_goblet: ['agachar', 'halter', '1-3'], agachamento_bulgaro: ['agachar', 'corpo', '4-5'],
  passada_tras: ['avancar', 'corpo', '1-2'], ponte_gluteo: ['dobradica', 'corpo', '1-2'], elevacao_pelvica: ['dobradica', 'halter', '3-5'], dobradica_quadril: ['dobradica', 'corpo', '1-2'], abducao_quadril: ['dobradica', 'corpo', '1-2'],
  flexao_parede: ['empurrar_h', 'corpo', '1-2'], flexao_inclinada: ['empurrar_h', 'corpo', '1-2'], flexao_joelhos: ['empurrar_h', 'corpo', '3'], flexao_chao: ['empurrar_h', 'corpo', '3-5'], supino_halteres: ['empurrar_h', 'halter', '3-5'],
  desenvolvimento_halteres: ['empurrar_v', 'halter', '1-3'], superman_y: ['puxar_h', 'corpo', '1-2'],
  prancha: ['anti_extensao', 'corpo', '1-3'], prancha_joelhos: ['anti_extensao', 'corpo', '1-2'], dead_bug: ['anti_extensao', 'corpo', '1-2'], perdigueiro: ['anti_rotacao', 'corpo', '1-2'],
  panturrilha: ['panturrilha', 'corpo', '1-2'], marcha: ['cardio', 'corpo', '1-2'], polichinelo_sem_salto: ['cardio', 'corpo', '1-2'],
};
for (const e of E) if (BASE[e.code]) { const [pad, equip, degrau] = BASE[e.code]; Object.assign(e, { pad, equip, degrau, existente: true }); }

// ============================================================
const PADROES = [
  ['agachar', 'Agachar'], ['avancar', 'Avançar'], ['dobradica', 'Dobradiça de quadril'], ['empurrar_h', 'Empurrar na horizontal'], ['empurrar_v', 'Empurrar para cima'],
  ['puxar_h', 'Puxar na horizontal'], ['puxar_v', 'Puxar de cima'], ['anti_extensao', 'Core: segurar o tronco reto'], ['anti_rotacao', 'Core: resistir à rotação'],
  ['panturrilha', 'Panturrilha'], ['cardio', 'Cardio'],
];
const EQUIP = { corpo: 'Corpo', halter: 'Halter/KB', elastico: 'Elástico' };
const ordemDeg = (d) => parseInt(String(d || '9'), 10);
function indexHtml() {
  const card = (e) => `      <article class="card">
        <figure><img src="${e.code}.svg" alt="${e.name}: ${e.alt}" width="800" height="600" loading="lazy"></figure>
        <div class="info"><p class="selos"><span class="eq eq-${e.equip}">${EQUIP[e.equip]}</span><span class="dg">Degrau ${e.degrau}</span>${e.existente ? '' : '<span class="novo">novo</span>'}${e.nivel ? `<span class="dg">Nível ${e.nivel}</span>` : ''}</p>
        <h3>${e.name}</h3><p class="code">${e.code}</p><p class="mus"><b>Trabalha:</b> ${e.mus}.</p>${e.inclui ? `<p class="inc">Vale também para: ${e.inclui}.</p>` : ''}</div>
      </article>`;
  const ordem = (a, b) => ordemDeg(a.degrau) - ordemDeg(b.degrau) || ['corpo', 'halter', 'elastico'].indexOf(a.equip) - ['corpo', 'halter', 'elastico'].indexOf(b.equip);
  const secoes = PADROES.map(([id, t], i) => `  <section id="${id}" class="grupo"><h2>${i + 1}. ${t}</h2><div class="grid">
${E.filter((e) => e.pad === id).sort(ordem).map(card).join('\n')}
  </div></section>`).join('\n');
  const prog = (p, t) => `    <h3 class="sub">${t}</h3><div class="grid prog">
${E.filter((e) => e.prog === p).sort((a, b) => a.nivel - b.nivel).map(card).join('\n')}
    </div>`;
  const novos = E.filter((e) => !e.existente).length;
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
.lead{color:var(--soft);max-width:760px;margin-top:12px}
.aviso{display:inline-block;margin-top:18px;border:1.5px solid var(--lime);color:var(--lime);border-radius:999px;padding:6px 14px;font-size:13px;font-weight:600}
.legenda{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px;font-size:13px;color:var(--soft);align-items:center}
nav.grupos{position:sticky;top:0;z-index:5;display:flex;flex-wrap:wrap;gap:6px;margin:24px -16px 0;padding:10px 16px;background:rgba(21,23,28,.92);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
nav.grupos a{color:var(--off);text-decoration:none;border:1px solid var(--line);border-radius:999px;padding:5px 11px;font-size:13px;font-weight:600}
nav.grupos a small{color:var(--lime);font-weight:700;margin-left:4px}
nav.grupos a:hover{border-color:var(--lime)}
.grupo{padding-top:36px;scroll-margin-top:96px}
.grupo h2{font-family:"Archivo Black",Inter,sans-serif;text-transform:uppercase;font-size:22px;border-left:4px solid var(--lime);padding-left:12px}
h3.sub{font-family:"Archivo Black",Inter,sans-serif;text-transform:uppercase;font-size:15px;color:var(--soft);margin-top:22px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px;margin-top:16px}
.card{background:var(--graf2);border:1px solid var(--line);border-radius:18px;overflow:hidden}
.card figure{background:radial-gradient(120% 90% at 50% 20%,#262A32 0%,#1B1E24 70%);border-bottom:1px solid var(--line)}
.card img{display:block;width:100%;height:auto;aspect-ratio:4/3}
.info{padding:12px 14px 16px}
.selos{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.selos span{font-size:11px;font-weight:700;border-radius:999px;padding:2px 9px;letter-spacing:.02em}
.eq{border:1.5px solid var(--off);color:var(--off)}
.eq-halter{border-color:var(--lime);color:var(--lime)}
.eq-elastico{background:var(--lime);border:1.5px solid var(--lime);color:var(--graf)}
.dg{border:1px solid var(--line);color:var(--soft)}
.novo{background:var(--off);color:var(--graf)}
.info h3{font-family:"Archivo Black",Inter,sans-serif;text-transform:uppercase;font-size:16px;line-height:1.15}
.code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;color:var(--gray);margin-top:4px}
.mus{color:var(--soft);font-size:14px;margin-top:8px}
.mus b{color:var(--off);font-weight:600}
.inc{color:var(--gray);font-size:13px;margin-top:6px}
footer{margin-top:48px;color:var(--gray);font-size:13px;border-top:1px solid var(--line);padding-top:18px}
</style>
</head>
<body>
<main class="wrap">
  <p class="kicker">Casa, hotel e academia sem máquina · animações · protótipo</p>
  <h1>Como fazer <span class="hl">cada exercício</span></h1>
  <p class="lead">${E.length} animações próprias da DEGRAU (${novos} novas, da tabela de trocas), em loop: posição inicial, posição final e volta, com pausa curta em cada ponta. Halteres, kettlebell, elástico e toalha aparecem em verde. Agrupadas pelos 11 padrões de movimento da tabela de trocas.</p>
  <span class="aviso">Rascunho: aguarda revisão do Eduardo Geremias Lopes, CREF3/SC 009244</span>
  <p class="legenda">Equipamento: <span class="selos"><span class="eq eq-corpo">Corpo</span><span class="eq eq-halter">Halter/KB</span><span class="eq eq-elastico">Elástico</span></span></p>
  <nav class="grupos" aria-label="Padrões">${PADROES.map(([id, t], i) => `<a href="#${id}">${i + 1}. ${t} <small>${E.filter((e) => e.pad === id).length}</small></a>`).join('')}<a href="#progressoes">Progressões</a></nav>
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

function listaMd() {
  const nomes = Object.fromEntries(PADROES);
  let md = `# Exercícios novos da tabela de trocas\n\n> **Rascunho para revisão do Eduardo Geremias Lopes, CREF3/SC 009244.** Nada vai ao app antes da aprovação dele.\n\n`;
  md += `Lista dos exercícios das colunas **Halteres/KB**, **Elástico** e **Só o corpo** de \`docs/TABELA-DE-TROCAS.md\` que ainda não tinham animação. Variações que mudam só o ritmo (pausa, 3 s na descida), a carga (halter leve ou pesado, elástico mais tenso) ou um detalhe pequeno usam a mesma animação; isso aparece na coluna "Vale também para".\n\n`;
  md += `Animações: \`site/media/exercicios/<codigo>.svg\` · prévia: \`site/media/exercicios/index.html\` · gerador: \`scripts/gerar_exercicios.js\`.\n\n`;
  md += `Equipamento: corpo = só o corpo (pode usar cadeira, toalha, mesa firme, porta ou degrau) · halter = halter/kettlebell · elástico = faixa ou elástico com alças.\n\n`;
  const novos = E.filter((e) => !e.existente);
  PADROES.forEach(([id, t], i) => {
    const lst = novos.filter((e) => e.pad === id).sort((a, b) => ordemDeg(a.degrau) - ordemDeg(b.degrau));
    if (!lst.length) return;
    md += `## ${i + 1}. ${t}\n\n| Código | Nome | Equipamento | Degrau | Vale também para |\n|---|---|---|---|---|\n`;
    for (const e of lst) md += `| \`${e.code}\` | ${e.name} | ${EQUIP[e.equip]} | ${e.degrau} | ${e.inclui || '—'} |\n`;
    md += '\n';
  });
  md += `**Total:** ${novos.length} exercícios novos (com os ${E.length - novos.length} que já existiam, a biblioteca de casa e hotel fica com ${E.length} animações).\n\n`;
  md += `## Ficaram sem animação nova (usam uma que já existe)\n\n- agachamento livre com 3 s na descida, goblet com pausa: \`agachamento_livre\`, \`agachamento_goblet\` (ritmo).\n- passada para trás com apoio na parede: \`passada_tras\` (a animação mostra a cadeira; a parede serve igual).\n- búlgaro com 3 s na descida: \`agachamento_bulgaro\`.\n- supino com halteres no banco ou na cama firme, 3 s na descida: \`supino_halteres\`.\n- desenvolvimento sentado com halteres leves: \`desenvolvimento_halteres\`.\n- elevação pélvica no sofá: \`elevacao_pelvica\` (sem o peso).\n- prancha com joelhos › prancha: \`prancha_joelhos\`, \`prancha\`.\n\n`;
  md += `## O que o Eduardo precisa revisar\n\n- [ ] Se cada animação mostra o exercício certo e a amplitude segura (coluna neutra, ombro e joelho).\n- [ ] Os agrupamentos da coluna "Vale também para".\n- [ ] O degrau de cada exercício.\n- [ ] Os passos, erro comum e dicas de cada novo, que ainda precisam ser escritos na tabela \`exercicios\`.\n`;
  return md;
}

function main() {
  const only = process.argv.slice(2);
  const list = only.length ? E.filter((e) => only.includes(e.code)) : E;
  for (const e of list) {
    const { s } = animar(e);
    const inner = (e.bg ? e.bg() : '') + (e.wrap ? `<g transform="${e.wrap}">${s}</g>` : s) + (e.fg ? e.fg() : '');
    if (!e.pad) throw new Error(`${e.code} sem padrão`);
    const final = e.zoom ? `<g transform="translate(400 ${G}) scale(${e.zoom}) translate(-400 -${G})">${inner}</g>` : inner;
    fs.writeFileSync(path.join(OUT, `${e.code}.svg`), svgDoc(e, final));
  }
  fs.writeFileSync(path.join(OUT, 'index.html'), indexHtml());
  fs.writeFileSync(path.join(__dirname, '..', 'docs', 'EXERCICIOS-NOVOS.md'), listaMd());
  console.log(`ok: ${list.length} animações, index com ${E.length} (${E.filter((e) => !e.existente).length} novas)`);
}
if (require.main === module) main();
module.exports = { E };
