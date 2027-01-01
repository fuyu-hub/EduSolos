// Recipientes, vidrarias e utensílios individuais do EduSolos.
(function (root) {
  'use strict';
  const C = root.EduSolosCatalog;
  const MROOT = root.EduSolosModels = root.EduSolosModels || {};
  const REC = MROOT.recipientes = MROOT.recipientes || {};

  // ---- helpers internos de textura/material com cache leve ----
  let _woodTex = null;
  function getWoodTex(T) {
    if (_woodTex) return _woodTex;
    if (typeof document === 'undefined' || !document.createElement) return null;
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64;
    const g = cv.getContext('2d');
    if (!g) return null;
    g.fillStyle = '#dcb074'; g.fillRect(0, 0, 128, 64);
    for (let y = 0; y < 64; y += 3) {
      g.fillStyle = (y % 6 === 0) ? 'rgba(145,92,38,0.16)' : 'rgba(255,236,195,0.12)';
      g.fillRect(0, y, 128, 1.5);
    }
    const tx = new T.CanvasTexture(cv);
    if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
    tx.userData = { shared: true };
    tx.needsUpdate = true;
    _woodTex = tx;
    return tx;
  }

  function addMesh(p, mesh, ctx, shadow) {
    if (ctx && ctx.put) return ctx.put(p, mesh, shadow);
    if (shadow !== false) { mesh.castShadow = true; mesh.receiveShadow = true; }
    p.add(mesh);
    return mesh;
  }

  // ---- Bacia de alumínio compartilhada (amostragem, tatil, umidade)
  const BACIA_PTS = [
    [0.01, 0], [8.8, 0], [11.4, 0.45], [13.5, 1.55], [15.0, 3.3], [15.8, 5.2],
    [16.3, 6.4], [17.6, 7.05], [19.0, 7.35], [19.35, 7.65], [19.1, 7.95], [18.6, 7.75],
    [17.3, 7.42], [15.85, 6.65], [15.2, 5.2], [14.4, 3.4], [12.9, 1.8], [10.9, 0.85], [8.4, 0.48], [0.01, 0.48]
  ];
  REC.bacia = function (ctx, g, opt) {
    const o = opt || {};
    const sc = o.scale || 1;
    const pts = sc === 1 ? BACIA_PTS : BACIA_PTS.map(function (q) { return [q[0] * sc, q[1] * sc]; });
    const mat = o.mat || (ctx.M && (ctx.M.aluD || ctx.M.steel));
    return ctx.lathe(g, pts, mat, 0, 0, 0, o.segs || 52);
  };

  // ---- solo dentro da bacia: encosta na parede em qualquer altura, com o topo em monte. set(altura em cm)
  REC.soloBacia = function (ctx, g, opt) {
    const T = ctx.T, k = (opt && opt.scale) || 1, SEG = 44, PAR = 6, TOPO = 9, N = PAR + TOPO + 1, pos = new Float32Array(N * (SEG + 1) * 3), uv = new Float32Array(N * (SEG + 1) * 2), idx = [];
    const DENTRO = [[8.4, 0.48], [10.9, 0.85], [12.9, 1.8], [14.4, 3.4], [15.2, 5.2], [15.85, 6.65]];
    function raio(y) { y /= k; for (let i = 1; i < DENTRO.length; i++) if (y <= DENTRO[i][1]) { const a = DENTRO[i - 1], b = DENTRO[i], t = Math.max(0, (y - a[1]) / (b[1] - a[1])); return (a[0] + (b[0] - a[0]) * t) * k; } return 15.85 * k; }
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < SEG; j++) { const a = i * (SEG + 1) + j, b = a + SEG + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setIndex(idx);
    const m = new T.Mesh(geo, opt.soilMat); m.name = 'solo_bacia'; m.castShadow = false; m.receiveShadow = true; m.visible = false; g.add(m); let atual = -1;
    return { mesh: m, raio: raio, set: function (h) {
      m.visible = h > 0.04; if (!m.visible || Math.abs(h - atual) < 0.01) return; atual = h; const y0 = 0.52 * k, Y = y0 + h, R = raio(Y) - 0.14, monte = Math.min(1.7, 0.36 * h);
      for (let i = 0; i < N; i++) for (let j = 0; j <= SEG; j++) {
        const a = j / SEG * Math.PI * 2, n = (i * (SEG + 1) + j) * 3; let r, y;
        if (i < PAR) { y = y0 + h * i / (PAR - 1); r = raio(y) - 0.14; } else { const t = 1 - (i - PAR + 1) / (TOPO + 1); r = i === N - 1 ? 0 : R * t; const q = r / R; y = Y + monte * (1 - q * q) + Math.min(0.35, h * 0.2) * (1 - q * q * 0.9) * (0.5 * Math.sin(a * 3 + 0.6) * q + 0.4 * Math.cos(a * 5 - 1.2) * q + 0.35 * Math.sin(r * 0.9 + a)); }
        pos[n] = Math.cos(a) * r; pos[n + 1] = y; pos[n + 2] = Math.sin(a) * r; const u = (i * (SEG + 1) + j) * 2; uv[u] = pos[n] / 16; uv[u + 1] = pos[n + 2] / 16 + (i < PAR ? y * 0.1 : 0);
      }
      geo.attributes.position.needsUpdate = geo.attributes.uv.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); geo.computeBoundingBox();
    } };
  };

  // ---- Concha metálica curva em aço inox compartilhada (amostragem, tatil, umidade)
  REC.concha = function (ctx, g, opt) {
    const T = ctx.T, M = ctx.M, K = ctx.K, put = ctx.put;
    const o = opt || {};
    const sc = o.scale || 1;
    const wrap = sc === 1 ? g : new T.Group();
    if (sc !== 1) { wrap.scale.setScalar(sc); g.add(wrap); }
    const SC = { x0: -5.2, x1: 8.2, r: 3.7, w: 7.4 };
    const scM = M.inoxD || M.steel;
    const scGeo = new T.CylinderGeometry(SC.r, SC.r, SC.x1 - SC.x0, 26, 1, true, -Math.PI * 0.08, Math.PI * 1.16);
    scGeo.rotateZ(-Math.PI / 2);
    const spPos = scGeo.attributes.position;
    for (let i = 0; i < spPos.count; i++) {
      const vx = spPos.getX(i), vy = spPos.getY(i);
      if (vx > 0 && vy > -SC.r * 0.65) {
        const k = Math.max(0, (vy + SC.r * 0.65) / (SC.r * 1.5));
        spPos.setX(i, vx - k * 5.2);
      }
    }
    scGeo.computeVertexNormals();
    const scBody = new T.Mesh(scGeo, scM);
    scBody.position.set((SC.x0 + SC.x1) / 2, SC.r, 0);
    if (put) put(wrap, scBody); else wrap.add(scBody);
    const backCap = new T.Mesh(new T.CircleGeometry(SC.r, 24, -Math.PI * 1.08, Math.PI * 1.16), scM);
    backCap.rotation.y = -Math.PI / 2; backCap.position.set(SC.x0 - 0.04, SC.r, 0);
    if (put) put(wrap, backCap); else wrap.add(backCap);
    K.rod(wrap, [SC.x0 - 0.06, 0, 3.0], [SC.x0 - 1.5, 0, 3.25], 1.15, M.steelDark, 16);
    K.rod(wrap, [SC.x0 - 1.3, 0, 3.2], [SC.x0 - 10.8, 0, 4.5], 0.72, M.chrome, 18);
    K.sphere(wrap, SC.x0 - 10.9, 0, 4.52, 0.73, M.chrome);
    const hangR = new T.Mesh(new T.TorusGeometry(0.85, 0.16, 8, 18), M.chrome);
    hangR.position.set(SC.x0 - 11.9, 4.65, 0);
    if (put) put(wrap, hangR, false); else wrap.add(hangR);

    const coM = o.soilMat || new T.MeshLambertMaterial({ color: 0x8b5a3c });
    const coSoilGeo = new T.SphereGeometry(1, 22, 14);
    const csPos = coSoilGeo.attributes.position;
    const rIn = SC.r - 0.68;
    const rCurve = SC.r - 0.55;
    for (let i = 0; i < csPos.count; i++) {
      const ux = csPos.getX(i), uy = csPos.getY(i), uz = csPos.getZ(i);
      const x = -0.95 + ux * 3.55;
      const zScale = rIn * (0.86 - 0.16 * Math.max(0, ux));
      const z = uz * zScale;
      const yFloor = SC.r - Math.sqrt(Math.max(0.04, rCurve * rCurve - z * z)) + 0.45;
      let y;
      if (uy < 0) {
        y = yFloor + (1 + uy) * 0.08;
      } else {
        const archX = Math.sqrt(Math.max(0.02, 1 - 0.78 * ux * ux));
        const archZ = Math.max(0.06, 1 - 0.58 * (z / rIn) * (z / rIn));
        const lump = 0.10 * Math.sin(ux * 7.5 + uz * 5.2) * Math.cos(ux * 4.1 - uz * 6.3);
        y = yFloor + Math.max(0.05, uy * 2.75 * archX * archZ + lump * uy);
      }
      csPos.setXYZ(i, x, y, z);
    }
    coSoilGeo.computeVertexNormals();
    const coSoil = new T.Mesh(coSoilGeo, coM);
    coSoil.name = 'concha_solo';
    coSoil.visible = !!o.filled;
    coSoil.userData.semGhost = true;
    wrap.add(coSoil);
    return { soil: coSoil, soilMat: coM };
  };

  // ---- Espátula refinada em aço inox com cabo de madeira clara natural (2 talas rebitadas em espiga completa)
  // Usada tanto nos ensaios interativos (umidade, etc.) quanto no world.js (caracterizacao, proctor, etc.).
  REC.espatula = function (ctx, p, opt) {
    const T = ctx.T, o = opt || {};
    const sc = o.scale || 1;
    const g = new T.Group();
    if (o.x !== undefined || o.y !== undefined || o.z !== undefined) {
      g.position.set(o.x || 0, o.z || 0, o.y || 0);
    }
    if (o.rotY) g.rotation.y = o.rotY;
    if (sc !== 1) g.scale.setScalar(sc);
    p.add(g);

    const M = ctx.M || {};
    const espM = o.bladeMat || M.inoxD || M.steel || new T.MeshStandardMaterial({ color: 0xd0d7dc, roughness: 0.25, metalness: 0.78 });
    const chromeM = M.chrome || new T.MeshStandardMaterial({ color: 0xe2e8ec, roughness: 0.18, metalness: 0.85 });
    const wTex = getWoodTex(T);
    const caboM = o.handleMat || new T.MeshPhongMaterial({
      color: 0xe4bc82, map: wTex || null, shininess: 28, specular: 0x6b4f2b
    });

    // lâmina reta em aço inox com ponta semicircular arredondada + espiga interna atravessando o cabo
    const sh = new T.Shape();
    sh.moveTo(8.6, -0.68); sh.lineTo(-7.2, -0.88);
    sh.absarc(-7.2, 0, 0.88, -Math.PI / 2, Math.PI / 2, true);
    sh.lineTo(8.6, 0.68); sh.lineTo(8.6, -0.68);
    const bl = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 }), espM);
    bl.rotation.x = -Math.PI / 2; bl.position.y = 0.60;
    addMesh(g, bl, ctx);

    // duas talas planas chanfradas de madeira clara (superior e inferior) deixando a espiga metálica aparente na fenda lateral
    const hSh = new T.Shape();
    hSh.moveTo(1.2, -0.92); hSh.lineTo(8.4, -0.96);
    hSh.absarc(8.4, 0, 0.96, -Math.PI / 2, Math.PI / 2, false);
    hSh.lineTo(1.2, 0.92); hSh.lineTo(1.2, -0.92);
    const scaleGeo = new T.ExtrudeGeometry(hSh, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.10, bevelSize: 0.10, bevelSegments: 2 });
    scaleGeo.rotateX(-Math.PI / 2);
    const topScale = new T.Mesh(scaleGeo, caboM); topScale.position.y = 0.80; addMesh(g, topScale, ctx);
    const botScale = new T.Mesh(scaleGeo, caboM); botScale.position.y = 0.14; addMesh(g, botScale, ctx);

    // dois rebites metálicos prateados embutidos nas duas faces
    const rivGeo = new T.CylinderGeometry(0.22, 0.22, 0.08, 12);
    [3.4, 6.6].forEach(function (rx) {
      const r1 = new T.Mesh(rivGeo, chromeM); r1.position.set(rx, 1.24, 0); addMesh(g, r1, ctx, false);
      const r2 = new T.Mesh(rivGeo, chromeM); r2.position.set(rx, 0.04, 0); addMesh(g, r2, ctx, false);
    });
    return g;
  };

  // o perfil da cápsula de alumínio, um só em todo o laboratório
  const PERFIL_CAPSULA = [[0.01, 0.08], [2.1, 0.08], [2.35, 0], [2.78, 0], [3.02, 0.18], [3.1, 0.55], [3.1, 3.42], [3.28, 3.62], [3.26, 3.86], [3.04, 3.92], [2.92, 3.72], [2.88, 3.4], [2.88, 0.42], [2.6, 0.36], [0.01, 0.36]];
  // ---- Cápsula de alumínio refinada (borda enrolada + fundo rebaixado + solo abobadado opcional)
  REC.capsula = function (ctx, p, opt) {
    const T = ctx.T, o = opt || {};
    const sc = o.scale || 1;
    const g = new T.Group();
    if (o.x !== undefined || o.y !== undefined || o.z !== undefined) {
      g.position.set(o.x || 0, o.z || 0, o.y || 0);
    }
    if (sc !== 1) g.scale.setScalar(sc);
    p.add(g);

    const M = ctx.M || {};
    const aluM = o.mat || M.aluD || M.steel || new T.MeshStandardMaterial({
      color: 0xdce2e6, roughness: 0.34, metalness: 0.72, side: T.DoubleSide
    });
    addMesh(g, new T.Mesh(new T.LatheGeometry(PERFIL_CAPSULA.map(function (q) { return new T.Vector2(q[0], q[1]); }), 44), aluM), ctx);
    if (o.soil !== false) {
      const sMat = o.soilMat || ctx.soilMat || new T.MeshLambertMaterial({ color: 0x8b5a3c });
      addMesh(g, new T.Mesh(new T.LatheGeometry([[0.01, 0.36], [2.84, 0.36], [2.84, 1.9], [2.2, 2.35], [1.1, 2.6], [0.01, 2.7]].map(function (q) { return new T.Vector2(q[0], q[1]); }), 28), sMat), ctx, false);
    }
    return g;
  };

  // ---- Cápsula numerada dos ensaios (1 e 4): a mesma peça, com o número virado para a pessoa
  REC.capsulaNumerada = function (ctx, g, opt) {
    const T = ctx.T, MT = ctx.MT, o = opt || {};
    ctx.lathe(g, PERFIL_CAPSULA, ctx.M.aluD, 0, 0, 0, 44);
    const tex = MT.draw(512, 96, function (q, W, H) {
      q.fillStyle = '#eef2f6'; q.fillRect(0, 0, W, H);
      q.fillStyle = '#24303c'; q.fillRect(0, 0, W, 6); q.fillRect(0, H - 6, W, 6);
      q.fillStyle = '#111827'; q.font = '800 62px Arial, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle';
      // o meio da faixa é a frente da cápsula; a emenda (0 e W) é a parte de trás
      [0, 0.5, 1].forEach(function (u) { q.fillText(o.label || 'C-1', W * u, H / 2 + 2); });
    });
    tex.anisotropy = 4;
    const band = new T.Mesh(new T.CylinderGeometry(3.14, 3.14, 2.0, 44, 1, true, Math.PI, Math.PI * 2),
      new T.MeshPhongMaterial({ map: tex, shininess: 48, specular: MT.col('#c4cacf') }));
    band.position.y = 1.95; g.add(band);
    const s = new T.Mesh(new T.CylinderGeometry(2.8, 2.6, 1, 24).translate(0, 0.5, 0), o.soilMat);
    s.position.y = 0.4; s.scale.y = 0.05; s.visible = false; g.add(s);
    return { g: g, soil: s };
  };

  // ---- Proveta graduada refinada em borossilicato (base hexagonal + bico vertedor + escala mL)
  // Devolve { g, liq } para permitir animar o nível de água (ex.: permeâmetro).
  REC.proveta = function (ctx, p, opt) {
    const T = ctx.T, o = opt || {};
    const h = o.h || 24, r = o.r || 2.3, nivel = o.nivel !== undefined ? o.nivel : 0.55;
    const g = new T.Group();
    if (o.x !== undefined || o.y !== undefined || o.z !== undefined) {
      g.position.set(o.x || 0, o.z || 0, o.y || 0);
    }
    p.add(g);

    // o mesmo vidro e a mesma graduação das provetas da sedimentação
    root.EduSolosModels.sedimentacao.corpoProveta({ T: T }, g, { R: r * 0.9, H: h + 0.9, y0: 0.9, vcm: 250 / (h * 0.86), pe: [r * 1.45, r * 1.6, 0.6] });
    const waterM = o.waterMat || ctx.waterSolid || new T.MeshLambertMaterial({ color: 0x6cb8d8, transparent: true, opacity: 0.72 });

    // coluna de líquido interna (escalável em Y)
    const liqGeo = new T.CylinderGeometry(r * 0.88, r * 0.88, Math.max(0.1, h * nivel), 20);
    liqGeo.translate(0, Math.max(0.1, h * nivel) / 2, 0);
    const liq = new T.Mesh(liqGeo, waterM);
    liq.position.y = 0.9;
    addMesh(g, liq, ctx, false);

    return { g: g, liq: liq };
  };

  // ---- Cronômetro digital de bancada refinado (carcaça ergonômica + botões metálicos + visor LCD)
  REC.cronometro = function (ctx, p, opt) {
    const T = ctx.T, o = opt || {};
    const txt = o.txt || '01:24';
    const g = new T.Group();
    if (o.x !== undefined || o.y !== undefined || o.z !== undefined) {
      g.position.set(o.x || 0, o.z || 0, o.y || 0);
    }
    p.add(g);

    const yellowM = new T.MeshLambertMaterial({ color: 0xf5b82e });
    const darkM = new T.MeshLambertMaterial({ color: 0x1e262d });
    const chromeM = (ctx.M && ctx.M.chrome) || new T.MeshStandardMaterial({ color: 0xc8d0d6, roughness: 0.28, metalness: 0.78 });

    // corpo principal chanfrado (forma arredondada)
    const sh = new T.Shape();
    const hw = 3.5, hh = 4.0, rr = 1.1;
    sh.moveTo(-hw + rr, -hh); sh.lineTo(hw - rr, -hh); sh.quadraticCurveTo(hw, -hh, hw, -hh + rr);
    sh.lineTo(hw, hh - rr); sh.quadraticCurveTo(hw, hh, hw - rr, hh);
    sh.lineTo(-hw + rr, hh); sh.quadraticCurveTo(-hw, hh, -hw, hh - rr);
    sh.lineTo(-hw, -hh + rr); sh.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
    const bodyGeo = new T.ExtrudeGeometry(sh, { depth: 2.2, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.3, bevelSegments: 2 });
    bodyGeo.translate(0, 0, -1.1);
    const body = new T.Mesh(bodyGeo, yellowM);
    body.position.y = 4.3;
    addMesh(g, body, ctx);

    // moldura frontal preta + botões inferiores decorativos
    const bezel = new T.Mesh(new T.BoxGeometry(5.8, 4.4, 0.35), darkM);
    bezel.position.set(0, 4.8, 1.42);
    addMesh(g, bezel, ctx, false);

    // visor LCD
    if (ctx.display) {
      ctx.display(g, -2.55, 2.55, 1.62, 3.2, 6.4, txt, '#7dffb0');
    } else if (typeof document !== 'undefined') {
      const cv = document.createElement('canvas'); cv.width = 160; cv.height = 80;
      const c = cv.getContext('2d');
      if (c) {
        c.fillStyle = '#0f1c18'; c.fillRect(0, 0, 160, 80);
        c.fillStyle = '#7dffb0'; c.font = 'bold 42px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(txt, 80, 42);
        const tx = new T.CanvasTexture(cv);
        if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
        const lcd = new T.Mesh(new T.PlaneGeometry(5.1, 3.2), new T.MeshBasicMaterial({ map: tx }));
        lcd.position.set(0, 4.8, 1.62);
        g.add(lcd);
      }
    }

    // 3 botões superiores (coroa central + start/stop esquerdo + reset direito)
    const crown = new T.Mesh(new T.CylinderGeometry(0.58, 0.58, 1.0, 14), chromeM);
    crown.position.set(0, 8.95, 0);
    addMesh(g, crown, ctx, false);
    [-1, 1].forEach(function (sd) {
      const btn = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 0.85, 12), chromeM);
      btn.position.set(sd * 2.4, 8.55, 0);
      btn.rotation.z = -sd * 0.42;
      addMesh(g, btn, ctx, false);
    });
    const ring = new T.Mesh(new T.TorusGeometry(0.72, 0.13, 8, 16), chromeM);
    ring.position.set(0, 9.75, 0);
    addMesh(g, ring, ctx, false);
    return g;
  };

  // ---- Pisseta de água destilada (500 mL, LDPE translúcido, sifão interno, impressão + socket_bico)
  let _pisPrintTex = null;
  function getPissetaPrintTex(T) {
    if (_pisPrintTex) return _pisPrintTex;
    if (typeof document === 'undefined' || !document.createElement) return null;
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320;
    const qx = cv.getContext('2d');
    if (!qx) return null;
    qx.clearRect(0, 0, 512, 320);
    qx.fillStyle = '#193b9e'; qx.textAlign = 'center'; qx.textBaseline = 'middle';
    qx.font = 'bold 34px sans-serif'; qx.fillText('ÁGUA', 128, 92);
    qx.font = 'bold 28px sans-serif'; qx.fillText('DESTILADA', 128, 128);
    qx.strokeStyle = '#193b9e'; qx.lineWidth = 3;
    qx.beginPath(); qx.moveTo(46, 150); qx.lineTo(210, 150); qx.stroke();
    qx.font = 'bold 26px sans-serif'; qx.fillText('H₂O  ·  500 mL', 128, 178);
    qx.save(); qx.translate(128, 232); qx.rotate(Math.PI / 4);
    qx.strokeStyle = '#193b9e'; qx.lineWidth = 3; qx.strokeRect(-22, -22, 44, 44);
    qx.fillStyle = 'rgba(30,90,210,0.85)'; qx.fillRect(-20, -20, 20, 20);
    qx.fillStyle = 'rgba(215,50,40,0.85)'; qx.fillRect(0, -20, 20, 20);
    qx.fillStyle = 'rgba(235,190,30,0.85)'; qx.fillRect(0, 0, 20, 20);
    qx.fillStyle = 'rgba(255,255,255,0.9)'; qx.fillRect(-20, 0, 20, 20);
    qx.restore();
    [320, 440].forEach(function (cx) {
      qx.strokeStyle = '#193b9e'; qx.fillStyle = '#193b9e'; qx.textAlign = 'left'; qx.font = 'bold 17px sans-serif';
      qx.lineWidth = 2.5; qx.beginPath(); qx.moveTo(cx, 38); qx.lineTo(cx, 286); qx.stroke();
      for (let m = 1; m <= 10; m++) {
        const yy = 286 - m * 24, major = (m % 2 === 0);
        qx.lineWidth = major ? 2.8 : 1.6;
        qx.beginPath(); qx.moveTo(cx, yy); qx.lineTo(cx + (major ? 26 : 14), yy); qx.stroke();
        if (major) qx.fillText((m * 50) + ' mL', cx + 30, yy + 1);
      }
    });
    const tx = new T.CanvasTexture(cv);
    if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
    tx.userData = { shared: true };
    _pisPrintTex = tx;
    return tx;
  }

  REC.pisseta = function (ctx, g, opt) {
    const o = opt || {};
    const T = ctx.T, MT = ctx.MT || (root.EduSolosMats ? root.EduSolosMats(T) : null);
    const col = function (h) { return MT ? MT.col(h) : h; };
    const segs = o.segs || 36;
    const PB = new T.MeshPhongMaterial({ color: col('#1f44b8'), shininess: 85, specular: col('#8aa8ff') });
    const PBD = new T.MeshPhongMaterial({ color: col('#173494'), shininess: 65 });
    const pisWaterM = new T.MeshPhongMaterial({ color: col('#a8dcf5'), transparent: true, opacity: 0.52, shininess: 140, specular: col('#ffffff'), depthWrite: false });
    const pisWaterTopM = new T.MeshPhongMaterial({ color: col('#cceeff'), transparent: true, opacity: 0.65, shininess: 160, specular: col('#ffffff'), depthWrite: false });

    const pisWater = new T.Mesh(new T.CylinderGeometry(3.55, 3.55, 8.2, Math.min(28, segs)), pisWaterM);
    pisWater.position.set(0, 0.35 + 4.1, 0); pisWater.castShadow = false; pisWater.renderOrder = 1; g.add(pisWater);
    const pisMen = new T.Mesh(new T.CircleGeometry(3.55, Math.min(28, segs)), pisWaterTopM);
    pisMen.rotation.x = -Math.PI / 2; pisMen.position.y = 8.56; pisMen.renderOrder = 2; g.add(pisMen);

    const dipC = new T.CatmullRomCurve3([new T.Vector3(0, 15.2, 0), new T.Vector3(0.05, 9.5, 0.05), new T.Vector3(0.45, 3.5, 0.35), new T.Vector3(1.4, 0.55, 0.9)]);
    const dipM = new T.MeshPhongMaterial({ color: col('#e4eef5'), transparent: true, opacity: 0.62, shininess: 60 });
    const dipMesh = new T.Mesh(new T.TubeGeometry(dipC, 20, 0.24, 8), dipM);
    dipMesh.castShadow = false; dipMesh.renderOrder = 2; g.add(dipMesh);

    const pisBodyM = new T.MeshPhongMaterial({ color: col('#f2f6fa'), transparent: true, opacity: 0.40, shininess: 95, specular: col('#ffffff'), depthWrite: false, side: T.DoubleSide });
    const bodyPts = [
      [0.01, 0.12], [2.8, 0.12], [3.35, 0], [3.72, 0.32], [3.84, 1.05], [3.84, 11.4],
      [3.65, 12.6], [3.02, 13.6], [2.22, 14.2], [2.05, 14.45], [2.05, 15.1]
    ].map(function (q) { return new T.Vector2(q[0], q[1]); });
    const pisBody = new T.Mesh(new T.LatheGeometry(bodyPts, segs), pisBodyM);
    pisBody.castShadow = false; pisBody.renderOrder = 3; g.add(pisBody);

    const pTex = getPissetaPrintTex(T);
    if (pTex) {
      const pisPrintM = new T.MeshBasicMaterial({ map: pTex, transparent: true, depthWrite: false, side: T.DoubleSide });
      const pisPrint = new T.Mesh(new T.CylinderGeometry(3.88, 3.88, 9.6, segs, 1, true), pisPrintM);
      pisPrint.position.set(0, 6.2, 0); pisPrint.renderOrder = 4; g.add(pisPrint);
    }

    const cap = new T.Mesh(new T.CylinderGeometry(2.42, 2.42, 2.35, 24), PB);
    cap.position.set(0, 14.85 + 1.175, 0); addMesh(g, cap, ctx);
    const pisRibGeo = new T.CylinderGeometry(0.11, 0.11, 2.0, 6);
    if (T.InstancedMesh) {
      const im = new T.InstancedMesh(pisRibGeo, PBD, 16), mx = new T.Matrix4();
      im.position.y = 16.02;
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; mx.makeTranslation(Math.cos(a) * 2.43, 0, Math.sin(a) * 2.43); im.setMatrixAt(i, mx); }
      im.instanceMatrix.needsUpdate = true; im.castShadow = false; g.add(im);
    } else {
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const rib = new T.Mesh(pisRibGeo, PBD); rib.position.set(Math.cos(a) * 2.43, 16.02, Math.sin(a) * 2.43); g.add(rib); }
    }
    const neck = new T.Mesh(new T.CylinderGeometry(1.65, 1.65, 0.55, 20), PB);
    neck.position.set(0, 17.2 + 0.275, 0); addMesh(g, neck, ctx);
    const nz = new T.CatmullRomCurve3([[0, 0, 17.4], [0, 0, 21.2], [0.4, 0, 22.8], [1.8, 0, 23.9], [4.4, 0, 24.3], [7.2, 0, 24.0]].map(function (q) { return new T.Vector3(q[0], q[2], q[1]); }));
    addMesh(g, new T.Mesh(new T.TubeGeometry(nz, 28, 0.40, 10), PB), ctx);
    const nzTip = new T.Mesh(new T.ConeGeometry(0.40, 1.1, 10), PB);
    nzTip.rotation.z = -Math.PI / 2 - 0.12; nzTip.position.set(7.65, 23.92, 0); addMesh(g, nzTip, ctx);

    const sockBico = new T.Object3D();
    sockBico.name = 'socket_bico';
    sockBico.userData = { socket: 'bico' };
    sockBico.position.set(8.18, 23.86, 0); sockBico.userData.dir = [0.993, -0.12, 0];   // na ponta do cone, para onde ele aponta
    g.add(sockBico);
    return { g: g, sockets: { bico: sockBico } };
  };

  // ---- Frasco de álcool etílico (1000 mL, HDPE translúcido, tampa vermelha articulável + socket_bico)
  let _alcLabTex = null;
  function getAlcoolLabTex(T) {
    if (_alcLabTex) return _alcLabTex;
    if (typeof document === 'undefined' || !document.createElement) return null;
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
    const ac = cv.getContext('2d');
    if (!ac) return null;
    ac.clearRect(0, 0, 512, 256);
    ac.fillStyle = 'rgba(255,255,255,0.92)'; ac.fillRect(24, 24, 240, 208);
    ac.strokeStyle = '#c0392b'; ac.lineWidth = 4; ac.strokeRect(28, 28, 232, 200);
    ac.fillStyle = '#c0392b'; ac.fillRect(28, 28, 232, 46);
    ac.fillStyle = '#ffffff'; ac.textAlign = 'center'; ac.textBaseline = 'middle';
    ac.font = 'bold 24px sans-serif'; ac.fillText('ÁLCOOL ETÍLICO', 144, 52);
    ac.fillStyle = '#222a30'; ac.font = 'bold 22px sans-serif'; ac.fillText('92,8° INPM', 144, 106);
    ac.font = '16px sans-serif'; ac.fillText('HIDRATADO · 1000 mL', 144, 136);
    ac.save(); ac.translate(144, 186); ac.rotate(Math.PI / 4);
    ac.fillStyle = '#d93829'; ac.fillRect(-18, -18, 36, 36);
    ac.strokeStyle = '#ffffff'; ac.lineWidth = 2; ac.strokeRect(-14, -14, 28, 28);
    ac.restore();
    ac.strokeStyle = '#8b2d23'; ac.fillStyle = '#8b2d23'; ac.textAlign = 'left'; ac.font = 'bold 14px sans-serif';
    ac.lineWidth = 2; ac.beginPath(); ac.moveTo(350, 36); ac.lineTo(350, 224); ac.stroke();
    for (let m = 1; m <= 4; m++) {
      const yy = 224 - m * 44;
      ac.beginPath(); ac.moveTo(350, yy); ac.lineTo(374, yy); ac.stroke();
      ac.fillText((m * 250) + ' mL', 380, yy + 4);
    }
    const tx = new T.CanvasTexture(cv);
    if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
    tx.userData = { shared: true };
    _alcLabTex = tx;
    return tx;
  }

  REC.frascoAlcool = function (ctx, g, opt) {
    const o = opt || {};
    const T = ctx.T, MT = ctx.MT || (root.EduSolosMats ? root.EduSolosMats(T) : null);
    const col = function (h) { return MT ? MT.col(h) : h; };
    const segs = o.segs || 36;
    const alLiqM = new T.MeshPhongMaterial({ color: col('#d8ecfa'), transparent: true, opacity: 0.45, shininess: 130, depthWrite: false });
    const alLiq = new T.Mesh(new T.CylinderGeometry(3.35, 3.35, 7.6, Math.min(28, segs)), alLiqM);
    alLiq.position.set(0, 0.35 + 3.8, 0); alLiq.castShadow = false; alLiq.renderOrder = 1; g.add(alLiq);

    const alPl = new T.MeshPhongMaterial({ color: col('#f2f5f8'), transparent: true, opacity: 0.62, shininess: 80, specular: col('#ffffff'), depthWrite: false, side: T.DoubleSide });
    const pts = [
      [0.01, 0.1], [2.9, 0.1], [3.35, 0], [3.62, 0.4], [3.62, 10.4],
      [3.42, 11.4], [2.5, 12.7], [1.72, 13.15], [1.62, 13.4], [1.62, 14.4]
    ].map(function (q) { return new T.Vector2(q[0], q[1]); });
    const alBody = new T.Mesh(new T.LatheGeometry(pts, segs), alPl);
    alBody.castShadow = false; alBody.renderOrder = 2; g.add(alBody);

    const alTex = getAlcoolLabTex(T);
    if (alTex) {
      // rótulo frontal em u=0.05..0.52 (centro ~0.281); em CylinderGeometry u=0.5 aponta para +Z
      const alLabMesh = new T.Mesh(new T.CylinderGeometry(3.66, 3.66, 7.6, segs, 1, true), new T.MeshBasicMaterial({ map: alTex, transparent: true, depthWrite: false, side: T.FrontSide }));
      alLabMesh.position.y = 5.6; alLabMesh.rotation.y = (0.5 - 0.281) * Math.PI * 2; alLabMesh.renderOrder = 3; g.add(alLabMesh);
    }

    const alCap = new T.Group(); alCap.name = 'tampa'; alCap.position.y = 14.0; g.add(alCap);
    const alCapM = new T.MeshPhongMaterial({ color: col('#d93829'), shininess: 80, specular: col('#ff9c90') });
    const alRibM = new T.MeshPhongMaterial({ color: col('#b0281c'), shininess: 60 });
    const c1 = new T.Mesh(new T.CylinderGeometry(1.88, 1.88, 0.36, 24), alRibM); c1.position.y = 0.18; addMesh(alCap, c1, ctx);
    const c2 = new T.Mesh(new T.CylinderGeometry(1.78, 1.78, 1.52, 24), alCapM); c2.position.y = 0.38 + 0.76; addMesh(alCap, c2, ctx);
    const alRibGeo = new T.CylinderGeometry(0.09, 0.09, 1.38, 6);
    if (T.InstancedMesh) {
      const im = new T.InstancedMesh(alRibGeo, alRibM, 16), mx = new T.Matrix4();
      im.position.y = 1.12;
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; mx.makeTranslation(Math.cos(a) * 1.79, 0, Math.sin(a) * 1.79); im.setMatrixAt(i, mx); }
      im.instanceMatrix.needsUpdate = true; im.castShadow = false; alCap.add(im);
    } else {
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; const r = new T.Mesh(alRibGeo, alRibM); r.position.set(Math.cos(a) * 1.79, 1.12, Math.sin(a) * 1.79); alCap.add(r); }
    }

    const sockBico = new T.Object3D();
    sockBico.name = 'socket_bico';
    sockBico.userData = { socket: 'bico' };
    sockBico.position.set(1.6, 14.4, 0);
    g.add(sockBico);
    return { g: g, capG: alCap, parts: { tampa: alCap }, sockets: { bico: sockBico } };
  };

  // ---- Almofariz de porcelana branca + Mão de gral (borracha/madeira ou porcelana)
  REC.almofariz = function (ctx, g, opt) {
    const o = opt || {};
    const T = ctx.T, M = ctx.M || {};
    const segs = o.segs || 48;
    const pts = [
      [0, 0], [6.6, 0], [7.2, 0.4], [7.4, 1.4], [8.6, 2.2], [11.4, 4.6], [13.1, 7.6], [13.7, 10.2], [13.6, 10.9], [13.1, 11.2],
      [12.5, 11.0], [12.0, 10.4], [11.1, 7.8], [9.3, 4.8], [6.3, 2.4], [3.0, 1.7], [0, 1.6]
    ].map(function (q) { return new T.Vector2(q[0], q[1]); });
    const mesh = new T.Mesh(new T.LatheGeometry(pts, segs), o.mat || M.porc || new T.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.2 }));
    addMesh(g, mesh, ctx);
    const sockBoca = new T.Object3D();
    sockBoca.name = 'socket_boca';
    sockBoca.userData = { socket: 'boca' };
    sockBoca.position.set(13.5, 11.0, 0);
    g.add(sockBoca);
    return { g: g, sockets: { boca: sockBoca } };
  };

  REC.maoGral = function (ctx, g, opt) {
    const o = opt || {};
    const T = ctx.T, M = ctx.M || {};
    const rubber = o.rubber !== false;
    const inner = new T.Group();
    if (rubber) {
      const p1 = [[0, -6], [1.6, -5.8], [2.6, -5], [3, -3.6], [2.9, -2], [2.3, -0.9], [1.5, -0.4], [0, -0.4]].map(function (q) { return new T.Vector2(q[0], q[1]); });
      addMesh(inner, new T.Mesh(new T.LatheGeometry(p1, 32), M.rubber || new T.MeshLambertMaterial({ color: 0x2b2f33 })), ctx);
      const col = new T.Mesh(new T.CylinderGeometry(1.45, 1.45, 1.2, 20), M.chrome || M.steel || new T.MeshStandardMaterial({ color: 0xe6ebee, metalness: 0.8, roughness: 0.2 }));
      col.position.y = 0; addMesh(inner, col, ctx);
      const p2 = [[0, 0.5], [1.35, 0.5], [1.25, 6], [1.05, 15], [1.2, 17.2], [1.7, 18.6], [1.6, 20], [0.8, 20.7], [0, 20.8]].map(function (q) { return new T.Vector2(q[0], q[1]); });
      addMesh(inner, new T.Mesh(new T.LatheGeometry(p2, 24), M.wood || new T.MeshLambertMaterial({ color: 0xa7683a })), ctx);
    } else {
      const pp = [
        [0, -6.0], [1.5, -5.85], [2.55, -5.1], [3.05, -3.7], [2.95, -2.1], [2.35, -0.9],
        [1.6, 0.4], [1.32, 3.5], [1.22, 8.5], [1.18, 13.5], [1.38, 16.5],
        [1.82, 18.4], [1.76, 19.7], [1.15, 20.55], [0, 20.8]
      ].map(function (q) { return new T.Vector2(q[0], q[1]); });
      addMesh(inner, new T.Mesh(new T.LatheGeometry(pp, 36), M.porc || new T.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.2 })), ctx);
    }
    if (o.lie) {
      inner.rotation.z = -Math.PI / 2;
      inner.position.set(-7.4, 3.0, 0);
    } else if (o.upright) {
      inner.position.y = 6.0;
    }
    g.add(inner);
    return { g: g, inner: inner };
  };

  // ---- Bandeja metálica parametrizada (grande, pequena, pesagem) com bordas dobradas, alças e camada de solo opcional
