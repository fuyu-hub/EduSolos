// Motor dos ensaios do EduSolos: catálogo de solos e as contas de lote (massa seca, umidade, mistura).
// Não há escolha de solo na tela Ensaiar: cada ensaio declara no registro (ensaios/registry.js)
// o solo ou os solos que a norma e o objetivo dele pedem, e pega o perfil aqui.
//
// Campos de um perfil:
//   n      nome para a tela          cor   cor do solo seco ao ar (sRGB)
//   W0     umidade natural (fração)  WH    umidade higroscópica, depois de secar ao ar
//   DRY0   massa seca da amostra que chega do campo, em kg
//   pass   fração que passa em cada peneira usada na preparação (NBR 6457)
//   LL, LP limites em %, ou null quando o solo não é plástico (NP)
//   curva  fração que passa em cada abertura (mm), para o peneiramento; coerente com pass
//   Gs     massa específica dos grãos (adimensional)
//   comp   umidade ótima (fração) e massa específica seca máxima (g/cm³) na energia normal, para simular a compactação
//   tat    o que se sente na identificação tátil-visual (ensaio 2)
// Só o perfil areia_argilosa já é usado (ensaio 1). Os outros são valores de exemplo para a simulação,
// coerentes entre si, e ainda precisam ser conferidos antes de cada ensaio que os usar.
(function (root) {
  const CAT = {
    areia_argilosa: { n: 'Areia argilosa', cor: '#c98a5c', W0: 0.22, WH: 0.032, DRY0: 6.8,
      pass: { '4,8 mm': 0.961, '2,0 mm': 0.842, '0,42 mm': 0.472 },
      curva: { 50: 1, 38: 1, 25: 1, 19: 0.996, 9.5: 0.985, 4.8: 0.961, 2: 0.842, 1.2: 0.738, 0.6: 0.561, 0.42: 0.472, 0.25: 0.381, 0.15: 0.327, 0.075: 0.291 },
      fina: { 0.06: 0.280, 0.04: 0.258, 0.02: 0.222, 0.01: 0.190, 0.005: 0.162, 0.002: 0.128, 0.001: 0.106, 0.0005: 0.086 }, LL: 32, LP: 19, Gs: 2.66, comp: { wot: 0.132, rdmax: 1.86 },
      tat: { aspero: true, suja: 'pouco', fita: 'curta', seco: 'média', dilat: 'lenta' } },
    argila_mole: { n: 'Argila mole', cor: '#76706c', W0: 0.58, WH: 0.06, DRY0: 4.2,
      pass: { '4,8 mm': 1, '2,0 mm': 0.998, '0,42 mm': 0.97 }, LL: 68, LP: 31, Gs: 2.70,
      tat: { aspero: false, suja: 'muito', fita: 'longa', seco: 'alta', dilat: 'nenhuma' } },
    pedregulho: { n: 'Pedregulho', cor: '#c9a06a', W0: 0.06, WH: 0.008, DRY0: 9.5,
      pass: { '4,8 mm': 0.42, '2,0 mm': 0.28, '0,42 mm': 0.09 }, LL: null, LP: null, Gs: 2.65,
      tat: { aspero: true, suja: 'nada', fita: 'não forma', seco: 'nenhuma', dilat: 'não se aplica' } },
    arenoso: { n: 'Solo arenoso', cor: '#d9b27c', W0: 0.08, WH: 0.006, DRY0: 6,
      pass: { '4,8 mm': 0.99, '2,0 mm': 0.93, '0,42 mm': 0.55 }, LL: null, LP: null, Gs: 2.65,
      tat: { aspero: true, suja: 'nada', fita: 'não forma', seco: 'nenhuma', dilat: 'água infiltra na hora' } },
    siltoso: { n: 'Solo siltoso', cor: '#b8a48a', W0: 0.24, WH: 0.02, DRY0: 5,
      pass: { '4,8 mm': 1, '2,0 mm': 0.99, '0,42 mm': 0.9 }, LL: 36, LP: 27, Gs: 2.68,
      tat: { aspero: false, suja: 'pouco, sai com um sopro', fita: 'curta e quebra', seco: 'baixa', dilat: 'rápida' } },
    argiloso: { n: 'Solo argiloso', cor: '#9c5b3f', W0: 0.34, WH: 0.05, DRY0: 5,
      pass: { '4,8 mm': 1, '2,0 mm': 0.995, '0,42 mm': 0.94 }, LL: 55, LP: 26, Gs: 2.72,
      tat: { aspero: false, suja: 'muito', fita: 'longa', seco: 'alta', dilat: 'nenhuma' } }
  };
  Object.keys(CAT).forEach(function (k) { CAT[k].id = k; });

  function get(id) {
    const s = CAT[id];
    if (!s) return null;
    const c = Object.assign({}, s, { pass: Object.assign({}, s.pass) });
    if (s.curva) c.curva = Object.assign({}, s.curva);
    if (s.fina) c.fina = Array.isArray(s.fina) ? s.fina.map(function (q) { return Array.isArray(q) ? q.slice() : q; }) : Object.assign({}, s.fina);
    if (s.comp) c.comp = Object.assign({}, s.comp);
    if (s.tat) c.tat = Object.assign({}, s.tat);
    return c;
  }
  function list(ids) { return (ids || Object.keys(CAT)).map(get).filter(Boolean); }
  function plastico(s) { return !!s && s.LL != null && s.LP != null; }
  // config de solo de um ensaio (do registro):
  //   { modo: 'padrao', solo: 'x', opcoes: [...] }   abre com a amostra curada, e pode trocar entre as opções
  //   { modo: 'conjunto', solos: ['a', 'b', 'c'] }    vários solos ao mesmo tempo (comparação)
  //   { modo: 'filtrado', opcoes: [...], solo: 'x' }  escolha dentro do ensaio, só entre os compatíveis
  // devolve a lista de perfis da sessão; escolha é o id escolhido no menu do ensaio (se houver)
  function resolve(cfg, escolha) {
    cfg = cfg || { modo: 'padrao', solo: 'areia_argilosa' };
    if (cfg.modo === 'conjunto') return list(cfg.solos);
    const ok = cfg.opcoes || [cfg.solo];
    const id = escolha && ok.indexOf(escolha) >= 0 ? escolha : cfg.solo || ok[0];
    return [get(id)];
  }

  // ---- lotes: massa seca md (kg), umidade w (fração), quebra de grãos br (0 a 1), cr (cru), sv (peneira por onde
  // passou), ret (peneira em que ficou retido) e moido (retido que foi destorroado depois)
  function lot(md, w, x) { return Object.assign({ md: md, w: w, br: 0, cr: false, sv: null }, x || {}); }
  function mass(l) { return l ? l.md * (1 + l.w) : 0; }
  function mix(a, b) {
    if (!a || a.md <= 1e-6) return b;
    if (!b || b.md <= 1e-6) return a;
    const md = a.md + b.md;
    return { md: md, w: (a.w * a.md + b.w * b.md) / md, br: (a.br * a.md + b.br * b.md) / md, cr: a.cr || b.cr, sv: a.sv === b.sv ? a.sv : 'mist', ret: a.ret === b.ret ? a.ret : null, moido: a.moido || b.moido };
  }
  // tira m kg (massa úmida) do lote l; devolve a parte tirada
  function take(l, m) {
    if (!l) return lot(0, 0);
    const f = Math.max(0, Math.min(1, m / Math.max(1e-9, mass(l))));
    const p = Object.assign({}, l, { md: l.md * f });
    l.md -= p.md;
    return p;
  }
  // secagem ao ar: a umidade cai para WH com meia-vida de cerca de 10 h (constante de 14 h)
  function airDry(l, WH, dh) { if (l && l.w > WH) l.w = WH + (l.w - WH) * Math.exp(-dh / 14); return l; }

  // ---- números para a tela, no jeito brasileiro
  const num = function (v, d) { return v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }); };
  const fmtG = function (kg) { return Math.round(kg * 1000).toLocaleString('pt-BR') + ' g'; };
  const pct = function (v) { return num(v * 100, 1) + ' %'; };

  root.EduSolosSoil = { CAT: CAT, get: get, list: list, plastico: plastico, resolve: resolve,
    lot: lot, mass: mass, mix: mix, take: take, airDry: airDry, fmt: { num: num, fmtG: fmtG, pct: pct } };
})(this);
