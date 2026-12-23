// Elementos individuais de arquitetura, mobiliário e fachada da Sala Completa (engine/labroom.js).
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

  // ---- 1. Bancada de granito (módulo 220 cm) com frontão, rodapé recuado, 4 portas, 4 gavetas e puxadores cromados
  function buildBancadaLab(ctx, g) {
    const T = ctx.T, B = ctx.K.box, M = ctx.M, MT = ctx.MT;
    const W = 220, D = 90, H = 90;
    const granM = M.granite || MT.lamShared('#7d7c77');
    const cabM = M.cabinet || MT.lamShared('#e4e7ea');
    const recessM = MT.lamShared('#5f6770');
    const kickM = MT.lamShared('#3a4046');
    const chromeM = M.chrome || MT.phoShared('#d8dfe4', 120, '#ffffff');

    // rodapé recuado escuro + corpo principal do gabinete (frente em y = 85.8)
    B(g, 4, 8, 0, W - 8, D - 14, 10, kickM);
    B(g, 2, 4, 10, W - 4, D - 8.2, H - 14, cabM);
    // fundo recuado escuro das juntas frontais (evita Z-fighting com as frentes)
    B(g, 3.5, D - 4.2, 11.5, W - 7, 0.3, 73, recessM, false);

    // 4 portas inferiores + 4 gavetas superiores com folgas nítidas e puxadores cromados
    const doorW = (W - 14) / 4;
    for (let i = 0; i < 4; i++) {
      const dx = 4 + i * (doorW + 2);
      // porta inferior
      B(g, dx, D - 3.8, 12, doorW, 1.8, 56, cabM);
      // puxador tubular vertical cromado
      const hx = (i % 2 === 0) ? (dx + doorW - 5.5) : (dx + 5.5);
      B(g, hx, D - 2.0, 52, 1.2, 2.2, 12, chromeM);
      // gaveta superior
      B(g, dx, D - 3.8, 70, doorW, 1.8, 14, cabM);
      B(g, dx + doorW / 2 - 6, D - 2.0, 76.4, 12, 2.0, 1.2, chromeM);
    }

    // tampo de granito polido com pingadeira frontal e frontão traseiro de 10 cm
    B(g, 0, 0, H - 4, W, D, 4, granM);
    B(g, 0, 0, H, W, 2.5, 10, granM);

    // sockets de apoio no tampo (esquerda, centro, direita)
    const sockets = {};
    [['topo_esq', 45], ['topo_centro', 110], ['topo_dir', 175]].forEach(function (s) {
      const sk = new T.Object3D();
      sk.name = 'socket_' + s[0];
      sk.userData = { socket: s[0] };
      sk.position.set(s[1], H, 46);
      g.add(sk);
      sockets[s[0]] = sk;
    });
    return { g: g, sockets: sockets };
  }

  // ---- 2. Tanque de lavagem (alvenaria, azulejo, pingadeira de granito, ralo inox e torneira de parede)
  function buildTanqueLavagem(ctx, g) {
    const B = ctx.K.box, M = ctx.M, MT = ctx.MT;
    const AZ = M.azulejo || M.masonry || MT.lamShared('#eef0ee');
    const granM = M.granite || MT.lamShared('#7d7c77');
    const chromeM = M.chrome || MT.phoShared('#d8dfe4', 130, '#ffffff');
    const W = 96, D = 96, H = 82, e = 10;

    // paredes de alvenaria revestidas de azulejo (sem sobreposição nos cantos)
    B(g, 0, 0, 0, W, e, H, AZ);
    B(g, 0, D - e, 0, W, e, H, AZ);
    B(g, 0, e, 0, e, D - 2 * e, H, AZ);
    B(g, W - e, e, 0, e, D - 2 * e, H, AZ);
    B(g, e, e, 0, W - 2 * e, D - 2 * e, 12, AZ);

    // ralo grelhado de aço inox no centro do fundo
    ctx.K.cyl(g, W / 2, D / 2, 12.15, 4.2, 0.35, M.steelDark || '#5c646b', 20);
    ctx.K.cyl(g, W / 2, D / 2, 12.55, 3.2, 0.18, chromeM, 20);

    // pingadeira de granito polido coroando as 4 paredes
    B(g, -0.8, -0.8, H, W + 1.6, e + 1.6, 2.2, granM);
    B(g, -0.8, D - e - 0.8, H, W + 1.6, e + 1.6, 2.2, granM);
    B(g, -0.8, e + 0.8, H, e + 1.6, D - 2 * e - 1.6, 2.2, granM);
    B(g, W - e - 0.8, e + 0.8, H, e + 1.6, D - 2 * e - 1.6, 2.2, granM);

    // torneira utilitária cromada pescoço de ganso com registro na borda traseira
    ctx.K.cyl(g, W / 2, 5.2, H + 2.2, 2.4, 0.8, chromeM, 18);
    ctx.K.cyl(g, W / 2, 5.2, H + 3.0, 1.15, 16.5, chromeM, 16);
    ctx.K.rod(g, [W / 2, 5.2, H + 19.5], [W / 2, 16.0, H + 22.0], 0.95, chromeM, 14);
    ctx.K.rod(g, [W / 2, 16.0, H + 22.0], [W / 2, 18.5, H + 17.5], 0.85, chromeM, 14);
    // volante do registro à direita
    ctx.K.rod(g, [W / 2 + 1.1, 5.2, H + 8.5], [W / 2 + 4.8, 5.2, H + 8.5], 0.55, chromeM, 10);
    ctx.K.cyl(g, W / 2 + 5.0, 5.2, H + 7.4, 1.3, 2.2, M.steelDark || '#3f464d', 12);
  }

  // ---- 3. Evaporadora Split (parede) com perfil curvo, aleta defletora, display LED 22°C e friso metálico
  function buildSplitAC(ctx, g) {
    const T = ctx.T, B = ctx.K.box, MT = ctx.MT;
    const bodyM = MT.phoShared('#f4f6f8', 65, '#ffffff');
    const trimM = MT.phoShared('#cfd6dc', 100);
    const darkM = MT.lamShared('#22282e');

    // carcaça principal com frente suavemente arredondada:
    // perfil 2D (x = profundidade 0..22.6, y = altura 0..28) extrudado em Z = 96;
    // rotateY(-PI/2) + translate(96, 0, 0) mapeia: X = 0..96 (largura), Y = 0..28 (altura), Z = 0..22.6 (profundidade)
    const sh = new T.Shape();
    sh.moveTo(0, 0); sh.lineTo(20.5, 0); sh.quadraticCurveTo(22.6, 2.2, 22.6, 12);
    sh.quadraticCurveTo(22.6, 24.5, 19.5, 28); sh.lineTo(0, 28); sh.closePath();
    const bodyGeo = new T.ExtrudeGeometry(sh, { depth: 96, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.4, bevelSegments: 2 });
    bodyGeo.rotateY(-Math.PI / 2);
    bodyGeo.translate(96, 0, 0);
    const body = new T.Mesh(bodyGeo, bodyM);
    body.castShadow = true; body.receiveShadow = true;
    g.add(body);

    // friso prateado horizontal + boca de saída de ar com aleta defletora aberta
    B(g, 1.5, 22.8, 9.8, 93, 0.45, 0.85, trimM, false);
    B(g, 5.5, 22.2, 2.4, 85, 0.9, 5.4, darkM, false);
    const vane = new T.Mesh(new T.BoxGeometry(84, 0.45, 3.6), bodyM);
    vane.position.set(48, 3.6, 23.4); vane.rotation.x = 0.35; g.add(vane);

    // display digital LED "22°C" no canto superior direito
    const lcdTex = MT.plateTex(['22°C'], { w: 128, h: 64, bg: '#182026', fg: '#38bdf8', weight: 700 });
    const disp = new T.Mesh(new T.PlaneGeometry(8.5, 4.0), new T.MeshBasicMaterial({ map: lcdTex, toneMapped: false }));
    disp.position.set(82, 18.5, 23.15); g.add(disp);
  }

  // ---- 4. Condensadora de ar-condicionado voltada para +Z (frente), com hélice axial, grade, válvulas de cobre e pés
  function buildCondensadoraAC(ctx, g) {
    const T = ctx.T, B = ctx.K.box, MT = ctx.MT, M = ctx.M;
    const cabM = MT.phoShared('#e6e8e5', 40, '#ffffff');
    const darkM = MT.lamShared('#22272c');
    const grilleM = MT.lamShared('#aeb5bc');
    const copperM = MT.phoShared('#b87333', 90, '#ffcaa0');

    // 2 pés de borracha antivibração + gabinete metálico (84 larg x 34 prof x 59 alt) + tampa superior
    B(g, 6, 1, 0, 10, 32, 3.2, M.foot, false);
    B(g, 68, 1, 0, 10, 32, 3.2, M.foot, false);
    B(g, 0, 0, 3.2, 84, 34, 58.8, cabM);
    B(g, -0.5, -0.5, 62.0, 85, 35, 2.0, cabM);

    // aro saliente do nicho do ventilador na face frontal (+Z = 34) + fundo escuro + hélice de 3 pás + grade
    const shroud = new T.Mesh(new T.CylinderGeometry(23.5, 23.5, 1.2, 32, 1, true), grilleM);
    shroud.rotation.x = Math.PI / 2; shroud.position.set(32, 33, 34.6); g.add(shroud);
    const fanBg = new T.Mesh(new T.CircleGeometry(22.8, 32), darkM);
    fanBg.position.set(32, 33, 34.45); g.add(fanBg);
    const fanHub = new T.Mesh(new T.CylinderGeometry(4.2, 4.2, 1.6, 18), MT.lamShared('#3d444b'));
    fanHub.rotation.x = Math.PI / 2; fanHub.position.set(32, 33, 34.9); g.add(fanHub);
    for (let b = 0; b < 3; b++) {
      const a = b * (Math.PI * 2 / 3) + 0.4;
      const blade = new T.Mesh(new T.BoxGeometry(6.2, 18, 0.5), MT.lamShared('#4b545d'));
      blade.position.set(32 + Math.cos(a) * 10, 33 + Math.sin(a) * 10, 34.95);
      blade.rotation.z = a - Math.PI / 2; g.add(blade);
    }
    [8.5, 14, 19, 23.2].forEach(function (rr) {
      const ring = new T.Mesh(new T.TorusGeometry(rr, 0.38, 8, 32), grilleM);
      ring.position.set(32, 33, 35.4); g.add(ring);
    });
    // aletas horizontais protetoras sobre a grade
    for (let k = 0; k < 5; k++) B(g, 10, 35.5, 15 + k * 9, 44, 0.4, 0.75, grilleM, false);

    // placa frontal direita com logotipo / etiqueta técnica
    const badgeTex = MT.plateTex(['INVERTER', '24.000 BTU'], { w: 128, h: 64, bg: '#eef1f3', fg: '#334155', weight: 700 });
    const badge = new T.Mesh(new T.PlaneGeometry(14, 7), new T.MeshBasicMaterial({ map: badgeTex, toneMapped: false }));
    badge.position.set(69, 46, 34.15); g.add(badge);

    // compartimento lateral direito de válvulas de cobre + tubulação isolada curta
    B(g, 84, 12, 14, 3.5, 14, 16, M.steelDark, false);
    ctx.K.cyl(g, 86.2, 16, 17, 1.1, 4.2, copperM, 12);
    ctx.K.cyl(g, 86.2, 22, 17, 1.4, 4.2, copperM, 12);
    ctx.K.rod(g, [85.5, 18, 28], [85.5, 8, 56], 1.35, MT.lamShared('#d8d8d2'), 12);
    ctx.K.rod(g, [85.5, 8, 56], [85.5, -2, 72], 1.35, MT.lamShared('#d8d8d2'), 12);
  }

  // ---- 5. Árvore do pátio com tronco torneado com raízes, 3 galhos e copa orgânica multicamada
  function buildArvorePatio(ctx, g) {
    const T = ctx.T, MT = ctx.MT;
    const trunkM = MT.lamShared('#7a583e');
    const leaf1 = MT.lamShared('#4a7c3f'), leaf2 = MT.lamShared('#5d944c'), leaf3 = MT.lamShared('#74ab5e');

    // tronco torneado com alargamento basal de raízes
    const tPts = [[0.01, 0], [16, 0], [13.5, 14], [11.2, 42], [9.6, 78], [8.2, 114], [0.01, 116]];
    const tGeo = new T.LatheGeometry(tPts.map(function (q) { return new T.Vector2(q[0], q[1]); }), 16);
    const trunk = new T.Mesh(tGeo, trunkM); trunk.castShadow = true; trunk.receiveShadow = true; g.add(trunk);

    // 3 galhos estruturais abrindo na copa
    ctx.K.rod(g, [0, 0, 92], [-26, 16, 126], 4.8, trunkM, 10);
    ctx.K.rod(g, [0, 0, 96], [28, -14, 130], 4.5, trunkM, 10);
    ctx.K.rod(g, [0, 0, 102], [6, 22, 142], 3.8, trunkM, 10);

    // 7 volumes orgânicos de folhagem em 3 tons de verde
    [
      [0, 0, 140, 52, 0.78, leaf1],
      [-32, 18, 126, 38, 0.76, leaf2],
      [32, -16, 128, 40, 0.78, leaf2],
      [8, 28, 148, 36, 0.82, leaf3],
      [-22, -24, 134, 34, 0.75, leaf1],
      [20, 20, 158, 32, 0.76, leaf3],
      [-8, 6, 168, 34, 0.72, leaf3]
    ].forEach(function (q) {
      const m = new T.Mesh(new T.IcosahedronGeometry(q[3], 1), q[5]);
      m.position.set(q[0], q[2], q[1]);
      m.scale.set(1.04, q[4], 0.96);
      m.castShadow = true; m.receiveShadow = true;
      g.add(m);
    });
  }

  // ---- 6. Luminária LED de teto (painel de alumínio anodizado chanfrado com difusor acrílico branco)
  function buildLuminariaLED(ctx, g) {
    const T = ctx.T, B = ctx.K.box, MT = ctx.MT;
    const aluM = MT.phoShared('#d4dae0', 95, '#ffffff');
    const ledM = ctx.ledMat || MT.basicShared('#d0d5d9', { map: MT.tex && MT.tex.ledDiffuser ? MT.tex.ledDiffuser : null, toneMapped: false });
    const clipM = MT.lamShared('#7b858e');

    // carcaça de alumínio chanfrada (y = 0.65..4.35) + difusor acrílico inferior (y = 0.0..0.55) sem sobreposição
    const fGeo = new T.ExtrudeGeometry(roundRect(T, 120, 30, 1.6), { depth: 3.0, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.35, bevelSegments: 2 });
    fGeo.rotateX(-Math.PI / 2);
    const frame = new T.Mesh(fGeo, aluM); frame.position.y = 1.0; g.add(frame);
    B(g, -55.5, -11.5, 0.0, 111, 23, 0.55, ledM, false);
    // presilhas de fixação no forro + caixa driver central na face superior
    [-42, 42].forEach(function (cx) { B(g, cx - 3, -10, 4.4, 6, 20, 1.0, clipM, false); });
    B(g, -14, -5, 4.4, 28, 10, 2.2, MT.lamShared('#3a424a'), false);
  }

  // ---- 7. Porta dupla do laboratório (marco de alumínio, 2 folhas envidraçadas, chapas inox, barras puxadoras e molas aéreas)
  function buildPortaDupla(ctx, g, opt) {
    opt = opt || {};
    const T = ctx.T, B = ctx.K.box, M = ctx.M, MT = ctx.MT;
    const W = opt.W || 140, H = opt.H || 215, fw = W / 2 - (opt.gap != null ? opt.gap : 1.8);
    const leafM = MT.phoShared ? MT.phoShared('#dce2e7', 48, '#ffffff') : new T.MeshPhongMaterial({ color: MT.col('#dce2e7'), shininess: 48, specular: MT.col('#ffffff') });
    const kickM = M.steel || (MT.phoShared ? MT.phoShared('#b8c0c7', 95) : new T.MeshPhongMaterial({ color: MT.col('#b8c0c7'), shininess: 95 }));
    const chromeM = M.chrome || MT.phoShared('#e0e6ec', 130, '#ffffff');
    const glassM = MT.phoShared('#d8eef4', 120, '#ffffff', { transparent: true, opacity: 0.30, depthWrite: false });

    // batente / marco de alumínio em volta do vão (opcional quando a casca já constrói o marco)
    if (!opt.noFrame) {
      B(g, -W / 2 - 8, -9.5, 0, 8, 19, H + 8, M.frame);
      B(g, W / 2, -9.5, 0, 8, 19, H + 8, M.frame);
      B(g, -W / 2, -9.5, H, W, 19, 8, M.frame);
    }

    function makeLeaf(pivotX, isRight) {
      const p = new T.Group(); p.position.set(pivotX, 0, 0); g.add(p);
      const x0 = isRight ? -fw : 0;
      const hx = isRight ? (-fw + 7.5) : (fw - 7.5);
      // base da folha + placa inox protetora de impacto nas duas faces
      B(p, x0, -2.2, 0, fw, 4.4, 96, leafM);
      B(p, x0 + 2, -2.55, 2, fw - 4, 0.3, 24, kickM, false);
      B(p, x0 + 2, 2.25, 2, fw - 4, 0.3, 24, kickM, false);
      // montantes laterais + travessa superior + visor de vidro temperado
      B(p, x0, -2.2, 96, 10, 4.4, H - 96, leafM);
      B(p, x0 + fw - 10, -2.2, 96, 10, 4.4, H - 96, leafM);
      B(p, x0 + 10, -2.2, H - 14, fw - 20, 4.4, 14, leafM);
      B(p, x0 + 10, -0.4, 96, fw - 20, 0.8, H - 110, glassM, false);
      // puxador tubular inox dos dois lados (frente e verso)
      [3.8, -3.8].forEach(function (hy) {
        ctx.K.rod(p, [hx, hy, 96], [hx, hy, 126], 0.9, chromeM, 12);
        ctx.K.rod(p, [hx, hy > 0 ? 2.2 : -2.2, 99], [hx, hy, 99], 0.55, chromeM, 8);
        ctx.K.rod(p, [hx, hy > 0 ? 2.2 : -2.2, 123], [hx, hy, 123], 0.55, chromeM, 8);
      });
      // mola hidráulica aérea no topo da folha
      B(p, isRight ? -24 : 6, 2.3, H - 10, 18, 3.2, 4.5, M.steelDark, false);
      return p;
    }

    const pL = makeLeaf(-W / 2 + (opt.noFrame ? 1.6 : 0), false);
    pL.name = 'folha_esq'; pL.userData.dir = 1;
    const pR = makeLeaf(W / 2 - (opt.noFrame ? 1.6 : 0), true);
    pR.name = 'folha_dir'; pR.userData.dir = -1;
    return { pL: pL, pR: pR };
  }


  // ---- 8. Janela basculante do laboratório (marco alumínio envolvendo o vão sem Z-fighting, peitoril granito, lâminas e haste)
  function buildJanelaBasculante(ctx, g, opts) {
    const B = ctx.K.box, K = ctx.K, M = ctx.M, MT = ctx.MT;
    const o = opts || {};
    const W = o.w || 160, H = o.h || 82, wallT = o.wallT || 16;
    const frameM = M.frame || MT.lamShared('#bfc6cc');
    const sillM = M.graniteEdge || MT.lamShared('#5f6260');
    const chromeM = M.chrome || MT.phoShared('#dce2e8', 120, '#ffffff');
    const glassM = MT.phoShared('#d8eef4', 110, '#ffffff', { transparent: true, opacity: 0.24, depthWrite: false });

    // marco periférico entra 2.2 cm para DENTRO do vão e sobressai 1.8 cm para fora da parede (reveste toda a boneca, zero Z-fighting)
    const fd = wallT + 3.6, y0 = -fd / 2, ins = 2.2, out = 3.2, fw = ins + out;
    B(g, -W / 2 - out, y0, 4 - out, W + 2 * out, fd, fw, frameM, false);           // base (cobre z = 4..6.2)
    B(g, -W / 2 - out, y0, 4 + H - ins, W + 2 * out, fd, fw, frameM, false);       // topo (cobre z = H+1.8..H+7.2)
    B(g, -W / 2 - out, y0, 4 + ins, fw, fd, H - 2 * ins, frameM, false);           // lateral esq
    B(g, W / 2 - ins, y0, 4 + ins, fw, fd, H - 2 * ins, frameM, false);            // lateral dir
    B(g, -1.8, -2.4, 4 + ins, 3.6, 4.8, H - 2 * ins, frameM, false);               // montante central

    // peitoril interno e pingadeira externa em granito polido (abaixo do marco, sem sobreposição)
    B(g, -W / 2 - out - 3, -fd / 2 - 5.5, 4 - out - 2.6, W + 2 * out + 6, fd + 11, 2.5, sillM, false);

    // 8 lâminas de vidro temperado inclinadas estritamente dentro da luz interna do marco
    const innerH = H - 2 * ins;
    const leafW = (W - 2 * ins) / 2 - 2.6;
    [-1, 1].forEach(function (sd) {
      const lx0 = sd < 0 ? (-W / 2 + ins + 0.6) : 2.1;
      const nSlats = 8, step = (innerH - 2) / nSlats;
      for (let i = 0; i < nSlats; i++) {
        const zz = 4 + ins + 1.2 + i * step;
        const slat = B(g, lx0, -0.35, zz, leafW, 0.7, step - 1.4, glassM, false);
        slat.rotation.x = 0.34;
        // presilhas laterais de alumínio encostadas nos perfis internos
        B(g, lx0 - 0.5, -1.2, zz + 2.2, 1.2, 2.4, 1.3, frameM, false);
        B(g, lx0 + leafW - 0.7, -1.2, zz + 2.2, 1.2, 2.4, 1.3, frameM, false);
      }
      // haste de comando + alavanca cromada na lateral interna
      const rx = sd < 0 ? (-W / 2 + ins + 2.2) : (W / 2 - ins - 2.2);
      K.rod(g, [rx, -2.8, 4 + ins + 4], [rx, -2.8, 4 + H - ins - 3], 0.45, chromeM, 8);
      B(g, rx - 0.8, -6.0, 4 + ins + 8, 1.6, 3.6, 8.5, chromeM, false);
    });
  }

  // ---- 9. Marquise metálica + placa institucional de fachada do laboratório
  function buildMarquisePlaca(ctx, g) {
    const T = ctx.T, B = ctx.K.box, K = ctx.K, MT = ctx.MT, M = ctx.M;
    const aluM = MT.phoShared('#455059', 75, '#d8e2ea');
    const glassM = MT.phoShared('#cfe8f2', 120, '#ffffff', { transparent: true, opacity: 0.32, depthWrite: false });
    const steelM = M.chrome || MT.phoShared('#d8dfe4', 120, '#ffffff');

    // estrutura da marquise (210 cm larg x 92 cm balanço) + painel de vidro laminado + 2 tirantes de aço
    B(g, -105, 0, 0, 210, 6, 8, aluM);
    B(g, -105, 86, 0, 210, 6, 6, aluM);
    [-105, -35, 35, 105].forEach(function (xx) { B(g, xx - 3, 6, 0, 6, 80, 6, aluM); });
    B(g, -102, 6, 4.5, 204, 80, 1.2, glassM, false);
    // tirantes ancorados na parede logo abaixo da laje (z = 42 -> mundo y = 267 < laje 273)
    [-82, 82].forEach(function (xx) {
      K.rod(g, [xx, 76, 6], [xx, 2, 42], 0.9, steelM, 10);
      K.cyl(g, xx, 1.5, 42, 2.4, 2.0, aluM, 12);
    });

    // placa institucional em ACM azul marinho montada na platibanda superior (mundo y = 289..321, à frente da laje/platibanda)
    B(g, -96, 7.0, 64, 192, 3.6, 32, aluM, false);
    const signTex = MT.plateTex(['LABORATÓRIO DE MECÂNICA DOS SOLOS', 'EDUSOLOS • GEOTECNIA'], { w: 512, h: 96, bg: '#1b314b', fg: '#f8fafc', weight: 700 });
    const face = new T.Mesh(new T.PlaneGeometry(186, 27), new T.MeshBasicMaterial({ map: signTex, toneMapped: false }));
    face.position.set(0, 80, 10.8); g.add(face);
  }

  root.EduSolosModels.labroom = Object.assign(root.EduSolosModels.labroom || {}, {
    bancadaLab: buildBancadaLab,
    tanqueLavagem: buildTanqueLavagem,
    splitAC: buildSplitAC,
    condensadoraAC: buildCondensadoraAC,
    arvorePatio: buildArvorePatio,
    luminariaLED: buildLuminariaLED,
    portaDupla: buildPortaDupla,
    janelaBasculante: buildJanelaBasculante,
    marquisePlaca: buildMarquisePlaca
  });

  // ---- Registro no catálogo do Estúdio 3D
  const C = root.EduSolosCatalog;
  if (!C) return;
  const CAT = 'Sala Completa (LabRoom)';

  C.register('bancada_lab', {
    name: 'Bancada de granito (módulo 220 cm)', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); return buildBancadaLab(ctx, g); }
  });

  C.register('tanque_lavagem', {
    name: 'Tanque de lavagem (alvenaria e azulejo)', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildTanqueLavagem(ctx, g); return { g: g }; }
  });

  C.register('ar_condicionado_split', {
    anchor: 'wall',
    name: 'Evaporadora Split (parede)', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildSplitAC(ctx, g); return { g: g }; }
  });

  C.register('condensadora_ac', {
    name: 'Condensadora de ar-condicionado', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildCondensadoraAC(ctx, g); return { g: g }; }
  });

  C.register('arvore_patio', {
    name: 'Árvore do pátio', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildArvorePatio(ctx, g); return { g: g }; }
  });

  C.register('luminaria_led', {
    anchor: 'ceiling',
    name: 'Luminária LED de teto', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildLuminariaLED(ctx, g); return { g: g }; }
  });

  C.register('porta_dupla', {
    anchor: 'opening',
    name: 'Porta dupla do laboratório', cat: CAT, animated: true,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const refs = buildPortaDupla(ctx, g);
      return {
        g: g,
        animate: function (t) {
          const ang = (0.5 - 0.5 * Math.cos(t * 1.1)) * 1.35;
          refs.pL.rotation.y = ang;
          refs.pR.rotation.y = -ang;
        }
      };
    }
  });

  C.register('janela_basculante', {
    anchor: 'opening',
    name: 'Janela basculante do laboratório', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildJanelaBasculante(ctx, g); return { g: g }; }
  });

  C.register('marquise_placa', {
    anchor: 'wall',
    name: 'Marquise e placa de fachada', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildMarquisePlaca(ctx, g); return { g: g }; }
  });
})(this);