// Balanças individuais do laboratório EduSolos (geometria 3D + registro no catálogo).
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

  // ---- 1. Balança de bancada (200 g precisão, 10 kg peneiras, 1,5 kg umidade)
  function buildBancada(d, g, x0, y0, w, depth, panTop, round, lcdOpt) {
    const T = d.T, M = d.M, MT = d.MT, Z = d.Z;
    const bx = d.bx, cyl = d.cyl, put = d.put;
    const hb = 4.2, hr = panTop - Z - 2.2, footH = 0.55;
    const cx = x0 + w / 2, cy = y0 + (depth - 8) / 2 + 1;

    // 4 pés niveladores de borracha com haste roscada metálica
    [[x0 + 2.0, y0 + 2.0], [x0 + w - 2.0, y0 + 2.0], [x0 + 2.0, y0 + depth - 2.0], [x0 + w - 2.0, y0 + depth - 2.0]].forEach(function (f) {
      cyl(g, f[0], f[1], Z, 1.05, 0.34, M.foot, 14);
      cyl(g, f[0], f[1], Z + 0.34, 0.42, footH - 0.25, M.chrome, 10);
    });

    // saia inferior escura recuada
    const skirtGeo = new T.ExtrudeGeometry(roundRect(T, w - 1.2, depth - 1.2, 0.9), { depth: 0.45, bevelEnabled: false });
    skirtGeo.rotateX(-Math.PI / 2);
    const skirt = new T.Mesh(skirtGeo, M.plasticDark);
    skirt.position.set(x0 + w / 2, Z + footH - 0.08, y0 + depth / 2);
    put(g, skirt, false);

    // carcaça principal chanfrada em ABS laboratório
    const bodyD = depth - 8;
    const bodyGeo = new T.ExtrudeGeometry(roundRect(T, w - 0.3, bodyD - 0.2, 1.0), {
      depth: Math.max(0.5, hr - footH - 0.28), bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.16, bevelSegments: 2
    });
    bodyGeo.rotateX(-Math.PI / 2);
    const body = new T.Mesh(bodyGeo, M.plastic);
    body.position.set(x0 + w / 2, Z + footH + 0.14, y0 + bodyD / 2);
    put(g, body);

    // base frontal sob o console inclinado
    const frontGeo = new T.ExtrudeGeometry(roundRect(T, w - 0.3, 8.2, 0.9), {
      depth: Math.max(0.4, hb - 1.4 - footH - 0.24), bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.14, bevelSegments: 2
    });
    frontGeo.rotateX(-Math.PI / 2);
    const frontBase = new T.Mesh(frontGeo, M.plastic);
    frontBase.position.set(x0 + w / 2, Z + footH + 0.12, y0 + bodyD + 3.9);
    put(g, frontBase);

    // nível de bolha de vidro no canto frontal esquerdo
    const bxLvl = x0 + 2.5, byLvl = y0 + bodyD - 2.0;
    cyl(g, bxLvl, byLvl, Z + hr, 0.92, 0.22, M.steelDark, 18);
    cyl(g, bxLvl, byLvl, Z + hr + 0.22, 0.68, 0.12, new T.MeshPhongMaterial({ color: MT.col('#3cd070'), shininess: 140, specular: MT.col('#ffffff') }), 18);
    cyl(g, bxLvl + 0.12, byLvl - 0.08, Z + hr + 0.35, 0.22, 0.04, new T.MeshBasicMaterial({ color: 0xeafff2 }), 12);

    // console frontal inclinado com moldura escura, visor LCD retroiluminado e 4 teclas táteis coloridas
    const py0 = y0 + depth - 8, pz0 = Z + hr, pz1 = Z + hb - 1.4;
    const L = Math.hypot(8, pz0 - pz1), a = Math.atan2(pz0 - pz1, 8);
    const pan = new T.Mesh(new T.BoxGeometry(w - 0.2, 0.52, L), M.plastic);
    pan.position.set(x0 + w / 2, (pz0 + pz1) / 2, py0 + 4);
    pan.rotation.x = a; put(g, pan);

    const band = new T.Mesh(new T.BoxGeometry(w - 1.8, 0.14, L - 1.2), M.plasticDark);
    band.position.set(x0 + w / 2, (pz0 + pz1) / 2 + 0.28 * Math.cos(a), py0 + 4 + 0.28 * Math.sin(a));
    band.rotation.x = a; put(g, band, false);

    const lt = MT.lcdTex(lcdOpt);
    const lcdM = new T.Mesh(new T.PlaneGeometry(w * 0.54, L * 0.48), new T.MeshBasicMaterial({ map: lt, toneMapped: false }));
    lcdM.position.set(x0 + w * 0.58, (pz0 + pz1) / 2 + 0.42 * Math.cos(a) + 0.32, py0 + 3.3 + 0.42 * Math.sin(a));
    lcdM.rotation.x = a - Math.PI / 2; g.add(lcdM);

    const keyCols = ['#2563eb', '#16a34a', '#64748b', '#dc2626'];
    for (let i = 0; i < 4; i++) {
      const km = new T.MeshPhongMaterial({ color: MT.col(keyCols[i]), shininess: 45 });
      const b = new T.Mesh(new T.CylinderGeometry(0.62, 0.68, 0.36, 16), km);
      const t = 0.74;
      b.position.set(x0 + 2.5 + i * 1.95, pz0 - (pz0 - pz1) * t + 0.42, py0 + 8 * t);
      b.rotation.x = a; put(g, b, false);
    }

    // poço rebaixado + eixo central + prato de pesagem em aço inox escovado com borda elevada
    cyl(g, cx, cy, Z + hr, 2.5, 0.38, M.plasticDark, 24);
    cyl(g, cx, cy, Z + hr + 0.38, 1.15, Math.max(0.2, panTop - 0.85 - Z - hr), M.chrome, 16);
    if (round) {
      cyl(g, cx, cy, panTop - 0.85, round + 0.28, 0.34, M.steelDark, 44);
      cyl(g, cx, cy, panTop - 0.51, round, 0.46, M.steel, 44);
      const rim = new T.Mesh(new T.TorusGeometry(round - 0.1, 0.11, 8, 44), M.chrome);
      rim.rotation.x = Math.PI / 2; rim.position.set(cx, panTop - 0.04, cy); g.add(rim);
    } else {
      const subGeo = new T.ExtrudeGeometry(roundRect(T, 14.2, 14.2, 0.8), { depth: 0.32, bevelEnabled: false });
      subGeo.rotateX(-Math.PI / 2);
      const sub = new T.Mesh(subGeo, M.steelDark); sub.position.set(cx, panTop - 0.86, cy); put(g, sub);
      const topGeo = new T.ExtrudeGeometry(roundRect(T, 13.6, 13.6, 0.7), { depth: 0.38, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 });
      topGeo.rotateX(-Math.PI / 2);
      const top = new T.Mesh(topGeo, M.steel); top.position.set(cx, panTop - 0.48, cy); put(g, top);
    }

    return { tex: lt, pan: [cx, cy, panTop] };
  }

  // ---- 2. Balança de plataforma industrial (20 kg) com grade traseira, coluna flangeada e indicador articulado
  function buildPlataforma(d, g) {
    const T = d.T, M = d.M, MT = d.MT, Z = d.Z, K = d.K;
    const bx = d.bx, cyl = d.cyl, put = d.put, label = d.label;

    // 4 pés de borracha com haste roscada
    [[254, 32], [292, 32], [254, 68], [292, 68]].forEach(function (f) {
      cyl(g, f[0], f[1], Z, 1.7, 0.55, M.foot, 16);
      cyl(g, f[0], f[1], Z + 0.55, 0.65, 0.35, M.chrome, 12);
    });

    // chassi estrutural cinza + plataforma chanfrada em aço inox escovado
    bx(g, 252, 30, Z + 0.85, 42, 40, 3.35, M.paintGray);
    const platGeo = new T.ExtrudeGeometry(roundRect(T, 45.6, 43.6, 1.2), {
      depth: 1.5, bevelEnabled: true, bevelThickness: 0.18, bevelSize: 0.2, bevelSegments: 2
    });
    platGeo.rotateX(-Math.PI / 2);
    const plat = new T.Mesh(platGeo, M.steel);
    plat.position.set(273, Z + 4.38, 50); put(g, plat);

    // grade traseira protetora em tubo inox (evita choque da bandeja na coluna)
    K.rod(g, [254, 28.5, Z + 5.9], [254, 28.5, Z + 16.5], 0.55, M.chrome, 10);
    K.rod(g, [292, 28.5, Z + 5.9], [292, 28.5, Z + 16.5], 0.55, M.chrome, 10);
    K.rod(g, [254, 28.5, Z + 16.5], [292, 28.5, Z + 16.5], 0.55, M.chrome, 10);
    K.rod(g, [254, 28.5, Z + 11.2], [292, 28.5, Z + 11.2], 0.42, M.chrome, 10);

    // base flangeada parafusada + coluna vertical em aço inox
    bx(g, 267.5, 19.8, Z + 0.1, 11, 9.6, 1.1, M.steelDark);
    [[269.2, 21.4], [276.8, 21.4], [269.2, 27.8], [276.8, 27.8]].forEach(function (b) {
      cyl(g, b[0], b[1], Z + 1.2, 0.48, 0.35, M.chrome, 6);
    });
    cyl(g, 273, 24.6, Z + 1.2, 2.25, 42.2, M.steel, 24);
    // suporte articulado em U no topo da coluna (sem sobreposição coplanar)
    bx(g, 268.5, 22.8, Z + 43.4, 9.0, 3.8, 1.4, M.steelDark);
    bx(g, 268.5, 22.8, Z + 44.8, 1.2, 3.8, 4.2, M.steelDark);
    bx(g, 276.3, 22.8, Z + 44.8, 1.2, 3.8, 4.2, M.steelDark);

    // indicador digital superior inclinado
    const head = K.pivot(g, 273, 27, Z + 44.6);
    const headGeo = new T.ExtrudeGeometry(roundRect(T, 27.6, 12.6, 1.1), {
      depth: 7.4, bevelEnabled: true, bevelThickness: 0.32, bevelSize: 0.3, bevelSegments: 2
    });
    const headMesh = new T.Mesh(headGeo, M.plastic);
    headMesh.position.set(0, 6.5, -3.7); put(head, headMesh);

    // painel frontal escuro + visor LCD + 5 teclas coloridas + manípulos laterais
    bx(head, -12.6, 4.08, 5.6, 25.2, 0.28, 6.2, M.plasticDark, false);
    const balPTex = MT.lcdTex({ w: 320, h: 96, digits: 6, unit: 'kg' });
    const lcd = label(head, -11.6, 4.44, 6.2, 23.2, 5.0, balPTex);
    if (lcd && lcd.material) { lcd.material.dispose(); lcd.material = new T.MeshBasicMaterial({ map: balPTex, toneMapped: false }); }

    const pKeyCols = ['#2563eb', '#16a34a', '#64748b', '#d97706', '#dc2626'];
    for (let i = 0; i < 5; i++) {
      bx(head, -11.8 + i * 5.0, 4.06, 1.5, 3.6, 0.55, 2.5, new T.MeshPhongMaterial({ color: MT.col(pKeyCols[i]), shininess: 40 }), false);
    }
    [-14.5, 14.5].forEach(function (kx) {
      const kn = cyl(head, kx, 0, 6.5, 1.35, 1.3, M.plasticDark, 16);
      kn.rotation.z = Math.PI / 2; kn.position.set(kx, 6.5, 0);
    });
    head.rotation.x = -0.22;
    return balPTex;
  }

  // ---- 3. Balança compacta (vista geral do world.js)
  function buildCompacta(d, p, cx, cy, z, txt) {
    const T = d.T, box = d.box, cyl = d.cyl, front = d.front, display = d.display, STEEL = d.STEEL;
    const w = 22, depth = 26, h = 6.6, x0 = cx - w / 2, y0 = cy - depth / 2;
    // pés de borracha
    [[x0 + 2, y0 + 2], [x0 + w - 2, y0 + 2], [x0 + 2, y0 + depth - 2], [x0 + w - 2, y0 + depth - 2]].forEach(function (f) {
      cyl(p, f[0], f[1], z, 1.0, 0.5, '#2b3136', 12);
    });
    // corpo chanfrado
    const bodyGeo = new T.ExtrudeGeometry(roundRect(T, w, depth, 1.2), { depth: h - 0.8, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.25, bevelSegments: 2 });
    bodyGeo.rotateX(-Math.PI / 2);
    const body = new T.Mesh(bodyGeo, d.mat('#ebe7dc'));
    body.position.set(cx, z + 0.75, cy); body.castShadow = true; body.receiveShadow = true; p.add(body);
    // painel frontal + visor + 3 teclas
    front(p, x0 + 0.9, x0 + w - 0.9, y0 + depth + 0.18, z + 1.4, z + 5.6, '#263038', 0.45);
    display(p, x0 + 2.6, x0 + w - 2.6, y0 + depth + 0.65, z + 2.4, z + 4.9, txt);
    ['#2563eb', '#16a34a', '#dc2626'].forEach(function (col, i) {
      box(p, x0 + 3.2 + i * 3.0, y0 + depth + 0.55, z + 1.65, 2.0, 0.25, 0.55, col, false);
    });
    // nível de bolha + colarinho + prato inox
    cyl(p, x0 + 2.8, y0 + depth - 3.2, z + h + 0.15, 0.75, 0.22, '#3cd070', 14);
    cyl(p, cx, cy - 2, z + h + 0.12, 9.3, 0.35, '#4c565e', 36);
    cyl(p, cx, cy - 2, z + h + 0.47, 8.9, 0.55, STEEL, 36);
  }

  root.EduSolosModels.balancas = {
    bancada: buildBancada,
    plataforma: buildPlataforma,
    compacta: buildCompacta
  };

  // ---- Registro no catálogo do Estúdio 3D
  const C = root.EduSolosCatalog;
  if (!C) return;
  const CAT = 'Balanças';

  C.register('balanca_precisao', {
    name: 'Balança de precisão (200 g)', cat: CAT,
    build: function (ctx) { return { g: ctx.safeClone(ctx.getAmo().ST.balC.g) }; }
  });

  C.register('balanca_peneiras', {
    name: 'Balança de bancada (10 kg)', cat: CAT,
    build: function (ctx) { return { g: ctx.safeClone(ctx.getAmo().ST.balS.g) }; }
  });

  C.register('balanca_plataforma', {
    name: 'Balança de plataforma (20 kg)', cat: CAT,
    build: function (ctx) { return { g: ctx.safeClone(ctx.getAmo().ST.balP.g) }; }
  });

  C.register('balanca_digital_umi', {
    name: 'Balança digital (1,5 kg)', cat: CAT,
    build: function (ctx) { return { g: ctx.safeClone(ctx.getUmi().ST.balG.g) }; }
  });

})(this);
