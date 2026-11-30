// Uso: node scripts/gerar_aparelhos.js  (gera site/media/aparelhos/*.svg)
// Gerador dos desenhos de aparelhos DEGRAU (SVG escrito a mão, com ajuda de geometria simples)
const fs = require('fs');
const OUT = '/home/user/degrau-app/site/media/aparelhos';
fs.mkdirSync(OUT, { recursive: true });

const C = {
  off: '#F5F5F0', tube: '#E3E5DF', pad: '#3A3F49', lime: '#C8F135', gray: '#9AA0A8',
  body: '#9AA0A8', near: '#B3B8BF', far: '#646A74', dark: '#15171C', plate: '#262A31',
};
const G = 532; // linha do chão
const n1 = (v) => Math.round(v * 10) / 10;
const rad = (d) => (d * Math.PI) / 180;
const P = (p, len, deg) => [p[0] + len * Math.cos(rad(deg)), p[1] + len * Math.sin(rad(deg))];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const ang = (a, b) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const d = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + n1(p[0]) + ' ' + n1(p[1])).join(' ');

function ik(root, target, L1, L2, sign) {
  let dd = dist(root, target);
  dd = Math.min(dd, L1 + L2 - 0.5);
  dd = Math.max(dd, Math.abs(L1 - L2) + 0.5);
  const base = Math.atan2(target[1] - root[1], target[0] - root[0]);
  const a = Math.acos((L1 * L1 + dd * dd - L2 * L2) / (2 * L1 * dd));
  const j = [root[0] + L1 * Math.cos(base + sign * a), root[1] + L1 * Math.sin(base + sign * a)];
  const end = P(j, L2, ang(j, target));
  return [root, j, end];
}

