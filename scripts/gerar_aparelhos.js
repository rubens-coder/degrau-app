// Uso: node scripts/gerar_aparelhos.js
// Gera os desenhos de aparelhos da DEGRAU (site/media/aparelhos/<codigo>.svg) e a página de prévia (index.html).
// Desenho próprio, sem cópia de fabricantes. Geometria simples: a figura humana é montada por juntas (IK de 2 ossos).
// Depois de desenhar, o script mede cada desenho no Chromium (Playwright) e centraliza no quadro, sem mudar a escala.
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, '..', 'site', 'media', 'aparelhos');
fs.mkdirSync(OUT, { recursive: true });

const C = {
  off: '#F5F5F0', tube: '#E3E5DF', pad: '#3A3F49', lime: '#C8F135', limeD: '#9DBF1C', gray: '#9AA0A8',
  body: '#9AA0A8', near: '#B3B8BF', far: '#646A74', dark: '#15171C', plate: '#262A31',
};
const G = 532; // linha do chão (igual em todos)

// ---------- geometria ----------
const n1 = (v) => Math.round(v * 10) / 10;
const rad = (d) => (d * Math.PI) / 180;
const P = (p, len, deg) => [p[0] + len * Math.cos(rad(deg)), p[1] + len * Math.sin(rad(deg))];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const ang = (a, b) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const d = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + n1(p[0]) + ' ' + n1(p[1])).join(' ');

