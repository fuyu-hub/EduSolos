// Modelos detalhados da Área Externa & Campus (pátio do laboratório, equipamentos de obra e prédios acadêmicos).
(function (root) {
  'use strict';

  root.EduSolosModels = root.EduSolosModels || {};

  // ---- 1. Betoneira 400 L (tambor bicônico com pás internas, cremalheira, volante, motor e 2 rodas)
  function buildBetoneira(ctx, g) {
    const T = ctx.T, B = ctx.K.box, K = ctx.K, MT = ctx.MT, M = ctx.M;
    const drumM = MT.phoShared('#b86832', 42, '#e2c5aa', { side: T.DoubleSide });
    const drumDarkM = MT.lamShared('#8c4c22');
    const frameM = MT.phoShared('#333c45', 45);
    const motorM = MT.phoShared('#2b333b', 40);
    const tireM = M.foot || MT.lamShared('#1e2226');
    const rimM = M.steel || MT.lamShared('#c4cbd1');

    // chassi tubular retangular + 2 pés dianteiros com sapatas + eixo traseiro com 2 rodas pneumáticas
    B(g, -46, -24, 24, 92, 5, 5, frameM);
    B(g, -46, 19, 24, 92, 5, 5, frameM);
    B(g, -46, -24, 24, 5, 48, 5, frameM);
    B(g, 41, -24, 24, 5, 48, 5, frameM);
    // pés de apoio traseiros (lado esquerdo)
    [-21, 21].forEach(function (yy) {
      K.rod(g, [-40, yy, 24], [-48, yy, 1], 2.2, frameM, 10);
      B(g, -52, yy - 3.5, 0, 8, 7, 1.5, frameM, false);
    });
    // eixo + 2 rodas com pneu de borracha e aro metálico (lado direito; y = 17.7 para apoiar em y = 0)
    K.rod(g, [34, -30, 17.7], [34, 30, 17.7], 2.0, rimM, 12);
    [-31, 31].forEach(function (yy) {
      const tire = new T.Mesh(new T.TorusGeometry(13.5, 4.2, 10, 24), tireM);
      tire.position.set(34, 17.7, yy); g.add(tire);
      const hub = new T.Mesh(new T.CylinderGeometry(9.5, 9.5, 4.4, 18), rimM);
      hub.rotation.x = Math.PI / 2; hub.position.set(34, 17.7, yy); g.add(hub);
      const cap = new T.Mesh(new T.CylinderGeometry(2.6, 2.6, 5.4, 12), frameM);
      cap.rotation.x = Math.PI / 2; cap.position.set(34, 17.7, yy); g.add(cap);
    });
    // cavalete em A sustentando o berço do tambor
    [-21, 21].forEach(function (yy) {
      K.rod(g, [-16, yy, 28], [4, yy, 76], 2.4, frameM, 10);
      K.rod(g, [26, yy, 28], [4, yy, 76], 2.4, frameM, 10);
    });
    // berço / eixo horizontal do tambor + volante lateral de basculamento
    K.rod(g, [4, -32, 76], [4, 32, 76], 2.4, frameM, 12);
    const wheel = new T.Mesh(new T.TorusGeometry(18, 1.4, 8, 24), frameM);
    wheel.position.set(4, 76, 33); g.add(wheel);
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI / 2;
      K.rod(g, [4, 33, 76], [4 + Math.cos(a) * 18, 33, 76 + Math.sin(a) * 18], 1.0, frameM, 8);
    }

    // caixa do motor elétrico à esquerda com grade de ventilação
    B(g, -46, -15, 29, 28, 30, 32, motorM);
    B(g, -47, -12, 34, 1.2, 24, 20, MT.lamShared('#1a1f24'), false);
    for (let k = 0; k < 5; k++) B(g, -47.5, -10, 36 + k * 3.8, 0.8, 20, 1.2, frameM, false);

    // tambor bicônico inclinado com anel cremalheira, boca reforçada e 2 pás misturadoras internas
    const tb = new T.Group();
    tb.position.set(4, 78, 0);
    tb.rotation.z = -0.52;
    g.add(tb);
    const pts = [
      [0.01, -34], [21, -34], [32, -20], [35, -2], [35, 4], [29, 22], [19, 36], [17.2, 37.5],
      [16.2, 36], [26.8, 21], [32.8, 4], [32.8, -2], [29.8, -19], [19.5, -31.8], [0.01, -31.8]
    ].map(function (q) { return new T.Vector2(q[0], q[1]); });
    const drum = new T.Mesh(new T.LatheGeometry(pts, 28), drumM);
    drum.castShadow = true; drum.receiveShadow = true;
    tb.add(drum);
    const gear = new T.Mesh(new T.TorusGeometry(35.4, 1.8, 8, 32), drumDarkM);
    gear.rotation.x = Math.PI / 2; gear.position.y = -4; tb.add(gear);
    // 2 pás internas de mistura
    [-1, 1].forEach(function (sd) {
      const blade = new T.Mesh(new T.BoxGeometry(2.2, 32, 7.5), drumDarkM);
      blade.position.set(sd * 20, -4, 0); blade.rotation.z = sd * 0.25; tb.add(blade);
    });
  }

  // ---- 2. Carrinho de mão metálico (caçamba trapezoidal verde, pneu com aro, varais com manoplas e pés)
  function buildCarrinhoMao(ctx, g) {
    const T = ctx.T, K = ctx.K, MT = ctx.MT, M = ctx.M;
    const trayM = MT.phoShared('#4d6952', 38, '#b8c8ba', { side: T.DoubleSide });
    const frameM = M.steel || MT.lamShared('#9ea6ad');
    const tireM = M.foot || MT.lamShared('#1e2226');
    const gripM = MT.lamShared('#23272b');

    // caçamba metálica oca (base + 4 paredes inclinadas + borda superior dobrada)
    const trayGeo = new T.CylinderGeometry(35, 22, 24, 4, 1, true);
    trayGeo.rotateY(Math.PI / 4);
    trayGeo.scale(1.18, 1.0, 0.88);
    const tray = new T.Mesh(trayGeo, trayM);
    tray.position.set(0, 44, 0); tray.castShadow = true; tray.receiveShadow = true; g.add(tray);
    const floor = new T.Mesh(new T.BoxGeometry(36, 1.2, 27), trayM);
    floor.position.set(0, 32.5, 0); g.add(floor);
    // borda reforçada superior da caçamba
    const rimPts = [[-29, -21.5], [29, -21.5], [29, 21.5], [-29, 21.5]];
    for (let i = 0; i < 4; i++) {
      const a = rimPts[i], b = rimPts[(i + 1) % 4];
      K.rod(g, [a[0], a[1], 56], [b[0], b[1], 56], 1.1, trayM, 8);
    }

    // roda dianteira pneumática (lado -X) com pneu, aro metálico e eixo (y = 17.7 para apoiar em y = 0)
    const tire = new T.Mesh(new T.TorusGeometry(13.5, 4.2, 10, 24), tireM);
    tire.position.set(-46, 17.7, 0); g.add(tire);
    const hub = new T.Mesh(new T.CylinderGeometry(9.2, 9.2, 4.2, 18), frameM);
    hub.rotation.x = Math.PI / 2; hub.position.set(-46, 17.7, 0); g.add(hub);
    K.rod(g, [-46, -8, 17.7], [-46, 8, 17.7], 1.2, frameM, 10);

    // 2 varais tubulares com manoplas de borracha preta + pés de apoio em U
    [-1, 1].forEach(function (sd) {
      K.rod(g, [-46, sd * 6, 17.7], [-16, sd * 14, 31], 1.5, frameM, 10);
      K.rod(g, [-16, sd * 14, 31], [62, sd * 21, 52], 1.5, frameM, 10);
      // manopla preta na ponta
      K.rod(g, [50, sd * 19.9, 48.8], [64, sd * 21.3, 52.6], 2.0, gripM, 10);
      // pé de apoio metálico
      K.rod(g, [14, sd * 16, 39], [22, sd * 17, 0.8], 1.4, frameM, 10);
      K.rod(g, [34, sd * 18, 44], [22, sd * 17, 0.8], 1.2, frameM, 10);
    });
    // travessa inferior ligando os dois pés
    K.rod(g, [22, -17, 1.4], [22, 17, 1.4], 1.3, frameM, 8);
  }

  // ---- 3. Tambor plástico azul 200 L (PEAD com anéis de reforço, borda e tampões superiores)
  function buildTamborAzul(ctx, g) {
    const T = ctx.T, K = ctx.K, MT = ctx.MT;
    const blueM = MT.phoShared('#3c5e8a', 36, '#9cb4d1');
    const ringM = MT.phoShared('#2f4d73', 28);
    const capM = MT.lamShared('#1a1f26');

    const pts = [
      [0.01, 0], [26.5, 0], [28.2, 2.2], [28.2, 24], [29.4, 25.5], [29.4, 28.5], [28.2, 30],
      [28.2, 58], [29.4, 59.5], [29.4, 62.5], [28.2, 64], [28.2, 85.5], [26.8, 88.5],
      [28.2, 89.2], [27.6, 90.2], [25.0, 90.2], [24.2, 88.2], [0.01, 88.2]
    ].map(function (q) { return new T.Vector2(q[0], q[1]); });
    const drum = new T.Mesh(new T.LatheGeometry(pts, 28), blueM);
    drum.castShadow = true; drum.receiveShadow = true; g.add(drum);
    // 2 tampões superiores (2" e 3/4") + alça rebaixada
    K.cyl(g, -11, 0, 88.2, 3.4, 2.2, capM, 16);
    K.cyl(g, 11, 0, 88.2, 2.1, 1.8, capM, 14);
    K.cyl(g, 0, 0, 88.0, 24.5, 0.2, ringM, 24);
  }

  // ---- 4. Prédio acadêmico externo (bloco de aulas 3 pavimentos com pilares, janelas em fita, marquise e caixa d'água)
  function buildBlocoAcademico(ctx, g, opts) {
    const T = ctx.T, B = ctx.K.box, MT = ctx.MT;
    const o = opts || {};
    const W = o.w || 900, D = o.d || 320, H = o.h || 780;
    const wallM = MT.lamShared('#e4ddd0');
    const trimM = MT.lamShared('#c9c1b2');
    const baseM = MT.lamShared('#7c7972');
    const winM = o.winMat || MT.phoShared('#4d6f82', 95, '#d8eef8');
    const mullM = MT.lamShared('#444e56');
    const roofM = MT.lamShared('#9a968e');

    // embasamento + corpo principal + platibanda superior com rufo
    B(g, 0, 0, 0, W, D, 48, baseM);
    B(g, 0, 0, 48, W, D, H - 96, wallM);
    B(g, -8, -8, H - 48, W + 16, D + 16, 48, trimM);
    B(g, 16, 16, H - 18, W - 32, D - 32, 18, roofM);

    // pilares estruturais aparentes nas faces frontais e traseiras
    const nBays = Math.max(3, Math.round(W / 180));
    const bayW = W / nBays;
    for (let i = 0; i <= nBays; i++) {
      const px = i * bayW - 14;
      B(g, px, -10, 48, 28, 12, H - 96, trimM, false);
      B(g, px, D - 2, 48, 28, 12, H - 96, trimM, false);
    }

    // 3 pavimentos de janelas em fita com caixilhos de alumínio nas 2 fachadas longas
    const floors = [110, 330, 550];
    floors.forEach(function (fz) {
      for (let i = 0; i < nBays; i++) {
        const wx = i * bayW + 22, ww = bayW - 44;
        // fachada frente (-Y) e fundo (+Y)
        B(g, wx, -3.5, fz, ww, 4.5, 115, winM, false);
        B(g, wx, D - 1.0, fz, ww, 4.5, 115, winM, false);
        // peitoril / brise horizontal
        B(g, wx - 4, -9, fz - 8, ww + 8, 10, 8, trimM, false);
        B(g, wx - 4, D - 1, fz - 8, ww + 8, 10, 8, trimM, false);
        // montante vertical central
        B(g, wx + ww / 2 - 3, -5, fz, 6, 6, 115, mullM, false);
        B(g, wx + ww / 2 - 3, D - 1, fz, 6, 6, 115, mullM, false);
      }
    });

    // marquise térrea de entrada na fachada frontal
    const entW = Math.min(240, W * 0.34), entX = (W - entW) / 2;
    B(g, entX, -58, 220, entW, 60, 16, trimM, false);
    B(g, entX + 18, -3, 48, entW - 36, 5, 170, winM, false);

    // casa de máquinas / caixa d'água no topo do prédio
    const phW = Math.min(220, W * 0.28), phD = Math.min(140, D * 0.45);
    B(g, W * 0.14, (D - phD) / 2, H, phW, phD, 110, trimM);
    B(g, W * 0.14 - 6, (D - phD) / 2 - 6, H + 110, phW + 12, phD + 12, 12, baseM);
  }

  // ---- 5. Módulo de gradil metálico do pátio (com mureta de concreto, pilares e grades)
  function buildGradilPatio(ctx, g) {
    const B = ctx.K.box, MT = ctx.MT;
    const curbM = MT.lamShared('#a7a59e');
    const postM = MT.lamShared('#2d3632');
    const barM = MT.lamShared('#3b4641');

    // mureta de concreto na base + 2 pilares metálicos + 3 travessas horizontais + barras verticais
    B(g, 0, -6, 0, 240, 12, 18, curbM);
    B(g, 0, -3.5, 18, 7, 7, 182, postM);
    B(g, 233, -3.5, 18, 7, 7, 182, postM);
    [26, 110, 192].forEach(function (zz) { B(g, 7, -1.8, zz, 226, 3.6, 3.5, barM); });
    for (let x = 18; x <= 222; x += 18) B(g, x - 1.4, -1.3, 26, 2.8, 2.6, 168, barM, false);
  }


  // Textura procedural compartilhada de ramagem/folhas com transparência (alphaTest) para vegetação do Cariri
  let _leafCardTex = null;
  function getLeafCardTex(T) {
    if (_leafCardTex) return _leafCardTex;
    if (typeof document === 'undefined' || !document.createElement) return null;
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
    const gc = cv.getContext('2d');
    if (!gc) return null;
    gc.clearRect(0, 0, 128, 128);
    let s = 413;
    function rn() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    for (let i = 0; i < 62; i++) {
      const a = rn() * 6.283, r = Math.sqrt(rn()) * 44;
      const cx = 64 + Math.cos(a) * r, cy = 64 + Math.sin(a) * r;
      const rx = 6 + rn() * 9, ry = 4 + rn() * 6;
      const shade = Math.floor(195 + rn() * 60);
      gc.fillStyle = 'rgb(' + shade + ',' + shade + ',' + shade + ')';
      gc.beginPath(); gc.ellipse(cx, cy, rx, ry, rn() * 3.14, 0, 6.283); gc.fill();
    }
    const tx = new T.CanvasTexture(cv);
    if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
    tx.userData = { shared: true };
    _leafCardTex = tx;
    return tx;
  }

  const _foliageMatCache = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function getFoliageMat(T, MT, hex, tex, alphaTest, emInt) {
    let bucket = _foliageMatCache ? _foliageMatCache.get(MT) : null;
    if (!bucket) { bucket = {}; if (_foliageMatCache) _foliageMatCache.set(MT, bucket); }
    const key = hex + '|' + (tex ? 1 : 0) + '|' + alphaTest + '|' + emInt;
    if (bucket[key]) return bucket[key];
    const col = MT.col(hex);
    const opts = { color: col, map: tex || null, alphaTest: tex ? alphaTest : 0, side: T.DoubleSide };
    if (emInt) { opts.emissive = col; opts.emissiveIntensity = emInt; }
    const m = new T.MeshLambertMaterial(opts);
    m.userData = { shared: true };
    bucket[key] = m;
    return m;
  }

  // ---- 6. Arbusto do Cariri (ramagem baixa irregular com cartas foliares, apoiado em y = 0)
  function buildArbustoPatio(ctx, g) {
    const T = ctx.T, K = ctx.K, MT = ctx.MT;
    const cols = ['#4a6640', '#5b774c', '#6e8759'];
    const barkM = MT.lamShared('#5a4b3d');
    const lTex = getLeafCardTex(T);
    // pequenos galhos lenhosos na base (apoiados em y >= 0)
    if (K && K.rod) {
      for (let i = 0; i < 4; i++) {
        const a = i * 1.57 + 0.3;
        K.rod(g, [0, 0, 1.4], [Math.cos(a) * 15, Math.sin(a) * 15, 18], 1.3, barkM, 5);
      }
    }
    const mats = cols.map(function (c) {
      return getFoliageMat(T, MT, c, lTex, 0.42, 0);
    });
    const cardGeo = new T.PlaneGeometry(34, 22);
    [
      [0, 0, 14, 0, 0.18, 0], [-14, 7, 13.5, 1.1, -0.22, 1], [15, -6, 14, 2.2, 0.16, 2],
      [4, 12, 13.5, 0.6, 0.22, 1], [-8, -11, 13.5, 1.8, -0.18, 0], [10, 9, 18, 2.7, 0.1, 2]
    ].forEach(function (q) {
      const m = new T.Mesh(cardGeo, mats[q[5]]);
      m.position.set(q[0], q[2], q[1]);
      m.rotation.set(q[4], q[3], 0);
      m.castShadow = true; m.receiveShadow = true; g.add(m);
    });
    g.updateMatrixWorld(true);
    const bb = new T.Box3().setFromObject(g);
    if (!bb.isEmpty() && Math.abs(bb.min.y) > 0.01) {
      g.children.forEach(function (ch) { ch.position.y -= bb.min.y; });
    }
  }

  // ---- 7. Poste de iluminação LED do campus (base de concreto, fuste escalonado, braço inclinado, luminária e poça de luz)
  function buildPosteCampus(ctx, g, opts) {
    const T = ctx.T, K = ctx.K, MT = ctx.MT;
    const o = opts || {};
    const concM = MT.lamShared('#9d9b94');
    const poleM = MT.phoShared('#333c44', 50, '#b8c4ce');
    const headM = MT.phoShared('#262e35', 45);
    const bulbM = o.bulbMat || MT.basicShared('#e5edf2', { toneMapped: false });

    // base de concreto + flange metálica + fuste em 2 seções (altura total ~430 cm)
    K.cyl(g, 0, 0, 0, 14, 24, concM, 10);
    K.cyl(g, 0, 0, 24, 9.5, 3, poleM, 10);
    K.cyl(g, 0, 0, 27, 6.2, 220, poleM, 12);
    K.cyl(g, 0, 0, 247, 4.6, 178, poleM, 12);
    // braço inclinado + luminária LED moderna
    K.rod(g, [0, 0, 412], [52, 0, 434], 2.8, poleM, 10);
    K.box(g, 42, -11, 431, 36, 22, 7.5, headM);
    K.box(g, 46, -8.5, 429.4, 28, 17, 1.8, bulbM, false);
    // poça / halo de luz suave no chão à noite (opcional)
    if (o.glowMat) {
      const pool = new T.Mesh(new T.PlaneGeometry(340, 340), o.glowMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(58, 0.8, 0);
      pool.castShadow = false; pool.receiveShadow = false;
      pool.userData.ns = true; pool.raycast = function () {};
      g.add(pool);
    }
  }

  // ---- 8. Banco de madeira e ferro do campus (L=165, D=50)
  function buildBancoMadeira(ctx, g) {
    const B = ctx.K.box, K = ctx.K, M = ctx.M, MT = ctx.MT;
    const ironM = MT.phoShared('#2a3138', 45);
    const woodM = M.wood || MT.lamShared('#9b6137');

    // 3 suportes em ferro (pés dianteiros/traseiros, travessa de assento e montante inclinado do encosto)
    [-72, 0, 72].forEach(function (x) {
      B(g, x - 2.5, -20, 0, 5, 5, 44, ironM);
      B(g, x - 2.5, 16, 0, 5, 5, 44, ironM);
      B(g, x - 2.2, -20, 40, 4.4, 41, 4, ironM);
      B(g, x - 2.0, -18, 14, 4, 34, 3, ironM, false);
      K.rod(g, [x, 18.5, 42], [x, 27, 86], 2.3, ironM, 8);
    });
    // 4 ripas do assento + 3 ripas do encosto
    [-16, -6.5, 3, 12.5].forEach(function (yy) {
      B(g, -82.5, yy - 3.5, 44, 165, 7, 3.2, woodM);
    });
    [[21.5, 54], [23.8, 67], [26.2, 80]].forEach(function (q) {
      B(g, -82.5, q[0] - 2.2, q[1], 165, 3.4, 9.5, woodM);
    });
  }

  // ---- 9. Conjunto de 4 lixeiras seletivas em suporte metálico (azul, vermelho, verde, amarelo)
  function buildLixeirasSeletivas(ctx, g) {
    const B = ctx.K.box, K = ctx.K, MT = ctx.MT;
    const frameM = MT.phoShared('#38414a', 55, '#cfd6dc');
    const roofM = MT.lamShared('#cbd2d8');
    const cols = ['#466a99', '#a64d4d', '#477a58', '#b89b44'];

    // estrutura com 2 pilares, travessa central e cobertura leve
    [-86, 86].forEach(function (x) {
      B(g, x - 3.5, -10, 0, 7, 20, 2.5, frameM, false);
      B(g, x - 2.5, -2.5, 2.5, 5, 5, 126, frameM);
    });
    B(g, -86, -2, 58, 172, 4, 4, frameM);
    B(g, -92, -24, 128, 184, 48, 3.5, roofM);
    cols.forEach(function (hex, i) {
      const cx = -60 + i * 40;
      const binM = MT.phoShared(hex, 42, '#ffffff');
      const lidM = MT.lamShared('#2a3138');
      K.cyl(g, cx, 0, 26, 13.5, 56, binM, 16);
      K.cyl(g, cx, 0, 82, 14.2, 5, lidM, 16);
      K.cyl(g, cx, 0, 87, 11.5, 8, binM, 16);
      // etiqueta frontal branca
      B(g, cx - 7, -14.2, 50, 14, 0.8, 12, MT.lamShared('#f8fafc'), false);
    });
  }

  // ---- 10. Bicicletário metálico (base + 5 arcos tubulares)
  function buildBicicletario(ctx, g) {
    const T = ctx.T, B = ctx.K.box, K = ctx.K, M = ctx.M, MT = ctx.MT;
    const baseM = MT.lamShared('#484e54');
    const tubeM = M.steel || MT.phoShared('#bfc6cc', 85, '#ffffff');

    B(g, -110, -35, 0, 220, 70, 4, baseM);
    for (let i = 0; i < 5; i++) {
      const x = -84 + i * 42;
      K.cyl(g, x, -20, 4, 2.2, 54, tubeM, 10);
      K.cyl(g, x, 20, 4, 2.2, 54, tubeM, 10);
      const arch = new T.Mesh(new T.TorusGeometry(20, 2.2, 8, 16, Math.PI), tubeM);
      arch.rotation.y = Math.PI / 2;
      arch.position.set(x, 58, 0);
      arch.castShadow = true; arch.receiveShadow = true;
      g.add(arch);
    }
  }

  // ---- 11. Totem de identificação do campus ('BLOCO B / GEOTECNIA / Lab. Mecânica dos Solos')
  function buildTotemCampus(ctx, g) {
    const T = ctx.T, B = ctx.K.box, MT = ctx.MT;
    const concM = MT.lamShared('#9b9890');
    const bodyM = MT.phoShared('#2c446e', 36, '#8fa6c7');
    const trimM = MT.phoShared('#d4dae0', 80, '#ffffff');

    B(g, -46, -18, 0, 92, 36, 16, concM);
    B(g, -36, -7, 16, 72, 14, 198, bodyM);
    B(g, -38, -8, 214, 76, 16, 6, trimM);
    B(g, -38, -8, 16, 5, 16, 198, trimM);
    const pTex = MT.plateTex
      ? MT.plateTex(['BLOCO B', 'GEOTECNIA', 'Lab. Mecânica dos Solos'], { w: 512, h: 680, bg: '#1e3a8a', fg: '#f8fafc', weight: 700 })
      : null;
    if (pTex) {
      pTex.anisotropy = 8;
      const pm = new T.MeshBasicMaterial({ map: pTex });
      const f1 = new T.Mesh(new T.PlaneGeometry(62, 108), pm);
      f1.position.set(2, 142, 7.4); g.add(f1);
      const f2 = new T.Mesh(new T.PlaneGeometry(62, 108), pm);
      f2.rotation.y = Math.PI;
      f2.position.set(2, 142, -7.4); g.add(f2);
    }
  }

  // ---- 12. Lago ornamental do campus (margem, espelho d'água elíptico, 18 pedras e vegetação marginal)
  function buildLagoCampus(ctx, g, opts) {
    const T = ctx.T, MT = ctx.MT;
    const o = opts || {};
    const rx = o.rx || 360, rz = o.rz || 230;
    const rimM = MT.lamShared('#8b7d66');
    const waterM = o.waterMat || MT.phoShared('#2b7a94', 110, '#d9f4ff', { transparent: true, opacity: 0.9 });
    const rockCols = ['#7e7b74', '#6d6a63', '#928e85'];
    const reedCols = ['#4d7c3f', '#5d8f4a', '#3f6934'];

    // margem de terra/pedrisco + lâmina d'água
    const rim = new T.Mesh(new T.CircleGeometry(1, 36), rimM);
    rim.rotation.x = -Math.PI / 2; rim.scale.set(rx + 36, rz + 32, 1); rim.position.y = 0.2;
    rim.userData.ns = true; g.add(rim);
    const water = new T.Mesh(new T.CircleGeometry(1, 36), waterM);
    water.rotation.x = -Math.PI / 2; water.scale.set(rx, rz, 1); water.position.y = 1.2;
    water.userData.ns = true; g.add(water);

    // 18 pedras orgânicas contornando a margem
    let sd = 919;
    function rn() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + (rn() - 0.5) * 0.18;
      const rad = 16 + rn() * 24;
      const px = Math.cos(a) * (rx + 8 + rn() * 14);
      const pz = Math.sin(a) * (rz + 8 + rn() * 14);
      const rock = new T.Mesh(new T.IcosahedronGeometry(rad, 1), MT.lamShared(rockCols[i % 3]));
      const sy = 0.45 + rn() * 0.25;
      rock.scale.set(1.1 + rn() * 0.4, sy, 0.85 + rn() * 0.35);
      rock.position.set(px, rad * sy * 0.55, pz);
      rock.rotation.y = rn() * 6.28;
      g.add(rock);
    }
    // M34: vegetação marginal do lago em lâminas cruzadas (sem cones)
    const lTex = getLeafCardTex(T);
    const reedGeo = new T.PlaneGeometry(34, 38);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.22;
      const px = Math.cos(a) * (rx + 18);
      const pz = Math.sin(a) * (rz + 18);
      const rMat = getFoliageMat(T, MT, reedCols[i % 3], lTex, 0.38, 0);
      for (let k = 0; k < 2; k++) {
        const card = new T.Mesh(reedGeo, rMat);
        card.position.set(px, 16, pz);
        card.rotation.y = a + k * (Math.PI / 2);
        card.userData.ns = true;
        g.add(card);
      }
    }
  }

  // ---- 13. Passarela coberta do campus (piso cimentado, pilares metálicos e cobertura com platibanda)
  function buildPassarelaCoberta(ctx, g, opts) {
    const B = ctx.K.box, MT = ctx.MT;
    const o = opts || {};
    const L = o.len || 1100, W = o.w || 220, H = o.h || 265;
    const floorM = MT.lamShared('#c6c3ba');
    const curbM = MT.lamShared('#9d9b94');
    const postM = MT.phoShared('#3a454f', 55, '#c7d2dc');
    const roofM = MT.lamShared('#dfe3e6');
    const trimM = MT.lamShared('#63707a');

    // piso + meio-fio lateral
    B(g, 0, -W / 2, 0, L, W, 6, floorM, false);
    B(g, 0, -W / 2 - 6, 0, L, 6, 8, curbM, false);
    B(g, 0, W / 2, 0, L, 6, 8, curbM, false);
    // pilares espaçados ao longo do comprimento
    const nSpans = Math.max(2, Math.round(L / 275));
    for (let i = 0; i <= nSpans; i++) {
      const x = (i / nSpans) * (L - 14) + 7;
      [-W / 2 + 12, W / 2 - 12].forEach(function (yy) {
        B(g, x - 7, yy - 7, 6, 14, 14, 5, curbM, false);
        B(g, x - 4.5, yy - 4.5, 11, 9, 9, H - 11, postM);
      });
      B(g, x - 3.5, -W / 2 + 8, H - 10, 7, W - 16, 10, postM, false);
    }
    // vigas longitudinais + cobertura com platibanda
    B(g, 0, -W / 2 + 8, H - 10, L, 7, 10, postM, false);
    B(g, 0, W / 2 - 15, H - 10, L, 7, 10, postM, false);
    B(g, -18, -W / 2 - 18, H, L + 36, W + 36, 12, roofM);
    B(g, -20, -W / 2 - 20, H + 12, L + 40, W + 40, 14, trimM);
  }

  // ---- 14. Estacionamento do campus (escala real 1:1 cm, 2 fileiras de 5 vagas e 6 veículos detalhados)
  function buildEstacionamento(ctx, g) {
    const T = ctx.T, B = ctx.K.box, K = ctx.K, MT = ctx.MT;
    const W = 1440, D = 1220;
    const asphM = MT.lamShared('#3a3f45');
    const curbM = MT.lamShared('#aba8a0');
    const stopM = MT.lamShared('#949188');
    const lineM = MT.lamShared('#e6e8ea');
    const glassM = MT.phoShared('#20313d', 110, '#cbe5f5');
    const tireM = MT.lamShared('#191d21');
    const rimM = MT.phoShared('#c8cfd6', 85, '#ffffff');
    const trimM = MT.lamShared('#23282e');
    const chromeM = MT.phoShared('#cfd6dc', 95, '#ffffff');
    const headM = MT.lamShared('#fef9c3');
    const turnM = MT.lamShared('#d98a26');
    const tailM = MT.lamShared('#b82328');
    const plateM = MT.lamShared('#eef2f6');
    const shadowM = new T.MeshBasicMaterial({
      color: 0x0e1216, transparent: true, opacity: 0.34, depthWrite: false
    });

    // base de asfalto + meio-fio
    B(g, 0, 0, 0, W, D, 2.0, asphM, false);
    B(g, -12, -12, 0, W + 24, 12, 12, curbM, false);
    B(g, -12, D, 0, W + 24, 12, 12, curbM, false);
    B(g, -12, 0, 0, 12, D, 12, curbM, false);
    B(g, W, 0, 0, 12, D, 12, curbM, false);

    // faixas de vagas em escala real (2 fileiras x 5 vagas de 260 x 460 cm + corredor central de 240 cm)
    for (let i = 0; i <= 5; i++) {
      const lx = 70 + i * 260;
      B(g, lx - 4, 24, 2.2, 8, 460, 0.5, lineM, false);
      B(g, lx - 4, D - 484, 2.2, 8, 460, 0.5, lineM, false);
    }
    B(g, 70, 24, 2.2, 1300, 8, 0.5, lineM, false);
    B(g, 70, D - 32, 2.2, 1300, 8, 0.5, lineM, false);
    // batentes de concreto (roda-teto) em cada vaga + faixa tracejada no corredor central
    for (let i = 0; i < 5; i++) {
      const sx = 70 + i * 260 + 45;
      B(g, sx, 56, 2.0, 170, 16, 11, stopM, false);
      B(g, sx, D - 72, 2.0, 170, 16, 11, stopM, false);
      B(g, sx + 35, D / 2 - 4, 2.2, 110, 8, 0.5, lineM, false);
    }

    const wheelGeos = {};
    function addWheel(cg, wx, wz, rad) {
      let wg = wheelGeos[rad];
      if (!wg) {
        wg = wheelGeos[rad] = [
          new T.CylinderGeometry(rad, rad, 22, 14),
          new T.CylinderGeometry(rad * 0.60, rad * 0.60, 23.2, 12),
          new T.CylinderGeometry(rad * 0.22, rad * 0.22, 24.0, 8)
        ];
      }
      const tire = new T.Mesh(wg[0], tireM);
      tire.rotation.x = Math.PI / 2;
      tire.position.set(wx, rad, wz);
      cg.add(tire);
      const rim = new T.Mesh(wg[1], rimM);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(wx, rad, wz);
      cg.add(rim);
      const cap = new T.Mesh(wg[2], trimM);
      cap.rotation.x = Math.PI / 2;
      cap.position.set(wx, rad, wz);
      cg.add(cap);
    }

    // Veículos em escala real (1 unidade = 1 cm): sedan, hatch ou pickup
    function addCar(cx, cy, rotY, hex, style) {
      const cg = new T.Group();
      cg.position.set(cx, 2.0, cy);
      cg.rotation.y = rotY;
      const bodyM = MT.phoShared(hex, 68, '#ffffff');
      const isPickup = style === 'pickup';
      const isHatch = style === 'hatch';
      const L = isPickup ? 468 : (isHatch ? 396 : 438);
      const halfL = L / 2;
      const halfW = isPickup ? 93 : 89;
      const wRad = isPickup ? 33 : 29;
      const baseZ = isPickup ? 32 : 24;
      const bodyH = isPickup ? 56 : 50;
      const cabH = isPickup ? 62 : 54;

      // sombra de contato no asfalto
      const sh = new T.Mesh(new T.PlaneGeometry(L + 26, halfW * 2 + 24), shadowM);
      sh.rotation.x = -Math.PI / 2;
      sh.position.set(0, 0.6, 0);
      sh.userData.ns = true;
      cg.add(sh);

      // para-choques dianteiro e traseiro + saia inferior
      B(cg, halfL - 10, -halfW + 3, baseZ - 4, 16, halfW * 2 - 6, 22, trimM);
      B(cg, -halfL - 6, -halfW + 3, baseZ - 4, 16, halfW * 2 - 6, 22, trimM);
      B(cg, -halfL + 16, -halfW + 2, baseZ - 2, L - 32, halfW * 2 - 4, 12, trimM, false);

      // carroceria principal
      B(cg, -halfL + 4, -halfW, baseZ + 8, L - 8, halfW * 2, bodyH, bodyM);
      // capô levemente mais alto no centro
      B(cg, halfL - 122, -halfW + 10, baseZ + bodyH + 6, 110, halfW * 2 - 20, 6, bodyM, false);

      // cabine conforme o tipo de veículo
      const cabX0 = isPickup ? -34 : (isHatch ? -halfL + 34 : -118);
      const cabLen = isPickup ? 148 : (isHatch ? 210 : 214);
      const cabTopZ = baseZ + bodyH + 8;
      B(cg, cabX0, -halfW + 11, cabTopZ, cabLen, halfW * 2 - 22, cabH, bodyM);
      // teto levemente arredondado/chanfrado
      B(cg, cabX0 + 10, -halfW + 17, cabTopZ + cabH, cabLen - 20, halfW * 2 - 34, 6, bodyM, false);

      // janelas laterais + colunas B escuras
      B(cg, cabX0 + 14, -halfW + 9.5, cabTopZ + 7, cabLen - 28, halfW * 2 - 19, cabH - 14, glassM, false);
      B(cg, cabX0 + cabLen * 0.50 - 5, -halfW + 8.8, cabTopZ + 4, 10, halfW * 2 - 17.6, cabH - 6, trimM, false);

      // para-brisa dianteiro inclinado + vidro traseiro
      const ws = new T.Mesh(new T.BoxGeometry(6, cabH + 8, halfW * 2 - 28), glassM);
      ws.position.set(cabX0 + cabLen + 11, cabTopZ + cabH * 0.48, 0);
      ws.rotation.z = 0.42;
      cg.add(ws);
      const rw = new T.Mesh(new T.BoxGeometry(6, cabH + 2, halfW * 2 - 28), glassM);
      rw.position.set(cabX0 - (isPickup ? 2 : 9), cabTopZ + cabH * 0.48, 0);
      rw.rotation.z = isPickup ? 0.06 : -0.34;
      cg.add(rw);

      // caçamba + santo-antônio na pickup
      if (isPickup) {
        const bedLen = cabX0 - (-halfL + 14);
        B(cg, -halfL + 14, -halfW + 12, baseZ + bodyH - 4, bedLen - 6, halfW * 2 - 24, 14, trimM, false);
        B(cg, cabX0 - 12, -halfW + 8, cabTopZ, 10, 10, cabH - 6, trimM, false);
        B(cg, cabX0 - 12, halfW - 18, cabTopZ, 10, 10, cabH - 6, trimM, false);
        B(cg, cabX0 - 12, -halfW + 8, cabTopZ + cabH - 12, 10, halfW * 2 - 16, 8, trimM, false);
      }

      // retrovisores laterais
      const mirX = cabX0 + cabLen - 16;
      [-1, 1].forEach(function (sd) {
        B(cg, mirX, sd > 0 ? halfW - 2 : -halfW - 14, cabTopZ + 4, 14, 16, 10, bodyM, false);
      });

      // grade dianteira com friso cromado + faróis + setas + placas
      B(cg, halfL - 1, -44, baseZ + 22, 4, 88, 20, trimM, false);
      B(cg, halfL + 1.5, -40, baseZ + 30, 2, 80, 4, chromeM, false);
      [-1, 1].forEach(function (sd) {
        const hy = sd > 0 ? halfW - 36 : -halfW + 10;
        B(cg, halfL - 1, hy, baseZ + 28, 4, 26, 15, headM, false);
        B(cg, halfL - 1, sd > 0 ? halfW - 10 : -halfW + 2, baseZ + 28, 4, 8, 15, turnM, false);
        // lanternas traseiras
        B(cg, -halfL - 1, hy, baseZ + 32, 4, 28, 16, tailM, false);
      });
      // placas dianteira e traseira
      B(cg, halfL + 5.5, -20, baseZ + 2, 1.5, 40, 12, plateM, false);
      B(cg, -halfL - 6.5, -20, baseZ + 6, 1.5, 40, 12, plateM, false);

      // 4 rodas proporcionais com pneus e calotas metálicas
      const wxOff = halfL - 76;
      const wzOff = halfW - 6;
      addWheel(cg, -wxOff, -wzOff, wRad);
      addWheel(cg, -wxOff,  wzOff, wRad);
      addWheel(cg,  wxOff, -wzOff, wRad);
      addWheel(cg,  wxOff,  wzOff, wRad);

      g.add(cg);
    }

    // 6 veículos em escala real distribuídos nas 2 fileiras de vagas
    addCar(200, 260,  Math.PI / 2, '#cfd5dc', 'sedan');
    addCar(460, 265, -Math.PI / 2, '#2a4166', 'hatch');
    addCar(980, 255,  Math.PI / 2, '#eceef0', 'pickup');
    addCar(1240, 260, -Math.PI / 2, '#6e2630', 'sedan');
    addCar(460, D - 260, -Math.PI / 2, '#4a525c', 'pickup');
    addCar(980, D - 265,  Math.PI / 2, '#3a5448', 'hatch');
  }

  // ---- 15. Vegetação do Cariri realista (Ipês, Mangueira, Flamboyant, Juazeiro, Angico, Cajueiro + Palmeira Carnaúba)
  const BR_TREE_SPECIES = {
    ipe_rosa:    { trunk: '#5c5046', bark: '#4a3f37', crown: ['#b8688a', '#c97e9e', '#9c5272'], leaf: '#4b6840', petals: '#be7090', spread: 1.08, flat: 0.62, h: 305 },
    ipe_branco:  { trunk: '#6e645b', bark: '#584f48', crown: ['#e4e2da', '#d8d5cc', '#edeae2'], leaf: '#546e48', petals: '#e4e2da', spread: 0.98, flat: 0.68, h: 285 },
    ipe_amarelo: { trunk: '#5a4c3e', bark: '#473b30', crown: ['#c99e3a', '#d6ae4e', '#b3882b'], leaf: '#4d6840', petals: '#cfa440', spread: 1.10, flat: 0.60, h: 315 },
    mangueira:   { trunk: '#4e3f32', bark: '#3d3126', crown: ['#3c5c37', '#4a6c44', '#5a7a50'], leaf: '#355432', petals: null,      spread: 1.24, flat: 0.58, h: 295 },
    flamboyant:  { trunk: '#6b635a', bark: '#554e47', crown: ['#b8523a', '#c86448', '#a3442e'], leaf: '#4b6c3e', petals: '#be5840', spread: 1.36, flat: 0.46, h: 280 },
    juazeiro:    { trunk: '#493c31', bark: '#382e25', crown: ['#365632', '#45683d', '#547849'], leaf: '#2f4d2c', petals: null,      spread: 1.30, flat: 0.60, h: 270 },
    angico:      { trunk: '#62564a', bark: '#4e4339', crown: ['#557045', '#678253', '#48623a'], leaf: '#445e37', petals: null,      spread: 1.14, flat: 0.50, h: 345 },
    cajueiro:    { trunk: '#58483a', bark: '#45382c', crown: ['#48663d', '#5a784a', '#6b8454'], leaf: '#3e5a34', petals: null,      spread: 1.38, flat: 0.54, h: 245 }
  };

  function buildArvoreBrasileira(ctx, g, opts) {
    const T = ctx.T, K = ctx.K, MT = ctx.MT;
    const o = opts || {};
    const sp = BR_TREE_SPECIES[o.species] || BR_TREE_SPECIES.ipe_rosa;
    const isFar = o.lod === 'far';
    const trunkM = MT.lamShared(sp.trunk);
    const barkM = MT.lamShared(sp.bark);
    const lTex = getLeafCardTex(T);
    const crownMats = sp.crown.map(function (c) {
      return getFoliageMat(T, MT, c, lTex, 0.38, 0.16);
    });
    const leafM = getFoliageMat(T, MT, sp.leaf, lTex, 0.38, 0.15);
    const H = sp.h;

    // raízes sapopemas discretas apoiadas exatamente em y = 0 (nos exemplares próximos)
    if (!isFar) {
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        K.rod(g, [Math.cos(a) * 24, Math.sin(a) * 24, 3], [Math.cos(a) * 7, Math.sin(a) * 7, 34], 5.2, barkM, 7);
      }
    }
    // tronco retorcido típico do Cariri em 2 trechos
    K.cyl(g, 0, 0, 0, 13.5, H * 0.34, trunkM, isFar ? 6 : 9, 10.5);
    K.rod(g, [0, 0, H * 0.32], [10, -6, H * 0.62], 9.2, trunkM, isFar ? 6 : 8);

    const forkZ = H * 0.58;
    const branches = isFar ? [
      [10, -6, forkZ,  84 * sp.spread,  32 * sp.spread, H * 0.90, 5.0],
      [10, -6, forkZ, -78 * sp.spread,  46 * sp.spread, H * 0.92, 4.8],
      [10, -6, forkZ, -24 * sp.spread, -82 * sp.spread, H * 0.88, 4.6],
      [10, -6, forkZ,  66 * sp.spread, -62 * sp.spread, H * 0.86, 4.4]
    ] : [
      [10, -6, forkZ,  82 * sp.spread,  34 * sp.spread, H * 0.90, 4.8],
      [10, -6, forkZ, -76 * sp.spread,  48 * sp.spread, H * 0.92, 4.6],
      [10, -6, forkZ, -26 * sp.spread, -80 * sp.spread, H * 0.88, 4.5],
      [10, -6, forkZ,  68 * sp.spread, -60 * sp.spread, H * 0.86, 4.2],
      [10, -6, forkZ,   6 * sp.spread,  12 * sp.spread, H * 1.02, 4.4]
    ];

    const unitCard = new T.PlaneGeometry(1, 1);
    function addFoliageCluster(cx, cy, cz, size, mat, seed) {
      const cg = new T.Group();
      cg.position.set(cx, cz, cy);
      const nCards = isFar ? 2 : 3;
      for (let k = 0; k < nCards; k++) {
        const pl = new T.Mesh(unitCard, mat);
        pl.scale.set(size * (1.08 + (k % 2) * 0.14), size * sp.flat * (0.96 + k * 0.08), 1);
        pl.rotation.set((k - 0.5) * 0.28, seed + k * (Math.PI / nCards), (k === 1 ? 0.16 : -0.14));
        if (!isFar) { pl.castShadow = true; pl.receiveShadow = true; }
        cg.add(pl);
      }
      const topPl = new T.Mesh(unitCard, mat);
      topPl.scale.set(size * 1.14, size * 1.06, 1);
      topPl.rotation.set(-Math.PI / 2 + 0.16, seed, 0);
      topPl.position.y = size * sp.flat * 0.14;
      if (!isFar) { topPl.castShadow = true; topPl.receiveShadow = true; }
      cg.add(topPl);
      g.add(cg);
    }

    branches.forEach(function (b, idx) {
      K.rod(g, [b[0], b[1], b[2]], [b[3], b[4], b[5]], b[6], barkM, isFar ? 5 : 7);
      const szMain = (112 + (idx % 3) * 16) * sp.spread;
      addFoliageCluster(b[3], b[4], b[5] + 12, szMain, crownMats[idx % crownMats.length], idx * 1.1);
      if (!isFar) {
        const mx = (b[0] + b[3]) * 0.56, my = (b[1] + b[4]) * 0.56, mz = (b[2] + b[5]) * 0.56;
        const sx = b[3] * 0.78 + (idx % 2 ? 28 : -26), sy = b[4] * 0.78 + 20, sz = b[5] + 22;
        K.rod(g, [mx, my, mz], [sx, sy, sz], 2.8, barkM, 6);
        addFoliageCluster(sx, sy, sz + 8, szMain * 0.76, crownMats[(idx + 1) % crownMats.length], idx * 1.7 + 0.5);
        addFoliageCluster(b[3] * 0.72, b[4] * 0.72, b[5] - 10, szMain * 0.68, leafM, idx * 0.8 + 0.3);
      }
    });

    // coroa superior unindo os ramos principais
    addFoliageCluster(8, -4, H * 1.04, 138 * sp.spread, crownMats[1], 0.4);
    if (!isFar) addFoliageCluster(-12, 10, H * 0.96, 106 * sp.spread, leafM, 1.9);

    // pétalas caídas sutis ao redor da base para ipês e flamboyant
    if (!isFar && sp.petals && o.petals !== false) {
      const petM = MT.lamShared(sp.petals);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + (i % 3) * 0.25;
        const dist = 38 + (i % 4) * 24;
        const patch = new T.Mesh(new T.CircleGeometry(8 + (i % 3) * 4.5, 7), petM);
        patch.rotation.x = -Math.PI / 2;
        patch.position.set(Math.cos(a) * dist, 0.32, Math.sin(a) * dist);
        patch.castShadow = false; patch.receiveShadow = true;
        patch.userData.ns = true; patch.raycast = function () {};
        g.add(patch);
      }
    }
  }

  // ---- 16. Palmeira Carnaúba / Imperial do Cariri (tronco anelado curvo + coroa de palmas em leque)
  function buildPalmeiraCarnauba(ctx, g, opts) {
    const T = ctx.T, K = ctx.K, MT = ctx.MT;
    const o = opts || {};
    const isFar = o.lod === 'far';
    const H = o.h || 460;
    const trunkM = MT.lamShared('#7c6f60');
    const ringM = MT.lamShared('#64584b');
    const crownShaftM = MT.lamShared('#4f6b3e');
    const lTex = getLeafCardTex(T);
    const frondCols = ['#4b6e3e', '#5b7e4a', '#3e5e34'];
    const frondMats = frondCols.map(function (c) {
      return getFoliageMat(T, MT, c, lTex, 0.36, 0.16);
    });

    // tronco esguio em 4 segmentos levemente arqueados + anéis característicos
    const segs = [
      [0, 0, 0, 4, 2, H * 0.28, 13.5, 11.2],
      [4, 2, H * 0.27, 11, 5, H * 0.56, 11.2, 9.6],
      [11, 5, H * 0.55, 16, 7, H * 0.82, 9.6, 8.2],
      [16, 7, H * 0.81, 18, 8, H * 0.94, 8.2, 7.6]
    ];
    segs.forEach(function (s, idx) {
      K.rod(g, [s[0], s[1], s[2]], [s[3], s[4], s[5]], (s[6] + s[7]) * 0.5, idx === 3 ? crownShaftM : trunkM, isFar ? 6 : 8);
      if (!isFar && idx < 3) {
        K.cyl(g, s[3], s[4], s[5] - 4, s[7] + 1.4, 5, ringM, 8);
      }
    });

    // 2 anéis de palmas arqueadas com folhas abertas em leque
    const topX = 18, topY = 8, topZ = H * 0.94;
    const nFronds = isFar ? 8 : 11;
    const leafGeo = new T.PlaneGeometry(1, 1);
    for (let i = 0; i < nFronds; i++) {
      const tier = i < Math.ceil(nFronds * 0.6) ? 0 : 1;
      const a = (i / nFronds) * Math.PI * 2 + tier * 0.35;
      const reach = (tier === 0 ? 132 : 96) * (0.92 + (i % 3) * 0.08);
      const midR = reach * 0.55;
      const midZ = topZ + (tier === 0 ? 34 : 58);
      const endZ = topZ + (tier === 0 ? -18 : 26);
      const mx = topX + Math.cos(a) * midR, my = topY + Math.sin(a) * midR;
      const ex = topX + Math.cos(a) * reach, ey = topY + Math.sin(a) * reach;
      K.rod(g, [topX, topY, topZ], [mx, my, midZ], 2.4, crownShaftM, 5);
      K.rod(g, [mx, my, midZ], [ex, ey, endZ], 1.5, crownShaftM, 5);

      const mat = frondMats[i % frondMats.length];
      // leque foliar ao longo da palma (2 cartas inclinadas em V aberto)
      [-0.45, 0.45].forEach(function (tilt) {
        const pl = new T.Mesh(leafGeo, mat);
        pl.scale.set(reach * 0.88, 54, 1);
        pl.position.set((mx + ex) * 0.5, (midZ + endZ) * 0.5 - 4, (my + ey) * 0.5);
        pl.rotation.order = 'YXZ';
        pl.rotation.y = -a;
        pl.rotation.x = tilt;
        pl.rotation.z = tier === 0 ? -0.32 : 0.14;
        if (!isFar) { pl.castShadow = true; pl.receiveShadow = true; }
        g.add(pl);
      });
    }
  }

  // ---- 17. Muro perimetral do campus (emoldura o horizonte após os prédios acadêmicos)
  function buildMuroPerimetral(ctx, g, opts) {
    const B = ctx.K.box, MT = ctx.MT;
    const o = opts || {};
    const x0 = o.x0 != null ? o.x0 : -2050;
    const x1 = o.x1 != null ? o.x1 : 3150;
    const z0 = o.z0 != null ? o.z0 : -2530;
    const z1 = o.z1 != null ? o.z1 : 2770;
    const H = o.h || 265;

    const baseM = MT.lamShared('#8b8880');
    const wallM = MT.lamShared('#dcd4c5');
    const bandM = MT.lamShared('#cdc4b4');
    const pillarM = MT.lamShared('#c4bcb0');
    const capM = MT.lamShared('#a69f93');
    const gateM = MT.lamShared('#2d3632');

    function addSpan(xa, za, xb, zb, withGate) {
      const horiz = Math.abs(zb - za) < 1;
      const len = horiz ? Math.abs(xb - xa) : Math.abs(zb - za);
      const sx = Math.min(xa, xb), sz = Math.min(za, zb);
      const thick = 26;

      if (withGate && horiz && len > 1200) {
        const gateW = 540;
        const gStart = sx + (len - gateW) * 0.5;
        const gEnd = gStart + gateW;
        addSpan(sx, za, gStart, za, false);
        addSpan(gEnd, za, sx + len, za, false);
        // pórtico de entrada metálico com 2 pilares reforçados
        [gStart, gEnd].forEach(function (gx) {
          B(g, gx - 24, za - 24, 0, 48, 48, H + 52, pillarM, false);
          B(g, gx - 28, za - 28, H + 52, 56, 56, 12, capM, false);
        });
        B(g, gStart, za - 14, H + 12, gateW, 28, 22, pillarM, false);
        B(g, gStart + 24, za - 4, 10, gateW - 48, 8, 8, gateM, false);
        B(g, gStart + 24, za - 4, H - 16, gateW - 48, 8, 8, gateM, false);
        for (let bx = gStart + 42; bx < gEnd - 30; bx += 28) {
          B(g, bx, za - 3, 18, 5, 6, H - 34, gateM, false);
        }
        return;
      }

      if (horiz) {
        B(g, sx, za - thick / 2 - 4, 0, len, thick + 8, 34, baseM, false);
        B(g, sx, za - thick / 2, 34, len, thick, H - 46, wallM, false);
        B(g, sx, za - thick / 2 - 2, H - 62, len, thick + 4, 14, bandM, false);
        B(g, sx, za - thick / 2 - 6, H - 12, len, thick + 12, 14, capM, false);
        const nP = Math.max(2, Math.round(len / 380));
        for (let i = 0; i <= nP; i++) {
          const px = sx + (i / nP) * len;
          B(g, px - 18, za - 20, 0, 36, 40, H + 18, pillarM, false);
          B(g, px - 22, za - 24, H + 18, 44, 48, 10, capM, false);
        }
      } else {
        B(g, xa - thick / 2 - 4, sz, 0, thick + 8, len, 34, baseM, false);
        B(g, xa - thick / 2, sz, 34, thick, len, H - 46, wallM, false);
        B(g, xa - thick / 2 - 2, sz, H - 62, thick + 4, len, 14, bandM, false);
        B(g, xa - thick / 2 - 6, sz, H - 12, thick + 12, len, 14, capM, false);
        const nP = Math.max(2, Math.round(len / 380));
        for (let i = 0; i <= nP; i++) {
          const pz = sz + (i / nP) * len;
          B(g, xa - 20, pz - 18, 0, 40, 36, H + 18, pillarM, false);
          B(g, xa - 24, pz - 22, H + 18, 48, 44, 10, capM, false);
        }
      }
    }

    // 4 lados do recinto (lado norte com portão metálico do campus)
    addSpan(x0, z0, x1, z0, true);
    addSpan(x1, z0, x1, z1, false);
    addSpan(x0, z1, x1, z1, false);
    addSpan(x0, z0, x0, z1, false);
  }

  root.EduSolosModels.externo = {
    betoneira: buildBetoneira,
    carrinhoMao: buildCarrinhoMao,
    tamborAzul: buildTamborAzul,
    blocoAcademico: buildBlocoAcademico,
    gradilPatio: buildGradilPatio,
    arbustoPatio: buildArbustoPatio,
    posteCampus: buildPosteCampus,
    bancoMadeira: buildBancoMadeira,
    lixeirasSeletivas: buildLixeirasSeletivas,
    bicicletario: buildBicicletario,
    totemCampus: buildTotemCampus,
    lagoCampus: buildLagoCampus,
    passarelaCoberta: buildPassarelaCoberta,
    estacionamento: buildEstacionamento,
    arvoreBrasileira: buildArvoreBrasileira,
    palmeiraCarnauba: buildPalmeiraCarnauba,
    muroPerimetral: buildMuroPerimetral
  };

  // ---- Registro no catálogo do Estúdio 3D
  const C = root.EduSolosCatalog;
  if (!C) return;
  const CAT = 'Área Externa & Campus';

  C.register('betoneira_patio', {
    name: 'Betoneira 400 L (pátio)', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildBetoneira(ctx, g); return { g: g }; }
  });

  C.register('carrinho_mao', {
    name: 'Carrinho de mão metálico', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildCarrinhoMao(ctx, g); return { g: g }; }
  });

  C.register('tambor_azul', {
    name: 'Tambor plástico azul (200 L)', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildTamborAzul(ctx, g); return { g: g }; }
  });

  C.register('gradil_patio', {
    name: 'Módulo de gradil metálico', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildGradilPatio(ctx, g); return { g: g }; }
  });

  C.register('bloco_academico', {
    name: 'Bloco acadêmico (prédio externo)', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildBlocoAcademico(ctx, g); return { g: g }; }
  });

  C.register('arbusto_patio', {
    name: 'Arbusto ornamental do pátio', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildArbustoPatio(ctx, g); return { g: g }; }
  });
})(this);