// ---------- primitivas ----------
const seg = (pts, w, col, extra = '') =>
  `<path d="${d(pts)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const tube = (pts, w = 14) => seg(pts, w, C.tube);
const lime = (pts, w = 14) => seg(pts, w, C.lime);
const pad = (a, b, th = 30) => seg([a, b], th, C.off) + seg([a, b], th - 7, C.pad);
const padPath = (pts, th = 30) => seg(pts, th, C.off) + seg(pts, th - 7, C.pad);
const cable = (pts) => seg(pts, 3, C.gray, 'opacity="0.9"');
const pulley = (c, r = 15) =>
  `<circle cx="${n1(c[0])}" cy="${n1(c[1])}" r="${r}" fill="${C.dark}" stroke="${C.tube}" stroke-width="5"/><circle cx="${n1(c[0])}" cy="${n1(c[1])}" r="4" fill="${C.tube}"/>`;
const pivot = (c, r = 11, col = C.lime) =>
  `<circle cx="${n1(c[0])}" cy="${n1(c[1])}" r="${r}" fill="${C.dark}" stroke="${col}" stroke-width="5"/>`;
const roller = (c, r = 19) =>
  `<circle cx="${n1(c[0])}" cy="${n1(c[1])}" r="${r}" fill="${C.lime}" stroke="${C.dark}" stroke-width="3"/><circle cx="${n1(c[0])}" cy="${n1(c[1])}" r="5" fill="${C.dark}"/>`;
function stack(x, top, w = 70) {
  // torre de placas (carga), da altura "top" até o chão
  let s = tube([[x, top], [x, G]], 12) + tube([[x + w, top], [x + w, G]], 12) + tube([[x - 10, top], [x + w + 10, top]], 14);
  const st = G - 118;
  s += `<rect x="${x + 10}" y="${st}" width="${w - 20}" height="${G - st - 6}" rx="6" fill="${C.plate}" stroke="${C.gray}" stroke-width="3"/>`;
  for (let y = st + 13; y < G - 8; y += 13) s += seg([[x + 12, y], [x + w - 12, y]], 2, C.gray, 'opacity="0.55"');
  s += seg([[x + w / 2, top + 20], [x + w / 2, st]], 4, C.gray); // haste
  return s;
}
const shadow = (cx, rx) =>
  `<ellipse cx="${cx}" cy="${G + 6}" rx="${rx}" ry="16" fill="#000" opacity="0.32" filter="url(#blur)"/>`;
function arrow(pts, curved = true) {
  let path;
  if (curved && pts.length === 3) path = `M${n1(pts[0][0])} ${n1(pts[0][1])} Q${n1(pts[1][0])} ${n1(pts[1][1])} ${n1(pts[2][0])} ${n1(pts[2][1])}`;
  else path = d(pts);
  return `<path d="${path}" fill="none" stroke="${C.lime}" stroke-width="20" stroke-linecap="round" opacity="0.16"/>` +
    `<path d="${path}" fill="none" stroke="${C.lime}" stroke-width="7" stroke-linecap="round" marker-end="url(#ah)"/>`;
}
const arcArrow = (c, r, a0, a1) => {
  const p0 = P(c, r, a0), p1 = P(c, r, a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0, sweep = a1 > a0 ? 1 : 0;
  const path = `M${n1(p0[0])} ${n1(p0[1])} A${r} ${r} 0 ${large} ${sweep} ${n1(p1[0])} ${n1(p1[1])}`;
  return `<path d="${path}" fill="none" stroke="${C.lime}" stroke-width="20" stroke-linecap="round" opacity="0.16"/>` +
    `<path d="${path}" fill="none" stroke="${C.lime}" stroke-width="7" stroke-linecap="round" marker-end="url(#ah)"/>`;
};
function marker(num, pt, at) {
  return seg([pt, at], 3, C.lime) +
    `<circle cx="${n1(pt[0])}" cy="${n1(pt[1])}" r="6" fill="${C.lime}" stroke="${C.dark}" stroke-width="2"/>` +
    `<circle cx="${n1(at[0])}" cy="${n1(at[1])}" r="25" fill="${C.lime}" stroke="${C.dark}" stroke-width="4"/>` +
    `<text x="${n1(at[0])}" y="${n1(at[1] + 9)}" text-anchor="middle" font-family="'Archivo Black', Inter, sans-serif" font-size="26" fill="${C.dark}">${num}</text>`;
}

// ---------- figura humana (perfil, olhando para a direita) ----------
function person(o) {
  const L = Object.assign({ torso: 150, ua: 85, fa: 80, th: 120, sh: 115, foot: 32 }, o.len || {});
  const H = o.hip;
  const S = P(H, L.torso, o.torsoAng);
  const fo = o.farOff || [-9, -7];
  const arm = (sh, hand, sign) => ik(sh, hand, L.ua, L.fa, sign);
  const leg = (hip, foot, sign) => ik(hip, foot, L.th, L.sh, sign);
  const aN = arm(S, o.hand, o.elbow), aF = arm(add(S, fo), o.handF || add(o.hand, fo), o.elbow);
  const lN = leg(H, o.ankle, o.knee), lF = leg(add(H, fo), o.ankleF || add(o.ankle, fo), o.knee);
  const footA = o.footAng ?? 0;
  const limb = (pts, w1, w2, col) => seg([pts[0], pts[1]], w1, col) + seg([pts[1], pts[2]], w2, col);
  const hand = (p, col) => `<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="11" fill="${col}"/>`;
  const footS = (a, col) => seg([a, P(a, L.foot, footA)], 15, col);
  // tronco afunilado
  const ta = o.torsoAng, nA = ta + 90;
  const poly = [P(H, 23, nA), P(S, 27, nA), P(S, 27, nA + 180), P(H, 23, nA + 180)];
  const torso = `<path d="${d(poly)} Z" fill="${C.body}" stroke="${C.body}" stroke-width="16" stroke-linejoin="round"/>` +
    `<circle cx="${n1(H[0])}" cy="${n1(H[1])}" r="27" fill="${C.body}"/>`;
  const neckEnd = P(S, 22, ta + (o.headTilt || 0));
  const head = P(neckEnd, 26, ta + (o.headTilt || 0));
  const headS = seg([S, neckEnd], 20, C.body) + `<circle cx="${n1(head[0])}" cy="${n1(head[1])}" r="26" fill="${C.body}"/>`;
  return {
    far: limb(lF, 36, 27, C.far) + footS(lF[2], C.far) + limb(aF, 25, 21, C.far) + hand(aF[2], C.far),
    body: torso + headS,
    legN: limb(lN, 38, 28, C.near) + footS(lN[2], C.near),
    armN: limb(aN, 26, 22, C.near) + hand(aN[2], C.near),
    S, H, knee: lN[1], elbowN: aN[1], head,
  };
}
const all = (p) => p.far + p.body + p.legN + p.armN;

function svg(code, title, desc, inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" role="img" aria-labelledby="${code}-t ${code}-d">
<title id="${code}-t">${title}</title>
<desc id="${code}-d">${desc}</desc>
<defs>
<marker id="ah" viewBox="0 0 10 10" refX="4" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="${C.lime}"/></marker>
<filter id="blur" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="8"/></filter>
</defs>
${inner}
</svg>
`;
}

