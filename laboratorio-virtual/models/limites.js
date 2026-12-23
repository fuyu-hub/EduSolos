// Peças dos limites de liquidez e de plasticidade (EduSolosModels.limites), pelas figuras da NBR 6459:2025:
//   casagrande         base, suporte, excêntrico e manivela, ou motor com botão e contador
//   conchaCasagrande   concha de latão que sai do aparelho, com o solo e a ranhura
//   cinzel, capsulaPorcelana, placaVidro, gabarito, rolinho, bandejaCapsulas, dessecadorGabinete
// As medidas são as da norma, em cm, aumentadas por ESC para se verem bem na bancada.
(function (root) {
  'use strict';
  const MNS = (root.EduSolosModels = root.EduSolosModels || {}), LIM = (MNS.limites = MNS.limites || {});
  const ESC = LIM.ESC = 1.3;
  const R = 5.4, FUNDO = 2.7, ESP = 0.2, BOCA = Math.sqrt(R * R - (R - FUNDO) * (R - FUNDO));   // concha: raio, profundidade e espessura
  // no aparelho (escala 1): altura da base com os pés, onde a concha encosta e onde ela articula
  const BASE = 5.6, TOQUE = 2.2, PINO = [6.2, -3.0];

  function mesh(T, p, geo, m, x, y, z) { const o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; }
  function caixa(T, p, w, h, d, m, x, y, z) { return mesh(T, p, new T.BoxGeometry(w, h, d), m, x, y, z); }
  function eixo(T, p, r, l, m, x, y, z, dir) { const o = mesh(T, p, new T.CylinderGeometry(r, r, l, 18), m, x, y, z); if (dir === 'x') o.rotation.z = Math.PI / 2; else if (dir === 'z') o.rotation.x = Math.PI / 2; return o; }
  function extrude(T, pts, alt, bis) {
    const s = new T.Shape(); pts.forEach(function (q, i) { if (i) s.lineTo(q[0], q[1]); else s.moveTo(q[0], q[1]); }); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: alt, bevelEnabled: !!bis, bevelThickness: bis || 0, bevelSize: bis || 0, bevelSegments: 2 }); g.rotateX(-Math.PI / 2);
    return g;
  }

  // ---- aparelho. A frente (concha) fica para +z e a manivela à esquerda, como na figura 1
  // devolve { g, manivela(giro), concha(u) -> { pos, rot }, conta(n), luz(liga) }; u: 0 apoiada, 1 a 10 mm da base
  LIM.casagrande = function (d, g, opt) {
    const T = d.T, M = d.M, MT = d.MT, o = opt || {}, w = new T.Group(); w.scale.setScalar(o.scale || ESC); g.add(w);
    const ebonite = MT.phoShared('#1c2023', 70, '#5a646c'), latao = M.brass, aco = M.steel, preto = M.plasticDark;
    [[-5.1, -6.3], [5.1, -6.3], [-5.1, 6.3], [5.1, 6.3]].forEach(function (q) { mesh(T, w, new T.CylinderGeometry(0.65, 0.55, 0.6, 16), M.foot, q[0], 0.3, q[1]); });
    caixa(T, w, 12.5, 5, 15, ebonite, 0, 3.1, 0);
    mesh(T, w, extrude(T, [[-6.1, -7.35], [6.1, -7.35], [6.1, 7.35], [-6.1, 7.35]], 0.04, 0.05), MT.phoShared('#272d31', 90, '#7d8890'), 0, BASE - 0.06, 0);
    // suporte: duas colunas, a barra de cima com os dois parafusos de ajuste e o parafuso da altura de queda
    [-2.1, 2.1].forEach(function (x) { caixa(T, w, 0.7, 6.1, 3.0, latao, x, BASE + 3.05, -5.2); });
    caixa(T, w, 5.4, 0.7, 4.4, latao, 0, BASE + 6.35, -4.8);
    [-1.5, 1.5].forEach(function (x) { mesh(T, w, new T.CylinderGeometry(0.55, 0.55, 0.45, 16), aco, x, BASE + 6.9, -4.9); caixa(T, w, 0.86, 0.1, 0.14, preto, x, BASE + 7.12, -4.9).castShadow = false; });
    eixo(T, w, 0.42, 1.4, aco, 0, BASE + 6.4, -7.4, 'z'); eixo(T, w, 0.7, 0.4, latao, 0, BASE + 6.4, -8.0, 'z');
    eixo(T, w, 0.24, 4.9, aco, 0, BASE + PINO[0], PINO[1], 'x');
    // excêntrico no eixo da manivela, a 30 mm da base
    const roda = new T.Group(); roda.position.set(0, BASE + 3, -5.0); w.add(roda);
    eixo(T, roda, 0.36, o.motor ? 6.6 : 12.4, aco, o.motor ? 0.6 : -2.6, 0, 0, 'x');
    const came = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2; came.push([Math.cos(a) * (1.0 + 0.55 * i / 28), Math.sin(a) * (1.0 + 0.55 * i / 28)]); }
    const cg = extrude(T, came, 0.9); cg.rotateZ(Math.PI / 2); mesh(T, roda, cg, latao, 0.45, 0, 0);
    let tex = null, luz = null;
    if (o.motor) {
      // motor atrás, à direita, com botão e contador na frente da caixa
      caixa(T, w, 4.4, 6.6, 6.4, preto, 6.0, BASE + 1.3, -4.4).name = 'motor';
      eixo(T, w, 1.5, 0.5, M.steelDark, 3.6, BASE + 3, -5.0, 'x');
      tex = MT.lcdTex({ w: 192, h: 80, digits: 3, unit: '', bg: '#0b2214', bg2: '#07150d', on: '#7dffb0', off: 'rgba(125,255,176,.09)' });
      const v = new T.Mesh(new T.PlaneGeometry(3.3, 1.4), new T.MeshBasicMaterial({ map: tex })); v.position.set(6.0, BASE + 3.3, -1.18); w.add(v);
      luz = mesh(T, w, new T.CylinderGeometry(0.75, 0.75, 0.5, 20), new T.MeshPhongMaterial({ color: MT.col('#2f9e4f'), shininess: 60 }), 6.0, BASE + 0.9, -1.1); luz.rotation.x = Math.PI / 2;
      mesh(T, w, new T.TorusGeometry(0.88, 0.13, 8, 24), M.chrome, 6.0, BASE + 0.9, -1.05);
    } else {
      // manivela à esquerda, com o cabo que gira
      caixa(T, roda, 0.45, 4.4, 0.9, aco, -8.6, -1.6, 0); eixo(T, roda, 0.6, 0.7, latao, -8.6, 0, 0, 'x');
      eixo(T, roda, 0.34, 2.6, aco, -9.9, -3.3, 0, 'x'); mesh(T, roda, new T.SphereGeometry(1.15, 20, 14), preto, -11.6, -3.3, 0);
      // contador de golpes sobre a base
      caixa(T, w, 3.4, 2.2, 2.6, preto, 4.1, BASE + 1.1, -5.4);
      tex = MT.lcdTex({ w: 192, h: 80, digits: 3, unit: '', bg: '#d9dccf', bg2: '#c5c9bb', on: '#1c2422', off: 'rgba(28,36,34,.07)' });
      const v = new T.Mesh(new T.PlaneGeometry(2.7, 1.2), new T.MeshBasicMaterial({ map: tex })); v.position.set(4.1, BASE + 1.15, -4.08); w.add(v);
    }
    tex.userData.paint('0', true);
    const k = w.scale.x, braco = [TOQUE - PINO[1], -PINO[0]];   // do pino ao ponto de contato: z e y
    return {
      g: g, corpo: w,
      manivela: function (a) { roda.rotation.x = a; },
      concha: function (u) {
        const t = -u * Math.asin(1 / braco[0]), c = Math.cos(t), s = Math.sin(t);
        return { pos: [0, (PINO[1] + braco[0] * c + braco[1] * s) * k, (BASE + PINO[0] + braco[1] * c - braco[0] * s) * k], rot: [t, 0, 0] };
      },
      conta: function (n) { tex.userData.paint(String(Math.min(999, Math.floor(n))), true); },
      luz: function (on) { if (luz) { luz.material.color.copy(MT.col(on ? '#d93829' : '#2f9e4f')); luz.material.emissive.copy(MT.col(on ? '#5a1009' : '#000000')); } }
    };
  };

  // ---- concha. A origem é o ponto de contato com a base; a articulação fica para −z e a ranhura corre ao longo de z.
  // solo.set({ t, corte, p }): t espessura no centro (cm), corte[i] de 0 a 1 ao longo da ranhura, p golpes dados ÷ golpes para fechar
  LIM.BINS = 24;
  LIM.conchaCasagrande = function (d, g, opt) {
    const T = d.T, M = d.M, o = opt || {}, w = new T.Group(); w.scale.setScalar(o.scale || ESC); g.add(w);
    const V = function (r, y) { return new T.Vector2(r, y); }, perf = [];
    for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.asin(BOCA / R); perf.push(V(Math.max(0.001, (R + ESP) * Math.sin(a)), R + ESP - (R + ESP) * Math.cos(a))); }
    for (let i = 14; i >= 0; i--) { const a = i / 14 * Math.asin(BOCA / R); perf.push(V(Math.max(0.001, R * Math.sin(a)), R + ESP - R * Math.cos(a))); }
    mesh(T, w, new T.LatheGeometry(perf, 48), M.brass);
    // braço que sobe da borda até o pino
    const y0 = FUNDO + ESP - 0.25, z0 = -BOCA, z1 = PINO[1] - TOQUE, y1 = PINO[0];
    [-1.15, 1.15].forEach(function (x) { const h = Math.hypot(z1 - z0, y1 - y0), b = caixa(T, w, 0.4, h + 0.5, 0.6, M.brass, x, (y0 + y1) / 2, (z0 + z1) / 2); b.rotation.x = Math.atan2(z1 - z0, y1 - y0); });
    caixa(T, w, 2.7, 0.7, 0.5, M.brass, 0, y0, z0 - 0.05); eixo(T, w, 0.42, 2.7, M.steelDark, 0, y1, z1, 'x');

    // solo: malha de altura sobre o fundo esférico
    const N = 57, L = 3.9, geo = new T.PlaneGeometry(L * 2, L * 2, N - 1, N - 1); geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position, solo = new T.Mesh(geo, o.soilMat); solo.receiveShadow = true; solo.visible = false; solo.name = 'solo_concha'; w.add(solo);
    function piso(r) { return R + ESP - Math.sqrt(Math.max(0, R * R - r * r)); }
    const est = { t: 0, corte: new Float32Array(LIM.BINS), p: 0 };
    // quanto a ranhura fechou num ponto z: passa de 1 onde as bordas já se tocaram; em p = 1, em 13 mm
    function fecho(z, p) { return p <= 0 ? 0 : Math.pow(p, 1.2) * (1.25 - 0.25 * Math.pow(z / 0.65, 2)); }
    function comprimento(p) { const q = p <= 0 ? 0 : 1.25 - Math.pow(p, -1.2); return q <= 0 ? 0 : 1.3 * Math.sqrt(q / 0.25); }
    function redesenha() {
      solo.visible = est.t > 0.02;
      if (!solo.visible) return;
      const topo = ESP + est.t, raio = Math.sqrt(Math.max(0, R * R - Math.pow(R - est.t, 2)));
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), z = pos.getZ(i), r = Math.hypot(x, z), f = piso(Math.min(r, BOCA));
        if (r > raio + 0.1) { pos.setY(i, f - 0.12); continue; }
        let y = topo + 0.06 * Math.max(0, 1 - r / raio) + 0.012 * Math.sin(x * 9 + z * 5) * Math.cos(z * 7 - x * 3);
        const b = (z / raio * 0.5 + 0.5) * (LIM.BINS - 1), k = est.corte[Math.max(0, Math.min(LIM.BINS - 1, Math.round(b)))];
        if (k > 0) {
          const q = fecho(z, est.p), meio = 0.1 * Math.max(0, 1 - q), sobe = q > 1 ? Math.min(0.4, 0.1 + (q - 1) * 1.6) : 0;
          const v = Math.abs(x) < meio ? f - 0.12 : f + Math.max(sobe, (Math.abs(x) - meio) * 1.78);
          y = Math.min(y, Math.max(v, y - k * (y - f + 0.12)));
        }
        pos.setY(i, Math.max(y, f - 0.12));
      }
      pos.needsUpdate = true; geo.computeVertexNormals();
    }
    return { g: g, solo: solo, estado: est, BOCA: BOCA * w.scale.x, raioSolo: function () { return Math.sqrt(Math.max(0, R * R - Math.pow(R - est.t, 2))) * w.scale.x; },
      comprimento: comprimento, set: function (q) { if (q.t != null) est.t = q.t; if (q.p != null) est.p = q.p; if (q.corte) est.corte.set(q.corte); redesenha(); } };
  };

  // ---- cinzel da figura 2: cabo de 10 e 20 mm, cabeça que abre a 23,5° e ponta de 2 mm. A ponta fica na origem, para −x
  LIM.cinzel = function (d, g, opt) {
    const T = d.T, M = d.M, k = (opt && opt.scale) || ESC, w = new T.Group(); w.scale.setScalar(k); g.add(w);
    const p = [[0, 0.1], [0.8, 0.55], [0.95, 1.0], [1.25, 2.05], [3.5, 1.0], [7.2, 1.0]];
    for (let i = 1; i <= 6; i++) { const a = i / 6 * Math.PI / 2; p.push([7.2 + 0.9 * Math.sin(a), 1.0 - 0.5 * (1 - Math.cos(a))]); }
    p.push([11.8, 0.5]);
    const pts = p.concat(p.slice().reverse().map(function (q) { return [q[0], -q[1]]; }));
    const c = mesh(T, w, extrude(T, pts, 0.16, 0.02), M.brass, 0, 0.02, 0);
    mesh(T, w, new T.TorusGeometry(0.2, 0.05, 8, 18), M.steelDark, 11.2, 0.21, 0).rotation.x = Math.PI / 2;
    return { g: g, corpo: c };
  };

  // ---- cápsula de porcelana de 12 cm, com o solo que vai de pó a pasta
  LIM.capsulaPorcelana = function (d, g, opt) {
    const T = d.T, M = d.M, o = opt || {};
    d.lathe(g, [[0.01, 0.35], [2.6, 0.35], [2.7, 0], [3.1, 0], [3.2, 0.5], [5.4, 2.4], [6.7, 4.7], [7.2, 5.3], [7.05, 5.5], [6.6, 5.2], [5.1, 2.7], [3.0, 0.95], [0.01, 0.8]], M.porc, 0, 0, 0, 52);
    const geo = new T.CylinderGeometry(4.7, 2.9, 1, 34, 1); geo.translate(0, 0.5, 0);
    const p = geo.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.9) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 1 + 0.16 * (1 - Math.hypot(x, z) / 4.7) + 0.05 * Math.sin(x * 2.3 + z) * Math.cos(z * 1.9)); }
    geo.computeVertexNormals();
    const solo = new T.Mesh(geo, o.soilMat); solo.position.y = 0.82; solo.visible = false; solo.receiveShadow = true; g.add(solo);
    if (o.label) { const e = new T.Mesh(new T.CylinderGeometry(6.35, 5.15, 1.7, 30, 1, true, -0.34, 0.68), new T.MeshLambertMaterial({ map: d.MT.plateTex([o.label], { w: 128, h: 72, bg: '#fffdf4', fg: '#14213d' }), side: T.DoubleSide })); e.position.y = 3.35; g.add(e); }
    // q de 0 a 1: quanto há
    return { g: g, solo: solo, nivel: function (q) { solo.visible = q > 0.01; solo.scale.set(0.72 + 0.28 * Math.min(1, q), Math.max(0.05, 1.9 * q), 0.72 + 0.28 * Math.min(1, q)); } };
  };

  // ---- placa de vidro esmerilhado de 30 cm
  LIM.placaVidro = function (d, g) {
    const T = d.T, MT = d.MT;
    const v = caixa(T, g, 30, 0.8, 30, new T.MeshStandardMaterial({ color: MT.col('#cfe0e6'), roughness: 0.78, metalness: 0, transparent: true, opacity: 0.86 }), 0, 0.7, 0); v.castShadow = false;

    [[-13, -13], [13, -13], [-13, 13], [13, 13]].forEach(function (q) { mesh(T, g, new T.CylinderGeometry(0.7, 0.7, 0.3, 14), d.M.foot, q[0], 0.15, q[1]).castShadow = false; });
    return { g: g, topo: 1.12 };
  };
  // ---- gabarito: cilindro de aço de 3 mm por 100 mm
  LIM.gabarito = function (d, g, opt) { const k = (opt && opt.scale) || ESC; eixo(d.T, g, 0.15 * k, 10 * k, d.M.steel, 0, 0.15 * k, 0, 'x'); return { g: g }; };

  // ---- rolinho de solo: set(diâmetro em cm, trinca de 0 a 1); quebra() separa os pedaços. O eixo é x
  LIM.rolinho = function (d, g, opt) {
    const T = d.T, k = (opt && opt.scale) || ESC, m = opt.soilMat, V = 3.6;   // V: volume da bolinha de 10 g, em cm³
    const n = 8, peca = []; for (let i = 0; i < n; i++) { const q = mesh(T, g, new T.CylinderGeometry(1, 1, 1, 14, 3), m); q.rotation.z = Math.PI / 2; peca.push(q); }
    const bola = mesh(T, g, new T.SphereGeometry(1, 22, 16), m);
    function set(diam, trinca) {
      const r = diam / 2, L = V / (Math.PI * r * r), redondo = L < diam * 1.25;
      bola.visible = redondo; peca.forEach(function (q) { q.visible = !redondo; });
      const comp = Math.min(L, 12) * k;
      if (redondo) { peca.forEach(function (q) { q.scale.setScalar(0.01); q.position.set(0, r * k, 0); }); bola.scale.set(r * k * 1.25, r * k, r * k); bola.position.set(0, r * k, 0); return comp; }
      peca.forEach(function (q, i) {
        const passo = comp / n, folga = (trinca || 0) * 0.1 * k * ((i * 7) % 3 + 1) / 2;
        q.scale.set(r * k * (1 - 0.06 * ((i * 5) % 3) * (0.3 + (trinca || 0))), Math.max(0.05, passo * 1.03 - folga), r * k);
        q.position.set(-comp / 2 + (i + 0.5) * passo, r * k, 0); q.rotation.set(0, 0, Math.PI / 2);
      });
      return comp;
    }
    function quebra(diam) { set(diam, 1); peca.forEach(function (q, i) { q.position.x *= 1.16; q.position.z += ((i * 37) % 7 - 3) * 0.12; q.rotation.y = ((i * 53) % 9 - 4) * 0.09; }); }
    set(1.9, 0);
    return { g: g, set: set, quebra: quebra };
  };

  // ---- bandeja com vagas para 10 cápsulas e alças isoladas, que vai inteira à estufa
  LIM.bandejaCapsulas = function (d, g) {
    const T = d.T, M = d.M, vagas = [];
    caixa(T, g, 35.6, 0.3, 15, M.steel, 0, 0.15, 0);
    [7.4, -7.4].forEach(function (z) { caixa(T, g, 35.6, 1.3, 0.3, M.steel, 0, 0.75, z); });
    [-17.7, 17.7].forEach(function (x) { caixa(T, g, 0.3, 1.3, 15, M.steel, x, 0.75, 0); const a = eixo(T, g, 0.6, 7.4, M.plasticDark, x + (x > 0 ? 1.8 : -1.8), 1.6, 0, 'z'); a.name = 'alca'; [-3.3, 3.3].forEach(function (z) { eixo(T, g, 0.25, 1.8, M.chrome, x + (x > 0 ? 0.9 : -0.9), 1.6, z, 'x'); }); });
    for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) {
      const x = -13.9 + i * 6.95, z = -3.5 + j * 7; vagas.push([x, z, 0.32]);
      const an = mesh(T, g, new T.TorusGeometry(3.3, 0.12, 6, 26), M.chrome, x, 0.42, z); an.rotation.x = Math.PI / 2; an.castShadow = false;
    }
    return { g: g, vagas: vagas };
  };

  // ---- dessecador de gabinete: caixa de acrílico com porta e sílica azul embaixo, onde cabe a bandeja
  LIM.dessecadorGabinete = function (d, g) {
    const T = d.T, M = d.M, MT = d.MT, W = 47, D = 24, H = 17;
    const acr = MT.phoShared('#dff1f7', 140, '#ffffff', { transparent: true, opacity: 0.24, depthWrite: false, side: T.DoubleSide }), q = [];
    caixa(T, g, W, 1.2, D, M.plasticDark, 0, 0.6, 0); caixa(T, g, W - 3, 0.7, D - 3, MT.lamShared('#3b6db3'), 0, 1.5, 0).castShadow = false;
    caixa(T, g, W - 1.4, 0.25, D - 1.4, M.steel, 0, 2.7, 0);
    q.push(caixa(T, g, W, H, 0.5, acr, 0, 1.2 + H / 2, -D / 2 + 0.25), caixa(T, g, 0.5, H, D, acr, -W / 2 + 0.25, 1.2 + H / 2, 0), caixa(T, g, 0.5, H, D, acr, W / 2 - 0.25, 1.2 + H / 2, 0), caixa(T, g, W, 0.5, D, acr, 0, 1.2 + H, 0));
    const porta = new T.Group(); porta.position.set(0, 1.2 + H, D / 2 + 0.3); g.add(porta); q.push(caixa(T, porta, W, H - 0.2, 0.5, acr, 0, -H / 2, 0));   // a porta bascula para cima
    eixo(T, porta, 0.4, 7, M.chrome, 0, -H + 2, 1.0, 'x'); q.forEach(function (m) { m.castShadow = false; m.renderOrder = 3; });
    return { g: g, porta: porta, piso: 2.85 };
  };

  // ---- estúdio 3D
  const C = root.EduSolosCatalog;
  if (!C) return;
  function reg(id, nome, fn) { C.register(id, { name: nome, cat: 'Caracterização', build: function (ctx) { const g = new ctx.T.Group(); return fn(ctx, g) || { g: g }; } }); }
  function dc(ctx) { return { T: ctx.T, M: ctx.M, MT: ctx.MT, K: ctx.K, lathe: ctx.lathe || ctx.P.lathe }; }
  function terra(ctx) { return new ctx.T.MeshStandardMaterial({ color: ctx.MT.col('#8a5a3a'), roughness: 0.7 }); }
  function aparelho(motor) {
    return function (ctx, g) {
      const a = LIM.casagrande(dc(ctx), g, { motor: motor }), cg = new ctx.T.Group(); g.add(cg);
      const c = LIM.conchaCasagrande(dc(ctx), cg, { soilMat: terra(ctx) }), um = new Float32Array(LIM.BINS).fill(1); c.set({ t: 1, corte: um, p: 0 });
      return { g: g, animate: function (t) { const f = t * 2 % 1, q = a.concha(f < 0.85 ? f / 0.85 : 0); a.manivela(-t * Math.PI * 4); cg.position.set(q.pos[0], q.pos[2], q.pos[1]); cg.rotation.set(q.rot[0], 0, 0); c.set({ p: Math.min(1, t % 14 / 12) }); } };
    };
  }
  reg('casagrande_manual', 'Aparelho de Casagrande manual', aparelho(false));
  reg('casagrande_eletrico', 'Aparelho de Casagrande elétrico', aparelho(true));
  reg('concha_casagrande', 'Concha do aparelho de Casagrande', function (ctx, g) { LIM.conchaCasagrande(dc(ctx), g, { soilMat: terra(ctx) }).set({ t: 1 }); });
  reg('cinzel_casagrande', 'Cinzel (NBR 6459)', function (ctx, g) { LIM.cinzel(dc(ctx), g); });
  reg('capsula_porcelana', 'Cápsula de porcelana de 12 cm', function (ctx, g) { LIM.capsulaPorcelana(dc(ctx), g, { soilMat: terra(ctx) }).nivel(0.8); });
  reg('placa_vidro_lp', 'Placa de vidro esmerilhado, gabarito e rolinho', function (ctx, g) {
    const p = LIM.placaVidro(dc(ctx), g), a = new ctx.T.Group(), b = new ctx.T.Group(); g.add(a); g.add(b); a.position.set(0, p.topo, -5); b.position.set(0, p.topo, 3); LIM.gabarito(dc(ctx), a); LIM.rolinho(dc(ctx), b, { soilMat: terra(ctx) }).set(0.3, 0.2);
  });
  reg('bola_solo', 'Bolinha de solo do LP', function (ctx, g) { LIM.rolinho(dc(ctx), g, { soilMat: terra(ctx) }); });
  reg('bandeja_capsulas', 'Bandeja para dez cápsulas', function (ctx, g) { LIM.bandejaCapsulas(dc(ctx), g); });
  reg('dessecador_gabinete', 'Dessecador de gabinete', function (ctx, g) { LIM.dessecadorGabinete(dc(ctx), g); });
})(this);