// chapa: { w, d, h, piso (espessura do fundo), r (raio do canto), t, aba, mat }, com o centro em 0 e a base em y = 0. É a bandeja de todo o laboratório
  REC.chapa = function (ctx, g, o) {
    const T = ctx.T, a = o.w / 2, b = o.d / 2, H = o.h, pi = o.piso || 0.4, t = o.t || 0.3, r = Math.max(0.6, Math.min(o.r || 2, a * 0.4, b * 0.4)), ab = o.aba || (o.w > 40 ? 0.34 : 0.24), sg = o.w > 40 ? 10 : 7;
    const ret = function (s, x, y, q) { s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.quadraticCurveTo(x, -y, x, -y + q); s.lineTo(x, y - q); s.quadraticCurveTo(x, y, x - q, y); s.lineTo(-x + q, y); s.quadraticCurveTo(-x, y, -x, y - q); s.lineTo(-x, -y + q); s.quadraticCurveTo(-x, -y, -x + q, -y); return s; };
    const poe = function (geo, y) { const m = new T.Mesh(geo, o.mat); m.position.y = y; addMesh(g, m, ctx); return m; }, sobe = function (s, h) { const e = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: sg }); e.rotateX(-Math.PI / 2); return e; };
    poe(sobe(ret(new T.Shape(), a, b, r), pi), 0); const pa = ret(new T.Shape(), a, b, r); pa.holes.push(ret(new T.Path(), a - t, b - t, Math.max(0.3, r - t))); poe(sobe(pa, H - pi - ab * 0.5), pi);
    // borda enrolada
    const cv = new T.CurvePath(), v = function (x, z) { return new T.Vector3(x, H - ab, z); }; [[[-a + r, -b], [a - r, -b], [a, -b], [a, -b + r]], [[a, -b + r], [a, b - r], [a, b], [a - r, b]], [[a - r, b], [-a + r, b], [-a, b], [-a, b - r]], [[-a, b - r], [-a, -b + r], [-a, -b], [-a + r, -b]]].forEach(function (q) { cv.add(new T.LineCurve3(v(q[0][0], q[0][1]), v(q[1][0], q[1][1]))); cv.add(new T.QuadraticBezierCurve3(v(q[1][0], q[1][1]), v(q[2][0], q[2][1]), v(q[3][0], q[3][1]))); }); poe(new T.TubeGeometry(cv, o.w > 40 ? 110 : 64, ab, 7, true), 0);
  };
  // alça de arame, do lado s (−1 ou 1) de uma bandeja com meia largura x
  REC.alca = function (ctx, g, mat, s, x, y, l) { const T = ctx.T, k = l / 10, c = new T.CatmullRomCurve3([[0.05, y - 0.25, -5 * k], [2.2 * k, y, -4.4 * k], [2.6 * k, y + 0.1, 0], [2.2 * k, y, 4.4 * k], [0.05, y - 0.25, 5 * k]].map(function (q) { return new T.Vector3(s * (x + q[0]), q[1], q[2]); })), m = new T.Mesh(new T.TubeGeometry(c, 28, 0.3 + 0.12 * k, 9), mat); addMesh(g, m, ctx); return m; };

  REC.bandeja = function (ctx, g, opt) {
    const o = opt || {};
    const T = ctx.T, M = ctx.M || {}, K = ctx.K;
    const W = o.w || 66, D = o.d || 40, H = o.h || 6;
    const mat = o.mat || M.aluD || M.steel || new T.MeshStandardMaterial({ color: 0xb2bbc3, metalness: 0.84, roughness: 0.30 });
    const chrome = M.inoxD || M.chrome || mat;
    REC.chapa(ctx, g, { w: W, d: D, h: H, piso: 0.8, r: Math.min(2.4, D * 0.07), mat: mat });
    if (o.handles === 'side') [-1, 1].forEach(function (s) { REC.alca(ctx, g, chrome, s, W / 2, H * 0.72, 10); });
    else if (o.handles === 'front') { const a = new T.Group(); a.rotation.y = -Math.PI / 2; g.add(a); REC.alca(ctx, a, chrome, 1, D / 2, H * 0.68, 6); }
    let soil = null;
    if (o.soil) {
      const sm = o.soilMat || new T.MeshLambertMaterial({ color: 0xb37a4e });
      soil = new T.Mesh(new T.BoxGeometry(W - 2, 1, D - 2).translate(0, 0.5, 0), sm);
      soil.position.set(0, 0.8, 0);
      soil.scale.y = o.soilH || 0.04;
      soil.visible = o.soilH != null && o.soilH > 0.04;
      g.add(soil);
    }
    return { g: g, soil: soil, w: W, d: D, h: H };
  };

  // ---- Termômetro de vidro de laboratório (-10 a 110 °C) com escala esmaltada cacheada
  let _termScaleTex = null;
  function getTermScaleTex(T) {
    if (_termScaleTex) return _termScaleTex;
    if (typeof document === 'undefined' || !document.createElement) return null;
    const tCv = document.createElement('canvas'); tCv.width = 64; tCv.height = 512;
    const tc = tCv.getContext('2d');
    if (!tc) return null;
    tc.fillStyle = '#f8f9fa'; tc.fillRect(0, 0, 64, 512);
    tc.strokeStyle = '#1b2430'; tc.fillStyle = '#1b2430';
    tc.font = 'bold 13px sans-serif'; tc.textAlign = 'right';
    tc.fillText('°C', 56, 20);
    for (let i = 0; i <= 24; i++) {
      const yy = 486 - i * 18.5;
      const maj = (i % 4 === 0);
      tc.lineWidth = maj ? 2.5 : 1.3;
      tc.beginPath(); tc.moveTo(4, yy); tc.lineTo(maj ? 26 : 16, yy); tc.stroke();
      if (maj) tc.fillText(String(-10 + i * 5), 58, yy + 4);
    }
    const tx = new T.CanvasTexture(tCv);
    if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
    tx.userData = { shared: true };
    _termScaleTex = tx;
    return tx;
  }

  REC.termometro = function (ctx, p, opt) {
    const o = opt || {};
    const T = ctx.T;
    const tg = new T.Group();
    const x = o.x || 0, y = o.y || 0, z = o.z || 0;
    tg.position.set(x, z + (o.seated ? 0.151 : 0), y);
    const dir = new T.Vector3(2, 24, -1).normalize();
    tg.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir);
    p.add(tg);
    const redM = new T.MeshPhongMaterial({ color: 0xcc2418, shininess: 110, specular: 0xffb4a8 });
    const stemGlassM = new T.MeshPhongMaterial({ color: 0xdff4f2, transparent: true, opacity: 0.42, shininess: 155, specular: 0xffffff, depthWrite: false });
    const bulb = new T.Mesh(new T.CylinderGeometry(0.46, 0.42, 1.9, 16), redM); bulb.position.y = 1.25; tg.add(bulb);
    const bulbTip = new T.Mesh(new T.SphereGeometry(0.42, 14, 10), redM); bulbTip.position.y = 0.32; tg.add(bulbTip);
    const bulbTop = new T.Mesh(new T.SphereGeometry(0.46, 14, 10), redM); bulbTop.position.y = 2.2; tg.add(bulbTop);
    const cap = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 8.8, 10), redM); cap.position.set(0, 6.6, 0.08); cap.name = 'coluna'; tg.add(cap);
    const tTex = getTermScaleTex(T);
    const backStrip = new T.Mesh(new T.BoxGeometry(0.48, 19.6, 0.08), new T.MeshLambertMaterial({ color: tTex ? 0xffffff : 0xf8f9fa, map: tTex }));
    backStrip.position.set(0, 13.4, -0.06); tg.add(backStrip);
    const stem = new T.Mesh(new T.CylinderGeometry(0.48, 0.48, 22.2, 18), stemGlassM); stem.position.y = 13.3; stem.renderOrder = 3; tg.add(stem);
    const topCap = new T.Mesh(new T.SphereGeometry(0.48, 14, 10), stemGlassM); topCap.position.y = 24.4; topCap.renderOrder = 3; tg.add(topCap);
    const eye = new T.Mesh(new T.TorusGeometry(0.45, 0.12, 8, 16), stemGlassM); eye.position.y = 25.1; eye.renderOrder = 3; tg.add(eye);
    return tg;
  };

  // ---- Helpers para recipientes e amostras extraídos dos ensaios
  function roundRectShape(T, w, h, r) {
    const s = new T.Shape(), hw = w / 2, hh = h / 2;
    s.moveTo(-hw + r, -hh); s.lineTo(hw - r, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + r);
    s.lineTo(hw, hh - r); s.quadraticCurveTo(hw, hh, hw - r, hh);
    s.lineTo(-hw + r, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - r);
    s.lineTo(-hw, -hh + r); s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    return s;
  }

  function makeSoilMat(ctx, soilId, fallbackHex, darken) {
    const T = ctx.T, MT = ctx.MT;
    const prof = (root.EduSolosSoil && soilId) ? root.EduSolosSoil.get(soilId) : null;
    const hex = (prof && prof.cor) || fallbackHex || '#9c5b3f';
    const col = MT ? MT.col(hex) : new T.Color(hex);
    if (darken && darken < 1) col.multiplyScalar(darken);
    return new T.MeshLambertMaterial({ color: col });
  }

  let _silTex = null, _desPlateTex = null, _panoTex = null, _fogTex = null;
  function getSilicaTex(T) {
    if (_silTex) return _silTex;
    if (typeof document === 'undefined' || !document.createElement) return null;
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
    const q = cv.getContext('2d');
    if (!q) return null;
    q.fillStyle = '#3b6db3'; q.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 240; i++) {
      q.fillStyle = i % 3 === 0 ? '#5c93d9' : (i % 3 === 1 ? '#294f87' : '#7cb0ed');
      q.beginPath(); q.arc((i * 37) % 128, (i * 59) % 128, 2 + (i % 3), 0, 6.28); q.fill();
    }
    const tx = new T.CanvasTexture(cv);
    if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
    tx.userData = { shared: true };
    _silTex = tx;
    return tx;
  }

  function getDesPlateTex(T) {
    if (_desPlateTex) return _desPlateTex;
    if (typeof document === 'undefined' || !document.createElement) return null;
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
    const q = cv.getContext('2d');
    if (!q) return null;
    q.fillStyle = '#f6f4ef'; q.fillRect(0, 0, 256, 256);
    q.fillStyle = '#5a5854';
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
      const x = 32 + i * 32, y = 32 + j * 32;
      if (Math.hypot(x - 128, y - 128) < 102) { q.beginPath(); q.arc(x, y, 6.2, 0, 6.283); q.fill(); }
    }
    q.beginPath(); q.arc(128, 128, 12, 0, 6.283); q.fill();
    const tx = new T.CanvasTexture(cv);
    if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
    tx.userData = { shared: true };
    _desPlateTex = tx;
    return tx;
  }

  function getPanoTex(T) {
    if (_panoTex) return _panoTex;
    if (typeof document === 'undefined' || !document.createElement) return null;
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
    const pCtx = cv.getContext('2d');
    if (!pCtx) return null;
    pCtx.fillStyle = '#dce4ec'; pCtx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 4) {
      for (let x = 0; x < 128; x += 4) {
        pCtx.fillStyle = ((x + y) % 8 === 0) ? 'rgba(255,255,255,0.22)' : 'rgba(60,80,105,0.14)';
        pCtx.fillRect(x, y, 2, 2);
      }
    }
    pCtx.strokeStyle = 'rgba(255,255,255,0.35)'; pCtx.lineWidth = 2;
    if (pCtx.setLineDash) pCtx.setLineDash([4, 3]);
    pCtx.strokeRect(5, 5, 118, 118);
    const tx = new T.CanvasTexture(cv);
    if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
    tx.userData = { shared: true };
    _panoTex = tx;
    return tx;
  }

  function getFogTex(T) {
    if (_fogTex) return _fogTex;
    if (typeof document === 'undefined' || !document.createElement) return null;
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
    const g = cv.getContext('2d');
    if (!g) return null;
    g.clearRect(0, 0, 256, 256);
    const gr = g.createRadialGradient(128, 128, 10, 128, 128, 118);
    gr.addColorStop(0, 'rgba(242,250,255,0.92)');
    gr.addColorStop(0.55, 'rgba(232,245,252,0.68)');
    gr.addColorStop(0.88, 'rgba(225,242,250,0.22)');
    gr.addColorStop(1, 'rgba(225,242,250,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    let s = 913;
    const r0 = function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let i = 0; i < 140; i++) {
      const a = r0() * Math.PI * 2, d = Math.sqrt(r0()) * 107.5;
      const x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d;
      const rad = 1.2 + r0() * 3.2;
      g.fillStyle = 'rgba(255,255,255,' + (0.35 + r0() * 0.45).toFixed(2) + ')';
      g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
    }
    const tx = new T.CanvasTexture(cv);
    if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
    tx.userData = { shared: true };
    _fogTex = tx;
    return tx;
  }

  // ---- Dessecador de vidro borossilicato com flange esmerilhada, sílica gel azul e placa perfurada
  REC.dessecador = function (ctx, g, opt) {
    const o = opt || {};
    const T = ctx.T, MT = ctx.MT, K = ctx.K;
    const P = ctx.P || {};
    const lathe = ctx.lathe || P.lathe;
    const cyl = ctx.cyl || P.cyl;
    const dx = o.x || 0, dy = o.y || 0, dz = o.z || 0;
    const col = function (h) { return MT ? MT.col(h) : h; };
    const desGlass = new T.MeshPhysicalMaterial({ color: col('#eef8fc'), metalness: 0.04, roughness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.06, reflectivity: 0.9, transparent: true, opacity: 0.24, side: T.FrontSide, depthWrite: false });
    const desFrost = new T.MeshStandardMaterial({ color: col('#e4eef0'), metalness: 0.0, roughness: 0.65, transparent: true, opacity: 0.54 });
    lathe(g, [[0.01, 0], [7.2, 0], [8.1, 0.45], [8.8, 1.6], [9.1, 3.1], [10.4, 4.6], [10.75, 10.7], [12.7, 11.05], [12.7, 12.15], [10.35, 12.15], [10.1, 11.0], [10.05, 4.8], [8.45, 2.8], [7.6, 1.0], [0.01, 1.0]], desGlass, dx, dy, dz, 48);
    lathe(g, [[10.4, 12.16], [12.72, 12.16], [12.72, 12.3], [10.4, 12.3]], desFrost, dx, dy, dz, 48);
    const silTex = getSilicaTex(T);
    cyl(g, dx, dy, dz + 1.02, 7.8, 1.85, new T.MeshLambertMaterial({ color: silTex ? 0xffffff : 0x3b6db3, map: silTex || null }), 36);
    const plTex = getDesPlateTex(T);
    const plM = new T.MeshPhongMaterial({ color: plTex ? 0xffffff : 0xf6f4ef, shininess: 65, specular: col('#e6e4de'), map: plTex || null });
    cyl(g, dx, dy, dz + 4.6, 10.0, 0.65, plM, 44);
    const lid = K.pivot(g, dx, dy, dz + 12.3);
    lid.name = 'tampa_dessecador';
    lathe(lid, [[10.4, 0], [12.72, 0], [12.72, 0.85], [11.95, 1.35], [10.85, 3.3], [8.5, 5.5], [4.9, 6.95], [1.9, 7.4], [1.35, 7.9], [1.35, 8.75], [2.15, 9.45], [2.25, 10.2], [1.65, 10.9], [0.01, 11.15]], desGlass, 0, 0, 0, 48);
    return { g: g, lid: lid, parts: { tampa: lid } };
  };

  // ---- Bacia de alumínio com montinho de solo (úmido ou seco)
  REC.baciaComSolo = function (ctx, g, opt) {
    const o = opt || {};
    const P = ctx.P || {};
    const lathe = ctx.lathe || P.lathe;
    REC.bacia({ M: ctx.M, lathe: lathe }, g, { scale: o.scale || 0.72, segs: o.segs || 52 });
    const sm = o.soilMat || makeSoilMat(ctx, o.soilId || 'areia_argilosa', '#8b5a3c', o.wet ? 0.55 : 1);
    const k = (o.scale || 0.72) / 0.72;   // o monte acompanha o tamanho da bacia
    const heap = lathe(g, [[0.01, 0.45], [8.2, 0.45], [10.8, 3.6], [9.5, 4.4], [5.4, 5.05], [0.01, 5.25]].map(function (q) { return [Math.max(0.01, q[0] * k), q[1] * k]; }), sm, 0, 0, 0, 40);
    return { g: g, heap: heap, soilMat: sm };
  };

  // ---- Pegador (tenaz) de cápsulas: dois bracos cruzados, garras em arco na ponta (+x) e argolas no cabo.
  // abre(k): 0 fechado na cápsula, 1 aberto. A garra fecha em volta de (PEGA, 0,6)
  REC.PEGA = 13;
  REC.pegador = function (ctx, g) {
    const T = ctx.T, K = ctx.K, m = ctx.M.inoxD || ctx.M.steel, R = 3.62, bracos = [];
    [1, -1].forEach(function (k) {
      const a = new T.Group(); g.add(a); bracos.push(a);
      const y = 0.6 + k * 0.16;
      K.rod(a, [-11.6, k * 2.3, y], [0, 0, y], 0.34, m, 10);
      K.rod(a, [0, 0, y], [7.4, -k * 2.2, y], 0.34, m, 10);
      K.rod(a, [7.4, -k * 2.2, y], [REC.PEGA - R * 0.82, -k * R * 0.58, 0.6], 0.3, m, 10);
      const arg = new T.Mesh(new T.TorusGeometry(1.7, 0.3, 8, 22), m); arg.rotation.x = Math.PI / 2; arg.position.set(-13, y, k * 2.6); a.add(arg);
      const arco = new T.TorusGeometry(R, 0.26, 8, 24, Math.PI * 0.76); arco.rotateZ(Math.PI * 0.12); arco.rotateX(-k * Math.PI / 2); arco.scale(1, 2.2, 1);
      const j = new T.Mesh(arco, m); j.position.set(REC.PEGA, 0.6, 0); a.add(j);
    });
    const pino = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 1, 14), ctx.M.steelDark || m); pino.position.y = 0.6; g.add(pino);
    g.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
    return { g: g, abre: function (k) { bracos[0].rotation.y = 0.13 * k; bracos[1].rotation.y = -0.13 * k; } };
  };

  // ---- Grãos soltos sobre um disco (o que fica retido na peneira). set(q, tam): q de 0 a 1 diz quantos aparecem
  REC.graos = function (ctx, g, opt) {
    const T = ctx.T, o = opt || {}, n = o.n || 90, r = o.r || 9, y = o.y || 0;
    const m = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), o.soilMat, n);
    const M4 = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3();
    m.frustumCulled = false; m.castShadow = false; m.count = 0; m.visible = false;
    m.raycast = function () {}; m.userData.ns = true;
    // PRNG determinístico por instância: espalha aleatoriamente por todo o disco mesmo com poucos grãos
    let seed = Math.round((r * 131 + n * 17 + (y + 10) * 53) * 100) >>> 0;
    if (!seed) seed = 2463534242;
    function rnd() {
      seed = (seed + 0x6D2B79F5) >>> 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    const pts = [];
    for (let i = 0; i < n; i++) {
      pts.push({
        a: rnd() * Math.PI * 2,
        u: rnd(),
        zf: 0.60 + 0.85 * rnd(),
        sx: 0.78 + 0.62 * rnd(),
        sy: 0.52 + 0.45 * rnd(),
        sz: 0.78 + 0.58 * rnd(),
        rx: rnd() * Math.PI * 2,
        ry: rnd() * Math.PI * 2,
        rz: rnd() * Math.PI * 2
      });
    }
    g.add(m);
    let lastC = -1, lastTam = -1;
    return {
      mesh: m,
      set: function (k, tam) {
        const c = Math.max(0, Math.min(n, Math.ceil(n * (k || 0))));
        const tm = tam || 0.2;
        m.visible = c > 0; m.count = c;
        if (c === lastC && Math.abs(tm - lastTam) < 1e-4) return;
        lastC = c; lastTam = tm;
        if (!c) return;
        for (let i = 0; i < c; i++) {
          const pt = pts[i], z = tm * pt.zf;
          const maxR = Math.max(0.2, r - z * 1.1);
          const d = maxR * Math.sqrt(pt.u);
          const sx = z * pt.sx, sy = z * pt.sy, sz = z * pt.sz;
          M4.compose(p.set(Math.cos(pt.a) * d, y + sy * 0.55, Math.sin(pt.a) * d), q.setFromEuler(e.set(pt.rx, pt.ry, pt.rz)), s.set(sx, sy, sz));
          m.setMatrixAt(i, M4);
        }
        m.instanceMatrix.needsUpdate = true;
      }
    };
  };

  // ---- Torrão de solo seco (pedra irregular facetada apoiada em y = 0)
  REC.torrao = function (ctx, g, opt) {
    const o = opt || {};
    const T = ctx.T, P = ctx.P || {};
    const rock = ctx.rock || P.rock;
    const sm = o.soilMat || makeSoilMat(ctx, o.soilId || 'argiloso', '#9c5b3f', 1);
    const size = o.size || 1.65;
    let mesh;
    if (rock) {
      mesh = rock(g, 0, 0, size, sm);
    } else {
      mesh = new T.Mesh(new T.IcosahedronGeometry(size, 1), sm);
      addMesh(g, mesh, ctx);
    }
    if (o.seated !== false) {
      g.updateMatrixWorld(true);
      const b = new T.Box3().setFromObject(mesh);
      if (!b.isEmpty()) mesh.position.y -= b.min.y;
    }
    return { g: g, mesh: mesh, soilMat: sm };
  };

  // ---- Punhado de solo (montinho orgânico irregular com grânulos naturais)
  REC.punhado = function (ctx, g, opt) {
    const o = opt || {};
    const T = ctx.T, P = ctx.P || {};
    const rock = ctx.rock || P.rock;
    const punM = o.soilMat || makeSoilMat(ctx, o.soilId || 'argiloso', '#9c5b3f', 1);
    const punGeo = new T.SphereGeometry(1.85, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52);
    const pPos = punGeo.attributes.position;
    for (let i = 0; i < pPos.count; i++) {
      const vx = pPos.getX(i), vy = pPos.getY(i), vz = pPos.getZ(i);
      const a = Math.atan2(vz, vx), r = Math.hypot(vx, vz);
      const wave = 1 + 0.14 * Math.sin(a * 3 + 0.7) + 0.09 * Math.cos(a * 5 - 1.1) + 0.06 * Math.sin(r * 4.5 + a * 2);
      const h = Math.max(0, vy * 0.68 * (0.9 + 0.18 * Math.cos(vx * 2.1 - vz * 1.7)));
      pPos.setXYZ(i, vx * wave, h, vz * wave);
    }
    punGeo.computeVertexNormals();
    const punBase = new T.Mesh(punGeo, punM);
    punBase.castShadow = true; punBase.receiveShadow = true; g.add(punBase);
    const punDisc = new T.Mesh(new T.CircleGeometry(1.82, 22), punM);
    punDisc.rotation.x = Math.PI / 2; punDisc.position.y = 0.02; g.add(punDisc);
    if (rock) {
      for (let j = 0; j < 9; j++) {
        const ang = j * 2.399, rad = 0.55 + (j % 3) * 0.42;
        const sz = 0.18 + (j % 4) * 0.07;
        const gr = rock(g, Math.cos(ang) * rad, Math.sin(ang) * rad, sz, punM, { detail: 0 });
        gr.castShadow = false;
        gr.position.y = Math.max(0.14, 1.05 - rad * 0.52);
      }
    }
    return { g: g, soilMat: punM };
  };

  // ---- Placa cerâmica branca esmaltada (4 pés emborrachados + base cerâmica + face esmaltada)
  REC.placaCeramica = function (ctx, g) {
    const T = ctx.T, M = ctx.M || {}, MT = ctx.MT;
    const P = ctx.P || {};
    const cyl = ctx.cyl || P.cyl;
    const col = function (h) { return MT ? MT.col(h) : h; };
    const tileM = new T.MeshPhongMaterial({ color: col('#faf9f5'), shininess: 135, specular: col('#ffffff') });
    const tileBaseM = MT ? MT.lam('#cfc4b2') : new T.MeshLambertMaterial({ color: 0xcfc4b2 });
    [[-10.4, -10.4], [10.4, -10.4], [-10.4, 10.4], [10.4, 10.4]].forEach(function (q) { cyl(g, q[0], q[1], 0, 0.9, 0.2, M.foot, 14); });
    const baseGeo = new T.ExtrudeGeometry(roundRectShape(T, 23.8, 23.8, 0.5), { depth: 0.42, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.08, bevelSegments: 2 });
    baseGeo.rotateX(-Math.PI / 2);
    const baseMesh = new T.Mesh(baseGeo, tileBaseM);
    baseMesh.position.y = 0.22; addMesh(g, baseMesh, ctx);
    const topGeo = new T.ExtrudeGeometry(roundRectShape(T, 23.4, 23.4, 0.45), { depth: 0.34, bevelEnabled: true, bevelThickness: 0.10, bevelSize: 0.12, bevelSegments: 3 });
    topGeo.rotateX(-Math.PI / 2);
    const topMesh = new T.Mesh(topGeo, tileM);
    topMesh.position.y = 0.68; addMesh(g, topMesh, ctx);
    return { g: g, topZ: 1.12 };
  };

  // ---- rastro de pasta deixado pela espátula numa placa. set({ tipo: 'areia'|'silte'|'argila', a, b (trecho coberto, de 0 a 1), k (o que resta, de 1 a 0) })
  // areia: grãos soltos e falhas; silte: fosco e rachado; argila: contínuo, liso e brilhante, e o que resta dela é um filme na placa
  REC.rastro = function (ctx, g, opt) {
    const T = ctx.T, W = opt.w, L = opt.l, NX = 18, NZ = 72, n = (NX + 1) * (NZ + 1), pos = new Float32Array(n * 3), cor = new Float32Array(n * 4), idx = [], sorte = function (i, j) { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(cor, 4)); geo.setIndex(idx);
    const mat = new T.MeshPhongMaterial({ color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), m = new T.Mesh(geo, mat); m.visible = false; m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; m.raycast = function () {}; g.add(m);
    const c = new T.Color();
    return { mesh: m, cor: function (v) { c.copy(v); }, set: function (o) {
      m.visible = o.b > o.a && o.k > 0.01; if (!m.visible) return; const arg = o.tipo === 'argila', are = o.tipo === 'areia'; mat.shininess = arg ? 90 : are ? 8 : 18; mat.specular.setScalar(arg ? 0.42 : 0.05);
      for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
        const q = j * (NX + 1) + i, v = j / NZ, u = i / NX * 2 - 1, r = sorte(i, j), onda = 0.06 * Math.sin(v * 23 + 1.3) + 0.05 * Math.sin(v * 51), borda = Math.max(0, Math.min(1, (0.93 + onda - Math.abs(u)) * 7)), ponta = Math.max(0, Math.min(1, Math.min(v - o.a, o.b - v) * 26 + 0.4 + 0.3 * r));
        let h, a, t = 1;
        if (are) { const solta = 0.42 + 0.62 * (1 - o.k); a = r > solta ? 1 : 0; h = 0.1 + 0.2 * r; t = 0.75 + 0.5 * sorte(j, i); }
        else if (arg) { h = 0.05 + 0.2 * o.k * (0.75 + 0.25 * Math.cos(u * 11)); a = Math.min(1, 0.25 + o.k); t = 0.94 + 0.06 * Math.cos(u * 11); }
        else { const racha = Math.abs(Math.sin(v * 31 + 1.7 * Math.sin(u * 4.1 + v * 6)) * Math.sin(u * 3.3 + 4 * Math.sin(v * 9))); h = 0.17 * o.k * (racha < 0.09 ? 0.3 : 1) + 0.02; a = (racha < 0.09 ? 0.35 : 1) * Math.min(1, o.k * 1.5); t = racha < 0.09 ? 0.7 : 0.92 + 0.12 * r; }
        const dentro = borda * ponta * (v >= o.a - 0.01 && v <= o.b + 0.01 ? 1 : 0); pos[q * 3] = u * W / 2; pos[q * 3 + 1] = 0.02 + h * dentro; pos[q * 3 + 2] = (v - 0.5) * L; cor[q * 4] = c.r * t; cor[q * 4 + 1] = c.g * t; cor[q * 4 + 2] = c.b * t; cor[q * 4 + 3] = a * dentro;
      }
      geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; geo.computeVertexNormals();
    } };
  };

  // ---- Pano de microfibra dobrado em 3 camadas com textura atoalhada cacheada
  REC.panoDobrado = function (ctx, g) {
    const T = ctx.T, MT = ctx.MT, K = ctx.K;
    const col = function (h) { return MT ? MT.col(h) : h; };
    const panoTex = getPanoTex(T);
    const panoM1 = new T.MeshLambertMaterial({ color: col('#567ca6'), map: panoTex || null });
    const panoM2 = new T.MeshLambertMaterial({ color: col('#668cb8'), map: panoTex || null });
    const panoM3 = new T.MeshLambertMaterial({ color: col('#769cc9'), map: panoTex || null });
    function clothLayer(w, d, th, y0, mat, waveAmp) {
      const geo = new T.ExtrudeGeometry(roundRectShape(T, w, d, 0.7), { depth: th, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.18, bevelSegments: 3 });
      geo.rotateX(-Math.PI / 2);
      if (waveAmp) {
        const gp = geo.attributes.position;
        for (let i = 0; i < gp.count; i++) {
          const vx = gp.getX(i), vy = gp.getY(i), vz = gp.getZ(i);
          gp.setY(i, vy + waveAmp * Math.sin(vx * 0.55) * Math.cos(vz * 0.65));
        }
        geo.computeVertexNormals();
      }
      const m = new T.Mesh(geo, mat); m.position.y = y0; addMesh(g, m, ctx); return m;
    }
    clothLayer(11.6, 7.6, 0.34, 0.17, panoM1, 0.03);
    clothLayer(11.2, 7.3, 0.32, 0.71, panoM2, 0.05);
    clothLayer(10.8, 7.0, 0.30, 1.25, panoM3, 0.07);
    K.cylY(g, -5.85, -3.55, 0.61, 0.44, 7.1, panoM2, 14);
    K.cylY(g, 5.65, -3.4, 1.11, 0.40, 6.8, panoM3, 14);
    return { g: g };
  };

  // ---- Recipiente metálico de alumínio escovado para pesar a amostra do Speedy
  REC.recipienteSpeedy = function (ctx, g) {
    const M = ctx.M || {}, P = ctx.P || {};
    const lathe = ctx.lathe || P.lathe;
    lathe(g, [
      [0.01, 0.06], [2.45, 0.06], [2.62, 0], [2.92, 0.04], [3.06, 0.28], [3.16, 1.2],
      [3.24, 1.35], [3.18, 1.5], [3.26, 2.28], [3.42, 2.42], [3.34, 2.55], [3.15, 2.48],
      [3.04, 2.28], [2.9, 0.45], [2.65, 0.28], [0.01, 0.28]
    ], M.aluD || M.steel, 0, 0, 0, 40);
    return { g: g };
  };

  // ---- Placa de vidro borossilicato lapidada (teste de vapor da frigideira)
  REC.vidroVapor = function (ctx, g) {
    const T = ctx.T, MT = ctx.MT;
    const col = function (h) { return MT ? MT.col(h) : h; };
    const vidroM = new T.MeshPhongMaterial({ color: col('#d4f0ec'), transparent: true, opacity: 0.42, shininess: 165, specular: col('#ffffff'), depthWrite: false });
    const vidroEdgeM = new T.MeshPhongMaterial({ color: col('#7eb8ad'), transparent: true, opacity: 0.78, shininess: 140, specular: col('#e4fffb') });
    const vSh = new T.Shape();
    vSh.moveTo(-5.6, -4.2); vSh.lineTo(5.6, -4.2); vSh.quadraticCurveTo(5.9, -4.2, 5.9, -3.9);
    vSh.lineTo(5.9, 3.9); vSh.quadraticCurveTo(5.9, 4.2, 5.6, 4.2);
    vSh.lineTo(-5.6, 4.2); vSh.quadraticCurveTo(-5.9, 4.2, -5.9, 3.9);
    vSh.lineTo(-5.9, -3.9); vSh.quadraticCurveTo(-5.9, -4.2, -5.6, -4.2);
    const vGeo = new T.ExtrudeGeometry(vSh, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 });
    vGeo.rotateX(-Math.PI / 2);
    const vPlate = new T.Mesh(vGeo, vidroM);
    vPlate.position.y = 0.08; vPlate.castShadow = false; vPlate.renderOrder = 2; g.add(vPlate);

    const vOut = new T.Shape();
    vOut.moveTo(-5.7, -4.3); vOut.lineTo(5.7, -4.3); vOut.lineTo(6.0, -4.0); vOut.lineTo(6.0, 4.0);
    vOut.lineTo(5.7, 4.3); vOut.lineTo(-5.7, 4.3); vOut.lineTo(-6.0, 4.0); vOut.lineTo(-6.0, -4.0); vOut.closePath();
    const vHole = new T.Path();
    vHole.moveTo(-5.55, -4.15); vHole.lineTo(5.55, -4.15); vHole.lineTo(5.82, -3.88); vHole.lineTo(5.82, 3.88);
    vHole.lineTo(5.55, 4.15); vHole.lineTo(-5.55, 4.15); vHole.lineTo(-5.82, 3.88); vHole.lineTo(-5.82, -3.88); vHole.closePath();
    vOut.holes.push(vHole);
    const vEdgeGeo = new T.ExtrudeGeometry(vOut, { depth: 0.44, bevelEnabled: false });
    vEdgeGeo.rotateX(-Math.PI / 2);
    const vEdge = new T.Mesh(vEdgeGeo, vidroEdgeM);
    vEdge.position.y = 0.03; vEdge.castShadow = false; vEdge.renderOrder = 1; g.add(vEdge);

    const fogTex = getFogTex(T);
    const embM = new T.MeshBasicMaterial({ map: fogTex || null, color: fogTex ? 0xffffff : 0xeef7fc, transparent: true, opacity: 0, depthWrite: false });
    const emb = new T.Mesh(new T.PlaneGeometry(10.8, 7.8), embM);
    emb.name = 'condensacao';
    emb.rotation.x = -Math.PI / 2; emb.position.y = 0.52; emb.renderOrder = 3; g.add(emb);
    return { g: g, emb: emb, embM: embM, parts: { condensacao: emb } };
  };

  // ---- Textura procedural de crema de café (cache compartilhado)
  let _cremaTex = null;
  function getCremaTex(T) {
    if (_cremaTex) return _cremaTex;
    if (typeof document === 'undefined' || !document.createElement) return null;
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
    const c = cv.getContext('2d');
    if (!c) return null;
    const g = c.createRadialGradient(64, 64, 8, 64, 64, 62);
    g.addColorStop(0.0, '#1e0e06');
    g.addColorStop(0.58, '#2b1509');
    g.addColorStop(0.82, '#5a3118');
    g.addColorStop(0.95, '#8c552b');
    g.addColorStop(1.0, '#4a2612');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
    // micro-bolhas sutis de crema na borda
    c.fillStyle = 'rgba(210, 155, 96, 0.28)';
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2 + (i % 3) * 0.14;
      const rr = 46 + (i % 5) * 2.6;
      c.beginPath();
      c.arc(64 + Math.cos(a) * rr, 64 + Math.sin(a) * rr, 1.3 + (i % 3) * 0.7, 0, Math.PI * 2);
      c.fill();
    }
    const tx = new T.CanvasTexture(cv);
    if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
    tx.userData = { shared: true };
    _cremaTex = tx;
    return tx;
  }

  // ---- Garrafa térmica de café refinada (estilo clássico brasileiro: base preta, corpo canelado brilhante, alça fina em D, gargalo com bico e rosca, rolha com vedação e tampa-copo oca)
  REC.garrafaCafe = function (ctx, g, opt) {
    const o = opt || {};
    const T = ctx.T, MT = ctx.MT || (root.EduSolosMats ? root.EduSolosMats(T) : null);
    const col = function (h) { return MT ? MT.col(h) : h; };
    const segs = o.segs || 36;
    const beigeHex = o.color || '#cbbca0';
    const beigeM = MT && MT.phoShared ? MT.phoShared(beigeHex, 92, '#fbf7ee') : new T.MeshPhongMaterial({ color: col(beigeHex), shininess: 92, specular: col('#fbf7ee') });
    const beigeSoftM = MT && MT.phoShared ? MT.phoShared('#c2b296', 78, '#f4ede0') : new T.MeshPhongMaterial({ color: col('#c2b296'), shininess: 78, specular: col('#f4ede0') });
    const beigeDarkM = MT && MT.phoShared ? MT.phoShared('#b3a386', 58, '#eae0cc') : new T.MeshPhongMaterial({ color: col('#b3a386'), shininess: 58 });
    const blackM = MT && MT.phoShared ? MT.phoShared('#171a1e', 48, '#6e7782') : new T.MeshPhongMaterial({ color: col('#171a1e'), shininess: 48 });
    const rubberM = MT && MT.phoShared ? MT.phoShared('#24292f', 22, '#555d66') : new T.MeshPhongMaterial({ color: col('#24292f'), shininess: 22 });
    const silM = MT && MT.phoShared ? MT.phoShared('#e8edf2', 36, '#ffffff') : new T.MeshPhongMaterial({ color: col('#e8edf2'), shininess: 36 });
    const ampM = MT && MT.phoShared ? MT.phoShared('#cfd6dc', 130, '#ffffff') : new T.MeshPhongMaterial({ color: col('#cfd6dc'), shininess: 130 });
    const innerM = MT && MT.phoShared ? MT.phoShared('#23140b', 40, '#886c58') : new T.MeshPhongMaterial({ color: col('#23140b'), shininess: 40 });

    // Subgrupo `corpo` isolado (para a garrafa levantar/ir à mão sem arrastar a tampa nem a rolha na bancada!)
    const corpo = new T.Group();
    corpo.name = 'garrafa_corpo';
    g.add(corpo);

    // 1. Base preta antiderrapante com chanfro suave (apoiada em y = 0)
    const basePts = [
      [0.01, 0], [4.35, 0], [4.68, 0.16], [4.88, 0.55], [4.82, 1.05], [4.58, 1.22], [0.01, 1.22]
    ].map(function (q) { return new T.Vector2(q[0], q[1]); });
    addMesh(corpo, new T.Mesh(new T.LatheGeometry(basePts, segs), blackM), ctx);

    // 2. Corpo principal cilíndrico com saia inferior escalonada, ombro limpo e gargalo
    const bodyPts = [
      [4.58, 1.12], [5.02, 1.32], [5.26, 1.82], [5.28, 2.85], [5.08, 3.25],
      [5.04, 20.4], [4.94, 21.45], [4.55, 22.15], [3.48, 22.25],
      [3.12, 22.35], [3.05, 23.62], [2.78, 23.68], [2.72, 22.2]
    ].map(function (q) { return new T.Vector2(q[0], q[1]); });
    addMesh(corpo, new T.Mesh(new T.LatheGeometry(bodyPts, segs), beigeM), ctx);

    // 12 gomos verticais sutis ao redor do cilindro (silhueta clássica da garrafa térmica)
    const ribGeo = new T.CylinderGeometry(0.42, 0.44, 16.8, 8);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const rib = new T.Mesh(ribGeo, beigeSoftM);
      rib.position.set(Math.cos(a) * 4.74, 11.8, Math.sin(a) * 4.74);
      rib.scale.set(1, 1, 0.52);
      rib.rotation.y = -a + Math.PI / 2;
      rib.castShadow = false;
      rib.receiveShadow = true;
      corpo.add(rib);
    }

    // friso decorativo sutil na base e no ombro
    const botBand = new T.Mesh(new T.TorusGeometry(5.16, 0.09, 6, segs), beigeDarkM);
    botBand.rotation.x = Math.PI / 2; botBand.position.y = 3.12; corpo.add(botBand);
    const shBand = new T.Mesh(new T.TorusGeometry(4.92, 0.08, 6, segs), beigeDarkM);
    shBand.rotation.x = Math.PI / 2; shBand.position.y = 21.35; corpo.add(shBand);

    // 3. Gargalo detalhado: filetes de rosca + ampola interna espelhada + bico direcionador (-X)
    const throat = new T.Mesh(new T.CylinderGeometry(2.62, 2.62, 0.55, 24), innerM);
    throat.position.y = 22.85; throat.castShadow = false; corpo.add(throat);
    const ampRing = new T.Mesh(new T.TorusGeometry(2.64, 0.14, 8, 26), ampM);
    ampRing.rotation.x = Math.PI / 2; ampRing.position.y = 23.38; corpo.add(ampRing);
    [22.55, 22.95, 23.32].forEach(function (ty) {
      const th = new T.Mesh(new T.TorusGeometry(3.07, 0.085, 6, 26), beigeDarkM);
      th.rotation.x = Math.PI / 2; th.position.y = ty; corpo.add(th);
    });
    // borda do gargalo com o bico puxado na própria borda (-X): sobe e avança aos poucos, sem peça solta
    const lipGeo = new T.LatheGeometry([
      [3.0, 22.75], [3.12, 23.1], [3.16, 23.45], [3.1, 23.72], [2.94, 23.8], [2.78, 23.7], [2.72, 23.3], [2.7, 22.9]
    ].map(function (q) { return new T.Vector2(q[0], q[1]); }), 72);
    const lp = lipGeo.attributes.position;
    for (let i = 0; i < lp.count; i++) {
      const x = lp.getX(i), y = lp.getY(i), z = lp.getZ(i), r = Math.hypot(x, z);
      const a = Math.atan2(z, -x), w = Math.exp(-Math.pow(a / 0.34, 2)), k = Math.max(0, Math.min(1, (y - 22.75) / 1.0));
      const r2 = r + 1.05 * w * k * k;
      lp.setXYZ(i, x / r * r2, y + 0.3 * w * k * k, z / r * r2);
    }
    lipGeo.computeVertexNormals();
    addMesh(corpo, new T.Mesh(lipGeo, beigeM), ctx, false);

    // 4. Alça lateral fina e ergonômica em D (lado +X, fiel à referência)
    const hShape = new T.Shape();
    hShape.moveTo(0, 0);
    hShape.lineTo(2.35, 0);
    hShape.quadraticCurveTo(3.22, 0, 3.22, 0.95);
    hShape.lineTo(3.22, 9.25);
    hShape.quadraticCurveTo(3.22, 10.2, 2.35, 10.2);
    hShape.lineTo(0, 10.2);
    hShape.lineTo(0, 9.35);
    hShape.lineTo(1.98, 9.35);
    hShape.quadraticCurveTo(2.38, 9.35, 2.38, 8.88);
    hShape.lineTo(2.38, 1.32);
    hShape.quadraticCurveTo(2.38, 0.85, 1.98, 0.85);
    hShape.lineTo(0, 0.85);
    hShape.closePath();
    const hGeo = new T.ExtrudeGeometry(hShape, { depth: 1.15, bevelEnabled: true, bevelThickness: 0.22, bevelSize: 0.16, bevelSegments: 3 });
    hGeo.translate(0, 0, -0.575);
    const handle = new T.Mesh(hGeo, beigeSoftM);
    handle.position.set(4.86, 10.5, 0);
    addMesh(corpo, handle, ctx);

    // 5. Rolha interna roscada preta com anel de silicone e pega anatômica
    const rolha = new T.Group();
    rolha.name = 'rolha';
    rolha.position.y = 22.8;
    const stopperPts = [
      [0.01, -0.55], [2.32, -0.55], [2.44, -0.25], [2.44, 0.55], [2.76, 0.78],
      [2.82, 1.62], [2.62, 1.92], [2.25, 2.02], [0.01, 2.02]
    ].map(function (q) { return new T.Vector2(q[0], q[1]); });
    addMesh(rolha, new T.Mesh(new T.LatheGeometry(stopperPts, 28), rubberM), ctx);
    // anel de vedação de silicone branco
    const seal = new T.Mesh(new T.TorusGeometry(2.46, 0.16, 8, 24), silM);
    seal.rotation.x = Math.PI / 2; seal.position.y = 0.08; rolha.add(seal);
    // ranhuras verticais de pegada na borda da rolha
    const knurlGeo = new T.BoxGeometry(0.16, 0.82, 0.24);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const kn = new T.Mesh(knurlGeo, blackM);
      kn.position.set(Math.cos(a) * 2.78, 1.24, Math.sin(a) * 2.78);
      kn.rotation.y = -a;
      kn.castShadow = false;
      rolha.add(kn);
    }
    // aleta ergonômica superior para desenroscar
    const grip = new T.Mesh(new T.BoxGeometry(3.85, 0.85, 0.62), blackM);
    grip.position.y = 2.38; addMesh(rolha, grip, ctx, false);
    const gripCap = new T.Mesh(new T.CylinderGeometry(0.31, 0.31, 3.85, 10), blackM);
    gripCap.rotation.z = Math.PI / 2; gripCap.position.y = 2.80; rolha.add(gripCap);
    g.add(rolha);

    // 6. Tampa-copo externa cônica OCA (parede dupla realista para parecer copo ao virar na bancada!)
    const tampa = new T.Group();
    tampa.name = 'tampa_ext';
    tampa.position.y = 22.05;
    const capPts = [
      [4.56, 0.0], [4.88, 0.14], [4.92, 1.48], [4.72, 2.25],
      [4.04, 5.75], [3.62, 6.45], [2.95, 6.68], [0.01, 6.68],
      [0.01, 6.26], [2.75, 6.26], [3.35, 5.95], [3.74, 5.35],
      [4.38, 2.15], [4.54, 1.42], [4.52, 0.16], [4.56, 0.0]
    ].map(function (q) { return new T.Vector2(q[0], q[1]); });
    addMesh(tampa, new T.Mesh(new T.LatheGeometry(capPts, segs), beigeM), ctx);
    const capSeam = new T.Mesh(new T.TorusGeometry(4.84, 0.085, 6, segs), beigeDarkM);
    capSeam.rotation.x = Math.PI / 2; capSeam.position.y = 1.56; tampa.add(capSeam);
    g.add(tampa);

    // socket no bico de despejo (-X), preso ao corpo móvel
    const sockBico = new T.Object3D();
    sockBico.name = 'socket_bico';
    sockBico.userData = { socket: 'bico' };
    sockBico.position.set(-4.1, 24.08, 0);
    corpo.add(sockBico);

    return { g: g, parts: { corpo: corpo, tampa: tampa, rolha: rolha }, sockets: { bico: sockBico } };
  };

  // ---- Pires branco de porcelana esmaltada (pé anelar + aba côncava + poço central)
  REC.piresCafe = function (ctx, g, opt) {
    const o = opt || {};
    const T = ctx.T, MT = ctx.MT || (root.EduSolosMats ? root.EduSolosMats(T) : null);
    const segs = o.segs || 36;
    const porcM = MT && MT.phoShared ? MT.phoShared('#f8f6f2', 115, '#ffffff') : new T.MeshPhongMaterial({ color: 0xf8f6f2, shininess: 115, specular: 0xffffff });
    const rimM = MT && MT.phoShared ? MT.phoShared('#e6e2da', 95, '#ffffff') : new T.MeshPhongMaterial({ color: 0xe6e2da, shininess: 95 });
    const pts = [
      [0.01, 0.14], [2.92, 0.14], [3.08, 0.0], [3.42, 0.0], [3.62, 0.22],
      [4.85, 0.68], [5.92, 1.18], [6.36, 1.48], [6.42, 1.66],
      [6.22, 1.72], [5.72, 1.50], [4.55, 0.94], [3.48, 0.56],
      [3.18, 0.44], [2.95, 0.42], [0.01, 0.42]
    ].map(function (q) { return new T.Vector2(q[0], q[1]); });
    addMesh(g, new T.Mesh(new T.LatheGeometry(pts, segs), porcM), ctx);
    // filete perolado muito discreto na borda do poço central
    const wellRing = new T.Mesh(new T.TorusGeometry(3.22, 0.05, 6, segs), rimM);
    wellRing.rotation.x = Math.PI / 2; wellRing.position.y = 0.48; g.add(wellRing);
    return { g: g };
  };

  // ---- Xícara branca de porcelana com curva suave, alça anatômica (TubeGeometry), café com crema e ondulação
  REC.xicaraCafe = function (ctx, g, opt) {
    const o = opt || {};
    const T = ctx.T, MT = ctx.MT || (root.EduSolosMats ? root.EduSolosMats(T) : null);
    const segs = o.segs || 36;
    const porcM = MT && MT.phoShared ? MT.phoShared('#faf8f4', 125, '#ffffff') : new T.MeshPhongMaterial({ color: 0xfaf8f4, shininess: 125, specular: 0xffffff });
    const coffeeBodyM = MT && MT.phoShared ? MT.phoShared('#241208', 135, '#ffe8c6') : new T.MeshPhongMaterial({ color: 0x241208, shininess: 135 });
    const cremaTex = getCremaTex(T);
    const cremaM = cremaTex
      ? new T.MeshPhongMaterial({ map: cremaTex, shininess: 150, specular: MT ? MT.col('#fff4e0') : 0xfff4e0 })
      : coffeeBodyM;

    const inner = new T.Group();
    inner.name = 'xicara_corpo';
    g.add(inner);

    // Perfil de porcelana levemente acinturado (inspirado na curva elegante da referência, em porcelana branca)
    const H = 8.4;
    const pts = [
      [0.01, 0.16], [2.15, 0.16], [2.32, 0.0], [2.62, 0.0], [2.76, 0.34],
      [2.88, 1.05], [2.98, 2.35], [3.08, 4.15], [3.26, 6.25], [3.54, 7.95],
      [3.58, 8.26], [3.46, 8.40], [3.26, 8.38], [3.16, 8.05],
      [2.94, 6.10], [2.76, 4.05], [2.56, 2.05], [2.30, 0.85], [1.85, 0.66], [0.01, 0.64]
    ].map(function (q) { return new T.Vector2(q[0], q[1]); });
    addMesh(inner, new T.Mesh(new T.LatheGeometry(pts, segs), porcM), ctx);

    // Alça anatômica de porcelana (TubeGeometry sobre CatmullRomCurve3 — saída suave perto da borda, curva de orelha)
    const hCurve = new T.CatmullRomCurve3([
      new T.Vector3(3.26, 6.72, 0),
      new T.Vector3(4.55, 6.85, 0),
      new T.Vector3(5.32, 5.75, 0),
      new T.Vector3(5.18, 4.10, 0),
      new T.Vector3(4.35, 2.88, 0),
      new T.Vector3(2.96, 2.55, 0)
    ]);
    const hGeo = new T.TubeGeometry(hCurve, 22, 0.37, 10, false);
    hGeo.scale(1, 1, 0.78);
    const hMesh = new T.Mesh(hGeo, porcM);
    addMesh(inner, hMesh, ctx);

    // Café interno dinâmico: coluna escura + disco superior com textura de crema + anel de ondulação (ripple)
    const cafe = new T.Group();
    cafe.name = 'cafe';
    cafe.position.y = 0.68;
    const colGeo = new T.CylinderGeometry(2.84, 2.18, 6.45, 28);
    colGeo.translate(0, 3.225, 0);
    const colMesh = new T.Mesh(colGeo, coffeeBodyM);
    colMesh.castShadow = false;
    cafe.add(colMesh);

    const surfMesh = new T.Mesh(new T.CircleGeometry(2.83, 28), cremaM);
    surfMesh.rotation.x = -Math.PI / 2;
    surfMesh.position.y = 6.46;
    surfMesh.castShadow = false;
    cafe.add(surfMesh);

    const rippleM = new T.MeshBasicMaterial({ color: 0xc98b55, transparent: true, opacity: 0.0, depthWrite: false });
    const ripple = new T.Mesh(new T.RingGeometry(0.42, 0.74, 22), rippleM);
    ripple.name = 'cafe_ripple';
    ripple.rotation.x = -Math.PI / 2;
    ripple.position.y = 6.48;
    ripple.visible = false;
    cafe.add(ripple);

    const initLvl = o.coffeeLevel != null ? o.coffeeLevel : 0;
    cafe.visible = initLvl > 0.02;
    const initR = 0.80 + 0.20 * initLvl;
    cafe.scale.set(initR, Math.max(0.02, initLvl), initR);
    inner.add(cafe);

    if (o.upsideDown) {
      inner.rotation.x = Math.PI;
      inner.position.y = H;
    }

    const sockBoca = new T.Object3D();
    sockBoca.name = 'socket_boca';
    sockBoca.userData = { socket: 'boca' };
    sockBoca.position.set(0, H, 0);
    inner.add(sockBoca);

    return {
      g: g, inner: inner, cafe: cafe, ripple: ripple, h: H,
      sockets: { boca: sockBoca }, parts: { cafe: cafe, ripple: ripple }
    };
  };

  if (!C) return;
  const CAT = 'Recipientes & Utensílios';

  C.register('bacia_aluminio', {
    name: 'Bacia de alumínio', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      REC.bacia({ M: ctx.M, lathe: ctx.P.lathe }, g, { scale: 1 });
      return { g: g };
    }
  });

  C.register('concha_metalica', {
    name: 'Concha metálica (vazia)', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const res = REC.concha({ T: ctx.T, M: ctx.M, K: ctx.K, put: ctx.P.put }, g, { scale: 1 });
      if (res && res.soil) res.soil.visible = false;
      return { g: g };
    }
  });

  C.register('concha_cheia', {
    name: 'Concha metálica (cheia)', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const sm = ctx.MT ? ctx.MT.lam('#9e5a3b') : ctx.M.steelDark;
      const res = REC.concha({ T: ctx.T, M: ctx.M, K: ctx.K, put: ctx.P.put }, g, { scale: 1, soilMat: sm });
      if (res && res.soil) res.soil.visible = true;
      return { g: g };
    }
  });

  C.register('capsula_aluminio', {
    name: 'Cápsula de alumínio', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      REC.capsula({ T: ctx.T, M: ctx.M }, g, { scale: 1.4, soil: true });
      return { g: g };
    }
  });

  C.register('dessecador', {
    name: 'Dessecador de vidro', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      return REC.dessecador(ctx, g);
    }
  });

  C.register('bandeja_aco', {
    name: 'Bandeja de aço', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      return REC.bandeja(ctx, g, { w: 66, d: 40, h: 6, handles: 'side', soil: true, soilH: 1.6 });
    }
  });

  C.register('almofariz', {
    name: 'Almofariz e mão de gral', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const res = REC.almofariz(ctx, g);
      const p = new ctx.T.Group();
      REC.maoGral(ctx, p, { rubber: false });
      p.position.set(1.8, 8.2, 0.6);
      p.rotation.set(0.15, 0.3, -0.58);
      g.add(p);
      return { g: g, sockets: res.sockets };
    }
  });

  C.register('mao_gral', {
    name: 'Mão de gral (com borracha)', cat: CAT,
    build: function (ctx, opt) {
      const o = opt || {};
      const g = new ctx.T.Group();
      const lie = o.lie === true;
      REC.maoGral(ctx, g, { rubber: o.rubber !== false, lie: lie, upright: !lie });
      return { g: g };
    }
  });

  C.register('cacamba_jones', {
    name: 'Caçamba do repartidor', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      return REC.bandeja(ctx, g, { w: 30, d: 12, h: 6, handles: 'front', soil: true, soilH: 1.5 });
    }
  });

  C.register('pegador_capsula', {
    name: 'Pegador de cápsulas (tenaz)', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); REC.pegador(ctx, g).abre(0.3); return { g: g }; }
  });

  C.register('fundo_peneira', {
    name: 'Fundo de peneira', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const car = root.EduSolosModels && root.EduSolosModels.car;
      if (car && car.buildFundo) {
        return car.buildFundo({ T: ctx.T, M: ctx.M, MT: ctx.MT, P: ctx.P }, g, { r: 10.4, h: 3.4 });
      }
      const m = new ctx.T.Mesh(new ctx.T.CylinderGeometry(10.4, 10.4, 3.4, 32), ctx.M.aluD || ctx.M.steel);
      m.position.y = 1.7; g.add(m);
      return { g: g };
    }
  });

  C.register('bacia_solo', {
    name: 'Bacia de solo úmido', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      return REC.baciaComSolo(ctx, g, { soilId: 'areia_argilosa', wet: true });
    }
  });

  C.register('bandeja_areia', {
    name: 'Bandeja A (Solo arenoso)', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      return REC.bandeja(ctx, g, { w: 30, d: 22, h: 4.5, soil: true, soilH: 2.2, soilMat: makeSoilMat(ctx, 'arenoso', '#d9b27c', 1) });
    }
  });

  C.register('bandeja_silte', {
    name: 'Bandeja B (Solo siltoso)', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      return REC.bandeja(ctx, g, { w: 30, d: 22, h: 4.5, soil: true, soilH: 2.2, soilMat: makeSoilMat(ctx, 'siltoso', '#b8a48a', 1) });
    }
  });

  C.register('bandeja_argila', {
    name: 'Bandeja C (Solo argiloso)', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      return REC.bandeja(ctx, g, { w: 30, d: 22, h: 4.5, soil: true, soilH: 2.2, soilMat: makeSoilMat(ctx, 'argiloso', '#9c5b3f', 1) });
    }
  });

  C.register('torrao_solo', {
    name: 'Torrão de solo seco', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      return REC.torrao(ctx, g, { soilId: 'argiloso', size: 1.65 });
    }
  });

  C.register('punhado_solo', {
    name: 'Punhado de solo', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      return REC.punhado(ctx, g, { soilId: 'argiloso' });
    }
  });

  C.register('placa_ceramica', {
    name: 'Placa cerâmica esmaltada', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      return REC.placaCeramica(ctx, g);
    }
  });

  C.register('pano_dobrado', {
    name: 'Pano dobrado (microfibra)', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      return REC.panoDobrado(ctx, g);
    }
  });

  C.register('pisseta', {
    name: 'Pisseta de água destilada', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      return REC.pisseta(ctx, g);
    }
  });

  C.register('proveta_grad', {
    name: 'Proveta graduada', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      REC.proveta({ T: ctx.T, M: ctx.M }, g, { h: 25, r: 2.3, nivel: 0.62 });
      return { g: g };
    }
  });

  C.register('recipiente_speedy', {
    name: 'Recipiente do Speedy', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      return REC.recipienteSpeedy(ctx, g);
    }
  });

  C.register('frasco_alcool', {
    name: 'Frasco de álcool etílico', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      return REC.frascoAlcool(ctx, g);
    }
  });

  C.register('espatula', {
    name: 'Espátula (cabo de madeira)', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      REC.espatula({ T: ctx.T, M: ctx.M }, g, { scale: 1 });
      return { g: g };
    }
  });

  C.register('vidro_vapor', {
    name: 'Placa de vidro (teste de vapor)', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      return REC.vidroVapor(ctx, g);
    }
  });

  C.register('termometro', {
    name: 'Termômetro de vidro', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      REC.termometro(ctx, g, { x: 0, y: 0, z: 0, seated: true });
      return { g: g };
    }
  });

  C.register('garrafa_cafe', {
    name: 'Garrafa térmica de café (bege)', cat: CAT,
    build: function (ctx, opt) {
      const g = new ctx.T.Group();
      return REC.garrafaCafe(ctx, g, opt);
    }
  });

  C.register('pires_cafe', {
    name: 'Pires de porcelana (café)', cat: CAT,
    build: function (ctx, opt) {
      const g = new ctx.T.Group();
      return REC.piresCafe(ctx, g, opt);
    }
  });

  C.register('xicara_cafe', {
    name: 'Xícara branca de café', cat: CAT,
    build: function (ctx, opt) {
      const g = new ctx.T.Group();
      const o = Object.assign({ coffeeLevel: 0.72 }, opt || {});
      return REC.xicaraCafe(ctx, g, o);
    }
  });
})(this);