const files = {};

// 1) LEG PRESS 45
{
  const H = [258, 432];
  const pr = person({ hip: H, torsoAng: 213, headTilt: 28, hand: [272, 418], elbow: 1, ankle: [408, 346], knee: -1, footAng: -135, farOff: [-8, -8] });
  const PC = P([408, 346], 20, -45);
  const pA = P(PC, 92, -135), pB = P(PC, 46, 45);
  const R0 = P(PC, 70, 45); // ponto do trilho
  const r1 = P(R0, -190, -45), r2 = P(R0, 250, -45);
  const car1 = P(P(R0, 16, -135), -40, -45), car2 = P(P(R0, 16, -135), 110, -45);
  const carC = P(P(R0, 16, -135), 62, -45);
  const backA = P(P(H, 36, 123), -20, 213), backB = P(P(H, 36, 123), 165, 213);
  const seatA = P(H, 36, 123), seatB = P(seatA, 92, -32);
  const lockA = P(car1, 10, -45), lockB = P(lockA, 40, 45);
  let s = shadow(410, 330);
  s += tube([[78, G], [730, G]], 16); // base
  s += tube([r1, r2], 18); // trilho
  s += tube([r2, [r2[0], G]], 16) + tube([P(R0, 70, -45), [P(R0, 70, -45)[0], G]], 14) + tube([r1, [r1[0], G]], 14);
  s += tube([P(backA, 10, 123), [backA[0] + 30, G]], 16) + tube([P(backB, 20, 123), [P(backB, 20, 123)[0] + 10, G]], 14);
  s += tube([[seatB[0] + 6, seatB[1] + 20], [seatB[0] + 20, G]], 14);
  // anilhas no pino do carrinho
  s += `<circle cx="${n1(carC[0])}" cy="${n1(carC[1])}" r="52" fill="${C.plate}" stroke="${C.gray}" stroke-width="4"/>`;
  s += `<circle cx="${n1(carC[0])}" cy="${n1(carC[1])}" r="38" fill="none" stroke="${C.gray}" stroke-width="2" opacity="0.6"/>`;
  s += lime([car1, car2], 22) + lime([pB, car1], 14) ;
  s += `<circle cx="${n1(carC[0])}" cy="${n1(carC[1])}" r="9" fill="${C.dark}" stroke="${C.lime}" stroke-width="4"/>`;
  s += lime([lockA, lockB], 9);
  s += pr.far;
  s += padPath([backA, backB], 34) + padPath([seatA, seatB], 32);
  s += tube([[H[0] + 10, H[1] + 6], [H[0] + 30, H[1] - 14]], 10); // pegador lateral
  s += pr.body + pr.legN;
  s += seg([pA, pB], 24, C.lime) + seg([P(pA, 8, 45), P(pB, 8, -135)], 6, '#9DBF1C');
  s += pr.armN;
  { const a0 = P(pA, 34, -135); s += arrow([a0, P(a0, 170, -45)], false); }
  s += marker(1, P(backA, 18, 123), [70, 470]);
  s += marker(2, lockB, [600, 470]);
  s += marker(3, pA, [300, 210]);
  files['leg-press-45'] = svg('leg-press-45', 'Leg press 45 graus', 'Pessoa reclinada com os pés na plataforma; seta mostra o empurrar ao longo do trilho. 1 encosto, 2 trava de segurança, 3 posição dos pés.', s);
}

