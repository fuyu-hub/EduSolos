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
    const LR = opt.B && opt.labOpt && root.EduSolosLabRoom ? root.EduSolosLabRoom({ T: T, P: P, M: M, MT: MT, kit: K, B: opt.B, labOpt: opt.labOpt, active: ['amo'], c: 860, front: 940 }) : null;
    if (LR) { root3.add(LR.g); LR.env(scene, cam); LR.walk.mark(-2, 0, BL + 2, 94); LR.walk.mark(FX0 - 4, 0, FX1 + 4, 62); }
    const room = LR ? LR.room : P.room(root3, ROOM, { windows: [[6, 134, 154, 236], [170, 292, 154, 236]], lamps: { xs: [70, 230, 390, 540], ys: [60, 170] } });
    const bench = P.bench(root3, BL, Z, { pillars: [0, 148, 296, 440] });

    function mass(l) { return l ? l.md * (1 + l.w) : 0; }
    const IT = {}, ST = {};
    // como cada tipo de peça fica na mão (engine/anim-engine.js lê holdOffset e holdRot do item)
    const HOLD = {
      bandeja: [[18, -22, -58]], saco: [[18, -20, -48]], almofariz: [[16, -18, -42]], sieve: [[16, -16, -42]], fundo: [[16, -16, -42]],
      pan: [[16, -18, -46]], concha: [[13, -13, -44], [0, Math.PI / 2, 0.78]], mao: [[12, -12, -30], [0.25, 0, -0.35]], capsula: [[10, -10, -26]]
    };
    function item(id, kind, g, o) {
      const hd = HOLD[kind] || [];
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
    // ---- bacia de alumínio com a amostra
    const sacoG = grp(root3, 24, 48, Z);
    lathe(sacoG, [[0, 0], [11.5, 0], [12.2, 0.4], [16.6, 8.6], [17.3, 9.1], [17.6, 9.6], [17.2, 9.9], [16.4, 9.2], [11.8, 0.8], [0, 0.8]], new T.MeshPhongMaterial({ color: MT.col('#c3c9cd'), shininess: 55, specular: MT.col('#a9b0b4'), side: T.DoubleSide }), 0, 0, 0, 48);
    const bcM = soilM();
    const bcSoil = new T.Mesh(new T.CylinderGeometry(15.8, 12, 1, 40).translate(0, 0.5, 0), bcM);
    bcSoil.position.set(0, 1, 0); sacoG.add(bcSoil); lvl(bcSoil, 0);
    const bcRocks = [];
    [[-6, -4, 2.6], [5, 3, 3.2], [-2, 7, 2.2], [8, -6, 2.4], [-9, 4, 2]].forEach(function (c) {
      bcRocks.push(rock(sacoG, c[0], c[1], c[2], bcM));
    });
    item('saco', 'saco', sacoG, {
      name: 'Bacia com a amostra', lip: 9.6, hw: 17, tilt: 0.85,
      show: function () {
        const m = mass(this.lot), h = Math.min(7, m / 7.5 * 6.6);
        lvl(bcSoil, h); paint(bcM, this.lot);
        bcRocks.forEach(function (r, i) { r.visible = m > 1.2 + i * 0.6; r.position.y = 1 + h; });
      }
    });

    // ---- concha de amostragem em chapa inox (fundo reto, laterais inclinadas, cabo tubular atrás)
    const conchaG = grp(root3, 18, 82, Z);
    const SC = { x0: -5, x1: 8, w: 7.4, hb: 6, hf: 1.2, t: 0.25 };
    const scM = new T.MeshPhongMaterial({ color: MT.col('#b3bbc0'), shininess: 70, specular: MT.col('#a0a8ac'), side: T.DoubleSide });
    bx(conchaG, SC.x0, -SC.w / 2, 0, SC.x1 - SC.x0, SC.w, SC.t, scM);
    [-SC.w / 2, SC.w / 2 - SC.t].forEach(function (yy) {
      K.prism(conchaG, [[SC.x0, 0], [SC.x1, 0], [SC.x1, SC.hf], [SC.x0, SC.hb]], yy, yy + SC.t, scM);
    });
    bx(conchaG, SC.x0 - SC.t, -SC.w / 2, 0, SC.t, SC.w, SC.hb, scM);
    K.rod(conchaG, [SC.x0 - 0.2, 0, 3], [SC.x0 - 10.5, 0, 4.4], 0.75, M.chrome, 18);
    K.sphere(conchaG, SC.x0 - 10.6, 0, 4.4, 0.76, M.chrome);
    const coM = soilM();
    const coSoil = new T.Mesh(new T.BoxGeometry(10, 1, SC.w - 1).translate(0, 0.5, 0), coM);
    coSoil.position.set(-0.2, 0.3, 0); conchaG.add(coSoil);
    item('concha', 'concha', conchaG, {
      name: 'Concha', lip: 1.6, hw: 8, tilt: 1.05,
      show: function () {
        const m = mass(this.lot); coSoil.visible = m > 0.0005;
        const k = Math.min(1, 0.4 + m / 0.6 * 0.6);
        coSoil.scale.set(0.6 + 0.4 * k, 3.2 * k, 1); coSoil.position.x = -1.5 + 1.3 * k; paint(coM, this.lot);
      }
    });

    // ---- cápsulas de alumínio com o número gravado
    const CAPS = [];
    [[56, 80, 14.32], [65, 80, 15.08], [74, 80, 13.71]].forEach(function (c, i) {
      const g = grp(root3, c[0], c[1], Z);
      const am = new T.MeshPhongMaterial({ color: MT.col('#c6ccd0'), shininess: 60, specular: MT.col('#a9b0b4'), side: T.DoubleSide });
      lathe(g, [[0, 0], [2.6, 0], [2.95, 0.15], [3.05, 0.5], [3.05, 3.4], [3.25, 3.6], [3.2, 3.85], [2.95, 3.7], [2.85, 3.4], [2.85, 0.4], [0, 0.4]], am, 0, 0, 0, 36);
      const numTex = MT.draw(256, 64, function (q, W, H) {
        q.fillStyle = '#c9ced1'; q.fillRect(0, 0, W, H);
        q.fillStyle = 'rgba(40,46,50,.85)'; q.font = '700 40px Arial, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle';
        q.fillText(String(i + 1), W * 0.5, H / 2 + 2);
      });
      const band = new T.Mesh(new T.CylinderGeometry(3.07, 3.07, 1.6, 36, 1, true, Math.PI, Math.PI * 2),
        new T.MeshPhongMaterial({ map: numTex, shininess: 40, specular: MT.col('#808080') }));
      band.position.set(0, 1.8, 0); g.add(band);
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
    function balancaBancada(g, x0, y0, w, d, panTop, round, lcdOpt, sid) {
      const hb = 4.2, hr = panTop - Z - 2.2;
      bx(g, x0, y0, Z, w, d - 8, hr, M.plastic);
      bx(g, x0, y0 + d - 8, Z, w, 8, hb - 1.4, M.plastic);
      // painel inclinado
      const py0 = y0 + d - 8, pz0 = Z + hr, pz1 = Z + hb - 1.4, L = Math.hypot(8, pz0 - pz1), a = Math.atan2(pz0 - pz1, 8);
      const pan = new T.Mesh(new T.BoxGeometry(w, 0.5, L), M.plastic);
      pan.position.set(x0 + w / 2, (pz0 + pz1) / 2, py0 + 4); pan.rotation.x = a; put(g, pan);
      const band = new T.Mesh(new T.PlaneGeometry(w - 2, L - 1.4), M.plasticDark);
      band.position.set(x0 + w / 2, (pz0 + pz1) / 2 + 0.3 * Math.cos(a), py0 + 4 + 0.3 * Math.sin(a)); band.rotation.x = a - Math.PI / 2; put(g, band, false);
      const lt = MT.lcdTex(lcdOpt);
      const lcdM = new T.Mesh(new T.PlaneGeometry(w * 0.52, L * 0.46), new T.MeshBasicMaterial({ map: lt }));
      lcdM.position.set(x0 + w * 0.56, (pz0 + pz1) / 2 + 0.36 * Math.cos(a) + 0.4, py0 + 3.4 + 0.36 * Math.sin(a)); lcdM.rotation.x = a - Math.PI / 2; g.add(lcdM);
      for (let i = 0; i < 4; i++) {
        const b = new T.Mesh(new T.CylinderGeometry(0.7, 0.7, 0.4, 16), M.keyGray);
        const t = 0.75;
        b.position.set(x0 + 2.4 + i * 1.9, pz0 - (pz0 - pz1) * t + 0.4, py0 + 8 * t);
        b.rotation.x = a; put(g, b, false);
      }
      // prato
      const cx = x0 + w / 2, cy = y0 + (d - 8) / 2 + 1;
      cyl(g, cx, cy, Z + hr, 1.2, panTop - 0.4 - Z - hr, M.steelDark, 12);
      if (round) cyl(g, cx, cy, panTop - 0.6, round, 0.6, M.steel, 40);
      else { bx(g, cx - 6.8, cy - 6.8, panTop - 0.5, 13.6, 13.6, 0.5, M.steel); bx(g, cx - 7, cy - 7, panTop - 0.8, 14, 14, 0.3, M.steelDark); }
      // pés
      [[x0 + 1.5, y0 + 1.5], [x0 + w - 1.5, y0 + 1.5], [x0 + 1.5, y0 + d - 1.5], [x0 + w - 1.5, y0 + d - 1.5]].forEach(function (f) { cyl(g, f[0], f[1], Z - 0.01, 0.8, 0.3, M.foot, 10); });
      return lt;
    }
    const balC = new T.Group(); root3.add(balC);
    const balCTex = balancaBancada(balC, 52, 20, 24, 30, Z + 6.8, 0, { digits: 6, unit: 'g' }, 'balC');
    label(balC, 54.5, 40.6, Z + 4.4, 8, 1.1, MT.plateTex(['200 g  d = 0,01 g'], { w: 256, h: 34, bg: '#ebe6da', fg: '#3a4247' }));
    station('balC', balC, [[64, 34, Z + 6.8]], {
      readout: { key: 'c', post: 0 },   // a lupa mostra esta leitura (lastR.c) quando o trecho 0 está aberto
      name: 'Balança de precisão', accepts: 'capsula',
      info: 'Balança centesimal de 200 g, com resolução de 0,01 g, para as cápsulas da umidade.'
    });

    // ---- estufa: gabinete branco, câmara de inox, duas prateleiras de grade e painel em cima
    const est = new T.Group(); root3.add(est);
    const EX = 84, EW = 46, ED = 40, EH = 46, EY = 2;
    bx(est, EX, EY, Z, EW, 1.5, EH + 6, M.paint);                 // fundo
    bx(est, EX, EY, Z, 1.5, ED, EH + 6, M.paint);                 // lados
    bx(est, EX + EW - 1.5, EY, Z, 1.5, ED, EH + 6, M.paint);
    bx(est, EX, EY, Z + EH, EW, ED, 6, M.paint);                  // teto e painel
    bx(est, EX, EY, Z, EW, ED, 1.5, M.paint);                     // piso
    bx(est, EX + 1.5, EY + 1.5, Z + 1.5, EW - 3, 0.4, EH - 1.5, M.steel, false);   // câmara de inox
    bx(est, EX + 1.5, EY + 1.5, Z + 1.5, 0.4, ED - 3, EH - 1.5, M.steel, false);
    bx(est, EX + EW - 1.9, EY + 1.5, Z + 1.5, 0.4, ED - 3, EH - 1.5, M.steel, false);
    bx(est, EX + 1.5, EY + 1.5, Z + EH - 0.4, EW - 3, ED - 3, 0.4, M.steel, false);
    bx(est, EX + 1.5, EY + 1.5, Z + 1.5, EW - 3, ED - 3, 0.4, M.steel, false);
    const SHELVES = [Z + 16, Z + 31];
    SHELVES.forEach(function (sz) {
      const gp = plane(est, EW - 4, ED - 6, M.grid, EX + EW / 2, EY + 3 + (ED - 6) / 2, sz, -Math.PI / 2);
      gp.receiveShadow = true;
      K.rod(est, [EX + 2, EY + 3, sz], [EX + EW - 2, EY + 3, sz], 0.3, M.chrome, 8);
      K.rod(est, [EX + 2, EY + ED - 3, sz], [EX + EW - 2, EY + ED - 3, sz], 0.3, M.chrome, 8);
    });
    const estTex = MT.lcdTex({ w: 256, h: 80, digits: 3, unit: '°C', bg: '#0b2214', bg2: '#07150d', on: '#3cff7e', off: 'rgba(60,255,126,.09)' });
    estTex.userData.paint('60', true);
    const panelFace = bx(est, EX + 1, EY + ED - 0.2, Z + EH + 0.4, EW - 2, 0.4, 5.2, M.plasticDark, false);
    panelFace.castShadow = false;
    const estLed = label(est, EX + 27, EY + ED + 0.3, Z + EH + 1.2, 12, 3.6, estTex); estLed.material = new T.MeshBasicMaterial({ map: estTex, toneMapped: false });
    label(est, EX + 3, EY + ED + 0.3, Z + EH + 1.8, 16, 2.6, MT.plateTex(['ESTUFA  105 °C a 110 °C'], { w: 256, h: 40, bg: '#3a4247', fg: '#e9ecec' }));
    // botões de temperatura: − à esquerda, + à direita
    [['menos', '−', EX + 40.2], ['mais', '+', EX + 43.4]].forEach(function (b) {
      const kb = bx(est, b[2] - 1.3, EY + ED - 0.1, Z + EH + 1.6, 2.6, 0.9, 2.6, M.keyGray.clone(), false);
      const tx = label(est, b[2] - 1.1, EY + ED + 0.85, Z + EH + 1.8, 2.2, 2.2, MT.plateTex([b[1]], { w: 64, h: 64, bg: '#cfd4d6', fg: '#14213d' }));
      tx.userData.btnFace = true;
      const pk = new T.Mesh(new T.BoxGeometry(3.1, 3.1, 2), new T.MeshBasicMaterial({ visible: false }));
      pk.position.set(b[2], Z + EH + 2.9, EY + ED + 0.4); est.add(pk);
      button(kb, 'est', b[0], pk);
    });
    const door = K.pivot(est, EX, EY + ED, Z + 0.5);
    bx(door, 0, 0, 0, EW, 2, EH, M.paint);
    bx(door, 3, -0.3, 3, EW - 6, 0.3, EH - 6, M.gasket, false);
    bx(door, 4, -0.4, 4, EW - 8, 0.2, EH - 8, M.steel, false);
    K.rod(door, [EW - 4, 3.6, 14], [EW - 4, 3.6, 32], 0.7, M.chrome, 12);
    K.rod(door, [EW - 4, 2, 14], [EW - 4, 3.6, 14], 0.45, M.chrome, 8);
    K.rod(door, [EW - 4, 2, 32], [EW - 4, 3.6, 32], 0.45, M.chrome, 8);
    const ESL = [];
    SHELVES.forEach(function (sz) { [EX + 11, EX + 23, EX + 35].forEach(function (sx) { ESL.push([sx, 22, sz + 0.4]); }); });
    const ST_EST = station('est', est, ESL, {
      name: 'Estufa', accepts: 'capsula', open: false, ang: 0,
      info: 'Estufa com controle de temperatura. Para solos comuns, 105 °C a 110 °C; as cápsulas secam de 16 h a 24 h. Clique nela para abrir: os botões − e + do painel mudam a temperatura.'
    });
    // vagas clicáveis quando se olha a estufa de frente
    const estPick = new T.Group(); est.add(estPick); estPick.visible = false;
    const pickM = new T.MeshBasicMaterial({ visible: false });
    ESL.forEach(function (p, i) {
      const o = new T.Mesh(new T.BoxGeometry(10.5, 9, 18), pickM);
      o.position.set(p[0], p[2] + 4.5, p[1]); o.userData.estSlot = i; estPick.add(o);
    });
    const estFocus = { eye: [EX + EW / 2, 108, Z + 30], at: [EX + EW / 2, 18, Z + 26] };

    // ---- dessecador de vidro com placa de porcelana e sílica
    const des = new T.Group(); root3.add(des);
    const DX = 150, DY = 24;
    lathe(des, [[0, 0], [7.5, 0], [8.4, 0.6], [9.2, 2.6], [10.6, 4.6], [10.8, 10.6], [12.6, 11], [12.6, 12.2], [10.4, 12.2], [10.1, 11.2], [10.1, 4.8], [8.6, 2.8], [7.8, 1], [0, 1]], M.glassEdge, DX, DY, Z, 44);
    cyl(des, DX, DY, Z + 1, 7.6, 1.6, M.silica, 32);
    const plM = new T.MeshLambertMaterial({
      map: MT.draw(128, 128, function (q, W, H) {
        q.fillStyle = '#f5f3ee'; q.fillRect(0, 0, W, H);
        q.fillStyle = '#c9c4b8';
        for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const x = 16 + i * 16, y = 16 + j * 16; if (Math.hypot(x - 64, y - 64) < 52) { q.beginPath(); q.arc(x, y, 3, 0, 6.3); q.fill(); } }
      })
    });
    cyl(des, DX, DY, Z + 4.6, 10, 0.6, plM, 40);
    const lid = K.pivot(des, DX, DY, Z + 12.2);
    lathe(lid, [[12.6, 0], [12.6, 0.8], [11.8, 1.4], [10.8, 3.4], [8.4, 5.6], [4.6, 7], [2.2, 7.3], [2.2, 8.8], [0, 8.8]], M.glassEdge, 0, 0, 0, 44);
    K.sphere(lid, 0, 0, 9.4, 1.5, M.glassEdge);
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

    // ---- balança de plataforma de 20 kg (coluna atrás e indicador em cima)
    const balP = new T.Group(); root3.add(balP);
    bx(balP, 252, 30, Z + 0.6, 42, 40, 3.6, M.paintGray);
    bx(balP, 250, 28, Z + 4.2, 46, 44, 1.8, M.steel);
    [[254, 32], [292, 32], [254, 68], [292, 68]].forEach(function (f) { cyl(balP, f[0], f[1], Z, 1.6, 0.8, M.foot, 14); });
    bx(balP, 270.5, 22.5, Z, 5, 5, 44, M.steel);
    bx(balP, 268, 20.5, Z, 10, 9, 1.2, M.steelDark);
    const head = K.pivot(balP, 273, 27, Z + 44);
    bx(head, -14, -4, 0, 28, 8, 13, M.plastic);
    bx(head, -12.5, 3.9, 6, 25, 0.3, 6, M.plasticDark, false);
    const balPTex = MT.lcdTex({ w: 320, h: 96, digits: 6, unit: 'kg' });
    label(head, -11.5, 4.45, 6.6, 19, 4.9, balPTex);
    for (let i = 0; i < 5; i++) bx(head, -12 + i * 5.2, 3.9, 1.6, 3.8, 0.6, 2.8, M.keyGray, false);
    [-15.2, 15.2].forEach(function (kx) { const kn = cyl(head, kx, 0, 6, 1.4, 1.2, M.plasticDark, 16); kn.rotation.z = Math.PI / 2; kn.position.set(kx, 9.5, 0); });
    head.rotation.x = -0.18;
    station('balP', balP, [[273, 50, Z + 6]], {
      readout: { key: 'p', post: 1 },   // a lupa mostra esta leitura (lastR.p) quando o trecho 1 está aberto
      name: 'Balança de 20 kg', accepts: 'bandeja',
      info: 'Balança de plataforma de 20 kg com resolução de 5 g.'
    });

    // ---- bandeja grande de inox
    const bandG = grp(root3, 205, 50, Z);
    K.tray(bandG, -33, -20, 0, 66, 40, 6, M.steel);
    const bdM = soilM();
    const bdSoil = new T.Mesh(new T.BoxGeometry(64, 1, 38).translate(0, 0.5, 0), bdM);
    bdSoil.position.set(0, 0.8, 0); bandG.add(bdSoil); lvl(bdSoil, 0);
    const clods = [];
    [[-22, -5, 3], [-8, 12, 3.6], [8, -2, 2.8], [20, 13, 3.2], [-16, 6, 2.4], [24, -8, 2.6], [2, 10, 2.2], [14, 4, 3], [-26, 10, 2.2], [-4, -11, 2.6]].forEach(function (c) {
      const m = rock(bandG, c[0], c[1], c[2], bdM); m.visible = false; clods.push(m);
    });
    item('bandeja', 'bandeja', bandG, {
      name: 'Bandeja grande', lip: 6, hw: 33, tilt: 0.75,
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

    // ---- almofariz de porcelana, todo branco, com a borda arredondada
    const morG = grp(root3, 320, 46, Z);
    lathe(morG, [[0, 0], [6.6, 0], [7.2, 0.4], [7.4, 1.4], [8.6, 2.2], [11.4, 4.6], [13.1, 7.6], [13.7, 10.2], [13.6, 10.9], [13.1, 11.2]], M.porc, 0, 0, 0, 48);
    const porcIn2 = M.porcIn.clone(); porcIn2.side = T.DoubleSide;
    lathe(morG, [[13.1, 11.2], [12.2, 10.6], [11.2, 7.8], [9.4, 4.8], [6.4, 2.4], [3, 1.7], [0, 1.6]], porcIn2, 0, 0, 0, 48);
    // sem o bico solto de antes: ele aparecia como uma lasca separada da borda
    const moM = soilM();
    const moSoil = new T.Mesh(new T.CylinderGeometry(9.4, 5.6, 1, 32).translate(0, 0.5, 0), moM);
    moSoil.position.set(0, 1.8, 0); morG.add(moSoil); lvl(moSoil, 0);
    const mclods = [], crumbs = [];
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * 6.28 + 0.4, r = 2 + (i % 3) * 1.6, s = 1.4 + (i % 3) * 0.5;
      const c = rock(morG, Math.cos(a) * r, Math.sin(a) * r, s, moM);
      c.userData.s = s; mclods.push(c);
      for (let k = 0; k < 3; k++) {
        const b = rock(morG, Math.cos(a) * r + (k - 1) * 1.1, Math.sin(a) * r + ((k * 7) % 3 - 1) * 0.9, 0.42, moM);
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

    // ---- mãos de gral: cabo de madeira com cabeça de porcelana ou de borracha preta
    function pestle(id, x, y, rubber) {
      const g = grp(root3, x, y, Z + 3);
      lathe(g, [[0, -6], [1.6, -5.8], [2.6, -5], [3, -3.6], [2.9, -2], [2.3, -0.9], [1.5, -0.4], [0, -0.4]], rubber ? M.rubber : M.porc, 0, 0, 0, 32);
      cyl(g, 0, 0, -0.6, 1.45, 1.2, M.chrome, 20);
      lathe(g, [[0, 0.5], [1.35, 0.5], [1.25, 6], [1.05, 15], [1.2, 17.2], [1.7, 18.6], [1.6, 20], [0.8, 20.7], [0, 20.8]], M.wood, 0, 0, 0, 24);
      g.position.y = Z + 3; g.rotation.z = -Math.PI / 2;
      return item(id, 'mao', g, { name: rubber ? 'Mão de gral com borracha' : 'Mão de gral de porcelana', rubber: rubber, lie: true });
    }
    pestle('maoB', MAO_X, 80, true);
    pestle('maoP', MAO_X, 88, false);

    // ---- repartidor de amostras no chão
    const rep = new T.Group(); root3.add(rep);
    const RWd = 40, DQ = 20, Hl = 40, Hh = 48, RZ = 0;
    [qx - RWd / 2 + 1, qx + RWd / 2 - 2].forEach(function (lx) {
      [qy - DQ / 2 + 1, qy + DQ / 2 - 2].forEach(function (ly) { bx(rep, lx, ly, RZ, 1.4, 1.4, Hl, M.steel); });
    });
    bx(rep, qx - RWd / 2 - 2, qy - DQ / 2 - 6, RZ, 3, DQ + 12, 1.2, M.steel);
    bx(rep, qx + RWd / 2 - 1, qy - DQ / 2 - 6, RZ, 3, DQ + 12, 1.2, M.steel);
    bx(rep, qx - RWd / 2, qy - DQ / 2, RZ + Hl, RWd, DQ, Hh - Hl + 6, M.steel);
    for (let i = 0; i < 10; i++) {
      const cx0 = qx - RWd / 2 + 1 + i * (RWd - 2) / 10;
      bx(rep, cx0, qy - DQ / 2 + 1, RZ + Hh + 6, (RWd - 2) / 10 - 0.4, DQ - 2, 0.15, i % 2 ? M.steel : M.steelDark, false);
    }
    for (let i = 0; i < 5; i++) {
      const cx0 = qx - RWd / 2 + 2 + i * (RWd - 2) / 5;
      bx(rep, cx0, qy + DQ / 2, RZ + Hl + 1, 3, 0.3, 5, M.gasket, false);
      bx(rep, cx0 + 3.8, qy - DQ / 2 - 0.3, RZ + Hl + 1, 3, 0.3, 5, M.gasket, false);
    }
    station('rep', rep, [[qx, qy - 16, RZ], [qx, qy + 16, RZ]], {
      name: 'Repartidor', accepts: 'pan', anchor: [qx, qy, RZ + Hh + 6],
      info: 'Repartidor de amostras, no chão. Divide a amostra em duas metades.'
    });

    // ---- bandejas pequenas
    const PANS = [];
    [[qx, qy - 16, 0], [qx, qy + 16, 0], [qx - 6, 100, 0], [qx + 30, 100, 0]].forEach(function (p, i) {
      const g = grp(root3, p[0], p[1], p[2]);
      K.tray(g, -15, -6, 0, 30, 12, 6, M.steel);
      const m = soilM();
      const s = new T.Mesh(new T.BoxGeometry(28, 1, 10).translate(0, 0.5, 0), m);
      s.position.set(0, 0.8, 0); g.add(s); lvl(s, 0);
      PANS.push(item('pan' + (i + 1), 'pan', g, {
        name: 'Bandeja pequena', lip: 6, hw: 15, tilt: 0.95,
        show: function () { lvl(s, Math.min(4.6, mass(this.lot) / 3.6 * 4.2)); paint(m, this.lot); }
      }));
    });

    // ---- suporte e peneiras de latão
    const rack = new T.Group(); root3.add(rack);
    bx(rack, 350, 4, Z, 68, 26, 1, M.shelf);
    station('rack', rack, [[362, 17, Z + 1], [384, 17, Z + 1], [406, 17, Z + 1]], {
      name: 'Suporte das peneiras', accepts: 'sieve',
      info: 'Guardar a peneira aqui descarta o que ficou retido nela.'
    });
    const brassD = new T.MeshPhongMaterial({ color: MT.col('#d2a650'), shininess: 50, specular: MT.col('#b89a5a'), side: T.DoubleSide });
    const SIEVES = [];
    ['4,8 mm', '2,0 mm', '0,42 mm'].forEach(function (s, i) {
      const g = grp(root3, 362 + i * 22, 17, Z + 1);
      cyl(g, 0, 0, 0, 10.5, 6, brassD, 30, 10.5, true);
      cyl(g, 0, 0, 0.4, 10.6, 1, M.brass, 30);
      cyl(g, 0, 0, 1.5, 10.2, 0.15, MT.lam(i === 0 ? '#6f7770' : i === 1 ? '#8b928b' : '#a7ada5'), 30);
      const lb = MT.plateTex([s], { w: 256, h: 92, bg: '#f4ead2' });
      plane(g, 9, 3.2, new T.MeshLambertMaterial({ map: lb }), 0, 10.55, 3.2);
      const m = soilM();
      const so = new T.Mesh(new T.CylinderGeometry(9.8, 9.8, 1, 32).translate(0, 0.5, 0), m);
      so.position.set(0, 1.7, 0); g.add(so); lvl(so, 0);
      const it = item('pen' + (i + 1), 'sieve', g, {
        name: 'Peneira de ' + s, size: s, lip: 6, un: null, ret: 0,
        show: function () { const md = (this.un ? this.un.md : 0) + this.ret; lvl(so, Math.min(3.5, md / 1.6 * 2.5)); paint(m, this.un || { w: WH }); }
      });
      it.home = [362 + i * 22, 17, Z + 1, 'rack', i];
      SIEVES.push(it);
    });

    // ---- balança de 10 kg e fundo de peneira
    const balS = new T.Group(); root3.add(balS);
    const balSTex = balancaBancada(balS, 380, 44, 28, 34, Z + 7.9, 11, { digits: 5, unit: 'g' }, 'balS');
    label(balS, 383, 70.6, Z + 4.5, 10, 1.2, MT.plateTex(['10 kg  d = 1 g'], { w: 256, h: 34, bg: '#ebe6da', fg: '#3a4247' }));
    station('balS', balS, [[394, 60, Z + 7.9]], {
      readout: { key: 's', post: 2 },   // a lupa mostra esta leitura (lastR.s) quando o trecho 2 está aberto
      name: 'Balança de 10 kg', accepts: 'fundo',
      info: 'Balança de 10 kg com resolução de 1 g.'
    });
    const fundoG = grp(root3, 394, 60, Z + 7.9);
    const fuMat = new T.MeshPhongMaterial({ color: MT.col('#a9b1b6'), shininess: 60, specular: MT.col('#9aa2a6'), side: T.DoubleSide });
    // panela aberta: parede fina, borda enrolada e o fundo por dentro, sem tampa
    lathe(fundoG, [[0, 0], [10.3, 0], [10.5, 0.2], [10.5, 3.5], [10.9, 3.7], [11, 4.1], [10.6, 4.3], [10.2, 4], [10.1, 0.5], [0, 0.5]], fuMat, 0, 0, 0, 44);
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
