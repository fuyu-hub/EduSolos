import { useMemo } from 'react';

/**
 * Diagrama de fases "misturado", como nas figuras de livro: grãos de solo, água que ocupa
 * primeiro os vazios menores (contatos entre grãos) e ar nos vazios maiores.
 * ks = fração de sólidos, kw = fração de água, ambos do volume total (0 a 1). Desenho determinístico.
 */
const X0 = 12,
  X1 = 228,
  Y0 = 12,
  Y1 = 250,
  CEL = 1.25,
  PASSO = 25;
const CORES = ['#c8643a', '#d9743f', '#b5532e', '#cf6c3d', '#bd5a31'];

function semente(n) {
  let s = n >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const dentro = (x, y) => {
  if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
  if (y > 226 && x < 36) return (x - 36) ** 2 + (y - 226) ** 2 <= 24 ** 2;
  if (y > 226 && x > 204) return (x - 204) ** 2 + (y - 226) ** 2 <= 24 ** 2;
  return true;
};

function monta(ks, kw) {
  const rnd = semente(7);
  const graos = [];
  const linhas = Math.ceil((Y1 - Y0) / (PASSO * 0.87)) + 2,
    cols = Math.ceil((X1 - X0) / PASSO) + 2;
  for (let j = -1; j < linhas; j++)
    for (let i = -1; i < cols; i++) {
      const base = 0.62 + rnd() * rnd() * 0.9 + rnd() * 0.2;
      const x = X0 + (i + (j % 2 ? 0.5 : 0)) * PASSO + (rnd() - 0.5) * PASSO * 0.55,
        y = Y0 + j * PASSO * 0.87 + (rnd() - 0.5) * PASSO * 0.55;
      const nv = 9,
        ang0 = rnd() * 6.28,
        forma = Array.from({ length: nv }, () => 0.8 + rnd() * 0.4);
      graos.push({ x, y, base, forma, ang0, cor: CORES[Math.floor(rnd() * CORES.length)] });
    }
  const nx = Math.round((X1 - X0) / CEL),
    ny = Math.round((Y1 - Y0) / CEL);
  const celulas = [];
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const x = X0 + (i + 0.5) * CEL,
        y = Y0 + (j + 0.5) * CEL;
      if (dentro(x, y)) celulas.push({ i, j, x, y });
    }
  const visinhos = celulas.map((c) => graos.filter((g) => Math.abs(g.x - c.x) < PASSO * 1.3 && Math.abs(g.y - c.y) < PASSO * 1.3));
  const solido = (s) => {
    let n = 0;
    celulas.forEach((c, k) => {
      if (visinhos[k].some((g) => (g.x - c.x) ** 2 + (g.y - c.y) ** 2 <= (g.base * s) ** 2)) n++;
    });
    return n / celulas.length;
  };
  let lo = 0,
    hi = PASSO * 1.3;
  for (let it = 0; it < 9; it++) {
    const m = (lo + hi) / 2;
    if (solido(m) < ks) lo = m;
    else hi = m;
  }
  const s = (lo + hi) / 2;
  const raio = graos.map((g) => g.base * s);
  const vazios = [];
  celulas.forEach((c, k) => {
    let livre = Infinity;
    for (const g of visinhos[k]) {
      const d = Math.hypot(g.x - c.x, g.y - c.y) - g.base * s;
      if (d < livre) livre = d;
    }
    if (livre > 0) vazios.push({ c, livre: Math.min(livre, c.x - X0, X1 - c.x, c.y - Y0, Y1 - c.y) });
  });
  vazios.sort((a, b) => a.livre - b.livre || a.c.j - b.c.j || a.c.i - b.c.i);
  const nAgua = Math.min(vazios.length, Math.round(kw * celulas.length));
  const porLinha = new Map();
  for (let q = 0; q < nAgua; q++) {
    const { c } = vazios[q];
    if (!porLinha.has(c.j)) porLinha.set(c.j, []);
    porLinha.get(c.j).push(c.i);
  }
  let agua = '';
  for (const [j, is] of porLinha) {
    is.sort((a, b) => a - b);
    let ini = is[0],
      ant = is[0];
    const fecha = () => {
      agua += `M${(X0 + ini * CEL).toFixed(1)} ${(Y0 + j * CEL).toFixed(1)}h${((ant - ini + 1) * CEL).toFixed(1)}v${CEL}h${(-(ant - ini + 1) * CEL).toFixed(1)}z`;
    };
    for (let q = 1; q < is.length; q++) {
      if (is[q] !== ant + 1) {
        fecha();
        ini = is[q];
      }
      ant = is[q];
    }
    fecha();
  }
  const blobs = graos
    .map((g, k) => {
      const r = raio[k];
      if (r < 0.8) return null;
      const pts = g.forma.map((f, v) => {
        const a = g.ang0 + (v / g.forma.length) * 6.2832;
        return [g.x + Math.cos(a) * r * f * 1.13, g.y + Math.sin(a) * r * f * 1.13];
      });
      const n = pts.length;
      let d = '';
      for (let v = 0; v < n; v++) {
        const p0 = pts[v],
          p1 = pts[(v + 1) % n];
        const mx = (p0[0] + p1[0]) / 2,
          my = (p0[1] + p1[1]) / 2;
        d += (v === 0 ? `M${mx.toFixed(1)} ${my.toFixed(1)}` : '') + `Q${p1[0].toFixed(1)} ${p1[1].toFixed(1)} ${((p1[0] + pts[(v + 2) % n][0]) / 2).toFixed(1)} ${((p1[1] + pts[(v + 2) % n][1]) / 2).toFixed(1)}`;
      }
      return { d: d + 'Z', cor: g.cor };
    })
    .filter(Boolean);
  return { agua, blobs };
}

export function FasesMisto({ ks = 0.5, kw = 0.2, id = 'fm' }) {
  const a = Math.round(Math.max(0, Math.min(1, ks)) * 100) / 100,
    b = Math.round(Math.max(0, Math.min(1, kw)) * 100) / 100;
  const { agua, blobs } = useMemo(() => monta(a, b), [a, b]);
  return (
    <svg viewBox="0 0 240 262" aria-hidden="true" style={{ display: 'block', width: '100%', height: 'auto' }}>
      <defs>
        <clipPath id={id + 'c'}>
          <path d="M12 12H228V226Q228 250 204 250H36Q12 250 12 226Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <rect width="240" height="262" fill="var(--ar)" />
        <path d={agua} fill="#3b9be0" stroke="#3b9be0" strokeWidth="0.7" strokeLinejoin="round" />
        {blobs.map((g, i) => (
          <path key={i} d={g.d} fill={g.cor} stroke="#7a3418" strokeWidth="0.9" />
        ))}
      </g>
      <path d="M9 6V226Q9 253 36 253H204Q231 253 231 226V6" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}