// 2) CADEIRA EXTENSORA
{
  const H = [340, 372];
  const K = [462, 380];
  const pr = person({ hip: H, torsoAng: -100, headTilt: -6, hand: [378, 398], elbow: 1, ankle: [474, 494], knee: -1, footAng: 20 });
  const piv = [470, 376];
  const rol = [500, 478];
  let s = shadow(330, 260);
  s += stack(90, 120);
  s += pulley([125, 110]) + pulley([140, 500], 12) + cable([[110, 110], [110, 112]]) + cable([[152, 500], [440, 500], [470, 400]]);
  s += tube([[180, G], [540, G]], 16);
  s += tube([[350, 420], [350, G]], 18) + tube([[300, 420], [470, 420]], 14) + tube([[470, 420], [470, piv[1] + 12]], 14);
  s += tube([[270, 420], [262, 170]], 14); // coluna do encosto
  s += pr.far;
  s += pad([300, 400], [450, 400], 32); // assento
  s += pad(P([302, 380], 0, 0), P([302, 380], 190, -100), 34); // encosto
  s += pr.body + pr.legN;
  s += lime([piv, rol], 16) + pivot(piv, 13) + roller(rol, 21);
  s += lime([P(piv, 26, 200), P(piv, 46, 200)], 8);
  s += tube([[390, 398], [400, 420]], 10);
  s += pr.armN;
  s += arcArrow(piv, 150, 62, 8);
  s += marker(1, [288, 260], [215, 230]);
  s += marker(2, rol, [420, 566]);
  s += marker(3, P(piv, 46, 200), [430, 300]);
  files['cadeira-extensora'] = svg('cadeira-extensora', 'Cadeira extensora', 'Pessoa sentada com o rolo à frente das canelas; seta mostra a perna esticando. 1 encosto, 2 rolo da canela, 3 início da amplitude.', s);
}

// 3) MESA FLEXORA
{
  const H = [430, 330];
  const pr = person({ hip: H, torsoAng: 182, headTilt: 12, hand: [222, 392], elbow: -1, ankle: [662, 350], knee: 1, footAng: 85, farOff: [-6, -8] });
  const piv = [552, 352];
  const rol = [650, 318];
  let s = shadow(400, 330);
  s += stack(40, 170, 64);
  s += pulley([72, 160]) + pulley([88, 440], 11) + cable([[99, 440], [520, 440], piv]);
  s += tube([[140, G], [600, G]], 16);
  s += tube([[200, 380], [200, G]], 16) + tube([[500, 380], [500, G]], 16) + tube([[200, 380], [535, 380]], 14) + tube([[535, 380], piv], 14);
  s += tube([[220, 365], [210, 420], [235, 420]], 10); // pegador
  s += pr.far;
  s += padPath([[180, 362], [420, 362], [535, 372]], 32);
  s += pr.body + pr.legN;
  s += lime([piv, rol], 16) + pivot(piv, 13) + roller(rol, 21);
  s += lime([P(piv, 26, 160), P(piv, 46, 160)], 8);
  s += pr.armN;
  s += arcArrow(piv, 165, -30, -105);
  s += marker(1, rol, [720, 250]);
  s += marker(2, P(piv, 46, 160), [560, 470]);
  files['mesa-flexora'] = svg('mesa-flexora', 'Mesa flexora', 'Pessoa deitada de bruços com o rolo atrás dos tornozelos; seta mostra o calcanhar indo em direção ao glúteo. 1 rolo do tornozelo, 2 início da amplitude.', s);
}

// 4) PUXADA FRONTAL
{
  const H = [360, 410];
  const pr = person({ hip: H, torsoAng: -100, headTilt: -14, hand: [388, 104], handF: [352, 100], elbow: 1, ankle: [500, 516], knee: -1, footAng: 0 });
  let s = shadow(430, 280);
  s += stack(560, 60, 80);
  s += tube([[320, 52], [650, 52]], 16) + tube([[330, 52], [330, 80]], 12);
  s += pulley([372, 66]) + pulley([600, 66]);
  s += cable([[372, 80], [372, 112]]) + cable([[372, 52], [600, 52]]) + cable([[600, 80], [600, 120]]);
  s += tube([[240, G], [650, G]], 16) + tube([[360, 450], [360, G]], 18) + tube([[300, 450], [560, 450]], 14);
  s += tube([[480, 380], [530, 300], [560, 300]], 12);
  s += pr.far;
  s += pad([300, 430], [440, 430], 32);
  s += pr.body + pr.legN;
  s += `<circle cx="474" cy="362" r="22" fill="${C.pad}" stroke="${C.off}" stroke-width="4"/>`;
  s += pr.armN;
  s += lime([[300, 128], [326, 108], [420, 108], [446, 128]], 13);
  s += arrow([[490, 130], [505, 200], [480, 268]]);
  s += marker(1, [474, 340], [445, 290]);
  s += marker(2, [330, 466], [250, 470]);
  s += marker(3, [446, 128], [500, 90]);
  files['puxada-frontal'] = svg('puxada-frontal', 'Puxada frontal', 'Pessoa sentada segurando a barra acima da cabeça; seta mostra a barra descendo até o peito. 1 apoio das coxas, 2 altura do banco, 3 pegada.', s);
}

