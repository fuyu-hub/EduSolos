import { copia, f1, f2, lim, mn, num, passo, pc, tem } from './comum.js';

// ---------- tensões geostáticas: σv, u, σ'v e as horizontais com K0
export const EX = {
  aa: {
    nome: 'Areia sobre argila',
    txt: "Duas camadas, com o nível d'água a 3 m.",
    cor: '#ffc83d',
    L: [
      { nome: 'Areia média', tipo: 'ar', h: '4', gn: '17,5', gs: '19,2', k0: '0,45', imp: false, pz: '' },
      { nome: 'Argila rija', tipo: 'ag', h: '6', gn: '', gs: '18,8', k0: '0,6', imp: false, pz: '' },
    ],
    a: { na: '3', hc: '', gw: '10', q0: '', dz: '' },
  },
  fc: {
    nome: 'Franja capilar',
    txt: "Água subindo 1 m acima do nível d'água.",
    cor: '#2f8fd8',
    L: [
      { nome: 'Aterro', tipo: 'at', h: '1,5', gn: '17', gs: '19', k0: '0,5', imp: false, pz: '' },
      { nome: 'Silte', tipo: 'si', h: '3', gn: '18', gs: '19,5', k0: '0,55', imp: false, pz: '' },
      { nome: 'Argila mole', tipo: 'ag', h: '5', gn: '', gs: '15,5', k0: '0,7', imp: false, pz: '' },
    ],
    a: { na: '3', hc: '1', gw: '10', q0: '', dz: '' },
  },
  aq: {
    nome: 'Aquíferos separados',
    txt: 'Argila impermeável entre duas areias com níveis diferentes.',
    cor: '#8a5cd6',
    L: [
      { nome: 'Areia fina', tipo: 'ar', h: '3', gn: '17', gs: '19', k0: '0,45', imp: false, pz: '' },
      { nome: 'Argila impermeável', tipo: 'ag', h: '2', gn: '19', gs: '20,5', k0: '0,8', imp: true, pz: '' },
      { nome: 'Areia grossa', tipo: 'ar', h: '5', gn: '', gs: '20', k0: '0,38', imp: false, pz: '1' },
    ],
    a: { na: '2', hc: '0,5', gw: '10', q0: '', dz: '' },
  },
};
export const TIPOS = [
  ['ar', 'Areia', '#ffe7a8', 'radial-gradient(#14213d45 1.2px, #0000 1.7px) 0 0/10px 10px'],
  ['pd', 'Pedregulho', '#f6cdb8', 'radial-gradient(circle, #14213d50 2.6px, #0000 3.2px) 0 0/16px 16px'],
  ['si', 'Silte', '#d5e7f7', 'repeating-linear-gradient(0deg, #0000 0 10px, #14213d30 10px 11px)'],
  ['ag', 'Argila', '#ddd0f2', 'repeating-linear-gradient(45deg, #0000 0 9px, #14213d38 9px 10px)'],
  ['at', 'Aterro', '#e3e6ec', 'repeating-linear-gradient(-45deg, #0000 0 6px, #14213d26 6px 7px, #0000 7px 13px)'],
];
export const TIPO = {};
TIPOS.forEach(([k, n, c, p]) => (TIPO[k] = { n, c, p }));
export const IMP = 'repeating-linear-gradient(-45deg, #0000 0 9px, #14213d38 9px 10px), ';
export const CAMADA = () => ({ nome: '', tipo: 'ar', h: '', gn: '', gs: '', k0: '', imp: false, pz: '' });
export const VAZIO = { L: [], a: { na: '', hc: '', gw: '10', q0: '', dz: '' } };
export const SERIES = [
  ['sv', 'σv, total vertical', '#c9421a', ''],
  ['u', 'u, pressão neutra', '#2f8fd8', ''],
  ['ev', 'σ′v, efetiva vertical', '#1f9e6e', ''],
  ['eh', 'σ′h, efetiva horizontal', '#8a5cd6', '7 5'],
  ['th', 'σh, total horizontal', '#d4479b', '2 5'],
];
// lê as camadas e monta o perfil
export function perfil(L0, A0) {
  const gw = num(A0.gw),
    na = num(A0.na),
    hc = num(A0.hc),
    q0 = num(A0.q0),
    dz = num(A0.dz);
  const okW = tem(gw) && gw > 0,
    W = okW ? gw : 10;
  const ar = {
    gw: W,
    okW,
    na: tem(na) ? na : null,
    hc: tem(hc) ? hc : 0,
    q0: tem(q0) ? q0 : 0,
    dz: tem(dz) && dz > 0 ? dz : null,
    ruim: { gw: isNaN(gw) || (!okW && gw !== null), na: isNaN(na), hc: isNaN(hc), q0: isNaN(q0), dz: isNaN(dz) || dz === 0 },
  };
  let z = 0;
  const cam = [],
    av = [];
  L0.forEach((l, i) => {
    const h = num(l.h),
      gn = num(l.gn),
      gs = num(l.gs),
      k0 = num(l.k0),
      pz = num(l.pz);
    const ok = tem(h) && h > 0 && tem(gs) && gs > 0;
    const c = {
      i,
      nome: l.nome.trim() || 'Camada ' + (i + 1),
      tipo: TIPO[l.tipo] ? l.tipo : 'ar',
      h,
      gn: tem(gn) && gn > 0 ? gn : gs,
      temGn: tem(gn) && gn > 0,
      gs,
      k0: tem(k0) && k0 > 0 ? k0 : null,
      imp: !!l.imp,
      pz: tem(pz) ? pz : null,
      ok,
    };
    if (!ok) {
      av.push(c.nome + ': falta a espessura ou o γsat.');
      return;
    }
    if (c.temGn && gn > gs) av.push(c.nome + ': o γnat ficou maior que o γsat.');
    if (c.k0 !== null && c.k0 > 1) av.push(c.nome + ': K0 maior que 1 indica solo intensamente pré-adensado. Confira o valor.');
    c.z0 = z;
    c.z1 = z + h;
    z += h;
    cam.push(c);
  });
  // regiões de água: um nível d'água por trecho, separados pelas camadas impermeáveis
  let zw = ar.na,
    hcR = ar.hc,
    reg = 0;
  cam.forEach((c, k) => {
    if (c.imp) {
      c.zwA = zw;
      c.hcA = hcR;
      return;
    }
    if (k > 0 && cam[k - 1].imp) {
      reg++;
      zw = c.pz !== null ? c.pz : ar.na;
      hcR = 0;
      c.conf = true;
    }
    c.zw = zw;
    c.hc = hcR;
    c.reg = reg;
  });
  const H = z;
  if (ar.na !== null && H > 0 && ar.na > H) av.push("O nível d'água está abaixo do fim do perfil.");
  return { cam, ar, H, av };
}
// pressão neutra numa camada permeável
export const uPerm = (c, z, W) => (c.zw === null ? 0 : z >= c.zw ? W * (z - c.zw) : z >= c.zw - c.hc ? -W * (c.zw - z) : 0);
export const satP = (c, z) => c.zw !== null && z >= c.zw - c.hc - 1e-9;
export function tensoes(P) {
  const { cam, ar } = P,
    W = ar.gw;
  // u nas camadas impermeáveis: varia em linha reta entre o topo e a base
  cam.forEach((c, k) => {
    if (!c.imp) return;
    const ac = cam
        .slice(0, k)
        .reverse()
        .find((x) => !x.imp),
      ab = cam.slice(k + 1).find((x) => !x.imp);
    c.ut = ac ? uPerm(ac, c.z0, W) : 0;
    c.ub = ab ? uPerm(ab, c.z1, W) : c.zwA === null ? 0 : Math.max(0, W * (c.z1 - c.zwA));
    c.satT = c.zwA !== null && c.zwA - c.hcA <= c.z1;
    c.tSat = c.zwA === null ? Infinity : Math.max(c.z0, c.zwA - c.hcA);
  });
  const lim1 = (c) => (c.imp ? c.tSat : c.zw === null ? Infinity : Math.max(c.z0, c.zw - c.hc));
  const gam = (c, z, lado) => {
    const t = lim1(c);
    return (lado > 0 ? z >= t - 1e-9 : z > t + 1e-9) ? c.gs : c.gn;
  };
  const sv = (k, z) => {
    let s = ar.q0;
    for (let j = 0; j < k; j++) s += integ(cam[j], cam[j].z0, cam[j].z1);
    return s + integ(cam[k], cam[k].z0, z);
  };
  const integ = (c, a, b) => {
    const t = Math.min(Math.max(lim1(c), a), b);
    return (t - a) * c.gn + (b - t) * c.gs;
  };
  // no topo da franja a água aparece de uma vez: logo acima, u = 0
  const uu = (c, z, lado) =>
    lado < 0 && !c.imp && c.zw !== null && c.hc > 0 && Math.abs(z - (c.zw - c.hc)) < 1e-9
      ? 0
      : c.imp
        ? c.ut + ((c.ub - c.ut) * (z - c.z0)) / (c.z1 - c.z0)
        : uPerm(c, z, W);
  const ponto = (k, z, lado, rot) => {
    const c = cam[k],
      s = sv(k, z),
      u = uu(c, z, lado),
      e = s - u,
      eh = c.k0 !== null ? c.k0 * e : null;
    return { z, k, lado, rot, g: gam(c, z, lado), sv: s, u, ev: e, eh, th: eh !== null ? eh + u : null };
  };
  const pts = [];
  cam.forEach((c, k) => {
    const zs = new Map();
    const add = (z, r) => {
      if (z > c.z0 + 1e-9 && z < c.z1 - 1e-9) {
        const key = z.toFixed(4);
        zs.set(key, { z, r: zs.has(key) ? [zs.get(key).r, r].filter(Boolean).join(', ') : r });
      }
    };
    if (!c.imp && c.zw !== null) {
      add(c.zw, c.conf ? 'nível piezométrico' : 'NA');
      if (c.hc > 0) add(c.zw - c.hc, 'topo da franja capilar');
    }
    if (ar.dz) for (let z = Math.ceil((c.z0 + 1e-9) / ar.dz) * ar.dz; z < c.z1 - 1e-9; z += ar.dz) add(z, '');
    pts.push({ ...ponto(k, c.z0, 1, k === 0 ? 'superfície' : 'topo de ' + c.nome), ini: true });
    [...zs.values()]
      .sort((a, b) => a.z - b.z)
      .forEach((q) => {
        if (q.r.includes('topo da franja')) pts.push(ponto(k, q.z, -1, 'logo acima da franja'));
        pts.push(ponto(k, q.z, 1, q.r));
      });
    pts.push(ponto(k, c.z1, -1, k === cam.length - 1 ? 'fim do perfil' : 'fim de ' + c.nome));
  });
  const naqui = (z) => {
    let k = cam.findIndex((c) => z >= c.z0 - 1e-9 && z < c.z1 - 1e-9);
    if (k < 0) k = cam.length - 1;
    return k;
  };
  return { pts, em: (z) => ponto(naqui(z), lim(z, 0, P.H), 1, '') };
}
// ---------- desenho do perfil
export function desenho(P, sel) {
  const H = P.H,
    Y = (z) => (H > 0 ? (z / H) * 100 : 0);
  const faixas = P.cam.map((c) => {
    const t = TIPO[c.tipo],
      alto = (c.z1 - c.z0) / H;
    return {
      y: pc(Y(c.z0)),
      h: pc(Y(c.z1) - Y(c.z0)),
      bg: (c.imp ? IMP : '') + t.p + ', ' + t.c,
      nome: c.nome,
      d:
        alto > 0.11
          ? 'h ' + f1(c.h) + ' m · γsat ' + f1(c.gs) + (c.temGn ? ' · γnat ' + f1(c.gn) : '') + (c.k0 !== null ? ' · K0 ' + f2(c.k0) : '')
          : '',
      mostra: alto > 0.055,
      imp: c.imp,
      ed: 'Editar a camada ' + c.nome,
      bd: sel === c.i ? '4px solid #1d4fc4' : '0px solid #0000',
      i: c.i,
    };
  });
  const cotas = [];
  const vistos = new Set();
  [0, ...P.cam.map((c) => c.z1)].forEach((z) => {
    const k = z.toFixed(3);
    if (!vistos.has(k)) {
      vistos.add(k);
      cotas.push({ y: pc(Y(z)), n: f1(z) + ' m' });
    }
  });
  const aguas = [];
  if (P.ar.na !== null && P.ar.na <= H)
    aguas.push({
      y: pc(Y(P.ar.na)),
      n: 'NA ' + f1(P.ar.na) + ' m',
      st: '3px dashed #1f6fb8',
      bg: '#1f6fb8',
      fy: pc(Y(Math.max(0, P.ar.na - P.ar.hc))),
      fh: pc(Y(P.ar.na) - Y(Math.max(0, P.ar.na - P.ar.hc))),
      temF: P.ar.hc > 0,
    });
  P.cam
    .filter((c) => c.conf && c.pz !== null && c.pz <= H)
    .forEach((c) =>
      aguas.push({ y: pc(Y(c.pz)), n: 'Piezométrico ' + f1(c.pz) + ' m', st: '3px dotted #8a5cd6', bg: '#6d43b8', fy: '0%', fh: '0%', temF: false }),
    );
  return {
    faixas,
    cotas,
    aguas,
    alt:
      'Perfil com ' +
      P.cam.length +
      (P.cam.length === 1 ? ' camada' : ' camadas') +
      ' e ' +
      f1(H) +
      ' m de profundidade' +
      (P.ar.na !== null ? ", nível d'água a " + f1(P.ar.na) + ' m' : ''),
  };
}
// ---------- gráfico das tensões com a profundidade
export function grafico(P, T, ver) {
  const on = SERIES.filter(([k]) => ver[k]);
  const vals = [];
  T.pts.forEach((p) =>
    on.forEach(([k]) => {
      if (p[k] !== null) vals.push(p[k]);
    }),
  );
  if (!T.pts.length || !vals.length)
    return {
      tem: false,
      vazio: true,
      falta: T.pts.length ? 'Escolha ao menos uma tensão para ver.' : 'Adicione camadas para ver as tensões.',
      lin: [],
      tx: [],
      ty: [],
      grade: '',
      aguas: [],
      zero: '',
      alt: 'Gráfico sem dados',
    };
  let xa = Math.min(0, ...vals),
    xb = Math.max(...vals);
  const sx = passo(xb - xa || 10, 6);
  xa = Math.floor(xa / sx) * sx;
  xb = Math.ceil(xb / sx) * sx || sx;
  const H = P.H,
    sy = passo(H, 8),
    X = (v) => ((v - xa) / (xb - xa)) * 100,
    Y = (z) => (z / H) * 100;
  const xv = [],
    yv = [];
  for (let i = 0; xa + i * sx <= xb + 1e-9; i++) xv.push(xa + i * sx);
  for (let i = 0; i * sy <= H + 1e-9; i++) yv.push(i * sy);
  if (H - yv[yv.length - 1] > sy * 0.35) yv.push(H);
  const lin = on.map(([k, , c, d]) => ({
    d: T.pts
      .filter((p) => p[k] !== null)
      .map((p, i) => (i ? 'L' : 'M') + X(p[k]).toFixed(2) + ' ' + Y(p.z).toFixed(2))
      .join(''),
    c,
    tr: d || 'none',
    w: k === 'u' ? 3 : 3,
  }));
  return {
    tem: true,
    vazio: false,
    falta: '',
    lin,
    tx: xv.map((v) => ({ n: mn(String(Math.round(v * 1000) / 1000)).replace('.', ','), p: pc(X(v)) })),
    ty: yv.map((z) => ({ n: f1(z).replace(',0', ''), p: pc(Y(z)) })),
    grade:
      xv
        .slice(1)
        .map((v) => 'M' + X(v).toFixed(2) + ' 0V100')
        .join('') +
      yv
        .slice(1)
        .map((z) => 'M0 ' + Y(z).toFixed(2) + 'H100')
        .join(''),
    zero: xa < 0 ? 'M' + X(0).toFixed(2) + ' 0V100' : '',
    aguas: P.ar.na !== null && P.ar.na <= H ? [{ y: pc(Y(P.ar.na)) }] : [],
    alt: 'Gráfico das tensões até ' + f1(H) + ' m: ' + on.map(([, n]) => n).join(', '),
  };
}
export function inicio(p) {
  const e = p.exemplo || 'aa',
    b = copia(e === 'nada' ? VAZIO : EX[e] || EX.aa);
  const f =
    p.janela === 'nova'
      ? { modo: 'nova', i: b.L.length, d: CAMADA() }
      : p.janela === 'editar' && b.L.length
        ? { modo: 'editar', i: b.L.length - 1, d: copia(b.L[b.L.length - 1]) }
        : null;
  return {
    L: b.L,
    a: b.a,
    form: f,
    zs: p.sonda || '',
    ver: { sv: true, u: true, ev: true, eh: false, th: false },
    meus: [],
    nomeEx: '',
    ex: p.janela === 'exemplos',
    limpando: false,
  };
}

