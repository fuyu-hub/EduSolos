import { EX, PERFIS, PI, carga, delta, fx, sigEf } from './carga.js';
import { copia, fm, num, passo, pc, tem } from './comum.js';
import { perfil, tensoes } from './tensoes.js';

// ---------- recalque por adensamento: quanto e em quanto tempo
export const lg = Math.log10;
export const CARGA_EX = EX;
export const CAM = (o) => ({ n: '', h: '', e0: '', cc: '', cs: '', vm: '', s0: '', ds: '', cv: '', dr: '2', ...o });
// ---------- perfil em três períodos: as camadas acima da argila no passado, hoje e no futuro
// cada período tem a sua lista, de cima para baixo; null quer dizer "igual ao presente"
export const ACIMA = (o) => ({ nome: '', tipo: 'at', h: '', gn: '', gs: '', ...o });
export const ARGILA = (o) => ({ nome: '', h: '', gn: '', gs: '', e0: '', cc: '', cs: '', cv: '', ...o });
export const PERIODOS = [
  ['pas', 'Passado', 'σ′vm', 'A maior carga que a argila já teve'],
  ['pre', 'Presente', 'σ′v0', 'O terreno de hoje'],
  ['fut', 'Futuro', 'σ′vf', 'Depois da obra'],
];
export const camadasDe = (s, p) => (p !== 'pre' && s.cam[p] ? s.cam[p] : s.cam.pre);
const somaH = (A) => A.reduce((a, l) => a + (num(l.h) > 0 ? num(l.h) : 0), 0);
const sem = (v) => (tem(v) ? String(Math.round(v * 1e6) / 1e6) : '');
// perfil do período no formato das Tensões geostáticas: camadas de cima, a argila e a base
export function periodo(s, p) {
  const A = camadasDe(s, p),
    ag = s.ag,
    hA = somaH(A),
    hAg = num(ag.h),
    na0 = num(s.na),
    // o nível d'água fica na mesma cota nos três períodos; é digitado como profundidade no presente
    na = tem(na0) ? na0 + hA - somaH(s.cam.pre) : null,
    rocha = s.dr === '1',
    hB = tem(hAg) && hAg > 0 ? Math.max(1.2, 0.2 * (hA + hAg)) : 1.5;
  const L = [
    ...A.map((l, i) => ({ ...l, nome: (l.nome || '').trim() || 'Camada ' + (i + 1), imp: false, k0: '', pz: '' })),
    { nome: (ag.nome || '').trim() || 'Argila', tipo: 'ag', h: ag.h, gn: ag.gn, gs: ag.gs, imp: false, k0: '', pz: '' },
    { nome: rocha ? 'Rocha (impermeável)' : 'Areia (drenante)', tipo: rocha ? 'pd' : 'ar', h: sem(hB), gn: '', gs: '20', imp: rocha, k0: '', pz: '' },
  ];
  const A0 = { na: na === null ? '' : sem(Math.max(0, na)), hc: '', gw: s.gw || '10', q0: '', dz: '' },
    P = perfil(L, A0),
    ok = P.cam.length === L.length && tem(hAg) && hAg > 0,
    // argila ainda sem espessura ou γsat: o desenho mostra uma argila de 6 m para ela poder ser tocada
    agOk = num(ag.h) > 0 && num(ag.gs) > 0,
    Ld = agOk ? null : L.map((l, i) => (i === L.length - 2 ? { ...l, nome: 'Argila: toque para preencher', h: '6', gs: '16' } : l)),
    zc = hA + (hAg > 0 ? hAg / 2 : 0),
    sig = ok ? tensoes(P).em(zc).ev : null;
  return {
    p,
    A,
    P,
    // para o desenho: as camadas que ainda faltam ficam de fora, menos a argila
    Pd: Ld ? perfil(Ld, A0) : P,
    agOk,
    ok,
    zc,
    hA,
    na,
    acima: tem(na) && na < 0,
    sig,
    nA: A.length,
    base: L.length - 1,
    arg: L.length - 2,
    av: P.av.filter((t) => !/fim do perfil/.test(t) && !(!agOk && t.startsWith(L[L.length - 2].nome + ':'))),
  };
}
// as três tensões no meio da argila e o recalque da camada
export function calcula(s) {
  const per = Object.fromEntries(PERIODOS.map(([p]) => [p, periodo(s, p)])),
    s0 = per.pre.sig,
    vm0 = per.pas.sig,
    sf = per.fut.sig,
    av = [];
  const todos = per.pas.ok && per.pre.ok && per.fut.ok;
  const ds = todos ? sf - s0 : null,
    passaVm = todos && vm0 > s0 * 1.02;
  if (todos && vm0 < s0 * 0.98)
    av.push('No passado a argila tinha menos carga que hoje. A maior tensão que ela já teve é a de hoje, então a conta a trata como normalmente adensada.');
  if (todos && ds <= 1e-9)
    av.push(
      ds < -1e-9
        ? 'No futuro a argila fica com menos carga que hoje. Ela incha um pouco em vez de recalcar, e esta ferramenta não calcula esse caso.'
        : 'No futuro a carga sobre a argila é a mesma de hoje, então não há recalque. Adicione o aterro ou a obra na aba Futuro.',
    );
  if (PERIODOS.some(([p]) => per[p].acima)) av.push("Em algum período o nível d'água fica acima do terreno. A conta considera a água na superfície.");
  const ag = s.ag,
    L = [
      CAM({
        n: (ag.nome || '').trim() || 'Argila',
        h: ag.h,
        e0: ag.e0,
        cc: ag.cc,
        cs: ag.cs,
        cv: ag.cv,
        dr: s.dr === '1' ? '1' : '2',
        s0: todos && s0 > 0 ? sem(s0) : '',
        ds: todos && ds > 1e-9 ? sem(ds) : '',
        vm: passaVm ? sem(vm0) : '',
      }),
    ];
  const R = camadas({ modo: 'dig', pf: 0, cg: 'ret', zt: '', L });
  return { per, R, r: R[0], s0, vm: todos ? Math.max(vm0, s0) : null, sf, ds, todos, av: [...av, ...R[0].av] };
}
const AREIA = (h, g) => ACIMA({ nome: 'Areia', tipo: 'ar', h, gn: g, gs: g });
export const EXR = {
  na: {
    nome: 'Aterro sobre argila normalmente adensada',
    txt: 'Areia sobre 8 m de argila. Hoje é a maior carga que ela já teve, e no futuro vem um aterro de 2,5 m.',
    cor: '#b98a5c',
    cam: {
      pre: [ACIMA({ nome: 'Areia grossa', tipo: 'ar', h: '2', gn: '18', gs: '18' })],
      pas: null,
      fut: [ACIMA({ nome: 'Aterro', h: '2,5', gn: '19', gs: '19' }), ACIMA({ nome: 'Areia grossa', tipo: 'ar', h: '2', gn: '18', gs: '18' })],
    },
    ag: ARGILA({ nome: 'Argila mole', h: '8', gn: '16,5', gs: '16,5', e0: '1,2', cc: '0,45', cs: '0,06', cv: '2,5' }),
    dr: '2',
    na: '1',
  },
  pa1: {
    nome: 'Argila que já teve mais carga',
    txt: 'Um aterro antigo de 6 m foi removido. O aterro novo, de 1,5 m, fica abaixo da carga antiga.',
    cor: '#1d4fc4',
    cam: {
      pre: [ACIMA({ nome: 'Areia média', tipo: 'ar', h: '1,5', gn: '18,5', gs: '18,5' })],
      pas: [ACIMA({ nome: 'Aterro antigo', h: '6', gn: '20', gs: '20' })],
      fut: [ACIMA({ nome: 'Aterro novo', h: '1,5', gn: '19', gs: '19' }), ACIMA({ nome: 'Areia média', tipo: 'ar', h: '1,5', gn: '18,5', gs: '18,5' })],
    },
    ag: ARGILA({ nome: 'Argila', h: '12', gn: '16,5', gs: '16,5', e0: '1,8', cc: '1,2', cs: '0,12', cv: '2' }),
    dr: '1',
    na: '2,5',
  },
  pa2: {
    nome: 'Aterro que passa da carga antiga',
    txt: 'A argila já teve 7 m de aterro. O aterro novo, de 6 m, passa dessa carga.',
    cor: '#7a68e0',
    cam: {
      pre: [AREIA('4', '17,5')],
      pas: [ACIMA({ nome: 'Aterro antigo', h: '7', gn: '19,5', gs: '19,5' })],
      fut: [ACIMA({ nome: 'Aterro novo', h: '6', gn: '20,5', gs: '20,5' }), AREIA('4', '17,5')],
    },
    ag: ARGILA({ nome: 'Argila mole', h: '6', gn: '14', gs: '14', e0: '2,2', cc: '1,5', cs: '0,18', cv: '0,5' }),
    dr: '2',
    na: '7',
  },
  rod: {
    nome: 'Aterro rodoviário',
    txt: 'Argila rija que perdeu 8 m de solo por erosão, agora sob um aterro de 7,5 m.',
    cor: '#1f9e6e',
    cam: {
      pre: [ACIMA({ nome: 'Areia compacta', tipo: 'ar', h: '3', gn: '19,5', gs: '19,5' })],
      pas: [ACIMA({ nome: 'Solo erodido', tipo: 'si', h: '8', gn: '20', gs: '20' })],
      fut: [ACIMA({ nome: 'Aterro rodoviário', h: '7,5', gn: '21,5', gs: '21,5' }), ACIMA({ nome: 'Areia compacta', tipo: 'ar', h: '3', gn: '19,5', gs: '19,5' })],
    },
    ag: ARGILA({ nome: 'Argila rija', h: '10', gn: '18,5', gs: '18,5', e0: '0,65', cc: '0,35', cs: '0,05', cv: '3,5' }),
    dr: '2',
    na: '1,5',
  },
};
export const VAZR = { cam: { pre: [], pas: null, fut: null }, ag: ARGILA(), dr: '2', na: '' };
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
  const e = p.exemplo || 'na',
    b = copia(e === 'nada' ? VAZR : EXR[e] || EXR.na);
  return {
    cam: b.cam,
    ag: b.ag,
    dr: b.dr,
    na: b.na,
    per: 'fut',
    form: null,
    x: p.tempo === '' || p.tempo === undefined ? 55 : Number(p.tempo),
    meus: [],
    nomeEx: '',
    ex: p.janela === 'exemplos',
    limpando: false,
  };
}
