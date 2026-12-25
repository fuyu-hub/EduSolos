// Modelos detalhados das estações de Caracterização & Compactação (world.js + LabRoom + Studio):
// 4. Massa específica (pic), 5. Limites LL/LP (lim), 6. Peneiramento (pen), 7. Sedimentação (sed), 8. Proctor (pc).
// ATENÇÃO À ASSINATURA DE lathe: aqui usa-se K.lathe(grupo, x, y, z, pts, mat, segs), invertida em relação
// a P.lathe(grupo, pts, mat, x, y, z, segs) de engine/models.js, recipientes.js, ensaios-prep.js e termicos.js.
(function (root) {
  'use strict';
  const EM = root.EduSolosModels = root.EduSolosModels || {};
  const ES = EM.estacoes = EM.estacoes || {};

  // o que os modelos dos ensaios pedem, a partir do kit da sala. A sala usa os mesmos aparelhos dos ensaios
  function deps(ctx) {
    const T = ctx.T, MT = ctx.MT || root.EduSolosMats(T), M = ctx.M || MT.M, put = function (p, m, sh) { if (sh !== false) { m.castShadow = true; m.receiveShadow = true; } p.add(m); return m; }, lathe = function (p, pts, m, lx, ly, lz, seg) { return ctx.lathe(p, lx || 0, ly || 0, lz || 0, pts, m, seg); };
    return { T: T, M: M, MT: MT, K: ctx, put: put, lathe: lathe, P: { bx: ctx.box, cyl: ctx.cyl, put: put, lathe: lathe } };
  }
  function em(ctx, g, x, y, z) { const q = new ctx.T.Group(); q.position.set(x, z, y); g.add(q); return q; }

  // =========================================================================
  // 4. MASSA ESPECÍFICA DOS GRÃOS (pic) — Bomba de vácuo + 3 balões 500 mL
  // =========================================================================
  ES.pic = function (ctx, g, z) {
    const T = ctx.T, V = ctx.V, CAR = root.EduSolosModels.car, d = deps(ctx), AMBER = d.MT.lamShared('#d99e46', null, { transparent: true, opacity: 0.88 }), BRASS = '#c9a654', bx = 56, by = 30;
    const bomba = CAR.buildBombaVacuo(d, em(ctx, g, bx, by, z)); ctx.box(g, 3.5, 49.5, z, 45, 29, 0.35, '#8c6139', false);
    // dois picnômetros na desaeração, ligados à bomba, e um terceiro com o funil
    const F1 = [16, 62], F2 = [36, 62], BOCA = 26.5; [[F1, 'P-1'], [F2, 'P-2']].forEach(function (f) { const p = CAR.buildPicnometro(d, em(ctx, g, f[0][0], f[0][1], z + 0.35), { label: '20 °C · ' + f[1], demoSoil: true, demoLevel: 0.72, demoTurbid: true }); if (p.parts.bolhas) p.parts.bolhas.visible = false; p.parts.rolha.visible = true; });
    const p3 = em(ctx, g, 62, 72, z); const q3 = CAR.buildPicnometro(d, p3, { label: '20 °C · P-3', demoSoil: true, demoLevel: 0.3, demoTurbid: true }); q3.parts.rolha.visible = false; if (q3.parts.bolhas) q3.parts.bolhas.visible = false; CAR.buildFunilVidro(d, em(ctx, g, 62, 72, z + BOCA - 5.9));
    const yj = [26, 60, z + 44]; ctx.hose(g, [[bx + 18, by + 2, z + 11.2], [bx + 17, by + 6, z + 26], [bx - 2, by + 18, z + 48], [yj[0] + 4, yj[1], yj[2] + 3], yj], 0.5, AMBER); ctx.cyl(g, yj[0], yj[1], yj[2] - 2.3, 0.78, 2.8, BRASS, 12);
    [F1, F2].forEach(function (f) { ctx.hose(g, [[yj[0], yj[1], yj[2] - 2.2], [yj[0] + (f[0] - yj[0]) * 0.6, (yj[1] + f[1]) / 2, yj[2] - 4], [f[0], f[1], z + 37], [f[0], f[1], z + 30.4]], 0.45, AMBER); });
    ctx.pisseta(g, 78, 60, z, -0.6); ctx.termometro(g, 4, 82, z);
    const bubbles = []; for (let i = 0; i < 12; i++) { const b = ctx.sphere(g, 0, 0, 0, 0.3, '#f3e8dc'); b.visible = false; bubbles.push(b); }
    return function (t, on) {
      bomba.setKpa(on ? 88 + Math.sin(t * 1.4) * 2 : 0);
      bubbles.forEach(function (b, i) { b.visible = !!on; if (!on) return; const f = i % 2 ? F2 : F1, ph = (t * 0.65 + i / 12) % 1, a = i * 2.1; b.position.copy(V(f[0] + Math.cos(a) * 2.6 * (1 - ph), f[1] + Math.sin(a) * 2.6 * (1 - ph), z + 1.8 + ph * 8)); });
    };
  };

  // =========================================================================
  // 6. PENEIRAMENTO (pen) — Agitador ÚNICO canônico (CAR.buildAgitador paramétrico)
  // =========================================================================
  ES.pen = function (ctx, g, z) {
    const T = ctx.T, box = ctx.box, cyl = ctx.cyl;
    const x = 108, y = 40;
    const CAR = root.EduSolosModels && root.EduSolosModels.car;
    const MT = ctx.MT || (root.EduSolosMats ? root.EduSolosMats(T) : null);
    if (!CAR || !CAR.buildAgitador || !MT) {
      throw new Error('ES.pen requer models/ensaios-car.js (CAR.buildAgitador) carregado antes de buildLab().');
    }
    const M = ctx.M || MT.M;
    const P = {
      bx: function (p, bx0, by0, bz0, w, dp, h, m, sh) { return box(p, bx0, by0, bz0, w, dp, h, m, sh); },
      cyl: function (p, cx, cy, cz, r, h, m, seg, rt) { return cyl(p, cx, cy, cz, r, h, m, seg, rt); },
      put: function (p, m, sh) { if (sh !== false) { m.castShadow = true; m.receiveShadow = true; } p.add(m); return m; },
      lathe: function (p, pts, m, lx, ly, lz, seg) { return ctx.lathe(p, lx || 0, ly || 0, lz || 0, pts, m, seg); }
    };
    const d = { T: T, M: M, MT: MT, P: P, K: ctx };
    const agG = new T.Group();
    agG.position.set(x, z, y);
    g.add(agG);
    const ag = CAR.buildAgitador(d, agG, { mode: 'full', finish: 'brass', segs: 26 });
    const baseVibX = ag.vib.position.x;
    return function (t, a) {
      ag.vib.position.x = baseVibX + Math.sin(t * 40) * 0.55 * a;
      ag.vib.rotation.y = Math.sin(t * 20) * 0.025 * a;
    };
  };

  // =========================================================================
  // 7. SEDIMENTAÇÃO (sed) — Banho-maria + 2 provetas 1000 mL + densímetro + dispersor
  // =========================================================================
  ES.sed = function (ctx, g, z) {
    const SED = root.EduSolosModels.sedimentacao, CAR = root.EduSolosModels.car, d = deps(ctx), D = SED.DIM, x = 172, y = 40, bn = SED.banho(d, em(ctx, g, x, y, z)), v = bn.vagas.map(function (q) { return [x + q[0], y + q[1], z + bn.piso]; });
    // uma proveta com a suspensão, a outra com água limpa e o densímetro
    SED.proveta(d, em(ctx, g, v[0][0], v[0][1], v[0][2]), { cor: '#9a6b48', parada: true }); const lp = SED.proveta(d, em(ctx, g, v[1][0], v[1][1], v[1][2]), {}); lp.nivel(D.H1); lp.turva(null);
    const hyd = em(ctx, g, v[1][0], v[1][1], v[1][2] + D.Y0 + D.H1 - SED.queda(1) - D.BULBO / 2), y0 = hyd.position.y; SED.densimetro(d, hyd); ctx.cronometro(g, x + 40, y + 20, z, '03:20');
    const di = CAR.buildDispersor(d, em(ctx, g, x + 74, y - 2, z), { withCup: true, demoLiquid: true }), he = di.parts.helice;
    return function (t, a) { hyd.position.y = y0 + Math.sin(t * 2.4) * 0.8 * a; he.rotation.y = t * 40 * a; };
  };

  // =========================================================================
  // 5. LIMITES DE LIQUIDEZ E PLASTICIDADE (lim) — Casagrande + placa de vidro
  // =========================================================================
  ES.lim = function (ctx, g, z) {
    const T = ctx.T, LIM = root.EduSolosModels.limites, MT = ctx.MT || root.EduSolosMats(T);
    const d = { T: T, M: ctx.M || MT.M, MT: MT, K: ctx, lathe: function (p, pts, m, lx, ly, lz, seg) { return ctx.lathe(p, lx || 0, ly || 0, lz || 0, pts, m, seg); } };
    function em(x, y, dz) { const q = new T.Group(); q.position.set(x, z + (dz || 0), y); g.add(q); return q; }
    // os dois aparelhos (models/limites.js), cada um com a sua concha, solo e ranhura
    const cheia = new Float32Array(LIM.BINS).fill(1);
    const apar = [[238, false], [270, true]].map(function (q) {
      const a = LIM.casagrande(d, em(q[0], 40), { motor: q[1], scale: 1.45, soilMat: ctx.soilMat }); a.con.set({ t: 1, corte: cheia, p: 0 });
      return a;
    });
    LIM.cinzel(d, em(248, 66)); ctx.espatula(g, 222, 62, z, 1.2);
    LIM.capsulaPorcelana(d, em(274, 68), { soilMat: ctx.soilMat }).nivel(0.7);
    // placa de vidro com o rolinho e o gabarito de 3 mm
    const pv = LIM.placaVidro(d, em(310, 40)), rg = em(310, 42, pv.topo), rol = LIM.rolinho(d, rg, { soilMat: ctx.soilMat }); rol.set(0.42, 0);
    LIM.gabarito(d, em(310, 31, pv.topo));
    ctx.capsula(g, 334, 40, z);
    const y0 = rg.position.z;
    return function (t, k) {
      apar.forEach(function (a, i) { a.golpe(t * 1.2 + i * 0.5, k); });
      rg.position.z = y0 + Math.sin(t * 3) * 5 * k; rg.rotation.x = 0;
    };
  };

  // =========================================================================
  // 8. COMPACTAÇÃO PROCTOR (pc) — Bandeja no chão + molde + soquete + bancada
  // =========================================================================
  ES.pc = function (ctx, g, z) {
    const CO = root.EduSolosModels.compactacao, CP = root.EduSolosCompactar, d = deps(ctx), C = CP ? CP.CIL.pequeno : { R: 5, H: 12.73, HC: 5 }, S = CP ? CP.SOQ.pequeno : { r: 2.5, queda: 30.5, LT: 41 }, x = 74, y = 46, cx = 80, cy = 122;
    // no chão: a bandeja com o solo e o conjunto montado, com o soquete dentro
    const chaoG = new ctx.T.Group(); chaoG.name = 'bandeja_chao'; g.add(chaoG); CO.bandeja(d, em(ctx, chaoG, 46, 121, 0), { solo: ctx.soilMat }).solo(2600, 0.5, 0);
    const co = em(ctx, chaoG, cx + 20, cy, 0); CO.concreto(d, co, 34, 10); const pr = new ctx.T.Group(); pr.position.y = 10; co.add(pr); CO.base(d, pr, C).porcas(1);
    const mo = new ctx.T.Group(); mo.position.y = CO.BASE_H - 0.06; pr.add(mo); const m = CO.molde(d, mo, C, { solo: ctx.soilMat }); m.solo(8.6, 'batida', []); const cl = new ctx.T.Group(); cl.position.y = C.H; mo.add(cl); CO.colar(d, cl, C);
    const sq = new ctx.T.Group(); sq.position.y = 8.6; mo.add(sq); const so = CO.soquete(d, sq, S);
    // na bancada: o que se usa para medir
    const bancadaG = new ctx.T.Group(); bancadaG.name = 'acessorios_bancada'; g.add(bancadaG); ctx.proveta(bancadaG, x + 22, y - 14, z, 25, 2.2, 0.55); ctx.balanca(bancadaG, x + 28, y + 22, z, '4.326'); ctx.capsula(bancadaG, x - 8, y + 12, z); ctx.capsula(bancadaG, x + 4, y + 18, z); ctx.espatula(bancadaG, x - 30, y + 8, z, 1);
    return function (t, a) { const ph = (t * 0.9) % 1; so.peso((ph < 0.7 ? Math.sin(ph / 0.7 * Math.PI / 2) : 1 - Math.pow((ph - 0.7) / 0.3, 2)) * S.queda * a); };
  };
})(this);
