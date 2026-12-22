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
    const qx = BL + 58, qy = 52;
    const FX0 = BL + 12, FX1 = BL + 110;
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
      for (let i = 0; i < 420; i++) {
        const r = 0.8 + rnd() * 2.6;
        g.fillStyle = rnd() < 0.7 ? 'rgba(70,35,20,.28)' : 'rgba(235,200,160,.25)';
        g.beginPath(); g.ellipse(rnd() * w, rnd() * h, r, r * 0.8, rnd() * 3, 0, 6.2832); g.fill();
      }
    });
    soilTex.wrapS = soilTex.wrapT = T.RepeatWrapping;

    const WETC = MT.col('#86584a'), DRYC = MT.col('#ffffff'), OVENC = MT.col('#f2e6da');
    function soilM() { return new T.MeshLambertMaterial({ color: WETC.clone(), map: soilTex }); }
    function paint(m, l) {
      if (!l) return;
      const k = Math.max(0, Math.min(1, (W0 - l.w) / (W0 - WH)));
      m.color.copy(WETC).lerp(DRYC, k);
      if (l.w < WH) m.color.lerp(OVENC, Math.min(1, (WH - l.w) / WH));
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
    if (LR) { root3.add(LR.g); LR.env(scene, cam); LR.walk.mark(-2, 0, BL + 2, 94); LR.walk.mark(FX0 - 4, 0, FX1 + 4, 62); }
    const room = LR ? LR.room : P.room(root3, ROOM, { windows: [[6, 134, 154, 236], [170, 292, 154, 236]], lamps: { xs: [70, 230, 390, 540], ys: [60, 170] } });
    if (!LR) P.bench(root3, BL, Z, { pillars: [0, 148, 296, 440] });

    function mass(l) { return l ? l.md * (1 + l.w) : 0; }
    const IT = {}, ST = {};
    // poses na mão centralizadas em engine/poses.js
    function item(id, kind, g, o) {
      const hd = root.EduSolosPoses ? root.EduSolosPoses.get(kind) : [];
      const it = Object.assign({ id: id, kind: kind, g: g, lot: null, slot: null, drag: true, lip: 6, show: function () {}, holdOffset: hd[0], holdRot: hd[1] }, o || {});
      g.userData.it = id;
      IT[id] = it;
      return it;
    }
    function station(id, g, slots, o) {
      const s = Object.assign({ id: id, g: g, slots: (slots || []).map(function (p) { return { p: p, it: null }; }) }, o || {});
      g.userData.st = id;
      ST[id] = s;
      return s;
    }
    function posOf(it) { return [it.g.position.x, it.g.position.z, it.g.position.y]; }
    function setPos(it, x, y, z) { it.g.position.set(x, z, y); }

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
      { k: 'mes', n: 'Massa específica', s: '4,8 mm', need: 0.5, use: 'Massa específica dos grãos: cerca de 500 g que passem na peneira de 4,8 mm.' },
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

    // ================================================= equipamentos e objetos
    // ---- bacia de alumínio com a amostra (perfil fiel à foto: fundo curvo, aba larga virada para fora e borda virolada)
    const sacoG = grp(root3, 24, 48, Z);
    root.EduSolosModels.recipientes.bacia({ M: M, lathe: lathe }, sacoG, { scale: 1, segs: 56 });
    const bcM = soilM();
    const bcSoil = new T.Mesh(new T.CylinderGeometry(13.6, 10.0, 1, 40).translate(0, 0.5, 0), bcM);
    bcSoil.position.set(0, 0.52, 0); sacoG.add(bcSoil); lvl(bcSoil, 0);
    const bcRocks = [];
    [[-5.2, -3.5, 2.1], [4.4, 2.6, 2.3], [-1.8, 5.4, 1.8], [6.2, -4.4, 1.9], [-6.8, 2.8, 1.7]].forEach(function (c) {
      const rk = rock(sacoG, c[0], c[1], c[2], bcM); rk.visible = false; bcRocks.push(rk);
    });
    item('saco', 'saco', sacoG, {
      name: 'Bacia com a amostra', lip: 7.9, hw: 17, tilt: 0.85, holdOffset: [18, -18, -45],
      show: function () {
        const m = mass(this.lot), h = Math.min(4.6, m / 7.5 * 4.4);
        lvl(bcSoil, h); paint(bcM, this.lot);
        bcRocks.forEach(function (r, i) { r.visible = m > 1.2 + i * 0.6; r.position.y = 0.55 + h; });
      }
    });

    // ---- concha de amostragem curva em aço inox (geometria 3D centralizada em models/recipientes.js)
    const conchaG = grp(root3, 21, 82, Z);
    const coM = soilM();
    const coSoil = root.EduSolosModels.recipientes.concha(
      { T: T, M: M, K: K, put: put }, conchaG, { scale: 1, soilMat: coM }
    ).soil;
    item('concha', 'concha', conchaG, {
      name: 'Concha', lip: 1.6, hw: 8, tilt: 1.05,
      show: function () {
        const m = mass(this.lot);
        coSoil.visible = m > 0.0005;
        paint(coM, this.lot);
      }
    });

    // ---- cápsulas de alumínio escovado com fundo estampado, borda virolada e número gravado
    const CAPS = [];
    const capAluM = M.aluD;
    [[56, 80, 14.32], [65, 80, 15.08], [74, 80, 13.71]].forEach(function (c, i) {
      const g = grp(root3, c[0], c[1], Z);
      lathe(g, [
        [0.01, 0.08], [2.1, 0.08], [2.35, 0], [2.78, 0], [3.02, 0.18], [3.1, 0.55],
        [3.1, 3.42], [3.28, 3.62], [3.26, 3.86], [3.04, 3.92], [2.92, 3.72], [2.88, 3.4],
        [2.88, 0.42], [2.6, 0.36], [0.01, 0.36]
      ], capAluM, 0, 0, 0, 44);
      const numTex = MT.draw(256, 64, function (q, W, H) {
        q.fillStyle = '#b4bbc0'; q.fillRect(0, 0, W, H);
        q.strokeStyle = 'rgba(255,255,255,0.18)'; q.lineWidth = 1;
        for (let y = 4; y < H; y += 4) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y); q.stroke(); }
        q.fillStyle = 'rgba(34,40,44,.82)'; q.font = '700 38px Arial, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle';
        q.fillText('C-' + (i + 1), W * 0.5, H / 2 + 2);
      });
      const band = new T.Mesh(new T.CylinderGeometry(3.13, 3.13, 1.5, 44, 1, true, Math.PI, Math.PI * 2),
        new T.MeshPhongMaterial({ map: numTex, shininess: 58, specular: MT.col('#c4cacf') }));
      band.position.set(0, 1.85, 0); g.add(band);
      const m = soilM();
      const s = new T.Mesh(new T.CylinderGeometry(2.8, 2.6, 1, 24).translate(0, 0.5, 0), m);
      s.position.set(0, 0.4, 0); g.add(s);
      const it = item('cap' + (i + 1), 'capsula', g, {
        name: 'Cápsula ' + (i + 1), n: i + 1, tare: c[2], lip: 3.85,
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
    const estFocus = { eye: [EX + EW / 2, 108, Z + 30], at: [EX + EW / 2, 18, Z + 26] };

    // ---- dessecador de vidro borossilicato (modelo canônico REC.dessecador)
    const des = new T.Group(); root3.add(des);
    const DX = 150, DY = 24;
    const _des = root.EduSolosModels.recipientes.dessecador({ T: T, MT: MT, K: K, lathe: lathe, cyl: cyl }, des, { x: DX, y: DY, z: Z });
    const lid = _des.lid;
    const ST_DES = station('des', des, [[DX - 4.5, DY - 2.5, Z + 5.2], [DX + 4.5, DY - 2.5, Z + 5.2], [DX, DY + 4.5, Z + 5.2]], {
      name: 'Dessecador', accepts: 'capsula', open: false, k: 0,
      info: 'Dessecador com sílica. A tampa abre sozinha para pôr ou tirar a cápsula, e a cápsula quente esfria em cerca de 30 min.'
    });
    function sm(k) { return k * k * (3 - 2 * k); }
    function lidPose(k) {
      const a = Math.min(1, k / 0.35), b = Math.max(0, Math.min(1, (k - 0.25) / 0.55)), c = Math.max(0, (k - 0.75) / 0.25);
      const e = sm(b);
      lid.position.set(DX + 16 * e, Z + 12.2 + 3 * sm(a) - 3 * sm(c), DY + 24 * e);
      lid.rotation.set(0, 0, -0.08 * Math.sin(Math.PI * b));
    }

    // ---- balança de plataforma de 20 kg (geometria 3D centralizada em models/balancas.js)
    const balP = new T.Group(); root3.add(balP);
    const balPTex = root.EduSolosModels.balancas.plataforma(
      { T: T, M: M, MT: MT, Z: Z, K: K, bx: bx, cyl: cyl, put: put, label: label },
      balP
    );
    station('balP', balP, [[273, 50, Z + 6]], {
      readout: { key: 'p', post: 1 },   // a lupa mostra esta leitura (lastR.p) quando o trecho 1 está aberto
      name: 'Balança de 20 kg', accepts: 'bandeja',
      info: 'Balança de plataforma de 20 kg com resolução de 5 g.'
    });

    // ---- bandeja grande de aço escovado (modelo canônico REC.bandeja)
    const bandG = grp(root3, 205, 50, Z);
    const bdM = soilM();
    const _band = root.EduSolosModels.recipientes.bandeja(
      { T: T, M: M, K: K, bx: bx, put: put }, bandG,
      { w: 66, d: 40, h: 6, handles: 'side', soil: true, soilMat: bdM }
    );
    const bdSoil = _band.soil; lvl(bdSoil, 0);
    const clods = [];
    [[-22, -5, 3], [-8, 12, 3.6], [8, -2, 2.8], [20, 13, 3.2], [-16, 6, 2.4], [24, -8, 2.6], [2, 10, 2.2], [14, 4, 3], [-26, 10, 2.2], [-4, -11, 2.6]].forEach(function (c) {
      const m = rock(bandG, c[0], c[1], c[2], bdM); m.visible = false; clods.push(m);
    });
    item('bandeja', 'bandeja', bandG, {
      name: 'Bandeja grande', lip: 6, hw: 33, tilt: 0.75, holdOffset: [18, -18, -46],
      show: function () {
        const m = mass(this.lot), h = Math.min(4, m / 8 * 4);
        lvl(bdSoil, h); paint(bdM, this.lot);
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
    const moSoil = new T.Mesh(new T.CylinderGeometry(9.4, 5.6, 1, 32).translate(0, 0.5, 0), moM);
    moSoil.position.set(0, 1.8, 0); morG.add(moSoil); lvl(moSoil, 0);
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
      name: 'Almofariz', lip: 11, hw: 13.5, tilt: 1.2,
      show: function () {
        const m = mass(this.lot), h = Math.min(4.5, m / 0.6 * 3.5);
        lvl(moSoil, h); paint(moM, this.lot);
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
      return item(id, 'mao', g, { name: rubber ? 'Mão de gral com borracha' : 'Mão de gral de porcelana', rubber: rubber, lie: true });
    }
    pestle('maoB', MAO_X, 74, true);
    pestle('maoP', MAO_X, 83, false);

    // ---- repartidor de amostras (geometria 3D centralizada em models/ensaios-prep.js)
    const rep = new T.Group(); root3.add(rep);
    const RWd = 40, DQ = 20, Hl = 40, Hh = 48, RZ = 0;
    root.EduSolosModels.prep.repartidorJones(
      { T: T, M: M, bx: bx, cyl: cyl, put: put },
      rep, { qx: qx, qy: qy, RWd: RWd, DQ: DQ, Hl: Hl, Hh: Hh, RZ: RZ }
    );
    station('rep', rep, [[qx, qy - 16, RZ], [qx, qy + 16, RZ]], {
      name: 'Repartidor', accepts: 'pan', anchor: [qx, qy, RZ + Hh + 6],
      info: 'Repartidor de amostras, no chão. Divide a amostra em duas metades.'
    });

    // ---- bandejas pequenas (modelo canônico REC.bandeja)
    const PANS = [];
    [[qx, qy - 16, 0], [qx, qy + 16, 0], [qx - 6, 100, 0], [qx + 30, 100, 0]].forEach(function (p, i) {
      const g = grp(root3, p[0], p[1], p[2]);
      const m = soilM();
      const _pan = root.EduSolosModels.recipientes.bandeja(
        { T: T, M: M, K: K, bx: bx, put: put }, g,
        { w: 30, d: 12, h: 6, handles: 'front', soil: true, soilMat: m }
      );
      const s = _pan.soil; lvl(s, 0);
      PANS.push(item('pan' + (i + 1), 'pan', g, {
        name: 'Bandeja pequena', lip: 6, hw: 15, tilt: 0.95,
        show: function () { lvl(s, Math.min(4.6, mass(this.lot) / 3.6 * 4.2)); paint(m, this.lot); }
      }));
    });

    // ---- suporte e peneiras de latão (geometria 3D centralizada em models/ensaios-prep.js)
    const rack = new T.Group(); root3.add(rack);
    root.EduSolosModels.prep.suportePeneiras({ T: T, M: M, MT: MT, bx: bx, cyl: cyl }, rack, { Z: Z });
    station('rack', rack, [[362, 17, Z + 1.5], [384, 17, Z + 1.5], [406, 17, Z + 1.5]], {
      name: 'Suporte das peneiras', accepts: 'sieve',
      info: 'Guardar a peneira aqui descarta o que ficou retido nela.'
    });
    const SIEVES = [];
    ['4,8 mm', '2,0 mm', '0,42 mm'].forEach(function (s, i) {
      const g = grp(root3, 362 + i * 22, 17, Z + 1.5);
      root.EduSolosModels.prep.peneiraLatao({ T: T, MT: MT, lathe: lathe, cyl: cyl }, g, { sizeLabel: s, idx: i });
      const m = soilM();
      const so = new T.Mesh(new T.CylinderGeometry(9.8, 9.8, 1, 32).translate(0, 0.5, 0), m);
      so.position.set(0, 1.7, 0); g.add(so); lvl(so, 0);
      const it = item('pen' + (i + 1), 'sieve', g, {
        name: 'Peneira de ' + s, size: s, lip: 6, un: null, ret: 0,
        show: function () { const md = (this.un ? this.un.md : 0) + this.ret; lvl(so, Math.min(3.5, md / 1.6 * 2.5)); paint(m, this.un || { w: WH }); }
      });
      it.home = [362 + i * 22, 17, Z + 1.5, 'rack', i];
      SIEVES.push(it);
    });

    // ---- balança de 10 kg e fundo de peneira
    const balS = new T.Group(); root3.add(balS);
    const balSTex = balancaBancada(balS, 380, 44, 28, 34, Z + 7.9, 11, { digits: 5, unit: 'g' }, 'balS');
    station('balS', balS, [[394, 60, Z + 7.9]], {
      readout: { key: 's', post: 2 },   // a lupa mostra esta leitura (lastR.s) quando o trecho 2 está aberto
      name: 'Balança de 10 kg', accepts: 'fundo',
      info: 'Balança de 10 kg com resolução de 1 g.'
    });
    const fundoG = grp(root3, 394, 60, Z + 7.9);
    const _CARf = root.EduSolosModels && root.EduSolosModels.car;
    if (_CARf && _CARf.buildFundo) {
      _CARf.buildFundo({ T: T, M: M, MT: MT, P: P, lathe: lathe, cyl: cyl }, fundoG, { r: 10.68, h: 4.5, segs: 52, finish: 'brass' });
    } else {
      root.EduSolosModels.prep.peneiraLatao({ T: T, M: M, MT: MT, lathe: lathe, cyl: cyl }, fundoG, { r: 10.68, h: 4.5, segs: 52, finish: 'brass', solidBottom: true, noLabel: true });
    }
    const fuM = soilM();
    const fuSoil = new T.Mesh(new T.CylinderGeometry(10, 10, 1, 32).translate(0, 0.5, 0), fuM);
    fuSoil.position.set(0, 0.55, 0); fundoG.add(fuSoil); lvl(fuSoil, 0);
    item('fundo', 'fundo', fundoG, {
      name: 'Fundo de peneira', lip: 4, hw: 10, tilt: 1.1, sieve: null,
      show: function () { lvl(fuSoil, Math.min(3.4, mass(this.lot) / 3.2 * 3)); paint(fuM, this.lot); }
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
      Z: Z, BL: BL, qx: qx, qy: qy, FX0: FX0, FX1: FX1, ROOM: ROOM, SOIL: SOIL, LR: LR,
      // onde a pessoa pode andar e os trechos da bancada (engine/fps-controller.js)
      BOUNDS: LR ? LR.bounds : { x0: -55, x1: 585, y0: 108, y1: 235 },
      BLOCKED: LR ? LR.walk.blocked : null,
      SPOTS: [
        { n: 'Amostra e umidade', x: 92, y: 158, yaw: 0, pitch: -0.46 },
        { n: 'Secagem e destorroamento', x: 258, y: 158, yaw: 0, pitch: -0.46 },
        { n: 'Peneiras e bandejas', x: 366, y: 158, yaw: 0, pitch: -0.34 },
        { n: 'Repartidor, no chão', x: 508, y: 162, dz: -6, yaw: 0, pitch: -0.68 }
      ],
      // superfícies onde se pode soltar o que está na mão: o tampo da bancada e o chão perto do repartidor
      DROPS: [{ z: Z, x0: 4, x1: BL - 4, y0: 6, y1: 86 }, { z: 0, x0: FX0, x1: FX1, y0: 4, y1: 130 }],
      W0: W0, WH: WH, DRY0: DRY0, MAO_X: MAO_X, PASS: PASS,
      scene: scene, cam: cam, root3: root3,
      IT: IT, ST: ST, CAPS: CAPS, PANS: PANS, SIEVES: SIEVES, DEST: DEST,
      ST_EST: ST_EST, ST_DES: ST_DES, door: door, lid: lid, lidPose: lidPose,
      estPick: estPick, estFocus: estFocus, estTex: estTex, BTN: BTN, btnHi: btnHi,
      showBag: function (d, l) { if (!d.bag) return; d.bag.visible = !!l; if (l) { d.bag.scale.set(1, 1, 0.78).multiplyScalar(Math.max(0.55, Math.min(1.05, Math.cbrt(l.md / 3.1)))); paint(d.sm, l); lvl(d.soil, 0); } },
      // vistas de perto (botão direito): de frente para o painel de cada balança e do dessecador
      FOC: {
        balC: { eye: [64, 74, Z + 26], at: [64, 34, Z + 6] },
        balS: { eye: [394, 104, Z + 30], at: [394, 62, Z + 7] },
        balP: { eye: [273, 104, Z + 60], at: [273, 36, Z + 36] },
        des: { eye: [150, 70, Z + 32], at: [150, 24, Z + 8] },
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
