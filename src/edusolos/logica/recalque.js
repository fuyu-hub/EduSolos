import { EX, PERFIS, PI, carga, delta, fx, sigEf } from './carga.js';
import { copia, fm, num, passo, pc, tem } from './comum.js';

// ---------- recalque por adensamento: quanto e em quanto tempo
export const lg = Math.log10;
// ---------- recalque por adensamento: quanto e em quanto tempo
export const CARGA_EX = EX;
export const CAM = (o) => ({ n: '', h: '', e0: '', cc: '', cs: '', vm: '', s0: '', ds: '', cv: '', dr: '2', ...o });
export const EXR = {
  ate: {
    nome: 'Aterro sobre argila mole',
    txt: 'Dois metros de aterro sobre 6 m de argila normalmente adensada.',
    cor: '#b98a5c',
    modo: 'dig',
    pf: 0,
    cg: 'ret',
    zt: '',
    L: [CAM({ n: 'Argila mole', h: '6', e0: '2,0', cc: '0,90', cs: '0,10', s0: '40', ds: '36', cv: '1,5' })],
  },
  sap: {
    nome: 'Sapata sobre argila rija',
    txt: 'A sapata de 6 × 8 m no perfil Areia sobre argila. A argila já foi mais carregada.',
    cor: '#1d4fc4',
    modo: 'tra',
    pf: 0,
    cg: 'ret',
    zt: '4',
    L: [CAM({ n: 'Argila rija', h: '6', e0: '0,80', cc: '0,25', cs: '0,04', vm: '120', cv: '3', dr: '1' })],
  },
  duas: {
    nome: 'Duas argilas',
    txt: 'Uma argila mole e uma média, separadas por areia.',
    cor: '#7a68e0',
    modo: 'dig',
    pf: 0,
    cg: 'ret',
    zt: '',
    L: [
      CAM({ n: 'Argila mole', h: '4', e0: '1,8', cc: '0,70', cs: '0,09', vm: '45', s0: '35', ds: '50', cv: '1' }),
      CAM({ n: 'Argila média', h: '3', e0: '1,1', cc: '0,35', cs: '0,05', vm: '130', s0: '75', ds: '40', cv: '2,5' }),
    ],
  },
};
export const VAZR = { modo: 'dig', pf: 0, cg: 'ret', zt: '', L: [CAM()] };
// porcentagem média de adensamento (Terzaghi) e o fator tempo que dá uma porcentagem
export const Um = (T) => {
  if (T <= 0) return 0;
  if (T < 0.05) return Math.sqrt((4 * T) / PI);
  let s = 0;
  for (let m = 0; m < 40; m++) {
    const M = (PI / 2) * (2 * m + 1);
    s += (2 / (M * M)) * Math.exp(-M * M * T);
  }
  return 1 - s;
};
// lê as camadas e calcula cada uma
export function camadas(s) {
  const K = carga(CARGA_EX[s.cg].t, CARGA_EX[s.cg].c),
    zt = num(s.zt);
  let z = tem(zt) ? zt : null;
  return s.L.map((l, i) => {
    const v = {},
      ruim = {};
    ['h', 'e0', 'cc', 'cs', 'vm', 's0', 'ds', 'cv'].forEach((k) => {
      v[k] = num(l[k]);
      ruim[k] = v[k] !== null && !(v[k] > 0);
    });
    const nome = (l.n || '').trim() || 'Camada ' + (i + 1),
      r = { i, nome, ...v, ruim, dr: l.dr, av: [], g: l.g || '', z0: z, z1: null, zm: null, ok: false };
    if (s.modo === 'tra') {
      r.s0 = null;
      r.ds = null;
      if (z !== null && tem(v.h) && v.h > 0) {
        r.zm = z + v.h / 2;
        r.z1 = z + v.h;
        z += v.h;
        r.s0 = sigEf(PERFIS[s.pf][1], r.zm);
        r.ds = delta(K, 0, 0, r.zm, 120);
        if (r.s0 === null) r.av.push(nome + ' passa do fim do perfil. Diminua a espessura ou o topo.');
      } else if (tem(v.h)) z = null;
    }
    const pos = (x) => tem(x) && x > 0;
    if (![v.h, v.e0, v.cc, r.s0, r.ds].every(pos)) return r;
    const sf = r.s0 + r.ds,
      temVm = pos(v.vm);
    let vm = temVm ? Math.max(v.vm, r.s0) : r.s0;
    if (temVm && v.vm < r.s0 * 0.98)
      r.av.push(
        nome + ': a σ′vm está menor que a σ′v0. A argila ainda estaria adensando sob o próprio peso, e a conta trata como normalmente adensada.',
      );
    const na = vm <= r.s0 * 1.02;
    if (na) vm = r.s0;
    if (!na && !pos(v.cs)) {
      r.av.push(nome + ': falta o Cs, porque parte do caminho fica abaixo da σ′vm.');
      return r;
    }
    const k = v.h / (1 + v.e0),
      caso = na ? 'na' : sf <= vm ? 'pa1' : 'pa2';
    const de = caso === 'na' ? v.cc * lg(sf / r.s0) : caso === 'pa1' ? v.cs * lg(sf / r.s0) : v.cs * lg(vm / r.s0) + v.cc * lg(sf / vm);
    if (pos(v.cs) && pos(v.cc) && v.cs >= v.cc) r.av.push(nome + ': o Cs costuma ser 5 a 10 vezes menor que o Cc. Confira os dois.');
    const ht = l.g ? s.L.filter((q) => q.g === l.g).reduce((a, q) => a + (num(q.h) || 0), 0) : v.h,
      hd = ht / (l.dr === '1' ? 1 : 2),
      temT = pos(v.cv);
    return { ...r, ok: true, sf, vmU: vm, na, caso, ocr: vm / r.s0, de, s: k * de, hd, temT, U: (t) => (temT ? Um((v.cv * t) / (hd * hd)) : 0) };
  });
}
export const tTxt = (a) =>
  a <= 0
    ? '0'
    : a < 0.25
      ? fm(Math.max(1, a * 365), 0) + (a * 365 < 1.5 ? ' dia' : ' dias')
      : a < 2
        ? fm(a * 12, 0) + ' meses'
        : a < 20
          ? fm(a, 1) + ' anos'
          : fm(a, 0) + ' anos';
