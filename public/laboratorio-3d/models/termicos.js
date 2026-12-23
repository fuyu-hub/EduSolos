// Equipamentos térmicos e de queima individuais (geometria 3D + animações + registro no catálogo).
(function (root) {
  'use strict';

  root.EduSolosModels = root.EduSolosModels || {};
  const _termTexCache = {};

  function roundRect(T, w, h, r) {
    const s = new T.Shape(), hw = w / 2, hh = h / 2;
    s.moveTo(-hw + r, -hh); s.lineTo(hw - r, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + r);
    s.lineTo(hw, hh - r); s.quadraticCurveTo(hw, hh, hw - r, hh);
    s.lineTo(-hw + r, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - r);
    s.lineTo(-hw, -hh + r); s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    return s;
  }

  // ---- 1. Estufa de secagem (105 °C a 110 °C) com venezianas, chaminé regulável, painel PID e porta com gaxeta
  function buildEstufa(d, est, cfg) {
    const T = d.T, M = d.M, MT = d.MT, Z = d.Z, K = d.K;
    const bx = d.bx, cyl = d.cyl, plane = d.plane, label = d.label, button = d.button || function () {};
    const EX = cfg.EX, EW = cfg.EW, ED = cfg.ED, EH = cfg.EH, EY = cfg.EY;

    // sombra de contato suave sob a estufa (não bloqueia raycast nem colisão)
    if (MT && MT.tex && MT.tex.aoContact) {
      const aoMatE = MT.basicShared('#ffffff', { map: MT.tex.aoContact, transparent: true, opacity: 0.68, depthWrite: false });
      const aoM = new T.Mesh(new T.PlaneGeometry(EW + 10, ED + 10), aoMatE);
      aoM.rotation.x = -Math.PI / 2;
      aoM.position.set(EX + EW / 2, Z + 0.14, EY + ED / 2);
      aoM.castShadow = false; aoM.receiveShadow = false;
      aoM.userData.ns = true; aoM.raycast = function () {};
      est.add(aoM);
    }

    // 4 pés de borracha reforçados
    [[EX + 4, EY + 4], [EX + EW - 4, EY + 4], [EX + 4, EY + ED - 4], [EX + EW - 4, EY + ED - 4]].forEach(function (f) {
      cyl(est, f[0], f[1], Z, 1.9, 0.85, M.foot, 16);
    });

    // gabinete pintado sem sobreposição coplanar
    bx(est, EX, EY, Z + 0.85, EW, ED, 1.25, M.paint);                              // piso
    bx(est, EX, EY, Z + 2.1, EW, 1.5, EH - 2.1, M.paint);                          // fundo
    bx(est, EX, EY + 1.5, Z + 2.1, 1.5, ED - 1.5, EH - 2.1, M.paint);              // lateral esq
    bx(est, EX + EW - 1.5, EY + 1.5, Z + 2.1, 1.5, ED - 1.5, EH - 2.1, M.paint);   // lateral dir
    bx(est, EX, EY, Z + EH, EW, ED, 6.2, M.paint);                                 // teto e painel

    // aletas laterais de ventilação nas duas faces externas
    for (let i = 0; i < 6; i++) {
      bx(est, EX - 0.14, EY + 8 + i * 3.8, Z + 8, 0.14, 2.2, 12, M.steelDark, false);
      bx(est, EX + EW, EY + 8 + i * 3.8, Z + 8, 0.14, 2.2, 12, M.steelDark, false);
    }

    // chaminé superior de respiro com registro giratório borboleta em inox
    cyl(est, EX + EW / 2, EY + ED / 2, Z + EH + 6.2, 2.6, 0.5, M.steelDark, 24);
    cyl(est, EX + EW / 2, EY + ED / 2, Z + EH + 6.7, 2.2, 3.0, M.steel, 24);
    cyl(est, EX + EW / 2, EY + ED / 2, Z + EH + 9.7, 2.9, 0.55, M.chrome, 24);
    bx(est, EX + EW / 2 - 1.4, EY + ED / 2 - 0.22, Z + EH + 10.25, 2.8, 0.44, 0.85, M.plasticDark, false);

    // M32: câmara interna em aço inox escurecido pelo calor + leve brilho quente da resistência traseira
    const chamberM = new T.MeshStandardMaterial({ color: 0x7c8288, metalness: 0.72, roughness: 0.38 });
    bx(est, EX + 1.6, EY + 1.6, Z + 2.15, EW - 3.2, 0.35, EH - 2.55, chamberM, false);
    bx(est, EX + 1.6, EY + 2.0, Z + 2.15, 0.35, ED - 3.6, EH - 2.55, chamberM, false);
    bx(est, EX + EW - 1.95, EY + 2.0, Z + 2.15, 0.35, ED - 3.6, EH - 2.55, chamberM, false);
    bx(est, EX + 2.0, EY + 2.0, Z + EH - 0.45, EW - 4.0, ED - 3.6, 0.35, chamberM, false);
    bx(est, EX + 2.0, EY + 2.0, Z + 2.1, EW - 4.0, ED - 3.6, 0.35, chamberM, false);
    // fundo interno limpo em aço inox (sem barra flutuante)

    // 2 prateleiras aramadas cromadas com arames 3D reais (3-4 mm) e trilhos laterais
    const SHELVES = [Z + 16, Z + 31];
    SHELVES.forEach(function (sz) {
      K.rod(est, [EX + 2.0, EY + 3, sz], [EX + EW - 2.0, EY + 3, sz], 0.32, M.chrome, 8);
      K.rod(est, [EX + 2.0, EY + ED - 3, sz], [EX + EW - 2.0, EY + ED - 3, sz], 0.32, M.chrome, 8);
      for (let wi = 0; wi < 7; wi++) {
        const wy = EY + 5 + wi * ((ED - 10) / 6);
        K.rod(est, [EX + 2.2, wy, sz], [EX + EW - 2.2, wy, sz], 0.18, M.chrome, 6);
      }
      for (let wx = 0; wx < 5; wx++) {
        const xx = EX + 5 + wx * ((EW - 10) / 4);
        K.rod(est, [xx, EY + 3, sz - 0.12], [xx, EY + ED - 3, sz - 0.12], 0.16, M.steel, 6);
      }
      bx(est, EX + 1.98, EY + 2.5, sz - 0.5, 0.4, ED - 5, 0.5, M.steelDark, false);
      bx(est, EX + EW - 2.38, EY + 2.5, sz - 0.5, 0.4, ED - 5, 0.5, M.steelDark, false);
    });

    // painel de controle PID superior com interruptor vermelho, LEDs piloto, visor digital e botões -/+
    const estTex = MT.lcdTex({ w: 256, h: 80, digits: 3, unit: '°C', bg: '#0b2214', bg2: '#07150d', on: '#3cff7e', off: 'rgba(60,255,126,.09)' });
    estTex.userData.paint('60', true);
    const panelFace = bx(est, EX + 1, EY + ED - 0.15, Z + EH + 0.45, EW - 2, 0.35, 5.3, M.plasticDark, false);
    panelFace.castShadow = false;
    // interruptor vermelho iluminado + 2 LEDs piloto (verde energia / âmbar aquecimento)
    bx(est, EX + 2.2, EY + ED + 0.18, Z + EH + 1.8, 1.9, 0.65, 2.5, MT.phoShared ? MT.phoShared('#d93829', 80, null, { emissive: '#661108' }) : new T.MeshPhongMaterial({ color: MT.col('#d93829'), emissive: MT.col('#661108'), shininess: 80 }), false);
    cyl(est, EX + 5.4, EY + ED + 0.22, Z + EH + 3.6, 0.38, 0.25, MT.basicShared ? MT.basicShared(0x38d96c) : new T.MeshBasicMaterial({ color: 0x38d96c }), 10).rotation.x = Math.PI / 2;
    cyl(est, EX + 5.4, EY + ED + 0.22, Z + EH + 2.3, 0.38, 0.25, MT.basicShared ? MT.basicShared(0xf59e0b) : new T.MeshBasicMaterial({ color: 0xf59e0b }), 10).rotation.x = Math.PI / 2;

    const estLed = label(est, EX + 25.5, EY + ED + 0.26, Z + EH + 1.25, 12.6, 3.6, estTex);
    estLed.material.dispose(); estLed.material = new T.MeshBasicMaterial({ map: estTex, toneMapped: false });
    estLed.name = 'visor_lcd';
    estLed.userData = { part: 'visor_lcd', dynamic: true };

    label(est, EX + 7.2, EY + ED + 0.26, Z + EH + 1.8, 16.5, 2.6, MT.plateTex(['ESTUFA  105 °C a 110 °C'], { w: 256, h: 40, bg: '#2c343a', fg: '#eef2f5' }));

    [['menos', '−', EX + 40.0], ['mais', '+', EX + 43.3]].forEach(function (b) {
      const kb = bx(est, b[2] - 1.3, EY + ED - 0.05, Z + EH + 1.65, 2.6, 0.85, 2.6, M.keyGray.clone(), false);
      const tx = label(est, b[2] - 1.1, EY + ED + 0.84, Z + EH + 1.85, 2.2, 2.2, MT.plateTex([b[1]], { w: 64, h: 64, bg: '#cfd4d6', fg: '#14213d' }));
      tx.userData.btnFace = true;
      const pk = new T.Mesh(new T.BoxGeometry(3.1, 3.1, 2), new T.MeshBasicMaterial({ visible: false }));
      pk.position.set(b[2], Z + EH + 2.9, EY + ED + 0.4); est.add(pk);
      button(kb, 'est', b[0], pk);
    });

    // dobradiças cromadas na lateral esquerda
    [Z + 9.5, Z + 35.5].forEach(function (hz) {
      cyl(est, EX + 0.15, EY + ED + 0.65, hz, 0.68, 3.6, M.chrome, 12);
    });

    // porta articulada com gaxeta de silicone, contraporta inox, espelho do trinco e puxador cromado
    const door = K.pivot(est, EX, EY + ED, Z + 0.6);
    door.name = 'porta_estufa';
    door.userData = { part: 'porta_estufa' };
    bx(door, 0, 0, 0, EW, 2.1, EH - 0.2, M.paint);
    bx(door, 2.6, -0.32, 2.6, EW - 5.2, 0.32, EH - 5.4, M.gasket, false);
    bx(door, 3.8, -0.46, 3.8, EW - 7.6, 0.18, EH - 7.8, M.steel, false);
    // espelho do puxador + alça tubular cromada
    bx(door, EW - 5.2, 2.12, 12.5, 2.4, 0.22, 21.0, M.steelDark, false);
    K.rod(door, [EW - 4.0, 4.0, 14], [EW - 4.0, 4.0, 32], 0.72, M.chrome, 14);
    K.rod(door, [EW - 4.0, 2.2, 14], [EW - 4.0, 4.0, 14], 0.46, M.chrome, 10);
    K.rod(door, [EW - 4.0, 2.2, 32], [EW - 4.0, 4.0, 32], 0.46, M.chrome, 10);

    const ESL = [];
    const slotY = EY + ED * 0.5;
    SHELVES.forEach(function (sz) { [EX + 11, EX + 23, EX + 35].forEach(function (sx) { ESL.push([sx, slotY, sz + 0.4]); }); });
    const estPick = new T.Group(); est.add(estPick); estPick.visible = false;
    const pickM = new T.MeshBasicMaterial({ visible: false });
    const sockets = {};
    ESL.forEach(function (p, i) {
      const o = new T.Mesh(new T.BoxGeometry(10.5, 9, 18), pickM);
      o.position.set(p[0], p[2] + 4.5, p[1]); o.userData.estSlot = i; estPick.add(o);
      const sk = new T.Object3D();
      sk.name = 'socket_slot_' + i;
      sk.userData = { socket: 'slot_' + i };
      sk.position.set(p[0], p[2], p[1]);
      est.add(sk);
      sockets['slot_' + i] = sk;
    });

    return { estTex: estTex, door: door, ESL: ESL, estPick: estPick, SHELVES: SHELVES, sockets: sockets };
  }

  // ---- 2. Suporte refratário do pote (tela cerâmica com marca de queima, aro de ferro e pés cromados)
  function buildSuporteAlcool(d, supA) {
    const T = d.T, M = d.M, MT = d.MT;
    const cyl = d.cyl, put = d.put;

    // base chanfrada de aço escuro + 4 sapatas de borracha + 4 hastes cromadas com flanges
    const baseGeo = new T.ExtrudeGeometry(roundRect(T, 12.4, 12.4, 0.7), { depth: 0.42, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2 });
    baseGeo.rotateX(-Math.PI / 2);
    const baseM = new T.Mesh(baseGeo, M.steelDark); baseM.position.y = 0.34; put(supA, baseM);

    [[-5.0, -5.0], [5.0, -5.0], [-5.0, 5.0], [5.0, 5.0]].forEach(function (q) {
      cyl(supA, q[0], q[1], 0, 0.68, 0.32, M.foot, 12);
      cyl(supA, q[0], q[1], 0.78, 0.62, 0.16, M.steelDark, 12);
      cyl(supA, q[0], q[1], 0.94, 0.36, 2.08, M.chrome, 12);
    });

    // aro de suporte metálico + tela metálica + disco refratário cerâmico com leve marca térmica
    const supRing = new T.Mesh(new T.TorusGeometry(5.45, 0.26, 10, 32), M.steelDark);
    supRing.rotation.x = Math.PI / 2; supRing.position.set(0, 3.04, 0); supA.add(supRing);

    const meshGeo = new T.ExtrudeGeometry(roundRect(T, 10.6, 10.6, 0.4), { depth: 0.24, bevelEnabled: false });
    meshGeo.rotateX(-Math.PI / 2);
    const wireMesh = new T.Mesh(meshGeo, M.grid || M.steel); wireMesh.position.y = 3.06; put(supA, wireMesh);

    let cerMat = MT.lam('#e8e4da');
    if (_termTexCache.cerTex) {
      cerMat = new T.MeshLambertMaterial({ map: _termTexCache.cerTex });
    } else if (typeof document !== 'undefined' && document.createElement) {
      const cerCv = document.createElement('canvas'); cerCv.width = 128; cerCv.height = 128;
      const cc = cerCv.getContext('2d');
      if (cc) {
        const grd = cc.createRadialGradient(64, 64, 6, 64, 64, 60);
        grd.addColorStop(0, '#cfc8bc'); grd.addColorStop(0.55, '#e8e4da'); grd.addColorStop(1, '#f4f1ea');
        cc.fillStyle = grd; cc.fillRect(0, 0, 128, 128);
        const cerTex = new T.CanvasTexture(cerCv); cerTex.encoding = T.sRGBEncoding;
        cerTex.userData = { shared: true };
        _termTexCache.cerTex = cerTex;
        cerMat = new T.MeshLambertMaterial({ map: cerTex });
      }
    }
    cyl(supA, 0, 0, 3.31, 3.9, 0.1, cerMat, 28);
    const sockPote = new T.Object3D();
    sockPote.name = 'socket_pote';
    sockPote.userData = { socket: 'pote' };
    sockPote.position.set(0, 3.41, 0);
    supA.add(sockPote);
    return { g: supA, sockets: { pote: sockPote } };
  }

  // ---- 3. Pote do álcool em aço inox escovado com borda virada e chamas espaçadas sem Z-fighting
  function buildPote(d, poteG) {
    const T = d.T, M = d.M, MT = d.MT;
    const lathe = d.lathe, soilLayer = d.soilLayer, flame = d.flame;

    lathe(poteG, [
      [0.01, 0.06], [4.1, 0.06], [4.45, 0], [4.75, 0.08], [4.92, 0.38], [5.04, 2.3],
      [5.16, 2.48], [5.08, 2.65], [5.22, 4.58], [5.42, 4.74], [5.34, 4.92], [5.12, 4.86],
      [4.96, 4.55], [4.75, 0.52], [4.45, 0.36], [0.01, 0.36]
    ], M.aluD || M.steel, 0, 0, 0, 44);

    const poteS = soilLayer(poteG, 4.58, 0.38);
    const alcM = new T.MeshPhongMaterial({ color: MT.col('#dff2ff'), transparent: true, opacity: 0.48, shininess: 140, depthWrite: false });
    const poteAlc = new T.Mesh(new T.CylinderGeometry(4.68, 4.68, 0.22, 32), alcM);
    poteAlc.position.y = 0.5; poteAlc.visible = false; poteG.add(poteAlc);

    // chamas do álcool bem distribuídas (sem cones sobrepostos)
    const fA = new T.Group(); fA.name = 'chama_pote'; poteG.add(fA); fA.visible = false; fA.position.y = 1.4;
    const ringPts = [
      [0, 0, 1.55, 10.6],
      [2.1, 0.9, 1.45, 8.6], [-2.1, 0.8, 1.45, 8.9],
      [0.3, -2.2, 1.4, 7.6], [-0.4, 2.1, 1.35, 7.2]
    ];
    ringPts.forEach(function (q) { flame(fA, q[0], q[1], 0, q[2], q[3], d.FLAME_A); });
    [[0, 0, 0.85, 7.8], [1.9, 0.8, 0.78, 6.2], [-1.9, 0.7, 0.78, 6.4]].forEach(function (q) {
      flame(fA, q[0], q[1], 0.55, q[2], q[3], d.FLAME_Y);
    });

    return { poteS: poteS, poteAlc: poteAlc, fA: fA };
  }

  // ---- 4. Caixa de fósforos com rótulo clássico, lixas laterais texturizadas e gaveta com 10 palitos
  function buildCaixaFosforos(d, foG) {
    const T = d.T, MT = d.MT, K = d.K;
    const bx = d.bx, flame = d.flame;

    // textura da lixa lateral de fósforo
    let lixa = MT.lam('#4e3124');
    if (_termTexCache.lixTex) {
      lixa = new T.MeshLambertMaterial({ map: _termTexCache.lixTex });
    } else if (typeof document !== 'undefined' && document.createElement) {
      const lixCv = document.createElement('canvas'); lixCv.width = 64; lixCv.height = 32;
      const lx = lixCv.getContext('2d');
      if (lx) {
        lx.fillStyle = '#4e3124'; lx.fillRect(0, 0, 64, 32);
        for (let i = 0; i < 160; i++) {
          lx.fillStyle = (i % 2 === 0) ? '#3a2218' : '#6b4534';
          lx.fillRect((i * 19) % 64, (i * 11) % 32, 2, 2);
        }
        const lixTex = new T.CanvasTexture(lixCv); lixTex.encoding = T.sRGBEncoding;
        lixTex.userData = { shared: true };
        _termTexCache.lixTex = lixTex;
        lixa = new T.MeshLambertMaterial({ map: lixTex });
      }
    }
    const sleeveM = MT.lam('#c93b2b');

    bx(foG, -3.1, -2.05, 0, 6.2, 4.1, 0.16, sleeveM);
    bx(foG, -3.1, -2.05, 1.44, 6.2, 4.1, 0.16, sleeveM);
    bx(foG, -3.1, -2.05, 0.16, 6.2, 0.16, 1.28, lixa);
    bx(foG, -3.1, 1.89, 0.16, 6.2, 0.16, 1.28, lixa);

    // rótulo impresso estilo caixa de fósforos de laboratório
    let foLabMat = MT.lam('#f8efd6');
    if (_termTexCache.foLabTex) {
      foLabMat = new T.MeshLambertMaterial({ map: _termTexCache.foLabTex });
    } else if (typeof document !== 'undefined' && document.createElement) {
      const lblCv = document.createElement('canvas'); lblCv.width = 256; lblCv.height = 160;
      const lc = lblCv.getContext('2d');
      if (lc) {
        lc.fillStyle = '#f8efd6'; lc.fillRect(0, 0, 256, 160);
        lc.strokeStyle = '#a8231a'; lc.lineWidth = 6; lc.strokeRect(8, 8, 240, 144);
        lc.fillStyle = '#a8231a'; lc.fillRect(16, 16, 224, 36);
        lc.fillStyle = '#f8efd6'; lc.textAlign = 'center'; lc.textBaseline = 'middle';
        lc.font = 'bold 24px sans-serif'; lc.fillText('FÓSFOROS', 128, 35);
        // ícone de chama estilizado
        lc.fillStyle = '#d94c1a'; lc.beginPath(); lc.ellipse(128, 92, 16, 26, 0, 0, Math.PI * 2); lc.fill();
        lc.fillStyle = '#facc15'; lc.beginPath(); lc.ellipse(128, 98, 8, 14, 0, 0, Math.PI * 2); lc.fill();
        lc.fillStyle = '#332820'; lc.font = 'bold 14px sans-serif'; lc.fillText('SEGURANÇA · 40 PALITOS', 128, 134);
        const foLabTex = new T.CanvasTexture(lblCv); foLabTex.encoding = T.sRGBEncoding;
        foLabTex.userData = { shared: true };
        _termTexCache.foLabTex = foLabTex;
        foLabMat = new T.MeshLambertMaterial({ map: foLabTex });
      }
    }
    const foLab = new T.Mesh(new T.PlaneGeometry(5.4, 3.35), foLabMat);
    foLab.rotation.x = -Math.PI / 2; foLab.position.set(0, 1.62, 0); foG.add(foLab);

    // gaveta interna de papelão kraft ligeiramente entreaberta com 10 palitos de madeira + cabeça vermelha
    const gaveta = new T.Group(); foG.add(gaveta);
    const kraftM = MT.lam('#efe6d2');
    bx(gaveta, -2.95, -1.82, 0.18, 5.9, 3.64, 0.12, kraftM, false);
    bx(gaveta, -2.95, -1.82, 0.18, 0.12, 3.64, 1.15, kraftM, false);
    bx(gaveta, 2.83, -1.82, 0.18, 0.12, 3.64, 1.15, kraftM, false);
    bx(gaveta, -2.83, -1.82, 0.18, 5.66, 0.12, 1.15, kraftM, false);
    bx(gaveta, -2.83, 1.70, 0.18, 5.66, 0.12, 1.15, kraftM, false);

    const palWoodM = MT.lam('#e4ce9e');
    const palHeadM = new T.MeshPhongMaterial({ color: MT.col('#a8241c'), shininess: 65 });
    const headG = new T.SphereGeometry(0.19, 8, 6); headG.scale(1.35, 1, 1);
    for (let i = 0; i < 10; i++) {
      const row = i < 6 ? 0 : 1;
      const col = row === 0 ? i : (i - 6);
      const yy = row === 0 ? (-1.38 + col * 0.54) : (-0.95 + col * 0.62);
      const zz = row === 0 ? 0.36 : 0.68;
      bx(gaveta, -2.55, yy, zz, 4.45, 0.22, 0.22, palWoodM, false);
      const hd = new T.Mesh(headG, palHeadM);
      hd.position.set(2.02, zz + 0.11, yy + 0.11); gaveta.add(hd);
    }

    // palito animado que sai da caixa
    const palito = new T.Group(); palito.position.y = 0.6; foG.add(palito); palito.visible = false;
    bx(palito, -4.4, -0.12, -0.12, 4.4, 0.24, 0.24, palWoodM, false);
    const cabeca = K.sphere(palito, 0.16, 0, 0, 0.28, palHeadM);
    const fM = new T.Group(); palito.add(fM); fM.visible = false; fM.position.set(0.32, 0, 0);
    flame(fM, 0, 0, 0, 0.42, 1.8, d.FLAME);
    flame(fM, 0, 0, 0.1, 0.2, 1.1, d.FLAME_Y);

    return { gaveta: gaveta, palito: palito, cabeca: cabeca, fM: fM };
  }

  // ---- 5. Fogareiro a gás com bandeja coletora inox, queimador de latão, trempe e botão graduado
  function buildFogareiro(d, fog) {
    const T = d.T, M = d.M, MT = d.MT, K = d.K;
    const cyl = d.cyl, put = d.put, flame = d.flame;

    const fogBodyM = MT.stdShared ? MT.stdShared({ color: '#4d5863', metalness: 0.22, roughness: 0.42, envMapIntensity: 0.85 }) : MT.std({ color: '#4d5863', metalness: 0.22, roughness: 0.42, envMapIntensity: 0.85 });
    const fogGrateM = MT.stdShared ? MT.stdShared({ color: '#3c454d', metalness: 0.28, roughness: 0.55, envMapIntensity: 0.75 }) : MT.std({ color: '#3c454d', metalness: 0.28, roughness: 0.55, envMapIntensity: 0.75 });
    const brassM = MT.stdShared ? MT.stdShared({ color: '#d8ab54', metalness: 0.74, roughness: 0.28, envMapIntensity: 1.05 }) : MT.std({ color: '#d8ab54', metalness: 0.74, roughness: 0.28, envMapIntensity: 1.05 });

    // 4 pés de borracha
    [[-8.4, -8.4], [8.4, -8.4], [-8.4, 8.4], [8.4, 8.4]].forEach(function (q) {
      cyl(fog, q[0], q[1], 0, 1.15, 0.65, M.foot, 14);
    });

    // corpo esmaltado chanfrado
    const bodyGeo = new T.ExtrudeGeometry(roundRect(T, 19.8, 19.8, 1.4), {
      depth: 5.0, bevelEnabled: true, bevelThickness: 0.28, bevelSize: 0.28, bevelSegments: 2
    });
    bodyGeo.rotateX(-Math.PI / 2);
    const body = new T.Mesh(bodyGeo, fogBodyM); body.position.y = 0.88; put(fog, body);

    // bandeja coletora superior em aço inox escovado
    cyl(fog, 0, 0, 6.14, 7.6, 0.16, M.steel, 36);
    cyl(fog, 0, 0, 6.3, 4.9, 0.72, M.steelDark, 28);
    // coroa do queimador em latão com espalhador superior
    cyl(fog, 0, 0, 7.02, 4.1, 0.36, brassM, 28);
    cyl(fog, 0, 0, 7.38, 3.65, 0.24, fogGrateM, 28);

    // bico lateral de entrada de gás em latão
    K.rod(fog, [9.9, -4.5, 2.8], [11.8, -4.5, 2.8], 0.48, brassM, 12);

    // painel frontal + botão giratório com indicador branco
    const panelGeo = new T.ExtrudeGeometry(roundRect(T, 14.5, 3.2, 0.4), { depth: 0.35, bevelEnabled: false });
    const panel = new T.Mesh(panelGeo, M.plasticDark);
    panel.position.set(0, 3.2, 10.05); put(fog, panel, false);
    const dialBezel = new T.Mesh(new T.TorusGeometry(1.42, 0.14, 8, 24), M.chrome);
    dialBezel.position.set(0, 3.2, 10.45); fog.add(dialBezel);
    const knob = new T.Mesh(new T.CylinderGeometry(1.22, 1.32, 1.15, 20), M.plasticDark);
    knob.rotation.x = Math.PI / 2; knob.position.set(0, 3.2, 10.95); put(fog, knob);
    const kBar = new T.Mesh(new T.BoxGeometry(0.32, 2.1, 0.35), M.chrome);
    kBar.position.set(0, 3.2, 11.45); fog.add(kBar);

    // trempe radial de ferro fundido (anel + 4 braços de apoio)
    const gRing = new T.Mesh(new T.TorusGeometry(6.8, 0.36, 10, 32), fogGrateM);
    gRing.rotation.x = Math.PI / 2; gRing.position.set(0, 7.8, 0); fog.add(gRing);
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (q) {
      K.rod(fog, [q[0] * 4.2, q[1] * 4.2, 7.95], [q[0] * 9.0, q[1] * 9.0, 6.25], 0.42, fogGrateM, 10);
    });

    // anel de 12 chamas azuis de gás saindo radialmente da coroa do queimador (abaixo da trempe em y=8.0, sem atravessar a frigideira)
    const fF = new T.Group(); fF.name = 'chama_fogareiro'; fF.position.set(0, 6.92, 0); fog.add(fF); fF.visible = false;
    for (let i = 0; i < 12; i++) {
      const an = i / 12 * Math.PI * 2;
      const fx = Math.cos(an) * 4.25, fz = Math.sin(an) * 4.25;
      const gJ = new T.Group();
      gJ.position.set(fx, 0, fz);
      // jato radial saindo da coroa do queimador (~45°) abaixo do fundo da frigideira (y=8.0)
      gJ.rotation.y = -an;
      gJ.rotation.z = -0.78;
      flame(gJ, 0, 0, 0, 0.48, 0.95, d.FLAME_G);
      fF.add(gJ);
    }
    const sockFrig = new T.Object3D();
    sockFrig.name = 'socket_frigideira';
    sockFrig.userData = { socket: 'frigideira' };
    sockFrig.position.set(0, 8.0, 0);
    fog.add(sockFrig);
    return { fF: fF, sockets: { frigideira: sockFrig } };
  }

  // ---- 6. Frigideira metálica antiaderente/ferro fundido com cabo de baquelite rebitado e vapor
  function buildFrigideira(d, frG) {
    const T = d.T, M = d.M, MT = d.MT, K = d.K;
    const lathe = d.lathe, soilLayer = d.soilLayer, cyl = d.cyl;

    const panM = MT.std({ color: '#4a535d', metalness: 0.28, roughness: 0.44, envMapIntensity: 0.85 });
    const handleM = MT.lam('#2f353b');

    // corpo pesado com base espessa, parede curva suave e borda superior virada
    lathe(frG, [
      [0.01, 0], [8.5, 0], [9.1, 0.25], [9.7, 1.15], [10.35, 2.95], [10.6, 3.22],
      [10.42, 3.42], [10.12, 3.3], [9.45, 1.3], [8.85, 0.62], [0.01, 0.62]
    ], panM, 0, 0, 0, 44);

    // 2 rebites internos cromados prendendo o suporte do cabo
    [-1.0, 1.0].forEach(function (rx) {
      const rv = new T.Mesh(new T.SphereGeometry(0.32, 10, 8), M.chrome);
      rv.position.set(rx, 2.35, 9.55); frG.add(rv);
    });

    // pescoço metálico cromado + cabo ergonômico de baquelite com olhal de pendurar (sem sobreposição)
    K.rod(frG, [0, 10.15, 2.55], [0, 12.8, 3.1], 0.68, M.chrome, 12);
    K.rod(frG, [0, 12.85, 3.11], [0, 22.0, 4.68], 0.94, handleM, 14);
    K.sphere(frG, 0, 22.05, 4.69, 0.94, handleM);
    const hang = new T.Mesh(new T.TorusGeometry(0.75, 0.16, 8, 18), M.chrome);
    hang.rotation.x = Math.PI / 2; hang.position.set(0, 4.82, 23.15); frG.add(hang);

    const frS = soilLayer(frG, 8.7, 0.62);
    const vapor = new T.Group(); vapor.name = 'vapor_frigideira'; frG.add(vapor); vapor.visible = false;
    const vapGeo = new T.SphereGeometry(1.55, 12, 8);
    for (let i = 0; i < 6; i++) {
      const vm = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.26, depthWrite: false });
      const v = new T.Mesh(vapGeo, vm);
      v.position.set(Math.cos(i * 1.1) * 3.8, 3 + i, Math.sin(i * 1.1) * 3.8);
      v.userData.i = i; vapor.add(v);
    }
    return { frS: frS, vapor: vapor };
  }

  root.EduSolosModels.termicos = {
    estufa: buildEstufa,
    suporteAlcool: buildSuporteAlcool,
    pote: buildPote,
    caixaFosforos: buildCaixaFosforos,
    fogareiro: buildFogareiro,
    frigideira: buildFrigideira
  };

  // ---- Registro no catálogo do Estúdio 3D
  const C = root.EduSolosCatalog;
  if (!C) return;
  const CAT = 'Equipamentos Térmicos';

  C.register('estufa_secagem', {
    name: 'Estufa de secagem', cat: CAT, animated: true,
    collider: { type: 'box', size: [46, 40, 56], blocksWalk: false, blocksDrop: true },
    build: function (ctx, opt) {
      opt = opt || {};
      const EW = opt.EW || 46, ED = opt.ED || 40, EH = opt.EH || 46;
      const g = new ctx.T.Group();
      g.name = 'estufa_secagem';
      const P = ctx.P;
      const res = buildEstufa(
        { T: ctx.T, M: ctx.M, MT: ctx.MT, Z: 0, K: ctx.K, bx: P.bx, cyl: P.cyl, plane: P.plane, label: P.label },
        g,
        { EX: -EW / 2, EY: -ED / 2, EW: EW, ED: ED, EH: EH }
      );
      return {
        g: g,
        tex: res.estTex,
        sockets: res.sockets,
        parts: { porta_estufa: res.door, visor_lcd: g.getObjectByName('visor_lcd') },
        animate: res.door ? function (t) {
          res.door.rotation.y = -(0.5 - 0.5 * Math.cos(t * 1.1)) * 1.35;
        } : null
      };
    }
  });

  function mkTermDeps(ctx) {
    const T = ctx.T, M = ctx.M, MT = ctx.MT, P = ctx.P;
    const FLAME = new T.MeshBasicMaterial({ color: '#ff7b1c', transparent: true, opacity: 0.82, depthWrite: false });
    const FLAME_A = new T.MeshBasicMaterial({ color: '#ff6a14', transparent: true, opacity: 0.72, depthWrite: false });
    const FLAME_Y = new T.MeshBasicMaterial({ color: '#ffbd38', transparent: true, opacity: 0.68, depthWrite: false, blending: T.AdditiveBlending });
    const FLAME_G = new T.MeshBasicMaterial({ color: '#4aa2ff', transparent: true, opacity: 0.58, depthWrite: false, blending: T.AdditiveBlending });
    const FLAME_GEO = new T.LatheGeometry(
      [[0.01, 0], [0.58, 0.10], [0.96, 0.28], [0.84, 0.50], [0.52, 0.74], [0.20, 0.90], [0.01, 1.0]]
        .map(function (q) { return new T.Vector2(q[0], q[1]); }), 16
    );
    function flame(p, cx, cy, cz, r, h, m) {
      const o = new T.Mesh(FLAME_GEO, m || FLAME);
      o.position.set(cx, cz, cy); o.scale.set(r, h, r); o.castShadow = false;
      o.userData.baseH = h; o.userData.baseR = r;
      p.add(o);
      return o;
    }
    function soilLayer(p, r, z0) {
      const m = new T.MeshLambertMaterial({ color: MT.col('#7c563a') });
      const o = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 30).translate(0, 0.5, 0), m);
      o.position.y = z0; o.scale.set(r, 0.01, r); o.visible = false; p.add(o);
      return { o: o, m: m, r: r, z0: z0 };
    }
    return {
      T: T, M: M, MT: MT, K: ctx.K,
      bx: P.bx, cyl: P.cyl, put: P.put, lathe: P.lathe,
      flame: flame, soilLayer: soilLayer,
      FLAME: FLAME, FLAME_A: FLAME_A, FLAME_Y: FLAME_Y, FLAME_G: FLAME_G
    };
  }

  C.register('fogareiro', {
    name: 'Fogareiro a gás (com chama)', cat: CAT, animated: true,
    build: function (ctx) {
      const g = new ctx.T.Group(); g.name = 'fogareiro';
      const res = buildFogareiro(mkTermDeps(ctx), g);
      const fl = res.fF;
      return {
        g: g,
        sockets: res.sockets,
        parts: { chama_fogareiro: fl },
        animate: fl ? function (t) {
          fl.visible = true;
          fl.children.forEach(function (c, i) {
            c.scale.y = (2.55 + (i % 2) * 0.35) * (0.85 + 0.22 * Math.sin(t * 13 + i * 1.4));
          });
        } : null
      };
    }
  });

  C.register('pote_queima', {
    name: 'Pote do álcool (com chama)', cat: CAT, animated: true,
    build: function (ctx) {
      const g = new ctx.T.Group(); g.name = 'pote_queima';
      const res = buildPote(mkTermDeps(ctx), g);
      const fl = res.fA;
      const baseScales = fl ? fl.children.map(function (c) { return c.scale.y; }) : [];
      return {
        g: g,
        parts: { chama_pote: fl },
        animate: fl ? function (t) {
          fl.visible = true;
          fl.children.forEach(function (c, i) {
            c.scale.y = baseScales[i] * (0.86 + 0.2 * Math.sin(t * 11 + i * 1.7));
            c.rotation.z = 0.08 * Math.sin(t * 7 + i);
          });
        } : null
      };
    }
  });

  C.register('frigideira', {
    name: 'Frigideira metálica (com vapor)', cat: CAT, animated: true,
    build: function (ctx) {
      const g = new ctx.T.Group(); g.name = 'frigideira';
      const res = buildFrigideira(mkTermDeps(ctx), g);
      const vap = res.vapor;
      return {
        g: g,
        parts: { vapor_frigideira: vap },
        animate: vap ? function (t) {
          vap.visible = true;
          vap.children.forEach(function (v, i) {
            const ph = (t * 0.55 + i / 6) % 1;
            v.position.y = 2.2 + ph * 11;
            const s = 0.6 + ph * 1.1;
            v.scale.set(s, s, s);
            if (v.material) v.material.opacity = 0.28 * (1 - ph);
          });
        } : null
      };
    }
  });

  C.register('suporte_alcool', {
    name: 'Suporte refratário do pote', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group(); g.name = 'suporte_alcool';
      const res = buildSuporteAlcool(mkTermDeps(ctx), g);
      return { g: g, sockets: res.sockets };
    }
  });

  C.register('caixa_fosforos', {
    name: 'Caixa de fósforos', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group(); g.name = 'caixa_fosforos';
      buildCaixaFosforos(mkTermDeps(ctx), g);
      return { g: g };
    }
  });
})(this);
