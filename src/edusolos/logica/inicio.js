export const MOD = ['agua', 'predio', 'talude', 'cap', 'peso', 'peneira'];
export const CH = 'edusolos.destaque';
export const bl = (x, y, r, q) => {
  let p = '';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 6.283 + q,
      R = r * (1 + 0.09 * Math.sin(i * 2.3 + q * 5));
    p += (i ? 'L' : 'M') + (x + R * Math.cos(a)).toFixed(1) + ' ' + (y + R * Math.sin(a)).toFixed(1);
  }
  return p + 'Z';
};
export const ci = (x, y, r) =>
  'M' + (x - r).toFixed(1) + ' ' + y.toFixed(1) + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0Z';
export const vg = (x, d) => x.toFixed(d).replace('.', ',');
export const le = () => {
  try {
    return localStorage.getItem(CH);
  } catch {
    return null;
  }
};
export const grava = (k) => {
  try {
    localStorage.setItem(CH, k);
  } catch {
    // navegador bloqueou o armazenamento: segue sem guardar
  }
};
export function sorteia() {
  const ult = le(),
    op = MOD.filter((m) => m !== ult),
    k = op[Math.floor(Math.random() * op.length)];
  grava(k);
  return k;
}
export function inicio(p) {
  return { mo: MOD.includes(p.modelo) ? p.modelo : sorteia(), agua: 38, predio: 8, talude: 24, cap: 2, peso: 10, peneira: 3 };
}
export function fAgua(S) {
  const y = 384 - (S / 100) * 262;
  let g = '',
    l = '';
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 8; i++) {
      const q = Math.abs(Math.sin(i * 12.9 + j * 78.2)),
        x = 160 + i * 45 + (j % 2 ? 22 : 0),
        yy = 362 - j * 45;
      g += bl(x, yy, 19 + q * 4, q * 6);
      l += bl(x - 6, yy - 6, 6, q * 6);
    }
  return {
    v: S,
    vt: S + '% dos vazios',
    yA: y,
    onda: 'M150 ' + y + 'H470V' + (y + 7) + 'H150Z',
    graos: g,
    luz: l,
    msg:
      S === 0
        ? 'Seco. Entre os grãos só existe ar, e mesmo assim sobra muito espaço.'
        : S < 35
          ? 'A água começa a ocupar o espaço entre os grãos. O volume do solo não muda.'
          : S < 85
            ? 'Grãos, água e ar dividem o mesmo pote. É assim a maioria dos solos perto da superfície.'
            : S < 100
              ? 'Quase não sobra ar. O solo ficou mais pesado, com os mesmos grãos.'
              : 'Saturado. Cada vazio está cheio e não cabe mais nenhuma gota.',
  };
}
export function fPredio(n) {
  const ds = 7.2 * n,
    sc = ((6 * 0.4) / 2.2) * Math.log10((50 + ds) / 50) * 100,
    sp = sc * 0.6,
    y0 = 270,
    yb = y0 + sp,
    alt = n * 8 + 6,
    topo = yb - alt;
  let jan = '';
  for (let j = 0; j < n; j++) for (let i = 0; i < 6; i++) jan += 'M' + (262 + i * 17) + ' ' + (topo + 6 + j * 8).toFixed(1) + 'h9v4h-9Z';
  const dip = (y, d) =>
    'M0 ' +
    y +
    'H200C232 ' +
    y +
    ' 232 ' +
    (y + d).toFixed(1) +
    ' 250 ' +
    (y + d).toFixed(1) +
    'H370C388 ' +
    (y + d).toFixed(1) +
    ' 388 ' +
    y +
    ' 420 ' +
    y +
    'H620V420H0Z';
  let bu = '';
  for (let k = 1; k <= 3; k++) bu += 'M' + (310 - 55 * k) + ' ' + (yb + 8).toFixed(1) + 'a' + 55 * k + ' ' + 38 * k + ' 0 0 0 ' + 110 * k + ' 0';
  const cm = Math.round(sc);
  return {
    v: n,
    vt: n + (n === 1 ? ' andar' : ' andares'),
    topo: topo.toFixed(1),
    alt,
    jan,
    areia: dip(y0, sp),
    argila: dip(y0 + 26, sp * 0.75),
    bulbo: bu,
    opB: Math.min(0.9, 0.25 + n / 30).toFixed(2),
    reg: 'M396 ' + y0 + 'H404M400 ' + y0 + 'V' + yb.toFixed(1) + 'M396 ' + yb.toFixed(1) + 'H404',
    yT: (y0 - 16).toFixed(0),
    sTxt: 'afunda ' + cm + ' cm',
    msg:
      sc < 15
        ? 'Um prédio baixo quase não comprime a argila. O recalque fica em poucos centímetros.'
        : sc < 40
          ? 'Cada andar soma peso. A argila mole perde água devagar e o prédio desce junto com ela.'
          : sc < 60
            ? 'Com essa carga a argila comprime perto de meio metro. Um projeto real levaria a fundação até uma camada firme.'
            : 'O recalque passa de 60 cm. É por isso que prédios altos sobre argila mole se apoiam em estacas.',
  };
}
/** Talude: FS de talude infinito (tan 32° / tan β). O desenho mostra uma ruptura circular, só para ilustrar. */
export function fTalude(b) {
  const r = b * Math.PI / 180, fs = Math.tan(32 * Math.PI / 180) / Math.tan(r), H = 330 * Math.sin(r), xt = 480 - 330 * Math.cos(r), yc = 360 - H;
  const xc = Math.min(596, 480 + 26 + .32 * H), ox = xt + .3 * (xc - xt);
  const oy = ((xc - ox) ** 2 + yc * yc - (xt - ox) ** 2 - 360 * 360) / (2 * (yc - 360)) - 0, R = Math.hypot(xt - ox, 360 - oy);
  const f = n => n.toFixed(1), fsT = fs >= 10 ? '> 10' : vg(fs, 2), rompe = fs < 0.995, perto = fs < 1.2;
  const sev = Math.max(.35, Math.min(1, (1 - fs) / .5)), L = 480 - xt;
  const aT = Math.atan2(360 - oy, xt - ox), aC = Math.atan2(yc - oy, xc - ox), P = u => { const a = aC + (aT - aC) * u; return [ox + R * Math.cos(a), oy + R * Math.sin(a)]; };
  const S = P(.09 + .1 * sev), dx = L * .2 * sev + 12, cx2 = 480 - dx, cy2 = S[1] - 6 - 8 * sev;
  const sp = Math.min(xt - 12, L * .38 * sev + 26), bh = H * .1 * sev + 12, ex = xt - sp;
  const intacta = 'M' + f(xt) + ' 360L480 ' + f(yc) + 'H' + f(xc) + 'A' + f(R) + ' ' + f(R) + ' 0 0 1 ' + f(xt) + ' 360Z';
  const topo = 'M' + f(S[0]) + ' ' + f(S[1]) + 'Q' + f((S[0] + cx2) / 2) + ' ' + f(Math.min(S[1], cy2) - 10) + ' ' + f(cx2) + ' ' + f(cy2) +
    'C' + f(cx2 - L * .35) + ' ' + f(cy2 + (360 - cy2) * .35) + ' ' + f(xt + 10) + ' ' + f(360 - bh * 1.3) + ' ' + f(xt - sp * .35) + ' ' + f(360 - bh) +
    'Q' + f(ex + sp * .12) + ' ' + f(360 - bh * .6) + ' ' + f(ex) + ' 360';
  const caida = topo + 'H' + f(xt) + 'A' + f(R) + ' ' + f(R) + ' 0 0 0 ' + f(S[0]) + ' ' + f(S[1]) + 'Z';
  const arcoR = 'M' + f(xt) + ' 360A' + f(R) + ' ' + f(R) + ' 0 0 0 ' + f(xc) + ' ' + f(yc);
  let fend = '';
  if (perto && !rompe) { const k = 14 + (1.2 - fs) * 90, x0 = xc - 8; fend = 'M' + f(x0 - 7) + ' ' + f(yc - 2) + 'L' + f(x0 - 1) + ' ' + f(yc + k * .5) + 'L' + f(x0 + 1) + ' ' + f(yc + k) + 'L' + f(x0 + 4) + ' ' + f(yc + k * .45) + 'L' + f(x0 + 8) + ' ' + f(yc - 2) + 'Z'; }
  const cam = 'M' + f(xt + L * .35) + ' ' + f(360 - H * .35) + 'Q' + f(ox + R * .25) + ' ' + f(oy + R * .78) + ' ' + f(xc - (xc - 480) * .35 - 8) + ' ' + f(yc + 14);
  return { v: b, vt: b + '°',
    solo: 'M0 360H' + f(xt) + 'A' + f(R) + ' ' + f(R) + ' 0 0 0 ' + f(xc) + ' ' + f(yc) + 'H620V420H0Z',
    grama: 'M0 360H' + f(rompe ? ex : xt) + 'M' + f(xc) + ' ' + f(yc) + 'H620',
    massa: rompe ? caida : intacta, gramaM: rompe ? topo : 'M' + f(xt) + ' 360L480 ' + f(yc) + 'H' + f(xc),
    camadas: rompe ? 'M' + f(xt + L * .3 - dx * .7) + ' ' + f(360 - H * .3 + (cy2 - yc) * .5) + 'Q' + f(ox + R * .2 - dx * .5) + ' ' + f(oy + R * .74 + (cy2 - yc) * .2) + ' ' + f(S[0] - 18) + ' ' + f(S[1] + 18) : cam,
    orig: 'M' + f(xt) + ' 360L480 ' + f(yc) + 'H' + f(xc), arcoR, fend, opO: rompe ? '1' : '0',
    opA: rompe ? '.9' : perto ? '.7' : '.28',
    gira: { '--dx': f(dx) + 'px', '--dy': f(yc - cy2) + 'px' }, cls: rompe ? 'rompe' : '',
    arco: 'M' + f(xt + 60) + ' 360A60 60 0 0 0 ' + f(xt + 60 * Math.cos(r)) + ' ' + f(360 - 60 * Math.sin(r)), xA: (xt + 70).toFixed(0), bTxt: b + '°',
    fsTxt: 'FS ' + fsT, corFS: rompe ? '#b23410' : '#14213d',
    msg: fs >= 1.5 ? 'Folga grande. O atrito entre os grãos segura a encosta com sobra.' : fs >= 1.2 ? 'Ainda fica de pé, mas a folga diminui a cada grau.' : fs >= 0.995 ? 'Perto do limite. Uma trinca se abre no topo e a superfície de ruptura começa a se formar.' : 'Rompeu. Uma massa de solo gira ao longo de uma superfície curva e se acumula no pé do talude.' };
}
export const CAP = [
  [1.2, 'Areia grossa', 13],
  [0.4, 'Areia média', 10.5],
  [0.1, 'Areia fina', 8.5],
  [0.02, 'Silte', 7],
  [0.005, 'Silte fino', 6],
  [0.002, 'Argila', 5.5],
];
export const yLog = (h) => 360 - ((Math.log10(h) + 2) / 3.5) * 300;
export function fCap(k) {
  const [D, nome, rr] = CAP[k],
    hc = 5 / D,
    hm = hc / 100,
    yA = Math.max(44, yLog(hm));
  let g = '';
  const dx = 2 * rr + 1.5,
    dy = dx * 0.88;
  for (let j = 0, y = 380 - rr; y > 40 - rr; j++, y -= dy)
    for (let x = 250 + rr + (j % 2 ? dx / 2 : 0); x < 370 + rr; x += dx) g += ci(x, y, rr * (0.92 + 0.08 * Math.abs(Math.sin(x * 3.1 + y))));
  let mk = '';
  const rot = [];
  [
    [0.01, '1 cm'],
    [0.1, '10 cm'],
    [1, '1 m'],
    [10, '10 m'],
  ].forEach(([h, t]) => {
    const y = yLog(h);
    mk += 'M420 ' + y.toFixed(1) + 'H436';
    rot.push({ y: (y + 6).toFixed(1), t });
  });
  const ht = hc < 100 ? Math.round(hc) + ' cm' : vg(hm, hm < 10 ? 1 : 0) + ' m';
  const MSG = [
    'Em areia grossa os vazios são largos e a água sobe só uns ' + ht + '.',
    'Na areia média a água sobe cerca de ' + ht + ' acima do lençol.',
    'A areia fina já puxa a água até uns ' + ht + ' acima do lençol.',
    'No silte a água sobe perto de ' + ht + '. O solo acima do lençol fica úmido mesmo sem chuva.',
    'Com grãos ainda menores, a conta passa de 10 m, mas a água leva muito tempo para chegar lá.',
    'Na argila a conta chega a ' + ht + '. Na prática a subida é muito lenta, e o número serve só como ordem de grandeza.',
  ];
  return { v: k, vt: nome + ', ' + vg(D, D < 0.01 ? 3 : D < 0.1 ? 2 : 1) + ' mm', yA: yA.toFixed(1), graos: g, marcas: mk, rot, msg: MSG[k] };
}
export function fPeso(z) {
  const sv = 18 * z,
    n = Math.round(sv / 15),
    y = 50 + (z * 350) / 30;
  let c = '',
    w = '';
  for (let i = 0; i < n; i++) {
    const col = i % 4,
      row = Math.floor(i / 4),
      x = 384 + col * 56,
      yy = 384 - row * 36;
    c += 'M' + x + ' ' + (yy - 10) + 'h46v12h-46ZM' + (x + 9) + ' ' + (yy - 10) + 'l5-9h18l5 9Z';
    w += ci(x + 11, yy + 3, 5) + ci(x + 35, yy + 3, 5);
  }
  return {
    v: z,
    vt: z + ' m',
    y: y.toFixed(1),
    hC: (y - 50).toFixed(1),
    yT: (Math.max(y, 74) + 7).toFixed(1),
    sTxt: sv + ' kPa',
    carros: c,
    rodas: w,
    nTxt: n === 0 ? 'nenhum carro' : n === 1 ? '1 carro por m²' : n + ' carros por m²',
    msg:
      z === 0
        ? 'Na superfície não há solo por cima, e a tensão vertical é zero.'
        : 'A ' +
          z +
          ' m de profundidade, o solo de cima pesa ' +
          sv +
          ' kPa. É como empilhar ' +
          (n === 1 ? 'um carro' : n + ' carros') +
          ' sobre cada metro quadrado.',
  };
}
export const AB = [4.8, 2.0, 1.2, 0.6, 0.42, 0.25, 0.15, 0.075];
export const NUM = [4, 10, 16, 30, 40, 60, 100, 200];
export const PP = [96, 85, 74, 58, 49, 35, 22, 12];
export const QT = [2, 6, 5, 8, 5, 7, 6, 5, 6];
export const RG = [16, 13, 11, 9, 8, 7, 6, 5, 4];
export function empilha(lst, x0, x1, yb) {
  let p = '',
    l = '',
    x = x0,
    y = yb,
    hm = 0;
  lst.forEach((r, i) => {
    if (x + 2 * r > x1) {
      x = x0 + (i % 3) * 3;
      y -= hm + 1;
      hm = 0;
    }
    p += bl(x + r, y - r, r, i * 0.7);
    l += bl(x + r - r * 0.3, y - r - r * 0.3, r * 0.3, i * 0.7);
    x += 2 * r + 2;
    hm = Math.max(hm, 2 * r);
  });
  return [p, l];
}
export function fPeneira(k) {
  const fica = [],
    passa = [];
  QT.forEach((q, c) => {
    for (let i = 0; i < q; i++) (c <= k ? fica : passa).push(RG[c]);
  });
  const [pf, lf] = empilha(fica, 196, 424, 228),
    [pp] = empilha(passa, 208, 412, 384);
  const gap = [13, 10, 9, 7, 6, 5, 4, 3][k];
  let ch = '';
  for (let i = 0; i < 5; i++) ch += ci(230 + i * 40, 262 + (i % 2) * 14, RG[Math.min(8, k + 1)] * 0.6);
  return {
    v: k,
    vt: vg(AB[k], AB[k] < 0.1 ? 3 : AB[k] < 1 ? 2 : 1) + ' mm, peneira nº ' + NUM[k],
    fica: pf,
    luz: lf,
    passa: pp,
    chuva: ch,
    malha: '3 ' + gap,
    pTxt: PP[k] + '% passa',
    msg:
      k === 0
        ? 'Na peneira nº 4 quase tudo passa. Só o pedregulho fica retido em cima.'
        : k === 7
          ? 'Na nº 200 só passam silte e argila. Nesta amostra, ' + PP[k] + '% do peso.'
          : 'Passam ' + PP[k] + '% do peso da amostra. Os grãos maiores que a abertura ficam na tela.',
  };
}
export const MEMO = {};
export const mm = (f, k) => {
  const c = f.name + k;
  return MEMO[c] || (MEMO[c] = f(k));
};