// IK de 2 ossos. "hint" é um vetor: a junta (joelho/cotovelo) dobra para o lado dele.
function ik(root, target, L1, L2, hint) {
  let dd = dist(root, target);
  dd = Math.min(dd, L1 + L2 - 0.5);
  dd = Math.max(dd, Math.abs(L1 - L2) + 0.5);
  const base = Math.atan2(target[1] - root[1], target[0] - root[0]);
  const a = Math.acos((L1 * L1 + dd * dd - L2 * L2) / (2 * L1 * dd));
  const mid = [(root[0] + target[0]) / 2, (root[1] + target[1]) / 2];
  const cand = [1, -1].map((s) => [root[0] + L1 * Math.cos(base + s * a), root[1] + L1 * Math.sin(base + s * a)]);
  const score = (j) => (j[0] - mid[0]) * hint[0] + (j[1] - mid[1]) * hint[1];
  const j = score(cand[0]) >= score(cand[1]) ? cand[0] : cand[1];
  return [root, j, P(j, L2, ang(j, target))];
}
function smooth(pts) {
  const n = pts.length;
  let s = `M${n1(pts[0][0])} ${n1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    s += ` C${n1(c1[0])} ${n1(c1[1])} ${n1(c2[0])} ${n1(c2[1])} ${n1(p2[0])} ${n1(p2[1])}`;
  }
  return s + ' Z';
}

// ---------- primitivas ----------
const seg = (pts, w, col, extra = '') =>
  `<path d="${d(pts)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const tube = (pts, w = 14) => seg(pts, w, C.tube);
const lime = (pts, w = 14) => seg(pts, w, C.lime);
const pad = (a, b, th = 30) => seg([a, b], th, C.off) + seg([a, b], th - 7, C.pad);
const padPath = (pts, th = 30) => seg(pts, th, C.off) + seg(pts, th - 7, C.pad);
const padLime = (pts, th = 30) => seg(pts, th, C.lime) + seg(pts, th - 8, C.pad);
const cable = (pts) => seg(pts, 3, C.gray, 'opacity="0.9"');
const circ = (c, r, fill, stroke, sw) => `<circle cx="${n1(c[0])}" cy="${n1(c[1])}" r="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}/>`;
const pulley = (c, r = 15) => circ(c, r, C.dark, C.tube, 5) + circ(c, 4, C.tube);
const pivot = (c, r = 11, col = C.lime) => circ(c, r, C.dark, col, 5);
const roller = (c, r = 19) => circ(c, r, C.lime, C.dark, 3) + circ(c, 5, C.dark);
const disc = (c, r = 46) => circ(c, r, C.plate, C.gray, 4) + circ(c, r - 13, 'none', C.gray, 2).replace('/>', ' opacity="0.55"/>') + circ(c, 8, C.dark, C.lime, 4);
const rect = (x, y, w, h, r, fill, stroke, sw) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" rx="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}/>`;
function stack(x, top, w = 70) {
  let s = tube([[x, top], [x, G]], 12) + tube([[x + w, top], [x + w, G]], 12) + tube([[x - 10, top], [x + w + 10, top]], 14);
  const st = G - 118;
  s += rect(x + 10, st, w - 20, G - st - 6, 6, C.plate, C.gray, 3);
  for (let y = st + 13; y < G - 8; y += 13) s += seg([[x + 12, y], [x + w - 12, y]], 2, C.gray, 'opacity="0.55"');
  s += seg([[x + w / 2, top + 20], [x + w / 2, st]], 4, C.gray);
  return s;
}
const floor = (x1, x2) => tube([[x1, G], [x2, G]], 16);
const glowPath = (path) =>
  `<path d="${path}" fill="none" stroke="${C.lime}" stroke-width="20" stroke-linecap="round" opacity="0.16"/>` +
  `<path d="${path}" fill="none" stroke="${C.lime}" stroke-width="7" stroke-linecap="round" marker-end="url(#ah)"/>`;
function arrow(pts) {
  if (pts.length === 3) return glowPath(`M${n1(pts[0][0])} ${n1(pts[0][1])} Q${n1(pts[1][0])} ${n1(pts[1][1])} ${n1(pts[2][0])} ${n1(pts[2][1])}`);
  return glowPath(d(pts));
}
function arcArrow(c, r, a0, a1, ry) {
  const ry2 = ry || r;
  const p0 = [c[0] + r * Math.cos(rad(a0)), c[1] + ry2 * Math.sin(rad(a0))];
  const p1 = [c[0] + r * Math.cos(rad(a1)), c[1] + ry2 * Math.sin(rad(a1))];
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0, sweep = a1 > a0 ? 1 : 0;
  return glowPath(`M${n1(p0[0])} ${n1(p0[1])} A${r} ${ry2} 0 ${large} ${sweep} ${n1(p1[0])} ${n1(p1[1])}`);
}
function marker(num, pt, at) {
  return seg([pt, at], 3, C.lime) + circ(pt, 6, C.lime, C.dark, 2) + circ(at, 25, C.lime, C.dark, 4) +
    `<text x="${n1(at[0])}" y="${n1(at[1] + 9)}" text-anchor="middle" font-family="'Archivo Black', Inter, sans-serif" font-size="26" fill="${C.dark}">${num}</text>`;
}
const console_ = (c, w = 90, h = 52, a = 0) =>
  `<g transform="rotate(${a} ${c[0]} ${c[1]})">${rect(c[0] - w / 2, c[1] - h / 2, w, h, 10, C.pad, C.off, 4)}${rect(c[0] - w / 2 + 12, c[1] - 8, w - 24, 14, 4, C.lime)}</g>`;

// ---------- figura humana de perfil (olhando para a direita, salvo indicação) ----------
// torsoAng: ângulo quadril -> ombro. front: 1 = peito do lado "ângulo+90", -1 = lado oposto (ex.: de bruços).
function person(o) {
  const L = Object.assign({ torso: 150, ua: 85, fa: 80, th: 120, sh: 115, foot: 32 }, o.len || {});
  const H = o.hip, ta = o.torsoAng, fr = o.front || 1;
  const S = P(H, L.torso, ta);
  const fo = o.farOff || [-9, -7];
  const arm = (sh, hand, hint) => ik(sh, hand, L.ua, L.fa, hint);
  const leg = (hip, foot, hint) => ik(hip, foot, L.th, L.sh, hint);
  const aN = arm(S, o.hand, o.elbow), aF = arm(add(S, fo), o.handF || add(o.hand, fo), o.elbowF || o.elbow);
  const lN = leg(H, o.ankle, o.knee), lF = leg(add(H, fo), o.ankleF || add(o.ankle, fo), o.kneeF || o.knee);
  const limb = (pts, w1, w2, col) => seg([pts[0], pts[1]], w1, col) + seg([pts[1], pts[2]], w2, col);
  const hand = (p, col) => circ(p, 11, col);
  const footS = (a, col, fa) => seg([a, P(a, L.foot, fa)], 15, col);
  // tronco com contorno: glúteo, lombar, peito e ombro
  const u = [Math.cos(rad(ta)), Math.sin(rad(ta))];
  const v = [Math.cos(rad(ta + 90)) * fr, Math.sin(rad(ta + 90)) * fr];
  const T = (a, b) => [H[0] + u[0] * a * L.torso + v[0] * b, H[1] + u[1] * a * L.torso + v[1] * b];
  const shape = [[0.02, 22], [0.33, 20], [0.66, 28], [0.9, 23], [1.04, 7], [1.03, -14], [0.86, -24], [0.48, -18], [0.15, -26], [-0.08, -16], [-0.08, 10]].map(([a, b]) => T(a, b));
  const torso = `<path d="${smooth(shape)}" fill="${C.body}"/>`;
  const tilt = o.headTilt || 0;
  const neckEnd = P(S, 22, ta + tilt * fr);
  const head = P(neckEnd, 26, ta + tilt * fr);
  const headS = seg([S, neckEnd], 20, C.body) + circ(head, 26, C.body);
  const delt = circ(P(S, 4, ta + 180), 17, C.near);
  return {
    far: limb(lF, 36, 27, C.far) + footS(lF[2], C.far, o.footAngF ?? o.footAng ?? 0) + limb(aF, 25, 21, C.far) + hand(aF[2], C.far),
    body: torso + headS,
    legN: limb(lN, 38, 28, C.near) + footS(lN[2], C.near, o.footAng ?? 0),
    armN: delt + limb(aN, 26, 22, C.near) + hand(aN[2], C.near),
    S, H, knee: lN[1], elbow: aN[1], hand: aN[2], head, ankle: lN[2],
  };
}
const all = (p) => p.far + p.body + p.legN + p.armN;

// ---------- figura humana de frente ----------
function fperson(o) {
  const cx = o.cx, sh = o.shY, hp = o.hipY;
  const col = C.near;
  const limb = (pts, w1, w2) => seg([pts[0], pts[1]], w1, col) + seg([pts[1], pts[2]], w2, col);
  const shape = [[-18, sh - 8], [-50, sh + 6], [-44, sh + 52], [-31, hp - 38], [-38, hp + 6], [0, hp + 18], [38, hp + 6], [31, hp - 38], [44, sh + 52], [50, sh + 6], [18, sh - 8]].map(([x, y]) => [cx + x, y]);
  const torso = `<path d="${smooth(shape)}" fill="${C.body}"/>`;
  const head = seg([[cx, sh], [cx, sh - 24]], 22, C.body) + circ([cx, sh - 52], 27, C.body);
  const sL = [cx - 42, sh + 10], sR = [cx + 42, sh + 10];
  const aL = ik(sL, o.hands[0], o.ua || 80, o.fa || 78, o.elbows[0]);
  const aR = ik(sR, o.hands[1], o.ua || 80, o.fa || 78, o.elbows[1]);
  const hL = [cx - 20, hp], hR = [cx + 20, hp];
  let legs;
  if (o.knees) {
    legs = limb([hL, o.knees[0], o.ankles[0]], 38, 28) + limb([hR, o.knees[1], o.ankles[1]], 38, 28);
  } else {
    legs = limb(ik(hL, o.ankles[0], o.th || 112, o.sh || 106, [-1, 0]), 38, 28) + limb(ik(hR, o.ankles[1], o.th || 112, o.sh || 106, [1, 0]), 38, 28);
  }
  legs += seg([o.ankles[0], add(o.ankles[0], [-24, 4])], 15, col) + seg([o.ankles[1], add(o.ankles[1], [24, 4])], 15, col);
  const arms = circ(sL, 18, col) + circ(sR, 18, col) + limb(aL, 26, 22) + limb(aR, 26, 22) + circ(aL[2], 11, col) + circ(aR[2], 11, col);
  return { legs, body: torso + head, arms, sL, sR, aL, aR };
}

// ============================================================
// Aparelhos
// ============================================================
const M = [];
const add_ = (m) => M.push(m);

// ---------------- PERNAS ----------------
add_({ code: 'leg-press-45', group: 'pernas', name: 'Leg press 45°', mus: 'quadríceps e glúteos; posteriores da coxa ajudam',
  reg: ['Encosto: inclinação que deixa a lombar apoiada o tempo todo.', 'Trava de segurança: solte só com as pernas firmes na plataforma.', 'Pés na plataforma: na largura do quadril, no meio da placa.'],
  alt: 'pessoa reclinada com os pés na plataforma, seta para cima ao longo do trilho', draw() {
    const H = [258, 432];
    const F = [408, 346];
    const pr = person({ hip: H, torsoAng: 213, headTilt: 28, hand: [272, 418], elbow: [0, 1], ankle: F, knee: [-0.4, -1], footAng: -135, farOff: [-8, -8] });
    const PC = P(F, 20, -45);
    const pA = P(PC, 92, -135), pB = P(PC, 40, 45);
    const R0 = P(PC, 74, 45);
    const r1 = P(R0, -190, -45), r2 = P(R0, 250, -45);
    const cb = P(R0, 14, -135);
    const car1 = P(cb, -30, -45), car2 = P(cb, 120, -45);
    const horn = P(cb, 70, -45);
    const backA = P(P(H, 36, 123), -20, 213), backB = P(P(H, 36, 123), 165, 213);
    const seatA = P(H, 36, 123), seatB = P(seatA, 92, -32);
    let s = floor(78, 730);
    s += tube([r1, r2], 18);
    s += tube([r2, [r2[0], G]], 16) + tube([P(R0, 70, -45), [P(R0, 70, -45)[0], G]], 14) + tube([r1, [r1[0], G]], 14);
    s += tube([P(backA, 10, 123), [backA[0] + 30, G]], 16) + tube([P(backB, 20, 123), [P(backB, 20, 123)[0] + 10, G]], 14);
    s += tube([[seatB[0] + 6, seatB[1] + 20], [seatB[0] + 20, G]], 14);
    // carrinho (verde) sobre o trilho, com rodas, e pino de anilhas acima dele
    s += disc(horn, 44);
    s += lime([car1, car2], 20);
    for (const t of [0, 90]) s += circ(P(P(cb, t, -45), 13, 45), 9, C.dark, C.lime, 4);
    s += lime([pB, car1], 14);
    const lockA = P(cb, 0, -45), lockB = P(lockA, 42, 45);
    s += lime([lockA, lockB], 9);
    s += pr.far;
    s += padPath([backA, backB], 34) + padPath([seatA, seatB], 32);
    s += tube([[H[0] + 10, H[1] + 6], [H[0] + 30, H[1] - 14]], 10);
    s += pr.body + pr.legN;
    s += seg([pA, pB], 24, C.lime) + seg([P(pA, 8, 45), P(pB, 8, -135)], 6, C.limeD);
    s += pr.armN;
    { const a0 = P(pA, 34, -135); s += arrow([a0, P(a0, 160, -45)]); }
    s += marker(1, P(backA, 18, 123), [70, 470]);
    s += marker(2, lockB, [430, 505]);
    s += marker(3, pA, [300, 210]);
    return s;
  } });

add_({ code: 'leg-press-horizontal', group: 'pernas', name: 'Leg press horizontal', mus: 'quadríceps e glúteos',
  reg: ['Distância do banco: joelhos perto de 90° no início.', 'Encosto: costas e quadril apoiados.'],
  alt: 'pessoa sentada reclinada com os pés na plataforma vertical, seta para a frente', draw() {
    const H = [300, 404];
    const pr = person({ hip: H, torsoAng: -118, headTilt: -14, hand: [326, 420], elbow: [0, 1], ankle: [452, 352], knee: [0.3, -1], footAng: -90 });
    let s = floor(150, 660) + stack(560, 150, 76);
    s += tube([[180, 470], [440, 470]], 14) + tube([[200, 470], [200, G]], 14) + tube([[430, 470], [430, G]], 14);
    s += tube([[270, 440], [270, 470]], 14) + tube([[220, 440], [206, 230]], 12);
    s += tube([[486, 360], [560, 360]], 14) + tube([[486, 300], [560, 300]], 12);
    s += pr.far;
    s += pad([250, 432], [360, 432], 32) + pad(P(P(H, 34, 152), -10, -118), P(P(H, 34, 152), 160, -118), 34);
    s += pr.body + pr.legN;
    s += padLime([[474, 300], [474, 430]], 26);
    s += tube([[330, 428], [346, 440]], 10);
    s += pr.armN;
    s += arrow([[500, 250], [600, 250]]);
    s += marker(1, [380, 470], [360, 515]);
    s += marker(2, P(P(H, 34, 152), 150, -118), [160, 230]);
    return s;
  } });

add_({ code: 'smith-agachamento', group: 'pernas', name: 'Agachamento no Smith', mus: 'quadríceps, glúteos e posteriores da coxa',
  reg: ['Ganchos: barra na altura dos ombros para tirar e devolver.', 'Batentes de segurança: um pouco abaixo do ponto mais baixo.'],
  alt: 'pessoa em pé com a barra guiada nas costas, seta para baixo', draw() {
    const H = [380, 290];
    const pr = person({ hip: H, torsoAng: -86, headTilt: -6, hand: [352, 170], elbow: [-1, 1], ankle: [392, 518], knee: [1, 0], footAng: 0 });
    const bar = add(pr.S, [-24, 12]);
    let s = floor(200, 600);
    s += tube([[230, 30], [230, G]], 14) + tube([[540, 30], [540, G]], 14) + tube([[220, 30], [550, 30]], 16);
    s += tube([[bar[0], 30], [bar[0], G]], 10);
    s += lime([[bar[0] - 44, 240], [bar[0], 240]], 10);
    s += lime([[bar[0] - 44, 330], [bar[0], 330]], 12);
    s += pr.far + pr.body + pr.legN;
    s += disc(bar, 34);
    s += pr.armN;
    s += arrow([[480, 170], [480, 310]]);
    s += marker(1, [bar[0] - 44, 240], [170, 220]);
    s += marker(2, [bar[0] - 44, 330], [170, 340]);
    return s;
  } });

add_({ code: 'hack-agachamento', group: 'pernas', name: 'Hack (agachamento guiado)', mus: 'quadríceps e glúteos',
  reg: ['Trava de segurança: solte com os ombros firmes nos apoios.', 'Apoio dos ombros: encaixado sem apertar o pescoço.', 'Pés na plataforma: largura do quadril.'],
  alt: 'pessoa em pé encostada no carrinho inclinado, ombros sob os apoios, seta para baixo ao longo do trilho', draw() {
    const H = [380, 318];
    const ta = -110;
    const pr = person({ hip: H, torsoAng: ta, headTilt: -10, hand: [330, 175], elbow: [1, 1], ankle: [448, 498], knee: [1, 0], footAng: -15 });
    const back = (t, o) => P(P(H, 36, ta - 90), t, ta);
    const rb = P(P(H, 62, ta - 90), -170, ta), rt = P(P(H, 62, ta - 90), 230, ta);
    let s = floor(170, 620);
    s += tube([rb, rt], 18) + tube([rt, [rt[0], G]], 14) + tube([rb, [rb[0] + 0, G]], 14);
    s += tube([[400, 516], [520, 490]], 14) + tube([[520, 490], [540, G]], 12);
    s += pr.far;
    s += padLime([back(-20), back(150)], 34);
    s += lime([P(back(150), 10, ta + 90), P(pr.S, 20, ta + 90)], 12);
    s += pr.body + pr.legN;
    s += padLime([P(pr.S, 4, ta - 90), P(pr.S, 30, ta + 90)], 26);
    s += lime([back(-10), P(back(-10), 40, ta + 160)], 9);
    s += pr.armN;
    s += arrow([P(pr.S, 90, ta + 90), P(P(pr.S, 90, ta + 90), 140, ta + 180)]);
    s += marker(1, P(back(-10), 40, ta + 160), [250, 470]);
    s += marker(2, P(pr.S, 4, ta - 90), [200, 120]);
    s += marker(3, [480, 505], [580, 440]);
    return s;
  } });

add_({ code: 'cadeira-extensora', group: 'pernas', name: 'Cadeira extensora', mus: 'quadríceps',
  reg: ['Encosto: joelho alinhado com o eixo verde do aparelho.', 'Rolo da canela: logo acima do tornozelo.', 'Início da amplitude: ângulo confortável do joelho.'],
  alt: 'pessoa sentada com o rolo à frente das canelas, seta em arco para cima', draw() {
    const H = [340, 372];
    const pr = person({ hip: H, torsoAng: -100, headTilt: -6, hand: [378, 398], elbow: [-0.3, 1], ankle: [474, 494], knee: [1, -1], footAng: 20 });
    const piv = [470, 376], rol = [500, 478];
    let s = floor(180, 540) + stack(90, 120);
    s += pulley([125, 110]) + pulley([140, 500], 12) + cable([[152, 500], [440, 500], [470, 400]]);
    s += tube([[350, 420], [350, G]], 18) + tube([[300, 420], [470, 420]], 14) + tube([[470, 420], [470, piv[1] + 12]], 14);
    s += tube([[270, 420], [262, 170]], 14);
    s += pr.far;
    s += pad([300, 400], [450, 400], 32) + pad([302, 380], P([302, 380], 190, -100), 34);
    s += pr.body + pr.legN;
    s += lime([piv, rol], 16) + pivot(piv, 13) + roller(rol, 21);
    s += lime([P(piv, 26, 200), P(piv, 46, 200)], 8);
    s += tube([[390, 398], [400, 420]], 10);
    s += pr.armN;
    s += arcArrow(piv, 150, 62, 8);
    s += marker(1, [288, 260], [215, 230]);
    s += marker(2, rol, [420, 566]);
    s += marker(3, P(piv, 46, 200), [430, 300]);
    return s;
  } });

add_({ code: 'mesa-flexora', group: 'pernas', name: 'Mesa flexora', mus: 'posteriores da coxa; panturrilha ajuda',
  reg: ['Rolo do tornozelo: acima do calcanhar, abaixo da panturrilha.', 'Início da amplitude: joelho logo depois da borda do banco, alinhado ao eixo.'],
  alt: 'pessoa deitada de bruços com o rolo atrás dos tornozelos, seta em arco em direção ao glúteo', draw() {
    const H = [430, 330];
    const pr = person({ hip: H, torsoAng: 182, front: -1, headTilt: 12, hand: [222, 392], elbow: [1, 0], ankle: [662, 350], knee: [0, 1], footAng: 85, farOff: [-6, -8] });
    const piv = [552, 352], rol = [650, 318];
    let s = floor(140, 600) + stack(40, 170, 64);
    s += pulley([72, 160]) + pulley([88, 440], 11) + cable([[99, 440], [520, 440], piv]);
    s += tube([[200, 380], [200, G]], 16) + tube([[500, 380], [500, G]], 16) + tube([[200, 380], [535, 380]], 14) + tube([[535, 380], piv], 14);
    s += tube([[220, 365], [210, 420], [235, 420]], 10);
    s += pr.far;
    s += padPath([[180, 362], [420, 362], [535, 372]], 32);
    s += pr.body + pr.legN;
    s += lime([piv, rol], 16) + pivot(piv, 13) + roller(rol, 21);
    s += lime([P(piv, 26, 160), P(piv, 46, 160)], 8);
    s += pr.armN;
    s += arcArrow(piv, 165, -30, -105);
    s += marker(1, rol, [720, 250]);
    s += marker(2, P(piv, 46, 160), [560, 470]);
    return s;
  } });

add_({ code: 'cadeira-flexora', group: 'pernas', name: 'Cadeira flexora', mus: 'posteriores da coxa',
  reg: ['Encosto: joelho alinhado com o eixo.', 'Apoio das coxas: firme logo acima dos joelhos.', 'Rolo do tornozelo: atrás, logo acima do calcanhar.'],
  alt: 'pessoa sentada com as pernas estendidas sobre o rolo, apoio em cima das coxas, seta em arco para baixo', draw() {
    const H = [330, 384];
    const pr = person({ hip: H, torsoAng: -100, headTilt: -6, hand: [368, 408], elbow: [-0.3, 1], ankle: [560, 384], knee: [0, -1], footAng: -70 });
    const piv = [452, 398], rol = [548, 414];
    let s = floor(170, 600) + stack(80, 130);
    s += pulley([150, 505], 12) + cable([[162, 505], [440, 505], [452, 410]]);
    s += tube([[340, 430], [340, G]], 18) + tube([[290, 430], [460, 430]], 14) + tube([[460, 430], piv], 14);
    s += tube([[260, 430], [252, 180]], 14) + tube([[470, 300], [430, 330]], 12) + tube([[470, 300], [470, 430]], 12);
    s += pr.far;
    s += pad([290, 410], [440, 410], 32) + pad([292, 392], P([292, 392], 190, -100), 34);
    s += pr.body + pr.legN;
    s += pad([400, 350], [460, 350], 30);
    s += lime([piv, rol], 16) + pivot(piv, 13) + roller(rol, 21);
    s += tube([[380, 408], [390, 430]], 10);
    s += pr.armN;
    s += arcArrow(piv, 150, 18, 90);
    s += marker(1, [278, 270], [205, 240]);
    s += marker(2, [460, 350], [520, 290]);
    s += marker(3, rol, [640, 420]);
    return s;
  } });

function aduAbdu(adutora) {
  return function () {
    const cx = 400, sh = 262, hp = 410;
    const kx = adutora ? 104 : 46;
    const knees = [[cx - kx, 422], [cx + kx, 422]];
    const ankles = [[cx - kx - 10, 500], [cx + kx + 10, 500]];
    const fp = fperson({ cx, shY: sh, hipY: hp, hands: [[cx - 60, 398], [cx + 60, 398]], elbows: [[-1, 0], [1, 0]], knees, ankles, ua: 74, fa: 70 });
    const padX = adutora ? 70 : 76; // distância do apoio ao centro
    let s = floor(230, 570);
    s += rect(cx - 62, 200, 124, 220, 16, C.pad, C.off, 4);
    s += tube([[cx, 470], [cx, G]], 18) + tube([[cx - 110, 470], [cx + 110, 470]], 14);
    s += tube([[cx - 110, 470], [cx - 120, 505]], 10) + tube([[cx + 110, 470], [cx + 120, 505]], 10);
    s += tube([[cx - 150, 505], [cx - 90, 505]], 10) + tube([[cx + 90, 505], [cx + 150, 505]], 10);
    s += rect(cx - 80, 418, 160, 36, 14, C.pad, C.off, 4);
    s += fp.body + fp.legs;
    for (const sg of [-1, 1]) {
      const kx2 = cx + sg * (adutora ? kx - 28 : kx + 28);
      s += lime([[kx2, 470], [kx2, 440]], 10);
      s += rect(kx2 - 11, 386, 22, 74, 10, C.pad, C.lime, 5);
    }
    s += fp.arms;
    s += lime([[cx + 150, 470], [cx + 176, 446]], 9) + tube([[cx + 110, 470], [cx + 150, 470]], 10);
    if (adutora) s += arrow([[cx - 190, 430], [cx - 140, 430]]) + arrow([[cx + 190, 430], [cx + 140, 430]]);
    else s += arrow([[cx - 100, 430], [cx - 150, 430]]) + arrow([[cx + 100, 430], [cx + 150, 430]]);
    s += marker(1, [cx + 176, 446], [cx + 210, 390]);
    s += marker(2, [cx - (adutora ? kx - 28 : kx + 28), 386], [cx - 190, 300]);
    return s;
  };
}
add_({ code: 'cadeira-adutora', group: 'pernas', name: 'Cadeira adutora', mus: 'adutores (parte interna da coxa)',
  reg: ['Abertura inicial: só até onde é confortável.', 'Apoios: na parte de dentro dos joelhos.'],
  alt: 'pessoa sentada de frente com as pernas abertas, setas fechando as pernas', draw: aduAbdu(true) });
add_({ code: 'cadeira-abdutora', group: 'pernas', name: 'Cadeira abdutora', mus: 'glúteo médio e mínimo',
  reg: ['Abertura inicial: pernas juntas e apoiadas.', 'Apoios: na parte de fora dos joelhos.'],
  alt: 'pessoa sentada de frente com as pernas juntas, setas abrindo as pernas', draw: aduAbdu(false) });

add_({ code: 'panturrilha-em-pe', group: 'pernas', name: 'Panturrilha em pé', mus: 'panturrilha (gastrocnêmio)',
  reg: ['Altura dos apoios: encaixados nos ombros com os joelhos quase estendidos.', 'Degrau: só a ponta dos pés apoiada.'],
  alt: 'pessoa em pé com os ombros sob os apoios e a ponta dos pés no degrau, seta para cima', draw() {
    const H = [392, 272];
    const pr = person({ hip: H, torsoAng: -90, headTilt: -6, hand: [370, 128], elbow: [-1, 1], ankle: [384, 486], knee: [1, 0], footAng: 20 });
    let s = floor(170, 600) + stack(190, 60, 74);
    s += tube([[264, 120], [300, 120]], 12);
    s += rect(372, 496, 110, 30, 8, C.pad, C.off, 4);
    s += pr.far + pr.body + pr.legN;
    s += lime([[264, 120], [370, 120]], 14) + seg([[350, 120], [400, 120]], 24, C.lime) + seg([[352, 120], [398, 120]], 14, C.pad);
    s += pr.armN;
    s += arrow([[480, 470], [480, 370]]);
    s += marker(1, [264, 120], [280, 60]);
    s += marker(2, [470, 496], [560, 470]);
    return s;
  } });

add_({ code: 'panturrilha-sentado', group: 'pernas', name: 'Panturrilha sentado', mus: 'panturrilha (sóleo)',
  reg: ['Apoio das coxas: firme logo acima dos joelhos.', 'Trava: solte só com a ponta dos pés firme no degrau.'],
  alt: 'pessoa sentada com o apoio sobre os joelhos e a ponta dos pés no degrau, seta para cima', draw() {
    const H = [318, 404];
    const pr = person({ hip: H, torsoAng: -88, headTilt: -6, hand: [432, 360], elbow: [0, 1], ankle: [452, 484], knee: [1, -1], footAng: 15 });
    let s = floor(200, 600);
    s += tube([[318, 440], [318, G]], 18) + tube([[260, 440], [520, 440]], 14) + tube([[520, 440], [520, G]], 14);
    s += rect(440, 496, 90, 30, 8, C.pad, C.off, 4);
    s += pr.far;
    s += pad([260, 430], [400, 430], 30);
    s += pr.body + pr.legN;
    s += padLime([[410, 378], [480, 378]], 26) + lime([[480, 378], [560, 378]], 12) + lime([[560, 378], [560, 320]], 10) + disc([560, 330], 40);
    s += lime([[520, 400], [545, 420]], 9);
    s += pr.armN;
    s += arrow([[620, 420], [620, 320]]);
    s += marker(1, [420, 378], [400, 300]);
    s += marker(2, [545, 420], [600, 490]);
    return s;
  } });

add_({ code: 'gluteo-maquina', group: 'pernas', name: 'Glúteo na máquina (coice)', mus: 'glúteo máximo; posteriores da coxa',
  reg: ['Apoio dos antebraços/peito: tronco firme e reto.', 'Plataforma do pé: pé inteiro apoiado.'],
  alt: 'pessoa inclinada com antebraços no apoio, um pé na plataforma atrás, seta empurrando para trás e para cima', draw() {
    const H = [380, 330];
    const pr = person({ hip: H, torsoAng: -18, headTilt: -14, hand: [574, 300], elbow: [0, 1], ankle: [262, 372], knee: [-0.2, 1], ankleF: [392, 516], kneeF: [1, 0], footAng: -90, footAngF: 0, farOff: [-4, -6] });
    let s = floor(200, 640);
    s += tube([[560, 330], [560, G]], 16) + tube([[500, 330], [640, 330]], 12);
    s += tube([[330, 470], [330, G]], 14) + tube([[300, 470], [360, 470]], 12);
    s += pr.far;
    s += pad([500, 318], [620, 318], 28);
    s += pr.body;
    s += lime([[330, 470], [244, 400]], 12) + pivot([330, 470], 12);
    s += pr.legN;
    s += padLime([[238, 340], [238, 410]], 24);
    s += pr.armN;
    s += arrow([[220, 320], [190, 270], [200, 210]]);
    s += marker(1, [600, 318], [650, 260]);
    s += marker(2, [238, 410], [180, 470]);
    return s;
  } });

add_({ code: 'elevacao-pelvica', group: 'pernas', name: 'Elevação pélvica', mus: 'glúteo máximo',
  reg: ['Altura do banco: borda logo abaixo das escápulas.', 'Almofada da carga: sobre o quadril, não na barriga.'],
  alt: 'pessoa com as costas apoiadas no banco, quadril baixo e carga sobre ele, seta para cima', draw() {
    const H = [392, 452];
    const S0 = [292, 384];
    const pr = person({ hip: H, torsoAng: ang(H, S0), len: { torso: dist(H, S0) }, headTilt: 50, hand: [400, 410], elbow: [0, -1], ankle: [508, 512], knee: [0.3, -1], footAng: 0 });
    let s = floor(150, 600);
    s += tube([[190, 420], [190, G]], 14) + tube([[280, 420], [280, G]], 14);
    s += pr.far;
    s += pad([170, 404], [300, 404], 34);
    s += pr.body + pr.legN;
    s += tube([[300, 410], [500, 410]], 8);
    s += disc([396, 410], 42);
    s += pr.armN;
    s += arrow([[470, 450], [470, 330]]);
    s += marker(1, [190, 470], [120, 470]);
    s += marker(2, [396, 410], [400, 290]);
    return s;
  } });

// ---------------- COSTAS ----------------
add_({ code: 'puxada-frontal', group: 'costas', name: 'Puxada frontal', mus: 'dorsais; bíceps e meio das costas ajudam',
  reg: ['Apoio das coxas: encostado, sem apertar.', 'Altura do banco: pés inteiros no chão.', 'Pegada: um pouco mais larga que os ombros.'],
  alt: 'pessoa sentada segurando a barra acima da cabeça, seta para baixo', draw() {
    const H = [360, 410];
    const pr = person({ hip: H, torsoAng: -100, headTilt: -14, hand: [388, 104], handF: [352, 100], elbow: [1, 0], ankle: [500, 516], knee: [1, -1], footAng: 0 });
    let s = floor(240, 650) + stack(560, 60, 80);
    s += tube([[320, 52], [650, 52]], 16) + tube([[330, 52], [330, 80]], 12);
    s += pulley([372, 66]) + pulley([600, 66]);
    s += cable([[372, 80], [372, 112]]) + cable([[372, 52], [600, 52]]);
    s += tube([[360, 450], [360, G]], 18) + tube([[300, 450], [560, 450]], 14);
    s += tube([[480, 380], [530, 300], [560, 300]], 12);
    s += pr.far;
    s += pad([300, 430], [440, 430], 32);
    s += pr.body + pr.legN;
    s += circ([474, 362], 22, C.pad, C.off, 4);
    s += pr.armN;
    s += lime([[300, 128], [326, 108], [420, 108], [446, 128]], 13);
    s += arrow([[490, 130], [505, 200], [480, 268]]);
    s += marker(1, [474, 340], [445, 290]);
    s += marker(2, [330, 466], [250, 470]);
    s += marker(3, [446, 128], [500, 90]);
    return s;
  } });

add_({ code: 'puxada-articulada', group: 'costas', name: 'Puxada articulada', mus: 'dorsais e bíceps',
  reg: ['Altura do banco: pegadas ao alcance com os braços estendidos.', 'Apoio das coxas: encostado, sem apertar.', 'Pegada: neutra ou pronada.'],
  alt: 'pessoa sentada segurando as pegadas da alavanca acima da cabeça, seta para baixo', draw() {
    const H = [360, 410];
    const pr = person({ hip: H, torsoAng: -98, headTilt: -14, hand: [394, 110], elbow: [1, 0], ankle: [500, 516], knee: [1, -1], footAng: 0 });
    const piv = [310, 62];
    let s = floor(170, 600);
    s += tube([[230, 62], [230, G]], 16) + tube([[220, 62], [330, 62]], 14) + tube([[230, 450], [480, 450]], 14) + tube([[360, 450], [360, G]], 18);
    s += tube([[480, 380], [520, 330], [520, G]], 12);
    s += pr.far;
    s += pad([300, 430], [440, 430], 32);
    s += pr.body + pr.legN;
    s += circ([474, 362], 22, C.pad, C.off, 4);
    s += lime([[200, 110], piv, [380, 86], [398, 112]], 13) + disc([196, 118], 38) + pivot(piv, 12);
    s += pr.armN;
    s += lime([[398, 96], [398, 128]], 12);
    s += arrow([[480, 120], [500, 190], [478, 260]]);
    s += marker(1, [360, 470], [280, 490]);
    s += marker(2, [474, 340], [560, 280]);
    s += marker(3, [398, 96], [470, 50]);
    return s;
  } });

add_({ code: 'remada-sentada', group: 'costas', name: 'Remada sentada', mus: 'meio das costas e dorsais; bíceps ajuda',
  reg: ['Apoio dos pés: joelhos levemente dobrados.', 'Pegada: triângulo (neutra) ou barra.'],
  alt: 'pessoa sentada com braços estendidos segurando o triângulo, seta em direção ao abdômen', draw() {
    const H = [250, 420];
    const handT = [410, 324];
    const pr = person({ hip: H, torsoAng: -88, headTilt: -10, hand: handT, elbow: [0, 1], ankle: [462, 446], knee: [0.3, -1], footAng: -72 });
    let s = floor(120, 690) + stack(590, 110, 80);
    s += tube([[170, 460], [170, G]], 16) + tube([[380, 460], [380, G]], 16);
    s += tube([[500, 505], [500, G]], 14) + tube([[500, 505], [590, 505]], 12);
    s += cable([handT, [526, 462]]) + cable([[540, 476], [590, 476]]);
    s += pulley([528, 476], 13);
    s += lime([[462, 506], [498, 408]], 18);
    s += pr.far;
    s += pad([140, 444], [420, 444], 32);
    s += pr.body + pr.legN + pr.armN;
    s += lime([[402, 306], [430, 324], [402, 342]], 10);
    s += arrow([[470, 262], [400, 246], [330, 258]]);
    s += marker(1, [496, 414], [560, 370]);
    s += marker(2, [430, 324], [500, 300]);
    return s;
  } });

add_({ code: 'remada-articulada', group: 'costas', name: 'Remada articulada', mus: 'meio das costas, dorsais e bíceps',
  reg: ['Altura do banco: pegadas na linha do peito.', 'Apoio do peito: braços estendidos sem perder o apoio.'],
  alt: 'pessoa sentada com o peito no apoio e os braços estendidos nas pegadas, seta para trás', draw() {
    const H = [300, 404];
    const pr = person({ hip: H, torsoAng: -86, headTilt: -8, hand: [470, 290], elbow: [0, 1], ankle: [430, 516], knee: [1, -1], footAng: 0 });
    let s = floor(170, 640);
    s += tube([[300, 440], [300, G]], 18) + tube([[240, 440], [560, 440]], 14) + tube([[400, 440], [410, 330]], 14);
    s += pr.far;
    s += pad([250, 428], [380, 428], 30);
    s += pr.body + pr.legN;
    s += pad([366, 232], [366, 330], 30);
    s += lime([[560, 440], [520, 360], [476, 300]], 13) + pivot([560, 440], 12) + disc([590, 380], 40) + lime([[560, 440], [590, 380]], 10);
    s += pr.armN;
    s += lime([[474, 272], [474, 308]], 12);
    s += arrow([[480, 230], [440, 222], [400, 230]].map((p) => add(p, [40, -10])));
    s += marker(1, [300, 470], [220, 480]);
    s += marker(2, [366, 240], [300, 150]);
    return s;
  } });

add_({ code: 'remada-cavalinho', group: 'costas', name: 'Remada cavalinho (barra T)', mus: 'meio das costas e dorsais; lombar estabiliza',
  reg: ['Pegada: triângulo ou pegador próprio, perto das anilhas.', 'Pivô no chão: barra presa e firme.'],
  alt: 'pessoa inclinada à frente, costas retas, segurando a barra T com braços estendidos, seta para cima', draw() {
    const H = [330, 300];
    const pr = person({ hip: H, torsoAng: -35, headTilt: -20, hand: [462, 376], elbow: [1, 0], ankle: [352, 516], knee: [1, 0], footAng: 0 });
    let s = floor(100, 640);
    s += tube([[110, 520], [170, 520]], 14) + pivot([140, 516], 10, C.tube);
    s += pr.far + pr.body + pr.legN;
    s += lime([[140, 516], [540, 380]], 13) + disc([520, 386], 44) + lime([[452, 392], [470, 368], [482, 392]], 10);
    s += pr.armN;
    s += arrow([[580, 390], [590, 330], [560, 290]]);
    s += marker(1, [470, 368], [430, 470]);
    s += marker(2, [140, 516], [100, 450]);
    return s;
  } });

add_({ code: 'pulldown-bracos-estendidos', group: 'costas', name: 'Pulldown com braços estendidos', mus: 'dorsais',
  reg: ['Altura da polia: no alto.', 'Pegada: barra reta ou corda.'],
  alt: 'pessoa em pé, levemente inclinada, braços quase estendidos segurando a barra à frente, seta em arco até as coxas', draw() {
    const H = [300, 290];
    const pr = person({ hip: H, torsoAng: -80, headTilt: -10, hand: [480, 170], elbow: [0, 1], ankle: [312, 518], knee: [1, 0], footAng: 0 });
    let s = floor(200, 680) + stack(580, 50, 76);
    s += pulley([566, 82]) + cable([[566, 96], [486, 172]]);
    s += lime([[580, 82], [596, 82]], 18);
    s += pr.far + pr.body + pr.legN + pr.armN;
    s += lime([[476, 160], [484, 192]], 12);
    s += arcArrow(pr.S, 175, -6, 70);
    s += marker(1, [596, 82], [660, 30]);
    s += marker(2, [484, 192], [540, 260]);
    return s;
  } });

add_({ code: 'barra-assistida', group: 'costas', name: 'Barra fixa assistida', mus: 'dorsais e bíceps',
  reg: ['Carga de assistência: mais carga = mais ajuda.', 'Apoio dos joelhos: só suba nele com as mãos firmes.'],
  alt: 'pessoa ajoelhada no apoio, braços estendidos segurando a barra no alto, seta para cima', draw() {
    const H = [398, 330];
    const pr = person({ hip: H, torsoAng: -90, headTilt: -10, hand: [412, 26], elbow: [1, 0], ankle: [292, 450], knee: [1, 0.2], footAng: 180 });
    let s = floor(240, 700) + stack(590, 20, 74);
    s += tube([[520, 20], [520, G]], 16) + tube([[380, 20], [590, 20]], 14);
    s += tube([[520, 480], [590, 480]], 12);
    s += pr.far + pr.body + pr.legN;
    s += padLime([[330, 474], [470, 474]], 24) + lime([[470, 474], [520, 474]], 12);
    s += lime([[388, 26], [440, 26]], 12);
    s += pr.armN;
    s += arrow([[470, 270], [470, 140]]);
    s += marker(1, [626, 460], [680, 400]);
    s += marker(2, [340, 474], [250, 410]);
    return s;
  } });

add_({ code: 'banco-lombar', group: 'costas', name: 'Banco de lombar (45°)', mus: 'eretores da espinha, glúteos e posteriores da coxa',
  reg: ['Altura do apoio do quadril: borda logo abaixo do osso do quadril.', 'Apoio dos pés: calcanhares encaixados.'],
  alt: 'pessoa no banco inclinado com o tronco para baixo, seta em arco subindo até alinhar com as pernas', draw() {
    const A = [190, 424];
    const H = P(A, 228, -45);
    const ta = 78;
    const pr = person({ hip: H, torsoAng: ta, front: -1, headTilt: 8, hand: P(P(H, 100, ta), 24, ta - 90), elbow: [1, -0.2], ankle: A, knee: [1, 1], footAng: 40, len: { th: 118, sh: 114, ua: 58, fa: 52 } });
    const padC = P(P(H, 30, 135), 34, 45);
    const padLow = P(padC, 30, 135);
    let s = floor(120, 600);
    s += tube([[A[0] + 4, A[1] + 16], [A[0] + 30, G]], 14) + tube([padLow, [padLow[0] + 10, G]], 16) + tube([[A[0] + 30, G - 30], [padLow[0] + 8, G - 30]], 10);
    s += lime([[A[0] - 22, A[1] - 4], [A[0] + 22, A[1] + 22]], 14);
    s += pr.far + pr.body + pr.legN;
    s += pad(P(padC, 34, 135), P(padC, 22, -45), 30);
    s += pr.armN;
    s += arcArrow(H, 190, 40, -38);
    s += marker(1, P(padC, 30, 135), [318, 462]);
    s += marker(2, [A[0] - 22, A[1] - 4], [120, 470]);
    return s;
  } });

// ---------------- PEITO ----------------
add_({ code: 'supino-maquina', group: 'peito', name: 'Supino máquina', mus: 'peitoral; tríceps e ombro da frente ajudam',
  reg: ['Altura do banco: pegadas na linha do meio do peito.', 'Posição inicial das pegadas: cotovelo pouco atrás da linha do corpo.', 'Encosto: costas apoiadas, sem arquear.'],
  alt: 'pessoa sentada com as pegadas na altura do peito, seta para a frente', draw() {
    const H = [330, 392];
    const pr = person({ hip: H, torsoAng: -96, headTilt: -8, hand: [408, 262], elbow: [0, 1], ankle: [448, 512], knee: [1, -1], footAng: 0, len: { ua: 82, fa: 74 } });
    const piv = [330, 96];
    let s = floor(80, 520) + stack(90, 80, 72);
    s += tube([[240, 90], [360, 90]], 16) + tube([[262, 90], [262, 440]], 16) + tube([[330, 440], [330, G]], 18) + tube([[262, 440], [420, 440]], 14);
    s += pr.far;
    s += pad([290, 420], [420, 420], 32) + pad([288, 400], [270, 210], 34);
    s += pr.body + pr.legN;
    s += lime([piv, [400, 200], [414, 248]], 14) + lime([[404, 238], [416, 288]], 14) + pivot(piv, 13);
    s += pr.armN;
    s += arrow([[450, 262], [570, 262]]);
    s += marker(1, [330, 470], [420, 490]);
    s += marker(2, piv, [420, 70]);
    s += marker(3, [276, 300], [200, 300]);
    return s;
  } });

add_({ code: 'supino-inclinado-maquina', group: 'peito', name: 'Supino inclinado máquina', mus: 'peitoral (parte de cima), ombro da frente e tríceps',
  reg: ['Altura do banco: pegadas na parte de cima do peito.', 'Posição das pegadas: cotovelo pouco atrás da linha do corpo.'],
  alt: 'pessoa sentada reclinada com as pegadas acima do peito, seta para cima e para a frente', draw() {
    const H = [320, 404];
    const ta = -122;
    const pr = person({ hip: H, torsoAng: ta, headTilt: -10, hand: [300, 208], elbow: [0.4, 1], ankle: [450, 516], knee: [1, -1], footAng: 0, len: { ua: 80, fa: 74 } });
    const piv = [176, 110];
    let s = floor(80, 560) + stack(80, 100, 64);
    s += tube([[320, 440], [320, G]], 18) + tube([[176, 440], [420, 440]], 14) + tube([[176, 100], [176, 440]], 16);
    s += pr.far;
    s += pad([280, 428], [400, 428], 30) + pad(P(P(H, 34, ta - 90), -10, ta), P(P(H, 34, ta - 90), 170, ta), 34);
    s += pr.body + pr.legN;
    s += lime([piv, [292, 186]], 13) + pivot(piv, 12) + lime([[290, 184], [306, 226]], 12);
    s += pr.armN;
    s += arrow([[340, 170], [400, 110]]);
    s += marker(1, [320, 470], [400, 490]);
    s += marker(2, piv, [250, 60]);
    return s;
  } });

add_({ code: 'voador', group: 'peito', name: 'Crucifixo máquina (voador)', mus: 'peitoral; ombro da frente ajuda',
  reg: ['Altura do banco: braços na altura do peito.', 'Abertura inicial: mãos pouco atrás da linha dos ombros.'],
  alt: 'pessoa sentada de frente com os braços abertos nos apoios, setas fechando à frente do peito', draw() {
    const cx = 400, sh = 262, hp = 410;
    const fp = fperson({ cx, shY: sh, hipY: hp, hands: [[cx - 160, 210], [cx + 160, 210]], elbows: [[0, 1], [0, 1]], knees: [[cx - 42, 424], [cx + 42, 424]], ankles: [[cx - 52, 512], [cx + 52, 512]], ua: 80, fa: 72 });
    let s = floor(200, 600);
    s += rect(cx - 62, 190, 124, 230, 16, C.pad, C.off, 4);
    s += tube([[cx, 60], [cx, 190]], 16) + tube([[cx - 150, 60], [cx + 150, 60]], 14);
    s += tube([[cx, 440], [cx, G]], 18);
    s += rect(cx - 80, 418, 160, 36, 14, C.pad, C.off, 4);
    s += fp.body + fp.legs;
    s += lime([[cx - 150, 60], [cx - 160, 190]], 12) + lime([[cx + 150, 60], [cx + 160, 190]], 12) + pivot([cx - 150, 60], 12) + pivot([cx + 150, 60], 12);
    s += fp.arms;
    s += lime([[cx - 160, 190], [cx - 160, 232]], 12) + lime([[cx + 160, 190], [cx + 160, 232]], 12);
    s += arrow([[cx - 180, 280], [cx - 130, 330], [cx - 60, 320]]) + arrow([[cx + 180, 280], [cx + 130, 330], [cx + 60, 320]]);
    s += marker(1, [cx + 70, 440], [cx + 160, 470]);
    s += marker(2, [cx - 150, 60], [cx - 230, 110]);
    return s;
  } });

add_({ code: 'crossover', group: 'peito', name: 'Crossover (polias altas)', mus: 'peitoral; ombro da frente ajuda',
  reg: ['Altura das polias: alta para o crucifixo de cima para baixo.', 'Pegador: alça simples, um em cada mão.'],
  alt: 'pessoa em pé de frente entre duas torres, braços abertos, setas fechando à frente do corpo', draw() {
    const cx = 400;
    const fp = fperson({ cx, shY: 168, hipY: 300, hands: [[212, 204], [588, 204]], elbows: [[0, 1], [0, 1]], ankles: [[364, 514], [436, 514]] });
    let s = floor(60, 200) + floor(600, 740);
    s += tube([[100, 40], [100, G]], 16) + tube([[160, 40], [160, G]], 16) + tube([[90, 40], [170, 40]], 16);
    s += tube([[640, 40], [640, G]], 16) + tube([[700, 40], [700, G]], 16) + tube([[630, 40], [710, 40]], 16);
    s += tube([[160, 40], [640, 40]], 10);
    s += rect(108, G - 110, 44, 104, 6, C.plate, C.gray, 3) + rect(648, G - 110, 44, 104, 6, C.plate, C.gray, 3);
    s += lime([[160, 84], [160, 120]], 22) + lime([[640, 84], [640, 120]], 22);
    s += pulley([176, 102], 13) + pulley([624, 102], 13);
    s += cable([[180, 112], [212, 204]]) + cable([[620, 112], [588, 204]]);
    s += fp.legs + fp.body + fp.arms;
    s += lime([[212, 188], [212, 220]], 10) + lime([[588, 188], [588, 220]], 10);
    s += arrow([[214, 240], [236, 346], [350, 340]]) + arrow([[586, 240], [564, 346], [450, 340]]);
    s += marker(1, [160, 100], [230, 70]);
    s += marker(2, [588, 220], [640, 280]);
    return s;
  } });

add_({ code: 'smith-supino', group: 'peito', name: 'Supino no Smith', mus: 'peitoral, tríceps e ombro da frente',
  reg: ['Posição do banco: barra descendo no meio do peito.', 'Batentes de segurança: um pouco acima do peito.'],
  alt: 'pessoa deitada no banco com a barra guiada acima do peito, seta para baixo', draw() {
    const H = [450, 398];
    const pr = person({ hip: H, torsoAng: 180, headTilt: 0, hand: [318, 246], elbow: [1, 0], ankle: [566, 516], knee: [0, -1], footAng: 0 });
    let s = floor(150, 650);
    s += tube([[180, 30], [180, G]], 14) + tube([[620, 30], [620, G]], 14) + tube([[170, 30], [630, 30]], 16);
    s += tube([[318, 30], [318, G]], 10);
    s += lime([[276, 336], [318, 336]], 12);
    s += tube([[240, 440], [240, G]], 14) + tube([[480, 440], [480, G]], 14);
    s += pr.far;
    s += pad([210, 424], [500, 424], 30);
    s += pr.body + pr.legN;
    s += disc([318, 246], 42);
    s += pr.armN;
    s += arrow([[400, 220], [400, 330]]);
    s += marker(1, [480, 470], [420, 500]);
    s += marker(2, [276, 336], [220, 290]);
    return s;
  } });

add_({ code: 'paralelas-assistidas', group: 'peito', name: 'Paralelas assistidas', mus: 'peitoral (parte de baixo) e tríceps',
  reg: ['Carga de assistência: mais carga = mais ajuda.', 'Apoio dos joelhos: só suba nele com as mãos firmes.'],
  alt: 'pessoa ajoelhada no apoio com os braços estendidos nas barras paralelas, seta para baixo', draw() {
    const H = [398, 330];
    const pr = person({ hip: H, torsoAng: -90, headTilt: -8, hand: [408, 340], elbow: [-1, 0], ankle: [292, 450], knee: [1, 0.2], footAng: 180, len: { ua: 85, fa: 80 } });
    let s = floor(240, 700) + stack(590, 60, 74);
    s += tube([[520, 60], [520, G]], 16) + tube([[500, 60], [590, 60]], 14) + tube([[520, 480], [590, 480]], 12);
    s += tube([[470, 350], [520, 350]], 12);
    s += pr.far + pr.body + pr.legN;
    s += padLime([[330, 474], [470, 474]], 24) + lime([[470, 474], [520, 474]], 12);
    s += pr.armN;
    s += lime([[380, 350], [476, 350]], 14);
    s += arrow([[470, 170], [470, 290]]);
    s += marker(1, [626, 460], [680, 400]);
    s += marker(2, [340, 474], [250, 410]);
    return s;
  } });

// ---------------- OMBROS ----------------
add_({ code: 'desenvolvimento-maquina', group: 'ombros', name: 'Desenvolvimento máquina', mus: 'ombros; tríceps ajuda',
  reg: ['Altura do banco: pegadas na altura dos ombros.', 'Pegada: neutra (palmas para dentro) ou pronada.'],
  alt: 'pessoa sentada com as pegadas na altura dos ombros, seta para cima', draw() {
    const H = [330, 400];
    const ta = -95;
    const S = P(H, 150, ta);
    const hand = add(S, [46, -58]);
    const pr = person({ hip: H, torsoAng: ta, headTilt: -8, hand, elbow: [1, 1], ankle: [450, 516], knee: [1, -1], footAng: 0, len: { ua: 56, fa: 76 } });
    const piv = [216, 120];
    let s = floor(120, 520);
    s += tube([[230, 120], [230, 450]], 16) + tube([[330, 450], [330, G]], 18) + tube([[230, 450], [420, 450]], 14) + tube([[200, 120], [240, 120]], 16);
    s += tube([[230, 450], [150, G]], 14);
    s += pr.far;
    s += pad([290, 428], [420, 428], 32) + pad([290, 408], [272, 200], 34);
    s += pr.body + pr.legN;
    s += lime([piv, [330, 150], add(hand, [0, -16])], 14) + pivot(piv, 13);
    s += pr.armN;
    s += lime([add(hand, [0, -22]), add(hand, [0, 18])], 14);
    s += arrow([[440, 210], [445, 140], [440, 70]]);
    s += marker(1, [330, 478], [420, 500]);
    s += marker(2, add(hand, [0, 18]), [470, 290]);
    return s;
  } });

add_({ code: 'elevacao-lateral-maquina', group: 'ombros', name: 'Elevação lateral máquina', mus: 'ombro (parte do meio)',
  reg: ['Altura do banco: ombro alinhado ao eixo do aparelho.', 'Apoio dos braços: na parte de fora, perto do cotovelo.'],
  alt: 'pessoa sentada de frente com os braços ao lado do corpo nos apoios, setas abrindo os braços até a linha dos ombros', draw() {
    const cx = 400, sh = 262, hp = 410;
    const fp = fperson({ cx, shY: sh, hipY: hp, hands: [[cx - 70, 400], [cx + 70, 400]], elbows: [[-1, 0], [1, 0]], knees: [[cx - 42, 424], [cx + 42, 424]], ankles: [[cx - 52, 512], [cx + 52, 512]] });
    let s = floor(200, 600);
    s += rect(cx - 62, 200, 124, 220, 16, C.pad, C.off, 4);
    s += tube([[cx, 440], [cx, G]], 18) + tube([[cx - 130, 272], [cx - 130, 470], [cx + 130, 470], [cx + 130, 272]], 12);
    s += rect(cx - 80, 418, 160, 36, 14, C.pad, C.off, 4);
    s += fp.body + fp.legs;
    s += pivot([cx - 58, sh + 8], 10) + pivot([cx + 58, sh + 8], 10);
    s += fp.arms;
    for (const sg of [-1, 1]) {
      s += lime([[cx + sg * 58, sh + 8], [cx + sg * 92, sh + 30]], 10);
      s += rect(cx + sg * 92 - 12, sh + 30, 24, 80, 10, C.pad, C.lime, 5);
    }
    s += arrow([[cx - 120, 360], [cx - 190, 330], [cx - 220, 260]]) + arrow([[cx + 120, 360], [cx + 190, 330], [cx + 220, 260]]);
    s += marker(1, [cx + 70, 440], [cx + 170, 480]);
    s += marker(2, [cx - 92, sh + 110], [cx - 190, 430]);
    return s;
  } });

add_({ code: 'crucifixo-inverso', group: 'ombros', name: 'Crucifixo inverso máquina', mus: 'ombro (parte de trás) e meio das costas',
  reg: ['Altura do banco: pegadas na linha dos ombros.', 'Posição inicial das pegadas: braços à frente, sem tirar o peito do apoio.'],
  alt: 'pessoa sentada com o peito no apoio e os braços estendidos à frente, seta abrindo os braços para trás', draw() {
    const H = [320, 404];
    const pr = person({ hip: H, torsoAng: -90, headTilt: -6, hand: [486, 262], elbow: [0, 1], ankle: [440, 516], knee: [1, -1], footAng: 0 });
    let s = floor(170, 600);
    s += tube([[320, 440], [320, G]], 18) + tube([[260, 440], [460, 440]], 14) + tube([[400, 440], [400, 360]], 14);
    s += tube([[560, 80], [560, G]], 16) + tube([[440, 80], [570, 80]], 14);
    s += pr.far;
    s += pad([260, 428], [390, 428], 30);
    s += pr.body + pr.legN;
    s += pad([384, 230], [384, 350], 30);
    s += lime([[470, 80], [490, 250]], 12) + pivot([470, 80], 12);
    s += pr.armN;
    s += lime([[488, 244], [488, 280]], 12);
    s += arrow([[510, 206], [460, 190], [404, 200]]);
    s += marker(1, [320, 470], [240, 490]);
    s += marker(2, [470, 80], [400, 60]);
    return s;
  } });

add_({ code: 'face-pull', group: 'ombros', name: 'Face pull na polia', mus: 'ombro (parte de trás), manguito rotador e meio das costas',
  reg: ['Altura da polia: na linha do rosto.', 'Corda: segure com as palmas para dentro.'],
  alt: 'pessoa em pé de frente para a polia, braços estendidos segurando a corda, seta puxando em direção ao rosto', draw() {
    const H = [320, 290];
    const pr = person({ hip: H, torsoAng: -92, headTilt: -6, hand: [470, 124], elbow: [0, 1], ankle: [330, 518], knee: [1, 0], footAng: 0 });
    let s = floor(200, 680) + stack(580, 50, 76);
    s += lime([[580, 118], [598, 118]], 18) + pulley([566, 118]) + cable([[552, 118], [480, 122]]);
    s += pr.far + pr.body + pr.legN + pr.armN;
    s += lime([[470, 110], [482, 122], [470, 138]], 9);
    s += arrow([[480, 82], [430, 72], [380, 84]]);
    s += marker(1, [598, 118], [660, 190]);
    s += marker(2, [482, 122], [520, 230]);
    return s;
  } });

// ---------------- BRAÇOS ----------------
add_({ code: 'rosca-polia', group: 'bracos', name: 'Rosca na polia baixa', mus: 'bíceps',
  reg: ['Altura da polia: embaixo.', 'Pegada: barra, corda ou alça.'],
  alt: 'pessoa em pé de frente para a polia baixa, cotovelos junto ao corpo, braços estendidos, seta em arco para cima', draw() {
    const H = [330, 290];
    const pr = person({ hip: H, torsoAng: -90, headTilt: -6, hand: [370, 302], elbow: [-1, 0], ankle: [338, 518], knee: [1, 0], footAng: 0 });
    let s = floor(200, 680) + stack(580, 50, 76);
    s += lime([[580, 500], [598, 500]], 18) + pulley([566, 500]) + cable([[552, 498], [376, 306]]);
    s += pr.far + pr.body + pr.legN + pr.armN;
    s += lime([[366, 290], [376, 318]], 12);
    s += arcArrow(pr.elbow, 100, 70, -40);
    s += marker(1, [598, 500], [660, 440]);
    s += marker(2, [376, 318], [430, 400]);
    return s;
  } });

add_({ code: 'rosca-scott-maquina', group: 'bracos', name: 'Rosca Scott máquina', mus: 'bíceps',
  reg: ['Altura do banco: axila encostada no topo do apoio.', 'Pegada: palmas para cima.'],
  alt: 'pessoa sentada com os braços sobre o apoio inclinado, cotovelos estendidos, seta em arco para cima', draw() {
    const H = [300, 404];
    const pr = person({ hip: H, torsoAng: -78, headTilt: 10, hand: [478, 370], elbow: [0.6, -1], ankle: [420, 516], knee: [1, -1], footAng: 0 });
    const e = pr.elbow;
    const nA = ang(pr.S, e) + 90;
    const pa = P(P(pr.S, 26, nA), 14, ang(pr.S, e)), pb = P(P(e, 26, nA), 12, ang(pr.S, e));
    let s = floor(170, 580);
    s += tube([[300, 440], [300, G]], 18) + tube([[240, 440], [470, 440]], 14);
    s += pr.far;
    s += pad([250, 428], [370, 428], 30);
    s += pr.body + pr.legN;
    s += pad(pa, pb, 30) + tube([P(pb, 10, nA), [P(pb, 10, nA)[0], 440]], 12);
    s += lime([e, add(pr.hand, [10, 4])], 10) + pivot(add(e, [8, 20]), 11);
    s += pr.armN;
    s += lime([add(pr.hand, [-6, -16]), add(pr.hand, [8, 16])], 12);
    s += arcArrow(e, 110, 60, -50);
    s += marker(1, [300, 470], [220, 490]);
    s += marker(2, add(pr.hand, [8, 16]), [520, 470]);
    return s;
  } });

add_({ code: 'triceps-polia', group: 'bracos', name: 'Tríceps na polia alta', mus: 'tríceps',
  reg: ['Altura da polia: no alto.', 'Pegada: barra ou corda.'],
  alt: 'pessoa em pé de frente para a polia alta, cotovelos junto ao corpo e antebraços na horizontal, seta em arco para baixo', draw() {
    const H = [330, 290];
    const pr = person({ hip: H, torsoAng: -88, headTilt: -6, hand: [416, 216], elbow: [-0.3, 1], ankle: [340, 518], knee: [1, 0], footAng: 0 });
    let s = floor(200, 680) + stack(580, 50, 76);
    s += lime([[580, 82], [598, 82]], 18) + pulley([566, 82]) + cable([[556, 92], [420, 212]]);
    s += pr.far + pr.body + pr.legN + pr.armN;
    s += lime([[410, 200], [424, 230]], 12);
    s += arcArrow(pr.elbow, 100, -10, 75);
    s += marker(1, [598, 82], [660, 150]);
    s += marker(2, [424, 200], [490, 170]);
    return s;
  } });

add_({ code: 'triceps-maquina', group: 'bracos', name: 'Tríceps máquina (mergulho sentado)', mus: 'tríceps; peitoral ajuda',
  reg: ['Altura do banco: pegadas na altura do peito no início.', 'Pegadas: ao lado do corpo, palmas para dentro.'],
  alt: 'pessoa sentada com as mãos nas pegadas ao lado do peito e cotovelos para trás, seta para baixo', draw() {
    const H = [330, 404];
    const pr = person({ hip: H, torsoAng: -92, headTilt: -6, hand: [366, 300], elbow: [-1, 0.4], ankle: [450, 516], knee: [1, -1], footAng: 0 });
    let s = floor(150, 560);
    s += tube([[330, 440], [330, G]], 18) + tube([[240, 440], [430, 440]], 14) + tube([[240, 440], [240, 200]], 16);
    s += pr.far;
    s += pad([290, 428], [420, 428], 30) + pad([284, 410], [278, 220], 32);
    s += lime([[240, 260], [370, 300]], 12) + pivot([240, 260], 12);
    s += pr.body + pr.legN;
    s += pr.armN;
    s += lime([[366, 286], [366, 318]], 12);
    s += arrow([[430, 300], [430, 400]]);
    s += marker(1, [330, 470], [420, 490]);
    s += marker(2, [366, 286], [430, 230]);
    return s;
  } });

// ---------------- CORE ----------------
add_({ code: 'abdominal-maquina', group: 'core', name: 'Abdominal máquina', mus: 'reto abdominal',
  reg: ['Altura do banco: pegadas na altura dos ombros.', 'Apoio dos pés: pés presos sob os rolos.'],
  alt: 'pessoa sentada com as mãos nas pegadas acima dos ombros, seta em arco levando o tronco à frente', draw() {
    const H = [320, 404];
    const pr = person({ hip: H, torsoAng: -92, headTilt: -6, hand: [356, 226], elbow: [1, 1], ankle: [458, 500], knee: [1, -1], footAng: 0, len: { ua: 72, fa: 72 } });
    let s = floor(160, 580);
    s += tube([[320, 440], [320, G]], 18) + tube([[240, 440], [490, 440]], 14) + tube([[240, 440], [240, 220]], 16) + tube([[490, 440], [490, 500]], 12);
    s += pr.far;
    s += pad([280, 428], [400, 428], 30) + pad([276, 410], [272, 220], 32);
    s += lime([[240, 330], [290, 214], [352, 210]], 12) + pivot([240, 330], 12);
    s += pr.body + pr.legN;
    s += roller([480, 490], 17);
    s += pr.armN;
    s += lime([[350, 210], [362, 240]], 12);
    s += arcArrow(H, 200, -86, -44);
    s += marker(1, [320, 470], [230, 490]);
    s += marker(2, [480, 490], [560, 440]);
    return s;
  } });

add_({ code: 'elevacao-pernas-paralela', group: 'core', name: 'Elevação de pernas na paralela', mus: 'abdômen (parte de baixo) e flexores do quadril',
  reg: ['Apoio dos antebraços: cotovelos sob os ombros.', 'Encosto: costas encostadas o tempo todo.'],
  alt: 'pessoa apoiada nos antebraços com as costas no encosto e as pernas penduradas, seta em arco subindo os joelhos', draw() {
    const H = [330, 274];
    const pr = person({ hip: H, torsoAng: -90, headTilt: -6, hand: [414, 214], elbow: [-0.4, 1], ankle: [338, 498], knee: [1, 0], footAng: 0, len: { ua: 74, fa: 80 } });
    let s = floor(200, 560);
    s += tube([[270, 60], [270, G]], 16) + tube([[470, 230], [470, G]], 14) + tube([[270, 230], [470, 230]], 12);
    s += pr.far;
    s += pad([294, 110], [294, 300], 30);
    s += pr.body + pr.legN;
    s += pad([316, 226], [440, 226], 26);
    s += pr.armN;
    s += arcArrow(H, 150, 80, 5);
    s += marker(1, [440, 226], [520, 170]);
    s += marker(2, [294, 160], [210, 140]);
    return s;
  } });

add_({ code: 'pallof-polia', group: 'core', name: 'Pallof na polia (antirrotação)', mus: 'oblíquos e transverso do abdômen',
  reg: ['Altura da polia: na linha do peito.', 'Alça: segure com as duas mãos junto ao peito.'],
  alt: 'pessoa em pé de lado para a polia, alça junto ao peito, seta empurrando para a frente', draw() {
    const H = [380, 290];
    const pr = person({ hip: H, torsoAng: -90, headTilt: -6, hand: [420, 212], elbow: [0, 1], ankle: [388, 518], knee: [1, 0], footAng: 0 });
    let s = floor(140, 620);
    s += `<g opacity="0.6">${stack(170, 50, 70)}</g>`;
    s += lime([[240, 212], [258, 212]], 18) + pulley([270, 212], 13) + cable([[282, 212], [420, 212]]);
    s += pr.far + pr.body + pr.legN + pr.armN;
    s += lime([[420, 198], [420, 226]], 12);
    s += arrow([[460, 212], [580, 212]]);
    s += marker(1, [258, 212], [200, 300]);
    s += marker(2, [420, 226], [470, 300]);
    return s;
  } });

add_({ code: 'banco-abdominal-declinado', group: 'core', name: 'Banco de abdominal declinado', mus: 'reto abdominal',
  reg: ['Inclinação do banco: comece com pouca inclinação.', 'Apoio dos pés: pés presos sob os rolos.'],
  alt: 'pessoa deitada no banco declinado com os pés presos, seta em arco enrolando o tronco para cima', draw() {
    const H = [420, 380];
    const pr = person({ hip: H, torsoAng: 162, headTilt: 0, hand: P(P(H, 104, 162), 22, 252), elbow: [0.5, -1], ankle: [530, 352], knee: [0.2, -1], footAng: 90, len: { ua: 52, fa: 48 } });
    let s = floor(150, 600);
    s += tube([[200, 470], [200, G]], 14) + tube([[480, 400], [500, G]], 14) + tube([[200, 470], [500, 400]], 10);
    s += pr.far;
    s += pad([180, 450], [470, 392], 30);
    s += pr.body + pr.legN;
    s += roller([524, 378], 17) + tube([[500, 400], [524, 378]], 10);
    s += pr.armN;
    s += lime([[490, 430], [520, 450]], 9);
    s += arcArrow(H, 180, 168, 228);
    s += marker(1, [520, 450], [590, 480]);
    s += marker(2, [524, 378], [600, 330]);
    return s;
  } });

// ---------------- CARDIO E FUNCIONAL ----------------
add_({ code: 'esteira', group: 'cardio', name: 'Esteira', mus: 'pernas e fôlego (cardiorrespiratório)',
  reg: ['Painel: velocidade e inclinação; comece devagar.', 'Clipe de segurança: preso na roupa antes de ligar.'],
  alt: 'pessoa caminhando sobre a esteira, painel à frente, seta para a frente', draw() {
    const H = [370, 290];
    const pr = person({ hip: H, torsoAng: -88, headTilt: -6, hand: [330, 360], handF: [430, 330], elbow: [-0.4, 1], elbowF: [0, 1], ankle: [450, 492], ankleF: [310, 494], knee: [1, 0], kneeF: [1, 0], footAng: -10, footAngF: 20 });
    let s = floor(130, 620);
    s += `<path d="M150 500 L560 484 L566 512 L150 516 Z" fill="${C.pad}" stroke="${C.off}" stroke-width="5" stroke-linejoin="round"/>`;
    s += tube([[540, 488], [560, 250]], 14) + tube([[548, 300], [470, 300]], 10);
    s += console_([560, 236], 96, 54, -12);
    s += pr.far + pr.body + pr.legN + pr.armN;
    s += lime([[376, 322], [540, 254]], 3);
    s += arrow([[440, 190], [560, 190]].map((p) => add(p, [-10, -40])));
    s += marker(1, [560, 236], [640, 170]);
    s += marker(2, [376, 322], [260, 250]);
    return s;
  } });

add_({ code: 'bike-ergometrica', group: 'cardio', name: 'Bicicleta ergométrica', mus: 'quadríceps, glúteos e fôlego',
  reg: ['Altura do banco: joelho quase estendido no ponto mais baixo.', 'Guidão: alcance sem travar os cotovelos.', 'Carga: no botão ou no painel.'],
  alt: 'pessoa pedalando na bicicleta vertical, mãos no guidão, seta circular no pedal', draw() {
    const crank = [400, 452];
    const H = [318, 296];
    const pr = person({ hip: H, torsoAng: -58, headTilt: -20, hand: [482, 232], elbow: [0, 1], ankle: P(crank, 46, 60), ankleF: P(crank, 46, 240), knee: [1, -1], kneeF: [1, -1], footAng: 10, footAngF: 10 });
    let s = floor(220, 580);
    s += circ([500, 448], 54, C.plate, C.gray, 5) + circ([500, 448], 10, C.gray);
    s += tube([[300, 318], [330, 400], crank, [500, 448]], 14) + tube([[330, 400], [470, 330], [490, 250]], 14);
    s += tube([[260, G], [300, 500], [330, 400]], 14) + tube([[500, 500], [560, G]], 12);
    s += lime([[300, 320], [300, 360]], 12);
    s += pr.far;
    s += pad([290, 314], [340, 314], 24);
    s += pr.body + pr.legN;
    s += circ(crank, 14, C.dark, C.tube, 5);
    s += lime([[470, 236], [500, 236]], 12) + console_([520, 206], 70, 40, -10);
    s += lime([[460, 300], [478, 290]], 10);
    s += pr.armN;
    s += arcArrow(crank, 64, 200, 470);
    s += marker(1, [300, 360], [210, 380]);
    s += marker(2, [500, 236], [560, 140]);
    s += marker(3, [478, 290], [590, 320]);
    return s;
  } });

add_({ code: 'eliptico', group: 'cardio', name: 'Elíptico (transport)', mus: 'pernas, braços e fôlego',
  reg: ['Painel: carga e programa.', 'Rampa: inclinação dos pedais (quando tem).'],
  alt: 'pessoa em pé nos pedais do elíptico segurando as alças móveis, seta em elipse', draw() {
    const H = [380, 262];
    const pr = person({ hip: H, torsoAng: -88, headTilt: -6, hand: [474, 200], handF: [440, 226], elbow: [0, 1], ankle: [440, 470], ankleF: [330, 484], knee: [1, 0], kneeF: [1, 0], footAng: 0, footAngF: 0 });
    let s = floor(180, 640);
    s += tube([[200, 516], [590, 512]], 14) + tube([[540, 512], [560, 150]], 14);
    s += circ([560, 460], 46, C.plate, C.gray, 5);
    s += console_([560, 130], 80, 44, -10);
    s += pr.far;
    s += lime([[300, 494], [560, 492]], 10) + lime([[300, 500], [360, 500]], 14) + lime([[420, 486], [480, 486]], 14);
    s += pr.body + pr.legN;
    s += lime([[540, 360], [478, 180]], 12) + pivot([540, 360], 11);
    s += pr.armN;
    s += arcArrow([400, 486], 120, 160, 400, 30);
    s += marker(1, [560, 130], [650, 90]);
    s += marker(2, [590, 500], [660, 450]);
    return s;
  } });

add_({ code: 'remo-ergometrico', group: 'cardio', name: 'Remo ergométrico', mus: 'pernas, costas, braços e fôlego',
  reg: ['Amortecedor: resistência do ar (comece baixo).', 'Apoio dos pés: tira na parte mais larga do pé.'],
  alt: 'pessoa sentada no remo com joelhos dobrados e braços estendidos, seta para trás', draw() {
    const H = [270, 456];
    const pr = person({ hip: H, torsoAng: -66, headTilt: -14, hand: [476, 380], elbow: [0, 1], ankle: [440, 464], knee: [0, -1], footAng: -70 });
    let s = floor(80, 680);
    s += tube([[100, 500], [600, 500]], 14) + tube([[110, 500], [110, G]], 12) + tube([[590, 500], [600, G]], 12);
    s += circ([610, 440], 58, C.plate, C.gray, 5) + circ([610, 440], 12, C.gray);
    s += cable([[482, 380], [580, 430]]);
    s += pr.far;
    s += pad([230, 480], [310, 480], 26);
    s += pr.body + pr.legN;
    s += lime([[440, 494], [470, 430]], 16);
    s += pr.armN;
    s += lime([[470, 366], [478, 396]], 12);
    s += arrow([[480, 214], [400, 202], [320, 214]]);
    s += marker(1, [650, 420], [700, 360]);
    s += marker(2, [470, 430], [540, 360]);
    return s;
  } });

add_({ code: 'escada-ergometrica', group: 'cardio', name: 'Escada (simulador de degraus)', mus: 'glúteos, quadríceps e fôlego',
  reg: ['Painel: velocidade dos degraus.', 'Parada de emergência: botão ao alcance da mão.'],
  alt: 'pessoa subindo os degraus da escada ergométrica com as mãos nas laterais, seta subindo', draw() {
    const H = [380, 250];
    const pr = person({ hip: H, torsoAng: -84, headTilt: -8, hand: [452, 264], elbow: [0, 1], ankle: [438, 420], ankleF: [356, 470], knee: [1, 0], kneeF: [1, 0], footAng: 0, footAngF: 0 });
    let s = floor(200, 640);
    s += tube([[580, G], [580, 130]], 16) + tube([[580, 280], [450, 280]], 12);
    for (let i = 0; i < 4; i++) s += lime([[300 + i * 70, 500 - i * 50], [370 + i * 70, 500 - i * 50]], 12) + seg([[370 + i * 70, 500 - i * 50], [370 + i * 70, 450 - i * 50]], 6, C.tube);
    s += console_([580, 120], 84, 44, -10);
    s += pr.far + pr.body + pr.legN + pr.armN;
    s += circ([540, 280], 10, C.lime, C.dark, 3);
    s += arrow([[250, 440], [310, 360]]);
    s += marker(1, [580, 120], [660, 70]);
    s += marker(2, [540, 280], [640, 330]);
    return s;
  } });

// ============================================================
// Montagem, medição e centralização
// ============================================================
const GROUPS = [
  ['pernas', 'Pernas'], ['costas', 'Costas'], ['peito', 'Peito'], ['ombros', 'Ombros'],
  ['bracos', 'Braços'], ['core', 'Core'], ['cardio', 'Cardio e funcional'],
];
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function svgDoc(m, inner, dx, w) {
  const rx = Math.max(160, Math.min(360, w * 0.48));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" role="img" aria-labelledby="${m.code}-t ${m.code}-d">
<title id="${m.code}-t">${esc(m.name)}</title>
<desc id="${m.code}-d">${esc(m.alt)}. Regulagens: ${esc(m.reg.map((r, i) => `${i + 1} ${r.split(':')[0].toLowerCase()}`).join(', '))}.</desc>
<defs>
<marker id="ah" viewBox="0 0 10 10" refX="4" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="${C.lime}"/></marker>
<filter id="blur" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="8"/></filter>
</defs>
<ellipse cx="400" cy="${G + 6}" rx="${n1(rx)}" ry="16" fill="#000" opacity="0.32" filter="url(#blur)"/>
<g transform="translate(${n1(dx)} 0)">
${inner}
</g>
</svg>
`;
}

