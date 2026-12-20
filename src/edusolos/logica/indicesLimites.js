import { copia, fm, num } from './comum.js';

export const EX = {
  areia: {
    nome: 'Areia argilosa',
    txt: 'Vermelha, coletada acima do nível d’água. Plasticidade média.',
    cor: '#b5623a',
    d: { G: '2,65', V: '100', gw: '10', a: '194,60', b: '175,70', t: '18,00', emin: '', emax: '' },
    ll: [
      { n: '33', a: '27,12', b: '22,58', t: '10,12', w: '36,5' },
      { n: '28', a: '26,09', b: '21,70', t: '9,87', w: '37,1' },
      { n: '24', a: '28,50', b: '23,47', t: '10,35', w: '38,3' },
      { n: '20', a: '26,84', b: '22,11', t: '10,04', w: '39,2' },
      { n: '16', a: '26,18', b: '21,47', t: '9,93', w: '40,8' },
    ],
    lp: [
      { a: '12,18', b: '11,23', t: '6,41', w: '19,7' },
      { a: '12,48', b: '11,44', t: '6,28', w: '20,2' },
      { a: '12,50', b: '11,50', t: '6,53', w: '20,1' },
    ],
    np: false,
  },
  mole: {
    nome: 'Argila mole',
    txt: 'De região litorânea, quase saturada e perto do limite de liquidez.',
    cor: '#76706c',
    d: { G: '2,70', V: '100', gw: '10', a: '189,37', b: '132,97', t: '20,00', emin: '', emax: '' },
    ll: [
      { n: '33', a: '29,34', b: '22,58', t: '10,12', w: '54,3' },
      { n: '28', a: '28,26', b: '21,70', t: '9,87', w: '55,4' },
      { n: '24', a: '31,03', b: '23,47', t: '10,35', w: '57,6' },
      { n: '20', a: '29,25', b: '22,11', t: '10,04', w: '59,2' },
      { n: '16', a: '28,63', b: '21,47', t: '9,93', w: '62,0' },
    ],
    lp: [
      { a: '12,42', b: '11,23', t: '6,41', w: '24,6' },
      { a: '12,75', b: '11,44', t: '6,28', w: '25,3' },
      { a: '12,75', b: '11,50', t: '6,53', w: '25,1' },
    ],
    np: false,
  },
  org: {
    nome: 'Argila orgânica',
    txt: 'Escura e muito compressível. Guarda quase o próprio peso em água.',
    cor: '#4b4038',
    d: { G: '2,40', V: '100', gw: '10', a: '160,60', b: '92,10', t: '20,00', emin: '', emax: '' },
    ll: [
      { n: '33', a: '35,12', b: '22,58', t: '10,12', w: '100,6' },
      { n: '28', a: '33,82', b: '21,70', t: '9,87', w: '102,5' },
      { n: '24', a: '37,38', b: '23,47', t: '10,35', w: '106,0' },
      { n: '20', a: '35,20', b: '22,11', t: '10,04', w: '108,4' },
      { n: '16', a: '34,51', b: '21,47', t: '9,93', w: '113,0' },
    ],
    lp: [
      { a: '13,51', b: '11,23', t: '6,41', w: '47,4' },
      { a: '13,94', b: '11,44', t: '6,28', w: '48,5' },
      { a: '13,89', b: '11,50', t: '6,53', w: '48,1' },
    ],
    np: false,
  },
  fina: {
    nome: 'Areia fina limpa',
    txt: 'Sem finos, não forma rolinho. Usa a compacidade relativa.',
    cor: '#d9b377',
    d: { G: '2,65', V: '100', gw: '10', a: '187,20', b: '177,60', t: '18,00', emin: '0,52', emax: '0,86' },
    ll: [],
    lp: [],
    np: true,
  },
};
// grãos do desenho
export const bl = (x, y, r, q) => {
  let p = '';
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.283 + q,
      R = r * (1 + 0.1 * Math.sin(i * 2.3 + q * 5));
    p += (i ? 'L' : 'M') + (x + R * Math.cos(a)).toFixed(1) + ' ' + (y + R * Math.sin(a)).toFixed(1);
  }
  return p + 'Z';
};
export let GR = '',
  BR = '';
for (let j = 0; j < 12; j++)
  for (let i = 0; i < 9; i++) {
    const q = Math.abs(Math.sin(i * 12.9 + j * 78.2)),
      x = 20 + i * 25 + (j % 2 ? 12 : 0),
      y = 238 - j * 21;
    GR += bl(x, y, 11.5 + q * 2, q * 6);
    BR += bl(x - 3.5, y - 4, 3, q * 6);
  }
