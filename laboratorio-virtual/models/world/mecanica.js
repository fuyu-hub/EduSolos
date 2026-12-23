// Modelos detalhados das estações de Mecânica dos Solos & Campo (world.js + LabRoom + Studio):
// 9. CBR (cbr), 10. Permeâmetro (per), 11. Adensamento (ade), 12. Expansão livre (exp),
// 13. Cisalhamento direto (cis), 14. Sondagem SPT (spt), 15. Frasco de areia (fra), 16. Instrumentação (ins).
(function (root) {
  'use strict';
  const EM = root.EduSolosModels = root.EduSolosModels || {};
  const ES = EM.estacoes = EM.estacoes || {};
  const _mecCache = {};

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

  function dialGaugeMat(T, title, unit) {
    const k = 'dial|' + (title || '') + '|' + (unit || '');
    if (_mecCache[k]) return _mecCache[k];
    const tx = makeCanvasTex(T, 256, 256, function (c, w, h) {
      const cx = w / 2, cy = h / 2, R = 114;
      c.fillStyle = '#fafbfc';
      c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#cbd5e1'; c.lineWidth = 4; c.stroke();
      for (let i = 0; i < 100; i++) {
        const a = -Math.PI / 2 + (i / 100) * Math.PI * 2;
        const maj = (i % 10 === 0), mid = (i % 5 === 0);
        c.strokeStyle = maj ? '#0f172a' : '#475569';
        c.lineWidth = maj ? 3 : (mid ? 2 : 1.1);
        c.beginPath();
        c.moveTo(cx + Math.cos(a) * (R - (maj ? 24 : (mid ? 17 : 12))), cy + Math.sin(a) * (R - (maj ? 24 : (mid ? 17 : 12))));
        c.lineTo(cx + Math.cos(a) * (R - 6), cy + Math.sin(a) * (R - 6));
        c.stroke();
        if (maj) {
          c.fillStyle = '#0f172a'; c.font = 'bold 17px sans-serif';
          c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(String(i), cx + Math.cos(a) * (R - 40), cy + Math.sin(a) * (R - 40));
        }
      }
      // sub-mostrador de voltas (mm)
      c.strokeStyle = '#64748b'; c.lineWidth = 2;
      c.beginPath(); c.arc(cx, cy + 32, 22, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#1e293b'; c.font = 'bold 14px sans-serif'; c.textAlign = 'center';
      c.fillText(title || '0,01 mm', cx, cy - 26);
      c.fillStyle = '#64748b'; c.font = 'bold 13px sans-serif';
      c.fillText(unit || 'DIV', cx, cy + 66);
    });
    if (!tx) return new T.MeshLambertMaterial({ color: '#fafbfc' });
    tx.userData = { shared: true };
    const m = new T.MeshLambertMaterial({ map: tx });
    m.userData = { shared: true };
    _mecCache[k] = m;
    return m;
  }

  function makeDial(ctx, p, cx, cy, cz, r, faceMat) {
    const T = ctx.T, V = ctx.V, cylY = ctx.cylY, pivot = ctx.pivot, mat = ctx.mat, STEEL = ctx.STEEL;
    cylY(p, cx, cy - 0.34 * r, cz, r, 0.34 * r, STEEL, 26);
    cylY(p, cx, cy - 0.02, cz, r * 1.04, 0.14 * r, '#7d8790', 26);
    const f = new T.Mesh(new T.CircleGeometry(r * 0.9, 28), faceMat);
    f.position.copy(V(cx, cy + 0.13 * r, cz));
    p.add(f);
    const pv = pivot(p, cx, cy + 0.18 * r, cz);
    const nd = new T.Mesh(new T.BoxGeometry(0.12 * r, 0.74 * r, 0.05), mat('#d23a1c'));
    nd.position.set(0, 0.28 * r, 0);
    pv.add(nd);
    const hub = new T.Mesh(new T.CircleGeometry(0.14 * r, 12), mat('#14213d'));
    hub.position.z = 0.04;
    pv.add(hub);
    return pv;
  }

  function pressPanelMat(T, title, sub) {
    const k = 'panel|' + (title || '') + '|' + (sub || '');
    if (_mecCache[k]) return _mecCache[k];
    const tx = makeCanvasTex(T, 384, 160, function (c, w, h) {
      c.fillStyle = '#25343f'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#94a3b8'; c.lineWidth = 4; c.strokeRect(4, 4, w - 8, h - 8);
      c.fillStyle = '#0f172a'; c.fillRect(10, 10, w - 20, 34);
      c.fillStyle = '#f8fafc'; c.font = 'bold 18px sans-serif'; c.textAlign = 'center';
      c.fillText(title, w / 2, 33);
      c.fillStyle = '#93c5fd'; c.font = 'bold 14px sans-serif';
      c.fillText(sub, w / 2, 66);
      c.fillStyle = '#cbd5e1'; c.font = 'bold 13px sans-serif';
      c.fillText('SUBIR      PARAR      DESCER', w / 2, 138);
    });
    if (!tx) return new T.MeshLambertMaterial({ color: '#25343f' });
    tx.userData = { shared: true };
    const m = new T.MeshLambertMaterial({ map: tx });
    m.userData = { shared: true };
    _mecCache[k] = m;
    return m;
  }

  function rulerMat(T) {
    if (_mecCache.ruler) return _mecCache.ruler;
    const tx = makeCanvasTex(T, 64, 512, function (c, w, h) {
      c.fillStyle = '#f1f5f9'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#1e293b'; c.fillStyle = '#1e293b';
      c.font = 'bold 13px sans-serif'; c.textAlign = 'right';
      for (let i = 0; i <= 40; i++) {
        const y = h - 16 - (i / 40) * (h - 32);
        const maj = (i % 5 === 0);
        c.lineWidth = maj ? 2.4 : 1.2;
        c.beginPath(); c.moveTo(0, y); c.lineTo(maj ? 26 : 15, y); c.stroke();
        if (maj) c.fillText(String(i * 2), 58, y + 4);
      }
    });
    if (!tx) return new T.MeshLambertMaterial({ color: '#f1f5f9' });
    tx.userData = { shared: true };
    const m = new T.MeshLambertMaterial({ map: tx });
    m.userData = { shared: true };
    _mecCache.ruler = m;
    return m;
  }

  // =========================================================================
  // 9. PRENSA CBR (cbr) — Prensa 50 kN com anel dinamométrico e extensômetro
  // =========================================================================
  ES.cbr = function (ctx, g, z) {
    const T = ctx.T, box = ctx.box, cbox = ctx.cbox, cyl = ctx.cyl, cylX = ctx.cylX;
    const rod = ctx.rod, ring = ctx.ring, pivot = ctx.pivot, mat = ctx.mat;
    const STEEL = ctx.STEEL, STEEL2 = ctx.STEEL2, BLUEG = ctx.BLUEG, soilMat = ctx.soilMat;

    const x = 184, y = 44;
    const gFace = dialGaugeMat(T, 'ANEL 50kN', '0,01 mm');
    const eFace = dialGaugeMat(T, 'PENETR.', 'mm');

    // pés niveladores + corpo principal azul-petróleo + placa frontal
    [[-18, -16], [18, -16], [-18, 16], [18, 16]].forEach(function (fp) {
      cyl(g, x + fp[0], y + fp[1], z, 1.8, 1.2, '#1e252a', 12);
    });
    box(g, x - 20, y - 18, z + 1.2, 40, 36, 22.8, BLUEG);
    box(g, x - 20.6, y - 18.6, z + 1.2, 41.2, 37.2, 1.6, '#435a68');
    // painel frontal com textura canvas + 3 botões coloridos
    const pm = new T.Mesh(new T.PlaneGeometry(24, 10), pressPanelMat(T, 'PRENSA CBR 50 kN', '1,27 mm/min · NBR 9895'));
    pm.position.set(x, z + 13.5, y + 18.18);
    g.add(pm);
    [[-6.5, '#16a34a'], [0, '#dc2626'], [6.5, '#2563eb']].forEach(function (bt) {
      cyl(g, x + bt[0], y + 18.4, z + 11.0, 1.0, 0.8, bt[1], 14).rotation.x = Math.PI / 2;
    });

    // volante manual lateral raiado com manopla giratória
    const hw = pivot(g, x + 20, y + 4, z + 13);
    cylX(hw, 0, 0, 0, 2.6, 1.5, STEEL2, 18);
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      rod(hw, [1.4, 0, 0], [1.4, 7.0 * Math.cos(a), 7.0 * Math.sin(a)], 0.55, STEEL2, 8);
    }
    const rim = new T.Mesh(new T.TorusGeometry(7.2, 0.95, 10, 32), mat('#d2d9dd'));
    rim.position.set(1.4, 0, 0); rim.rotation.y = Math.PI / 2; hw.add(rim);
    cylX(hw, 2.2, 7.0, 0, 0.72, 4.2, '#1b2024', 12);

    // prato elevatório + 2 colunas cromadas com porcas sextavadas + travessa superior
    cyl(g, x, y, z + 24, 11.4, 2.2, STEEL, 32);
    [-15, 15].forEach(function (dx) {
      cyl(g, x + dx, y - 6, z + 24, 1.75, 70, STEEL2, 16);
      cyl(g, x + dx, y - 6, z + 98, 2.6, 2.2, '#8b959d', 6);
    });
    box(g, x - 19.5, y - 10.5, z + 90, 39, 9, 8, BLUEG);
    // molde CBR + solo compactado + sobrecarga anelar metálica (2 discos perfurados)
    cyl(g, x, y, z + 26.2, 8.3, 17.8, STEEL, 32, null, true);
    cyl(g, x, y, z + 26.2, 7.72, 15.6, soilMat, 28);
    cyl(g, x, y, z + 41.8, 7.6, 1.4, '#8d969c', 28);

    // conjunto pistão + anel dinamométrico + relógio comparador graduado
    const pr = pivot(g, x, y, 0);
    cyl(pr, 0, 0, z + 43.0, 2.5, 16.0, STEEL2, 18);
    cyl(pr, 0, 0, z + 59.0, 3.7, 3.0, STEEL, 22);
    ring(pr, 0, -0.5, z + 72.0, 8.1, 1.15, '#c4cdd2');
    const pd = makeDial(ctx, pr, 0, 1.2, z + 72.0, 4.5, gFace);
    cyl(pr, 0, 0, z + 62.0, 1.45, 2.0, STEEL2, 12);
    cyl(pr, 0, 0, z + 80.6, 1.45, 9.4, STEEL2, 12);

    // relógio comparador lateral de penetração com suporte articulado
    rod(g, [x - 15, y - 6, z + 50], [x - 12, y + 6, z + 50], 0.45, '#2b3136', 8);
    rod(g, [x - 8.4, y + 3, z + 50], [x - 8.4, y + 3, z + 44], 0.4, STEEL2, 8);
    const ed = makeDial(ctx, g, x - 12, y + 6, z + 50, 3.1, eFace);

    return function (t, a) {
      const k = ((1 - Math.cos(t * 1.2)) / 2) * a;
      pr.position.y = -k * 1.2;
      hw.rotation.x = -t * 2;
      pd.rotation.z = -k * 3;
      ed.rotation.z = -k * 2;
    };
  };

  // =========================================================================
  // 10. PERMEÂMETRO (per) — Bureta com régua + célula acrílica + proveta
  // =========================================================================
  ES.per = function (ctx, g, z) {
    const T = ctx.T, box = ctx.box, cyl = ctx.cyl, cylX = ctx.cylX, rod = ctx.rod, hose = ctx.hose;
    const sphere = ctx.sphere, proveta = ctx.proveta, cronometro = ctx.cronometro, loop = ctx.loop;
    const STEEL = ctx.STEEL, STEEL2 = ctx.STEEL2, BRASS = ctx.BRASS, WATER = ctx.WATER;
    const glassMat = ctx.glassMat, waterSolid = ctx.waterSolid, soilMat = ctx.soilMat;

    const x = 56, y = 52;
    const bx = x - 8, by = y - 30;
    // base pesada + régua vertical graduada em cm + garra dupla
    box(g, bx - 5.5, by - 3.5, z, 11, 7, 2.2, '#9fa8ae');
    box(g, bx - 4.2, by, z + 2.2, 8.4, 1.6, 87, '#d6dbde');
    const rPlane = new T.Mesh(new T.PlaneGeometry(7.2, 82), rulerMat(T));
    rPlane.position.set(bx, z + 46, by + 1.68);
    g.add(rPlane);
    // garras metálicas da bureta
    [z + 36, z + 72].forEach(function (gz) {
      box(g, bx - 1.6, by + 1.6, gz, 3.2, 1.4, 1.4, '#3a454c');
    });
    // bureta de vidro + coluna d'água animada + torneira de teflon azul
    cyl(g, bx, by + 2.6, z + 26, 0.95, 60, glassMat, 16);
    const wl = cyl(g, bx, by + 2.6, z + 26, 0.76, 40, waterSolid, 12);
    cyl(g, bx, by + 2.6, z + 24.4, 1.05, 1.6, '#2563eb', 12);
    cylX(g, bx + 0.6, by + 2.6, z + 25.2, 0.35, 2.6, '#1d4ed8', 8);

    // célula acrílica do permeâmetro com flanges, 4 tirantes com porcas e O-rings
    const cx = x, cy = y + 4;
    cyl(g, cx, cy, z, 8.2, 2.5, STEEL, 32);
    cyl(g, cx, cy, z + 2.5, 5.25, 0.35, '#1d2226', 26); // O-ring inferior
    cyl(g, cx, cy, z + 2.6, 5.0, 2.0, '#96a1a8', 26); // pedra porosa inferior
    cyl(g, cx, cy, z + 4.6, 5.0, 12.0, soilMat, 26);
    cyl(g, cx, cy, z + 16.6, 5.0, 2.0, '#96a1a8', 26); // pedra porosa superior
    cyl(g, cx, cy, z + 18.6, 5.0, 3.0, waterSolid, 26);
    cyl(g, cx, cy, z + 21.3, 5.25, 0.35, '#1d2226', 26); // O-ring superior
    cyl(g, cx, cy, z + 2.5, 5.45, 19.2, glassMat, 26);
    cyl(g, cx, cy, z + 21.7, 8.2, 2.5, STEEL, 32);
    // válvulas de entrada/saída de latão
    cyl(g, cx, cy, z + 24.2, 0.9, 1.5, BRASS, 12);
    cylX(g, cx + 8.0, cy, z + 1.3, 0.75, 2.0, BRASS, 12);
    // 4 tirantes roscados com porcas sextavadas no topo
    [[-6, -6], [6, -6], [-6, 6], [6, 6]].forEach(function (d) {
      const tx = cx + d[0] * 0.95, ty = cy + d[1] * 0.95;
      cyl(g, tx, ty, z + 2.5, 0.45, 22.8, STEEL2, 8);
      cyl(g, tx, ty, z + 24.2, 0.95, 0.9, '#7d8790', 6);
    });

    hose(g, [[bx, by + 2.6, z + 24.4], [bx, by + 6, z + 18], [cx - 2, cy - 4, z + 30], [cx, cy, z + 25.4]], 0.48, '#5fa9d4');
    hose(g, [[cx + 9.8, cy, z + 1.3], [cx + 15.5, cy + 2, z + 4], [cx + 21, cy + 5, z + 26], [cx + 22, cy + 6, z + 22]], 0.48, '#5fa9d4');
    const pl = proveta(g, cx + 22, cy + 6, z, 20, 2.6, 0.35);
    cronometro(g, cx - 20, cy + 16, z, '01:45');
    const drop = sphere(g, cx + 22, cy + 6, z + 20, 0.5, WATER, 1.4);
    drop.visible = false;

    const baseWlY = wl.position.y, basePlY = pl.position.y, baseDropY = drop.position.y;
    const wlH0 = 40, plH0 = 20 * 0.35;
    return function (t, a) {
      const k = loop(t * 0.15) * a, on = a > 0.6;
      const syW = 1 - k * 0.6;
      wl.scale.y = syW;
      wl.position.y = baseWlY + (wlH0 * (syW - 1)) / 2;
      const syP = 1 + k * 0.8;
      pl.scale.y = syP;
      pl.position.y = basePlY + (plH0 * (syP - 1)) / 2;
      drop.visible = on;
      if (on) drop.position.y = baseDropY + 1 - ((t * 1.6) % 1) * 12;
    };
  };

  // =========================================================================
  // 11 e 12. ADENSAMENTO (ade) & EXPANSÃO LIVRE (exp) — Prensas edométricas
  // =========================================================================
  function buildOedometro(ctx, g, ox, flood) {
    const T = ctx.T, box = ctx.box, cyl = ctx.cyl, cylX = ctx.cylX, disc = ctx.disc;
    const rod = ctx.rod, sphere = ctx.sphere, pivot = ctx.pivot, mesa = ctx.mesa;
    const STEEL = ctx.STEEL, STEEL2 = ctx.STEEL2, BRASS = ctx.BRASS;
    const glassMat = ctx.glassMat, waterMat = ctx.waterMat, soilMat = ctx.soilMat;

    const x = ox, y = 28, z = 0;
    const W = 40, D = 46, H = 78, x0 = x - W / 2, y0 = y - D / 2;
    const mesaG = new T.Group(); mesaG.name = 'base_mesa'; g.add(mesaG);
    const eqG = new T.Group(); eqG.name = 'equipamento'; g.add(eqG);
    mesa(mesaG, x0, y0, W, D, H);
    const zt = z + H, arm = y0 + D + 22;
    const dFace = dialGaugeMat(T, flood ? 'EXPANSÃO' : 'RECALQUE', '0,01 mm');

    // pendural traseiro + pesos fatiados metálicos com anel de apoio
    const wt = pivot(eqG, x, arm, 0);
    rod(wt, [0, 0, zt + 26], [0, 0, zt - 42], 0.45, '#5d6b74', 10);
    for (let k = 0; k < 5; k++) {
      cyl(wt, 0, 0, zt - 42 + k * 2.6, 8.6 - k * 0.35, 2.35, k % 2 ? '#8a959c' : '#69767e', 28);
    }
    cyl(wt, 0, 0, zt - 44.2, 8.8, 2.1, '#3b474e', 28);

    // pórtico cromado com porcas + célula edométrica (seca ou inundada)
    [-10, 10].forEach(function (dx) {
      cyl(eqG, x + dx, y - 6, zt, 1.3, 45, STEEL2, 14);
      cyl(eqG, x + dx, y - 6, zt + 48.2, 2.1, 1.6, '#7d8790', 6);
    });
    box(eqG, x - 12.5, y - 9, zt + 44, 25, 6.2, 4.2, STEEL);
    cyl(eqG, x, y, zt, 9.2, 3.0, STEEL, 32);
    // dreno lateral com válvula de latão
    cylX(eqG, x + 8.6, y, zt + 1.5, 0.7, 2.2, BRASS, 10);
    if (flood) {
      cyl(eqG, x, y, zt + 3, 8.0, 7.2, waterMat, 28);
      cyl(eqG, x, y, zt + 3, 8.25, 7.2, glassMat, 28);
      cyl(eqG, x, y, zt + 4, 4.4, 3.2, soilMat, 22);
    } else {
      cyl(eqG, x, y, zt + 3, 8.1, 7.2, BRASS, 32);
      disc(eqG, x, y, zt + 10.2, 6.5, '#94692a');
      disc(eqG, x, y, zt + 10.3, 4.7, soilMat);
    }

    // cabeçote de carga com esfera centralizadora + haste
    const cap = pivot(eqG, x, y, 0);
    cyl(cap, 0, 0, zt + 10.2, 4.7, 2.4, STEEL2, 24);
    sphere(cap, 0, 0, zt + 13.0, 0.9, '#c8d0d6', 1);
    cyl(cap, 0, 0, zt + 13.2, 1.05, 11.8, STEEL2, 12);

    // braço de alavanca com contrapeso traseiro
    const beam = pivot(eqG, x, y - 14, zt + 25.5);
    box(beam, -1.6, -12, -1.6, 3.2, arm - y + 28, 3.2, '#8b98a0');
    cyl(beam, 0, -10.5, -3.5, 3.8, 7.0, '#46525a', 20);

    // extensômetro graduado em canvas
    const dl = makeDial(ctx, eqG, x, y - 4 + 1.2, zt + 36, 4.4, dFace);
    rod(eqG, [x, y - 4, zt + 31.2], [x, y - 4, zt + 26], 0.35, STEEL2, 8);

    return function (t, a) {
      const k = ((1 - Math.cos(t * 1.1)) / 2) * a;
      const d = flood ? 1 : -1;
      cap.position.y = d * k * 1;
      beam.rotation.x = -d * k * 0.012;
      wt.position.y = -d * k * 0.9;
      dl.rotation.z = -d * k * 2.6;
    };
  }
  ES.ade = function (ctx, g) { return buildOedometro(ctx, g, 178, false); };
  ES.exp = function (ctx, g) { return buildOedometro(ctx, g, 236, true); };

  // =========================================================================
  // 13. CISALHAMENTO DIRETO (cis) — Máquina motorizada + caixa bipartida
  // =========================================================================
  ES.cis = function (ctx, g) {
    const T = ctx.T, box = ctx.box, cyl = ctx.cyl, cylX = ctx.cylX, rod = ctx.rod, ring = ctx.ring;
    const pivot = ctx.pivot, display = ctx.display, mesa = ctx.mesa, loop = ctx.loop, mat = ctx.mat;
    const STEEL = ctx.STEEL, STEEL2 = ctx.STEEL2, BRASS = ctx.BRASS, BLUEG = ctx.BLUEG, soilMat = ctx.soilMat;

    const x = 350, y = 28, z = 0;
    const W = 110, D = 46, H = 78, x0 = x - W / 2, y0 = y - D / 2;
    const mesaG = new T.Group(); mesaG.name = 'base_mesa'; g.add(mesaG);
    const eqG = new T.Group(); eqG.name = 'equipamento'; g.add(eqG);
    mesa(mesaG, x0, y0, W, D, H);
    const zt = z + H;
    const dVert = dialGaugeMat(T, 'RECALQUE', '0,01 mm');
    const dHorz = dialGaugeMat(T, 'FORÇA H', 'kN');

    // pendural de carga normal com pesos fatiados embaixo da mesa
    const wt = pivot(eqG, x, y, 0);
    rod(wt, [0, 0, zt - 4], [0, 0, zt - 38], 0.45, '#5d6b74', 10);
    for (let k = 0; k < 4; k++) {
      cyl(wt, 0, 0, zt - 48 + k * 2.6, 8.2 - k * 0.35, 2.35, k % 2 ? '#8a959c' : '#69767e', 28);
    }

    // base usinada + unidade motora com painel e display 0,5 mm/min
    box(eqG, x0 + 6, y - 10, zt, W - 12, 20, 8, '#e4e8ea');
    box(eqG, x0 + 6, y - 10, zt + 8, 22, 20, 16.5, BLUEG);
    display(eqG, x0 + 9.5, x0 + 24.5, y + 10.1, zt + 13.0, zt + 19.0, '0,5', '#4ade80');
    [x0 + 11, x0 + 17, x0 + 23].forEach(function (bx2, bi) {
      box(eqG, bx2 - 1.2, y + 10.1, zt + 9.6, 2.4, 0.5, 2.0, bi === 0 ? '#16a34a' : bi === 1 ? '#dc2626' : '#eab308');
    });

    // coluna direita + volante manual com manopla
    box(eqG, x0 + W - 16, y - 8, zt + 8, 8, 16, 26, STEEL);
    const hw = pivot(eqG, x0 + W - 8, y, zt + 26);
    cylX(hw, 0, 0, 0, 2.2, 1.5, STEEL2, 18);
    for (let k = 0; k < 3; k++) {
      const a = (k * 2 * Math.PI) / 3;
      rod(hw, [1.4, 0, 0], [1.4, 6.0 * Math.cos(a), 6.0 * Math.sin(a)], 0.5, STEEL2, 8);
    }
    const rim = new T.Mesh(new T.TorusGeometry(6.2, 0.8, 8, 28), mat('#d2d9dd'));
    rim.position.set(1.4, 0, 0); rim.rotation.y = Math.PI / 2; hw.add(rim);
    cylX(hw, 2.0, 6.0, 0, 0.6, 3.6, '#1b2024', 10);

    // anel dinamométrico horizontal + hastes de transmissão
    ring(eqG, x + 30, y, zt + 20, 6.3, 0.85, '#c4cdd2');
    cylX(eqG, x + 10, y, zt + 20, 0.9, 13.8, STEEL2, 12);
    cylX(eqG, x + 36.2, y, zt + 20, 0.9, 16.8, STEEL2, 12);

    // caixa bipartida de latão (inferior móvel + superior fixa com parafusos)
    const low = pivot(eqG, 0, 0, 0);
    box(low, x - 10, y - 10, zt + 8, 20, 20, 7, BRASS);
    box(eqG, x - 8.2, y - 8.2, zt + 15, 16.4, 16.4, 6, '#e5c16d');
    [[-6.5, -6.5], [6.5, -6.5], [-6.5, 6.5], [6.5, 6.5]].forEach(function (sc) {
      cyl(eqG, x + sc[0], y + sc[1], zt + 21, 0.55, 0.8, STEEL2, 8);
    });
    box(eqG, x - 6.5, y - 6.5, zt + 21, 13, 13, 0.14, soilMat, false);
    cyl(eqG, x, y, zt + 21.1, 5.1, 2.0, STEEL, 24);
    cyl(eqG, x, y, zt + 23.1, 1.05, 14, STEEL2, 12);
    box(eqG, x - 14.5, y - 2.2, zt + 37, 29, 4.4, 3.2, STEEL);
    [-13, 12].forEach(function (dx) { cyl(eqG, x + dx, y, zt + 8, 0.85, 29.5, STEEL2, 10); });

    // 2 extensômetros graduados (recalque vertical + força horizontal)
    const d1 = makeDial(ctx, eqG, x - 6, y + 4, zt + 44, 3.6, dVert);
    rod(eqG, [x - 6, y + 2, zt + 40.4], [x - 6, y + 2, zt + 40], 0.3, STEEL2, 8);
    const d2 = makeDial(ctx, eqG, x + 30, y + 1.6, zt + 34, 3.6, dHorz);

    return function (t, a) {
      const k = loop(t * 0.25) * a;
      low.position.x = -k * 2.4;
      hw.rotation.x = -t * 2.4;
      d1.rotation.z = -k * 2;
      d2.rotation.z = -k * 4;
      wt.position.y = Math.sin(t * 2) * 0.3 * a;
    };
  };

  // =========================================================================
  // 14. SONDAGEM SPT (spt) — Tripé metálico, martelo 65 kg, guincho e tambor
  // =========================================================================
  ES.spt = function (ctx, g, FY) {
    const box = ctx.box, cyl = ctx.cyl, cylX = ctx.cylX, cylY = ctx.cylY, disc = ctx.disc;
    const rod = ctx.rod, pivot = ctx.pivot, STEEL = ctx.STEEL, STEEL2 = ctx.STEEL2, soilMat = ctx.soilMat;

    const x = 230, y = FY, z = 0;
    // furo, revestimento e amostrador Raymond no corte do terreno
    box(g, x - 6, y, -104, 12, 0.3, 104, '#2a2018', false);
    box(g, x - 2.6, y + 0.12, -62, 5.2, 0.4, 62, '#c4cdd2', false);
    box(g, x - 4.1, y + 0.22, -102, 8.2, 0.4, 45, '#e4e9ec', false);
    box(g, x - 1.8, y + 0.42, -98, 3.6, 0.3, 37, soilMat, false);

    // tripé de sondagem com sapatas no chão e braçadeira/roldana no topo
    const top = [x, y, z + 480];
    const feet = [[x - 150, y - 60, z], [x + 40, y - 170, z], [x + 90, y - 6, z]];
    feet.forEach(function (f) {
      rod(g, f, top, 4.6, '#b48b4c', 10);
      cyl(g, f[0], f[1], z, 9.5, 2.4, '#475569', 12);
    });
    // tambor azul de circulação de água com 3 aros de reforço
    cyl(g, x - 150, y - 150, z, 26, 80, '#40628c', 32, null, true);
    [16, 42, 68].forEach(function (rz) { cyl(g, x - 150, y - 150, z + rz, 26.8, 2.2, '#335073', 32, null, true); });
    disc(g, x - 150, y - 150, z + 60, 25, '#50739c');
    // tubos de revestimento empilhados
    for (let k = 0; k < 4; k++) box(g, x - 120 + k * 7.2, y - 150, z, 6, 112, 6, STEEL);

    // guincho motorizado amarelo com tambor de corda e alavanca
    const w = [x + 90, y - 90];
    box(g, w[0] - 20, w[1] - 16, z, 40, 32, 3, '#3a454c');
    box(g, w[0] - 18, w[1] - 14, z + 3, 36, 28, 24, '#b58c44');
    cylX(g, w[0] - 18, w[1], z + 35, 8.2, 36, '#cfc7a6', 24);
    box(g, w[0] - 15, w[1] - 4, z + 27, 4, 8, 9, '#8f6a2e');
    box(g, w[0] + 11, w[1] - 4, z + 27, 4, 8, 9, '#8f6a2e');
    rod(g, [w[0] + 18, w[1] + 8, z + 20], [w[0] + 24, w[1] + 12, z + 46], 1.1, '#1e293b', 8);
    rod(g, [x + 2, y, z + 476], [w[0], w[1], z + 41], 0.7, '#d9cfa8', 8);

    // haste de cravação com marcas de 15/30/45 cm + cabeça de bater + haste-guia
    box(g, x - 2.1, y - 2.1, z, 4.2, 4.2, 70, STEEL);
    for (let k = 0; k < 3; k++) box(g, x - 2.35, y - 2.35, z + 20 + k * 15, 4.7, 4.7, 1.2, '#ffffff', false);
    box(g, x - 6.5, y - 6.5, z + 70, 13, 13, 8, STEEL);
    cyl(g, x, y, z + 78, 1.5, 70, STEEL2, 12);

    // martelo padrão 65 kg com coxim de madeira dura na base
    const hm = pivot(g, x, y, 0);
    cyl(hm, 0, 0, z + 92, 9.6, 4.5, '#7c5230', 24); // coxim de madeira
    cyl(hm, 0, 0, z + 96.5, 10.2, 51.5, '#3b464d', 24);
    cyl(hm, 0, 0, z + 148, 10.6, 2.0, '#262f35', 24);
    const rope = rod(hm, [0, 0, z + 150], [0, 0, z + 470], 0.7, '#d9cfa8', 8);
    cylY(g, x, y - 3.5, z + 474, 9.5, 7, '#5d6b74', 22);

    const baseHmY = hm.position.y, baseRopeY = rope.position.y;
    return function (t, a) {
      const ph = (t * 0.5) % 1;
      const h = (ph < 0.7 ? Math.sin((ph / 0.7) * Math.PI / 2) * 75 : 75 * (1 - Math.pow((ph - 0.7) / 0.3, 2))) * a;
      hm.position.y = baseHmY + h;
      const sc = (320 - h) / 320;
      rope.scale.y = sc;
      rope.position.y = baseRopeY - h / 2;
    };
  };

  // =========================================================================
  // 15. FRASCO DE AREIA (fra) — Placa-base, cone duplo, válvula e frasco
  // =========================================================================
  ES.fra = function (ctx, g, AH) {
    const box = ctx.box, cyl = ctx.cyl, cylX = ctx.cylX, disc = ctx.disc, loop = ctx.loop;
    const STEEL = ctx.STEEL, BRASS = ctx.BRASS, glassMat = ctx.glassMat;

    const x = 528, y = 280, z = AH;
    // placa-base quadrada de aço com furos nos 4 cantos + furo no aterro
    box(g, x - 16.5, y - 16.5, z, 33, 33, 1.1, STEEL);
    [[-13.5, -13.5], [13.5, -13.5], [-13.5, 13.5], [13.5, 13.5]].forEach(function (c) {
      cyl(g, x + c[0], y + c[1], z + 1.05, 0.85, 0.25, '#3b2a1c', 10);
    });
    disc(g, x, y, z + 1.12, 8.6, '#3b2a1c');
    // cone inferior + válvula borboleta de latão + gargalo + frasco com areia normalizada
    cyl(g, x, y, z + 1.1, 8.6, 12.2, STEEL, 30, 1.9, true);
    cyl(g, x, y, z + 13.3, 2.35, 3.2, BRASS, 18);
    cylX(g, x + 2.0, y, z + 14.9, 0.72, 5.4, BRASS, 10);
    box(g, x + 6.4, y - 0.5, z + 13.6, 1.2, 1.0, 2.6, '#b88924');
    cyl(g, x, y, z + 16.5, 2.3, 3.0, glassMat, 16);
    cyl(g, x, y, z + 19.5, 2.7, 5.0, glassMat, 22, 9.1);
    const sand = cyl(g, x, y, z + 24.5, 8.6, 12.0, '#e3cf8e', 28);
    cyl(g, x, y, z + 24.5, 9.1, 20.0, glassMat, 28);
    cyl(g, x, y, z + 44.5, 2.6, 2.2, '#dc5a42', 16);
    // furo cavado ao lado + saco de amostra amarrado
    disc(g, x - 30, y + 14, z + 0.06, 6.2, '#5a3c26');
    cyl(g, x - 36, y - 18, z, 7.2, 10.5, '#d8d0b8', 16, 5.5);
    cyl(g, x - 36, y - 18, z + 10.5, 3.0, 1.6, '#8b6844', 12);

    const baseSandY = sand.position.y, sandH0 = 12.0;
    return function (t, a) {
      const k = loop(t * 0.2) * a;
      const sc = 1 - k * 0.7;
      sand.scale.y = sc;
      sand.position.y = baseSandY + (sandH0 * (sc - 1)) / 2;
    };
  };

  // =========================================================================
  // 16. INSTRUMENTAÇÃO DE ATERRO (ins) — Nível ótico, piezômetro e placa
  // =========================================================================
  ES.ins = function (ctx, g, FY) {
    const box = ctx.box, cbox = ctx.cbox, cyl = ctx.cyl, cylX = ctx.cylX, rod = ctx.rod, pivot = ctx.pivot;
    const STEEL = ctx.STEEL, BRASS = ctx.BRASS, waterSolid = ctx.waterSolid;

    // marco topográfico de concreto com pino de latão no topo
    cbox(g, 660, 90, 0, 16, 16, 18, '#d9d4c7');
    cyl(g, 660, 90, 18, 1.8, 0.8, BRASS, 14);

    // tripé topográfico amarelo + cabeça triangular + nível ótico com objetiva e calantes
    const nx = 610, ny = 60;
    [[-35, -10], [25, -28], [14, 32]].forEach(function (d) {
      rod(g, [nx + d[0], ny + d[1], 0], [nx, ny, 150], 1.5, '#d99a1e', 8);
      cyl(g, nx + d[0], ny + d[1], 0, 2.2, 4.0, '#334155', 8);
    });
    cyl(g, nx, ny, 149, 8.5, 3.0, '#e0a63a', 3);
    // 3 parafusos calantes + corpo do nível + luneta com objetiva azulada e ocular preta
    for (let k = 0; k < 3; k++) {
      const a = (k * 2 * Math.PI) / 3;
      cyl(g, nx + Math.cos(a) * 4.5, ny + Math.sin(a) * 4.5, 152, 1.1, 2.2, '#1e293b', 10);
    }
    cbox(g, nx, ny, 154, 11, 10, 5.5, '#f1f5f9');
    cylX(g, nx - 13, ny, 159.5, 4.1, 25, STEEL, 22);
    cylX(g, nx + 12, ny, 159.5, 4.3, 1.2, '#1e293b', 22);
    cylX(g, nx + 13.0, ny, 159.5, 3.6, 0.4, '#38bdf8', 20); // lente objetiva
    cylX(g, nx - 16.5, ny, 159.5, 2.3, 3.5, '#1e293b', 16); // ocular

    // piezômetro Casagrande no corte com tubo branco, bulbo poroso e coluna d'água
    const px = 590;
    box(g, px - 2.4, FY, -92, 4.8, 0.3, 196, '#eef2f4', false);
    box(g, px - 4.2, FY + 0.1, -98, 8.4, 0.35, 20, '#94a3b8', false);
    const wat = box(g, px - 1.5, FY + 0.36, -92, 3, 0.3, 102, waterSolid, false);

    // placa de recalque metálica na base do aterro + haste graduada (faixas vermelho/branco)
    const pl = pivot(g, 0, 0, 0);
    box(pl, 454, FY, 0, 32, 0.7, 3, '#475569', false);
    box(pl, 468.2, FY + 0.12, 3, 3.6, 0.6, 115, '#eef2f4', false);
    for (let k = 0; k < 6; k++) {
      box(pl, 468.1, FY + 0.48, 12 + k * 18, 3.8, 0.35, 8, '#dc2626', false);
    }

    const baseWatY = wat.position.y, basePlY = pl.position.y, watH0 = 102;
    return function (t, a) {
      const k = ((1 - Math.cos(t * 0.9)) / 2) * a;
      const sc = 1 - 0.25 * k;
      wat.scale.y = sc;
      wat.position.y = baseWatY + (watH0 * (sc - 1)) / 2;
      pl.position.y = basePlY - k * 2;
    };
  };
})(this);
