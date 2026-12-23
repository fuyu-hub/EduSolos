// Ensaio 1, Amostragem e preparação: a cena 3D (bancada, objetos IT e estações ST).
// A sala, a luz, a bancada e as formas simples vêm de engine/models.js; os materiais, de engine/mats.js;
// o solo, de engine/soil.js (o registro em ensaios/registry.js diz qual).
// Coordenadas do mundo (x, y, z) em cm: x ao longo da bancada, y em profundidade (0 = parede), z para cima.
// Three.js usa (x, z, y).
(function (root) {
  function buildAmoScene(opt) {
    const T = opt.T, K = opt.kit;
    const MT = root.EduSolosMats(T), M = MT.M;
    const P = root.EduSolosModels(T, K, M);
    // o solo da amostra: perfil do catálogo (engine/soil.js), escolhido pelo registro do ensaio
    const SOIL = opt.soil || (root.EduSolosSoil ? root.EduSolosSoil.get('areia_argilosa') : null) || { cor: '#c98a5c', W0: 0.22, WH: 0.032, DRY0: 6.8, pass: { '4,8 mm': 0.961, '2,0 mm': 0.842, '0,42 mm': 0.472 } };
    const Z = 90, BL = 450;
    const qx = BL + 48, qy = 64, RZ = 46;
    const FX0 = BL + 6, FX1 = BL + 94;
    const W0 = SOIL.W0, WH = SOIL.WH, DRY0 = SOIL.DRY0;
    const MAO_X = 300;
    const PASS = SOIL.pass;
    const ROOM = { x0: -80, x1: BL + 180, y0: -16, y1: 274, h: 290 };

    const scene = new T.Scene();
    scene.background = MT.col('#cfc5b3');
    P.lights(scene, MT, { target: [260, 60, 60] });

    const cam = new T.PerspectiveCamera(58, 1.6, 2, 3000);

    const canvasTex = P.canvasTex, redraw = P.redraw;

    let seed = 11;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    const soilTex = canvasTex(256, 256, function (g, w, h) {
      g.fillStyle = SOIL.cor; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 720; i++) {
        const r = 0.6 + rnd() * 2.8;
        const t = rnd();
        g.fillStyle = t < 0.55 ? 'rgba(62,40,26,.28)' : (t < 0.82 ? 'rgba(222,192,158,.24)' : 'rgba(38,26,18,.34)');
        g.beginPath(); g.ellipse(rnd() * w, rnd() * h, r, r * (0.65 + rnd() * 0.45), rnd() * 3.14, 0, 6.2832); g.fill();
      }
    });
    soilTex.wrapS = soilTex.wrapT = T.RepeatWrapping;

    const WETC = MT.col('#7c5a46'), DRYC = MT.col('#ffffff'), OVENC = MT.col('#efe4d8');
    function soilM() { return new T.MeshStandardMaterial({ color: WETC.clone(), map: soilTex, bumpMap: MT.tex.soilBump, bumpScale: 1.05, roughness: 0.54, metalness: 0.02 }); }
    function paint(m, l) {
      if (!l) return;
      const k = Math.max(0, Math.min(1, (W0 - l.w) / (W0 - WH)));
      m.color.copy(WETC).lerp(DRYC, k);
      if (l.w < WH) m.color.lerp(OVENC, Math.min(1, (WH - l.w) / WH));
      // M29: solo úmido tem leve brilho (roughness ~0.52) e seca ficando fosco/arenoso (~0.94)
      if (m.roughness != null) {
        m.roughness = 0.52 + k * 0.41 + (l.w < WH ? 0.04 * Math.min(1, (WH - l.w) / WH) : 0);
      }
      if (m.bumpScale != null) m.bumpScale = 1.15 - k * 0.30;
    }
    function makeOrganicCylGeo(rt, rb, segR, segH, moundAmp) {
      const geo = new T.CylinderGeometry(rt, rb, 1, segR, segH);
      geo.translate(0, 0.5, 0);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
        if (vy > 0.72) {
          const r = Math.hypot(vx, vz) / Math.max(0.01, rt);
          const ang = Math.atan2(vz, vx);
          const dome = Math.max(0, 1 - r * r * 0.85) * (moundAmp || 0.36);
          const noise = (0.09 * Math.sin(ang * 3 + 0.6) + 0.06 * Math.cos(ang * 5 - 1.2) + 0.05 * Math.sin(vx * 0.55 - vz * 0.48)) * (0.35 + 0.65 * Math.min(1, r));
          pos.setY(i, vy + dome + noise);
        }
      }
      geo.computeVertexNormals();
      return geo;
    }
    function makeOrganicBoxGeo(w, d, sx, sz) {
      const geo = new T.BoxGeometry(w, 1, d, sx || 14, 1, sz || 10);
      geo.translate(0, 0.5, 0);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
        if (vy > 0.5) {
          const nx = vx / (w * 0.5), nz = vz / (d * 0.5);
          const edge = Math.max(0, 1 - Math.max(nx * nx, nz * nz));
          const und = 0.18 * edge + 0.08 * Math.sin(vx * 0.22 + vz * 0.19) + 0.06 * Math.cos(vx * 0.41 - vz * 0.33);
          pos.setY(i, Math.max(0.75, vy + und));
        }
      }
      geo.computeVertexNormals();
      return geo;
    }
    function lvl(m, h) { m.visible = h > 0.04; m.scale.y = Math.max(0.04, h); }
    function grp(p, x, y, z) { return K.pivot(p, x, y, z); }

    // ---- formas simples (engine/models.js)
    const put = P.put, bx = P.bx, cyl = P.cyl, lathe = P.lathe, plane = P.plane, label = P.label, rock = P.rock;

    const root3 = new T.Group();
    scene.add(root3);

    // ================================================= sala e bancada (engine/models.js)
    // sala comum (engine/labroom.js): o laboratório inteiro em volta do balcão; sem ela, a sala própria de antes
    const LR = opt.B && opt.labOpt && root.EduSolosLabRoom ? root.EduSolosLabRoom({ T: T, P: P, M: M, MT: MT, kit: K, B: opt.B, labOpt: opt.labOpt, active: ['amo'], staticOven: false, c: 860, front: 940 }) : null;
    if (LR) { root3.add(LR.g); LR.env(scene, cam); LR.walk.mark(-2, 0, BL + 2, 94); LR.walk.mark(FX0 - 4, 18, FX1 + 4, 118); }
    const room = LR ? LR.room : P.room(root3, ROOM, { windows: [[6, 134, 154, 236], [170, 292, 154, 236]], lamps: { xs: [70, 230, 390, 540], ys: [60, 170] } });
    if (!LR) P.bench(root3, BL, Z, { pillars: [0, 148, 296, 440] });

    function mass(l) { return l ? l.md * (1 + l.w) : 0; }
    const kit = root.EduSolosSystems.sceneKit({ T: T, K: K, MT: MT }), IT = kit.IT, ST = kit.ST, station = kit.station, posOf = kit.posOf, setPos = kit.setPos;
    function item(id, kind, g, x) { return kit.item(id, kind, g, Object.assign({ lot: null, lip: 6 }, x)); }

    // ---- prateleira com as 4 bandejas de destino
    const shelf = new T.Group(); root3.add(shelf);
    bx(shelf, 296, 0, 142, 136, 24, 2.5, M.shelf);
    [300, 428].forEach(function (x) { K.prism(shelf, [[x - 1.5, 142], [x + 1.5, 142], [x + 1.5, 128]], 0, 20, M.shelfDark); });
    // saco plástico amarrado com a porção, como os do laboratório: solo por dentro, plástico transparente
    // por fora, gargalo torcido com o nó e uma etiqueta de papel na frente
    // plástico só com a face de fora: com as duas faces e transparente, o WebGL misturava a ordem de desenho
    const plastM = new T.MeshPhongMaterial({ color: MT.col('#f4f1ea'), transparent: true, opacity: 0.32, shininess: 90, specular: MT.col('#ffffff'), depthWrite: false, side: T.FrontSide });
    const tieM = MT.lam('#efe6c8');
    function sacoAmostra(p, x, y, z, d) {
      const g = grp(p, x, y, z);
      const body = [[0, 0], [4.8, 0.2], [6.4, 1.2], [7, 3.4], [6.9, 6.6], [6.2, 9.6], [4.6, 12], [2.6, 13.4], [1.1, 14.1], [0, 14.3]];
      const soil = lathe(g, body, d.sm, 0, 0, 0, 28);
      const pl = lathe(g, body.map(function (q, i) { return [q[0] * 1.05 + (i ? 0.15 : 0), q[1] * 1.02]; }), plastM, 0, 0, 0, 28);
      pl.castShadow = false; pl.renderOrder = 2;
      const nk = cyl(g, 0, 0, 14.1, 0.9, 2.2, plastM, 12, 0.7, true);  // gargalo torcido
      nk.renderOrder = 2;
      cyl(g, 0, 0, 14.9, 1.05, 0.7, tieM, 14);                        // nó
      const sb = lathe(g, [[0.7, 16.2], [1.6, 17.2], [2.6, 18.6], [2.2, 19.4]], plastM, 0, 0, 0, 10); // sobra do plástico
      sb.castShadow = false; sb.renderOrder = 2;
      // etiqueta por fora do plástico (raio de 7,5 nessa altura), levemente deitada para a frente
      const tg = plane(g, 4.6, 3, new T.MeshLambertMaterial({ map: MT.plateTex([d.n], { w: 192, h: 120, bg: '#fbfaf6', fg: '#2a3138' }) }), 0, 7.75, 5.6);
      tg.rotation.set(0.08, 0, 0.05); tg.renderOrder = 3;
      g.scale.set(1, 1, 0.78);
      g.visible = false;
      return g;
    }
    const DEST = [
      { k: 'com', n: 'Compactação', s: '4,8 mm', need: 3.0, use: 'Compactação Proctor com reúso do material, cilindro pequeno: 3 kg que passem na peneira de 4,8 mm.' },
      { k: 'gra', n: 'Granulometria', s: null, need: 1.0, use: 'Granulometria de solo com grãos menores que 5 mm: 1 kg da amostra inteira, sem peneirar.' },
      { k: 'mes', n: 'Massa específica', s: '2,0 mm', need: 0.5, use: 'Massa específica dos sólidos (NBR 17212): cerca de 500 g que passem na peneira de 2,0 mm.' },
      { k: 'lim', n: 'Limites', s: '0,42 mm', need: 0.2, use: 'Limites de liquidez e de plasticidade: cerca de 200 g que passem na peneira de 0,42 mm.' }
    ];
    DEST.forEach(function (d, i) {
      const x0 = 302 + i * 32;
      const g = new T.Group(); shelf.add(g);
      K.tray(g, x0, 3, 144.5, 26, 18, 5, M.steel);
      d.sm = soilM();
      const sb = new T.Mesh(new T.BoxGeometry(24, 1, 16).translate(0, 0.5, 0), d.sm);
      sb.position.set(x0 + 13, 145.3, 12); g.add(sb); lvl(sb, 0);
      label(g, x0 - 1, 24.3, 135, 28, 6.5, MT.plateTex([d.n], { w: 384, h: 88, bg: '#fffdf4' }));
      d.soil = sb;
      d.bag = sacoAmostra(g, x0 + 13, 12, 145.4, d);   // no centro da bandeja (y de 3 a 21)
      station('dest:' + d.k, g, [], { name: 'Bandeja de ' + d.n.toLowerCase(), dest: d, anchor: [x0 + 13, 12, 150] });
    });

    function soloEm(g, layer, mat, r, y, n) { return root.EduSolosSystems.soilView(T, { g: g, layer: layer, mat: mat, r: r, y: y, n: n, lvl: lvl }); }
    // ================================================= equipamentos e objetos
    // ---- bacia de alumínio com a amostra (perfil fiel à foto: fundo curvo, aba larga virada para fora e borda virolada)
    const sacoG = grp(root3, 24, 48, Z);
    root.EduSolosModels.recipientes.bacia({ M: M, lathe: lathe }, sacoG, { scale: 1, segs: 56 });
    const bcM = soilM();
    const bcSoil = new T.Mesh(makeOrganicCylGeo(13.6, 10.0, 40, 4, 0.42), bcM);
    bcSoil.position.set(0, 0.52, 0); sacoG.add(bcSoil);
    const bcView = soloEm(sacoG, bcSoil, bcM, 8.5, 0.55, 220);
    const bcRocks = [];
    [
      [-5.2, -3.5, 2.0, [1.22, 0.68, 0.92]], [4.4, 2.6, 2.2, [0.95, 0.72, 1.18]],
      [-1.8, 5.4, 1.7, [1.14, 0.64, 0.86]], [6.2, -4.4, 1.8, [0.88, 0.70, 1.12]],
      [-6.8, 2.8, 1.6, [1.08, 0.62, 0.94]], [1.2, -6.2, 1.5, [1.18, 0.66, 0.82]],
      [-2.6, -0.8, 2.1, [1.10, 0.74, 1.05]], [3.8, 6.4, 1.3, [0.92, 0.58, 1.15]],
      [-8.0, -1.6, 1.2, [1.04, 0.56, 0.88]], [7.6, 1.8, 1.35, [0.86, 0.60, 1.08]]
    ].forEach(function (c, idx) {
      const rk = rock(sacoG, c[0], c[1], c[2], bcM);
      rk.scale.set(c[3][0], c[3][1], c[3][2]);
      rk.rotation.set(idx * 0.6, idx * 1.1, idx * 0.4);
      rk.visible = false;
      bcRocks.push(rk);
    });
    item('saco', 'saco', sacoG, {
      name: 'Bacia com a amostra', tare: 0.62, lip: 7.9, hw: 17, tilt: 0.85, holdOffset: [18, -18, -45],
      show: function () {
        const m = mass(this.lot), h = Math.min(4.6, m / 7.5 * 4.4);
        bcView(this.lot, h, m); paint(bcM, this.lot);
        bcRocks.forEach(function (r, i) { r.visible = m > 0.7 + i * 0.45; r.position.y = 0.58 + h * 1.06; });
      }
    });

    // ---- concha de amostragem curva em aço inox (geometria 3D centralizada em models/recipientes.js)
    const conchaG = grp(root3, 21, 78, Z);
    conchaG.rotation.y = Math.PI / 2;
    const coM = soilM();
    const coSoil = root.EduSolosModels.recipientes.concha(
      { T: T, M: M, K: K, put: put }, conchaG, { scale: 1, soilMat: coM }
    ).soil;
    item('concha', 'concha', conchaG, {
      name: 'Concha', lip: 1.6, hw: 8, tilt: 1.05, restRot: [0, Math.PI / 2, 0],
      show: function () {
        root.EduSolosSystems.scoopLoad(coSoil, mass(this.lot) / 0.6);
        paint(coM, this.lot);
      }
    });

    // ---- cápsulas de alumínio escovado com fundo estampado, borda virolada e número gravado
    const CAPS = [];
    [[56, 80, 14.32], [65, 80, 15.08], [74, 80, 13.71]].forEach(function (c, i) {
      const g = grp(root3, c[0], c[1], Z);
      const m = soilM();
      const s = root.EduSolosModels.recipientes.capsulaNumerada({ T: T, M: M, MT: MT, lathe: lathe }, g, { label: 'C-' + (i + 1), soilMat: m }).soil;
      const it = item('cap' + (i + 1), 'capsula', g, {
        name: 'Cápsula C-' + (i + 1), n: i + 1, tare: c[2], lip: 3.85,
        show: function () { lvl(s, Math.min(3.0, mass(this.lot) / 0.045 * 2.5)); paint(m, this.lot); }
      });
      CAPS.push(it);
    });

    // ---- caderno na bancada
    const cadG = new T.Group(); root3.add(cadG);
    K.caderno(cadG, 40, 79, Z);
    station('caderno', cadG, [], { name: 'Caderno', info: 'Aperte C para abrir ou recolher o caderno no canto da tela.' });

    // ---- balança centesimal de bancada (corpo creme, painel escuro inclinado, prato quadrado)
    // botões que se apertam na vista de perto: { m: peça, st: estação, k: 'tara' | 'mais' | 'menos' }
    const BTN = [];
    const btnHi = new T.MeshLambertMaterial({ color: MT.col('#ffc83d'), emissive: MT.col('#5a4300') });
    function button(mesh, st, k, pick) {
      const b = { m: mesh, st: st, k: k, mat: mesh.material, pick: pick || mesh };
      (pick || mesh).userData.btn = b;
      BTN.push(b);
      return b;
    }
    function balancaBancada(g, x0, y0, w, d, panTop, round, lcdOpt) {
      return root.EduSolosModels.balancas.bancada(
        { T: T, M: M, MT: MT, Z: Z, bx: bx, cyl: cyl, put: put },
        g, x0, y0, w, d, panTop, round, lcdOpt
      ).tex;
    }
    const balC = new T.Group(); root3.add(balC);
    const balCTex = balancaBancada(balC, 52, 20, 24, 30, Z + 6.8, 0, { digits: 6, unit: 'g' }, 'balC');
    station('balC', balC, [[64, 34, Z + 6.8]], {
      readout: { key: 'c', post: 0 },   // a lupa mostra esta leitura (lastR.c) quando o trecho 0 está aberto
      name: 'Balança de precisão', accepts: 'capsula',
      info: 'Balança centesimal de 200 g, com resolução de 0,01 g, para as cápsulas da umidade.'
    });

    // ---- estufa de secagem (geometria 3D centralizada em models/termicos.js)
    const est = new T.Group(); root3.add(est);
    const EX = 84, EW = 46, ED = 40, EH = 46, EY = 2;
    const _est = root.EduSolosModels.termicos.estufa(
      { T: T, M: M, MT: MT, Z: Z, K: K, bx: bx, cyl: cyl, plane: plane, label: label, button: button },
      est, { EX: EX, EW: EW, ED: ED, EH: EH, EY: EY }
    );
    const estTex = _est.estTex, door = _est.door, ESL = _est.ESL, estPick = _est.estPick, SHELVES = _est.SHELVES;
    const ST_EST = station('est', est, ESL, {
      name: 'Estufa', accepts: 'capsula', open: false, ang: 0,
      info: 'Estufa com controle de temperatura. Para solos comuns, 105 °C a 110 °C; as cápsulas secam de 16 h a 24 h. Clique nela para abrir: os botões − e + do painel mudam a temperatura.'
    });
    station('porta', door, [], { name: 'Porta da estufa', info: 'A estufa só seca com a porta fechada.' });
    // pegador de cápsulas, deitado em cima da estufa
    const pegG = grp(root3, 118, 31, Z + EH + 6.2);
    const _peg = root.EduSolosModels.recipientes.pegador({ T: T, M: M, K: K }, pegG);
    _peg.abre(0.3); pegG.rotation.y = Math.PI;
    item('pegador', 'pegador', pegG, { name: 'Pegador de cápsulas', lip: 1, hw: 13, restRot: [0, Math.PI, 0], snd: 'concha', abre: _peg.abre, cap: null, noDrop: false });
    const estFocus = { eye: [EX + EW / 2, 108, Z + 30], at: [EX + EW / 2, 18, Z + 26] };

    // ---- dessecador de vidro borossilicato (M31: aproximado para frente da bancada)
    const des = new T.Group(); root3.add(des);
    const DX = 150, DY = 46;
    const _des = root.EduSolosModels.recipientes.dessecador({ T: T, MT: MT, K: K, lathe: lathe, cyl: cyl }, des, { x: DX, y: DY, z: Z });
    const lid = _des.lid;
    const ST_DES = station('des', des, [[DX - 4.5, DY - 2.5, Z + 5.2], [DX + 4.5, DY - 2.5, Z + 5.2], [DX, DY + 4.5, Z + 5.2]], {
      name: 'Dessecador', accepts: 'capsula', open: false, k: 0,
      info: 'Dessecador com sílica. A tampa abre sozinha para pôr ou tirar a cápsula, e a cápsula quente esfria em cerca de 30 min.'
    });
    function sm(k) { return k * k * (3 - 2 * k); }
    // Ficha 4: tampa do dessecador desliza lateralmente (vencendo graxa de silicone) e pousa ao lado
    function lidPose(k) {
      const slide = sm(Math.min(1, k / 0.44));
      const down = sm(Math.max(0, Math.min(1, (k - 0.40) / 0.60)));
      lid.position.set(DX + 12 * slide + 9 * down, Z + 12.2 - 11.6 * down + 1.4 * Math.sin(Math.PI * down), DY + 8 * down);
      lid.rotation.set(0, 0, -0.06 * Math.sin(Math.PI * down));
    }

    // ---- balança de plataforma de 20 kg (geometria 3D centralizada em models/balancas.js)
    const balP = new T.Group(); root3.add(balP);
    const balPTex = root.EduSolosModels.balancas.plataforma(
      { T: T, M: M, MT: MT, Z: Z, K: K, bx: bx, cyl: cyl, put: put, label: label },
      balP
    );
    station('balP', balP, [[273, 50, Z + 6]], {
      readout: { key: 'p', post: 1 },   // a lupa mostra esta leitura (lastR.p) quando o trecho 1 está aberto
      name: 'Balança de 20 kg', accepts: ['bandeja', 'saco', 'almofariz'],
      info: 'Balança de plataforma de 20 kg com resolução de 5 g. Mostra o solo com o recipiente.'
    });

    // ---- bandeja grande de aço escovado (modelo canônico REC.bandeja)
    const bandG = grp(root3, 205, 50, Z);
    const bdM = soilM();
    const _band = root.EduSolosModels.recipientes.bandeja(
      { T: T, M: M, K: K, bx: bx, put: put }, bandG,
      { w: 66, d: 40, h: 6, handles: 'side', soil: true, soilMat: bdM }
    );
    const bdSoil = _band.soil;
    if (bdSoil && bdSoil.geometry) { bdSoil.geometry.dispose(); bdSoil.geometry = makeOrganicBoxGeo(63.4, 37.4, 14, 10); }
    const bdView = soloEm(bandG, bdSoil, bdM, 15, 0.5, 220);
    const clods = [];
    [[-22, -5, 3], [-8, 12, 3.6], [8, -2, 2.8], [20, 13, 3.2], [-16, 6, 2.4], [24, -8, 2.6], [2, 10, 2.2], [14, 4, 3], [-26, 10, 2.2], [-4, -11, 2.6]].forEach(function (c) {
      const m = rock(bandG, c[0], c[1], c[2], bdM); m.visible = false; clods.push(m);
    });
    item('bandeja', 'bandeja', bandG, {
      name: 'Bandeja grande', tare: 1.85, lip: 6, hw: 33, tilt: 0.75, holdOffset: [18, -18, -46],
      show: function () {
        const m = mass(this.lot), h = Math.min(4, m / 8 * 4);
        bdView(this.lot, h, m); paint(bdM, this.lot);
        const br = this.lot ? this.lot.br : 1;
        clods.forEach(function (c, i) {
          const k = Math.max(0, Math.min(1, (1 - br) * 1.4 - i * 0.06));
          c.visible = m > 0.3 && k > 0.05;
          c.scale.setScalar(Math.max(0.05, k));
          c.position.y = 0.8 + h + c.userData.base * 0.25 * k;
        });
      }
    });

    // ---- almofariz de porcelana (modelo canônico REC.almofariz)
    const morG = grp(root3, 320, 46, Z);
    root.EduSolosModels.recipientes.almofariz({ T: T, M: M, put: put }, morG, { segs: 48 });
    const moM = soilM();
    const moSoil = new T.Mesh(makeOrganicCylGeo(9.4, 5.6, 32, 3, 0.28), moM);
    moSoil.position.set(0, 1.8, 0); morG.add(moSoil);
    const moView = soloEm(morG, moSoil, moM, 4.6, 1.8);
    const mclods = [], crumbs = [];
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * 6.28 + 0.4, r = 2 + (i % 3) * 1.6, s = 1.4 + (i % 3) * 0.5;
      const c = rock(morG, Math.cos(a) * r, Math.sin(a) * r, s, moM);
      c.position.y = 2.0 + s * 0.3; c.visible = false;
      c.userData.s = s; mclods.push(c);
      for (let k = 0; k < 3; k++) {
        const b = rock(morG, Math.cos(a) * r + (k - 1) * 1.1, Math.sin(a) * r + ((k * 7) % 3 - 1) * 0.9, 0.42, moM);
        b.position.y = 2.0; b.visible = false;
        crumbs.push({ m: b, i: i });
      }
    }
    item('almofariz', 'almofariz', morG, {
      name: 'Almofariz', tare: 3.1, lip: 11, hw: 13.5, tilt: 1.2, soilMesh: moSoil,
      show: function () {
        const m = mass(this.lot), h = Math.min(4.5, m / 0.6 * 3.5);
        moView(this.lot, h, m); paint(moM, this.lot);
        const br = this.lot ? this.lot.br : 1;
        mclods.forEach(function (c, i) {
          const th = i / mclods.length * 0.8;
          const k = Math.max(0, 1 - Math.max(0, br - th) * 4);
          c.visible = m > 0.05 && k > 0.03;
          c.scale.setScalar(Math.max(0.03, k));
          c.position.y = 1.8 + h + c.userData.s * 0.3;
        });
        crumbs.forEach(function (q) {
          const th = q.i / mclods.length * 0.8;
          const k = Math.max(0, br - th) * 4;
          q.m.visible = m > 0.05 && k > 0.05 && br < 0.995;
          q.m.position.y = 1.8 + h + 0.25;
        });
      }
    });

    // ---- mãos de gral (modelo canônico REC.maoGral)
    function pestle(id, x, y, rubber) {
      const g = grp(root3, x, y, Z + 3);
      root.EduSolosModels.recipientes.maoGral({ T: T, M: M, put: put }, g, { rubber: rubber });
      g.position.y = Z + 3; g.rotation.z = -Math.PI / 2;
      return item(id, 'mao', g, { name: rubber ? 'Mão de gral com borracha' : 'Mão de gral de porcelana', rubber: rubber, restRot: [0, 0, -Math.PI / 2], restZ: 3 });
    }
    pestle('maoB', MAO_X, 74, true);
    pestle('maoP', MAO_X, 83, false);

    // ---- sombras de contato na bancada e no piso (G02: ancora equipamentos sem custo de AO full-screen)
    const aoCv = document.createElement('canvas'); aoCv.width = aoCv.height = 128;
    const aoCtx = aoCv.getContext('2d');
    const aoGr = aoCtx.createRadialGradient(64, 64, 14, 64, 64, 62);
    aoGr.addColorStop(0, 'rgba(10,14,18,0.52)');
    aoGr.addColorStop(0.62, 'rgba(10,14,18,0.28)');
    aoGr.addColorStop(1, 'rgba(10,14,18,0)');
    aoCtx.fillStyle = aoGr; aoCtx.fillRect(0, 0, 128, 128);
    const aoTex = new T.CanvasTexture(aoCv);
    const aoGeo = new T.PlaneGeometry(1, 1); aoGeo.rotateX(-Math.PI / 2);
    function addContactAO(cx, cy, z, w, d, op) {
      const m = new T.Mesh(aoGeo, new T.MeshBasicMaterial({
        map: aoTex, transparent: true, opacity: op || 0.72, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
      }));
      m.position.set(cx, z, cy); m.scale.set(w, 1, d);
      m.userData.ns = true; m.raycast = function () {};
      root3.add(m);
    }
    addContactAO(64, 35, Z + 0.12, 30, 36, 0.70);
    addContactAO(EX + EW / 2, EY + ED / 2, Z + 0.12, EW + 8, ED + 8, 0.78);
    addContactAO(DX, DY, Z + 0.12, 30, 30, 0.65);
    addContactAO(273, 50, Z + 0.12, 44, 48, 0.76);
    addContactAO(394, 64, Z + 0.12, 34, 40, 0.72);
    addContactAO(qx, qy + 8, 0.14, 94, 92, 0.72);

    // ---- mesa auxiliar baixa para o repartidor de amostras (M30: altura ergonômica à direita da bancada)
    const repStand = new T.Group(); root3.add(repStand);
    const sw = FX1 - FX0, sd = 88, sy0 = 26;
    bx(repStand, FX0, sy0, RZ - 3, sw, sd, 3, M.granite);
    bx(repStand, FX0, sy0 + sd - 2.5, RZ - 5.2, sw, 2.5, 2.2, M.graniteEdge);
    [[FX0 + 3, sy0 + 3], [FX1 - 6.5, sy0 + 3], [FX0 + 3, sy0 + sd - 6.5], [FX1 - 6.5, sy0 + sd - 6.5]].forEach(function (lg) {
      bx(repStand, lg[0], lg[1], 0, 3.5, 3.5, RZ - 3, M.steelDark);
    });
    bx(repStand, FX0 + 4, sy0 + 4, 12, sw - 8, sd - 8, 2.2, M.steelDark);

    // ---- repartidor de amostras (geometria 3D centralizada em models/ensaios-prep.js)
    const rep = new T.Group(); root3.add(rep);
    const RWd = 40, DQ = 20, Hl = 40, Hh = 48;
    root.EduSolosModels.prep.repartidorJones(
      { T: T, M: M, MT: MT, bx: bx, cyl: cyl, put: put },
      rep, { qx: qx, qy: qy, RWd: RWd, DQ: DQ, Hl: Hl, Hh: Hh, RZ: RZ }
    );
    station('rep', rep, [[qx, qy - 16, RZ], [qx, qy + 16, RZ]], {
      name: 'Repartidor', accepts: 'pan', anchor: [qx, qy, RZ + Hh + 6],
      info: 'Repartidor de amostras (Jones) na mesa auxiliar. Divide a amostra em duas metades iguais.'
    });

    // ---- bandejas pequenas (modelo canônico REC.bandeja)
    const PANS = [];
    [[qx, qy - 16, RZ], [qx, qy + 16, RZ], [qx - 18, qy + 38, RZ], [qx + 18, qy + 38, RZ]].forEach(function (p, i) {
      const g = grp(root3, p[0], p[1], p[2]);
      const m = soilM();
      const _pan = root.EduSolosModels.recipientes.bandeja(
        { T: T, M: M, K: K, bx: bx, put: put }, g,
        { w: 30, d: 12, h: 6, handles: 'front', soil: true, soilMat: m }
      );
      const s = _pan.soil, view = soloEm(g, s, m, 5, 0.5);
      PANS.push(item('pan' + (i + 1), 'pan', g, {
        name: 'Bandeja pequena', tare: 0.38, lip: 6, hw: 15, tilt: 0.95, soilMesh: s,
        show: function () { const k = mass(this.lot); view(this.lot, Math.min(4.6, k / 3.6 * 4.2), k); paint(m, this.lot); }
      }));
    });

    // ---- suporte e peneiras de latão (geometria 3D centralizada em models/ensaios-prep.js)
    const rack = new T.Group(); root3.add(rack);
    root.EduSolosModels.prep.suportePeneiras({ T: T, M: M, MT: MT, bx: bx, cyl: cyl }, rack, { Z: Z });
    station('rack', rack, [[362, 17, Z + 1.5], [384, 17, Z + 1.5], [406, 17, Z + 1.5]], {
      name: 'Suporte das peneiras', accepts: 'sieve',
      info: 'Guarde aqui as peneiras vazias.'
    });
    const SIEVES = [];
    ['4,8 mm', '2,0 mm', '0,42 mm'].forEach(function (s, i) {
      const g = grp(root3, 362 + i * 22, 17, Z + 1.5);
      root.EduSolosModels.prep.peneiraLatao({ T: T, MT: MT, lathe: lathe, cyl: cyl }, g, { sizeLabel: s, idx: i });
      const m = soilM();
      const so = new T.Mesh(new T.CylinderGeometry(9.8, 9.8, 1, 32).translate(0, 0.5, 0), m);
      so.position.set(0, 1.7, 0); g.add(so); lvl(so, 0);
      // o retido: grãos soltos maiores que a malha
      const gr = root.EduSolosModels.recipientes.graos({ T: T }, g, { soilMat: m, r: 9.2, y: 1.75, n: [70, 130, 220][i] }), tam = root.EduSolosSystems.GRAO[s];
      const it = item('pen' + (i + 1), 'sieve', g, {
        name: 'Peneira de ' + s, size: s, tare: 0.46, lip: 6, un: null, ret: 0, tampa: null, soilMesh: so,
        show: function () {
          // o solo baixa e recua aos poucos, e os grãos retidos vão aparecendo por cima dele
          const md = this.un ? this.un.md : 0, tot = md + this.ret + (this.passed || 0), q = tot ? md / tot : 0, h = md > 1e-5 ? Math.max(0.05, Math.min(3.5, md / 1.6 * 2.5)) : 0;
          lvl(so, h); so.scale.x = so.scale.z = 0.45 + 0.55 * Math.min(1, q * 2.2);
          gr.mesh.position.y = h * 0.95;
          gr.set(this.ret > 1e-5 ? Math.min(1, 0.35 + this.ret / 0.4) * Math.min(1, (1 - q) * 1.15) : 0, tam);
          if (this.un) this.wRet = this.un.w;   // o retido guarda a cor (e a umidade) do solo que veio
          paint(m, { w: this.wRet != null ? this.wRet : WH });
        }
      });
      it.home = [362 + i * 22, 17, Z + 1.5, 'rack', i];
      SIEVES.push(it);
    });

    // ---- balança de 10 kg e fundo de peneira
    const balS = new T.Group(); root3.add(balS);
    const balSTex = balancaBancada(balS, 380, 47, 28, 34, Z + 7.9, 11, { digits: 5, unit: 'g' }, 'balS');
    station('balS', balS, [[394, 63, Z + 7.9]], {
      readout: { key: 's', post: 2 },   // a lupa mostra esta leitura (lastR.s) quando o trecho 2 está aberto
      name: 'Balança de 10 kg', accepts: ['fundo', 'pan', 'sieve', 'almofariz'],
      info: 'Balança de 10 kg com resolução de 1 g. Mostra o solo com o recipiente.'
    });
    const fundoG = grp(root3, 434, 62, Z);
    const _CARf = root.EduSolosModels && root.EduSolosModels.car;
    if (_CARf && _CARf.buildFundo) {
      _CARf.buildFundo({ T: T, M: M, MT: MT, P: P, lathe: lathe, cyl: cyl }, fundoG, { r: 10.68, h: 4.5, segs: 52, finish: 'brass' });
    } else {
      root.EduSolosModels.prep.peneiraLatao({ T: T, M: M, MT: MT, lathe: lathe, cyl: cyl }, fundoG, { r: 10.68, h: 4.5, segs: 52, finish: 'brass', solidBottom: true, noLabel: true });
    }
    const fuM = soilM();
    const fuSoil = new T.Mesh(new T.CylinderGeometry(10, 10, 1, 32).translate(0, 0.5, 0), fuM);
    fuSoil.position.set(0, 0.55, 0); fundoG.add(fuSoil);
    const fuView = soloEm(fundoG, fuSoil, fuM, 9, 0.6, 200);
    item('fundo', 'fundo', fundoG, {
      name: 'Fundo de peneira', tare: 0.39, lip: 4, hw: 10, tilt: 1.1, sieve: null, soilMesh: fuSoil,
      show: function () { const k = mass(this.lot); fuView(this.lot, Math.min(3.4, k / 3.2 * 3), k); paint(fuM, this.lot); }
    });
    // ---- tampa de latão para peneiramento manual (encaixa sobre a peneira)
    const tampaG = grp(root3, 434, 32, Z);
    const tampaMat = new T.MeshStandardMaterial({ color: MT.col('#cfa244'), metalness: 0.82, roughness: 0.28, side: T.DoubleSide });
    lathe(tampaG, [
      [10.2, 0], [10.85, 0], [10.85, 1.4], [10.55, 1.75], [0.01, 2.05]
    ], tampaMat, 0, 0, 0, 44);
    const knobT = new T.Mesh(new T.TorusGeometry(2.1, 0.36, 8, 20, Math.PI), tampaMat);
    knobT.position.set(0, 2.0, 0); put(tampaG, knobT);
    item('tampa', 'tampa', tampaG, {
      name: 'Tampa de peneira', tare: 0.21, lip: 2.2, hw: 10, tilt: 0.4, onS: null
    });

    // ---- grãos caindo
    const grains = [];
    const grM = soilM();
    for (let i = 0; i < 18; i++) {
      const gr = rock(root3, 0, 0, 0.55, grM);
      gr.visible = false; grains.push(gr);
    }

    // ---- anel no alvo
    const ringM = new T.MeshBasicMaterial({ color: '#3ecf6e', transparent: true, opacity: 0.9, depthTest: false });
    const ring = new T.Mesh(new T.RingGeometry(0.84, 1, 48), ringM);
    ring.rotation.x = -Math.PI / 2; ring.renderOrder = 10; ring.visible = false; scene.add(ring);

    root3.traverse(function (m) { if (m.isMesh) m.receiveShadow = true; });
    if (!LR) room.traverse(function (m) { if (m.isMesh) m.castShadow = false; });   // na sala comum, o próprio labroom decide

    return {
      Z: Z, BL: BL, qx: qx, qy: qy, RZ: RZ, FX0: FX0, FX1: FX1, ROOM: ROOM, SOIL: SOIL, LR: LR,
      // onde a pessoa pode andar e os trechos da bancada (engine/fps-controller.js)
      BOUNDS: LR ? LR.bounds : { x0: -55, x1: 585, y0: 108, y1: 235 },
      BLOCKED: LR ? LR.walk.blocked : null,
      SPOTS: [
        { n: 'Amostra e umidade', x: 92, y: 158, yaw: 0, pitch: -0.46 },
        { n: 'Secagem e destorroamento', x: 258, y: 158, yaw: 0, pitch: -0.46 },
        { n: 'Peneiras e bandejas', x: 366, y: 158, yaw: 0, pitch: -0.34 },
        { n: 'Repartidor de amostras', x: qx, y: 172, yaw: 0, pitch: -0.32 }
      ],
      // superfícies onde se pode soltar o que está na mão: tampo da bancada e mesa auxiliar do repartidor
      DROPS: [{ z: Z, x0: 4, x1: BL - 4, y0: 6, y1: 86 }, { z: RZ, x0: FX0 + 4, x1: FX1 - 4, y0: 30, y1: 112 }].concat(
        (LR && LR.benches && LR.benches.esquerda)
          ? [{ z: LR.benches.esquerda.z, x0: LR.benches.esquerda.x0 + 4, x1: LR.benches.esquerda.x1 - 4, y0: LR.benches.esquerda.y0 + 4, y1: LR.benches.esquerda.y1 - 4 }]
          : []
      ),
      W0: W0, WH: WH, DRY0: DRY0, MAO_X: MAO_X, PASS: PASS,
      T: T, scene: scene, cam: cam, root3: root3,
      IT: IT, ST: ST, CAPS: CAPS, PANS: PANS, SIEVES: SIEVES, DEST: DEST,
      ST_EST: ST_EST, ST_DES: ST_DES, door: door, lid: lid, lidPose: lidPose,
      estPick: estPick, estFocus: estFocus, estTex: estTex, BTN: BTN, btnHi: btnHi,
      showBag: function (d, l) { if (!d.bag) return; d.bag.visible = !!l; if (l) { d.bag.scale.set(1, 1, 0.78).multiplyScalar(Math.max(0.55, Math.min(1.05, Math.cbrt(l.md / 3.1)))); paint(d.sm, l); lvl(d.soil, 0); } },
      // vistas de perto (botão direito): de frente para o painel de cada balança e do dessecador
      FOC: {
        balC: { eye: [64, 74, Z + 26], at: [64, 34, Z + 6] },
        balS: { eye: [394, 106, Z + 30], at: [394, 65, Z + 7] },
        balP: { eye: [273, 104, Z + 60], at: [273, 36, Z + 36] },
        des: { eye: [150, 92, Z + 32], at: [150, 46, Z + 8] },
        rep: { eye: [qx - 50, qy + 68, RZ + 68], at: [qx, qy, RZ + 28] },
        est: estFocus
      },
      balCTex: balCTex, balPTex: balPTex, balSTex: balSTex,
      grains: grains, grM: grM, ring: ring, ringM: ringM,
      paint: paint, redraw: redraw, lvl: lvl, posOf: posOf, setPos: setPos,
      mats: MT,
      resetSeed: function () { seed = 11; }
    };
  }

  root.EduSolosAmoScene = buildAmoScene;
})(this);
