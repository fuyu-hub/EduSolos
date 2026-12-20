import { CARGAS, EX, LETRAS, PERFIS, PI, TIPOS, VAZIO, bous, delta, dois, fk, fx, meia, sigEf } from './carga.js';
import { copia, f1, fm, passo, pc } from './comum.js';

// ---------- limites do corte, com a mesma escala nos dois eixos
export const CLARA = { pon: '#ff8a5c', fai: '#4fd19c', cir: '#b99bf5', ret: '#86aaff' };
export const RAZAO = 1.4;
export const RPL = 2.3;
// profundidade, sob o centro, em que o acréscimo cai até v
export const zNivel = (K, v) => {
  let a = 1e-3,
    b = 1;
  while (delta(K, 0, 0, b, 60) > v && b < 5000) b *= 2;
  for (let k = 0; k < 40; k++) {
    const m = (a + b) / 2;
    if (delta(K, 0, 0, m, 60) > v) a = m;
    else b = m;
  }
  return (a + b) / 2;
};
export function janela(K, P) {
  const b = K.ok ? meia(K) : 1.5,
    ok = P.filter((p) => p.okX && p.okZ);
  let Z = K.ok && K.t !== 'pon' ? zNivel(K, K.v.q * (K.t === 'fai' ? 0.2 : 0.1)) * 1.08 : 4,
    W = Math.max(b * 1.6, 2);
  Z = Math.max(Z, ...ok.map((p) => p.z * 1.2 + 0.3));
  W = Math.max(W, ...ok.map((p) => Math.abs(p.x) * 1.18 + 0.4));
  if ((2 * W) / Z < RAZAO) W = (RAZAO * Z) / 2;
  else Z = (2 * W) / RAZAO;
  return { W, Z };
}
// bulbo: para cada nível, a maior distância em que o acréscimo ainda vale v, em raios que saem do centro da carga
export function bulbo(K, J, niv) {
  const b = meia(K),
    N = 64,
    far = 2.2 * Math.hypot(J.W, J.Z),
    X = (x) => (((x + J.W) / (2 * J.W)) * 100).toFixed(2),
    Y = (z) => ((z / J.Z) * 100).toFixed(2);
  return niv.map((L) => {
    const pts = [];
    for (let i = 1; i < N; i++) {
      const t = (i / N - 0.5) * PI,
        sx = Math.sin(t),
        cz = Math.cos(t),
        f = (r) => delta(K, r * sx, 0, r * cz, 40) >= L;
      let r1 = far,
        r0 = 0;
      for (let r = far; r > far * 0.002; r *= 0.88) {
        if (f(r)) {
          r0 = r;
          break;
        }
        r1 = r;
      }
      if (!r0) {
        pts.push([0, 0]);
        continue;
      }
      for (let k = 0; k < 14; k++) {
        const m = (r0 + r1) / 2;
        if (f(m)) r0 = m;
        else r1 = m;
      }
      pts.push([r0 * sx, r0 * cz]);
    }
    return { d: 'M' + X(-b) + ' 0' + pts.map((p) => 'L' + X(p[0]) + ' ' + Y(p[1])).join('') + 'L' + X(b) + ' 0Z', pts };
  });
}
export const NICE = [5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1, 0.5, 0.2, 0.1];
export function niveis(K, J) {
  if (K.t !== 'pon')
    return (K.t === 'fai' ? [0.9, 0.7, 0.5, 0.3, 0.2] : [0.9, 0.7, 0.5, 0.3, 0.2, 0.1]).map((f) => ({ v: f * K.v.q, n: fm(f, 1) + 'q' }));
  const v0 = bous(K.v.P, 0, 0, J.Z * 0.25),
    k = NICE.findIndex((n) => n <= v0);
  return NICE.slice(k, k + 4).map((v) => ({ v, n: fx(v) + ' kPa' }));
}
// pontos que caem no mesmo lugar do desenho viram um marcador só
export function marcas(P, sel, kx, kz, X, Y, larg, vivo, esc) {
  const g = [];
  P.forEach((p) => {
    const q = g.find((o) => Math.abs(o[0][kx] - p[kx]) < 1e-6 && Math.abs(o[0][kz] - p[kz]) < 1e-6);
    if (q) q.push(p);
    else g.push([p]);
  });
  return g.map((o) => {
    const on = o.find((p) => p.i === sel),
      p = on || o[0],
      l = X(p[kx]),
      mais = o.length > 1,
      fora = vivo && o.every((q) => Math.abs(q.y) > 1e-6);
    return {
      l: pc(l),
      t: pc(Y(p[kz])),
      n: o.map((q) => LETRAS[q.i % 26]).join(' e '),
      v: p.ok ? fk(p.ds) + ' kPa' : '',
      temV: !!(on && p.ok && larg),
      on: on ? 'true' : 'false',
      zi: on ? 5 : 3,
      st: fora && !on ? 'dashed' : 'solid',
      bg: on ? (esc ? '#ffc83d' : '#14213d') : '#ffffff',
      tx: on && !esc ? '#ffffff' : '#14213d',
      sz: on ? '34px' : '30px',
      pd: mais ? '9px' : '0px',
      i: p.i,
      grupo: o.map((q) => q.i),
      tf: 'translate(' + (l > 88 ? '-85%' : l < 12 ? '-15%' : '-50%') + ', ' + (Y(p[kz]) > 84 ? 'calc(-100% - 21px)' : '21px') + ')',
      nm: 'Ponto ' + o.map((q) => LETRAS[q.i % 26]).join(' e ') + '. Arraste ou use as setas para mover.',
    };
  });
}
// ---------- desenho do corte X–Z
export function desenho(K, P, sel, ver, vx, J, mem) {
  const W = J.W,
    Z = J.Z,
    X = (x) => ((x + W) / (2 * W)) * 100,
    Y = (z) => (z / Z) * 100,
    b = K.ok ? meia(K) : 0;
  const sx = passo(2 * W, 9),
    sz = passo(Z, 7),
    cx = [],
    cz = [];
  for (let v = Math.ceil(-W / sx) * sx; v <= W + 1e-9; v += sx) cx.push({ l: pc(X(v)), n: fx(v) });
  for (let v = sz; v <= Z + 1e-9; v += sz) cz.push({ t: pc(Y(v)), n: fx(v) });
  const grade =
    cx.map((c) => 'M' + parseFloat(c.l).toFixed(2) + ' 0V100').join('') + cz.map((c) => 'M0 ' + parseFloat(c.t).toFixed(2) + 'H100').join('');
  const setas = [];
  if (K.ok) {
    if (K.t === 'pon') setas.push({ l: pc(X(0)) });
    else {
      const n = Math.max(3, Math.min(11, Math.round(((2 * b) / (2 * W)) * 24)));
      for (let i = 0; i < n; i++) setas.push({ l: pc(X(-b + (2 * b * (i + 0.5)) / n)) });
    }
  }
  let lin = [];
  const rot = [];
  if (K.ok && ver.b) {
    const ch = JSON.stringify([K.t, K.v, K.abaco, W, Z]);
    if (mem.ch !== ch) {
      const niv = niveis(K, J);
      mem.ch = ch;
      mem.niv = niv;
      mem.b = bulbo(
        K,
        J,
        niv.map((n) => n.v),
      );
    }
    lin = mem.b; // o nome de cada linha fica do lado esquerdo, longe do eixo, onde os pontos costumam estar
    mem.niv.forEach((n, i) => {
      const p = mem.b[i].pts[17 + i];
      const u = rot[rot.length - 1];
      if (p && p[1] > Z * 0.03 && Math.abs(p[0]) < W * 0.93 && p[1] < Z * 0.95 && (!u || Y(p[1]) - parseFloat(u.t) > 6.5))
        rot.push({ l: pc(X(p[0])), t: pc(Y(p[1])), n: n.n });
    });
  }
  const d21 =
    K.ok && K.t !== 'pon' && ver.d
      ? 'M' + X(-b).toFixed(2) + ' 0L' + X(-b - Z / 2).toFixed(2) + ' 100M' + X(b).toFixed(2) + ' 0L' + X(b + Z / 2).toFixed(2) + ' 100'
      : '';
  const vis = P.filter((p) => p.okX && p.okZ),
    pts = marcas(vis, sel, 'x', 'z', X, Y, true, K.t === 'ret');
  const vert = K.ok && vx !== null && Math.abs(vx) <= W ? pc(X(vx)) : '',
    fora = K.t === 'ret' ? vis.filter((p) => Math.abs(p.y) > 1e-6) : [];
  const leg = [];
  if (K.ok) {
    leg.push('Arraste os pontos para mudar x e z.');
    if (lin.length) leg.push(K.t === 'pon' ? 'Em cada linha, o acréscimo é o mesmo.' : 'Cada linha marca um acréscimo, em fração de q.');
    if (K.t === 'ret' && fora.length) {
      const l = fora.map((p) => LETRAS[p.i % 26]);
      leg.push(
        'O corte passa em y = 0, e ' +
          (l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1] + ' ficam' : l[0] + ' fica') +
          ' fora dele.',
      );
    }
  }
  return {
    W,
    Z,
    cx,
    cz,
    grade,
    setas,
    barra: K.ok && K.t !== 'pon',
    bl: pc(X(-b)),
    bw: pc(X(b) - X(-b)),
    cor: TIPOS[K.t].cor,
    lin,
    rot,
    d21,
    pts,
    vert,
    temV: !!vert,
    tem: K.ok,
    vazio: !K.ok,
    falta: 'Informe a carga para ver o corte e o bulbo de tensões.',
    leg: leg.join(' '),
    alt:
      'Corte do terreno com a carga ' +
      TIPOS[K.t].n.toLowerCase() +
      ' na superfície e ' +
      vis.length +
      (vis.length === 1 ? ' ponto' : ' pontos') +
      ' de análise',
  };
}
// ---------- vista de cima
export function janPlanta(K, P) {
  const ok = P.filter((p) => p.okX),
    b = K.ok ? meia(K) : 0,
    c = !K.ok ? 1 : K.t === 'ret' ? K.v.C / 2 : K.t === 'cir' ? K.v.R : 1;
  let H = Math.max(c * 1.3, ...ok.map((p) => Math.abs(p.y) * 1.35 + 0.2)),
    W = Math.max(b * 1.25, ...ok.map((p) => Math.abs(p.x) * 1.15 + 0.3));
  if (W / H < RPL) W = RPL * H;
  else H = W / RPL;
  return { W, H };
}
export function planta(K, P, sel, J, esc) {
  const { W, H } = J,
    X = (x) => ((x + W) / (2 * W)) * 230,
    Y = (y) => ((H - y) / (2 * H)) * 100,
    b = K.ok ? meia(K) : 0;
  let forma = '';
  if (K.ok) {
    const x0 = X(-b).toFixed(2),
      x1 = X(b).toFixed(2);
    if (K.t === 'ret') forma = 'M' + x0 + ' ' + Y(K.v.C / 2).toFixed(2) + 'H' + x1 + 'V' + Y(-K.v.C / 2).toFixed(2) + 'H' + x0 + 'Z';
    else if (K.t === 'fai') forma = 'M' + x0 + ' -5H' + x1 + 'V105H' + x0 + 'Z';
    else {
      const r = (K.t === 'cir' ? (b / W) * 115 : 2.5).toFixed(2);
      forma = 'M' + (115 - r) + ' 50a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0Z';
    }
  }
  return {
    forma,
    pts: marcas(
      P.filter((p) => p.okX && p.okY),
      sel,
      'x',
      'y',
      (x) => X(x) / 2.3,
      Y,
      false,
      false,
      esc,
    ),
    leg: K.t === 'ret' ? 'x para a direita, y para cima' : K.t === 'fai' ? 'A faixa continua em y' : 'x para a direita',
    alt: 'Vista de cima da carga ' + TIPOS[K.t].n.toLowerCase() + ' e dos pontos',
  };
}
// ---------- gráfico com a profundidade, numa vertical
export function grafico(K, P, J, vx, vy, ver, cor) {
  if (!K.ok)
    return {
      tem: false,
      mh: 'auto',
      vz: 'vz',
      tem21: false,
      vazio: true,
      falta: 'Informe a carga para ver o gráfico.',
      lin: [],
      tx: [],
      ty: [],
      grade: '',
      dots: [],
      alt: 'Gráfico sem dados',
    };
  const Z = J.Z,
    n = 90,
    zs = [];
  for (let i = 1; i <= n; i++) zs.push((Z * i) / n);
  const ex = zs.map((z) => [delta(K, vx, vy, z), z]),
    d2 = K.t !== 'pon' && ver.d ? zs.map((z) => [dois(K.t, K.v, vx, vy, z), z]).filter((e) => e[0] > 0) : [],
    tem21 = d2.length > 1;
  const xb0 = K.t === 'pon' ? Math.max(...ex.filter((e) => e[1] >= Z * 0.15).map((e) => e[0])) : K.v.q,
    sx = passo(xb0, 6),
    xb = Math.ceil(xb0 / sx - 1e-9) * sx || sx;
  const X = (v) => (Math.min(v, xb) / xb) * 100,
    Y = (z) => (z / Z) * 100,
    sy = passo(Z, 8);
  const tx = [],
    ty = [];
  for (let i = 0; i * sx <= xb + 1e-9; i++) tx.push({ n: fx(i * sx), p: pc(X(i * sx)) });
  for (let i = 0; i * sy <= Z + 1e-9; i++) ty.push({ n: fx(i * sy), p: pc(Y(i * sy)) });
  const path = (a) => a.map(([v, z], i) => (i ? 'L' : 'M') + X(v).toFixed(2) + ' ' + Y(z).toFixed(2)).join('');
  const lin = [{ d: path(ex), c: cor, tr: 'none' }];
  if (tem21) lin.push({ d: path(d2), c: 'var(--tx2)', tr: '7 6' });
  const dots = P.filter((p) => p.ok && Math.abs(p.x - vx) < 1e-6 && Math.abs(p.y - vy) < 1e-6).map((p) => ({
    l: pc(X(p.ds)),
    t: pc(Y(p.z)),
    n: LETRAS[p.i % 26],
  }));
  return {
    tem: true,
    mh: 'auto',
    vz: '',
    vazio: false,
    falta: '',
    lin,
    tx,
    ty,
    dots,
    tem21,
    grade:
      tx
        .slice(1)
        .map((t) => 'M' + parseFloat(t.p).toFixed(2) + ' 0V100')
        .join('') +
      ty
        .slice(1)
        .map((t) => 'M0 ' + parseFloat(t.p).toFixed(2) + 'H100')
        .join(''),
    alt:
      'Acréscimo de tensão com a profundidade na vertical x = ' +
      fx(vx) +
      ' m' +
      (K.t === 'ret' ? ', y = ' + fx(vy) + ' m' : '') +
      (tem21 ? ', comparado com o método 2:1' : ''),
  };
}
// ---------- a conta do ponto escolhido, com os números dele
export const gr = (a) => fm((a * 180) / PI, 1) + '°';
// ---------- a conta do ponto escolhido, com os números dele
export const par = (v) => (v < 0 ? '(' + fx(v) + ')' : fx(v));
export function somado(K, P, k) {
  const T = PERFIS[k][1],
    ok = P.filter((p) => p.ok).map((p) => ({ p, s: sigEf(T, p.z) })),
    mx = Math.max(1, ...ok.filter((o) => o.s !== null).map((o) => o.s + o.p.ds));
  const l = ok.map(({ p, s }) =>
    s === null
      ? { n: LETRAS[p.i % 26] + ', a ' + fx(p.z) + ' m', a: '0%', b: '0%', t: 'Abaixo do fim do perfil', r: '' }
      : { n: LETRAS[p.i % 26] + ', a ' + fx(p.z) + ' m', a: pc((s / mx) * 100), b: pc((p.ds / mx) * 100), t: '', r: f1(s + p.ds) + ' kPa' },
  );
  let z10 = null;
  const H = T[T.length - 1][0];
  for (let z = 0.05; z <= H; z += 0.05)
    if (delta(K, 0, 0, z, 60) <= 0.1 * sigEf(T, z)) {
      z10 = z;
      break;
    }
  return {
    l,
    obs:
      z10 !== null
        ? 'Sob o centro da carga, o acréscimo fica abaixo de 10% da tensão do solo a partir de ' +
          fm(z10, 1) +
          ' m. Muitos projetos usam esse limite para saber até onde calcular o recalque.'
        : 'Sob o centro da carga, o acréscimo ainda passa de 10% da tensão do solo no fim do perfil. O recalque pode vir de camadas mais fundas.',
  };
}
export const LUGAR = ['Centro', 'Borda', 'Borda lateral', 'Canto', 'Externo', 'Fora da área'];
export function inicio(p) {
  const e = p.exemplo || 'ret',
    b = copia(e === 'nada' ? VAZIO : EX[e] || EX.ret),
    c = CARGAS();
  c[b.t] = { ...c[b.t], ...b.c };
  return {
    t: b.t,
    c,
    P: b.pts,
    abaco: false,
    sel: Number(p.ponto) || 0,
    vt: 'pt',
    ver: { b: true, d: true },
    pf: 0,
    meus: [],
    nomeEx: '',
    ex: p.janela === 'exemplos',
    limpando: false,
  };
}
