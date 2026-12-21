// Modelos detalhados das estações de Caracterização & Compactação (world.js + LabRoom + Studio):
// 4. Massa específica (pic), 5. Limites LL/LP (lim), 6. Peneiramento (pen), 7. Sedimentação (sed), 8. Proctor (pc).
// ATENÇÃO À ASSINATURA DE lathe: aqui usa-se K.lathe(grupo, x, y, z, pts, mat, segs), invertida em relação
// a P.lathe(grupo, pts, mat, x, y, z, segs) de engine/models.js, recipientes.js, ensaios-prep.js e termicos.js.
(function (root) {
  'use strict';
  const EM = root.EduSolosModels = root.EduSolosModels || {};
  const ES = EM.estacoes = EM.estacoes || {};
  const _carCache = {};

  // ---- helpers de textura canvas reutilizáveis (funciona no browser e em Node/headless) ----
  function makeCanvasTex(T, w, h, drawFn) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const c = cv.getContext('2d');
    if (!c) return null;
    drawFn(c, w, h);
    const tx = new T.CanvasTexture(cv);
    if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
    tx.needsUpdate = true;
    return tx;
  }

  function vacuumGaugeMat(T) {
    if (_carCache.vacMat) return _carCache.vacMat;
    const tx = makeCanvasTex(T, 256, 256, function (c, w, h) {
      const cx = w / 2, cy = h / 2, R = 114;
      c.fillStyle = '#f8f9fa';
      c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.fill();
      // arco vermelho de vácuo alto (-500 a -760 mmHg)
      c.strokeStyle = '#c83228'; c.lineWidth = 10;
      c.beginPath(); c.arc(cx, cy, R - 18, -0.35, 0.78); c.stroke();
      // arco azul de faixa normal
      c.strokeStyle = '#2563eb'; c.lineWidth = 6;
      c.beginPath(); c.arc(cx, cy, R - 18, 2.35, -0.35 + Math.PI * 2); c.stroke();
      // traços graduados (0 a -760 mmHg em 270°)
      const a0 = Math.PI * 0.75, span = Math.PI * 1.5;
      for (let i = 0; i <= 38; i++) {
        const f = i / 38, a = a0 + f * span;
        const maj = (i % 5 === 0);
        c.strokeStyle = '#18222c'; c.lineWidth = maj ? 3 : 1.4;
        c.beginPath();
        c.moveTo(cx + Math.cos(a) * (R - (maj ? 26 : 18)), cy + Math.sin(a) * (R - (maj ? 26 : 18)));
        c.lineTo(cx + Math.cos(a) * (R - 8), cy + Math.sin(a) * (R - 8));
        c.stroke();
        if (maj && i <= 35) {
          const val = -i * 20;
          c.fillStyle = '#14213d'; c.font = 'bold 16px sans-serif';
          c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(String(val), cx + Math.cos(a) * (R - 44), cy + Math.sin(a) * (R - 44));
        }
      }
      c.fillStyle = '#1e293b'; c.font = 'bold 17px sans-serif'; c.textAlign = 'center';
      c.fillText('VAC', cx, cy - 30);
      c.fillStyle = '#475569'; c.font = 'bold 15px sans-serif';
      c.fillText('mmHg', cx, cy + 52);
    });
    if (!tx) return new T.MeshLambertMaterial({ color: '#f8f9fa' });
    tx.userData = { shared: true };
    const m = new T.MeshLambertMaterial({ map: tx });
    m.userData = { shared: true };
    _carCache.vacMat = m;
    return m;
  }

  function gradScaleTex(T, maxMl, step) {
    const k = 'grad|' + maxMl + '|' + step;
    if (_carCache[k]) return _carCache[k];
    const tx = makeCanvasTex(T, 128, 512, function (c, w, h) {
      c.clearRect(0, 0, w, h);
      c.strokeStyle = 'rgba(20, 33, 61, 0.85)';
      c.fillStyle = 'rgba(20, 33, 61, 0.9)';
      c.font = 'bold 18px sans-serif';
      c.textAlign = 'left';
      const n = Math.floor(maxMl / step);
      for (let i = 1; i <= n; i++) {
        const y = h - 24 - (i / n) * (h - 56);
        const maj = (i % 2 === 0);
        c.lineWidth = maj ? 3 : 1.6;
        c.beginPath(); c.moveTo(8, y); c.lineTo(maj ? 44 : 28, y); c.stroke();
        if (maj) c.fillText(String(i * step), 50, y + 6);
      }
      c.font = 'bold 16px sans-serif';
      c.fillText('mL', 50, 26);
    });
    if (tx) {
      tx.userData = { shared: true };
      _carCache[k] = tx;
    }
    return tx;
  }

  // =========================================================================
  // 4. MASSA ESPECÍFICA DOS GRÃOS (pic) — Bomba de vácuo + 3 balões 500 mL
  // =========================================================================
  ES.pic = function (ctx, g, z) {
    const T = ctx.T, box = ctx.box, cbox = ctx.cbox, cyl = ctx.cyl, cylX = ctx.cylX, cylY = ctx.cylY;
    const rod = ctx.rod, hose = ctx.hose, sphere = ctx.sphere, lathe = ctx.lathe, pivot = ctx.pivot;
    const wrapLabel = ctx.wrapLabel, labelMat = ctx.labelMat, pisseta = ctx.pisseta, termometro = ctx.termometro;
    const mat = ctx.mat, V = ctx.V, STEEL = ctx.STEEL, STEEL2 = ctx.STEEL2, glassMat = ctx.glassMat;

    const CREAM = '#e8e2d0', CREAM2 = '#d2c9b2', BRASS = '#c9a654', DARK = '#22272c';
    const MTc = ctx.MT || (root.EduSolosMats ? root.EduSolosMats(T) : null);
    const AMBER = MTc && MTc.lamShared ? MTc.lamShared('#d99e46', null, { transparent: true, opacity: 0.88 }) : new T.MeshLambertMaterial({ color: '#d99e46', transparent: true, opacity: 0.88 });
    const SUSP = mat('#6a3920'), SUSP2 = mat('#a8754c');
    const GL = MTc && MTc.lamShared ? MTc.lamShared('#f2fafd', null, { transparent: true, opacity: 0.18, depthWrite: false }) : new T.MeshLambertMaterial({ color: '#f2fafd', transparent: true, opacity: 0.18, depthWrite: false });
    const OIL = MTc && MTc.lamShared ? MTc.lamShared('#c87d28', null, { transparent: true, opacity: 0.82 }) : new T.MeshLambertMaterial({ color: '#c87d28', transparent: true, opacity: 0.82 });
    const vacFace = vacuumGaugeMat(T);

    // ---- Bomba de vácuo ----
    const bx = 56, by = 30;
    // base de aço grafite + 4 pés de borracha antivibração
    box(g, bx - 14.5, by - 8.2, z + 0.8, 29, 16.4, 1.2, DARK);
    [[-12.5, -6.5], [12.5, -6.5], [-12.5, 6.5], [12.5, 6.5]].forEach(function (fp) {
      cyl(g, bx + fp[0], by + fp[1], z, 1.3, 0.8, '#14171a', 12);
    });
    // suportes do motor
    [bx - 9.5, bx - 1.5].forEach(function (fx) { cbox(g, fx, by, z + 2.0, 2.8, 9.2, 1.6, '#2e343a'); });
    // carcaça cilíndrica do motor com 8 aletas de refrigeração
    cylX(g, bx - 12.2, by, z + 8.0, 5.0, 13.6, CREAM, 28);
    for (let i = 0; i < 8; i++) cylX(g, bx - 10.8 + i * 1.55, by, z + 8.0, 5.32, 0.36, CREAM2, 28);
    // tampa traseira da ventoinha + grade
    cylX(g, bx - 13.8, by, z + 8.0, 4.4, 1.6, '#8d969c', 22);
    cylX(g, bx - 14.4, by, z + 8.0, 2.2, 0.6, '#4c545a', 16);
    // caixa de ligação elétrica no topo do motor
    cbox(g, bx - 5.5, by, z + 12.8, 5.4, 4.4, 2.2, '#3a4248');
    // cabeçote de alumínio usinado + tampa superior com 4 parafusos allen
    box(g, bx + 1.4, by - 6.2, z + 2.0, 9.8, 12.4, 10.4, '#b8c0c6');
    box(g, bx + 1.1, by - 6.5, z + 12.4, 10.4, 13.0, 0.9, '#8c969d');
    [[2.1, -5.4], [10.4, -5.4], [2.1, 5.4], [10.4, 5.4]].forEach(function (sc) {
      cyl(g, bx + sc[0], by + sc[1], z + 13.3, 0.42, 0.35, '#2b3136', 8);
    });
    // visor circular de nível de óleo na frente do cabeçote
    cylY(g, bx + 6.2, by + 6.1, z + 6.4, 2.3, 0.9, '#6e7880', 20);
    cylY(g, bx + 6.2, by + 6.9, z + 6.4, 1.7, 0.35, OIL, 18);
    cylY(g, bx + 6.2, by + 6.95, z + 5.7, 0.4, 0.4, '#e53e3e', 10);
    // alça metálica de transporte sobre o conjunto
    rod(g, [bx - 4, by, z + 15.0], [bx - 4, by, z + 18.2], 0.42, '#2b3136', 8);
    rod(g, [bx + 6, by, z + 13.3], [bx + 6, by, z + 18.2], 0.42, '#2b3136', 8);
    rod(g, [bx - 4, by, z + 18.2], [bx + 6, by, z + 18.2], 0.55, '#1d2226', 10);
    // chave liga/desliga vermelha na base
    cbox(g, bx - 11.2, by + 6.4, z + 2.0, 4.2, 2.5, 2.8, '#14181b');
    cbox(g, bx - 11.2, by + 7.7, z + 3.4, 1.3, 0.5, 1.3, '#dc2626');

    // coletor de latão + 2 vacuômetros graduados (0 a -760 mmHg)
    box(g, bx + 2.4, by - 1.3, z + 13.3, 8.2, 2.6, 2.1, BRASS);
    const vac = [];
    [bx + 3.6, bx + 9.4].forEach(function (gx) {
      rod(g, [gx, by, z + 15.4], [gx, by, z + 16.8], 0.52, BRASS, 10);
      const r = 2.95, cz = z + 19.8;
      cylY(g, gx, by - 0.9, cz, r, 1.3, STEEL, 26);
      cylY(g, gx, by + 0.35, cz, r * 1.04, 0.25, '#8c969d', 26);
      const faceM = new T.Mesh(new T.CircleGeometry(r * 0.9, 28), vacFace);
      faceM.position.copy(V(gx, by + 0.45, cz));
      g.add(faceM);
      const pv = pivot(g, gx, by + 0.54, cz);
      const nd = new T.Mesh(new T.BoxGeometry(0.14 * r, 0.72 * r, 0.06), mat('#d23a1c'));
      nd.position.set(0, 0.28 * r, 0);
      pv.add(nd);
      const hub = new T.Mesh(new T.CircleGeometry(0.14 * r, 12), mat('#14213d'));
      hub.position.z = 0.04;
      pv.add(hub);
      vac.push(pv);
    });

    // frasco coletor de umidade (kitasato/segurança) com tampa preta e tubos internos
    cyl(g, bx + 17.2, by + 2, z, 3.0, 7.6, glassMat, 22);
    cyl(g, bx + 17.2, by + 2, z + 0.2, 2.7, 1.4, new T.MeshLambertMaterial({ color: '#9ed2ec', transparent: true, opacity: 0.55 }), 20);
    cyl(g, bx + 17.2, by + 2, z + 7.6, 3.1, 2.4, '#1d2226', 20);
    rod(g, [bx + 16.4, by + 2, z + 2.2], [bx + 16.4, by + 2, z + 10.6], 0.26, glassMat, 8);
    rod(g, [bx + 18.0, by + 2, z + 5.6], [bx + 18.0, by + 2, z + 10.6], 0.26, glassMat, 8);
    hose(g, [[bx + 11.0, by + 2, z + 6.4], [bx + 14.2, by + 3.0, z + 8.5], [bx + 16.4, by + 2, z + 10.5]], 0.45, AMBER);

    // ---- Pano de bancada sob os balões ----
    box(g, 3.5, 49.5, z, 45, 29, 0.35, '#8c6139', false);
    box(g, 4.2, 50.2, z + 0.35, 43.6, 27.6, 0.08, '#9e7045', false);

    // ---- Balão volumétrico (picnômetro) de 500 mL ----
    const lab500 = labelMat(['500 mL', '20 °C'], '#14213d', '#ffffff', 192, 96);
    function balao(fx, fy, cheio, comRolha) {
      const R = 5.05, hc = 5.45, pts = [];
      for (let i = 0; i <= 14; i++) {
        const a = -1.29 + (i / 14) * (1.29 + 1.33);
        pts.push([R * Math.cos(a), hc + R * Math.sin(a)]);
      }
      const prof = [[0, 0.35]].concat(
        pts.map(function (q, i) { return i === 0 ? [q[0], 0.35] : q; }),
        [[1.15, 10.5], [1.15, 20.6], [1.48, 21.0], [1.48, 21.6], [1.12, 21.6]]
      );
      lathe(g, fx, fy, z, prof, GL, 30);
      // traço de aferição (menisco) gravado no gargalo
      cyl(g, fx, fy, z + 15.8, 1.21, 0.22, '#ffffff', 20, null, true);
      // suspensão de solo dentro
      const fill = cheio ? 13.8 : 6.5, liq = [[0, 0.5]];
      pts.forEach(function (q) { if (q[1] <= Math.min(fill, 10.1) && q[1] > 0.5) liq.push([Math.max(q[0] * 0.9, 1.0), q[1]]); });
      if (cheio) liq.push([1.0, fill], [0, fill]);
      else liq.push([Math.sqrt(Math.max(0, R * R - Math.pow(fill - hc, 2))) * 0.9, fill], [0, fill]);
      lathe(g, fx, fy, z, liq, cheio ? SUSP : SUSP2, 24);
      wrapLabel(g, fx, fy, z + 4.3, 5.08, 2.9, 1.2, lab500);
      if (comRolha) {
        lathe(g, fx, fy, z + 20.2, [[0, 0], [1.05, 0], [1.58, 2.7], [0, 2.7]], '#b87638', 20);
        cyl(g, fx, fy, z + 22.9, 0.52, 1.7, BRASS, 12);
      }
    }
    const F1 = [16, 62], F2 = [36, 62];
    balao(F1[0], F1[1], true, true);
    balao(F2[0], F2[1], true, true);

    // mangueira principal + divisor em Y de latão + 2 ramais
    const yj = [26, 60, z + 42];
    hose(g, [[bx + 6.5, by + 1.3, z + 15.4], [bx + 6, by + 3, z + 30], [bx - 4, by + 18, z + 47], [yj[0] + 4, yj[1], yj[2] + 3], [yj[0], yj[1], yj[2]]], 0.58, AMBER);
    cyl(g, yj[0], yj[1], yj[2] - 2.3, 0.78, 2.8, BRASS, 12);
    [F1, F2].forEach(function (f) {
      hose(g, [[yj[0], yj[1], yj[2] - 2.2], [yj[0] + (f[0] - yj[0]) * 0.6, (yj[1] + f[1]) / 2, yj[2] - 4], [f[0], f[1], z + 32], [f[0], f[1], z + 24.5]], 0.52, AMBER);
    });

    // terceiro balão com funil de enchimento + pisseta + termômetro
    balao(62, 72, false, false);
    lathe(g, 62, 72, z + 20.2, [[0.55, 0], [0.72, 0], [0.72, 4.2], [5.25, 9.4], [5.55, 9.6], [5.32, 9.75], [0.55, 4.2]], '#f4f4f0', 28, true);
    pisseta(g, 78, 60, z, -0.6);
    termometro(g, 4, 82, z);

    // bolhas subindo na desaeração
    const bubbles = [];
    for (let i = 0; i < 12; i++) {
      const b = sphere(g, 0, 0, 0, 0.4, '#f3e8dc');
      b.visible = false;
      bubbles.push(b);
    }
    return function (t, on) {
      vac.forEach(function (v, i) { v.rotation.z = on ? -0.55 - (0.95 + Math.sin(t * 1.4 + i) * 0.22) * (i ? 0.85 : 1) : -0.55; });
      bubbles.forEach(function (b, i) {
        b.visible = !!on;
        if (!on) return;
        const f = i % 2 ? F2 : F1, ph = (t * 0.65 + i / 12) % 1, a = i * 2.1;
        b.position.copy(V(f[0] + Math.cos(a) * 2.6 * (1 - ph), f[1] + Math.sin(a) * 2.6 * (1 - ph), z + 1.5 + ph * 7.5));
      });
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
    const T = ctx.T, box = ctx.box, cbox = ctx.cbox, cyl = ctx.cyl, cylX = ctx.cylX;
    const rod = ctx.rod, hose = ctx.hose, sphere = ctx.sphere, pivot = ctx.pivot;
    const displayX = ctx.displayX, cronometro = ctx.cronometro;
    const STEEL = ctx.STEEL, STEEL2 = ctx.STEEL2, DARK = ctx.DARK, glassMat = ctx.glassMat, waterMat = ctx.waterMat, soilMat = ctx.soilMat;

    const x = 180, y = 40;
    const W = 50, D = 26, H = 26, x0 = x - W / 2, y0 = y - D / 2;
    // pés de borracha + base de inox + resistência tubular no fundo
    [[x0 + 3, y0 + 3], [x0 + W - 3, y0 + 3], [x0 + 3, y0 + D - 3], [x0 + W - 3, y0 + D - 3]].forEach(function (fp) {
      cyl(g, fp[0], fp[1], z, 1.4, 0.6, '#1a2024', 10);
    });
    box(g, x0, y0, z + 0.6, W, D, 1.8, STEEL);
    rod(g, [x0 + 4, y0 + 4, z + 3.0], [x0 + W - 4, y0 + 4, z + 3.0], 0.45, '#b87a4b', 8);
    rod(g, [x0 + 4, y0 + D - 4, z + 3.0], [x0 + W - 4, y0 + D - 4, z + 3.0], 0.45, '#b87a4b', 8);

    // textura graduada das provetas de 1000 mL
    const pTex = gradScaleTex(T, 1000, 100);
    const pScaleMat = pTex ? new T.MeshBasicMaterial({ map: pTex, transparent: true, side: T.DoubleSide, depthWrite: false }) : null;

    let hyd = null;
    [x0 + 15, x0 + 35].forEach(function (cx, i) {
      // base hexagonal de vidro + suspensão + camada superior clarificada + corpo cilíndrico
      cyl(g, cx, y, z + 2.4, 4.6, 1.2, glassMat, 6);
      cyl(g, cx, y, z + 3.6, 2.95, 33.5, soilMat, 22);
      cyl(g, cx, y, z + 37.1, 2.95, 6.2, '#cbe4f2', 22);
      cyl(g, cx, y, z + 3.6, 3.25, 42.5, glassMat, 24);
      cyl(g, cx, y, z + 45.8, 3.45, 0.45, glassMat, 24, null, true);
      if (pScaleMat) {
        const sc = new T.Mesh(new T.CylinderGeometry(3.32, 3.32, 38, 18, 1, true, -0.55, 1.1), pScaleMat);
        sc.position.set(cx, z + 24.5, y);
        g.add(sc);
      }
      if (i === 0) {
        // densímetro ASTM 152H (lastro de chumbo + bulbo + haste graduada)
        hyd = pivot(g, cx, y, z);
        sphere(hyd, 0, 0, 23.6, 1.35, '#2b3136', 1.4);
        cyl(hyd, 0, 0, 25.0, 1.55, 9.5, '#edf6fa', 16);
        sphere(hyd, 0, 0, 30.0, 2.1, '#edf6fa', 2.0);
        cyl(hyd, 0, 0, 35.0, 0.48, 18.5, '#f8fbfd', 10);
        for (let k = 0; k < 8; k++) {
          box(hyd, -0.52, 0.34, 40.5 + k * 1.45, 0.72, 0.16, 0.14, '#14213d', false);
        }
      }
    });

    // água + 4 paredes de vidro + cantoneiras metálicas estruturais
    const wl = H - 3.8;
    box(g, x0 + 0.5, y0 + 0.5, z + 2.4, W - 1, D - 1, wl - 2.4, waterMat, false);
    box(g, x0, y0, z + 2.4, W, 0.35, H - 2.4, glassMat, false);
    box(g, x0, y0 + D - 0.35, z + 2.4, W, 0.35, H - 2.4, glassMat, false);
    box(g, x0, y0, z + 2.4, 0.35, D, H - 2.4, glassMat, false);
    box(g, x0 + W - 0.35, y0, z + 2.4, 0.35, D, H - 2.4, glassMat, false);
    [
      [x0, y0, z + H - 0.8, W, 0.8, 0.8],
      [x0, y0 + D - 0.8, z + H - 0.8, W, 0.8, 0.8],
      [x0, y0, z + H - 0.8, 0.8, D, 0.8],
      [x0 + W - 0.8, y0, z + H - 0.8, 0.8, D, 0.8],
      [x0, y0, z + 2.4, 0.8, 0.8, H - 2.4],
      [x0 + W - 0.8, y0, z + 2.4, 0.8, 0.8, H - 2.4],
      [x0, y0 + D - 0.8, z + 2.4, 0.8, 0.8, H - 2.4],
      [x0 + W - 0.8, y0 + D - 0.8, z + 2.4, 0.8, 0.8, H - 2.4]
    ].forEach(function (b) { box(g, b[0], b[1], b[2], b[3], b[4], b[5], '#d0dae0', false); });

    // controlador digital termostático (24,0 °C) + botões + LED + sonda de temperatura
    box(g, x0 + W, y0 + 3.5, z + 0.6, 10.5, 15, 20.5, DARK);
    box(g, x0 + W + 10.2, y0 + 4.5, z + 2.0, 0.4, 13, 17.5, '#1b242a', false);
    displayX(g, x0 + W + 10.5, y0 + 6.0, y0 + 16.0, z + 12.2, z + 17.2, '24,0', '#4ade80');
    [y0 + 7.2, y0 + 10.4, y0 + 13.6].forEach(function (by2, bi) {
      box(g, x0 + W + 10.5, by2, z + 7.5, 0.5, 2.0, 2.0, bi === 0 ? '#2563eb' : bi === 1 ? '#dc2626' : '#64748b');
    });
    box(g, x0 + W + 10.5, y0 + 6.5, z + 18.2, 0.4, 1.0, 1.0, '#22c55e', false);
    hose(g, [[x0 + W + 2, y0 + 11, z + 21.1], [x0 + W - 1, y0 + 11, z + 27.5], [x0 + W - 3, y0 + 11, z + 12]], 0.3, STEEL2);

    cronometro(g, x0 + W + 6, y0 + D + 8, z, '03:20');

    // ---- Dispersor elétrico de alta rotação ----
    const xd = x + 66, yd = y - 2;
    [[-13, -14], [13, -14], [-13, 14], [13, 14]].forEach(function (fp) {
      cyl(g, xd + fp[0], yd + fp[1], z, 1.3, 0.6, '#1c2024', 10);
    });
    box(g, xd - 15, yd - 16, z + 0.6, 30, 32, 1.4, '#eceeec');
    [[-12, -13], [12, -13], [-12, 13], [12, 13]].forEach(function (q) { cyl(g, xd + q[0], yd + q[1], z + 2.0, 0.55, 0.3, STEEL2, 8); });
    cyl(g, xd, yd - 11, z + 2.0, 3.0, 4.6, '#2b3136', 18, 1.75);
    cyl(g, xd, yd - 11, z + 2.0, 0.8, 66, STEEL2, 14);
    box(g, xd - 2.3, yd - 13.3, z + 44, 4.6, 4.6, 4.6, STEEL2);
    cylX(g, xd + 2.3, yd - 11, z + 46.3, 0.72, 2.7, '#1f272c', 10);
    sphere(g, xd + 5.3, yd - 11, z + 46.3, 1.15, '#1f272c');
    box(g, xd - 1.0, yd - 8.8, z + 45.1, 2.0, 8.2, 2.4, STEEL2);

    const dsp = pivot(g, xd, yd + 2, z);
    cyl(dsp, 0, 0, 24.0, 3.7, 4.2, '#1f272c', 26);
    cyl(dsp, 0, 0, 28.2, 3.95, 14.0, '#f4f4f0', 26);
    cyl(dsp, 0, 0, 42.2, 3.95, 4.5, '#1f272c', 26);
    cyl(dsp, 0, 0, 46.7, 3.1, 1.5, '#2b3136', 22);
    // interruptor vermelho frontal + eixo + hélice dispersora
    box(dsp, -1.6, 3.75, 43.6, 3.2, 0.45, 1.6, '#dc2626', false);
    cyl(dsp, 0, 0, 8.0, 0.42, 16.2, STEEL, 10);
    cyl(dsp, 0, 0, 7.6, 1.9, 0.35, STEEL2, 16);
    // copo de inox com chicanas internas sobre suporte de borracha
    cyl(g, xd, yd + 2, z + 2.0, 4.7, 2.2, '#1f272c', 26);
    cyl(g, xd, yd + 2, z + 4.2, 3.6, 14.8, STEEL, 28, 4.55, true);
    cyl(g, xd, yd + 2, z + 4.3, 3.5, 0.25, STEEL, 24);
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      box(g, xd + Math.cos(a) * 3.3 - 0.18, yd + 2 + Math.sin(a) * 3.3 - 0.18, z + 5.0, 0.36, 0.36, 12.5, STEEL2);
    }
    hose(g, [[xd + 2.6, yd + 2, z + 46], [xd + 6, yd - 4, z + 52], [xd + 6, yd - 15, z + 40], [xd + 8, yd - 16, z + 2]], 0.36, '#1f272c');

    const baseHydY = hyd ? hyd.position.y : z;
    const baseDspX = dsp.position.x;
    return function (t, a) {
      if (hyd) hyd.position.y = baseHydY + Math.sin(t * 2.4) * 1.1 * a;
      dsp.position.x = baseDspX + Math.sin(t * 60) * 0.08 * a;
    };
  };

  // =========================================================================
  // 5. LIMITES DE LIQUIDEZ E PLASTICIDADE (lim) — Casagrande + placa de vidro
  // =========================================================================
  ES.lim = function (ctx, g, z) {
    const T = ctx.T, box = ctx.box, cbox = ctx.cbox, cyl = ctx.cyl, cylX = ctx.cylX, cylY = ctx.cylY;
    const rod = ctx.rod, sphere = ctx.sphere, bowl = ctx.bowl, lathe = ctx.lathe, prism = ctx.prism, pivot = ctx.pivot;
    const mat = ctx.mat, dispMat = ctx.dispMat, espatula = ctx.espatula, capsula = ctx.capsula;
    const STEEL = ctx.STEEL, STEEL2 = ctx.STEEL2, BRASS = ctx.BRASS, soilMat = ctx.soilMat;

    // ---- Aparelho de Casagrande (escala 1.7x para legibilidade) ----
    const s = 1.7, x = 262, y = 36;
    const cg = pivot(g, x - 12.5 * s, y - 7.5 * s, z);
    cg.scale.set(s, s, s);
    const BK = '#1b1f23', BK2 = '#2b3238', LT = '#d8b13c', LT2 = '#b38924';
    // 4 pés de borracha + base de ebonite polida
    [[1.8, 1.8], [23.2, 1.8], [1.8, 13.2], [23.2, 13.2]].forEach(function (fp) {
      cyl(cg, fp[0], fp[1], 0, 1.1, 0.35, '#111417', 12);
    });
    box(cg, 0, 0, 0.35, 25, 15, 4.2, BK);
    box(cg, 0.3, 0.3, 4.55, 24.4, 14.4, 0.1, BK2, false);
    // bloco do mecanismo com came
    prism(cg, [[1.5, 4.55], [9.6, 4.55], [9.6, 10.6], [8.4, 12.0], [1.5, 12.0]], 3.0, 11.6, BK);
    // suporte superior de latão + abas do eixo + parafusos fenda + parafuso de regulagem traseiro
    box(cg, 4.2, 3.6, 12.0, 8.6, 7.2, 1.0, LT);
    [3.6, 9.9].forEach(function (yy) { box(cg, 10.8, yy, 8.6, 2.0, 0.9, 3.4, LT); });
    cylY(cg, 11.8, 3.2, 9.4, 0.42, 8.2, STEEL2, 12);
    [5.4, 9.0].forEach(function (yy) {
      cyl(cg, 7.2, yy, 13.0, 0.98, 0.62, LT2, 16);
      cbox(cg, 7.2, yy, 13.62, 1.55, 0.22, 0.12, '#3d2f12', false);
    });
    rod(cg, [4.2, 7.2, 12.5], [2.2, 7.2, 13.4], 0.32, STEEL2, 8);
    cylX(cg, 0.8, 7.2, 13.4, 1.0, 1.45, LT2, 14);
    // contador mecânico de golpes com visor '25' e botão lateral de zeragem
    box(cg, 9.6, 0.4, 4.55, 5.2, 3.3, 8.0, [mat(BK), mat(BK), dispMat('25', '#7dffb0'), mat(BK), mat(BK), mat(BK)]);
    cylX(cg, 14.8, 2.0, 9.5, 0.65, 1.0, STEEL2, 12);

    // concha de latão + solo + ranhura trapezoidal central
    const cup = pivot(cg, 11.8, 7.5, 9.4);
    const cupIn = new T.Group();
    cupIn.position.set(5.9, -4.75, 0);
    cup.add(cupIn);
    bowl(cupIn, 0, 0, 0, 2.2, 5.4, 2.7, BRASS);
    const pat = lathe(cupIn, 0, 0, 0, [[0, 0.35], [2.0, 0.35], [2.85, 0.9], [3.6, 1.6], [0, 1.6]], soilMat, 28);
    box(cupIn, -3.4, -0.18, 1.6, 6.8, 0.36, 0.08, '#3a2212', false);
    rod(cup, [0, 0, 0], [0.9, 0, -2.4], 0.38, LT, 8);
    rod(cup, [0.9, 0, -2.4], [2.0, 0, -2.4], 0.38, LT, 8);

    // manivela frontal com cabo giratório preto
    cylY(cg, 5.2, 11.6, 8.4, 0.56, 1.2, STEEL2, 14);
    const crank = pivot(cg, 5.2, 12.8, 8.4);
    cyl(crank, 0, 0, -0.6, 0.88, 1.2, LT2, 14).rotation.x = Math.PI / 2;
    cbox(crank, 0, 0.3, -3.2, 1.15, 0.55, 3.6, LT);
    cylY(crank, 0, 0.55, -3.0, 0.42, 1.2, STEEL2, 10);
    cylY(crank, 0, 1.7, -3.0, 0.64, 3.7, '#15181b', 14);
    sphere(crank, 0, 5.4, -3.0, 0.64, '#15181b', 1);

    // cinzel de Casagrande (cabo + ponta curva) + espátula + 2 cápsulas
    espatula(g, x - 30, y + 22, z, 1.4);
    box(g, x - 12, y + 30, z, 12, 1.7, 0.45, '#d8b13c');
    box(g, x, y + 29.3, z, 5.2, 3.1, 0.45, '#c4963a');
    box(g, x + 5.2, y + 30.3, z, 1.6, 1.1, 0.9, '#b38924');
    capsula(g, x + 24, y + 26, z, 1.6);
    capsula(g, x + 36, y + 17, z, 1.6);

    // ---- Placa de vidro fosco (LP) + rolinho de solo + gabarito 3 mm ----
    const xp = 326, yp = 40;
    box(g, xp - 16, yp - 14, z, 32, 30, 1.1, '#d8e6ed');
    box(g, xp - 15.6, yp - 13.6, z + 1.1, 31.2, 29.2, 0.08, '#eaf3f7', false);
    const roll = pivot(g, xp - 3, yp + 2, z + 1.8);
    cylX(roll, -7, 0, 0, 1.1, 14, soilMat, 16);
    // gabarito metálico cilíndrico de 3 mm
    cylX(g, xp - 10, yp + 9.2, z + 1.7, 0.6, 14.5, STEEL, 14);
    capsula(g, xp + 26, yp + 4, z, 1.6);

    const baseRollZ = roll.position.z;
    return function (t, a) {
      crank.rotation.z = -t * 6;
      const ph = ((t * 6) / (2 * Math.PI)) % 1;
      cup.rotation.z = (ph < 0.85 ? ph / 0.85 : 0) * 0.17 * a;
      pat.visible = true;
      roll.position.z = baseRollZ + Math.sin(t * 3) * 3 * a;
      roll.rotation.x = (-Math.sin(t * 3) * 3) / 1.2 * a;
    };
  };

  // =========================================================================
  // 8. COMPACTAÇÃO PROCTOR (pc) — Bandeja no chão + molde + soquete + bancada
  // =========================================================================
  ES.pc = function (ctx, g, z) {
    const T = ctx.T, box = ctx.box, cyl = ctx.cyl, sphere = ctx.sphere, lathe = ctx.lathe, pivot = ctx.pivot;
    const tirante = ctx.tirante, borboleta = ctx.borboleta, tray = ctx.tray;
    const proveta = ctx.proveta, balanca = ctx.balanca, capsula = ctx.capsula, espatula = ctx.espatula;
    const soilMat = ctx.soilMat;

    const x = 74, y = 46;
    const GALV = '#c6ccd0', GALV2 = '#a4acb1', ZN = '#bcc3c7';
    const tx = 30, ty = 98, z0 = 0;

    // bandeja galvanizada grande no chão com alças laterais (subgrupo nomeado p/ separação na Fase 3)
    const chaoG = new T.Group(); chaoG.name = 'bandeja_chao'; g.add(chaoG);
    tray(chaoG, tx, ty, z0, 64, 44, 6, GALV);
    [ty + 14, ty + 30].forEach(function (hy) {
      box(chaoG, tx - 2.4, hy, z0 + 4.2, 2.4, 0.8, 0.8, GALV2);
      box(chaoG, tx + 64, hy, z0 + 4.2, 2.4, 0.8, 0.8, GALV2);
    });
    [[tx - 2.4, ty + 14], [tx + 65.6, ty + 14]].forEach(function (q) {
      box(chaoG, q[0], q[1], z0 + 4.2, 0.8, 16.8, 0.8, GALV2);
    });
    // monte de solo úmido homogeneizado
    lathe(chaoG, tx + 15, ty + 14, z0 + 0.8, [[0, 0], [11.5, 0], [9.2, 1.9], [6.0, 3.7], [2.4, 4.7], [0, 4.9]], soilMat, 26);

    // molde Proctor (10 x 12,73 cm) + base quadrada + tirantes + colarinho + 4 porcas borboleta
    const cx = tx + 44, cy = ty + 24, zb = z0 + 0.8;
    box(chaoG, cx - 10.6, cy - 10.6, zb, 21.2, 21.2, 1.1, ZN);
    const z1 = zb + 1.1, HM = 12.73, z2 = z1 + HM + 0.2, HC = 5.0;
    lathe(chaoG, cx, cy, z1, [[5.0, 0], [5.75, 0], [5.75, HM], [5.0, HM]], ZN, 36, true);
    cyl(chaoG, cx, cy, z1 + 0.05, 4.80, 14.2, soilMat, 28);
    [-1, 1].forEach(function (sd) {
      const rx = cx + sd * 8.1;
      tirante(chaoG, rx, cy, z1, z2 + HC + 1.6, GALV2);
      box(chaoG, sd > 0 ? cx + 5.4 : cx - 9.6, cy - 1.3, z1 + 1.2, 4.2, 2.6, 0.95, ZN);
      borboleta(chaoG, rx, cy, z1 + 2.15, GALV2);
      box(chaoG, sd > 0 ? cx + 5.6 : cx - 9.8, cy - 1.3, z2 + HC - 1.6, 4.2, 2.6, 0.95, ZN);
      borboleta(chaoG, rx, cy, z2 + HC - 0.65, GALV2);
    });
    lathe(chaoG, cx, cy, z2, [[5.0, 0], [6.15, 0], [6.15, 0.8], [5.75, 0.8], [5.75, HC], [5.0, HC]], ZN, 36, true);
    cyl(chaoG, cx, cy, z1 + HM - 0.1, 5.8, 0.14, '#7d868b', 36);

    // soquete Proctor (2,5 kg) com tubo-guia e furos de alívio de ar
    const zs = z1 + 14.25, LT = 40;
    const sq = pivot(chaoG, cx, cy, 0);
    cyl(sq, 0, 0, zs, 2.6, 1.3, GALV2, 22);
    cyl(sq, 0, 0, zs + 1.3, 2.32, LT, GALV, 26);
    // furos de respiro de ar perto da base e do topo do tubo-guia
    [zs + 4.2, zs + LT - 2.8].forEach(function (hz) {
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        const hole = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.3, 10), ctx.mat('#1c2226'));
        hole.position.set(Math.cos(a) * 2.28, hz, Math.sin(a) * 2.28);
        hole.rotation.z = Math.PI / 2;
        hole.rotation.y = -a;
        sq.add(hole);
      }
    });
    cyl(sq, 0, 0, zs + 1.3 + LT, 2.5, 1.3, GALV2, 22);
    cyl(sq, 0, 0, zs + 2.6 + LT, 0.58, 13.0, GALV, 12);
    sphere(sq, 0, 0, zs + 2.6 + LT + 13.8, 1.55, '#15181a', 1);

    // acessórios na bancada superior (subgrupo nomeado p/ separação na Fase 3)
    const bancadaG = new T.Group(); bancadaG.name = 'acessorios_bancada'; g.add(bancadaG);
    proveta(bancadaG, x + 22, y - 14, z, 25, 2.2, 0.55);
    balanca(bancadaG, x + 28, y + 22, z, '4.326');
    capsula(bancadaG, x - 8, y + 12, z, 1.6);
    capsula(bancadaG, x + 4, y + 18, z, 1.6);
    espatula(bancadaG, x - 30, y + 8, z, 1.4);

    return function (t, a) {
      const ph = (t * 1.1) % 1;
      sq.position.y = (ph < 0.7 ? Math.sin((ph / 0.7) * Math.PI / 2) * 15 : 15 * (1 - Math.pow((ph - 0.7) / 0.3, 2))) * a;
    };
  };

  // =========================================================================
  // PEÇAS SEPARADAS REUTILIZÁVEIS (EduSolosModels.pecas) — para ensaios futuros e studio.html
  // =========================================================================
  const PC = EM.pecas = EM.pecas || {};

  // ---- Balão volumétrico (picnômetro) 500 mL isolado
  PC.balaoVolumetrico = function (ctx, g, x, y, z, opt) {
    const T = ctx.T, cyl = ctx.cyl, lathe = ctx.lathe, wrapLabel = ctx.wrapLabel, labelMat = ctx.labelMat, mat = ctx.mat;
    const o = opt || {};
    const cheio = o.cheio !== false, comRolha = !!o.comRolha, comFunil = !!o.comFunil;
    const BRASS = '#c9a654';
    const SUSP = mat('#6a3920'), SUSP2 = mat('#a8754c');
    const GL = new T.MeshLambertMaterial({ color: '#f2fafd', transparent: true, opacity: 0.18, depthWrite: false });
    const lab500 = labelMat(['500 mL', '20 °C'], '#14213d', '#ffffff', 192, 96);
    const R = 5.05, hc = 5.45, pts = [];
    for (let i = 0; i <= 14; i++) {
      const a = -1.29 + (i / 14) * (1.29 + 1.33);
      pts.push([R * Math.cos(a), hc + R * Math.sin(a)]);
    }
    const prof = [[0, 0.35]].concat(
      pts.map(function (q, i) { return i === 0 ? [q[0], 0.35] : q; }),
      [[1.15, 10.5], [1.15, 20.6], [1.48, 21.0], [1.48, 21.6], [1.12, 21.6]]
    );
    lathe(g, x, y, z, prof, GL, 30);
    cyl(g, x, y, z + 15.8, 1.21, 0.22, '#ffffff', 20, null, true);
    const fill = cheio ? 13.8 : 6.5, liq = [[0, 0.5]];
    pts.forEach(function (q) { if (q[1] <= Math.min(fill, 10.1) && q[1] > 0.5) liq.push([Math.max(q[0] * 0.9, 1.0), q[1]]); });
    if (cheio) liq.push([1.0, fill], [0, fill]);
    else liq.push([Math.sqrt(Math.max(0, R * R - Math.pow(fill - hc, 2))) * 0.9, fill], [0, fill]);
    lathe(g, x, y, z, liq, cheio ? SUSP : SUSP2, 24);
    wrapLabel(g, x, y, z + 4.3, 5.08, 2.9, 1.2, lab500);
    if (comRolha) {
      lathe(g, x, y, z + 20.2, [[0, 0], [1.05, 0], [1.58, 2.7], [0, 2.7]], '#b87638', 20);
      cyl(g, x, y, z + 22.9, 0.52, 1.7, BRASS, 12);
    }
    if (comFunil) {
      lathe(g, x, y, z + 20.2, [[0.55, 0], [0.72, 0], [0.72, 4.2], [5.25, 9.4], [5.55, 9.6], [5.32, 9.75], [0.55, 4.2]], '#f4f4f0', 28, true);
    }
  };

  // ---- Densímetro ASTM 152H isolado (bulbo apoiado em y = 0; 1.35 * 1.4 = 1.89)
  PC.densimetro = function (ctx, g, x, y, z) {
    const box = ctx.box, cyl = ctx.cyl, sphere = ctx.sphere, pivot = ctx.pivot;
    const hyd = pivot(g, x, y, z);
    sphere(hyd, 0, 0, 1.89, 1.35, '#2b3136', 1.4);
    cyl(hyd, 0, 0, 3.29, 1.55, 9.5, '#edf6fa', 16);
    sphere(hyd, 0, 0, 8.29, 2.1, '#edf6fa', 2.0);
    cyl(hyd, 0, 0, 13.29, 0.48, 18.5, '#f8fbfd', 10);
    for (let k = 0; k < 8; k++) {
      box(hyd, -0.52, 0.34, 18.79 + k * 1.45, 0.72, 0.16, 0.14, '#14213d', false);
    }
    return hyd;
  };

  // ---- Dispersor elétrico de alta rotação isolado
  PC.dispersor = function (ctx, g, xd, yd, z) {
    const box = ctx.box, cyl = ctx.cyl, cylX = ctx.cylX, sphere = ctx.sphere, hose = ctx.hose, pivot = ctx.pivot;
    const STEEL = ctx.STEEL, STEEL2 = ctx.STEEL2;
    [[-13, -14], [13, -14], [-13, 14], [13, 14]].forEach(function (fp) {
      cyl(g, xd + fp[0], yd + fp[1], z, 1.3, 0.6, '#1c2024', 10);
    });
    box(g, xd - 15, yd - 16, z + 0.6, 30, 32, 1.4, '#eceeec');
    [[-12, -13], [12, -13], [-12, 13], [12, 13]].forEach(function (q) { cyl(g, xd + q[0], yd + q[1], z + 2.0, 0.55, 0.3, STEEL2, 8); });
    cyl(g, xd, yd - 11, z + 2.0, 3.0, 4.6, '#2b3136', 18, 1.75);
    cyl(g, xd, yd - 11, z + 2.0, 0.8, 66, STEEL2, 14);
    box(g, xd - 2.3, yd - 13.3, z + 44, 4.6, 4.6, 4.6, STEEL2);
    cylX(g, xd + 2.3, yd - 11, z + 46.3, 0.72, 2.7, '#1f272c', 10);
    sphere(g, xd + 5.3, yd - 11, z + 46.3, 1.15, '#1f272c');
    box(g, xd - 1.0, yd - 8.8, z + 45.1, 2.0, 8.2, 2.4, STEEL2);

    const dsp = pivot(g, xd, yd + 2, z);
    cyl(dsp, 0, 0, 24.0, 3.7, 4.2, '#1f272c', 26);
    cyl(dsp, 0, 0, 28.2, 3.95, 14.0, '#f4f4f0', 26);
    cyl(dsp, 0, 0, 42.2, 3.95, 4.5, '#1f272c', 26);
    cyl(dsp, 0, 0, 46.7, 3.1, 1.5, '#2b3136', 22);
    box(dsp, -1.6, 3.75, 43.6, 3.2, 0.45, 1.6, '#dc2626', false);
    cyl(dsp, 0, 0, 8.0, 0.42, 16.2, STEEL, 10);
    cyl(dsp, 0, 0, 7.6, 1.9, 0.35, STEEL2, 16);

    cyl(g, xd, yd + 2, z + 2.0, 4.7, 2.2, '#1f272c', 26);
    cyl(g, xd, yd + 2, z + 4.2, 3.6, 14.8, STEEL, 28, 4.55, true);
    cyl(g, xd, yd + 2, z + 4.3, 3.5, 0.25, STEEL, 24);
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      box(g, xd + Math.cos(a) * 3.3 - 0.18, yd + 2 + Math.sin(a) * 3.3 - 0.18, z + 5.0, 0.36, 0.36, 12.5, STEEL2);
    }
    hose(g, [[xd + 2.6, yd + 2, z + 46], [xd + 6, yd - 4, z + 52], [xd + 6, yd - 15, z + 40], [xd + 8, yd - 16, z + 2]], 0.36, '#1f272c');
    return { dsp: dsp };
  };

  // ---- Cinzel de Casagrande (padronizado NBR 6459) isolado
  PC.cinzelCasagrande = function (ctx, g, x, y, z) {
    const box = ctx.box;
    box(g, x - 6, y - 0.85, z, 12, 1.7, 0.45, '#d8b13c');
    box(g, x + 6, y - 1.55, z, 5.2, 3.1, 0.45, '#c4963a');
    box(g, x + 11.2, y - 0.55, z, 1.6, 1.1, 0.9, '#b38924');
  };

  // ---- Placa de vidro fosco + gabarito 3 mm (Limite de Plasticidade) isolada
  PC.placaVidroLP = function (ctx, g, xp, yp, z) {
    const box = ctx.box, cylX = ctx.cylX, pivot = ctx.pivot, STEEL = ctx.STEEL, soilMat = ctx.soilMat;
    box(g, xp - 16, yp - 14, z, 32, 30, 1.1, '#d8e6ed');
    box(g, xp - 15.6, yp - 13.6, z + 1.1, 31.2, 29.2, 0.08, '#eaf3f7', false);
    const roll = pivot(g, xp - 3, yp + 2, z + 1.8);
    cylX(roll, -7, 0, 0, 1.1, 14, soilMat, 16);
    cylX(g, xp - 10, yp + 9.2, z + 1.7, 0.6, 14.5, STEEL, 14);
    return { roll: roll };
  };

  // ---- Molde Proctor (10 x 12,73 cm) com base, colarinho, tirantes e 4 borboletas isolado
  PC.moldeProctor = function (ctx, g, cx, cy, zb, opt) {
    const box = ctx.box, cyl = ctx.cyl, lathe = ctx.lathe, tirante = ctx.tirante, borboleta = ctx.borboleta;
    const o = opt || {};
    const GALV2 = '#a4acb1', ZN = '#bcc3c7';
    box(g, cx - 10.6, cy - 10.6, zb, 21.2, 21.2, 1.1, ZN);
    const z1 = zb + 1.1, HM = 12.73, z2 = z1 + HM + 0.2, HC = 5.0;
    lathe(g, cx, cy, z1, [[5.0, 0], [5.75, 0], [5.75, HM], [5.0, HM]], ZN, 36, true);
    if (o.soil !== false) cyl(g, cx, cy, z1 + 0.05, 4.80, 14.2, ctx.soilMat, 28);
    [-1, 1].forEach(function (sd) {
      const rx = cx + sd * 8.1;
      tirante(g, rx, cy, z1, z2 + HC + 1.6, GALV2);
      box(g, sd > 0 ? cx + 5.4 : cx - 9.6, cy - 1.3, z1 + 1.2, 4.2, 2.6, 0.95, ZN);
      borboleta(g, rx, cy, z1 + 2.15, GALV2);
      box(g, sd > 0 ? cx + 5.6 : cx - 9.8, cy - 1.3, z2 + HC - 1.6, 4.2, 2.6, 0.95, ZN);
      borboleta(g, rx, cy, z2 + HC - 0.65, GALV2);
    });
    lathe(g, cx, cy, z2, [[5.0, 0], [6.15, 0], [6.15, 0.8], [5.75, 0.8], [5.75, HC], [5.0, HC]], ZN, 36, true);
    cyl(g, cx, cy, z1 + HM - 0.1, 5.8, 0.14, '#7d868b', 36);
  };

  // ---- Soquete Proctor (2,5 kg) com tubo-guia e furos de alívio de ar isolado
  PC.soqueteProctor = function (ctx, g, cx, cy, zs) {
    const T = ctx.T, cyl = ctx.cyl, sphere = ctx.sphere, pivot = ctx.pivot;
    const GALV = '#c6ccd0', GALV2 = '#a4acb1', LT = 40;
    const sq = pivot(g, cx, cy, 0);
    cyl(sq, 0, 0, zs, 2.6, 1.3, GALV2, 22);
    cyl(sq, 0, 0, zs + 1.3, 2.32, LT, GALV, 26);
    [zs + 4.2, zs + LT - 2.8].forEach(function (hz) {
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        const hole = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.3, 10), ctx.mat('#1c2226'));
        hole.position.set(Math.cos(a) * 2.28, hz, Math.sin(a) * 2.28);
        hole.rotation.z = Math.PI / 2;
        hole.rotation.y = -a;
        sq.add(hole);
      }
    });
    cyl(sq, 0, 0, zs + 1.3 + LT, 2.5, 1.3, GALV2, 22);
    cyl(sq, 0, 0, zs + 2.6 + LT, 0.58, 13.0, GALV, 12);
    sphere(sq, 0, 0, zs + 2.6 + LT + 13.8, 1.55, '#15181a', 1);
    return sq;
  };
})(this);
