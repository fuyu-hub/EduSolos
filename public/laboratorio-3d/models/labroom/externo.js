// Modelos detalhados da Área Externa & Campus (pátio do laboratório, equipamentos de obra e prédios acadêmicos).
(function (root) {
  'use strict';

  root.EduSolosModels = root.EduSolosModels || {};

  // ---- 1. Betoneira 400 L (tambor bicônico com pás internas, cremalheira, volante, motor e 2 rodas)
  function buildBetoneira(ctx, g) {
    const T = ctx.T, B = ctx.K.box, K = ctx.K, MT = ctx.MT, M = ctx.M;
    const drumM = new T.MeshPhongMaterial({ color: MT.col('#e86f1c'), shininess: 55, specular: MT.col('#ffd9b8'), side: T.DoubleSide });
    const drumDarkM = MT.lam('#b85210');
    const frameM = new T.MeshPhongMaterial({ color: MT.col('#333c45'), shininess: 45 });
    const motorM = new T.MeshPhongMaterial({ color: MT.col('#2b333b'), shininess: 40 });
    const tireM = M.foot || MT.lam('#1e2226');
    const rimM = M.steel || MT.lam('#c4cbd1');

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
    // eixo + 2 rodas com pneu de borracha e aro metálico (lado direito)
    K.rod(g, [34, -30, 17], [34, 30, 17], 2.0, rimM, 12);
    [-31, 31].forEach(function (yy) {
      const tire = new T.Mesh(new T.TorusGeometry(13.5, 4.2, 10, 24), tireM);
      tire.position.set(34, 17, yy); g.add(tire);
      const hub = new T.Mesh(new T.CylinderGeometry(9.5, 9.5, 4.4, 18), rimM);
      hub.rotation.x = Math.PI / 2; hub.position.set(34, 17, yy); g.add(hub);
      const cap = new T.Mesh(new T.CylinderGeometry(2.6, 2.6, 5.4, 12), frameM);
      cap.rotation.x = Math.PI / 2; cap.position.set(34, 17, yy); g.add(cap);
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
    B(g, -47, -12, 34, 1.2, 24, 20, MT.lam('#1a1f24'), false);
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
    const trayM = new T.MeshPhongMaterial({ color: MT.col('#397841'), shininess: 48, specular: MT.col('#c7e6cb'), side: T.DoubleSide });
    const frameM = M.steel || MT.lam('#9ea6ad');
    const tireM = M.foot || MT.lam('#1e2226');
    const gripM = MT.lam('#23272b');

    // caçamba metálica oca (base + 4 paredes inclinadas + borda superior dobrada)
    const sh = new T.Shape();
    sh.moveTo(-26, -19); sh.lineTo(26, -19); sh.lineTo(26, 19); sh.lineTo(-26, 19); sh.closePath();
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

    // roda dianteira pneumática (lado -X) com pneu, aro metálico e eixo
    const tire = new T.Mesh(new T.TorusGeometry(13.5, 4.2, 10, 24), tireM);
    tire.position.set(-46, 17.5, 0); g.add(tire);
    const hub = new T.Mesh(new T.CylinderGeometry(9.2, 9.2, 4.2, 18), frameM);
    hub.rotation.x = Math.PI / 2; hub.position.set(-46, 17.5, 0); g.add(hub);
    K.rod(g, [-46, -8, 17.5], [-46, 8, 17.5], 1.2, frameM, 10);

    // 2 varais tubulares com manoplas de borracha preta + pés de apoio em U
    [-1, 1].forEach(function (sd) {
      K.rod(g, [-46, sd * 6, 17.5], [-16, sd * 14, 31], 1.5, frameM, 10);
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
    const blueM = new T.MeshPhongMaterial({ color: MT.col('#1f56b8'), shininess: 48, specular: MT.col('#a5c8ff') });
    const ringM = new T.MeshPhongMaterial({ color: MT.col('#184699'), shininess: 35 });
    const capM = MT.lam('#1a1f26');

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
    const wallM = MT.lam('#e4ddd0');
    const trimM = MT.lam('#c9c1b2');
    const baseM = MT.lam('#7c7972');
    const winM = new T.MeshPhongMaterial({ color: MT.col('#4d6f82'), shininess: 95, specular: MT.col('#d8eef8') });
    const mullM = MT.lam('#444e56');
    const roofM = MT.lam('#9a968e');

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
    const curbM = MT.lam('#a7a59e');
    const postM = MT.lam('#2d3632');
    const barM = MT.lam('#3b4641');

    // mureta de concreto na base + 2 pilares metálicos + 3 travessas horizontais + barras verticais
    B(g, 0, -6, 0, 240, 12, 18, curbM);
    B(g, 0, -3.5, 18, 7, 7, 182, postM);
    B(g, 233, -3.5, 18, 7, 7, 182, postM);
    [26, 110, 192].forEach(function (zz) { B(g, 7, -1.8, zz, 226, 3.6, 3.5, barM); });
    for (let x = 18; x <= 222; x += 12) B(g, x - 0.9, -1.1, 26, 1.8, 2.2, 168, barM, false);
  }


  // ---- 6. Arbusto ornamental do pátio (volumes orgânicos multicamada em 3 tons de verde)
  function buildArbustoPatio(ctx, g) {
    const T = ctx.T, MT = ctx.MT;
    const cols = ['#4a7c3f', '#5d944c', '#74ab5e'];
    [
      [0, 0, 22, 26, 0.72, 0],
      [-22, 8, 17, 20, 0.68, 1],
      [21, -7, 18, 21, 0.70, 2],
      [5, 16, 15, 17, 0.65, 1]
    ].forEach(function (q) {
      const m = new T.Mesh(new T.IcosahedronGeometry(q[3], 1), MT.lam(cols[q[5]]));
      m.position.set(q[0], q[2], q[1]);
      m.scale.set(1.08, q[4], 0.94);
      m.castShadow = true; m.receiveShadow = true; g.add(m);
    });
  }

  root.EduSolosModels.externo = {
    betoneira: buildBetoneira,
    carrinhoMao: buildCarrinhoMao,
    tamborAzul: buildTamborAzul,
    blocoAcademico: buildBlocoAcademico,
    gradilPatio: buildGradilPatio,
    arbustoPatio: buildArbustoPatio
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
