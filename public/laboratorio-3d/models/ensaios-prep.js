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

  function makeWoodTex(T, baseHex, darkHex) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
    const c = cv.getContext('2d');
    c.fillStyle = baseHex || '#7d5634'; c.fillRect(0, 0, 256, 128);
    for (let y = 0; y < 128; y += 2) {
      c.fillStyle = (y % 6 === 0) ? (darkHex || 'rgba(42,24,10,0.22)') : 'rgba(255,220,175,0.08)';
      c.fillRect(0, y, 256, 1.5);
    }
    const tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding;
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    return tex;
  }

  // ---- 1. Estojo de ampolas CaC2 e esferas de aço (Speedy)
  function buildEstojoCaC2(d, ampG) {
    const T = d.T, M = d.M, MT = d.MT, K = d.K;
    const bx = d.bx, cyl = d.cyl, put = d.put, label = d.label;

    const caseM = new T.MeshPhongMaterial({ color: MT.col('#e6e1d5'), shininess: 35, specular: MT.col('#ffffff') });
    const foamM = MT.lam('#2d333a');
    const wellM = MT.lam('#1a1f24');
    const glassM = new T.MeshPhongMaterial({ color: MT.col('#dff2f7'), transparent: true, opacity: 0.46, shininess: 150, specular: MT.col('#ffffff'), depthWrite: false });
    const powderM = MT.lam('#968b7d');

    // base chanfrada + parede vazada do estojo (sem tampar a espuma interna) + 2 fechos frontais
    const baseGeo = new T.ExtrudeGeometry(roundRect(T, 13.4, 9.4, 0.7), { depth: 1.05, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 2 });
    baseGeo.rotateX(-Math.PI / 2);
    const baseMesh = new T.Mesh(baseGeo, caseM); baseMesh.position.y = 0.12; put(ampG, baseMesh);
    const rimSh = roundRect(T, 13.4, 9.4, 0.7);
    const rimHole = new T.Path();
    rimHole.moveTo(-5.85, -3.85); rimHole.lineTo(5.85, -3.85); rimHole.lineTo(5.85, 3.85); rimHole.lineTo(-5.85, 3.85); rimHole.closePath();
    rimSh.holes.push(rimHole);
    const rimGeo = new T.ExtrudeGeometry(rimSh, { depth: 1.65, bevelEnabled: false });
    rimGeo.rotateX(-Math.PI / 2);
    const rimMesh = new T.Mesh(rimGeo, caseM); rimMesh.position.y = 1.25; put(ampG, rimMesh);
    // berço interno de espuma EVA escura
    bx(ampG, -5.8, -3.8, 1.30, 11.6, 7.6, 0.85, foamM, false);
    [-3.6, 3.6].forEach(function (lx) {
      bx(ampG, lx - 0.7, 4.72, 1.4, 1.4, 0.35, 1.2, M.steelDark, false);
    });

    // 5 ampolas de vidro translúcido com pó de carbureto de cálcio interno + ponta afilada selada
    for (let i = 0; i < 5; i++) {
      const ax = -4.2 + i * 2.1;
      bx(ampG, ax - 0.62, -3.25, 2.16, 1.24, 3.9, 0.06, wellM, false);
      const pw = K.cylY(ampG, ax, -2.9, 2.52, 0.38, 2.35, powderM, 12); pw.castShadow = false;
      const tb = K.cylY(ampG, ax, -3.05, 2.52, 0.48, 2.9, glassM, 14); tb.castShadow = false; tb.renderOrder = 2;
      const tip = new T.Mesh(new T.ConeGeometry(0.46, 0.95, 12), glassM);
      tip.rotation.x = Math.PI / 2; tip.position.set(ax, 2.52, 0.30); tip.renderOrder = 2; ampG.add(tip);
    }

    // 3 esferas de aço cromado em cavidades circulares da espuma
    for (let i = 0; i < 3; i++) {
      const sx = -3.2 + i * 3.2;
      cyl(ampG, sx, 2.1, 2.16, 0.88, 0.06, wellM, 16);
      K.sphere(ampG, sx, 2.1, 2.72, 0.76, M.chrome);
    }

    // etiqueta frontal técnica
    label(ampG, -6.0, 4.86, 0.45, 12.0, 1.75, MT.plateTex(['AMPOLAS CaC2 · ESFERAS'], { w: 320, h: 48, bg: '#f2ede0', fg: '#1f2933', weight: 700 }));
  }

  // ---- 2. Repartidor de amostras (Jones) em aço escovado com tremonha, 12 calhas alternadas e pés reforçados
  function buildRepartidorJones(d, rep, cfg) {
    const T = d.T, M = d.M;
    const bx = d.bx, cyl = d.cyl, put = d.put;
    const qx = cfg.qx, qy = cfg.qy, RWd = cfg.RWd, DQ = cfg.DQ, Hl = cfg.Hl, Hh = cfg.Hh, RZ = cfg.RZ;
    const bodyM = M.aluD || M.steel;

    // 4 sapatas de borracha + base metálica lateral + 4 colunas angulares + travessas laterais
    [qx - RWd / 2 - 0.5, qx + RWd / 2 + 0.5].forEach(function (sx) {
      [qy - DQ / 2 - 4.5, qy + DQ / 2 + 4.5].forEach(function (sy) {
        cyl(rep, sx, sy, RZ, 1.5, 0.5, M.foot, 12);
      });
    });
    bx(rep, qx - RWd / 2 - 2.2, qy - DQ / 2 - 6, RZ + 0.5, 3.6, DQ + 12, 1.1, M.steelDark);
    bx(rep, qx + RWd / 2 - 1.4, qy - DQ / 2 - 6, RZ + 0.5, 3.6, DQ + 12, 1.1, M.steelDark);
    [qx - RWd / 2 + 0.8, qx + RWd / 2 - 3.0].forEach(function (lx) {
      [qy - DQ / 2 + 0.8, qy + DQ / 2 - 3.0].forEach(function (ly) {
        bx(rep, lx, ly, RZ + 1.6, 2.2, 2.2, Hl - 1.6, bodyM);
      });
    });
    bx(rep, qx - RWd / 2 + 1.0, qy - DQ / 2 + 1.0, RZ + 16, 1.8, DQ - 2, 1.8, M.steelDark);
    bx(rep, qx + RWd / 2 - 2.8, qy - DQ / 2 + 1.0, RZ + 16, 1.8, DQ - 2, 1.8, M.steelDark);

    // caixa superior das calhas + tremonha superior com aba virada
    bx(rep, qx - RWd / 2, qy - DQ / 2, RZ + Hl, RWd, DQ, Hh - Hl + 5.5, bodyM);
    bx(rep, qx - RWd / 2 - 1.0, qy - DQ / 2 - 1.0, RZ + Hh + 5.5, RWd + 2.0, 1.2, 0.9, M.steelDark);
    bx(rep, qx - RWd / 2 - 1.0, qy + DQ / 2 - 0.2, RZ + Hh + 5.5, RWd + 2.0, 1.2, 0.9, M.steelDark);
    bx(rep, qx - RWd / 2 - 1.0, qy - DQ / 2 + 0.2, RZ + Hh + 5.5, 1.2, DQ - 0.4, 0.9, M.steelDark);
    bx(rep, qx + RWd / 2 - 0.2, qy - DQ / 2 + 0.2, RZ + Hh + 5.5, 1.2, DQ - 0.4, 0.9, M.steelDark);

    // 12 divisórias superiores + 12 bicas alternadas de saída (frente e trás)
    const N = 12, cw = (RWd - 2.4) / N;
    for (let i = 0; i < N; i++) {
      const cx0 = qx - RWd / 2 + 1.2 + i * cw;
      bx(rep, cx0 + 0.15, qy - DQ / 2 + 1.0, RZ + Hh + 5.55, cw - 0.35, DQ - 2.0, 0.24, i % 2 ? M.steel : M.steelDark, false);
      const chute = new T.Mesh(new T.BoxGeometry(cw - 0.38, 0.36, 15.5), i % 2 ? bodyM : M.steelDark);
      chute.position.set(cx0 + cw / 2, RZ + Hl - 2.6, qy + (i % 2 ? 7.2 : -7.2));
      chute.rotation.x = i % 2 ? 0.64 : -0.64;
      put(rep, chute);
    }

    // chapas coletoras laterais de saída (frente e trás) + proteções laterais
    [1, -1].forEach(function (sgn) {
      const flap = new T.Mesh(new T.BoxGeometry(RWd + 0.6, 0.38, 10.5), bodyM);
      flap.position.set(qx, RZ + Hl - 6.2, qy + sgn * (DQ / 2 + 4.8));
      flap.rotation.x = sgn * 0.54;
      put(rep, flap);
    });
  }

  // ---- 3. Peneira de latão polido com degrau de encaixe, friso lateral, tela metálica trançada e placa ABNT
  function buildPeneiraLatao(d, g, opt) {
    const T = d.T, MT = d.MT, lathe = d.lathe, cyl = d.cyl;
    const sizeLabel = opt.sizeLabel || '2,0 mm';
    const idx = opt.idx || 0;

    const brassM = new T.MeshPhongMaterial({
      color: MT.col('#d4a644'), shininess: 95, specular: MT.col('#fff0c0'), side: T.DoubleSide
    });
    // corpo cilíndrico torneado com degrau inferior de encaixe, friso central e borda superior virada
    lathe(g, [
      [10.1, 0], [10.35, 0], [10.42, 0.9], [10.68, 1.1], [10.68, 1.8],
      [10.84, 1.96], [10.68, 2.12], [10.68, 5.75], [10.95, 5.95], [10.88, 6.22],
      [10.55, 6.26], [10.42, 6.0], [10.38, 1.2], [10.1, 1.0], [10.1, 0]
    ], brassM, 0, 0, 0, 52);

    // tela metálica trançada com abertura proporcional à peneira (4,8 mm mais grossa; 0,42 mm mais fina)
    const mCv = document.createElement('canvas'); mCv.width = 128; mCv.height = 128;
    const mc = mCv.getContext('2d');
    mc.fillStyle = idx === 0 ? '#4e544f' : (idx === 1 ? '#626862' : '#787e77');
    mc.fillRect(0, 0, 128, 128);
    const step = idx === 0 ? 16 : (idx === 1 ? 10 : 6);
    mc.strokeStyle = '#b9a268'; mc.lineWidth = idx === 0 ? 2.4 : (idx === 1 ? 1.8 : 1.2);
    for (let p = 0; p < 128; p += step) {
      mc.beginPath(); mc.moveTo(p, 0); mc.lineTo(p, 128); mc.stroke();
      mc.beginPath(); mc.moveTo(0, p); mc.lineTo(128, p); mc.stroke();
    }
    const meshTex = new T.CanvasTexture(mCv); meshTex.encoding = T.sRGBEncoding;
    meshTex.wrapS = meshTex.wrapT = T.RepeatWrapping; meshTex.repeat.set(4, 4);
    cyl(g, 0, 0, 1.45, 10.32, 0.16, new T.MeshPhongMaterial({ map: meshTex, shininess: 40 }), 44);

    // placa metálica ABNT rebitada acompanhando a curvatura do aro de latão
    const lbCv = document.createElement('canvas'); lbCv.width = 256; lbCv.height = 96;
    const lc = lbCv.getContext('2d');
    lc.fillStyle = '#f4ebd4'; lc.fillRect(0, 0, 256, 96);
    lc.strokeStyle = '#6b4f1d'; lc.lineWidth = 4; lc.strokeRect(5, 5, 246, 86);
    lc.fillStyle = '#6b4f1d'; lc.textAlign = 'center'; lc.textBaseline = 'middle';
    lc.font = 'bold 18px sans-serif'; lc.fillText('ABNT · PENEIRA DE ENSAIO', 128, 28);
    lc.fillStyle = '#1d242b'; lc.font = 'bold 34px sans-serif'; lc.fillText(sizeLabel, 128, 64);
    // 2 rebites desenhados nas pontas da plaqueta
    lc.fillStyle = '#9e8245';
    lc.beginPath(); lc.arc(18, 48, 5, 0, Math.PI * 2); lc.fill();
    lc.beginPath(); lc.arc(238, 48, 5, 0, Math.PI * 2); lc.fill();
    const lbTex = new T.CanvasTexture(lbCv); lbTex.encoding = T.sRGBEncoding;
    const lbArc = new T.Mesh(new T.CylinderGeometry(10.76, 10.76, 2.35, 24, 1, true, -0.44, 0.88), new T.MeshLambertMaterial({ map: lbTex }));
    lbArc.position.set(0, 3.95, 0); g.add(lbArc);
  }

  // ---- 4. Suporte de peneiras em madeira envernizada com assentos emborrachados
  function buildSuportePeneiras(d, rack, cfg) {
    const T = d.T, M = d.M, MT = d.MT;
    const bx = d.bx, cyl = d.cyl;
    const Z = cfg.Z;

    const wTex = makeWoodTex(T, '#d8c5ae', 'rgba(95,62,32,0.28)');
    const woodM = new T.MeshPhongMaterial({ color: MT.col('#8a623f'), map: wTex, shininess: 28, specular: MT.col('#5a4028') });
    const woodDarkM = new T.MeshPhongMaterial({ color: MT.col('#5c3d24'), map: wTex, shininess: 22 });

    // 4 pés de borracha + base elevada + trilhos e divisórias
    [[353, 6], [415, 6], [353, 28], [415, 28]].forEach(function (f) { cyl(rack, f[0], f[1], Z, 1.2, 0.5, M.foot, 12); });
    bx(rack, 350, 4, Z + 0.5, 68, 3, 1.0, woodDarkM);
    bx(rack, 350, 27, Z + 0.5, 68, 3, 1.0, woodDarkM);
    bx(rack, 350, 4, Z + 1.5, 68, 26, 1.0, woodM);
    bx(rack, 350, 4, Z + 2.5, 68, 1.5, 2.2, woodDarkM);
    bx(rack, 350, 28.5, Z + 2.5, 68, 1.5, 1.2, woodDarkM);
    [350, 373, 395, 416.5].forEach(function (rx) { bx(rack, rx, 5.5, Z + 2.5, 1.5, 23.0, 1.4, woodDarkM); });
    // 3 anéis emborrachados de assentamento das peneiras
    [362, 384, 406].forEach(function (cx) {
      cyl(rack, cx, 17, Z + 2.52, 10.2, 0.16, M.foot, 32);
    });
  }

  // ---- 5. Suporte de provetas em madeira envernizada com sapatas, apoios de borracha e anéis cromados
  function buildSuporteProvetas(d, rack, cfg) {
    const T = d.T, M = d.M, MT = d.MT, K = d.K;
    const bx = d.bx, cyl = d.cyl;
    const Z = cfg.Z;

    const wTex = makeWoodTex(T, '#d8c5ae', 'rgba(95,62,32,0.28)');
    const woodM = new T.MeshPhongMaterial({ color: MT.col('#8e6542'), map: wTex, shininess: 30, specular: MT.col('#5a4028') });
    const woodDarkM = new T.MeshPhongMaterial({ color: MT.col('#5e3e24'), map: wTex, shininess: 22 });

    // pés de borracha + base + fundo + laterais + barra superior
    [[251, 25], [305, 25], [251, 41], [305, 41]].forEach(function (f) { cyl(rack, f[0], f[1], Z, 1.1, 0.45, M.foot, 12); });
    bx(rack, 248, 24, Z + 0.45, 60, 20, 1.55, woodM);
    bx(rack, 248, 22, Z + 0.45, 60, 2.0, 15.8, woodDarkM);
    bx(rack, 248, 24, Z + 2.0, 2.2, 14, 14.25, woodDarkM);
    bx(rack, 305.8, 24, Z + 2.0, 2.2, 14, 14.25, woodDarkM);
    bx(rack, 250.2, 24, Z + 14.4, 55.6, 4.5, 1.85, woodM);

    // 3 bases emborrachadas + 3 anéis cromados com revestimento interno de borracha protetora
    [262, 278, 294].forEach(function (px) {
      cyl(rack, px, 34, Z + 2.02, 3.85, 0.22, M.foot, 6);
      const r = new T.Mesh(new T.TorusGeometry(3.05, 0.42, 10, 24), M.chrome);
      r.rotation.x = Math.PI / 2; r.position.set(px, Z + 15.3, 34); rack.add(r);
      const liner = new T.Mesh(new T.TorusGeometry(2.68, 0.14, 8, 24), M.foot);
      liner.rotation.x = Math.PI / 2; liner.position.set(px, Z + 15.3, 34); rack.add(liner);
      K.rod(rack, [px, 28.5, Z + 15.3], [px, 31.1, Z + 15.3], 0.36, M.chrome, 10);
    });
  }

  root.EduSolosModels.prep = {
    estojoCaC2: buildEstojoCaC2,
    repartidorJones: buildRepartidorJones,
    peneiraLatao: buildPeneiraLatao,
    suportePeneiras: buildSuportePeneiras,
    suporteProvetas: buildSuporteProvetas
  };

  // ---- Registro no catálogo do Estúdio 3D
  const C = root.EduSolosCatalog;
  if (!C) return;
  const CAT = 'Preparo & Caracterização';

  function first(map, pref) {
    const k = Object.keys(map).find(function (x) { return x.indexOf(pref) === 0; });
    return k ? map[k] : null;
  }

  C.register('speedy', {
    name: 'Aparelho Speedy (manômetro + fuso)', cat: CAT, animated: true,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const SK = ctx.K.speedy(g, 0, 0, 0);
      return {
        g: g,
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
    build: function (ctx) { return { g: ctx.safeClone(ctx.getUmi().ST.amp.g) }; }
  });

  C.register('repartidor_jones', {
    name: 'Repartidor de amostras (Jones)', cat: CAT,
    build: function (ctx) { return { g: ctx.safeClone(ctx.getAmo().ST.rep.g) }; }
  });

  C.register('peneira_latao', {
    name: 'Peneira de latão', cat: CAT,
    build: function (ctx) { return { g: ctx.safeClone(first(ctx.getAmo().IT, 'pen').g) }; }
  });

  C.register('suporte_peneiras', {
    name: 'Suporte de peneiras', cat: CAT,
    build: function (ctx) { return { g: ctx.safeClone(ctx.getAmo().ST.rack.g) }; }
  });

  C.register('suporte_provetas', {
    name: 'Suporte de provetas', cat: CAT,
    build: function (ctx) { return { g: ctx.safeClone(ctx.getTat().ST.suporte.g) }; }
  });

  C.register('caderno_campo', {
    name: 'Caderno espiral com lápis', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      ctx.K.caderno(g, 0, 0, 0);
      return { g: g };
    }
  });

  C.register('pia_torneira', {
    name: 'Pia inox e torneira (com jato)', cat: CAT, animated: true,
    build: function (ctx) {
      const g = ctx.safeClone(ctx.getTat().ST.pia.g);
      const jet = g.children.find(function (ch) { return ch.isMesh && ch.material && ch.material.transparent; });
      return {
        g: g,
        animate: jet ? function (t) {
          const on = Math.sin(t * 1.4) > -0.2;
          jet.visible = on;
          if (on) jet.scale.set(0.92 + 0.12 * Math.sin(t * 18), 1, 0.92 + 0.12 * Math.cos(t * 18));
        } : null
      };
    }
  });
})(this);
