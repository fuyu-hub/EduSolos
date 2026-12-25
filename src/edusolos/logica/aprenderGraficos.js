import { bulbo } from './acrescimo.js';
import { carga, delta, faixa } from './carga.js';
import { calc } from './compactacao.js';
import { fm, passo, pc } from './comum.js';
import { diam } from './granulometria.js';
import { desenhoSvg, grafico as grafTensoes, perfil, tensoes } from './tensoes.js';

/*
 * Dados dos gráficos dos tópicos do Aprender, por código de espaço (ex.: '06-04a').
 * As contas são as das ferramentas do Calcular; aqui ficam só os solos de exemplo e a montagem de cada gráfico.
 */

const n2 = (v) => v.toFixed(2);
const linha = (pts) => pts.map(([x, y], i) => (i ? 'L' : 'M') + n2(x) + ' ' + n2(y)).join('');
const curto = (v) => fm(v, 2).replace(/,?0+$/, '');

/** Escala em % do quadro, com marcas e grade. inv: o eixo y cresce para baixo (profundidade). */
export function escala({ x: [xa, xb], y: [ya, yb], sx = passo(xb - xa, 8), sy = passo(yb - ya, 6), inv = false, nx = curto, ny = curto }) {
  const X = (v) => ((v - xa) / (xb - xa)) * 100;
  const Y = (v) => (inv ? (v - ya) / (yb - ya) : (yb - v) / (yb - ya)) * 100;
  const marcas = (a, b, s) => {
    const r = [];
    for (let i = Math.ceil(a / s - 1e-9); i * s <= b + 1e-9; i++) r.push(i * s);
    return r;
  };
  const xs = marcas(xa, xb, sx);
  const ys = marcas(ya, yb, sy);
  return {
    X,
    Y,
    tx: xs.map((v) => ({ n: nx(v), p: pc(X(v)) })),
    ty: ys.map((v) => ({ n: ny(v), p: pc(Y(v)) })),
    grade: xs.map((v) => 'M' + n2(X(v)) + ' 0V100').join('') + ys.map((v) => 'M0 ' + n2(Y(v)) + 'H100').join(''),
  };
}

// ---------- granulometria: [diâmetro em mm, % que passa]
const granulo = (pts) => {
  const curva = pts.map(([d, p]) => ({ d, p, k: d < 0.075 ? 's' : 'p' }));
  const D = { d10: diam(curva, 10), d30: diam(curva, 30), d60: diam(curva, 60) };
  return { tipo: 'curva', curva, D, Cu: D.d60 / D.d10, Cc: D.d30 ** 2 / (D.d10 * D.d60) };
};

// ---------- compactação: pontos de ensaio em torno de um ótimo conhecido, ajustados pela conta do Calcular
const ensaio = ({ w: wot, g, k, gs, dw }) =>
  calc(
    { v: '1000', mc: '0', gs: String(gs), gw: '10' },
    [-2, -1, 0, 1, 2].map((i) => {
      const w = wot + i * dw;
      const rho = g / 10 - k * (i * dw) ** 2;
      return { m: (rho * (1 + w / 100) * 1000).toFixed(3), u: (100 + w).toFixed(3), s: '100', t: '0' };
    }),
  );
// massa específica (g/cm³) para peso específico (kN/m³), com γw = 10 kN/m³ como no Calcular
const kn = (rho) => rho * 10;

