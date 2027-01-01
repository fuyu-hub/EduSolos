// Balanças individuais do laboratório EduSolos (geometria 3D autônoma + registro no catálogo).
//
// Contrato de coordenadas locais:
//   - createBancada(ctx, opt) e createPlataforma(ctx, opt) nascem na origem local (0, 0, 0),
//     com a base dos pés apoiada em y = 0 no Three.js (z = 0 lógico).
//   - Cada balança expõe:
//       sockets.prato  -> Object3D filho ('socket_prato') exatamente no centro do topo do prato
//       parts.visor_lcd -> Mesh filho ('visor_lcd', userData.dynamic = true) fora de mergeStatic
//       tex            -> CanvasTexture do visor LCD (chamador deve dar tex.dispose() ao destruir)
//   - Adaptadores buildBancada / buildPlataforma / buildCompacta preservam 100% da posição
//     e escala dos ensaios atuais e do world.js sem deslocamento.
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

  // Resolve helpers (bx, cyl, put, label, rod, pivot, M, MT) tanto via ctx do catálogo/composer
  // quanto via objeto d legado dos ensaios ou chamada direta do world.js.
  function resolveDeps(ctx) {
    const T = ctx.T;
    const MT = ctx.MT || (root.EduSolosMats ? root.EduSolosMats(T) : null);
    const M = ctx.M || (MT ? MT.M : {});
    const P = ctx.P || null;
    const K = ctx.K || null;

    const put = ctx.put || (P && P.put) || function (p, m, sh) {
      if (sh !== false) { m.castShadow = true; m.receiveShadow = true; }
      p.add(m);
      return m;
    };
    const bx = ctx.bx || (P && P.bx) || function (p, x, y, z, w, dp, h, m, sh) {
      const o = new T.Mesh(new T.BoxGeometry(w, h, dp), m);
      o.position.set(x + w / 2, z + h / 2, y + dp / 2);
      return put(p, o, sh);
    };
    const cyl = ctx.cyl || (P && P.cyl) || function (p, x, y, z, r, h, m, seg, rt) {
      const o = new T.Mesh(new T.CylinderGeometry(rt != null ? rt : r, r, h, seg || 20), m);
      o.position.set(x, z + h / 2, y);
      return put(p, o);
    };
    const label = ctx.label || (P && P.label) || function (p, x, y, z, w, h, tex) {
      const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, toneMapped: false }));
      o.position.set(x + w / 2, z + h / 2, y);
      p.add(o);
      return o;
    };
    const rod = (K && K.rod) || function (p, a, b, r, m, seg) {
      const v0 = new T.Vector3(a[0], a[2], a[1]);
      const v1 = new T.Vector3(b[0], b[2], b[1]);
      const dir = new T.Vector3().subVectors(v1, v0);
      const len = dir.length();
      const o = new T.Mesh(new T.CylinderGeometry(r, r, len, seg || 10), m);
      o.position.addVectors(v0, v1).multiplyScalar(0.5);
      o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
      return put(p, o);
    };
    const pivot = (K && K.pivot) || function (p, x, y, z) {
      const g = new T.Group();
      g.position.set(x, z, y);
      p.add(g);
      return g;
    };
    const phoKey = function (hex, shininess, specHex) {
      if (MT && MT.phoShared) return MT.phoShared(hex, shininess, specHex);
      const o = { color: MT ? MT.col(hex) : hex, shininess: shininess || 45 };
      if (specHex && MT) o.specular = MT.col(specHex);
      const m = new T.MeshPhongMaterial(o);
      return m;
    };
    const basicKey = function (hex) {
      if (MT && MT.basicShared) return MT.basicShared(hex);
      return new T.MeshBasicMaterial({ color: hex });
    };

    return { T: T, M: M, MT: MT, put: put, bx: bx, cyl: cyl, label: label, rod: rod, pivot: pivot, phoKey: phoKey, basicKey: basicKey };
  }

  // ---- 1. Balança de bancada autônoma na origem local (base em y = 0, centro da pegada em x=0, y=0)
  // Nota: o centro do prato fica 3 cm atrás do centro geométrico (local y = -3), idêntico à versão original.
  function createBancada(ctx, opt) {
    opt = opt || {};
    const dep = resolveDeps(ctx);
    const T = dep.T, M = dep.M, MT = dep.MT;
    const cyl = dep.cyl, put = dep.put;

    const w = opt.w || 24;
    const depth = opt.depth || 30;
    const panH = opt.panH != null ? opt.panH : 6.8;
    const round = opt.round || 0;
    const lcdOpt = opt.lcdOpt || { digits: 6, unit: 'g' };

    const g = new T.Group();
    const x0 = -w / 2, y0 = -depth / 2, Z = 0;
    const hb = 4.2, hr = panH - 2.2, footH = 0.55;
    const cx = 0, cy = y0 + (depth - 8) / 2 + 1;   // = -3.0 cm

    // sombra de contato suave sob a base da balança (não bloqueia raycast nem colisão)
    if (MT && MT.tex && MT.tex.aoContact) {
      const aoMat = MT.basicShared('#ffffff', { map: MT.tex.aoContact, transparent: true, opacity: 0.62, depthWrite: false });
      const aoS = new T.Mesh(new T.PlaneGeometry(w + 7, depth + 7), aoMat);
      aoS.rotation.x = -Math.PI / 2;
      aoS.position.set(0, Z + 0.12, 0);
      aoS.castShadow = false; aoS.receiveShadow = false;
      aoS.userData.ns = true; aoS.raycast = function () {};
      g.add(aoS);
    }

    // 4 pés niveladores de borracha com haste roscada metálica
    [[x0 + 2.0, y0 + 2.0], [x0 + w - 2.0, y0 + 2.0], [x0 + 2.0, y0 + depth - 2.0], [x0 + w - 2.0, y0 + depth - 2.0]].forEach(function (f) {
      cyl(g, f[0], f[1], Z, 1.05, 0.34, M.foot, 14);
      cyl(g, f[0], f[1], Z + 0.34, 0.42, footH - 0.25, M.chrome, 10);
    });

    // saia inferior escura recuada
    const skirtGeo = new T.ExtrudeGeometry(roundRect(T, w - 1.2, depth - 1.2, 0.9), { depth: 0.45, bevelEnabled: false });
    skirtGeo.rotateX(-Math.PI / 2);
    const skirt = new T.Mesh(skirtGeo, M.plasticDark);
    skirt.position.set(0, Z + footH - 0.08, 0);
    put(g, skirt, false);

    // opt.corpo muda a cor da carcaça; opt.prato, o lado do prato quadrado; opt.placa, o texto na frente do prato; opt.redoma, um anel de vidro
    const corpoM = opt.corpo ? dep.phoKey(opt.corpo, 38) : M.plastic, PR = opt.prato || 13.6;
    // carcaça principal chanfrada em ABS laboratório
    const bodyD = depth - 8;
    const bodyGeo = new T.ExtrudeGeometry(roundRect(T, w - 0.3, bodyD - 0.2, 1.0), {
      depth: Math.max(0.5, hr - footH - 0.28), bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.16, bevelSegments: 2
    });
    bodyGeo.rotateX(-Math.PI / 2);
    const body = new T.Mesh(bodyGeo, corpoM);
    body.position.set(0, Z + footH + 0.14, y0 + bodyD / 2);
    put(g, body);

    // base frontal sob o console inclinado
    const frontGeo = new T.ExtrudeGeometry(roundRect(T, w - 0.3, 8.2, 0.9), {
      depth: Math.max(0.4, hb - 1.4 - footH - 0.24), bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.14, bevelSegments: 2
    });
    frontGeo.rotateX(-Math.PI / 2);
    const frontBase = new T.Mesh(frontGeo, corpoM);
    frontBase.position.set(0, Z + footH + 0.12, y0 + bodyD + 3.9);
    put(g, frontBase);

    // nível de bolha de vidro no canto frontal esquerdo
    const bxLvl = x0 + 2.5, byLvl = y0 + bodyD - 2.0;
    cyl(g, bxLvl, byLvl, Z + hr, 0.92, 0.22, M.steelDark, 18);
    cyl(g, bxLvl, byLvl, Z + hr + 0.22, 0.68, 0.12, dep.phoKey('#3cd070', 140, '#ffffff'), 18);
    cyl(g, bxLvl + 0.12, byLvl - 0.08, Z + hr + 0.35, 0.22, 0.04, dep.basicKey(0xeafff2), 12);

    // console frontal inclinado com moldura escura, visor LCD retroiluminado e 4 teclas táteis coloridas
    const py0 = y0 + depth - 8, pz0 = Z + hr, pz1 = Z + hb - 1.4;
    const L = Math.hypot(8, pz0 - pz1), a = Math.atan2(pz0 - pz1, 8);
    const pan = new T.Mesh(new T.BoxGeometry(w - 0.2, 0.52, L), corpoM);
    pan.position.set(0, (pz0 + pz1) / 2, py0 + 4);
    pan.rotation.x = a; put(g, pan);

    const band = new T.Mesh(new T.BoxGeometry(w - 1.8, 0.14, L - 1.2), M.plasticDark);
    band.position.set(0, (pz0 + pz1) / 2 + 0.28 * Math.cos(a), py0 + 4 + 0.28 * Math.sin(a));
    band.rotation.x = a; put(g, band, false);

    const lt = MT.lcdTex(lcdOpt);
    const ltPaint = lt && ((lt.userData && lt.userData.paint) || lt.paint);
    if (opt.initialText != null && ltPaint) {
      ltPaint(String(opt.initialText).replace(/\s*(kg|g|°C)$/i, ''), true);
    }
    const lcdM = new T.Mesh(new T.PlaneGeometry(w * 0.54, L * 0.48), new T.MeshBasicMaterial({ map: lt, toneMapped: false }));
    lcdM.name = 'visor_lcd';
    lcdM.userData = { part: 'visor_lcd', dynamic: true };
    lcdM.position.set(x0 + w * 0.58, (pz0 + pz1) / 2 + 0.42 * Math.cos(a) + 0.32, py0 + 3.3 + 0.42 * Math.sin(a));
    lcdM.rotation.x = a - Math.PI / 2; g.add(lcdM);

    const keyCols = ['#3b5f8a', '#3d7a5a', '#64748b', '#9e4747'];
    for (let i = 0; i < 4; i++) {
      const km = dep.phoKey(keyCols[i], 45);
      const b = new T.Mesh(new T.CylinderGeometry(0.62, 0.68, 0.36, 16), km);
      const t = 0.74;
      b.position.set(x0 + 2.5 + i * 1.95, pz0 - (pz0 - pz1) * t + 0.42, py0 + 8 * t);
      b.rotation.x = a; put(g, b, false);
    }

    // poço rebaixado + eixo central + prato de pesagem em aço inox escovado com borda elevada
    cyl(g, cx, cy, Z + hr, 2.5, 0.38, M.plasticDark, 24);
    cyl(g, cx, cy, Z + hr + 0.38, 1.15, Math.max(0.2, panH - 0.85 - Z - hr), M.chrome, 16);
    if (round) {
      cyl(g, cx, cy, panH - 0.85, round + 0.28, 0.34, M.steelDark, 44);
      cyl(g, cx, cy, panH - 0.51, round, 0.46, M.steel, 44);
      const rim = new T.Mesh(new T.TorusGeometry(round - 0.1, 0.11, 8, 44), M.chrome);
      rim.rotation.x = Math.PI / 2; rim.position.set(cx, panH - 0.04, cy); g.add(rim);
    } else {
      const subGeo = new T.ExtrudeGeometry(roundRect(T, PR + 0.6, PR + 0.6, 0.8), { depth: 0.32, bevelEnabled: false });
      subGeo.rotateX(-Math.PI / 2);
      const sub = new T.Mesh(subGeo, M.steelDark); sub.position.set(cx, panH - 0.86, cy); put(g, sub);
      const topGeo = new T.ExtrudeGeometry(roundRect(T, PR, PR, 0.7), { depth: 0.38, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 });
      topGeo.rotateX(-Math.PI / 2);
      const top = new T.Mesh(topGeo, M.steel); top.position.set(cx, panH - 0.48, cy); put(g, top);
    }

    if (opt.redoma) {
      const vd = new T.Mesh(new T.CylinderGeometry(opt.redoma, opt.redoma, 3.4, 44, 1, true), new T.MeshPhongMaterial({ color: 0xcfe6ee, transparent: true, opacity: 0.28, side: T.DoubleSide, depthWrite: false, shininess: 120 }));
      vd.position.set(cx, Z + hr + 1.7, cy); vd.castShadow = false; vd.raycast = function () {}; g.add(vd);
      const aro = new T.Mesh(new T.TorusGeometry(opt.redoma, 0.14, 8, 44), M.chrome); aro.rotation.x = Math.PI / 2; aro.position.set(cx, Z + hr + 3.4, cy); aro.raycast = function () {}; g.add(aro);
    }
    if (opt.placa && MT.plateTex) {
      const pl = new T.Mesh(new T.PlaneGeometry(w * 0.62, 2.3), new T.MeshBasicMaterial({ map: MT.plateTex([opt.placa], { w: 512, h: 80, bg: opt.placaBg || '#14213d', fg: '#ffffff', weight: 700 }) }));
      pl.rotation.x = -Math.PI / 2; pl.position.set(0, Z + hr + 0.36, y0 + depth - 9.5); pl.castShadow = false; pl.name = 'placa_capacidade'; g.add(pl);
    }

    // Socket de encaixe exatamente no centro do topo do prato
    const sockPrato = new T.Object3D();
    sockPrato.name = 'socket_prato';
    sockPrato.userData = { socket: 'prato' };
    sockPrato.position.set(cx, panH, cy);
    g.add(sockPrato);

    return {
      g: g,
      tex: lt,
      sockets: { prato: sockPrato },
      parts: { visor_lcd: lcdM },
      panLocal: [cx, cy, panH]
    };
  }

  // ---- 2. Balança de plataforma industrial (20 kg) autônoma na origem local
  // Pivô no centro da plataforma (corresponde a (273, 50) no ensaio 1), base em y = 0.
  // A coluna recua até y = -30.2 (equivalente a y = 19.8 no ensaio 1).
  function createPlataforma(ctx, opt) {
    opt = opt || {};
    const dep = resolveDeps(ctx);
    const T = dep.T, M = dep.M, MT = dep.MT;
    const bx = dep.bx, cyl = dep.cyl, put = dep.put, label = dep.label, rod = dep.rod, pivot = dep.pivot;

    const g = new T.Group();
    const Z = 0;

    // sombra de contato suave sob a plataforma (não bloqueia raycast nem colisão)
    if (MT && MT.tex && MT.tex.aoContact) {
      const aoMatP = MT.basicShared('#ffffff', { map: MT.tex.aoContact, transparent: true, opacity: 0.68, depthWrite: false });
      const aoP = new T.Mesh(new T.PlaneGeometry(54, 52), aoMatP);
      aoP.rotation.x = -Math.PI / 2;
      aoP.position.set(0, Z + 0.14, 0);
      aoP.castShadow = false; aoP.receiveShadow = false;
      aoP.userData.ns = true; aoP.raycast = function () {};
      g.add(aoP);
    }

    // 4 pés de borracha com haste roscada (relativos ao centro da plataforma)
    [[-19, -18], [19, -18], [-19, 18], [19, 18]].forEach(function (f) {
      cyl(g, f[0], f[1], Z, 1.7, 0.55, M.foot, 16);
      cyl(g, f[0], f[1], Z + 0.55, 0.65, 0.35, M.chrome, 12);
    });

    // chassi estrutural cinza + plataforma chanfrada em aço inox escovado
    bx(g, -21, -20, Z + 0.85, 42, 40, 3.35, M.paintGray);
    const platGeo = new T.ExtrudeGeometry(roundRect(T, 45.6, 43.6, 1.2), {
      depth: 1.5, bevelEnabled: true, bevelThickness: 0.18, bevelSize: 0.2, bevelSegments: 2
    });
    platGeo.rotateX(-Math.PI / 2);
    const plat = new T.Mesh(platGeo, M.steel);
    plat.position.set(0, Z + 4.38, 0); put(g, plat);

    // grade traseira protetora em tubo inox (evita choque da bandeja na coluna)
    rod(g, [-19, -21.5, Z + 5.9], [-19, -21.5, Z + 16.5], 0.55, M.chrome, 10);
    rod(g, [19, -21.5, Z + 5.9], [19, -21.5, Z + 16.5], 0.55, M.chrome, 10);
    rod(g, [-19, -21.5, Z + 16.5], [19, -21.5, Z + 16.5], 0.55, M.chrome, 10);
    rod(g, [-19, -21.5, Z + 11.2], [19, -21.5, Z + 11.2], 0.42, M.chrome, 10);

    // base flangeada parafusada + coluna vertical em aço inox
    bx(g, -5.5, -30.2, Z + 0.1, 11, 9.6, 1.1, M.steelDark);
    [[-3.8, -28.6], [3.8, -28.6], [-3.8, -22.2], [3.8, -22.2]].forEach(function (b) {
      cyl(g, b[0], b[1], Z + 1.2, 0.48, 0.35, M.chrome, 6);
    });
    cyl(g, 0, -25.4, Z + 1.2, 2.25, 42.2, M.steel, 24);
    // suporte articulado em U no topo da coluna
    bx(g, -4.5, -27.2, Z + 43.4, 9.0, 3.8, 1.4, M.steelDark);
    bx(g, -4.5, -27.2, Z + 44.8, 1.2, 3.8, 4.2, M.steelDark);
    bx(g, 3.3, -27.2, Z + 44.8, 1.2, 3.8, 4.2, M.steelDark);

    // indicador digital superior inclinado
    const head = pivot(g, 0, -23, Z + 44.6);
    const headGeo = new T.ExtrudeGeometry(roundRect(T, 27.6, 12.6, 1.1), {
      depth: 7.4, bevelEnabled: true, bevelThickness: 0.32, bevelSize: 0.3, bevelSegments: 2
    });
    const headMesh = new T.Mesh(headGeo, M.plastic);
    headMesh.position.set(0, 6.5, -3.7); put(head, headMesh);

    // painel frontal escuro + visor LCD + 5 teclas coloridas + manípulos laterais
    bx(head, -12.6, 4.08, 5.6, 25.2, 0.28, 6.2, M.plasticDark, false);
    const balPTex = MT.lcdTex(opt.lcdOpt || { w: 320, h: 96, digits: 6, unit: 'kg' });
    const balPPaint = balPTex && ((balPTex.userData && balPTex.userData.paint) || balPTex.paint);
    if (opt.initialText != null && balPPaint) {
      balPPaint(String(opt.initialText).replace(/\s*(kg|g|°C)$/i, ''), true);
    }
    const lcd = label(head, -11.6, 4.44, 6.2, 23.2, 5.0, balPTex);
    if (lcd && lcd.material) { lcd.material.dispose(); lcd.material = new T.MeshBasicMaterial({ map: balPTex, toneMapped: false }); }
    if (lcd) {
      lcd.name = 'visor_lcd';
      lcd.userData = { part: 'visor_lcd', dynamic: true };
    }

    const pKeyCols = ['#3b5f8a', '#3d7a5a', '#64748b', '#a36b2c', '#9e4747'];
    for (let i = 0; i < 5; i++) {
      bx(head, -11.8 + i * 5.0, 4.06, 1.5, 3.6, 0.55, 2.5, dep.phoKey(pKeyCols[i], 40), false);
    }
    [-14.5, 14.5].forEach(function (kx) {
      const kn = cyl(head, kx, 0, 6.5, 1.35, 1.3, M.plasticDark, 16);
      kn.rotation.z = Math.PI / 2; kn.position.set(kx, 6.5, 0);
    });
    head.rotation.x = -0.22;

    // Socket de encaixe no centro do topo da plataforma (Z + 6.0 cm)
    const sockPrato = new T.Object3D();
    sockPrato.name = 'socket_prato';
    sockPrato.userData = { socket: 'prato' };
    sockPrato.position.set(0, 6.0, 0);
    g.add(sockPrato);

    return {
      g: g,
      tex: balPTex,
      sockets: { prato: sockPrato },
      parts: { visor_lcd: lcd },
      panLocal: [0, 0, 6.0]
    };
  }

  // ---- Adaptadores de compatibilidade (zero deslocamento nos ensaios e no world.js)
  function buildBancada(d, g, x0, y0, w, depth, panTop, round, lcdOpt, extra) {
    const Z = d.Z || 0;
    const res = createBancada(d, Object.assign({ w: w, depth: depth, panH: panTop - Z, round: round, lcdOpt: lcdOpt }, extra));
    res.g.position.set(x0 + w / 2, Z, y0 + depth / 2);
    g.add(res.g);
    const cx = x0 + w / 2;
    const cy = y0 + (depth - 8) / 2 + 1;
    return { tex: res.tex, pan: [cx, cy, panTop], sockets: res.sockets, parts: res.parts };
  }

  function buildPlataforma(d, g) {
    const Z = d.Z || 0;
    const res = createPlataforma(d, {});
    res.g.position.set(273, Z, 50);
    g.add(res.g);
    return res.tex;
  }

  // Balança compacta do world.js: agora reutiliza createBancada preservando escala (22×26×6.6 cm),
  // orientação e texto do visor (txt), com fallback simples caso MT não tenha sido carregado.
  function buildCompacta(d, p, cx, cy, z, txt) {
    if (d.MT) {
      const res = createBancada(
        { T: d.T, MT: d.MT, M: d.M || d.MT.M },
        { w: 22, depth: 26, panH: 6.6, round: 8.6, lcdOpt: { digits: 6, unit: 'g' }, initialText: txt || '0,00' }
      );
      res.g.position.set(cx, z, cy);
      p.add(res.g);
      return res;
    }
    const T = d.T, box = d.box, cyl = d.cyl, front = d.front, display = d.display, STEEL = d.STEEL;
    const w = 22, depth = 26, h = 6.6, x0 = cx - w / 2, y0 = cy - depth / 2;
    [[x0 + 2, y0 + 2], [x0 + w - 2, y0 + 2], [x0 + 2, y0 + depth - 2], [x0 + w - 2, y0 + depth - 2]].forEach(function (f) {
      cyl(p, f[0], f[1], z, 1.0, 0.5, '#2b3136', 12);
    });
    const bodyGeo = new T.ExtrudeGeometry(roundRect(T, w, depth, 1.2), { depth: h - 0.8, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.25, bevelSegments: 2 });
    bodyGeo.rotateX(-Math.PI / 2);
    const body = new T.Mesh(bodyGeo, d.mat('#ebe7dc'));
    body.position.set(cx, z + 0.75, cy); body.castShadow = true; body.receiveShadow = true; p.add(body);
    front(p, x0 + 0.9, x0 + w - 0.9, y0 + depth + 0.18, z + 1.4, z + 5.6, '#263038', 0.45);
    display(p, x0 + 2.6, x0 + w - 2.6, y0 + depth + 0.65, z + 2.4, z + 4.9, txt);
    ['#2563eb', '#16a34a', '#dc2626'].forEach(function (col, i) {
      box(p, x0 + 3.2 + i * 3.0, y0 + depth + 0.55, z + 1.65, 2.0, 0.25, 0.55, col, false);
    });
    cyl(p, x0 + 2.8, y0 + depth - 3.2, z + h + 0.15, 0.75, 0.22, '#3cd070', 14);
    cyl(p, cx, cy - 2, z + h + 0.12, 9.3, 0.35, '#4c565e', 36);
    cyl(p, cx, cy - 2, z + h + 0.47, 8.9, 0.55, STEEL, 36);
  }

  root.EduSolosModels.balancas = {
    createBancada: createBancada,
    createPlataforma: createPlataforma,
    bancada: buildBancada,
    plataforma: buildPlataforma,
    compacta: buildCompacta
  };

  // ---- Registro autônomo no catálogo (sem depender de getAmo/getUmi; collider em [widthX, depthY, heightZ] cm)
  const C = root.EduSolosCatalog;
  if (!C) return;
  const CAT = 'Balanças';

  C.register('balanca_precisao', {
    name: 'Balança de precisão (200 g)', cat: CAT,
    collider: { type: 'box', size: [24, 30, 6.8], blocksWalk: false, blocksDrop: true },
    build: function (ctx, opt) {
      return createBancada(ctx, Object.assign({ w: 24, depth: 30, panH: 6.8, round: 0, lcdOpt: { digits: 6, unit: 'g' }, initialText: '0,00' }, opt || {}));
    }
  });

  C.register('balanca_peneiras', {
    name: 'Balança de bancada (10 kg)', cat: CAT,
    collider: { type: 'box', size: [28, 34, 7.9], blocksWalk: false, blocksDrop: true },
    build: function (ctx, opt) {
      return createBancada(ctx, Object.assign({ w: 28, depth: 34, panH: 7.9, round: 11, lcdOpt: { digits: 5, unit: 'g' }, initialText: '0' }, opt || {}));
    }
  });

  C.register('balanca_plataforma', {
    name: 'Balança de plataforma (20 kg)', cat: CAT,
    collider: { type: 'box', size: [46, 52, 58], offset: [0, -5, 0], blocksWalk: true, blocksDrop: true },
    build: function (ctx, opt) {
      return createPlataforma(ctx, Object.assign({ lcdOpt: { w: 320, h: 96, digits: 6, unit: 'kg' }, initialText: '0,000' }, opt || {}));
    }
  });

  C.register('balanca_digital_umi', {
    name: 'Balança digital (1,5 kg)', cat: CAT,
    collider: { type: 'box', size: [28, 34, 7.9], blocksWalk: false, blocksDrop: true },
    build: function (ctx, opt) {
      return createBancada(ctx, Object.assign({ w: 28, depth: 34, panH: 7.9, round: 11, lcdOpt: { digits: 6, unit: 'g' }, initialText: '0,0' }, opt || {}));
    }
  });

})(this);
