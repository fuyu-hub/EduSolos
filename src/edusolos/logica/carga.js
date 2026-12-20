import { fm, mn, tem } from './comum.js';

// ---------- acréscimo de tensões: quatro tipos de carga numa tela só
export const EX = {
  ret: {
    nome: 'Sapata retangular',
    txt: '6 × 8 m com 200 kPa e quatro pontos a 4 m.',
    cor: '#1d4fc4',
    t: 'ret',
    c: { q: '200', L: '6', C: '8' },
    pts: [
      { n: 'Centro', x: '0', y: '0', z: '4' },
      { n: 'Borda lateral', x: '3', y: '0', z: '4' },
      { n: 'Canto', x: '3', y: '4', z: '4' },
      { n: 'Fora da área', x: '5', y: '5', z: '4' },
    ],
  },
  fai: {
    nome: 'Sapata corrida',
    txt: 'Faixa de 3 m com 50 kPa.',
    cor: '#1f9e6e',
    t: 'fai',
    c: { q: '50', B: '3' },
    pts: [
      { n: 'Centro', x: '0', y: '', z: '2' },
      { n: 'Borda', x: '1,5', y: '', z: '3' },
      { n: 'Externo', x: '4', y: '', z: '4' },
    ],
  },
  cir: {
    nome: 'Tanque circular',
    txt: 'Raio de 2,5 m com 100 kPa.',
    cor: '#8a5cd6',
    t: 'cir',
    c: { q: '100', R: '2,5' },
    pts: [
      { n: 'Centro', x: '0', y: '', z: '2' },
      { n: 'Borda', x: '2,5', y: '', z: '3' },
      { n: 'Externo', x: '4', y: '', z: '4' },
    ],
  },
  pon: {
    nome: 'Carga concentrada',
    txt: 'Poste de 1500 kN, três pontos ao redor.',
    cor: '#d9531e',
    t: 'pon',
    c: { P: '1500' },
    pts: [
      { n: 'Ponto A', x: '−3', y: '', z: '2' },
      { n: 'Ponto B', x: '0', y: '', z: '4' },
      { n: 'Ponto C', x: '4', y: '', z: '5' },
    ],
  },
};
// número com sinal, aceita vírgula e o sinal de menos tipográfico
export const numS = (x) => {
  x = String(x ?? '')
    .trim()
    .replace(',', '.')
    .replace('−', '-');
  return x === '' ? null : /^-?(\d+\.?\d*|\.\d+)$/.test(x) ? Number(x) : NaN;
};
export const PI = Math.PI;
export const f3 = (v) => fm(v, 3);
export const fk = (v) => (Math.abs(v) < 5e-4 ? '0' : Math.abs(v) >= 100 ? fm(v, 1) : Math.abs(v) >= 1 ? fm(v, 2) : fm(v, 3));
export const fx = (v) => mn(String(Math.round(v * 100) / 100)).replace('.', ',');
export const TIPOS = {
  pon: {
    n: 'Pontual',
    m: 'Boussinesq',
    cor: '#d9531e',
    usos: 'Estacas, postes, torres e outras cargas concentradas.',
    c: [['P', 'Carga, P', 'kN', 'Ex.: 1500', 'Aplicada num só ponto']],
  },
  fai: {
    n: 'Em faixa',
    m: 'Carothers',
    cor: '#1f9e6e',
    usos: 'Sapatas corridas, muros de arrimo e aterros longos.',
    c: [
      ['q', 'Pressão, q', 'kPa', 'Ex.: 50', 'Carga dividida pela área'],
      ['B', 'Largura, B', 'm', 'Ex.: 3', 'Na direção do corte'],
    ],
  },
  cir: {
    n: 'Circular',
    m: 'Love',
    cor: '#8a5cd6',
    usos: 'Tanques, silos e fundações circulares.',
    c: [
      ['q', 'Pressão, q', 'kPa', 'Ex.: 100', 'Carga dividida pela área'],
      ['R', 'Raio, R', 'm', 'Ex.: 2,5', 'Metade do diâmetro'],
    ],
  },
  ret: {
    n: 'Retangular',
    m: 'Newmark',
    cor: '#1d4fc4',
    usos: 'Sapatas, radiers e fundações rasas de edifícios.',
    c: [
      ['q', 'Pressão, q', 'kPa', 'Ex.: 200', 'Carga pela área'],
      ['L', 'Lado em x, L', 'm', 'Ex.: 6', 'No corte'],
      ['C', 'Lado em y, C', 'm', 'Ex.: 8', 'Fora do corte'],
    ],
  },
};
export const ORDEM = ['pon', 'fai', 'cir', 'ret'];
export const CARGAS = () => ({ pon: { P: '' }, fai: { q: '', B: '' }, cir: { q: '', R: '' }, ret: { q: '', L: '', C: '' } });
export const VAZIO = { t: 'ret', c: CARGAS(), pts: [] };
export const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
// ---------- soluções
export const bous = (P, x, y, z) => {
  const R = Math.sqrt(x * x + y * y + z * z);
  return (3 * P * z ** 3) / (2 * PI * R ** 5);
};
export const angF = (B, x, z) => {
  const b = B / 2,
    d = Math.atan2(x - b, z),
    a = Math.atan2(x + b, z) - d;
  return { a, d };
};
export const faixa = (q, B, x, z) => {
  const { a, d } = angF(B, x, z);
  return (q / PI) * (a + Math.sin(a) * Math.cos(a + 2 * d));
};
// Ábaco de Newmark (tabela completa do app antigo): { n: { m: I } }, com n = a/z e m = b/z
export const ABACO_NEWMARK_EIXO = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.2, 1.5, 2.0, 2.5, 3.0, 5.0, 10.0, Infinity];
const ABACO_NEWMARK_LINHAS = [
  [0.005, 0.009, 0.013, 0.017, 0.02, 0.022, 0.024, 0.026, 0.027, 0.028, 0.029, 0.03, 0.031, 0.031, 0.032, 0.032, 0.032, 0.032],
  [0.009, 0.018, 0.026, 0.033, 0.039, 0.043, 0.047, 0.05, 0.053, 0.055, 0.057, 0.059, 0.061, 0.062, 0.062, 0.062, 0.062, 0.062],
  [0.013, 0.026, 0.037, 0.047, 0.056, 0.063, 0.069, 0.073, 0.077, 0.079, 0.083, 0.086, 0.089, 0.09, 0.09, 0.09, 0.09, 0.09],
  [0.017, 0.033, 0.047, 0.06, 0.071, 0.08, 0.087, 0.093, 0.098, 0.101, 0.106, 0.11, 0.113, 0.115, 0.115, 0.115, 0.115, 0.115],
  [0.02, 0.039, 0.056, 0.071, 0.084, 0.095, 0.103, 0.11, 0.116, 0.12, 0.126, 0.131, 0.135, 0.137, 0.137, 0.137, 0.137, 0.137],
  [0.022, 0.043, 0.063, 0.08, 0.095, 0.107, 0.117, 0.125, 0.131, 0.136, 0.143, 0.149, 0.153, 0.155, 0.156, 0.156, 0.156, 0.156],
  [0.024, 0.047, 0.069, 0.087, 0.103, 0.117, 0.128, 0.137, 0.144, 0.149, 0.157, 0.164, 0.169, 0.17, 0.171, 0.172, 0.172, 0.172],
  [0.026, 0.05, 0.073, 0.093, 0.11, 0.125, 0.137, 0.146, 0.154, 0.16, 0.168, 0.176, 0.181, 0.183, 0.184, 0.185, 0.185, 0.185],
  [0.027, 0.053, 0.077, 0.098, 0.116, 0.131, 0.144, 0.154, 0.162, 0.168, 0.178, 0.186, 0.192, 0.194, 0.195, 0.196, 0.196, 0.196],
  [0.028, 0.055, 0.079, 0.101, 0.12, 0.136, 0.149, 0.16, 0.168, 0.175, 0.185, 0.193, 0.2, 0.202, 0.203, 0.204, 0.205, 0.205],
  [0.029, 0.057, 0.083, 0.106, 0.126, 0.143, 0.157, 0.168, 0.178, 0.185, 0.196, 0.205, 0.212, 0.215, 0.216, 0.217, 0.218, 0.218],
  [0.03, 0.059, 0.086, 0.11, 0.131, 0.149, 0.164, 0.176, 0.186, 0.193, 0.205, 0.215, 0.223, 0.226, 0.228, 0.229, 0.23, 0.23],
  [0.031, 0.061, 0.089, 0.113, 0.135, 0.153, 0.169, 0.181, 0.192, 0.2, 0.212, 0.223, 0.232, 0.236, 0.238, 0.239, 0.24, 0.24],
  [0.031, 0.062, 0.09, 0.115, 0.137, 0.155, 0.17, 0.183, 0.194, 0.202, 0.215, 0.226, 0.236, 0.24, 0.242, 0.244, 0.244, 0.244],
  [0.032, 0.062, 0.09, 0.115, 0.137, 0.156, 0.171, 0.184, 0.195, 0.203, 0.216, 0.228, 0.238, 0.242, 0.244, 0.246, 0.247, 0.247],
  [0.032, 0.062, 0.09, 0.115, 0.137, 0.156, 0.172, 0.185, 0.196, 0.204, 0.217, 0.229, 0.239, 0.244, 0.246, 0.249, 0.249, 0.249],
  [0.032, 0.062, 0.09, 0.115, 0.137, 0.156, 0.172, 0.185, 0.196, 0.205, 0.218, 0.23, 0.24, 0.244, 0.247, 0.249, 0.25, 0.25],
  [0.032, 0.062, 0.09, 0.115, 0.137, 0.156, 0.172, 0.185, 0.196, 0.205, 0.218, 0.23, 0.24, 0.244, 0.247, 0.249, 0.25, 0.25],
];
const idxAbaco = (v) => {
  if (v > 10.0) return ABACO_NEWMARK_EIXO.length - 1;
  let best = 0;
  for (let i = 1; i < ABACO_NEWMARK_EIXO.length - 1; i++) {
    if (Math.abs(ABACO_NEWMARK_EIXO[i] - v) < Math.abs(ABACO_NEWMARK_EIXO[best] - v)) best = i;
  }
  return best;
};
export const IcAbaco = (a, b, z) => {
  if (a <= 1e-9 || b <= 1e-9 || z <= 1e-9) return 0;
  return ABACO_NEWMARK_LINHAS[idxAbaco(a / z)][idxAbaco(b / z)];
};
export const Ic = (a, b, z) => {
  if (a <= 0 || b <= 0) return 0;
  const m = a / z,
    n = b / z,
    m2 = m * m,
    n2 = n * n,
    s = m2 + n2 + 1;
  return ((((2 * m * n * Math.sqrt(s)) / (s + m2 * n2)) * (s + 1)) / s + Math.atan2(2 * m * n * Math.sqrt(s), s - m2 * n2)) / (4 * PI);
};
export const quads = (L, C, x, y, z, usarAbaco = false) => {
  const X = [
      [L / 2 - x, 'à direita'],
      [L / 2 + x, 'à esquerda'],
    ],
    Y = [
      [C / 2 - y, 'à frente'],
      [C / 2 + y, 'atrás'],
    ],
    r = [];
  const fn = usarAbaco ? IcAbaco : Ic;
  X.forEach(([a, na]) =>
    Y.forEach(([b, nb]) => {
      const sg = Math.sign(a) * Math.sign(b),
        I = fn(Math.abs(a), Math.abs(b), z);
      r.push({ a: Math.abs(a), b: Math.abs(b), na, nb, sg: sg || 1, I, m: Math.abs(a) / z, n: Math.abs(b) / z });
    }),
  );
  return r;
};
export const retang = (q, L, C, x, y, z, usarAbaco = false) =>
  Math.max(0, q * quads(L, C, x, y, z, usarAbaco).reduce((t, k) => t + k.sg * k.I, 0));