function proctor(solos, atual, eixos, juntas) {
  const E = escala({ ...eixos, nx: (v) => fm(v, 0), ny: (v) => fm(v, 0) });
  const curvas = solos.map((s) => {
    const R = ensaio(s);
    const { a, b, c, w0, w1, wot, rmax } = R.fit;
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const w = w0 - 1 + ((w1 - w0 + 2) * i) / 40;
      pts.push([E.X(w), E.Y(kn(a * w * w + b * w + c))]);
    }
    return {
      nome: s.nome,
      wot,
      gmax: kn(rmax),
      S: R.Sot,
      R,
      d: linha(pts),
      ox: E.X(wot),
      oy: E.Y(kn(rmax)),
      pts: R.ok.map((p) => ({ x: pc(E.X(p.w)), y: pc(E.Y(kn(p.rho))) })),
    };
  });
  const sel = curvas[atual];
  const { x, y } = eixos;
  const sat = [];
  for (let i = 0; i <= 80; i++) {
    const w = x[0] + ((x[1] - x[0]) * i) / 80;
    const g = kn(sel.R.Gs / (1 + (w / 100) * sel.R.Gs));
    if (g >= y[0] && g <= y[1]) sat.push([E.X(w), E.Y(g)]);
  }
  const otimo = fm(sel.wot, 1) + ' % e ' + fm(sel.gmax, 1) + ' kN/m³';
  return {
    tipo: 'proctor',
    ...E,
    sel,
    outras: juntas ? curvas.filter((c) => c !== sel) : [],
    otimos: juntas ? linha(curvas.map((c) => [c.ox, c.oy])) : '',
    sat: linha(sat),
    otimo,
    alt: `Curva de compactação, ${sel.nome}: umidade ótima e peso específico seco máximo de ${otimo}, com a curva de saturação`,
  };
}
export const SOLOS = [
  { nome: 'argila', w: 27, g: 14.5, k: 0.002, gs: 2.75, dw: 2.5 },
  { nome: 'silte', w: 23, g: 15.2, k: 0.0012, gs: 2.68, dw: 3 },
  { nome: 'areia com pedregulho', w: 9.5, g: 20.5, k: 0.01, gs: 2.65, dw: 1.5 },
  { nome: 'areia fina argilosa laterítica', w: 13, g: 19, k: 0.0075, gs: 2.68, dw: 1.5 },
];
export const ENERGIAS = [
  { nome: 'energia normal', w: 17, g: 17.5, k: 0.0045, gs: 2.68, dw: 1.5 },
  { nome: 'energia intermediária', w: 14.5, g: 18.5, k: 0.006, gs: 2.68, dw: 1.5 },
  { nome: 'energia modificada', w: 12.5, g: 19.4, k: 0.007, gs: 2.68, dw: 1.5 },
];
// os quatro solos no mesmo quadro de eixos, para comparar a forma e a posição das curvas
const solo = (i) => () => proctor(SOLOS, i, { x: [4, 36], y: [13, 22], sx: 4, sy: 1 }, false);
const energia = (i) => () => proctor(ENERGIAS, i, { x: [8, 22], y: [16, 20], sx: 2, sy: 1 }, true);

// ---------- diagrama de fases, com 100 cm³ de sólidos e água de 1 g/cm³
export function fases(e, S, G) {
  const vs = 100;
  const vv = e * vs;
  const mw = (S / 100) * vv;
  const ms = G * vs;
  const V = vs + vv;
  const ar = vv - mw;
  return {
    tipo: 'fases',
    topoS: vv / V,
    topoA: ar / V,
    fases: [
      { n: 'Ar', v: ar, m: 0 },
      { n: 'Água', v: mw, m: mw },
      { n: 'Sólidos', v: vs, m: ms },
    ].filter((f) => f.v > 0),
    indices: [
      ['Índice de vazios', fm(e, 2)],
      ['Porosidade', fm((vv / V) * 100, 0) + ' %'],
      ['Saturação', fm(S, 0) + ' %'],
      ['Umidade', fm((mw / ms) * 100, 0) + ' %'],
    ],
    w: (mw / ms) * 100,
    alt: `Diagrama de fases: ar ${fm(ar, 0)}, água ${fm(mw, 0)} e sólidos ${fm(vs, 0)} cm³`,
  };
}

// ---------- tensões geostáticas
const camada = (nome, tipo, h, gn, gs) => ({ nome, tipo, h: String(h), gn: String(gn), gs: String(gs), k0: '', imp: false, pz: '' });
function geostatico(L, a, paineis) {
  const P = perfil(L, { na: '', hc: '', gw: '10', q0: '', dz: '', ...a });
  const T = tensoes(P);
  return {
    tipo: 'tensoes',
    P,
    T,
    perfil: desenhoSvg(P, null),
    paineis: paineis.map(({ ver, titulo, valores }) => {
      const g = grafTensoes(P, T, Object.fromEntries(ver.map((k) => [k, true])));
      // valores escritos na linha, nas mudanças de camada
      const k = ver[0];
      const xy = g.lin[0].d.split(/[ML]/).filter(Boolean).map((s) => s.split(' ').map(Number));
      const rot = valores
        ? T.pts.map((p, i) => ({ p, x: xy[i][0], y: xy[i][1] })).filter(({ p }) => p.lado < 0 && p.sv > 0).map(({ p, x, y }) => ({ x: pc(x), y: pc(y), esq: x > 55, n: fm(p[k], 0) }))
        : [];
      return { ...g, titulo, ver, rot };
    }),
  };
}
// seco: sem nível d'água, vale o peso específico natural das três camadas
const TERRENO = (seco) => [
  camada('Areia fina', 'ar', 10, 19, 22),
  camada('Areia média', 'ar', 4, seco ? 17 : '', 20),
  camada('Argila dura', 'ag', 12, seco ? 19 : '', 22),
];

