import { copia, fm, mn, num, passo, pc, tem } from './comum.js';

// ---------- compactação (NBR 7182): umidade, massa específica seca e parábola ajustada
export const EX = {
  normal: {
    nome: 'Energia normal, solo argiloso',
    txt: 'Aterro comum, cilindro pequeno de 981 cm³.',
    cor: '#c9421a',
    d: { v: '981', mc: '2850', gs: '2,65', gw: '10' },
    p: [
      { m: '4685', u: '118,50', s: '104,30', t: '18,20' },
      { m: '4760', u: '126,80', s: '109,50', t: '19,10' },
      { m: '4805', u: '135,20', s: '114,20', t: '17,80' },
      { m: '4780', u: '148,60', s: '122,90', t: '18,50' },
      { m: '4735', u: '155,10', s: '125,10', t: '19,00' },
    ],
  },
  mod: {
    nome: 'Energia modificada, base granular',
    txt: 'Base de pavimento, cilindro grande de 2.123 cm³.',
    cor: '#8a8f99',
    d: { v: '2123', mc: '5800', gs: '2,72', gw: '10' },
    p: [
      { m: '10450', u: '165,20', s: '158,80', t: '30,50' },
      { m: '10620', u: '178,50', s: '169,80', t: '29,80' },
      { m: '10710', u: '185,60', s: '173,90', t: '31,00' },
      { m: '10650', u: '195,40', s: '180,20', t: '30,20' },
      { m: '10540', u: '210,10', s: '191,00', t: '29,50' },
    ],
  },
  int: {
    nome: 'Energia intermediária, silte arenoso',
    txt: 'Camada final de aterro ou sub-base.',
    cor: '#ffc83d',
    d: { v: '1000', mc: '3100', gs: '2,68', gw: '10' },
    p: [
      { m: '4950', u: '110,50', s: '101,50', t: '20,00' },
      { m: '5025', u: '118,20', s: '107,20', t: '21,50' },
      { m: '5090', u: '125,80', s: '112,30', t: '20,80' },
      { m: '5115', u: '138,50', s: '121,50', t: '22,00' },
      { m: '5070', u: '145,20', s: '124,90', t: '21,20' },
      { m: '5010', u: '152,60', s: '128,80', t: '20,50' },
    ],
  },
};
export const PONTO = () => ({ m: '', u: '', s: '', t: '' });
export const VAZIO = { d: { v: '', mc: '', gs: '', gw: '10' }, p: [PONTO(), PONTO(), PONTO()] };
export function calc(D, P) {
  const V = num(D.v),
    Mc = num(D.mc),
    Gs = num(D.gs),
    gw = num(D.gw);
  const okV = tem(V) && V > 0,
    okM = tem(Mc) && Mc >= 0,
    okG = tem(Gs) && Gs > 1,
    okW = tem(gw) && gw > 0;
  const pts = P.map((r) => {
    const m = num(r.m),
      u = num(r.u),
      s = num(r.s),
      t = num(r.t),
      av = [];
    const ruim = { m: isNaN(m), u: isNaN(u), s: isNaN(s), t: isNaN(t) };
    let w = null,
      rho = null;
    if (tem(u) && tem(s) && tem(t)) {
      if (s <= t) {
        av.push('a cápsula com solo seco precisa pesar mais que a cápsula vazia');
        ruim.s = true;
      } else if (u < s) {
        av.push('o solo úmido pesa menos que o seco');
        ruim.u = true;
      } else w = ((u - s) / (s - t)) * 100;
    }
    if (tem(m) && okM && m <= Mc) {
      av.push('a massa com solo não passa da massa do cilindro');
      ruim.m = true;
    } else if (w !== null && okV && okM && tem(m)) rho = (m - Mc) / V / (1 + w / 100);
    return { m, w, rho, ruim, av, vazio: [r.m, r.u, r.s, r.t].every((x) => String(x).trim() === '') };
  });
  const ok = pts.filter((p) => p.rho !== null);
  let fit = null;
  if (ok.length >= 3) {
    // mínimos quadrados para rho = a·w² + b·w + c
    const S = (k) => ok.reduce((a, p) => a + p.w ** k, 0),
      Sy = (k) => ok.reduce((a, p) => a + p.w ** k * p.rho, 0);
    const M = [
      [S(4), S(3), S(2), Sy(2)],
      [S(3), S(2), S(1), Sy(1)],
      [S(2), S(1), ok.length, Sy(0)],
    ];
    for (let i = 0; i < 3; i++) {
      let k = i;
      for (let j = i + 1; j < 3; j++) if (Math.abs(M[j][i]) > Math.abs(M[k][i])) k = j;
      [M[i], M[k]] = [M[k], M[i]];
      for (let j = 0; j < 3; j++)
        if (j !== i) {
          const f = M[j][i] / M[i][i];
          for (let q = i; q < 4; q++) M[j][q] -= f * M[i][q];
        }
    }
    const a = M[0][3] / M[0][0],
      b = M[1][3] / M[1][1],
      c = M[2][3] / M[2][2];
    const ws = ok.map((p) => p.w),
      w0 = Math.min(...ws),
      w1 = Math.max(...ws);
    const wot = a < 0 ? -b / (2 * a) : null,
      dentro = wot !== null && wot >= w0 && wot <= w1;
    fit = { a, b, c, w0, w1, wot: dentro ? wot : null, rmax: dentro ? a * wot * wot + b * wot + c : null, semMax: !dentro };
  }
  let Sot = null;
  if (fit && fit.wot !== null && okG) {
    const e = Gs / fit.rmax - 1;
    Sot = e > 0 ? (((fit.wot / 100) * Gs) / e) * 100 : null;
  }
  return { V, Mc, Gs, gw, okV, okM, okG, okW, pts, ok, fit, Sot };
}
export const coef = (v) => mn(v.toPrecision(4).replace('.', ','));
export function grafico(R) {
  const ok = R.ok,
    f = R.fit;
  if (!ok.length)
    return {
      tem: false,
      vazio: true,
      falta: 'Preencha os dados do cilindro e os pontos para traçar a curva.',
      pts: [],
      tx: [],
      ty: [],
      grade: '',
      lin: '',
      sat: '',
      temSat: false,
      temOt: false,
      ox: '0%',
      oy: '0%',
      ol: '',
      ot: '',
      ta: '10px',
      alt: 'Curva de compactação sem pontos ainda',
      leg: [],
    };
  const ws = ok.map((p) => p.w),
    rs = ok.map((p) => p.rho);
  let xa = Math.floor(Math.min(...ws) - 2),
    xb = Math.ceil(Math.max(...ws) + 2);
  const sx = passo(xb - xa, 9);
  xa = Math.floor(xa / sx) * sx;
  xb = Math.ceil(xb / sx) * sx;
  const top = Math.max(...rs, f && f.rmax ? f.rmax : 0);
  let ya = Math.min(...rs) - 0.04,
    yb = top + 0.04;
  const sy = passo(yb - ya, 6);
  ya = Math.floor(ya / sy) * sy;
  yb = Math.ceil(yb / sy) * sy;
  const X = (w) => ((w - xa) / (xb - xa)) * 100,
    Y = (r) => 100 - ((r - ya) / (yb - ya)) * 100;
  const xv = [],
    yv = [];
  for (let v = xa; v <= xb + 1e-9; v += sx) xv.push(v);
  for (let v = ya; v <= yb + 1e-9; v += sy) yv.push(v);
  const tx = xv.map((v) => ({ n: fm(v, Number.isInteger(sx) ? 0 : 1), p: pc(X(v)) })),
    ty = yv.map((v) => ({ n: fm(v, sy < 0.05 ? 3 : 2), p: pc(Y(v)) }));
  const grade =
    xv
      .slice(1, -1)
      .map((v) => 'M' + X(v).toFixed(2) + ' 0V100')
      .join('') +
    yv
      .slice(1, -1)
      .map((v) => 'M0 ' + Y(v).toFixed(2) + 'H100')
      .join('');
  let lin = '';
  if (f) {
    const a0 = f.w0 - 1,
      a1 = f.w1 + 1,
      n = 40;
    const q = [];
    for (let i = 0; i <= n; i++) {
      const w = a0 + ((a1 - a0) * i) / n,
        r = f.a * w * w + f.b * w + f.c;
      if (r >= ya && r <= yb) q.push([X(w), Y(r)]);
    }
    lin = q.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('');
  }
  let sat = '';
  if (R.okG) {
    const q = [];
    for (let i = 0; i <= 60; i++) {
      const w = xa + ((xb - xa) * i) / 60,
        r = R.Gs / (1 + (w / 100) * R.Gs);
      q.push(r >= ya && r <= yb ? [X(w), Y(r)] : null);
    }
    let d = '',
      pen = false;
    q.forEach((p) => {
      if (!p) {
        pen = false;
        return;
      }
      d += (pen ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2);
      pen = true;
    });
    sat = d;
  }
  const temOt = !!(f && f.wot !== null),
    ox = temOt ? X(f.wot) : 0,
    oy = temOt ? Y(f.rmax) : 0;
  const leg = [
    { n: 'Pontos do ensaio', k: 'p' },
    { n: 'Parábola ajustada', k: 'l' },
  ].concat(temOt ? [{ n: 'Ponto ótimo', k: 'o' }] : [], sat ? [{ n: 'Saturação de 100%', k: 's' }] : []);
  return {
    tem: true,
    vazio: false,
    falta: '',
    tx,
    ty,
    grade,
    lin,
    sat,
    temSat: !!sat,
    temOt,
    pts: ok.map((p, i) => ({ x: pc(X(p.w)), y: pc(Y(p.rho)), dl: (0.15 + i * 0.06).toFixed(2) + 's' })),
    ox: pc(ox),
    oy: pc(oy),
    ol: temOt ? 'M' + ox.toFixed(2) + ' 100V' + oy.toFixed(2) + 'H0' : '',
    ta: ox > 62 ? '-100%' : '12px',
    ot: temOt ? fm(f.wot, 1) + '% e ' + fm(f.rmax, 3) + ' g/cm³' : '',
    leg: leg.map((l) => ({ n: l.n, lp: l.k === 'p', ll: l.k === 'l', lo: l.k === 'o', ls: l.k === 's' })),
    alt:
      'Curva de compactação com ' +
      ok.length +
      ' pontos' +
      (temOt ? ', ótimo em ' + fm(f.wot, 1) + '% de umidade e ' + fm(f.rmax, 3) + ' g/cm³' : ''),
  };
}
export function inicio(p) {
  const e = p.exemplo || 'normal',
    b = copia(e === 'nada' ? VAZIO : EX[e] || EX.normal);
  return { d: b.d, p: b.p, meus: [], nomeEx: '', ex: p.janela === 'exemplos', limpando: false };
}