// circular: no eixo a fórmula fechada; fora dele, Boussinesq somada sobre o círculo em coordenadas polares centradas no ponto
export const circ = (q, R, x, z, N = 360) => {
  const d = Math.abs(x),
    F = (r) => z ** 3 / Math.pow(r * r + z * z, 1.5);
  if (d < 1e-9) return q * (1 - F(R));
  let s = 0;
  if (d <= R) {
    for (let i = 0; i < N; i++) {
      const t = ((i + 0.5) / N) * PI,
        c = Math.cos(t),
        r2 = d * c + Math.sqrt(R * R - d * d * Math.sin(t) ** 2);
      s += 1 - F(r2);
    }
    return (q * s) / N;
  }
  const tm = Math.asin(R / d);
  for (let i = 0; i < N; i++) {
    const p = ((i + 0.5) / N - 0.5) * PI,
      t = Math.asin(Math.sin(tm) * Math.sin(p)),
      w = (Math.sin(tm) * Math.cos(p)) / Math.sqrt(1 - (Math.sin(tm) * Math.sin(p)) ** 2);
    const c = Math.cos(t),
      h = Math.sqrt(Math.max(0, R * R - d * d * Math.sin(t) ** 2));
    s += (F(d * c - h) - F(d * c + h)) * w;
  }
  return (q * s * PI) / N / (2 * PI);
};
// 2:1, só para as cargas distribuídas e dentro da faixa espalhada
export const dois = (t, C, x, y, z) => {
  if (t === 'fai') return Math.abs(x) <= (C.B + z) / 2 ? (C.q * C.B) / (C.B + z) : 0;
  if (t === 'cir') return Math.abs(x) <= C.R + z / 2 ? (C.q * (2 * C.R) ** 2) / (2 * C.R + z) ** 2 : 0;
  if (t === 'ret') return Math.abs(x) <= (C.L + z) / 2 && Math.abs(y) <= (C.C + z) / 2 ? (C.q * C.L * C.C) / ((C.L + z) * (C.C + z)) : 0;
  return null;
};
// lê a carga escolhida
export function carga(t, c0, abaco = false) {
  const T = TIPOS[t],
    v = {},
    ruim = {};
  let ok = true;
  T.c.forEach(([k]) => {
    const n = numS(c0[k]);
    v[k] = n;
    ruim[k] = c0[k] !== '' && !(tem(n) && n > 0);
    if (!(tem(n) && n > 0)) ok = false;
  });
  return { t, v, ruim, ok, abaco: t === 'ret' && !!abaco };
}
export const delta = (K, x, y, z, N) => {
  const v = K.v;
  return K.t === 'pon'
    ? bous(v.P, x, 0, z)
    : K.t === 'fai'
      ? faixa(v.q, v.B, x, z)
      : K.t === 'cir'
        ? circ(v.q, v.R, x, z, N)
        : retang(v.q, v.L, v.C, x, y, z, K.abaco);
};
export const meia = (K) => (K.t === 'pon' ? 0 : K.t === 'fai' ? K.v.B / 2 : K.t === 'cir' ? K.v.R : K.v.L / 2);
// lê os pontos
export function pontos(K, P0) {
  return P0.map((p, i) => {
    const x = numS(p.x),
      y = K.t === 'ret' ? numS(p.y) : 0,
      z = numS(p.z),
      yy = tem(y) ? y : 0;
    const okX = tem(x),
      okY = p.y === '' || p.y === undefined || tem(y) || K.t !== 'ret',
      okZ = tem(z) && z > 0,
      ok = K.ok && okX && okY && okZ;
    const ds = ok ? delta(K, x, yy, z) : null;
    return { i, n: (p.n || '').trim() || 'Ponto ' + LETRAS[i % 26], x, y: yy, z, okX, okY, okZ, ok, ds, d21: ok ? dois(K.t, K.v, x, yy, z) : null };
  });
}
// ---------- perfis dos exemplos de Tensões geostáticas: σ′v em cada profundidade
export const PERFIS = [
  [
    'Areia sobre argila',
    [
      [0, 0],
      [3, 52.5],
      [4, 61.7],
      [10, 114.5],
    ],
  ],
  [
    'Franja capilar',
    [
      [0, 0],
      [1.5, 25.5],
      [2, 34.5],
      [2, 44.5],
      [3, 54],
      [4.5, 68.25],
      [9.5, 95.75],
    ],
  ],
  [
    'Aquíferos separados',
    [
      [0, 0],
      [1.5, 25.5],
      [1.5, 30.5],
      [2, 35],
      [3, 44],
      [5, 55],
      [10, 105],
    ],
  ],
];
export const sigEf = (T, z) => {
  if (z > T[T.length - 1][0] + 1e-9) return null;
  for (let i = T.length - 1; i > 0; i--) {
    const a = T[i - 1],
      b = T[i];
    if (z >= a[0] - 1e-9 && b[0] > a[0]) return a[1] + ((b[1] - a[1]) * (z - a[0])) / (b[0] - a[0]);
  }
  return 0;
};