function indexHtml() {
  const cards = (g) => M.filter((m) => m.group === g).map((m) => `    <article class="card">
      <figure><img src="${m.code}.svg" alt="${esc(m.name)}: ${esc(m.alt)}" width="800" height="600" loading="lazy"></figure>
      <div class="info"><h3>${esc(m.name)}</h3><p class="code">${m.code}</p>
        <p class="mus"><b>Trabalha:</b> ${esc(m.mus)}.</p>
        <ol class="reg">${m.reg.map((r, i) => `<li><span>${i + 1}</span>${esc(r)}</li>`).join('')}</ol></div>
    </article>`).join('\n');
  const nav = GROUPS.map(([id, t]) => `<a href="#${id}">${t} <small>${M.filter((m) => m.group === id).length}</small></a>`).join('');
  const sections = GROUPS.map(([id, t]) => `  <section id="${id}" class="grupo" aria-labelledby="${id}-h">
    <h2 id="${id}-h">${t}</h2>
    <div class="grid">
${cards(id)}
    </div>
  </section>`).join('\n');
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Aparelhos DEGRAU</title>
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
h1{font-family:"Archivo Black",Inter,sans-serif;text-transform:uppercase;font-size:clamp(28px,4vw,44px);line-height:1.05;letter-spacing:-.01em}
h1 .hl{color:var(--lime)}
.lead{color:var(--soft);max-width:720px;margin-top:12px}
.aviso{display:inline-block;margin-top:18px;border:1.5px solid var(--lime);color:var(--lime);border-radius:999px;padding:6px 14px;font-size:13px;font-weight:600}
nav.grupos{position:sticky;top:0;z-index:5;display:flex;flex-wrap:wrap;gap:8px;margin:28px -16px 0;padding:12px 16px;background:rgba(21,23,28,.92);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
nav.grupos a{color:var(--off);text-decoration:none;border:1px solid var(--line);border-radius:999px;padding:6px 12px;font-size:14px;font-weight:600}
nav.grupos a small{color:var(--lime);font-weight:700;margin-left:4px}
nav.grupos a:hover{border-color:var(--lime)}
.grupo{padding-top:36px;scroll-margin-top:64px}
.grupo h2{font-family:"Archivo Black",Inter,sans-serif;text-transform:uppercase;font-size:24px;border-left:4px solid var(--lime);padding-left:12px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:18px;margin-top:18px}
.card{background:var(--graf2);border:1px solid var(--line);border-radius:18px;overflow:hidden;display:flex;flex-direction:column}
.card figure{background:radial-gradient(120% 90% at 50% 20%,#262A32 0%,#1B1E24 70%);border-bottom:1px solid var(--line)}
.card img{display:block;width:100%;height:auto;aspect-ratio:4/3}
.info{padding:16px 18px 18px}
.info h3{font-family:"Archivo Black",Inter,sans-serif;text-transform:uppercase;font-size:18px;line-height:1.15}
.code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;color:var(--gray);margin-top:4px}
.mus{color:var(--soft);font-size:14px;margin-top:8px}
.mus b{color:var(--off);font-weight:600}
ol.reg{list-style:none;margin-top:12px;display:grid;gap:6px}
ol.reg li{display:flex;gap:10px;align-items:flex-start;font-size:14px;color:var(--soft)}
ol.reg li span{flex:none;width:22px;height:22px;border-radius:50%;background:var(--lime);color:var(--graf);font-family:"Archivo Black",Inter,sans-serif;font-size:12px;display:grid;place-items:center;margin-top:1px}
footer{margin-top:48px;color:var(--gray);font-size:13px;border-top:1px solid var(--line);padding-top:18px}
</style>
</head>
<body>
<main class="wrap">
  <p class="kicker">Biblioteca visual · protótipo</p>
  <h1>Aparelhos da <span class="hl">academia</span></h1>
  <p class="lead">${M.length} desenhos próprios da DEGRAU, quase todos de perfil (alguns de frente, quando o movimento é para os lados). O aparelho fica em off-white, o que se move ou se regula fica em verde. A seta mostra o movimento a partir da posição inicial. Os números marcam onde ajustar antes de começar.</p>
  <span class="aviso">Rascunho: aguarda revisão do Eduardo Geremias Lopes, CREF3/SC 009244</span>
  <nav class="grupos" aria-label="Grupos">${nav}</nav>
${sections}
  <footer>DEGRAU · biblioteca de aparelhos · desenhos próprios, sem referência a marcas ou modelos de fabricantes. Uso interno até a aprovação técnica. Gerado por scripts/gerar_aparelhos.js.</footer>
</main>
</body>
</html>
`;
}

async function main() {
  const only = process.argv.slice(2);
  const list = only.length ? M.filter((m) => only.includes(m.code) || only.includes(m.group)) : M;
  const inners = list.map((m) => ({ m, inner: m.draw() }));
  // mede no navegador para centralizar (mesma escala para todos)
  let boxes = {};
  try {
    const { chromium } = require('playwright');
    const b = await chromium.launch();
    const pg = await b.newPage();
    const html = `<body>${inners.map(({ m, inner }) => `<svg id="s-${m.code}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600"><defs><marker id="ah" viewBox="0 0 10 10" refX="4" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z"/></marker></defs><g id="g-${m.code}">${inner}</g></svg>`).join('')}</body>`;
    await pg.setContent(html);
    boxes = await pg.evaluate(() => Object.fromEntries([...document.querySelectorAll('g[id^="g-"]')].map((g) => { const bb = g.getBBox(); return [g.id.slice(2), { x: bb.x, y: bb.y, w: bb.width, h: bb.height }]; })));
    await b.close();
  } catch (e) {
    console.warn('Sem Playwright: desenhos ficam sem centralizar.', e.message);
  }
  for (const { m, inner } of inners) {
    const bb = boxes[m.code] || { x: 0, w: 800, y: 0, h: 600 };
    let dx = 400 - (bb.x + bb.w / 2);
    // não deixa nada sair do quadro
    dx = Math.max(dx, 12 - bb.x);
    dx = Math.min(dx, 788 - (bb.x + bb.w));
    if (bb.w > 776 || bb.y < 0 || bb.y + bb.h > 600) console.warn(`! ${m.code}: fora do quadro (x ${n1(bb.x)} w ${n1(bb.w)} y ${n1(bb.y)} h ${n1(bb.h)})`);
    fs.writeFileSync(path.join(OUT, `${m.code}.svg`), svgDoc(m, inner, dx, bb.w));
  }
  fs.writeFileSync(path.join(OUT, 'index.html'), indexHtml());
  console.log(`ok: ${list.length} desenhos, index com ${M.length}`);
}

if (require.main === module) main();

// Reaproveitado por scripts/gerar_exercicios.js
module.exports = { C, G, n1, rad, P, add, sub, ang, dist, d, ik, smooth, seg, circ, rect, arrow, arcArrow, glowPath };