// ---------- bulbo de tensões; B = 1, então as cotas saem em múltiplos de B
const ISO = [0.1, 0.2, 0.5, 0.8];
const emB = (v) => (Math.abs(v) < 1e-9 ? '0' : curto(v) + 'B');
function sapata(t, Z, s) {
  const K = t === 'ret' ? carga('ret', { q: '1', L: '1', C: '1' }) : carga('fai', { q: '1', B: '1' });
  const J = { W: 0.7 * Z, Z };
  const E = escala({ x: [-J.W, J.W], y: [0, Z], sx: 1, sy: s, inv: true, nx: emB, ny: emB });
  const iso = bulbo(K, J, ISO).map((b, i) => {
    const meio = b.pts[Math.floor(b.pts.length / 2)];
    return { d: b.d, n: ISO[i] * 100 + ' %', z: meio[1], x: pc(50), y: pc(E.Y(meio[1])) };
  });
  return {
    tipo: 'bulbo',
    ...E,
    cor: t === 'ret' ? '#1d4fc4' : '#1f9e6e',
    iso,
    cargas: [{ l: pc(E.X(-0.5)), w: pc(E.X(0.5) - E.X(-0.5)) }],
    alt: `Bulbo de tensões sob sapata ${t === 'ret' ? 'quadrada' : 'corrida'}: ` + iso.map((q) => `${q.n} até ${fm(q.z, 1)}B`).join(', '),
  };
}
// duas sapatas quadradas: em cada vertical, o trecho em que a soma dos acréscimos passa do nível
export function duasSapatas(afast = 1.8) {
  const K = carga('ret', { q: '1', L: '1', C: '1' });
  const Z = 3.5;
  const W = 0.7 * Z;
  const E = escala({ x: [-W, W], y: [0, Z], sx: 1, sy: 0.5, inv: true, nx: emB, ny: emB });
  const soma = (x, z) => delta(K, x - afast / 2, 0, z) + delta(K, x + afast / 2, 0, z);
  const NX = 196;
  const NZ = 140;
  const cols = Array.from({ length: NX + 1 }, (_, i) => {
    const x = -W + (2 * W * i) / NX;
    return { x, v: Array.from({ length: NZ + 1 }, (_, j) => soma(x, Math.max(1e-4, (Z * j) / NZ))) };
  });
  const cruza = (v, j, L) => (Z / NZ) * (j + (L - v[j]) / (v[j + 1] - v[j]));
  const iso = ISO.map((L) => {
    const partes = [];
    let atual = null;
    cols.forEach(({ x, v }) => {
      const a = v.findIndex((q) => q >= L);
      if (a < 0) {
        atual = null;
        return;
      }
      let b = a;
      while (b < NZ && v[b + 1] >= L) b++;
      if (!atual) partes.push((atual = []));
      atual.push([x, a ? cruza(v, a - 1, L) : 0, b < NZ ? cruza(v, b, L) : Z]);
    });
    const d = partes
      .map((p) => linha([...p.map(([x, z]) => [E.X(x), E.Y(z)]), ...p.slice().reverse().map(([x, , z]) => [E.X(x), E.Y(z)])]) + 'Z')
      .join('');
    // separados: rótulo sob cada sapata; juntos: no meio
    const xr = partes.length > 1 ? -afast / 2 : 0;
    const col = partes.flat().reduce((m, q) => (Math.abs(q[0] - xr) < Math.abs(m[0] - xr) ? q : m));
    return { d, n: L * 100 + ' %', partes: partes.length, x: pc(E.X(xr)), y: pc(E.Y(col[2])) };
  });
  return {
    tipo: 'bulbo',
    ...E,
    cor: '#1d4fc4',
    iso,
    cargas: [-1, 1].map((s) => ({ l: pc(E.X((s * afast) / 2 - 0.5)), w: pc(E.X(0.5) - E.X(-0.5)) })),
    alt: 'Bulbos de duas sapatas quadradas vizinhas: os de 80 % e 50 % ficam separados e os de 20 % e 10 % se juntam entre elas',
  };
}