// 5) REMADA SENTADA (polia baixa)
{
  const H = [250, 420];
  const handT = [410, 324];
  const pr = person({ hip: H, torsoAng: -88, headTilt: -10, hand: handT, elbow: 1, ankle: [450, 440], knee: -1, footAng: -72 });
  let s = shadow(400, 320);
  s += stack(590, 110, 80);
  s += tube([[120, G], [690, G]], 16);
  s += tube([[170, 460], [170, G]], 16) + tube([[380, 460], [380, G]], 16);
  s += tube([[500, 505], [500, G]], 14) + tube([[500, 505], [590, 505]], 12);
  s += cable([handT, [526, 462]]) + cable([[540, 476], [590, 476]]);
  s += pulley([528, 476], 13);
  s += lime([[462, 506], [498, 408]], 18); // apoio dos pés
  s += pr.far;
  s += pad([140, 444], [420, 444], 32);
  s += pr.body + pr.legN + pr.armN;
  s += lime([[402, 306], [430, 324], [402, 342]], 10);
  s += arrow([[470, 262], [400, 246], [330, 258]]);
  s += marker(1, [496, 414], [560, 370]);
  s += marker(2, [430, 324], [500, 300]);
  files['remada-sentada'] = svg('remada-sentada', 'Remada sentada', 'Pessoa sentada com as pernas semiflexionadas, braços estendidos segurando o triângulo; seta mostra a puxada até o abdômen. 1 apoio dos pés, 2 pegada.', s);
}

// 6) SUPINO MÁQUINA (chest press)
{
  const H = [330, 392];
  const hand = [408, 262];
  const pr = person({ hip: H, torsoAng: -96, headTilt: -8, hand, elbow: 1, ankle: [448, 512], knee: -1, footAng: 0, len: { ua: 82, fa: 74 } });
  const piv = [330, 96];
  let s = shadow(330, 270);
  s += stack(90, 80, 72);
  s += tube([[80, G], [520, G]], 16);
  s += tube([[240, 90], [360, 90]], 16) + tube([[262, 90], [262, 440]], 16) + tube([[330, 440], [330, G]], 18) + tube([[262, 440], [420, 440]], 14);
  s += pr.far;
  s += pad([290, 420], [420, 420], 32);
  s += pad([288, 400], [270, 210], 34);
  s += pr.body + pr.legN;
  s += lime([piv, [400, 200], [414, 248]], 14) + lime([[404, 238], [416, 288]], 14) + pivot(piv, 13);
  s += pr.armN;
  s += arrow([[450, 262], [510, 262], [570, 262]], false);
  s += marker(1, [330, 470], [420, 490]);
  s += marker(2, P(piv, 0, 0), [420, 70]);
  s += marker(3, [276, 300], [200, 300]);
  files['supino-maquina'] = svg('supino-maquina', 'Supino máquina', 'Pessoa sentada com as pegadas na altura do peito; seta mostra o empurrar para a frente. 1 altura do banco, 2 posição inicial das pegadas, 3 encosto.', s);
}

// 7) DESENVOLVIMENTO MÁQUINA
{
  const H = [330, 400];
  const hand = [358, 196];
  const pr = person({ hip: H, torsoAng: -95, headTilt: -8, hand, elbow: 1, ankle: [450, 516], knee: -1, footAng: 0, len: { ua: 62, fa: 68 } });
  const piv = [216, 120];
  let s = shadow(330, 260);
  s += tube([[120, G], [520, G]], 16);
  s += tube([[230, 120], [230, 450]], 16) + tube([[330, 450], [330, G]], 18) + tube([[230, 450], [420, 450]], 14) + tube([[200, 120], [240, 120]], 16);
  s += tube([[230, 450], [150, G]], 14);
  s += pr.far;
  s += pad([290, 428], [420, 428], 32);
  s += pad([290, 408], [272, 200], 34);
  s += pr.body + pr.legN;
  s += lime([piv, [330, 168], [358, 172]], 14) + lime([[358, 160], [358, 210]], 14) + pivot(piv, 13);
  s += pr.armN;
  s += arrow([[420, 200], [425, 130], [420, 60]]);
  s += marker(1, [330, 478], [420, 500]);
  s += marker(2, [362, 190], [440, 270]);
  files['desenvolvimento-maquina'] = svg('desenvolvimento-maquina', 'Desenvolvimento máquina', 'Pessoa sentada com as pegadas na altura dos ombros; seta mostra o empurrar para cima. 1 altura do banco, 2 pegada.', `<g transform="translate(70 0)">${s}</g>`);
}

