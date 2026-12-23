// Equipamentos de preparo e bancada dos ensaios jogáveis (geometria 3D + registro no catálogo).
(function (root) {
  'use strict';

  root.EduSolosModels = root.EduSolosModels || {};

  function roundRect(T, w, h, r) {
    const s = new T.Shape(), hw = w / 2, hh = h / 2;
    s.moveTo(-hw + r, -hh); s.lineTo(hw - r, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + r);
    s.lineTo(hw, hh - r); s.quadraticCurveTo(hw, hh, hw - r, hh);
    s.lineTo(-hw + r, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - r);
    s.lineTo(-hw, -hh + r); s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    return s;
  }

  const _prepTexCache = {};

  function makeWoodTex(T, baseHex, darkHex) {
    const k = 'wood|' + (baseHex || '') + '|' + (darkHex || '');
    if (_prepTexCache[k]) return _prepTexCache[k];
    if (typeof document === 'undefined' || !document.createElement) return null;
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
    const c = cv.getContext('2d');
    if (!c) return null;
    c.fillStyle = baseHex || '#7d5634'; c.fillRect(0, 0, 256, 128);
    for (let y = 0; y < 128; y += 2) {
      c.fillStyle = (y % 6 === 0) ? (darkHex || 'rgba(42,24,10,0.22)') : 'rgba(255,220,175,0.08)';
      c.fillRect(0, y, 256, 1.5);
    }
    const tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding;
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.userData = { shared: true };
    _prepTexCache[k] = tex;
    return tex;
  }

  // ---- 1. Estojo de ampolas CaC2 e esferas de aço (Speedy) — refinado sem sobreposição fecho/rótulo
  function buildEstojoCaC2(d, ampG) {
    const T = d.T, M = d.M, MT = d.MT, K = d.K;
    const P = d.P || {};
    const bx = d.bx || P.bx, cyl = d.cyl || P.cyl, put = d.put || P.put, label = d.label || P.label;

    const caseM = MT.phoShared ? MT.phoShared('#ece8de', 40, '#ffffff') : new T.MeshPhongMaterial({ color: MT.col('#ece8de'), shininess: 40, specular: MT.col('#ffffff') });
    const seamM = MT.lamShared ? MT.lamShared('#c6bfb0') : MT.lam('#c6bfb0');
    const foamM = MT.lamShared ? MT.lamShared('#242a31') : MT.lam('#242a31');
    const wellM = MT.lamShared ? MT.lamShared('#13171c') : MT.lam('#13171c');
    const latchM = MT.phoShared ? MT.phoShared('#5c6670', 75, '#dce4ec') : (M.steelDark || M.steel);
    const steelBallM = MT.stdShared
      ? MT.stdShared({ color: '#b8c0c8', roughness: 0.16, metalness: 0.92 })
      : (M.chrome || new T.MeshPhongMaterial({ color: MT.col('#b8c0c8'), shininess: 180, specular: MT.col('#ffffff') }));
    const glassM = MT.phoShared
      ? MT.phoShared('#dff3f8', 165, '#ffffff', { transparent: true, opacity: 0.42, depthWrite: false })
      : new T.MeshPhongMaterial({ color: MT.col('#dff3f8'), transparent: true, opacity: 0.42, shininess: 165, specular: MT.col('#ffffff'), depthWrite: false });
    const bandM = MT.lamShared ? MT.lamShared('#e8edf2') : MT.lam('#e8edf2');
    const powderM = MT.lamShared ? MT.lamShared('#8b8072') : MT.lam('#8b8072');

    // base chanfrada + friso da junção + parede vazada superior
    const baseGeo = new T.ExtrudeGeometry(roundRect(T, 13.8, 9.8, 0.75), { depth: 1.08, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 2 });
    baseGeo.rotateX(-Math.PI / 2);
    const baseMesh = new T.Mesh(baseGeo, caseM); baseMesh.position.y = 0.12; put(ampG, baseMesh);

    const seamGeo = new T.ExtrudeGeometry(roundRect(T, 13.92, 9.92, 0.76), { depth: 0.10, bevelEnabled: false });
    seamGeo.rotateX(-Math.PI / 2);
    const seamMesh = new T.Mesh(seamGeo, seamM); seamMesh.position.y = 1.24; ampG.add(seamMesh);

    const rimSh = roundRect(T, 13.8, 9.8, 0.75);
    const rimHole = new T.Path();
    rimHole.moveTo(-6.05, -4.05); rimHole.lineTo(6.05, -4.05); rimHole.lineTo(6.05, 4.05); rimHole.lineTo(-6.05, 4.05); rimHole.closePath();
    rimSh.holes.push(rimHole);
    const rimGeo = new T.ExtrudeGeometry(rimSh, { depth: 1.72, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 });
    rimGeo.rotateX(-Math.PI / 2);
    const rimMesh = new T.Mesh(rimGeo, caseM); rimMesh.position.y = 1.34; put(ampG, rimMesh);

    // berço interno de espuma EVA escura com leve ressalto de moldura
    bx(ampG, -6.0, -4.0, 1.30, 12.0, 8.0, 0.88, foamM, false);

    // 2 dobradiças traseiras metálicas
    [-4.2, 4.2].forEach(function (hx) {
      bx(ampG, hx - 0.85, -5.06, 1.05, 1.7, 0.34, 0.70, latchM, false);
      cyl(ampG, hx - 0.85, -5.05, 1.38, 0.14, 1.7, latchM, 8);
    });

    // 2 fechos frontais de engate nos cantos superiores (±5.05, acima da altura do rótulo!)
    [-5.05, 5.05].forEach(function (lx) {
      bx(ampG, lx - 0.72, 4.86, 1.88, 1.44, 0.36, 1.18, latchM, false);
      bx(ampG, lx - 0.56, 5.14, 2.02, 1.12, 0.16, 0.62, M.steelDark || latchM, false);
      bx(ampG, lx - 0.50, 4.90, 2.86, 1.00, 0.24, 0.26, M.chrome || latchM, false);
    });

    // 5 ampolas de vidro borossilicato com pó de carbureto de cálcio, faixa branca e ponta selada afilada
    for (let i = 0; i < 5; i++) {
      const ax = -4.2 + i * 2.1;
      bx(ampG, ax - 0.66, -3.45, 2.18, 1.32, 4.15, 0.06, wellM, false);
      // pó granular interno
      const pw = K.cylY(ampG, ax, -2.95, 2.58, 0.37, 2.25, powderM, 12); pw.castShadow = false;
      // fundo plano selado + corpo de vidro + faixa de identificação
      const capE = new T.Mesh(new T.SphereGeometry(0.47, 12, 8), glassM);
      capE.scale.set(1, 1, 0.45); capE.position.set(ax, 2.58, -3.02); capE.renderOrder = 2; ampG.add(capE);
      const tb = K.cylY(ampG, ax, -3.02, 2.58, 0.48, 2.85, glassM, 16); tb.castShadow = false; tb.renderOrder = 2;
      const bd = K.cylY(ampG, ax, -2.25, 2.58, 0.495, 0.42, bandM, 16); bd.castShadow = false; bd.renderOrder = 3;
      // ponta afilada selada à chama + gota arredondada
      const tip = new T.Mesh(new T.ConeGeometry(0.47, 1.02, 14), glassM);
      tip.rotation.x = Math.PI / 2; tip.position.set(ax, 2.58, 0.34); tip.renderOrder = 2; ampG.add(tip);
      const bead = new T.Mesh(new T.SphereGeometry(0.11, 8, 6), glassM);
      bead.position.set(ax, 2.58, 0.86); bead.renderOrder = 2; ampG.add(bead);
    }

    // 3 esferas de aço cromado (brilho metálico real) em cavidades circulares da espuma
    for (let i = 0; i < 3; i++) {
      const sx = -3.3 + i * 3.3;
      cyl(ampG, sx, 2.15, 2.18, 0.94, 0.06, wellM, 18);
      const ball = new T.Mesh(new T.SphereGeometry(0.80, 20, 16), steelBallM);
      ball.position.set(sx, 2.74, 2.15);
      ball.castShadow = true;
      ampG.add(ball);
    }

    // etiqueta frontal técnica posicionada LIMPA entre/abaixo dos fechos (sem nenhum corte/sobreposição!)
    let lblTex = _prepTexCache.estojoLblV2 || null;
    if (!lblTex && typeof document !== 'undefined' && document.createElement) {
      const cv = document.createElement('canvas'); cv.width = 384; cv.height = 72;
      const c = cv.getContext('2d');
      if (c) {
        c.fillStyle = '#f5f0e4'; c.fillRect(0, 0, 384, 72);
        c.strokeStyle = '#3b434c'; c.lineWidth = 4; c.strokeRect(4, 4, 376, 64);
        c.fillStyle = '#1f2937'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.font = 'bold 24px sans-serif';
        c.fillText('AMPOLAS CaC₂ · ESFERAS', 192, 28, 352);
        c.fillStyle = '#52606d'; c.font = 'bold 14px sans-serif';
        c.fillText('UMIDADE SPEEDY · DNER-ME 052', 192, 52, 344);
        lblTex = new T.CanvasTexture(cv);
        if (T.sRGBEncoding) lblTex.encoding = T.sRGBEncoding;
        lblTex.userData = { shared: true };
        _prepTexCache.estojoLblV2 = lblTex;
      }
    }
    if (lblTex) {
      label(ampG, -4.15, 5.04, 0.34, 8.3, 1.56, lblTex);
    }
  }

  // ---- 2. Repartidor de amostras (Jones) em aço escovado com tremonha, 12 calhas alternadas e pés reforçados
  function createRepartidorJones(ctx, opt) {
    const o = opt || {};
    const T = ctx.T, M = ctx.M;
    const P = ctx.P || {};
    const bx = ctx.bx || P.bx, cyl = ctx.cyl || P.cyl, put = ctx.put || P.put;
    const RWd = o.RWd || 40, DQ = o.DQ || 20, Hl = o.Hl || 40, Hh = o.Hh || 48;
    const g = o.target || new T.Group();
    const qx = o.qx || 0, qy = o.qy || 0, RZ = o.RZ || 0;
    const bodyM = M.aluD || M.steel;

    // 4 sapatas de borracha + base metálica lateral + 4 colunas angulares + travessas laterais
    [qx - RWd / 2 - 0.5, qx + RWd / 2 + 0.5].forEach(function (sx) {
      [qy - DQ / 2 - 4.5, qy + DQ / 2 + 4.5].forEach(function (sy) {
        cyl(g, sx, sy, RZ, 1.5, 0.5, M.foot, 12);
      });
    });
    bx(g, qx - RWd / 2 - 2.2, qy - DQ / 2 - 6, RZ + 0.5, 3.6, DQ + 12, 1.1, M.steelDark);
    bx(g, qx + RWd / 2 - 1.4, qy - DQ / 2 - 6, RZ + 0.5, 3.6, DQ + 12, 1.1, M.steelDark);
    [qx - RWd / 2 + 0.8, qx + RWd / 2 - 3.0].forEach(function (lx) {
      [qy - DQ / 2 + 0.8, qy + DQ / 2 - 3.0].forEach(function (ly) {
        bx(g, lx, ly, RZ + 1.6, 2.2, 2.2, Hl - 1.6, bodyM);
      });
    });
    bx(g, qx - RWd / 2 + 1.0, qy - DQ / 2 + 1.0, RZ + 16, 1.8, DQ - 2, 1.8, M.steelDark);
    bx(g, qx + RWd / 2 - 2.8, qy - DQ / 2 + 1.0, RZ + 16, 1.8, DQ - 2, 1.8, M.steelDark);

    // M30: caixa aberta de aço galvanizado com interior escuro e 12 calhas reais alternadas
    const innerM = new T.MeshStandardMaterial({ color: 0x2c333b, metalness: 0.72, roughness: 0.46 });
    const boxH = Hh - Hl + 5.5;
    // 4 paredes externas da tremonha (aberta no topo para expor as calhas internas)
    bx(g, qx - RWd / 2, qy - DQ / 2, RZ + Hl, RWd, 1.1, boxH, bodyM);
    bx(g, qx - RWd / 2, qy + DQ / 2 - 1.1, RZ + Hl, RWd, 1.1, boxH, bodyM);
    bx(g, qx - RWd / 2, qy - DQ / 2 + 1.1, RZ + Hl, 1.1, DQ - 2.2, boxH, bodyM);
    bx(g, qx + RWd / 2 - 1.1, qy - DQ / 2 + 1.1, RZ + Hl, 1.1, DQ - 2.2, boxH, bodyM);
    // fundo escuro rebaixado para dar profundidade real entre as calhas
    bx(g, qx - RWd / 2 + 1.1, qy - DQ / 2 + 1.1, RZ + Hl + 0.4, RWd - 2.2, DQ - 2.2, 0.6, innerM, false);
    // aba superior virada
    bx(g, qx - RWd / 2 - 1.0, qy - DQ / 2 - 1.0, RZ + Hh + 5.5, RWd + 2.0, 1.2, 0.9, M.steelDark);
    bx(g, qx - RWd / 2 - 1.0, qy + DQ / 2 - 0.2, RZ + Hh + 5.5, RWd + 2.0, 1.2, 0.9, M.steelDark);
    bx(g, qx - RWd / 2 - 1.0, qy - DQ / 2 + 0.2, RZ + Hh + 5.5, 1.2, DQ - 0.4, 0.9, M.steelDark);
    bx(g, qx + RWd / 2 - 0.2, qy - DQ / 2 + 0.2, RZ + Hh + 5.5, 1.2, DQ - 0.4, 0.9, M.steelDark);

    // 12 septos verticais de aço + 12 calhas inclinadas alternadas (frente e trás)
    const N = 12, cw = (RWd - 2.2) / N;
    for (let i = 0; i <= N; i++) {
      const sx = qx - RWd / 2 + 1.1 + i * cw - 0.12;
      bx(g, sx, qy - DQ / 2 + 1.1, RZ + Hl + 0.8, 0.24, DQ - 2.2, boxH - 1.1, bodyM, false);
    }
    for (let i = 0; i < N; i++) {
      const cx0 = qx - RWd / 2 + 1.1 + i * cw;
      const ramp = new T.Mesh(new T.BoxGeometry(cw - 0.30, 0.34, 17.5), i % 2 ? bodyM : innerM);
      ramp.position.set(cx0 + cw / 2, RZ + Hl + 1.8, qy + (i % 2 ? 5.2 : -5.2));
      ramp.rotation.x = i % 2 ? 0.66 : -0.66;
      put(g, ramp);
    }

    // chapas coletoras laterais de saída (frente e trás) + proteções laterais
    [1, -1].forEach(function (sgn) {
      const flap = new T.Mesh(new T.BoxGeometry(RWd + 0.6, 0.38, 10.5), bodyM);
      flap.position.set(qx, RZ + Hl - 6.2, qy + sgn * (DQ / 2 + 4.8));
      flap.rotation.x = sgn * 0.54;
      put(g, flap);
    });
    return { g: g };
  }

  function buildRepartidorJones(d, rep, cfg) {
    return createRepartidorJones(d, Object.assign({ target: rep }, cfg || {}));
  }

  // ---- 3. Peneira canônica ABNT (latão ou inox) com degrau de encaixe, friso lateral, tela trançada e placa curva
  function buildPeneiraLatao(d, g, opt) {
    const o = opt || {};
    const T = d.T, MT = d.MT || (root.EduSolosMats ? root.EduSolosMats(T) : null), M = d.M || (MT ? MT.M : {});
    const P = d.P || {};
    const K = d.K || {};
    const lathe = d.lathe || P.lathe || function (p, pts, m, x, y, z, n) {
      const ge = new T.LatheGeometry(pts.map(function (q) { return new T.Vector2(q[0], q[1]); }), n || 32);
      const me = new T.Mesh(ge, m); me.position.set(x || 0, z || 0, y || 0); me.castShadow = true; me.receiveShadow = true; p.add(me); return me;
    };
    const cyl = d.cyl || P.cyl || function (p, cx, cy, z, r, h, m, n) {
      const me = new T.Mesh(new T.CylinderGeometry(r, r, h, n || 28), m);
      me.position.set(cx, z + h / 2, cy); me.castShadow = true; me.receiveShadow = true; p.add(me); return me;
    };

    const sizeLabel = o.sizeLabel || o.mm || '2,0 mm';
    const subLabel = o.subLabel || (o.code ? ('ABNT ' + o.code) : 'ABNT · PENEIRA');
    const finish = o.finish === 'inox' ? 'inox' : 'brass';
    const solidBottom = !!o.solidBottom;
    const idx = o.idx != null ? o.idx : 0;
    const R = o.r || 10.68;
    const H = o.h || 6.26;
    const sx = R / 10.68;
    const sy = H / 6.26;
    const segs = o.segs || 48;

    let rimMat;
    if (finish === 'inox') {
      rimMat = (M && (M.inoxD || M.aluD)) || (MT && MT.phoShared ? MT.phoShared('#cfd6dc', 95, '#ffffff') : new T.MeshPhongMaterial({ color: 0xcfd6dc, shininess: 95, side: T.DoubleSide }));
      if (rimMat.side !== T.DoubleSide && rimMat.clone) {
        const kInox = 'sieveInoxMat|' + rimMat.uuid;
        if (!_prepTexCache[kInox]) {
          const cm = rimMat.clone(); cm.side = T.DoubleSide; cm.userData = { shared: true };
          _prepTexCache[kInox] = cm;
        }
        rimMat = _prepTexCache[kInox];
      }
    } else {
      const kBrass = 'sieveBrassMat';
      if (!_prepTexCache[kBrass]) {
        const bm = new T.MeshStandardMaterial({
          color: MT ? MT.col('#cfa244') : 0xcfa244, metalness: 0.82, roughness: 0.28, side: T.DoubleSide
        });
        bm.userData = { shared: true };
        _prepTexCache[kBrass] = bm;
      }
      rimMat = _prepTexCache[kBrass];
    }

    // corpo cilíndrico torneado com degrau inferior de encaixe, friso central e borda superior virada
    const basePts = [
      [10.1, 0], [10.35, 0], [10.42, 0.9], [10.68, 1.1], [10.68, 1.8],
      [10.84, 1.96], [10.68, 2.12], [10.68, 5.75], [10.95, 5.95], [10.88, 6.22],
      [10.55, 6.26], [10.42, 6.0], [10.38, 1.2], [10.1, 1.0], [10.1, 0]
    ];
    const pts = (sx === 1 && sy === 1) ? basePts : basePts.map(function (q) { return [q[0] * sx, q[1] * sy]; });
    lathe(g, pts, rimMat, 0, 0, 0, segs);

    // fundo sólido (para fundo coletor) OU tela metálica trançada com abertura proporcional à peneira
    if (solidBottom) {
      cyl(g, 0, 0, 0.36 * sy, 10.36 * sx, 0.24 * sy, rimMat, Math.max(24, segs));
    } else {
      const step = o.gapPx ? Math.max(4, Math.min(24, Math.round(o.gapPx))) : (idx === 0 ? 16 : (idx === 1 ? 10 : 6));
      const mKey = 'sieveMesh|' + step + '|' + finish;
      let meshTex = _prepTexCache[mKey] || null;
      if (!meshTex && typeof document !== 'undefined' && document.createElement) {
        const mCv = document.createElement('canvas'); mCv.width = 128; mCv.height = 128;
        const mc = mCv.getContext('2d');
        if (mc) {
          mc.fillStyle = step >= 14 ? '#4e544f' : (step >= 9 ? '#626862' : '#787e77');
          mc.fillRect(0, 0, 128, 128);
          mc.strokeStyle = finish === 'inox' ? '#aeb6be' : '#b9a268';
          mc.lineWidth = step >= 14 ? 2.4 : (step >= 9 ? 1.8 : 1.2);
          for (let p = 0; p < 128; p += step) {
            mc.beginPath(); mc.moveTo(p, 0); mc.lineTo(p, 128); mc.stroke();
            mc.beginPath(); mc.moveTo(0, p); mc.lineTo(128, p); mc.stroke();
          }
          meshTex = new T.CanvasTexture(mCv); meshTex.encoding = T.sRGBEncoding;
          meshTex.wrapS = meshTex.wrapT = T.RepeatWrapping; meshTex.repeat.set(4, 4);
          meshTex.userData = { shared: true };
          _prepTexCache[mKey] = meshTex;
        }
      }
      const scrMatKey = 'sieveScrMat|' + mKey;
      let scrMat = _prepTexCache[scrMatKey] || null;
      if (!scrMat) {
        scrMat = new T.MeshPhongMaterial({ color: meshTex ? 0xffffff : 0x6b7068, map: meshTex || null, shininess: 40 });
        if (meshTex) { scrMat.userData = { shared: true }; _prepTexCache[scrMatKey] = scrMat; }
      }
      cyl(g, 0, 0, 1.45 * sy, 10.32 * sx, 0.16, scrMat, Math.max(18, Math.round(segs * 0.85)));
    }

    // placa metálica ABNT rebitada voltada para +Z (frente) acompanhando a curvatura do aro
    if (o.noLabel !== true && !solidBottom) {
      const lKey = 'sieveLbl|' + sizeLabel + '|' + subLabel + '|' + finish;
      let lbTex = _prepTexCache[lKey] || null;
      if (!lbTex && typeof document !== 'undefined' && document.createElement) {
        const lbCv = document.createElement('canvas'); lbCv.width = 256; lbCv.height = 96;
        const lc = lbCv.getContext('2d');
        if (lc) {
          const isInox = finish === 'inox';
          lc.fillStyle = isInox ? '#eef2f6' : '#f4ebd4'; lc.fillRect(0, 0, 256, 96);
          lc.strokeStyle = isInox ? '#334155' : '#6b4f1d'; lc.lineWidth = 4; lc.strokeRect(5, 5, 246, 86);
          lc.fillStyle = isInox ? '#334155' : '#6b4f1d'; lc.textAlign = 'center'; lc.textBaseline = 'middle';
          // ajusta fonte automaticamente para nunca encostar nas bordas nem nos rebites (área útil: 192 px)
          let subSz = 15;
          lc.font = 'bold ' + subSz + 'px sans-serif';
          const subW = lc.measureText ? lc.measureText(subLabel).width : 0;
          if (subW > 192) { subSz = Math.max(10, Math.floor(subSz * 192 / subW)); lc.font = 'bold ' + subSz + 'px sans-serif'; }
          lc.fillText(subLabel, 128, 29, 196);
          let mainSz = 34;
          lc.fillStyle = '#1d242b'; lc.font = 'bold ' + mainSz + 'px sans-serif';
          const mainW = lc.measureText ? lc.measureText(sizeLabel).width : 0;
          if (mainW > 176) { mainSz = Math.max(18, Math.floor(mainSz * 176 / mainW)); lc.font = 'bold ' + mainSz + 'px sans-serif'; }
          lc.fillText(sizeLabel, 128, 63, 180);
          lc.fillStyle = isInox ? '#94a3b8' : '#9e8245';
          lc.beginPath(); lc.arc(18, 48, 5, 0, Math.PI * 2); lc.fill();
          lc.beginPath(); lc.arc(238, 48, 5, 0, Math.PI * 2); lc.fill();
          lbTex = new T.CanvasTexture(lbCv); lbTex.encoding = T.sRGBEncoding;
          lbTex.userData = { shared: true };
          _prepTexCache[lKey] = lbTex;
        }
      }
      const lbMatKey = 'sieveLblMat|' + lKey;
      let lbMat = _prepTexCache[lbMatKey] || null;
      if (!lbMat) {
        lbMat = new T.MeshLambertMaterial({ color: lbTex ? 0xffffff : 0xf4ebd4, map: lbTex || null });
        if (lbTex) { lbMat.userData = { shared: true }; _prepTexCache[lbMatKey] = lbMat; }
      }
      const lbArc = new T.Mesh(new T.CylinderGeometry(10.76 * sx, 10.76 * sx, 2.35 * sy, Math.min(24, segs), 1, true, -0.44, 0.88), lbMat);
      lbArc.position.set(0, 3.95 * sy, 0); g.add(lbArc);
    }

    // Camada opcional de solo retido e pedregulhos (substitui CAR.buildPeneira)
    let soil = null, pebbles = null;
    if (o.soil) {
      const soilMat = o.soilMat || (MT ? MT.lam('#b37a4e') : new T.MeshLambertMaterial({ color: 0xb37a4e }));
      soil = new T.Mesh(new T.CylinderGeometry(10.0 * sx, 10.0 * sx, 1, Math.min(28, segs)).translate(0, 0.5, 0), soilMat);
      soil.position.y = 1.62 * sy;
      soil.scale.set(1, 0.01, 1);
      soil.visible = false;
      soil.castShadow = false;
      g.add(soil);

      pebbles = new T.Group();
      pebbles.position.y = 1.72 * sy;
      pebbles.visible = false;
      g.add(pebbles);
      if (o.coarse) {
        const pCount = o.coarse === 2 ? 14 : 9;
        const pR = o.coarse === 2 ? 0.62 : 0.36;
        const pGeo = new T.DodecahedronGeometry(pR, 0);
        const pMat = MT ? MT.lam('#7d6854') : new T.MeshLambertMaterial({ color: 0x7d6854 });
        for (let i = 0; i < pCount; i++) {
          const ang = i * 2.39996;
          const rad = Math.sqrt((i + 0.5) / pCount) * (R - 2.0);
          const pk = new T.Mesh(pGeo, pMat);
          pk.position.set(Math.cos(ang) * rad, 0.3 + (i % 3) * 0.14, Math.sin(ang) * rad);
          pk.scale.set(1.1, 0.65, 0.9);
          pk.rotation.set(i * 0.7, i * 1.1, 0);
          pk.castShadow = false;
          pebbles.add(pk);
        }
      }
    }

    return { g: g, soil: soil, pebbles: pebbles, r: R, h: H };
  }

  // ---- 4. Suporte de peneiras em madeira envernizada com assentos emborrachados
  function createSuportePeneiras(ctx, opt) {
    const o = opt || {};
    const T = ctx.T, M = ctx.M, MT = ctx.MT;
    const P = ctx.P || {};
    const bx = ctx.bx || P.bx, cyl = ctx.cyl || P.cyl;
    const rack = o.target || new T.Group();
    const ox = o.ox != null ? o.ox : 0;
    const oy = o.oy != null ? o.oy : 0;
    const Z = o.oz != null ? o.oz : (o.Z || 0);

    const wTex = makeWoodTex(T, '#d8c5ae', 'rgba(95,62,32,0.28)');
    const woodM = new T.MeshPhongMaterial({ color: MT.col('#8a623f'), map: wTex, shininess: 28, specular: MT.col('#5a4028') });
    const woodDarkM = new T.MeshPhongMaterial({ color: MT.col('#5c3d24'), map: wTex, shininess: 22 });

    // 4 pés de borracha + base elevada + trilhos e divisórias (68 x 26 cm centrado em ox, oy)
    [[-31, -11], [31, -11], [-31, 11], [31, 11]].forEach(function (f) { cyl(rack, ox + f[0], oy + f[1], Z, 1.2, 0.5, M.foot, 12); });
    bx(rack, ox - 34, oy - 13, Z + 0.5, 68, 3, 1.0, woodDarkM);
    bx(rack, ox - 34, oy + 10, Z + 0.5, 68, 3, 1.0, woodDarkM);
    bx(rack, ox - 34, oy - 13, Z + 1.5, 68, 26, 1.0, woodM);
    bx(rack, ox - 34, oy - 13, Z + 2.5, 68, 1.5, 2.2, woodDarkM);
    bx(rack, ox - 34, oy + 11.5, Z + 2.5, 68, 1.5, 1.2, woodDarkM);
    [-34, -11, 11, 32.5].forEach(function (rx) { bx(rack, ox + rx, oy - 11.5, Z + 2.5, 1.5, 23.0, 1.4, woodDarkM); });
    // 3 anéis emborrachados de assentamento das peneiras + sockets
    const sockets = {};
    [-22, 0, 22].forEach(function (cx, i) {
      cyl(rack, ox + cx, oy, Z + 2.52, 10.2, 0.16, M.foot, 32);
      const sk = new T.Object3D();
      sk.name = 'socket_slot_' + i;
      sk.userData = { socket: 'slot_' + i };
      sk.position.set(ox + cx, Z + 2.68, oy);
      rack.add(sk);
      sockets['slot_' + i] = sk;
    });
    return { g: rack, sockets: sockets };
  }

  function buildSuportePeneiras(d, rack, cfg) {
    return createSuportePeneiras(d, { target: rack, ox: 384, oy: 17, oz: (cfg && cfg.Z) || 0 });
  }

  // ---- 5. Suporte de provetas em madeira envernizada com sapatas, apoios de borracha e anéis cromados
  function createSuporteProvetas(ctx, opt) {
    const o = opt || {};
    const T = ctx.T, M = ctx.M, MT = ctx.MT, K = ctx.K;
    const P = ctx.P || {};
    const bx = ctx.bx || P.bx, cyl = ctx.cyl || P.cyl;
    const rack = o.target || new T.Group();
    const ox = o.ox != null ? o.ox : 0;
    const oy = o.oy != null ? o.oy : 0;
    const Z = o.oz != null ? o.oz : (o.Z || 0);

    const wTex = makeWoodTex(T, '#d8c5ae', 'rgba(95,62,32,0.28)');
    const woodM = new T.MeshPhongMaterial({ color: MT.col('#8e6542'), map: wTex, shininess: 30, specular: MT.col('#5a4028') });
    const woodDarkM = new T.MeshPhongMaterial({ color: MT.col('#5e3e24'), map: wTex, shininess: 22 });

    // pés de borracha + base + fundo + laterais + barra superior (60 x 22 cm centrado em ox, oy)
    [[-27, -8], [27, -8], [-27, 8], [27, 8]].forEach(function (f) { cyl(rack, ox + f[0], oy + f[1], Z, 1.1, 0.45, M.foot, 12); });
    bx(rack, ox - 30, oy - 9, Z + 0.45, 60, 20, 1.55, woodM);
    bx(rack, ox - 30, oy - 11, Z + 0.45, 60, 2.0, 15.8, woodDarkM);
    bx(rack, ox - 30, oy - 9, Z + 2.0, 2.2, 14, 14.25, woodDarkM);
    bx(rack, ox + 27.8, oy - 9, Z + 2.0, 2.2, 14, 14.25, woodDarkM);
    bx(rack, ox - 27.8, oy - 9, Z + 14.4, 55.6, 4.5, 1.85, woodM);

    // 3 bases emborrachadas + 3 anéis cromados com revestimento interno de borracha protetora + sockets
    const sockets = {};
    [-16, 0, 16].forEach(function (dx, i) {
      const px = ox + dx, py = oy + 1;
      cyl(rack, px, py, Z + 2.02, 3.85, 0.22, M.foot, 6);
      const r = new T.Mesh(new T.TorusGeometry(3.05, 0.42, 10, 24), M.chrome);
      r.rotation.x = Math.PI / 2; r.position.set(px, Z + 15.3, py); rack.add(r);
      const liner = new T.Mesh(new T.TorusGeometry(2.68, 0.14, 8, 24), M.foot);
      liner.rotation.x = Math.PI / 2; liner.position.set(px, Z + 15.3, py); rack.add(liner);
      K.rod(rack, [px, oy - 4.5, Z + 15.3], [px, oy - 1.9, Z + 15.3], 0.36, M.chrome, 10);
      const sk = new T.Object3D();
      sk.name = 'socket_slot_' + i;
      sk.userData = { socket: 'slot_' + i };
      sk.position.set(px, Z + 2.24, py);
      rack.add(sk);
      sockets['slot_' + i] = sk;
    });
    return { g: rack, sockets: sockets };
  }

  function buildSuporteProvetas(d, rack, cfg) {
    return createSuporteProvetas(d, { target: rack, ox: 278, oy: 33, oz: (cfg && cfg.Z) || 0 });
  }

  // ---- 5b. Pia de laboratório embutida em aço inox (48×36 cm) com cuba escurecida, ralo e torneira pescoço de ganso
  function buildPiaTorneira(ctx, g, opt) {
    const o = opt || {};
    const T = ctx.T, M = ctx.M, MT = ctx.MT, K = ctx.K;
    const P = ctx.P || {};
    const bx = ctx.bx || P.bx, cyl = ctx.cyl || P.cyl;
    const pia = g || new T.Group();

    const rimM = M.aluD || M.steel;
    const basinM = new T.MeshStandardMaterial({ color: MT ? MT.col('#68727a') : 0x68727a, metalness: 0.78, roughness: 0.44 });
    const drainM = M.steelDark || basinM;
    // moldura embutida de perfil baixo rente ao granito (48 x 36 cm)
    const W = 48, D = 36, H = 2.6, B = 3.6, BACK = 7.5;
    // fundo rebaixado da cuba (efeito visual de profundidade embutida sem cruzar z < 0)
    bx(pia, -W / 2 + B, -D / 2 + BACK, 0.08, W - B * 2, D - BACK - B, 0.35, basinM, false);
    // paredes internas inclinadas/escurecidas + borda superior escovada
    bx(pia, -W / 2, -D / 2, 0, W, BACK, H, rimM);
    bx(pia, -W / 2, D / 2 - B, 0, W, B, H, rimM);
    bx(pia, -W / 2, -D / 2 + BACK, 0, B, D - BACK - B, H, rimM);
    bx(pia, W / 2 - B, -D / 2 + BACK, 0, B, D - BACK - B, H, rimM);
    // friso chanfrado interno ao redor da cuba
    bx(pia, -W / 2 + B, -D / 2 + BACK, 0.4, W - B * 2, 0.55, H - 0.5, basinM, false);
    bx(pia, -W / 2 + B, D / 2 - B - 0.55, 0.4, W - B * 2, 0.55, H - 0.5, basinM, false);
    bx(pia, -W / 2 + B, -D / 2 + BACK, 0.4, 0.55, D - BACK - B, H - 0.5, basinM, false);
    bx(pia, W / 2 - B - 0.55, -D / 2 + BACK, 0.4, 0.55, D - BACK - B, H - 0.5, basinM, false);
    // ralo central perfurado em inox escuro
    cyl(pia, 0, 1.5, 0.44, 2.6, 0.14, M.chrome, 24);
    cyl(pia, 0, 1.5, 0.52, 1.85, 0.12, drainM, 20);
    // torneira de bancada pescoço de ganso cromada com dois registros
    const fy = -D / 2 + BACK * 0.52;
    cyl(pia, 0, fy, H, 2.5, 0.85, M.chrome, 22);
    cyl(pia, 0, fy, H + 0.85, 1.25, 16.5, M.chrome, 20);
    K.rod(pia, [0, fy, H + 17.2], [0, fy + 4.8, H + 21.8], 1.05, M.chrome, 16);
    K.rod(pia, [0, fy + 4.8, H + 21.8], [0, fy + 10.6, H + 20.6], 0.98, M.chrome, 16);
    K.rod(pia, [0, fy + 10.6, H + 20.6], [0, fy + 11.4, H + 16.6], 0.92, M.chrome, 16);
    cyl(pia, 0, fy + 11.4, H + 15.8, 1.15, 1.0, M.steelDark, 16);
    // registros laterais (volantes de laboratório)
    [-6.2, 6.2].forEach(function (rx) {
      cyl(pia, rx, fy, H, 1.6, 1.6, M.chrome, 16);
      K.rod(pia, [rx - 2.1, fy, H + 1.5], [rx + 2.1, fy, H + 1.5], 0.45, M.chrome, 10);
    });
    const jetM = new T.MeshLambertMaterial({ color: MT ? MT.col('#d5ecf7') : 0xd5ecf7, transparent: true, opacity: 0.58, depthWrite: false });
    const jet = cyl(pia, 0, fy + 11.4, 0.6, 0.62, H + 15.2, jetM, 12);
    jet.name = 'jato_agua';
    jet.userData = { part: 'jato_agua' };
    jet.visible = !!o.jetVisible;
    return { g: pia, jet: jet, parts: { jato_agua: jet } };
  }

  // ---- 6. Aparelho Speedy (umidade por carbureto) com manômetro graduado 0-100 PSI, tampa e fuso em T
  function getSpeedyDialMat(T) {
    if (_prepTexCache.speedyDial) return _prepTexCache.speedyDial;
    if (typeof document === 'undefined' || !document.createElement) {
      return new T.MeshLambertMaterial({ color: '#f2f4f5' });
    }
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512;
    const c = cv.getContext('2d');
    if (!c) return new T.MeshLambertMaterial({ color: '#f2f4f5' });
    const cx = 256, cy = 256, R = 240;
    const bg = c.createRadialGradient(cx, cy, 40, cx, cy, R);
    bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.86, '#f2f4f5'); bg.addColorStop(1, '#d8dde0');
    c.fillStyle = bg; c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#1f2933'; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, R - 8, 0, Math.PI * 2); c.stroke();
    const a0 = Math.PI * 0.75, span = Math.PI * 1.5;
    c.strokeStyle = '#182026'; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, 198, a0, a0 + span); c.stroke();
    c.strokeStyle = '#b91c1c'; c.lineWidth = 2.5; c.beginPath(); c.arc(cx, cy, 152, a0, a0 + span); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let v = 0; v <= 100; v += 2) {
      const a = a0 + (v / 100) * span;
      const maj = (v % 20 === 0), mid = (v % 10 === 0);
      const rIn = maj ? 172 : (mid ? 180 : 188);
      c.strokeStyle = '#182026'; c.lineWidth = maj ? 4.5 : (mid ? 2.8 : 1.5);
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
      c.lineTo(cx + Math.cos(a) * 198, cy + Math.sin(a) * 198);
      c.stroke();
      if (maj) {
        c.fillStyle = '#111827'; c.font = 'bold 34px sans-serif';
        c.fillText(String(v), cx + Math.cos(a) * 134, cy + Math.sin(a) * 134);
      }
    }
    for (let r = 0; r <= 40; r += 2) {
      const a = a0 + (r / 40) * span;
      const maj = (r % 10 === 0);
      c.strokeStyle = '#b91c1c'; c.lineWidth = maj ? 2.8 : 1.4;
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * (maj ? 152 : 156), cy + Math.sin(a) * (maj ? 152 : 156));
      c.lineTo(cx + Math.cos(a) * 166, cy + Math.sin(a) * 166);
      c.stroke();
    }
    c.fillStyle = '#1f2933'; c.font = 'bold 38px sans-serif'; c.fillText('PSI', cx, cy + 128);
    c.fillStyle = '#b91c1c'; c.font = 'bold 18px sans-serif'; c.fillText('% UMID.', cx, cy + 92);
    c.fillStyle = '#475569'; c.font = 'bold 19px sans-serif'; c.fillText('SPEEDY', cx, cy - 58);
    const tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding; tex.anisotropy = 8;
    tex.userData = { shared: true };
    const m = new T.MeshLambertMaterial({ map: tex });
    m.userData = { shared: true };
    _prepTexCache.speedyDial = m;
    return m;
  }

  function buildSpeedy(ctx, g, opt) {
    const o = opt || {};
    const T = ctx.T, K = ctx.K;
    const sx = o.x || 0, sy = o.y || 0, z = o.z || 0;
    const put = ctx.put || (ctx.P && ctx.P.put) || function (p, m) { m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
    const cyl = K.cyl, cbox = K.cbox, lathe = K.lathe, pivot = K.pivot, mat = K.mat, STEEL = K.STEEL;
    function roundRectPts(x0, y0, x1, y1, rr) {
      const pts = [];
      [[x1 - rr, y1 - rr, 0], [x0 + rr, y1 - rr, 0.5], [x0 + rr, y0 + rr, 1], [x1 - rr, y0 + rr, 1.5]].forEach(function (c) {
        for (let i = 0; i <= 6; i++) { const a = (c[2] + i / 12) * Math.PI; pts.push([c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a)]); }
      });
      return pts;
    }
    function plateXY(p, outline, holes, zz, t, m) {
      const sh = new T.Shape(outline.map(function (q) { return new T.Vector2(q[0], -q[1]); }));
      (holes || []).forEach(function (hq) {
        const hp = new T.Path(); hp.absarc(hq[0], -hq[1], hq[2], 0, Math.PI * 2, false); sh.holes.push(hp);
      });
      const ge = new T.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: 14 });
      const me = new T.Mesh(ge, mat(m));
      me.rotation.x = -Math.PI / 2; me.position.y = zz;
      return put(p, me);
    }

    const BL = '#243ab8', BL2 = '#1b2e96';
    const blM = new T.MeshPhongMaterial({ color: BL, shininess: 48, specular: '#5b74e8' });
    const capM = new T.MeshPhongMaterial({ color: '#6f757a', shininess: 42, specular: '#a4abb0' });
    const thrM = new T.MeshPhongMaterial({ color: '#8a9196', shininess: 55, specular: '#c0c7cc' });
    const sp = pivot(g, sx, sy, z);
    const H = 19, R = 5.5, dx = 5.4;
    const bodyPts = [[0.01, 0], [R - 1.1, 0], [R - 0.35, 0.25], [R - 0.05, 0.85], [R, 1.5], [R, H], [0.01, H]];
    [-dx, dx].forEach(function (cx) { lathe(sp, cx, 0, 0, bodyPts, blM, 36); });
    cbox(sp, 0, 0, 0.6, 2 * dx, 2 * R * 0.78, H - 0.6, blM);
    cbox(sp, 0, 0, 0, 2 * dx, 2 * R * 0.64, 0.8, BL2);
    const L0 = -11.4, L1 = 11.4, W2 = 6.0;
    plateXY(sp, roundRectPts(L0, -W2, L1, W2, 3.0), [[-dx, 0, 4.3]], H, 1.4, blM);

    const handleDepth = 8.6;
    const hShape = new T.Shape();
    hShape.moveTo(0, 1.4);
    hShape.bezierCurveTo(2.4, 1.4, 4.8, 0.1, 6.2, -3.3);
    hShape.quadraticCurveTo(6.35, -4.15, 5.55, -4.35);
    hShape.quadraticCurveTo(4.95, -4.4, 4.55, -3.55);
    hShape.bezierCurveTo(3.35, -0.95, 1.85, 0.0, 0, 0.0);
    hShape.closePath();
    const hGeo = new T.ExtrudeGeometry(hShape, {
      depth: handleDepth, bevelEnabled: true, bevelThickness: 0.38, bevelSize: 0.32, bevelSegments: 4, curveSegments: 16
    });
    hGeo.translate(0, 0, -handleDepth / 2);
    const hR = new T.Mesh(hGeo, blM); hR.position.set(L1 - 0.35, H, 0); put(sp, hR);
    const hL = new T.Mesh(hGeo, blM); hL.rotation.y = Math.PI; hL.position.set(L0 + 0.35, H, 0); put(sp, hL);

    lathe(sp, -dx, 0, H + 1.35, [[4.25, 0], [5.35, 0], [5.05, 2.45], [4.25, 2.45], [4.25, 0]], blM, 36);
    cyl(sp, -dx, 0, H + 0.12, 3.38, 0.28, '#1d2228', 24).castShadow = false;
    lathe(sp, -dx, 0, H, [[3.3, 0], [4.25, 0], [4.25, 1.45], [3.3, 1.45], [3.3, 0]], STEEL, 24);

    const cap = pivot(sp, -dx, 0, H - 1.2);
    cap.name = 'tampa';
    cyl(cap, 0, 0, 0, 3.2, 3.2, '#7d858a', 28);
    for (let i = 0; i < 4; i++) cyl(cap, 0, 0, 0.35 + i * 0.6, 3.32, 0.2, thrM, 28);
    lathe(cap, 0, 0, 3.2, [[0.01, 0], [3.85, 0], [3.75, 1.3], [3.2, 2.8], [2.15, 4.1], [1.05, 4.75], [0.01, 4.9]], capM, 32);
    const scr = pivot(cap, 0, 0, 7.95);
    scr.name = 'fuso';
    cyl(scr, 0, 0, 0, 0.72, 4.5, thrM, 16);
    for (let i = 0; i < 9; i++) cyl(scr, 0, 0, 0.25 + i * 0.45, 0.86, 0.16, '#9da4a9', 16);
    lathe(scr, 0, 0, 4.1, [[0.01, 0], [1.05, 0], [1.35, 0.7], [1.65, 1.25], [0.01, 1.25]], capM, 20);
    const tBarPts = [[0.01, -4.1], [1.55, -4.1], [1.72, -3.5], [1.98, -1.6], [2.05, 0], [1.98, 1.6], [1.72, 3.5], [1.55, 4.1], [0.01, 4.1]];
    const tGeo = new T.LatheGeometry(tBarPts.map(function (q) { return new T.Vector2(q[0], q[1]); }), 24);
    tGeo.rotateZ(Math.PI / 2);
    const tMesh = new T.Mesh(tGeo, capM); tMesh.position.set(0, 6.2, 0); put(scr, tMesh);

    lathe(sp, dx, 0, H + 1.35, [[4.05, 0], [4.85, 0], [4.75, 0.45], [4.05, 0.45], [4.05, 0]], blM, 32);
    // manômetro com mostrador para cima
    const rDial = 4.0, czDial = H + 1.65;
    cyl(sp, dx, 0, czDial - 0.65, rDial, 0.65, STEEL, 36);
    const chromeRim = new T.MeshPhongMaterial({ color: 0xd8dfe4, shininess: 140, specular: 0xffffff });
    const rim = new T.Mesh(new T.TorusGeometry(rDial * 0.96, rDial * 0.08, 10, 36), chromeRim);
    rim.rotation.x = Math.PI / 2; rim.position.set(dx, czDial + 0.08, 0); sp.add(rim);
    const f = new T.Mesh(new T.CircleGeometry(rDial * 0.92, 36), getSpeedyDialMat(T));
    f.rotation.x = -Math.PI / 2; f.position.set(dx, czDial + 0.02, 0); sp.add(f);
    const needle = pivot(sp, dx, 0, czDial + 0.09);
    needle.name = 'ponteiro';
    const ndMat = mat('#14191f');
    const nd = new T.Mesh(new T.BoxGeometry(0.085 * rDial, 0.05, 0.72 * rDial), ndMat);
    nd.position.set(0, 0, -0.26 * rDial); needle.add(nd);
    const tail = new T.Mesh(new T.BoxGeometry(0.14 * rDial, 0.05, 0.22 * rDial), ndMat);
    tail.position.set(0, 0, 0.14 * rDial); needle.add(tail);
    const hub = cyl(needle, 0, 0, -0.02, 0.14 * rDial, 0.11, '#14191f', 16); hub.castShadow = false;
    const lens = new T.Mesh(
      new T.CircleGeometry(rDial * 0.91, 32),
      new T.MeshPhongMaterial({ color: 0xeaf6fa, transparent: true, opacity: 0.18, shininess: 170, specular: 0xffffff, depthWrite: false })
    );
    lens.rotation.x = -Math.PI / 2; lens.position.set(dx, czDial + 0.17, 0); lens.renderOrder = 4; sp.add(lens);

    return { sp: sp, needle: needle, scr: scr, cap: cap, H: H, R: R, dx: dx, parts: { ponteiro: needle, fuso: scr, tampa: cap } };
  }

  // ---- 7. Caderno espiral de campo com lápis sextavado
  function buildCaderno(ctx, p, opt) {
    const o = opt || {};
    const T = ctx.T, K = ctx.K;
    const x = o.x || 0, y = o.y || 0, z = o.z || 0;
    const box = K.box, rod = K.rod, mat = K.mat;
    const put = ctx.put || (ctx.P && ctx.P.put) || function (pa, m) { m.castShadow = true; m.receiveShadow = true; pa.add(m); return m; };
    box(p, x - 7.6, y - 10.6, z, 15.2, 21.2, 0.28, '#1a3b8c');
    box(p, x - 7.4, y - 10.4, z + 0.28, 14.8, 20.8, 0.96, '#f8f9fb');
    box(p, x - 7.4, y - 10.4, z + 1.25, 1.5, 20.8, 0.08, '#1d4fc4', false);
    for (let k = 0; k < 7; k++) box(p, x - 4.6, y - 8.2 + k * 2.4, z + 1.26, 10.2, 0.22, 0.04, '#a6b8db', false);
    const wireM = mat('#4b5563'), wireG = new T.TorusGeometry(0.62, 0.11, 6, 12);
    for (let k = 0; k < 8; k++) {
      const ring = new T.Mesh(wireG, wireM);
      ring.position.set(x - 7.55, z + 0.72, y - 8.6 + k * 2.45);
      p.add(ring);
    }
    const p0 = [x + 1.2, y + 8.2, z + 1.68], p1 = [x + 8.4, y - 3.5, z + 1.68];
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy);
    const ux = dx / L, uy = dy / L;
    const pt = function (s) { return [p0[0] + ux * s, p0[1] + uy * s, p0[2]]; };
    rod(p, pt(0), pt(1.0), 0.44, '#e88b9c', 6);
    rod(p, pt(1.0), pt(1.9), 0.46, '#c4cbd0', 8);
    rod(p, pt(1.9), pt(L - 1.5), 0.44, '#f5b82e', 6);
    const tipG = new T.ConeGeometry(0.43, 1.4, 8);
    const tipM = new T.Mesh(tipG, mat('#deb887'));
    const tc = pt(L - 0.8);
    tipM.position.set(tc[0], tc[2], tc[1]);
    tipM.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(ux, 0, uy));
    put(p, tipM);
    const grM = new T.Mesh(new T.ConeGeometry(0.16, 0.45, 6), mat('#262a2e'));
    const gc = pt(L - 0.1);
    grM.position.set(gc[0], gc[2], gc[1]);
    grM.quaternion.copy(tipM.quaternion);
    put(p, grM);
    return { g: p };
  }

  root.EduSolosModels.prep = {
    estojoCaC2: buildEstojoCaC2,
    createRepartidorJones: createRepartidorJones,
    repartidorJones: buildRepartidorJones,
    peneiraLatao: buildPeneiraLatao,
    createSuportePeneiras: createSuportePeneiras,
    suportePeneiras: buildSuportePeneiras,
    createSuporteProvetas: createSuporteProvetas,
    suporteProvetas: buildSuporteProvetas,
    piaTorneira: buildPiaTorneira,
    speedy: buildSpeedy,
    caderno: buildCaderno
  };

  // ---- Registro no catálogo do Estúdio 3D
  const C = root.EduSolosCatalog;
  if (!C) return;
  const CAT = 'Preparo & Caracterização';

  C.register('speedy', {
    name: 'Aparelho Speedy (manômetro + fuso)', cat: CAT, animated: true,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const SK = buildSpeedy(ctx, g, { x: 0, y: 0, z: 0 });
      return {
        g: g,
        parts: SK.parts,
        animate: function (t) {
          const ph = 0.5 - 0.5 * Math.cos(t * 1.4);
          if (SK.scr) SK.scr.rotation.y = t * 2.2;
          if (SK.needle) SK.needle.rotation.y = -ph * 2.4;
        }
      };
    }
  });

  C.register('estojo_cac2', {
    name: 'Estojo de ampolas CaC₂ e esferas', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      buildEstojoCaC2(ctx, g);
      return { g: g };
    }
  });

  C.register('repartidor_jones', {
    name: 'Repartidor de amostras (Jones)', cat: CAT,
    collider: { type: 'box', size: [46, 34, 55], blocksWalk: true, blocksDrop: true },
    build: function (ctx) { return createRepartidorJones(ctx, { RWd: 40, DQ: 20, Hl: 40, Hh: 48 }); }
  });

  C.register('peneira_latao', {
    name: 'Peneira de latão', cat: CAT,
    build: function (ctx, opt) {
      const g = new ctx.T.Group();
      buildPeneiraLatao(ctx, g, Object.assign({ sizeLabel: '4,8 mm', idx: 0, segs: 48 }, opt || {}));
      return { g: g };
    }
  });

  C.register('suporte_peneiras', {
    name: 'Suporte de peneiras', cat: CAT,
    build: function (ctx) { return createSuportePeneiras(ctx, {}); }
  });

  C.register('suporte_provetas', {
    name: 'Suporte de provetas', cat: CAT,
    build: function (ctx) { return createSuporteProvetas(ctx, {}); }
  });

  C.register('caderno_campo', {
    name: 'Caderno espiral com lápis', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      buildCaderno(ctx, g, { x: 0, y: 0, z: 0 });
      return { g: g };
    }
  });

  C.register('pia_torneira', {
    name: 'Pia inox e torneira (com jato)', cat: CAT, animated: true,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const res = buildPiaTorneira(ctx, g, { jetVisible: true });
      const jet = res.jet;
      return {
        g: g,
        parts: res.parts,
        animate: jet ? function (t) {
          const on = Math.sin(t * 1.4) > -0.2;
          jet.visible = on;
          if (on) jet.scale.set(0.92 + 0.12 * Math.sin(t * 18), 1, 0.92 + 0.12 * Math.cos(t * 18));
        } : null
      };
    }
  });
})(this);
