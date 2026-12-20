import { copia, fd, fm, lim, num, pc, tem } from './comum.js';

export const linhaA = (ll) => 0.73 * (ll - 20);
export const GROSSO = [
  ['2"', 50],
  ['1 1/2"', 38],
  ['1"', 25],
  ['3/4"', 19],
  ['3/8"', 9.5],
  ['nº 4', 4.8],
  ['nº 10', 2],
];
export const FINO = [
  ['nº 16', 1.2],
  ['nº 30', 0.6],
  ['nº 40', 0.42],
  ['nº 60', 0.25],
  ['nº 100', 0.15],
  ['nº 200', 0.075],
];
export const FRAC = [
  ['ar', 'Argila', 0, 0.002, '#7a68e0'],
  ['si', 'Silte', 0.002, 0.06, '#3b9be0'],
  ['af', 'Areia fina', 0.06, 0.2, '#ffdf8f'],
  ['am', 'Areia média', 0.2, 0.6, '#ffc83d'],
  ['ag', 'Areia grossa', 0.6, 2, '#ff8a5c'],
  ['pd', 'Pedregulho', 2, 60, '#c9421a'],
];
// passante num diâmetro, pela curva (interpolação em escala log)
export function passa(pts, d) {
  const p = pts.filter((q) => q.d > 0).sort((a, b) => b.d - a.d);
  if (!p.length) return null;
  if (d >= p[0].d) return 100;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i],
      b = p[i + 1];
    if (d <= a.d && d >= b.d) {
      const f = (Math.log10(a.d) - Math.log10(d)) / (Math.log10(a.d) - Math.log10(b.d));
      return a.p + (b.p - a.p) * f;
    }
  }
  return null;
}
// diâmetro em que passa P%
export function diam(pts, P) {
  const p = pts.filter((q) => q.d > 0).sort((a, b) => b.d - a.d);
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i],
      b = p[i + 1];
    if (P <= a.p && P >= b.p && a.p !== b.p) {
      const f = (a.p - P) / (a.p - b.p);
      return 10 ** (Math.log10(a.d) - f * (Math.log10(a.d) - Math.log10(b.d)));
    }
  }
  return null;
}
export const EQ0 = {
  nome: '',
  x1: '1,000',
  y1: '16,3',
  x2: '1,030',
  y2: '8,4',
  dv: '',
  dh: '',
  vd: '',
  men: '',
  modo: 'fixo',
  ld: '1,0010',
  cal: [
    { T: '', L: '' },
    { T: '', L: '' },
    { T: '', L: '' },
    { T: '', L: '' },
  ],
};
// Ld numa temperatura: reta entre os dois pontos de calibração vizinhos
export const ldEm = (e, T) => {
  if (e.modo !== 'temp') return num(e.ld);
  const p = e.cal
    .map((c) => [num(c.T), num(c.L)])
    .filter((c) => tem(c[0]) && tem(c[1]))
    .sort((a, b) => a[0] - b[0]);
  if (p.length < 2 || !tem(T)) return null;
  let k = p.findIndex((c) => c[0] >= T);
  k = k < 0 ? p.length - 1 : Math.max(1, k);
  const a = p[k - 1],
    b = p[k];
  return a[1] + ((b[1] - a[1]) * (T - a[0])) / (b[0] - a[0]);
};
// calibração do par densímetro e proveta
export function equip(e) {
  const x1 = num(e.x1),
    y1 = num(e.y1),
    x2 = num(e.x2),
    y2 = num(e.y2),
    dv = num(e.dv),
    dh = num(e.dh),
    vd = num(e.vd),
    men = num(e.men);
  const okA = tem(x1) && tem(y1) && tem(x2) && tem(y2) && x1 !== x2 && y1 !== y2,
    A = tem(dv) && tem(dh) && dh > 0 ? dv / dh : null,
    cor = A && tem(vd) ? vd / (2 * A) : 0;
  return {
    ok: okA && (e.modo === 'temp' ? ldEm(e, 20) !== null : tem(num(e.ld))),
    okA,
    A,
    cor,
    men: tem(men) ? men : 0,
    alt: (L, t) => y1 + ((y2 - y1) * (L - x1)) / (x2 - x1) - (t > 2 ? cor : 0),
  };
}
export const tempoTxt = (t) =>
  !tem(t)
    ? ''
    : t < 1
      ? fm(t * 60, 0) + ' s'
      : t < 60
        ? String(t).replace('.', ',') + ' min'
        : String(Math.round(t / 6) / 10).replace('.', ',') + ' h';