export const calmo = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const tem = (x) => x !== null && !isNaN(x);
export const linhaVazia = () => ({ n: '', a: '', b: '', t: '', w: '' });
export const VAZIO = {
  d: { G: '', V: '', gw: '10', a: '', b: '', t: '', emin: '', emax: '' },
  ll: [1, 2, 3, 4, 5].map(linhaVazia),
  lp: [1, 2, 3].map(linhaVazia),
  np: false,
};
export function inicio(p) {
  const e = p.exemplo || 'areia';
  const s = {
    etapa: p.etapa || 'dados',
    modoLL: 'm',
    modoLP: 'm',
    sel: { dados: 'e', ll: 'LL', lp: 'LP' },
    meus: [],
    nomeEx: '',
    ex: p.janela === 'exemplos',
    limpando: false,
    faseVista: 'misto',
  };
  const b = copia(e === 'nada' ? VAZIO : EX[e] || EX.areia);
  if (e === 'erro') {
    b.d.V = '72';
    s.sel.dados = 'S';
  }
  if (e === 'fora') b.lp[1].a = '12,94';
  while (b.ll.length < 5) b.ll.push(linhaVazia());
  while (b.lp.length < 3) b.lp.push(linhaVazia());
  return { ...s, d: b.d, ll: b.ll, lp: b.lp, np: b.np };
}
// ---------- Índices físicos. Massas em g, volume em cm³, pesos específicos em kN/m³
export function indices(d, plastico) {
  const v = {},
    err = {},
    r = {};
  for (const k in d) {
    v[k] = num(d[k]);
    if (v[k] !== null && isNaN(v[k])) err[k] = 'Use só números, como 2,65.';
  }
  const { G, V, a, b, emin, emax } = v,
    gw = v.gw || 10,
    t = tem(v.t) ? v.t : 0;
  if (G === 0) err.G = 'Precisa ser maior que zero.';
  if (V === 0) err.V = 'Precisa ser maior que zero.';
  if (tem(a) && tem(b) && b > a) err.b = 'Maior que a massa úmida. O solo perde água na estufa, então a seca é sempre menor.';
  if (tem(b) && t >= b) err.t = 'Precisa ser menor que a massa seca.';
  const massas = tem(a) && tem(b) && !err.a && !err.b && !err.t;
  let aviso = '';
  if (massas) {
    r.ms = b - t;
    r.mw = a - b;
    r.w = (r.mw / r.ms) * 100;
    if (tem(V) && !err.V) {
      r.V = V;
      r.gn = ((r.ms + r.mw) / V) * gw;
      r.gd = (r.ms / V) * gw;
    }
    if (tem(G) && !err.G) {
      r.G = G;
      r.vs = r.ms / G;
      if (r.V && r.vs >= V) {
        err.V = 'Só os grãos já ocupam ' + fm(r.vs) + ' cm³. O volume total precisa ser maior.';
        delete r.gn;
        delete r.gd;
        r.V = null;
      }
      if (r.V) {
        r.vv = V - r.vs;
        r.e = r.vv / r.vs;
        r.n = (r.vv / V) * 100;
        r.S = (r.mw / r.vv) * 100;
        r.gsat = (gw * (G + r.e)) / (1 + r.e);
        if (r.S > 100.5) aviso = 'A saturação passou de 100%: a água pesada não cabe nos vazios. Confira o volume, as massas e Gs.';
      }
    }
  }
  if (tem(emin) && tem(emax) && emin >= emax) err.emin = 'O mínimo precisa ser menor que o máximo.';
  r.drNao = plastico ? 'O solo tem limite de plasticidade. A compacidade relativa vale só para solos não plásticos.' : '';
  if (tem(emin) && tem(emax) && !err.emin && r.e && !plastico) {
    r.Dr = ((emax - r.e) / (emax - emin)) * 100;
    r.emin = emin;
    r.emax = emax;
    if (r.e < emin || r.e > emax) {
      r.Dr = null;
      r.drNao = 'O índice de vazios do solo (' + fm(r.e, 2) + ') está fora da faixa entre mínimo e máximo. Confira os três valores.';
    } else r.comp = r.Dr < 15 ? 'Muito fofa' : r.Dr < 35 ? 'Fofa' : r.Dr < 65 ? 'Medianamente compacta' : r.Dr < 85 ? 'Compacta' : 'Muito compacta';
  }
  return { r: { ...r, gw }, err, aviso };
}
// ---------- Umidade de uma linha de ensaio
export function umid(p, modo) {
  if (modo === 'w') {
    const w = num(p.w);
    return w === null ? {} : isNaN(w) ? { e: 'Só números' } : { w };
  }
  const a = num(p.a),
    b = num(p.b),
    t = num(p.t);
  if ([a, b, t].some((x) => x !== null && isNaN(x))) return { e: 'Só números' };
  if (a === null || b === null || t === null) return { parcial: a !== null || b !== null || t !== null };
  if (b > a) return { e: 'Seca maior que úmida' };
  if (t >= b) return { e: 'Tara maior que seca' };
  return { w: ((a - b) / (b - t)) * 100, mw: a - b, ms: b - t };
}
// ---------- Limite de liquidez: reta w = A · log(N) + B, só com pontos de 15 a 35 golpes
export function liquidez(pts, modo) {
  const L = pts.map((p) => {
    const n = num(p.n),
      u = umid(p, modo),
      o = { ...u, n };
    if (n !== null && (isNaN(n) || n % 1 !== 0 || n < 1)) {
      o.e = 'Golpes: número inteiro';
      o.en = true;
    }
    o.ok = !o.e && n !== null && u.w !== undefined;
    o.fora = !o.e && n !== null && (n < 15 || n > 35);
    o.usa = o.ok && !o.fora;
    return o;
  });
  const u = L.filter((x) => x.usa),
    r = { L, u, qtd: u.length, acima: u.filter((x) => x.n > 25).length, abaixo: u.filter((x) => x.n < 25).length, aviso: '' };
  if (new Set(u.map((x) => x.n)).size >= 2) {
    const X = u.map((x) => Math.log10(x.n)),
      mx = X.reduce((s, v) => s + v, 0) / u.length,
      my = u.reduce((s, p) => s + p.w, 0) / u.length;
    r.A = u.reduce((s, p, i) => s + (X[i] - mx) * (p.w - my), 0) / X.reduce((s, v) => s + (v - mx) ** 2, 0);
    r.B = my - r.A * mx;
    r.x = r.A * Math.log10(25) + r.B;
    r.LL = Math.round(r.x);
    if (r.A >= 0) {
      r.aviso = 'A umidade está subindo com os golpes, e deveria cair. Confira se algum ponto foi trocado.';
      r.LL = null;
    }
  }
  const rep = u.find((p, i) => u.findIndex((q) => q.n === p.n) !== i);
  if (!r.aviso && rep) r.aviso = 'Há dois pontos com ' + rep.n + ' golpes. Use um número diferente em cada ponto.';
  if (!r.aviso && L.some((x) => x.ok && x.fora)) r.aviso = 'Pontos fora de 15 a 35 golpes aparecem no gráfico, mas não entram na reta.';
  r.pronto = r.qtd >= 5 && r.acima >= 2 && r.abaixo >= 2 && tem(r.LL ?? null);
  return r;
}
// ---------- Limite de plasticidade: média de 3 ou mais valores a até 5% da média
export function plasticidade(pts, modo) {
  const L = pts.map((p) => umid(p, modo)),
    v = L.filter((x) => x.w !== undefined),
    med = (a) => a.reduce((s, x) => s + x.w, 0) / a.length;
  const r = { L, qtd: 0, aviso: '' };
  if (!v.length) return r;
  let u = [...v],
    m = med(u);
  const longe = () => u.reduce((p, x) => (Math.abs(x.w - m) > Math.abs(p.w - m) ? x : p));
  while (u.length > 3 && Math.abs(longe().w - m) > 0.05 * m) {
    const f = longe();
    u = u.filter((x) => x !== f);
    m = med(u);
  }
  v.forEach((x) => {
    x.dv = ((x.w - m) / m) * 100;
    x.usa = u.includes(x);
    x.ruim = v.length > 1 && Math.abs(x.dv) > 5.0001;
  });
  r.m = m;
  r.LP = Math.round(m);
  r.u = u;
  r.v = v;
  r.qtd = u.filter((x) => !x.ruim).length;
  r.pronto = u.length >= 3 && u.every((x) => !x.ruim);
  if (u.length >= 3 && !r.pronto) {
    const o = [...u].sort((x, y) => x.w - y.w),
      md = o[o.length >> 1].w,
      f = o.reduce((p, x) => (Math.abs(x.w - md) > Math.abs(p.w - md) ? x : p));
    r.aviso = 'O valor de ' + fm(f.w) + '% está longe dos outros e puxa a média. Repita o ensaio até ter três que concordem.';
  } else if (v.length > u.length) r.aviso = 'O valor fora da faixa não entrou na média.';
  return r;
}