export const cm = (m) => {
  const c = m * 100;
  return c >= 100 ? fm(c, 0) : c >= 1 ? fm(c, 1) : fm(c, 2);
};
// instante em que o recalque chega à fração f do total
export const tempoEm = (R, f) => {
  const ok = R.filter((r) => r.ok && r.temT),
    S = ok.reduce((a, r) => a + r.s, 0);
  if (!ok.length || !S) return null;
  const g = (t) => ok.reduce((a, r) => a + r.s * r.U(t), 0) / S;
  let a = 0,
    b = 1;
  while (g(b) < f && b < 1e6) b *= 2;
  for (let k = 0; k < 50; k++) {
    const m = (a + b) / 2;
    if (g(m) < f) a = m;
    else b = m;
  }
  return b;
};
// ---------- desenho do terreno recalcando
export function terreno(R, s, t, tra) {
  const H = 360,
    topo = 118,
    areia = 46,
    base = 44,
    ok = R.filter((r) => tem(r.h) && r.h > 0),
    hs = ok.reduce((a, r) => a + r.h, 0) || 1,
    alt = H - topo - areia - base,
    S = R.reduce((a, r) => a + (r.ok ? r.s : 0), 0) || 1,
    esc = 40 / S;
  const st = R.reduce((a, r) => a + (r.ok ? r.s * (r.temT ? r.U(t) : 0) : 0), 0),
    desce = st * esc,
    P = (v) => pc((v / H) * 100);
  let y = topo + desce + areia;
  const n = ok.length,
    liga = (i) => i >= 0 && i < n - 1 && ok[i].g && ok[i].g === ok[i + 1].g,
    nv = ok.filter((r, i) => i < n - 1 && !liga(i)).length,
    vao = 16,
    util = alt - vao * nv;
  const cam = ok.map((r, i) => {
    const h0 = (util * r.h) / hs,
      enc = r.ok ? r.s * (r.temT ? r.U(t) : 0) * esc : 0,
      h = h0 - enc,
      o = {
        y: P(y),
        h: P(h),
        n: r.nome,
        d: fx(r.h) + ' m',
        ag: r.ok && r.temT ? (0.62 * (1 - r.U(t))).toFixed(2) : '0',
        cima: r.ok && r.temT && r.U(t) < 0.97 && !liga(i - 1),
        baixo: r.ok && r.temT && r.U(t) < 0.97 && r.dr !== '1' && !liga(i),
        yc: P(y - 2),
        yb: P(y + h - 18),
        op: r.ok && r.temT ? Math.max(0.15, 1 - r.U(t)).toFixed(2) : '0',
      };
    y += h + (i < n - 1 && !liga(i) ? vao : 0);
    return o;
  });
  const ult = ok[ok.length - 1];
  return {
    topo: P(topo),
    sup: P(topo + desce),
    hs: P(H - topo - desce),
    cam,
    base: P(base),
    rocha: !!(ult && ult.dr === '1'),
    baseN: ult && ult.dr === '1' ? 'Rocha: a água não sai por baixo' : 'Areia',
    aterro: !tra,
    sapata: tra,
    yE: P(topo + desce),
    dy: P(Math.max(0, desce)),
    temD: desce > 5,
    st: ok.some((r) => r.ok) ? cm(st) + ' cm' : 'sem dados',
    alt: 'Terreno com ' + n + (n === 1 ? ' camada' : ' camadas') + ' de argila, recalque de ' + cm(st) + ' cm',
  };
}
// ---------- caminho da camada: índice de vazios por tensão efetiva, em escala log
export function caminho(r) {
  if (!r || !r.ok)
    return {
      tem: false,
      vazio: true,
      mh: 'auto',
      vz: 'vz',
      un: '',
      falta: 'Complete os dados da camada para ver o caminho.',
      grade: '',
      lin: '',
      virg: '',
      rec: '',
      vm: '',
      temVm: false,
      tx: [],
      ty: [],
      dots: [],
      alt: 'Gráfico sem dados',
    };
  const xa = lg(Math.min(r.s0, r.vmU) * 0.6),
    xb = lg(Math.max(r.sf, r.vmU) * 1.45),
    e1 = r.e0 - r.de,
    evm = r.na ? r.e0 : r.e0 - r.cs * lg(r.vmU / r.s0),
    cs = tem(r.cs) ? r.cs : 0;
  const eV = (x) => evm - r.cc * (x - lg(r.vmU)),
    eR = (x) => r.e0 - cs * (x - lg(r.s0)),
    topo = Math.max(r.e0, eR(xa)) + r.de * 0.25,
    pe = Math.min(e1, eV(xb)) - r.de * 0.1,
    sy = passo(topo - pe, 6),
    ya = Math.floor(pe / sy) * sy,
    yb = Math.ceil(topo / sy) * sy;
  const X = (x) => ((x - xa) / (xb - xa)) * 100,
    Y = (e) => 100 - ((e - ya) / (yb - ya)) * 100,
    pt = (x, e) => X(x).toFixed(2) + ' ' + Y(e).toFixed(2);
  const mult = [1, 1.5, 2, 3, 5, 7],
    tx = [];
  for (let d = -1; d < 5; d++)
    mult.forEach((m) => {
      const v = m * 10 ** d,
        x = lg(v);
      if (x >= xa && x <= xb) tx.push({ n: fx(v), p: pc(X(x)) });
    });
  const ty = [];
  for (let i = 0; ya + i * sy <= yb + 1e-9; i++) ty.push({ n: fm(ya + i * sy, sy < 0.1 ? 2 : 1), p: pc(Y(ya + i * sy)) });
  const meio = r.caso === 'pa2' ? 'L' + pt(lg(r.vmU), evm) : '';
  return {
    tem: true,
    vazio: false,
    mh: 'auto',
    vz: '',
    falta: '',
    tx,
    ty,
    grade:
      tx.map((t) => 'M' + parseFloat(t.p).toFixed(2) + ' 0V100').join('') +
      ty
        .slice(1)
        .map((t) => 'M0 ' + parseFloat(t.p).toFixed(2) + 'H100')
        .join(''),
    virg: 'M' + pt(lg(r.vmU), evm) + 'L' + pt(xb, eV(xb)),
    rec: 'M' + pt(xa, eR(xa)) + 'L' + pt(lg(r.vmU), evm),
    lin: 'M' + pt(lg(r.s0), r.e0) + meio + 'L' + pt(lg(r.sf), e1),
    vm: r.na ? '' : 'M' + X(lg(r.vmU)).toFixed(2) + ' 0V100',
    temVm: !r.na,
    vmx: pc(X(lg(r.vmU))),
    vmn: 'σ′vm ' + fx(r.vmU),
    dots: [
      { l: pc(X(lg(r.s0))), t: pc(Y(r.e0)), n: 'antes', bg: '#ffffff' },
      { l: pc(X(lg(r.sf))), t: pc(Y(e1)), n: 'depois', bg: '#ffc83d' },
    ],
    alt: 'Índice de vazios de ' + r.nome + ' caindo de ' + fm(r.e0, 2) + ' para ' + fm(e1, 2),
  };
}
// ---------- recalque no tempo
export function noTempo(R, tmax, t) {
  const ok = R.filter((r) => r.ok && r.temT),
    S = ok.reduce((a, r) => a + r.s, 0);
  if (!ok.length)
    return {
      tem: false,
      vazio: true,
      mh: 'auto',
      vz: 'vz',
      un: '',
      falta: 'Informe o cv de cada camada para ver o recalque no tempo.',
      grade: '',
      lin: '',
      fim: '',
      sel: '',
      tx: [],
      ty: [],
      px: '0%',
      py: '0%',
      tn: '',
      alt: 'Gráfico sem dados',
    };
  const anos = tmax >= 2,
    k = anos ? 1 : 12,
    sx = passo(tmax * k, 7),
    M = S * 100,
    sy = passo(M * 1.08, 6),
    yb = Math.ceil((M * 1.04) / sy) * sy,
    X = (x) => (x / tmax) * 100,
    Y = (c) => (c / yb) * 100,
    f = (x) => ok.reduce((a, r) => a + r.s * r.U(x), 0) * 100;
  let d = '';
  for (let i = 0; i <= 80; i++) {
    const x = tmax * (i / 80) ** 2;
    d += (i ? 'L' : 'M') + X(x).toFixed(2) + ' ' + Y(f(x)).toFixed(2);
  }
  const tx = [];
  for (let i = 0; i * sx <= tmax * k + 1e-9; i++) tx.push({ n: fx(i * sx), p: pc(X((i * sx) / k)) });
  const ty = [];
  for (let i = 0; i * sy <= yb + 1e-9; i++) ty.push({ n: fx(i * sy), p: pc(Y(i * sy)) });
  return {
    tem: true,
    vazio: false,
    mh: 'auto',
    vz: '',
    falta: '',
    un: anos ? 'Tempo (anos)' : 'Tempo (meses)',
    tx,
    ty,
    grade:
      tx
        .slice(1)
        .map((q) => 'M' + parseFloat(q.p).toFixed(2) + ' 0V100')
        .join('') +
      ty
        .slice(1)
        .map((q) => 'M0 ' + parseFloat(q.p).toFixed(2) + 'H100')
        .join(''),
    lin: d,
    fim: 'M0 ' + Y(M).toFixed(2) + 'H100',
    sel: 'M' + X(t).toFixed(2) + ' 0V' + Y(f(t)).toFixed(2),
    px: pc(X(t)),
    py: pc(Y(f(t))),
    fy: pc(Y(M)),
    alt: 'Recalque crescendo com o tempo até ' + fm(M, 1) + ' cm',
  };
}
export const CASO = { na: 'Normalmente adensada', pa1: 'Pré-adensada, abaixo da σ′vm', pa2: 'Pré-adensada, passa da σ′vm' };
export function inicio(p) {
  const e = p.exemplo || 'ate',
    b = copia(e === 'nada' ? VAZR : EXR[e] || EXR.ate);
  return {
    modo: b.modo,
    pf: b.pf,
    cg: b.cg,
    zt: b.zt,
    L: b.L,
    sel: Number(p.camada) || 0,
    x: p.tempo === '' || p.tempo === undefined ? 55 : Number(p.tempo),
    meus: [],
    nomeEx: '',
    ex: p.janela === 'exemplos',
    limpando: false,
  };
}