export const eta = (T) => 2.414e-5 * 10 ** (247.8 / (T + 133.15));
// ensaio completo: peneiramento grosso, fino e sedimentação (NBR 7181)
export function completa(c) {
  const hw = num(c.h),
    w = tem(hw) ? hw / 100 : 0,
    M0 = num(c.mt),
    m0 = num(c.ms),
    err = {},
    av = [];
  // só o que passa na nº 10 leva a correção da umidade: Ms = (Mt − Mg) / (1 + h) + Mg
  const Mg = c.g.reduce((a, x) => a + (tem(num(x)) ? num(x) : 0), 0),
    Mt = tem(M0) ? (M0 - Mg) / (1 + w) + Mg : M0,
    Ms = tem(m0) ? m0 / (1 + w) : m0;
  const okT = tem(Mt) && Mt > 0,
    okS = tem(Ms) && Ms > 0;
  if (c.mt !== '' && !okT) err.mt = 'Use um número maior que zero';
  if (c.ms !== '' && !okS) err.ms = 'Use um número maior que zero';
  let ac = 0;
  const G = GROSSO.map(([n, d], i) => {
    const m = num(c.g[i]);
    const ruim = m === null ? false : isNaN(m);
    if (tem(m)) ac += m;
    const P = okT ? ((Mt - ac) / Mt) * 100 : null;
    return { n, d, m, ruim, ac: okT ? (ac / Mt) * 100 : null, P };
  });
  const N = okT ? G[G.length - 1].P : null;
  if (okT && ac > Mt + 1e-9) av.push('As massas retidas nas peneiras grossas passam da massa total.');
  let af = 0;
  const F = FINO.map(([n, d], i) => {
    const m = num(c.f[i]);
    const ruim = m === null ? false : isNaN(m);
    if (tem(m)) af += m;
    const P = okS && N !== null ? (N * (Ms - af)) / Ms : null;
    return { n, d, m, ruim, ac: okS && N !== null ? 100 - P : null, P };
  });
  if (okS && af > Ms + 1e-9) av.push('As massas retidas nas peneiras finas passam da massa da amostra parcial.');
  const Gs = num(c.gs),
    E = equip(c.eq),
    okSed = !c.semSed && tem(Gs) && Gs > 1 && E.ok && okS && N !== null;
  const S = (c.sed || []).map((r) => {
    const t = num(r.t),
      T = num(r.T),
      L = num(r.L),
      Ld = tem(T) ? ldEm(c.eq, T) : null;
    const ok = okSed && tem(t) && t > 0 && tem(T) && tem(L) && Ld !== null && L + E.men > Ld;
    if (!ok) return { t, T, L, ok: false, ruim: [r.t, r.T, r.L].some((v) => v !== '' && isNaN(num(v))) };
    const a = E.alt(L, t),
      d = Math.sqrt((18 * eta(T) * (a / 100)) / ((Gs - 1) * 1000 * 9.81 * t * 60)) * 1000,
      P = (((N * Gs) / (Gs - 1)) * 1000 * (L + E.men - Ld)) / Ms;
    return { t, T, L, Ld, ok: true, a, eta: eta(T), d, P };
  });
  const pts = [];
  if (okT) {
    pts.push(...G.filter((r) => r.P !== null).map((r) => ({ d: r.d, p: r.P, k: 'p' })));
  }
  if (okT && okS) pts.push(...F.filter((r) => r.P !== null).map((r) => ({ d: r.d, p: r.P, k: 'p' })));
  if (okSed) pts.push(...S.filter((r) => r.ok).map((r) => ({ d: r.d, p: r.P, k: 's' })));
  const curva = pts.slice().sort((a, b) => b.d - a.d);
  const temCurva = okT && okS && curva.length > 3;
  const P4 = temCurva ? passa(curva, 4.8) : null,
    P10 = temCurva ? passa(curva, 2) : null,
    P40 = temCurva ? passa(curva, 0.42) : null,
    P200 = temCurva ? passa(curva, 0.075) : null;
  const D = temCurva ? { d10: diam(curva, 10), d30: diam(curva, 30), d60: diam(curva, 60) } : {};
  const fr = {};
  if (temCurva) {
    const pp = (d) => passa(curva, d);
    const b = [60, 2, 0.6, 0.2, 0.06, 0.002].map(pp);
    if (b.every((x) => x !== null)) {
      fr.pd = b[0] - b[1];
      fr.ag = b[1] - b[2];
      fr.am = b[2] - b[3];
      fr.af = b[3] - b[4];
      fr.si = b[4] - b[5];
      fr.ar = b[5];
    } else if (b.slice(0, 4).every((x) => x !== null)) {
      fr.pd = b[0] - b[1];
      fr.ag = b[1] - b[2];
      fr.am = b[2] - b[3];
      const p75 = P200;
      fr.af = b[3] - p75;
      fr.fi = p75;
    }
  }
  return { E, G, F, S, N, curva, temCurva, okSed, P4, P10, P40, P200, D, fr, av, err, Mt, Ms };
}
export function finos(LL, IP, np) {
  if (np || IP < 4 || IP < linhaA(LL)) return 'M';
  return IP > 7 ? 'C' : 'CM';
}
export const NOMES = {
  GW: 'Pedregulho bem graduado',
  GP: 'Pedregulho mal graduado',
  GM: 'Pedregulho siltoso',
  GC: 'Pedregulho argiloso',
  'GC-GM': 'Pedregulho silto-argiloso',
  SW: 'Areia bem graduada',
  SP: 'Areia mal graduada',
  SM: 'Areia siltosa',
  SC: 'Areia argilosa',
  'SC-SM': 'Areia silto-argilosa',
  ML: 'Silte de baixa compressibilidade',
  CL: 'Argila de baixa compressibilidade',
  'CL-ML': 'Argila siltosa de baixa compressibilidade',
  MH: 'Silte de alta compressibilidade',
  CH: 'Argila de alta compressibilidade',
};
export const nomeU = (c) => NOMES[c] || (c.includes('-') ? NOMES[c.split('-')[0]] + (c.endsWith('M') ? ' com silte' : ' com argila') : c);
// SUCS (USCS). F: passa na nº 200; G e S: % de pedregulho e de areia
export function uscs(o) {
  const { F, G, S, Cu, Cc, LL, IP, np } = o,
    passos = [],
    temL = np || (tem(LL) && tem(IP));
  if (!tem(F)) return { falta: 'Preencha quanto passa na peneira nº 200.', passos };
  if (F >= 50) {
    passos.push(['Passa na nº 200', fm(F, 0) + '%: metade ou mais. Solo fino.']);
    if (!temL) return { falta: 'Para solo fino, preencha LL e LP.', passos };
    if (np) {
      passos.push(['Plasticidade', 'Não plástico: fica abaixo da linha A.']);
      return { cod: 'ML', passos };
    }
    const A = linhaA(LL),
      acima = IP >= A,
      alto = LL >= 50;
    passos.push([
      'Limite de liquidez',
      'LL ' + fm(LL, 0) + (alto ? ': 50 ou mais. Alta compressibilidade, H.' : ': abaixo de 50. Baixa compressibilidade, L.'),
    ]);
    passos.push(['IP e linha A', 'IP ' + fm(IP, 0) + (acima ? ' acima' : ' abaixo') + ' da linha A, que ali vale ' + fm(Math.max(A, 0), 1) + '.']);
    const cod = alto ? (acima ? 'CH' : 'MH') : acima ? (IP > 7 ? 'CL' : IP >= 4 ? 'CL-ML' : 'ML') : 'ML';
    return { cod, passos };
  }
  passos.push(['Passa na nº 200', fm(F, 0) + '%: menos da metade. Solo grosso.']);
  if (!tem(G) || !tem(S)) return { falta: 'Preencha as frações de pedregulho e areia.', passos };
  const L = G > S ? 'G' : 'S';
  passos.push([
    'Pedregulho e areia',
    fm(G, 0) + '% de pedregulho e ' + fm(S, 0) + '% de areia. ' + (L === 'G' ? 'Mais pedregulho, G.' : 'Mais areia, S.'),
  ]);
  const grad = () => {
    if (!tem(Cu) || !tem(Cc)) return null;
    const bem = (L === 'G' ? Cu >= 4 : Cu >= 6) && Cc >= 1 && Cc <= 3;
    passos.push(['Graduação', 'Cu ' + fm(Cu, 1) + ' e Cc ' + fm(Cc, 2) + (bem ? ': bem graduado, W.' : ': mal graduado, P.')]);
    return bem ? 'W' : 'P';
  };
  const fin = () => {
    const f = finos(LL, IP, np);
    passos.push([
      'Finos',
      np
        ? 'Não plásticos: silte, M.'
        : 'IP ' +
          fm(IP, 0) +
          (f === 'M'
            ? ' abaixo da linha A ou menor que 4: silte, M.'
            : f === 'C'
              ? ' acima da linha A e maior que 7: argila, C.'
              : ' entre 4 e 7, acima da linha A: silte e argila.'),
    ]);
    return f;
  };
  if (F < 5) {
    const g = grad();
    if (!g) return { falta: 'Com menos de 5% de finos, preencha D10, D30 e D60.', passos };
    return { cod: L + g, passos };
  }
  if (F > 12) {
    if (!temL) return { falta: 'Com mais de 12% de finos, preencha LL e LP.', passos };
    const f = fin();
    return { cod: f === 'CM' ? L + 'C-' + L + 'M' : L + f, passos };
  }
  passos.push(['Entre 5% e 12% de finos', 'Leva dois símbolos.']);
  const g = grad();
  if (!g) return { falta: 'Preencha D10, D30 e D60.', passos };
  if (!temL) return { falta: 'Preencha LL e LP.', passos };
  const f = fin();
  return { cod: L + g + '-' + L + (f === 'M' ? 'M' : 'C'), passos };
}
// HRB (AASHTO)
export const DESC_H = {
  'A-1-a': 'Fragmentos de pedra, pedregulho e areia',
  'A-1-b': 'Fragmentos de pedra, pedregulho e areia',
  'A-3': 'Areia fina',
  'A-2-4': 'Pedregulho e areia siltosos ou argilosos',
  'A-2-5': 'Pedregulho e areia siltosos ou argilosos',
  'A-2-6': 'Pedregulho e areia siltosos ou argilosos',
  'A-2-7': 'Pedregulho e areia siltosos ou argilosos',
  'A-4': 'Solo siltoso',
  'A-5': 'Solo siltoso',
  'A-6': 'Solo argiloso',
  'A-7-5': 'Solo argiloso',
  'A-7-6': 'Solo argiloso',
};
export function hrb(o) {
  const { P10, P40, P200, LL, IP, np } = o,
    passos = [],
    temL = np || (tem(LL) && tem(IP));
  if (!tem(P200)) return { falta: 'Preencha quanto passa na peneira nº 200.', passos };
  const ip = np ? 0 : IP,
    ll = np ? 0 : LL;
  let cod;
  const grupoLI = (pre) => {
    const c = ll > 40,
      d = ip > 10;
    passos.push([
      'LL e IP',
      (np ? 'Não plástico' : 'LL ' + fm(ll, 0) + ' e IP ' + fm(ip, 0)) +
        ': LL ' +
        (c ? 'acima de' : 'até') +
        ' 40 e IP ' +
        (d ? 'acima de' : 'até') +
        ' 10.',
    ]);
    return pre ? 'A-2-' + (c ? (d ? '7' : '5') : d ? '6' : '4') : c ? (d ? 'A-7' : 'A-5') : d ? 'A-6' : 'A-4';
  };
  if (P200 <= 35) {
    passos.push(['Passa na nº 200', fm(P200, 0) + '%: até 35%. Material granular.']);
    if (!tem(P40)) return { falta: 'Preencha quanto passa na peneira nº 40.', passos };
    if (tem(P10) && P10 <= 50 && P40 <= 30 && P200 <= 15 && ip <= 6 && temL) {
      passos.push(['Peneiras nº 10, 40 e 200', fm(P10, 0) + '%, ' + fm(P40, 0) + '% e ' + fm(P200, 0) + '%: dentro dos limites do A-1-a.']);
      cod = 'A-1-a';
    } else if (P40 <= 50 && P200 <= 25 && ip <= 6 && temL) {
      passos.push(['Peneiras nº 40 e 200', fm(P40, 0) + '% e ' + fm(P200, 0) + '%: dentro dos limites do A-1-b.']);
      cod = 'A-1-b';
    } else if (P40 > 50 && P200 <= 10 && np) {
      passos.push(['Areia fina sem plasticidade', 'Mais de 50% passa na nº 40 e até 10% na nº 200.']);
      cod = 'A-3';
    } else {
      if (!temL) return { falta: 'Preencha LL e LP.', passos };
      cod = grupoLI(true);
    }
  } else {
    passos.push(['Passa na nº 200', fm(P200, 0) + '%: mais de 35%. Material silto-argiloso.']);
    if (!temL) return { falta: 'Preencha LL e LP.', passos };
    cod = grupoLI(false);
    if (cod === 'A-7') {
      const lim30 = ll - 30;
      cod = ip <= lim30 ? 'A-7-5' : 'A-7-6';
      passos.push(['IP comparado com LL − 30', fm(ip, 0) + (ip <= lim30 ? ' até ' : ' acima de ') + fm(lim30, 0) + ': ' + cod + '.']);
    }
  }
  const a = lim(P200 - 35, 0, 40),
    b = lim(P200 - 15, 0, 40),
    c = lim(ll - 40, 0, 20),
    d = lim(ip - 10, 0, 20);
  let ig = 0,
    igT;
  if (/^A-(1|3)/.test(cod) || cod === 'A-2-4' || cod === 'A-2-5') igT = 'Zero para este grupo.';
  else if (cod === 'A-2-6' || cod === 'A-2-7') {
    ig = 0.01 * b * d;
    igT = '0,01 · ' + fm(b, 0) + ' · ' + fm(d, 0) + ' = ' + fm(ig, 1);
  } else {
    ig = 0.2 * a + 0.005 * a * c + 0.01 * b * d;
    igT = '0,2 · ' + fm(a, 0) + ' + 0,005 · ' + fm(a, 0) + ' · ' + fm(c, 0) + ' + 0,01 · ' + fm(b, 0) + ' · ' + fm(d, 0) + ' = ' + fm(ig, 1);
  }
  const IG = Math.round(ig);
  passos.push(['Índice de grupo', igT + (igT.startsWith('Zero') ? '' : ', em número inteiro ' + IG + '.')]);
  const bom = /^A-(1|2|3)/.test(cod);
  return { cod, IG, igx: ig, passos, sub: bom ? 'Excelente a bom como subleito' : 'Regular a mau como subleito', bom };
}
export function grad(Cu, Cc) {
  if (!tem(Cu) || !tem(Cc)) return null;
  return (
    (Cu < 5 ? 'Muito uniforme' : Cu <= 15 ? 'Uniformidade média' : 'Desuniforme') +
    (Cc >= 1 && Cc <= 3 ? ', curva bem graduada' : ', curva mal graduada')
  );
}
export const EX = {
  sc: {
    nome: 'Areia argilosa',
    txt: 'Vermelha, de encosta, com bastante argila. Plasticidade média.',
    cor: '#b5623a',
    s: { pd: '5', ag: '15', am: '25', af: '16', si: '13', ar: '26', p10: '95', p40: '72', p200: '40', d10: '', d30: '0,0086', d60: '0,25' },
    l: { ll: '45', lp: '22', np: false },
    c: {
      mt: '1500,0',
      ms: '100,00',
      g: ['0,0', '0,0', '0,0', '0,0', '22,5', '22,5', '30,0'],
      f: ['6,32', '9,47', '8,42', '12,63', '12,63', '8,42'],
      gs: '2,65',
      sed: [
        { t: '0,5', T: '25,0', L: '1,0258' },
        { t: '1', T: '25,0', L: '1,0246' },
        { t: '2', T: '25,0', L: '1,0237' },
        { t: '4', T: '25,0', L: '1,0227' },
        { t: '8', T: '25,2', L: '1,0219' },
        { t: '15', T: '25,4', L: '1,0212' },
        { t: '30', T: '25,6', L: '1,0204' },
        { t: '60', T: '25,8', L: '1,0196' },
        { t: '120', T: '26,0', L: '1,0188' },
        { t: '240', T: '26,2', L: '1,0181' },
        { t: '480', T: '25,4', L: '1,0174' },
        { t: '1440', T: '24,8', L: '1,0159' },
      ],
      semSed: false,
      eq: {
        nome: 'Densímetro do laboratório',
        x1: '1,000',
        y1: '16,3',
        x2: '1,030',
        y2: '8,4',
        dv: '',
        dh: '',
        vd: '',
        men: '',
        modo: 'fixo',
        ld: '1,0010',
        cal: [
          { T: '', L: '' },
          { T: '', L: '' },
          { T: '', L: '' },
          { T: '', L: '' },
        ],
      },
      h: '',
      hi: '08:00',
    },
  },
  ml: {
    nome: 'Silte de baixa plasticidade',
    txt: 'Fino, de várzea, quase sem plasticidade.',
    cor: '#a89a7c',
    s: { pd: '0', ag: '2', am: '5', af: '23', si: '55', ar: '15', p10: '100', p40: '97', p200: '70', d10: '0,001', d30: '0,012', d60: '0,045' },
    l: { ll: '35', lp: '30', np: false },
    c: {
      mt: '1000,0',
      ms: '70,00',
      g: ['0,0', '0,0', '0,0', '0,0', '0,0', '0,0', '0,0'],
      f: ['0,35', '0,35', '0,70', '2,10', '4,90', '11,20'],
      gs: '2,70',
      sed: [
        { t: '0,5', T: '25,0', L: '1,0289' },
        { t: '1', T: '25,0', L: '1,0257' },
        { t: '2', T: '25,0', L: '1,0225' },
        { t: '4', T: '25,0', L: '1,0192' },
        { t: '8', T: '25,2', L: '1,0166' },
        { t: '15', T: '25,4', L: '1,0144' },
        { t: '30', T: '25,6', L: '1,0124' },
        { t: '60', T: '25,8', L: '1,0107' },
        { t: '120', T: '26,0', L: '1,0093' },
        { t: '240', T: '26,2', L: '1,0084' },
        { t: '480', T: '25,4', L: '1,0074' },
        { t: '1440', T: '24,8', L: '1,0060' },
      ],
      semSed: false,
      eq: {
        nome: 'Densímetro do laboratório',
        x1: '1,000',
        y1: '16,3',
        x2: '1,030',
        y2: '8,4',
        dv: '',
        dh: '',
        vd: '',
        men: '',
        modo: 'fixo',
        ld: '1,0010',
        cal: [
          { T: '', L: '' },
          { T: '', L: '' },
          { T: '', L: '' },
          { T: '', L: '' },
        ],
      },
      h: '',
      hi: '08:00',
    },
  },
  gp: {
    nome: 'Pedregulho arenoso',
    txt: 'Cascalho de rio com pouca areia fina. Não plástico.',
    cor: '#8a8f99',
    s: { pd: '62', ag: '18', am: '12', af: '5', si: '2', ar: '1', p10: '38', p40: '14', p200: '3', d10: '0,3', d30: '1,2', d60: '12' },
    l: { ll: '', lp: '', np: true },
    c: {
      mt: '5000,0',
      ms: '200,00',
      g: ['0,0', '400,0', '700,0', '500,0', '800,0', '400,0', '300,0'],
      f: ['36,84', '47,37', '31,58', '36,84', '21,05', '10,53'],
      gs: '2,65',
      sed: [
        { t: '0,5', T: '', L: '' },
        { t: '1', T: '', L: '' },
        { t: '2', T: '', L: '' },
        { t: '4', T: '', L: '' },
        { t: '8', T: '', L: '' },
        { t: '15', T: '', L: '' },
        { t: '30', T: '', L: '' },
        { t: '60', T: '', L: '' },
      ],
      semSed: true,
      eq: {
        nome: 'Densímetro do laboratório',
        x1: '1,000',
        y1: '16,3',
        x2: '1,030',
        y2: '8,4',
        dv: '',
        dh: '',
        vd: '',
        men: '',
        modo: 'fixo',
        ld: '1,0010',
        cal: [
          { T: '', L: '' },
          { T: '', L: '' },
          { T: '', L: '' },
          { T: '', L: '' },
        ],
      },
      h: '',
      hi: '08:00',
    },
  },
  zb: {
    nome: 'Amostra 01 do laboratório',
    txt: 'Areia de laboratório, com peneiramento e sedimentação completos. Sem LL e LP.',
    cor: '#c8a06a',
    s: { pd: '', ag: '', am: '', af: '', si: '', ar: '', p10: '', p40: '', p200: '', d10: '', d30: '', d60: '' },
    l: { ll: '', lp: '', np: false },
    c: {
      mt: '13850',
      h: '0,13',
      ms: '120,00',
      hi: '08:00',
      g: ['0', '0', '44,51', '0', '16,17', '58,69', '512,20'],
      f: ['4,557', '27,699', '18,407', '23,030', '15,498', '18,687'],
      gs: '2,377',
      eq: {
        nome: 'Densímetro 1915610, proveta Uniglass',
        x1: '0,995',
        y1: '17,425',
        x2: '1,050',
        y2: '8,345',
        dv: '100',
        dh: '3,22',
        vd: '43,02',
        men: '0,0012',
        modo: 'temp',
        ld: '',
        cal: [
          { T: '11', L: '1,0050' },
          { T: '22,2', L: '1,0037' },
          { T: '32,7', L: '1,0000' },
          { T: '39,7', L: '0,9975' },
        ],
      },
      sed: [
        { t: '0,5', T: '28,2', L: '1,0070' },
        { t: '1', T: '28,2', L: '1,0069' },
        { t: '2', T: '28,1', L: '1,0068' },
        { t: '4', T: '28,0', L: '1,0066' },
        { t: '8', T: '27,9', L: '1,0064' },
        { t: '15', T: '27,8', L: '1,0062' },
        { t: '30', T: '27,7', L: '1,0059' },
        { t: '60', T: '27,5', L: '1,0056' },
        { t: '120', T: '27,0', L: '1,0052' },
        { t: '240', T: '26,5', L: '1,0047' },
        { t: '480', T: '26,0', L: '1,0043' },
        { t: '1440', T: '25,5', L: '1,0037' },
      ],
      semSed: false,
    },
  },
};
export const TEMPOS = ['0,5', '1', '2', '4', '8', '15', '30', '60', '120', '240', '480', '1440'];
export const VAZIO = {
  s: { pd: '', ag: '', am: '', af: '', si: '', ar: '', p10: '', p40: '', p200: '', d10: '', d30: '', d60: '' },
  l: { ll: '', lp: '', np: false },
  c: {
    mt: '',
    ms: '',
    g: GROSSO.map(() => ''),
    f: FINO.map(() => ''),
    gs: '',
    h: '',
    hi: '08:00',
    eq: copia(EQ0),
    sed: TEMPOS.map((t) => ({ t, T: '', L: '' })),
    semSed: false,
  },
};
export function inicio(p) {
  const e = p.exemplo || 'sc',
    b = copia(e === 'nada' ? VAZIO : EX[e] || EX.sc);
  return {
    modo: p.modo === 'completa' ? 'completa' : 'simples',
    etapa: p.etapa || 'pen',
    s: b.s,
    l: b.l,
    c: b.c,
    meus: [],
    nomeEx: '',
    eqA: p.janela === 'equipamento',
    colou: '',
    ex: p.janela === 'exemplos',
    limpando: false,
  };
}
// ---------- gráficos
export const lx = (d) => lim(((Math.log10(d) + 3) / 5) * 100, 0, 100);
// ---------- gráficos
export const py = (p) => 100 - lim(p, 0, 100);
export const CLARA = { ar: '#7a68e0', si: '#3b9be0', af: '#ffdf8f', am: '#ffc83d', ag: '#ff8a5c', pd: '#c9421a', fi: '#5b84e0' };
export function grafCurva(curva, D, temCurva, falta) {
  const fx = FRAC.map(([k, n, a, b, c]) => {
    const x0 = lx(Math.max(a, 0.001)),
      x1 = lx(Math.min(b, 100));
    return { x: pc(x0), w: pc(x1 - x0), bg: c + '2b' };
  });
  const pts = curva.filter((q) => q.d >= 0.001 && q.d <= 100);
  const lin = pts.map((q, i) => (i ? 'L' : 'M') + lx(q.d).toFixed(2) + ' ' + py(q.p).toFixed(2)).join('');
  const dm = [],
    dl = [];
  [
    [10, D.d10],
    [30, D.d30],
    [60, D.d60],
  ].forEach(([P, d]) => {
    if (!d) return;
    const x = lx(d),
      y = py(P);
    dm.push('M0 ' + y.toFixed(2) + 'H' + x.toFixed(2) + 'V100');
    dl.push({ x: pc(x), y: pc(y), a: x > 70 ? '-100%' : '6px', t: 'D' + P + ' ' + fd(d) + ' mm' });
  });
  return {
    tem: temCurva,
    vazio: !pts.length,
    falta,
    fx,
    lin,
    dm: dm.join(''),
    dl: temCurva ? dl : [],
    grade: 'M20 0V100M40 0V100M60 0V100M80 0V100M0 20H100M0 40H100M0 60H100M0 80H100',
    pts: pts.map((q, i) => ({
      x: pc(lx(q.d)),
      y: pc(py(q.p)),
      f: q.k === 's' ? 'var(--sf)' : 'var(--rt)',
      s: q.k === 's' ? 'var(--rt)' : 'var(--sf)',
      dl: (0.15 + i * 0.04).toFixed(2) + 's',
    })),
    temS: pts.some((q) => q.k === 's'),
    tx: ['0,001', '0,01', '0,1', '1', '10', '100'].map((n, i) => ({ n, p: i * 20 + '%', a: i === 0 ? '-20%' : i === 5 ? '-80%' : '-50%' })),
    ty: [0, 20, 40, 60, 80, 100].map((v) => ({ n: String(v), p: 100 - v + '%' })),
    leg: FRAC.slice()
      .reverse()
      .map(([k, n, a, b, c]) => ({ n, c: c + '66' })),
    alt: temCurva
      ? 'Curva granulométrica com ' +
        pts.length +
        ' pontos' +
        [
          ['D10', D.d10],
          ['D30', D.d30],
          ['D60', D.d60],
        ]
          .filter((x) => x[1])
          .map((x) => ', ' + x[0] + ' de ' + fd(x[1]) + ' mm')
          .join('')
      : 'Curva granulométrica sem pontos ainda',
  };
}
export const iy = (ip) => 100 - (lim(ip, 0, 60) / 60) * 100;
export function grafCarta(LL, IP, np, falta) {
  const tem2 = !np && tem(LL) && tem(IP) && IP >= 0,
    x = lim(LL, 0, 100);
  return {
    tem: tem2,
    vazio: !tem2,
    falta: np ? 'Solo não plástico: não entra na carta.' : falta || 'Preencha LL e LP para marcar o ponto.',
    a: 'M25.48 ' + iy(4).toFixed(2) + 'L100 ' + iy(58.4).toFixed(2),
    ay: pc(iy(0.73 * 74)),
    cz: 'M10 ' + iy(4).toFixed(2) + 'H25.48L29.59 ' + iy(7).toFixed(2) + 'H10Z',
    grade: 'M20 0V100M40 0V100M60 0V100M80 0V100M0 ' + [10, 20, 30, 40, 50].map((v) => iy(v).toFixed(2)).join('H100M0 ') + 'H100',
    zl: [
      ['CL', 34, 22, '20px'],
      ['CH', 60, 50, '20px'],
      ['ML ou OL', 39, 2.6, '14px'],
      ['MH ou OH', 76, 16, '16px'],
      ['CL-ML', 17.5, 5.5, '14px'],
    ].map(([n, l, i, f]) => ({ n, x: l + '%', y: pc(iy(i)), f })),
    tx: [0, 20, 40, 60, 80, 100].map((v) => ({ n: String(v), p: v + '%' })),
    ty: [0, 10, 20, 30, 40, 50, 60].map((v) => ({ n: String(v), p: pc(iy(v)) })),
    x: tem2 ? pc(x) : '0%',
    y: tem2 ? pc(iy(IP)) : '100%',
    ta: x > 70 ? '-100%' : '10px',
    pt: tem2 ? 'LL ' + fm(LL, 0) + ', IP ' + fm(IP, 0) : '',
    alt: tem2 ? 'Carta de plasticidade com o ponto LL ' + fm(LL, 0) + ' e IP ' + fm(IP, 0) : 'Carta de plasticidade sem ponto',
  };
}
// faixa de frações: lista de {k, v}
export function faixaFr(fr) {
  const ks = ['ar', 'si', 'fi', 'af', 'am', 'ag', 'pd'].filter((k) => tem(fr[k] ?? null) && fr[k] > 0.05),
    nm = { fi: 'Silte e argila' };
  FRAC.forEach(([k, n]) => (nm[k] = n));
  const tot = ks.reduce((a, k) => a + fr[k], 0) || 1;
  return {
    fb: ks.map((k, i) => ({
      w: pc((fr[k] / tot) * 100),
      bg: CLARA[k],
      t: fr[k] / tot > 0.09 ? fm(fr[k], 0) + '%' : '',
      dl: (i * 0.07).toFixed(2) + 's',
    })),
    fl: ks
      .slice()
      .reverse()
      .map((k) => ({ n: nm[k], v: fm(fr[k], 0) + '%', bg: CLARA[k] })),
    falt: ks.map((k) => nm[k] + ' ' + fm(fr[k], 0) + '%').join(', '),
  };
}