// ---------- faixa carregada: tensão em três profundidades, pelos dois métodos
const FAIXA = { q: 100, B: 2 };
export const espraia = (z) => (FAIXA.q * FAIXA.B) / (FAIXA.B + 2 * z * Math.tan(Math.PI / 6));
function emFaixa(elastica) {
  const { q, B } = FAIXA;
  const W = 3.5;
  const E = escala({ x: [-W, W], y: [0, 5], sx: 1, sy: 1, inv: true });
  const alto = (s) => (s / q) * 1.05; // 100 kPa ocupam 1,05 m do desenho
  const niveis = [1, 2.35, 3.7].map((z) => {
    const larg = B / 2 + z * Math.tan(Math.PI / 6);
    const s = elastica ? faixa(q, B, 0, z) : espraia(z);
    const pts = [];
    if (elastica) for (let i = 0; i <= 80; i++) pts.push([-W + (2 * W * i) / 80, z + alto(faixa(q, B, -W + (2 * W * i) / 80, z))]);
    else pts.push([-larg, z], [-larg, z + alto(s)], [larg, z + alto(s)], [larg, z]);
    const p = pts.map(([x, y]) => [E.X(x), E.Y(y)]);
    return {
      base: 'M0 ' + n2(E.Y(z)) + 'H100',
      d: linha(elastica ? [[0, E.Y(z)], ...p, [100, E.Y(z)]] : p) + 'Z',
      s,
      x: pc(50),
      y: pc(E.Y(z + alto(s) / 2)),
      n: fm(s, 0) + ' kPa',
    };
  });
  const t = B / 2 + 5 * Math.tan(Math.PI / 6);
  return {
    tipo: 'faixa',
    ...E,
    niveis,
    tronco: elastica ? '' : linha([[E.X(-B / 2), 0], [E.X(-t), 100]]) + linha([[E.X(B / 2), 0], [E.X(t), 100]]),
    cargas: [{ l: pc(E.X(-B / 2)), w: pc(E.X(B / 2) - E.X(-B / 2)) }],
    alt:
      `Faixa de ${B} m com ${q} kPa. Tensão no centro ` +
      (elastica ? 'pela teoria da elasticidade: ' : 'pelo espraiamento a 30°: ') +
      niveis.map((k) => k.n).join(', ') +
      ', da menor para a maior profundidade',
  };
}

// ---------- curva de compressão do edômetro, com a construção de Casagrande
export function edometro() {
  const cr = 0.08;
  const cc = 0.62;
  const cs = 0.1;
  const x0 = 2; // log da tensão em que as duas retas se encontram
  const e0 = 1.12;
  const suave = 0.09;
  const e = (x) => e0 - cr * (x - 1) - (cc - cr) * suave * Math.log(1 + Math.exp((x - x0) / suave));
  const virgem = (x) => e0 - cr * (x - 1) - (cc - cr) * (x - x0);
  const xf = 2.9;
  const lg = Math.log10;
  const E = escala({ x: [1, 3], y: [0.4, 1.2], sy: 0.1, ny: (v) => fm(v, 1) });
  const vals = [10, 20, 50, 100, 200, 500, 1000];
  const tx = vals.map((v) => ({ n: v === 1000 ? '1.000' : String(v), p: pc(E.X(lg(v))) }));
  const grade = vals.map((v) => 'M' + n2(E.X(lg(v))) + ' 0V100').join('') + E.ty.map((t) => 'M0 ' + parseFloat(t.p) + 'H100').join('');
  // tudo na proporção do desenho (16 × 10), porque a construção é geométrica
  const px = (x) => E.X(x) * 1.6;
  const py = (x) => E.Y(e(x));
  const h = 0.002;
  const incl = (x) => (py(x + h) - py(x - h)) / (px(x + h) - px(x - h));
  let xA = 1.5;
  let maior = 0;
  for (let x = 1.4; x < 2.5; x += 0.002) {
    const k = (incl(x + h) - incl(x - h)) / (px(x + h) - px(x - h)) / (1 + incl(x) ** 2) ** 1.5;
    if (k > maior) [maior, xA] = [k, x];
  }
  const m = incl(xA);
  const bis = Math.tan(Math.atan(m) / 2);
  const reta = (incli) => (x) => py(xA) + incli * (px(x) - px(xA));
  // encontro da bissetriz com o prolongamento da reta virgem
  let a = 1.5;
  let b = xf;
  for (let i = 0; i < 50; i++) {
    const c = (a + b) / 2;
    if (E.Y(virgem(c)) < reta(bis)(c)) a = c;
    else b = c;
  }
  const xvm = (a + b) / 2;
  const seg = (f, i, j) => linha([[E.X(i), f(i)], [E.X(j), f(j)]]);
  const ida = [];
  for (let i = 0; i <= 80; i++) ida.push([E.X(1 + ((xf - 1) * i) / 80), E.Y(e(1 + ((xf - 1) * i) / 80))]);
  const ex = (x) => e(xf) + cs * (xf - x);
  const vm = 10 ** xvm;
  return {
    tipo: 'edometro',
    ...E,
    tx,
    grade,
    ida: linha(ida),
    volta: linha([[E.X(xf), E.Y(e(xf))], [E.X(1.7), E.Y(ex(1.7))]]),
    casag:
      seg(() => py(xA), xA, Math.min(3, xA + 0.75)) + seg(reta(m), xA, xA + 0.42) + seg(reta(bis), xA, xA + 0.6) + seg((x) => E.Y(virgem(x)), xvm - 0.12, 2.3),
    vert: 'M' + n2(E.X(xvm)) + ' ' + n2(E.Y(virgem(xvm))) + 'V100',
    A: { x: pc(E.X(xA)), y: pc(py(xA)) },
    vm,
    rot: [
      { n: 'Cr', x: pc(E.X(1.35)), y: pc(E.Y(e(1.35)) + 8) },
      { n: 'Cc', x: pc(E.X(2.6) + 5), y: pc(E.Y(e(2.6)) - 3) },
      { n: 'Cs', x: pc(E.X(2.4)), y: pc(E.Y(ex(2.4)) + 8) },
      { n: 'σ′vm', x: pc(E.X(xvm) - 6), y: '94%', vm: true },
    ],
    alt: `Índice de vazios pela tensão efetiva vertical em escala log: recompressão, reta virgem e descarregamento, com a tensão de pré-adensamento de ${fm(vm, 0)} kPa pela construção de Casagrande`,
  };
}