// ---------- perfil do solo em desenho técnico (SVG): folha branca, traço escuro, hachuras por tipo
const VB = { W: 440, x0: 72, x1: 428, y0: 22 };
/**
 * Geometria do perfil. Sem op, 440 de largura e altura pela profundidade.
 * op.W e op.alt desenham na medida da caixa, 1:1 com a tela (o texto fica sempre do mesmo tamanho).
 */
export function desenhoSvg(P, sel, op = {}) {
  const H = P.H,
    W = Math.max(300, Math.round(op.W || VB.W)),
    alt = op.alt ? Math.max(200, Math.round(op.alt)) : Math.max(260, Math.min(400, 24 * H + 110)),
    Y = (z) => VB.y0 + (H > 0 ? (z / H) * alt : 0),
    // cada nível piezométrico tem um tubo do lado de fora do quadro, à direita
    nP = P.cam.filter((c) => c.conf && c.pz !== null && c.pz <= H).length,
    x1 = W - 12 - nP * 34,
    // quadro estreito: os dados da camada vão numa coluna só, e o bloco fica mais alto
    estreito = x1 - VB.x0 < 280;
  // faixas onde o texto das camadas não entra: a linha d'água com o rótulo "NA" e as linhas piezométricas
  const proibido = [];
  if (P.ar.na !== null && P.ar.na <= H) proibido.push([Y(P.ar.na) - 28, Y(P.ar.na) + 22]);
  P.cam.forEach((c) => {
    if (c.conf && c.pz !== null && c.pz <= H) proibido.push([Y(c.pz) - 28, Y(c.pz) + 24]);
  });
  const livre = (a, b) => !proibido.some(([u, v]) => a < v && b > u);
  const cam = P.cam.map((c) => {
    const ya = Y(c.z0),
      yb = Y(c.z1),
      px = yb - ya;
    return {
      i: c.i,
      nome: c.nome,
      tipo: c.tipo,
      imp: c.imp,
      ya,
      yb,
      px,
      gs: f1(c.gs),
      gn: c.temGn ? f1(c.gn) : null,
      h: f1(c.h),
      k0: c.k0 !== null ? f2(c.k0) : null,
      ...(() => {
        // bloco de texto: nome + dados (96 px) ou só o nome (34 px), no primeiro trecho sem linha d'água
        for (const [nivel, alto] of [[2, estreito ? 30 + 22 * ((c.temGn ? 2 : 1) + (c.k0 !== null ? 2 : 1)) : 84], [1, 30]])
          for (let t = 6; t + alto <= px - 6; t += 6) if (livre(ya + t, yb - (px - t - alto))) return { nivel, ty: ya + t };
        // sem trecho livre: o nome fica no topo, com contorno branco para ler por cima da linha
        return px >= 44 ? { nivel: 1, ty: ya + 6, aperto: true } : { nivel: 0, ty: ya };
      })(),
      sel: sel === c.i,
      ed: 'Editar a camada ' + c.nome,
    };
  });
  const cotas = [];
  const vistos = new Set();
  [0, ...P.cam.map((c) => c.z1)].forEach((z) => {
    const k = z.toFixed(3);
    if (!vistos.has(k)) {
      vistos.add(k);
      cotas.push({ y: Y(z), n: f1(z) + ' m' });
    }
  });
  const na = P.ar.na !== null && P.ar.na <= H ? { y: Y(P.ar.na), n: f1(P.ar.na) + ' m', fy: Y(Math.max(0, P.ar.na - P.ar.hc)), temF: P.ar.hc > 0 } : null;
  const piez = P.cam
    .filter((c) => c.conf && c.pz !== null && c.pz <= H)
    .map((c) => ({ y: Y(c.pz), n: f1(c.pz) + ' m', nome: c.nome, ya: Y(c.z0), yb: Y(c.z1) }));
  return {
    ...VB,
    W,
    x1,
    estreito,
    H: alt + VB.y0 + 22,
    yf: VB.y0 + alt,
    cam,
    cotas,
    na,
    piez,
    alt:
      'Perfil com ' +
      P.cam.length +
      (P.cam.length === 1 ? ' camada' : ' camadas') +
      ' e ' +
      f1(H) +
      ' m de profundidade' +
      (P.ar.na !== null ? ", nível d'água a " + f1(P.ar.na) + ' m' : ''),
  };
}