// 8) CROSSOVER (vista de frente)
{
  const cx = 400;
  const body = C.body;
  const hipY = 300, shY = 168;
  const lHand = [212, 204], rHand = [588, 204];
  const lSh = [362, shY + 8], rSh = [438, shY + 8];
  const la = ik(lSh, lHand, 80, 78, -1), ra = ik(rSh, rHand, 80, 78, 1);
  const lL = ik([382, hipY], [364, 514], 112, 106, 1), rL = ik([418, hipY], [436, 514], 112, 106, -1);
  const limb = (pts, w1, w2, col) => seg([pts[0], pts[1]], w1, col) + seg([pts[1], pts[2]], w2, col);
  let s = shadow(400, 330);
  s += tube([[60, G], [200, G]], 16) + tube([[600, G], [740, G]], 16);
  s += tube([[100, 40], [100, G]], 16) + tube([[160, 40], [160, G]], 16) + tube([[90, 40], [170, 40]], 16);
  s += tube([[640, 40], [640, G]], 16) + tube([[700, 40], [700, G]], 16) + tube([[630, 40], [710, 40]], 16);
  s += tube([[160, 40], [640, 40]], 10);
  s += `<rect x="108" y="${G - 110}" width="44" height="104" rx="6" fill="${C.plate}" stroke="${C.gray}" stroke-width="3"/>`;
  s += `<rect x="648" y="${G - 110}" width="44" height="104" rx="6" fill="${C.plate}" stroke="${C.gray}" stroke-width="3"/>`;
  s += lime([[160, 84], [160, 120]], 22) + lime([[640, 84], [640, 120]], 22);
  s += pulley([176, 102], 13) + pulley([624, 102], 13);
  s += cable([[180, 112], lHand]) + cable([[620, 112], rHand]);
  // pernas, tronco, cabeça
  s += limb(lL, 38, 28, C.near) + limb(rL, 38, 28, C.near);
  s += seg([lL[2], add(lL[2], [-26, 4])], 15, C.near) + seg([rL[2], add(rL[2], [26, 4])], 15, C.near);
  s += `<path d="M352 ${shY} L448 ${shY} L430 ${hipY} L370 ${hipY} Z" fill="${body}" stroke="${body}" stroke-width="22" stroke-linejoin="round"/>`;
  s += seg([[cx, shY - 10], [cx, shY - 30]], 22, body) + `<circle cx="${cx}" cy="${shY - 58}" r="27" fill="${body}"/>`;
  s += limb(la, 26, 22, C.near) + limb(ra, 26, 22, C.near);
  s += `<circle cx="${lHand[0]}" cy="${lHand[1]}" r="11" fill="${C.near}"/><circle cx="${rHand[0]}" cy="${rHand[1]}" r="11" fill="${C.near}"/>`;
  s += lime([[lHand[0], lHand[1] - 16], [lHand[0], lHand[1] + 16]], 10) + lime([[rHand[0], rHand[1] - 16], [rHand[0], rHand[1] + 16]], 10);
  s += arrow([[214, 240], [236, 346], [350, 340]]) + arrow([[586, 240], [564, 346], [450, 340]]);
  s += marker(1, [160, 100], [230, 70]);
  s += marker(2, [rHand[0], rHand[1] + 16], [640, 280]);
  files['crossover'] = svg('crossover', 'Crossover (polias altas)', 'Pessoa em pé, de frente, entre as duas torres, braços abertos segurando os pegadores; setas mostram os braços fechando à frente do corpo. 1 altura das polias, 2 pegador.', s);
}

for (const [k, v] of Object.entries(files)) fs.writeFileSync(`${OUT}/${k}.svg`, v);
console.log('ok', Object.keys(files).length);