/** Gráfico de cada espaço. São funções: a conta só roda quando o gráfico aparece. */
export const GRAFICOS = {
  '03-04a': () => fases(0.55, 40, 2.65),
  '03-04b': () => fases(1.6, 100, 2.7),
  '03-04c': () => fases(1, 55, 2.7),
  '05-04a': () => granulo([[9.5, 100], [4.8, 88], [2, 70], [1.2, 60], [0.6, 46], [0.42, 40], [0.25, 31], [0.15, 24], [0.075, 16], [0.04, 10], [0.02, 6], [0.01, 3]]),
  '05-04b': () => granulo([[0.6, 100], [0.42, 99], [0.25, 95], [0.18, 62], [0.15, 30], [0.106, 6], [0.075, 2]]),
  '05-04c': () => granulo([[19, 100], [9.5, 82], [4.8, 62], [2, 47], [1.2, 46], [0.6, 45], [0.42, 44], [0.25, 42], [0.15, 25], [0.075, 6]]),
  '05-06a': () => ({ tipo: 'carta', ll: 23, ip: 6 }),
  '05-06b': () => ({ tipo: 'carta', ll: 19, ip: 8 }),
  '05-06c': () => ({ tipo: 'carta', ll: 40, ip: 14 }),
  '06-04a': solo(0),
  '06-04b': solo(1),
  '06-04c': solo(2),
  '06-04d': solo(3),
  '06-05a': energia(0),
  '06-05b': energia(1),
  '06-05c': energia(2),
  '07-02': () => geostatico(TERRENO(true), {}, [{ ver: ['sv'], titulo: 'Tensão total', valores: true }]),
  '07-04': () =>
    geostatico(TERRENO(false), { na: '1' }, [
      { ver: ['sv'], titulo: 'Tensão total', valores: true },
      { ver: ['u'], titulo: 'Pressão neutra', valores: true },
      { ver: ['ev'], titulo: 'Tensão efetiva', valores: true },
    ]),
  '07-08': () => geostatico([camada('Areia', 'ar', 6, 17, 20)], { na: '3', hc: '1.5' }, [{ ver: ['sv', 'u', 'ev'], titulo: 'Tensões no perfil' }]),
  '07-10a': () => sapata('ret', 3, 0.5),
  '07-10b': () => sapata('fai', 7, 1),
  '07-10c': () => duasSapatas(),
  '07-11a': () => emFaixa(false),
  '07-11b': () => emFaixa(true),
  '09-05': edometro,
};
