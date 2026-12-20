// Ensaio 3 do EduSolos, Umidade por métodos rápidos: a cena 3D (bancada, objetos IT e estações ST).
// Quatro postos na bancada, como o Samuel pediu (19/12/2026): a amostra com a balança de precisão; o speedy
// (DNIT 456/2025-ME); o álcool, num pote mexido com a espátula até secar (DNER-ME 088/94, cancelada, usada
// como base); e a frigideira no fogareiro, mexida com a espátula, com a balança de 1,5 kg e a placa de vidro
// (DNIT 456/2025-ME). O fósforo acende o álcool e o fogareiro.
// A sala, a luz e a bancada vêm de engine/models.js; os materiais, de engine/mats.js; o speedy, do kit (world.js).
// Coordenadas do mundo (x, y, z) em cm: x ao longo da bancada, y em profundidade (0 = parede), z para cima.
// Three.js usa (x, z, y).
(function (root) {
  function buildUmiScene(opt) {
    const T = opt.T, K = opt.kit;
    const MT = root.EduSolosMats(T), M = MT.M;
    const P = root.EduSolosModels(T, K, M);
    const SOIL = opt.soils[0];
    const Z = 90, BL = 330;
    const ROOM = { x0: -70, x1: BL + 80, y0: -16, y1: 260, h: 290 };

    const scene = new T.Scene();
    scene.background = MT.col('#cfc5b3');
    P.lights(scene, MT, { target: [170, 60, 60], shadow: { left: -260, right: 260, top: 200, bottom: -200, near: 100, far: 2600 } });
    const cam = new T.PerspectiveCamera(58, 1.6, 2, 3000);
    const put = P.put, bx = P.bx, cyl = P.cyl, lathe = P.lathe, label = P.label, rock = P.rock;
    function grp(p, x, y, z) { return K.pivot(p, x, y, z); }

    // ---- textura do solo, úmido (escuro) e seco (claro); a cor do solo no recipiente vai de um ao outro
    let seed = 41;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    const soilTex = P.canvasTex(256, 256, function (g, w, h) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        const r = 0.8 + rnd() * 2.2;
        g.fillStyle = rnd() < 0.5 ? 'rgba(255,245,225,.45)' : 'rgba(60,35,20,.35)';
        g.beginPath(); g.ellipse(rnd() * w, rnd() * h, r, r * 0.7, rnd() * 3, 0, 6.2832); g.fill();
      }
    });
    soilTex.wrapS = soilTex.wrapT = T.RepeatWrapping;
    const COR_SECO = MT.col(SOIL.cor);
    const COR_UMIDO = MT.col(SOIL.cor).multiplyScalar(0.55);
    function soilM() { return new T.MeshLambertMaterial({ color: COR_UMIDO.clone(), map: soilTex }); }

    const root3 = new T.Group();
    scene.add(root3);
    // sala comum (engine/labroom.js): o laboratório inteiro em volta do balcão; sem ela, a sala própria de antes
    const LR = opt.B && opt.labOpt && root.EduSolosLabRoom ? root.EduSolosLabRoom({ T: T, P: P, M: M, MT: MT, kit: K, B: opt.B, labOpt: opt.labOpt, active: ['umi'], c: 860, front: 940 }) : null;
    if (LR) { root3.add(LR.g); LR.env(scene, cam); LR.walk.mark(-2, 0, BL + 2, 94); }
    const room = LR ? LR.room : P.room(root3, ROOM, { windows: [[0, 128, 154, 236], [190, 318, 154, 236]], lamps: { xs: [60, 200, 330], ys: [60, 170] } });
    P.bench(root3, BL, Z, { pillars: [0, 160, 320] });

    const IT = {}, ST = {};
    const HOLD = {
      concha: [[13, -13, -44], [0, Math.PI / 2, 0.78]],
      rec: [[11, -12, -44], [0.5, 0, 0]], esp: [[12, -12, -40], [0.3, 0.6, 0.2]], pote: [[9, -14, -40], [0.45, 0, 0]], frig: [[6, -17, -52], [0.5, 0.4, 0]],
      alcool: [[12, -16, -40], [0.1, 0, -0.35]], fosforo: [[12, -14, -46], [0.6, 0.3, 0]], vidro: [[9, -13, -38], [0.9, 0, 0]]
    };
    function item(id, kind, g, o) {
      const hd = HOLD[kind] || [];
      const it = Object.assign({ id: id, kind: kind, g: g, slot: null, drag: true, lip: 4, on: null, show: function () {}, holdOffset: hd[0], holdRot: hd[1] }, o || {});
      g.userData.it = id;
      IT[id] = it;
      return it;
    }
    function station(id, g, o) {
      const s = Object.assign({ id: id, g: g, slots: [] }, o || {});
      g.userData.st = id;
      ST[id] = s;
      return s;
    }
    function posOf(it) { return [it.g.position.x, it.g.position.z, it.g.position.y]; }
    function setPos(it, x, y, z) { it.g.position.set(x, z, y); }
    const FLAME = new T.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.8, depthWrite: false });
    const FLAME_A = new T.MeshBasicMaterial({ color: '#8fb8ff', transparent: true, opacity: 0.55, depthWrite: false });
    const FLAME_Y = new T.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0.55, depthWrite: false });
    const FLAME_G = new T.MeshBasicMaterial({ color: '#5fa8ff', transparent: true, opacity: 0.75, depthWrite: false });
    function flame(p, cx, cy, cz, r, h, m) {
      const o = new T.Mesh(new T.ConeGeometry(r, h, 14, 1, true), m || FLAME);
      o.position.set(cx, cz + h / 2, cy); o.castShadow = false;
      p.add(o);
      return o;
    }
    // espátula de aço com cabo de madeira, deitada ao longo de x a partir de (0, 0, 0)
    const espM = M.steel, caboM = MT.lam('#7a4e2c');
    function espatulaG(p) {
      const g = new T.Group(); p.add(g);
      const sh = new T.Shape();
      sh.moveTo(1, -0.7); sh.lineTo(-5.2, -1.1); sh.absarc(-5.2, 0, 1.1, -Math.PI / 2, Math.PI / 2, true); sh.lineTo(1, 0.7); sh.lineTo(1, -0.7);
      const bl = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }), espM);
      bl.rotation.x = -Math.PI / 2; bl.castShadow = true; g.add(bl);
      bx(g, 0.6, -0.5, -0.05, 1.4, 1.0, 0.6, M.steelDark);
      bx(g, 2, -0.6, -0.15, 7.5, 1.2, 1.0, caboM);
      return g;
    }
    // camada de solo dentro de um recipiente: um disco que sobe com a massa e muda de cor ao secar
    function soilLayer(p, r, z0) {
      const m = soilM();
      const o = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 30).translate(0, 0.5, 0), m);
      o.position.y = z0; o.scale.set(r, 0.01, r); o.visible = false; p.add(o);
      return { o: o, m: m, r: r, z0: z0 };
    }

    // ---- balança de bancada (corpo creme, painel escuro inclinado, visor de 7 segmentos e prato)
    function balancaBancada(g, x0, y0, w, d, panTop, round, lcdOpt) {
      const hb = 4.2, hr = panTop - Z - 2.2;
      bx(g, x0, y0, Z, w, d - 8, hr, M.plastic);
      bx(g, x0, y0 + d - 8, Z, w, 8, hb - 1.4, M.plastic);
      const py0 = y0 + d - 8, pz0 = Z + hr, pz1 = Z + hb - 1.4, L = Math.hypot(8, pz0 - pz1), a = Math.atan2(pz0 - pz1, 8);
      const pan = new T.Mesh(new T.BoxGeometry(w, 0.5, L), M.plastic);
      pan.position.set(x0 + w / 2, (pz0 + pz1) / 2, py0 + 4); pan.rotation.x = a; put(g, pan);
      const band = new T.Mesh(new T.PlaneGeometry(w - 2, L - 1.4), M.plasticDark);
      band.position.set(x0 + w / 2, (pz0 + pz1) / 2 + 0.3 * Math.cos(a), py0 + 4 + 0.3 * Math.sin(a)); band.rotation.x = a - Math.PI / 2; put(g, band, false);
      const lt = MT.lcdTex(lcdOpt);
      const lcdM = new T.Mesh(new T.PlaneGeometry(w * 0.52, L * 0.46), new T.MeshBasicMaterial({ map: lt }));
      lcdM.position.set(x0 + w * 0.56, (pz0 + pz1) / 2 + 0.36 * Math.cos(a) + 0.4, py0 + 3.4 + 0.36 * Math.sin(a)); lcdM.rotation.x = a - Math.PI / 2; g.add(lcdM);
      const cx = x0 + w / 2, cy = y0 + (d - 8) / 2 + 1;
      cyl(g, cx, cy, Z + hr, 1.2, panTop - 0.4 - Z - hr, M.steelDark, 12);
      if (round) cyl(g, cx, cy, panTop - 0.6, round, 0.6, M.steel, 40);
      else { bx(g, cx - 6.8, cy - 6.8, panTop - 0.5, 13.6, 13.6, 0.5, M.steel); bx(g, cx - 7, cy - 7, panTop - 0.8, 14, 14, 0.3, M.steelDark); }
      return { tex: lt, pan: [cx, cy, panTop] };
    }

    // ================================================= posto 1: amostra e balança de precisão
    const basM = new T.MeshPhongMaterial({ color: MT.col('#c3c9cd'), shininess: 55, specular: MT.col('#a9b0b4'), side: T.DoubleSide });
    const bacia = grp(root3, 28, 50, Z);
    lathe(bacia, [[0, 0], [11.5, 0], [12.2, 0.4], [16.6, 8.6], [17.3, 9.1], [17.6, 9.6], [17.2, 9.9], [16.4, 9.2], [11.8, 0.8], [0, 0.8]].map(function (q) { return [q[0] * 0.72, q[1] * 0.72]; }), basM, 0, 0, 0, 44);
    const baciaM = new T.MeshLambertMaterial({ color: COR_UMIDO.clone(), map: soilTex });
    lathe(bacia, [[0, 0.6], [8.3, 0.6], [10.9, 4.6], [9.6, 5.3], [5.5, 5.9], [0, 6.1]], baciaM, 0, 0, 0, 36);
    station('bacia', bacia, { name: 'Amostra úmida (' + SOIL.n.toLowerCase() + ')', anchor: [28, 50, Z + 7] });
    const balP = new T.Group(); root3.add(balP);
    const BALP = balancaBancada(balP, 52, 24, 24, 30, Z + 6.8, 0, { digits: 6, unit: 'g' });
    label(balP, 54.5, 44.6, Z + 4.4, 8, 1.1, MT.plateTex(['200 g  d = 0,01 g'], { w: 256, h: 34, bg: '#ebe6da', fg: '#3a4247' }));
    station('bal', balP, { name: 'Balança de precisão (200 g, 0,01 g)', anchor: [BALP.pan[0], BALP.pan[1], BALP.pan[2]], pan: BALP.pan, cap: 200, d: 0.01, tex: BALP.tex });

    // concha de inox (a mesma dos outros ensaios)
    const conchaG = grp(root3, 40, 78, Z);
    const SC = { x0: -4, x1: 6, w: 6, hb: 5, hf: 1.0, t: 0.22 };
    const scM = new T.MeshPhongMaterial({ color: MT.col('#b3bbc0'), shininess: 70, specular: MT.col('#a0a8ac'), side: T.DoubleSide });
    bx(conchaG, SC.x0, -SC.w / 2, 0, SC.x1 - SC.x0, SC.w, SC.t, scM);
    [-SC.w / 2, SC.w / 2 - SC.t].forEach(function (yy) { K.prism(conchaG, [[SC.x0, 0], [SC.x1, 0], [SC.x1, SC.hf], [SC.x0, SC.hb]], yy, yy + SC.t, scM); });
    bx(conchaG, SC.x0 - SC.t, -SC.w / 2, 0, SC.t, SC.w, SC.hb, scM);
    K.rod(conchaG, [SC.x0 - 0.2, 0, 2.6], [SC.x0 - 9, 0, 3.8], 0.65, M.chrome, 16);
    K.sphere(conchaG, SC.x0 - 9.1, 0, 3.8, 0.66, M.chrome);
    const coM = new T.MeshLambertMaterial({ color: COR_UMIDO.clone(), map: soilTex });
    const coSoil = new T.Mesh(new T.BoxGeometry(8, 1.6, SC.w - 0.8).translate(0, 0.8, 0), coM);
    coSoil.position.set(0, 0.25, 0); coSoil.visible = false; conchaG.add(coSoil);
    item('concha', 'concha', conchaG, {
      name: 'Concha', lip: 1.6, hw: 6, tilt: 1.05, load: false, home0: [40, 78, Z], snd: 'concha',
      show: function () { coSoil.visible = !!this.load; }
    });
    const cad = grp(root3, 90, 76, Z);
    K.caderno(cad, 0, 0, 0);
    station('caderno', cad, { name: 'Caderno', anchor: [90, 76, Z + 2] });

    // ================================================= posto 2: speedy
    const SPX = 130, SPY = 46;
    const spG = new T.Group(); root3.add(spG);
    const SK = K.speedy(spG, SPX, SPY, Z);
    // amostra que aparece dentro da garrafa (visível com a tampa aberta) e as esferas de aço
    const spSoil = new T.Mesh(new T.CylinderGeometry(3.1, 3.1, 0.3, 20), soilM());
    spSoil.position.set(-SK.dx, SK.H + 0.2, 0); spSoil.visible = false; SK.sp.add(spSoil);
    // a tampa (SK.cap) desenrosca e vai para a bancada, à esquerda do speedy; CAP0 é o lugar dela no aparelho
    const CAP0 = SK.cap.position.clone(), CAPOFF = [SPX - 22, SPY + 14, Z];
    station('speedy', spG, { name: 'Speedy', anchor: [SPX, SPY, Z + 24] });
    // estojo de ampolas de carbureto e de esferas de aço
    const ampG = grp(root3, 150, 74, Z);
    bx(ampG, -6, -4, 0, 12, 8, 3.2, MT.lam('#e6e2d6'));
    for (let i = 0; i < 5; i++) { const a = cyl(ampG, -4 + i * 2, 0, 3.2, 0.55, 2.6, MT.lam('#d8dfe3'), 10); a.castShadow = false; }
    for (let i = 0; i < 3; i++) K.sphere(ampG, -3.5 + i * 2.6, 2.6, 3.9, 0.7, M.chrome);
    label(ampG, -6, 4.05, 0.6, 12, 2, MT.plateTex(['AMPOLAS CaC2 · ESFERAS'], { w: 320, h: 48, bg: '#e6e2d6', fg: '#3a4247' }));
    station('amp', ampG, { name: 'Ampolas de carbureto e esferas', anchor: [150, 74, Z + 4] });
    const spheresFly = [];
    for (let i = 0; i < 3; i++) { const b = K.sphere(scene, 0, 0, 0, 0.7, M.chrome); b.visible = false; spheresFly.push(b); }
    // a cápsula de carbureto que vai do estojo para a garrafa
    const capFly = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 2.6, 10), MT.lam('#8a6a52')); capFly.visible = false; scene.add(capFly);
    // recipiente metálico pequeno para pesar a amostra do speedy
    const recG = grp(root3, 108, 76, Z);
    lathe(recG, [[0, 0], [2.8, 0], [3.0, 0.2], [3.2, 2.4], [2.95, 2.4], [2.75, 0.3], [0, 0.3]], M.alum || M.steel, 0, 0, 0, 28);
    const recS = soilLayer(recG, 2.7, 0.3);
    item('rec', 'rec', recG, { name: 'Recipiente do speedy', lip: 2.4, hw: 3, tilt: 1.6, tare: 14.62, home0: [108, 76, Z], snd: 'capsula', sl: recS, cap: 'speedy' });

    // ================================================= posto 3: álcool (pote, frasco, espátula e fósforos)
    const supA = grp(root3, 196, 52, Z);
    bx(supA, -6, -6, 0, 12, 12, 0.6, M.steelDark);
    [[-5, -5], [5, -5], [-5, 5], [5, 5]].forEach(function (q) { cyl(supA, q[0], q[1], 0.6, 0.35, 2.4, M.steelDark, 8); });
    bx(supA, -5.5, -5.5, 3.0, 11, 11, 0.4, M.grid || M.steel);
    station('supA', supA, { name: 'Suporte do pote', anchor: [196, 52, Z + 3.4], pos: [196, 52, Z + 3.4] });
    const poteG = grp(root3, 196, 52, Z + 3.4);
    lathe(poteG, [[0, 0], [4.6, 0], [4.9, 0.3], [5.2, 4.8], [4.95, 4.8], [4.7, 0.4], [0, 0.4]], M.steel, 0, 0, 0, 32);
    const poteS = soilLayer(poteG, 4.6, 0.4);
    const alcM = new T.MeshPhongMaterial({ color: MT.col('#e8f4ff'), transparent: true, opacity: 0.5, shininess: 120, depthWrite: false });
    const poteAlc = new T.Mesh(new T.CylinderGeometry(4.75, 4.75, 0.25, 30), alcM); poteAlc.visible = false; poteG.add(poteAlc);
    // chamas do álcool, da superfície da amostra para cima (passam bem da borda do pote)
    const fA = new T.Group(); poteG.add(fA); fA.visible = false; fA.position.y = 1.4;
    [[-1.6, 0.8, 2.6, 9.5], [1.9, -0.6, 2.4, 8], [0, -2.0, 2.2, 7], [0.4, 1.9, 1.9, 6.4], [0, 0, 1.6, 11]].forEach(function (q) { flame(fA, q[0], q[1], 0, q[2], q[3], FLAME_A); });
    // pontas amareladas, como a chama do álcool sobre o solo
    [[-1.2, 0.6, 1.3, 7.5], [1.4, -0.4, 1.2, 6.2], [0.2, 0.2, 0.9, 8.5]].forEach(function (q) { flame(fA, q[0], q[1], 0.6, q[2], q[3], FLAME_Y); });
    item('pote', 'pote', poteG, { name: 'Pote do álcool', lip: 4.8, hw: 5, tilt: 1.6, tare: 62.37, home0: [196, 52, Z + 3.4], home: 'supA', snd: 'capsula', sl: poteS, alc: poteAlc, fl: fA, cap: 'pote' });
    // frasco de álcool etílico
    const alG = grp(root3, 212, 70, Z);
    // frasco de álcool etílico: plástico branco, escrito no próprio frasco (como a pisseta), tampa de rosca vermelha
    const alPl = MT.lam('#eef3f6');
    lathe(alG, [[0, 0], [3.4, 0], [3.6, 0.4], [3.6, 10.5], [2.4, 12.8], [1.6, 13.2], [1.6, 14.4], [0, 14.4]], alPl, 0, 0, 0, 28);
    if (K.wrapLabel && K.labelMat) [0, Math.PI].forEach(function (at) { K.wrapLabel(alG, 0, 0, 3.4, 3.64, 4.8, 1.8, K.labelMat(['ÁLCOOL', 'ETÍLICO'], '#c0392b', '#eef3f6', 256, 160), at); });
    else label(alG, -3.0, 3.75, 3.5, 6, 3.8, MT.plateTex(['ÁLCOOL', 'ETÍLICO'], { w: 192, h: 120, bg: '#eef3f6', fg: '#c0392b', weight: 700 }));
    const alCap = new T.Group(); alCap.position.y = 14.2; alG.add(alCap);
    cyl(alCap, 0, 0, 0, 1.75, 1.6, MT.lam('#d9573f'), 16);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; bx(alCap, Math.cos(a) * 1.72 - 0.1, Math.sin(a) * 1.72 - 0.1, 0.1, 0.2, 0.2, 1.4, MT.lam('#b8442f'), false); }
    item('alcool', 'alcool', alG, { name: 'Álcool etílico', lip: 14.4, hw: 1.6, tilt: 1.9, home0: [212, 70, Z], snd: 'pisseta', capG: alCap });
    // caixa de fósforos: capa vermelha com as lixas nos lados e a gaveta clara com os palitos, que corre ao longo de x
    const foG = grp(root3, 180, 80, Z);
    const lixa = MT.lam('#5a3a2a');
    bx(foG, -3, -2, 0, 6, 4, 0.18, MT.lam('#d9573f'));
    bx(foG, -3, -2, 1.42, 6, 4, 0.18, MT.lam('#d9573f'));
    bx(foG, -3, -2, 0.18, 6, 0.18, 1.24, lixa); bx(foG, -3, 1.82, 0.18, 6, 0.18, 1.24, lixa);
    const gaveta = new T.Group(); foG.add(gaveta);
    bx(gaveta, -2.9, -1.8, 0.2, 5.8, 3.6, 0.12, MT.lam('#f4f2ec'), false);
    bx(gaveta, -2.9, -1.8, 0.2, 0.12, 3.6, 1.1, MT.lam('#f4f2ec'), false); bx(gaveta, 2.78, -1.8, 0.2, 0.12, 3.6, 1.1, MT.lam('#f4f2ec'), false);
    for (let i = 0; i < 6; i++) { bx(gaveta, -2.6, -1.4 + i * 0.5, 0.4, 4.4, 0.24, 0.24, MT.lam('#e8d6b0'), false); K.sphere(gaveta, 1.95, -1.28 + i * 0.5, 0.52, 0.2, MT.lam('#b5342a')); }
    // o palito que sai da caixa: grupo próprio, com a cabeça em +x e a chama na ponta
    const palito = new T.Group(); foG.add(palito); palito.visible = false;
    bx(palito, -4.4, -0.13, -0.13, 4.4, 0.26, 0.26, MT.lam('#e8d6b0'), false);
    const cabeca = K.sphere(palito, 0.15, 0, 0, 0.3, MT.lam('#b5342a'));
    const fM = new T.Group(); palito.add(fM); fM.visible = false; fM.position.set(0.3, 0, 0);
    flame(fM, 0, 0, 0, 0.42, 1.8, FLAME); flame(fM, 0, 0, 0.1, 0.2, 1.1, FLAME_Y);
    item('fosforo', 'fosforo', foG, { name: 'Fósforos', lip: 2, hw: 4.3, tilt: 0.4, home0: [180, 80, Z], snd: 'saco', fl: fM, cabeca: cabeca, gaveta: gaveta, palito: palito });
    // espátula de aço inox com cabo de madeira, uma só para o pote e para a frigideira
    const espG = grp(root3, 236, 82, Z);
    const espM2 = espatulaG(espG); espM2.position.y = 0.5;
    item('esp', 'esp', espG, { name: 'Espátula', lip: 0.5, hw: -6, tilt: 0.6, home0: [236, 82, Z], snd: 'concha', inC: null, mass: 38.4 });

    // ================================================= posto 4: frigideira, fogareiro, balança de 1,5 kg e vidro
    const fog = grp(root3, 268, 40, Z);
    bx(fog, -10, -10, 0, 20, 20, 6, MT.lam('#3a454c'));
    bx(fog, -8, 10, 1.5, 16, 0.3, 3, MT.lam('#2b3a44'), false);
    const knob = cyl(fog, 0, 10.4, 3, 1.2, 1, MT.lam('#c9d1d6'), 14); knob.rotation.x = Math.PI / 2; knob.position.set(0, 3, 10.6);
    cyl(fog, 0, 0, 6, 5, 0.8, MT.lam('#1f272c'), 24);
    [[-7, 0], [7, 0], [0, -7], [0, 7]].forEach(function (q) { bx(fog, q[0] - 1, q[1] - 1, 6, 2, 2, 2, MT.lam('#1f272c')); });
    const fF = new T.Group(); fF.position.set(0, 6.8, 0); fog.add(fF); fF.visible = false;
    for (let i = 0; i < 10; i++) { const an = i / 10 * Math.PI * 2; flame(fF, Math.cos(an) * 4, Math.sin(an) * 4, 0, 0.9, 2.6, FLAME_G); }
    station('fog', fog, { name: 'Fogareiro', anchor: [268, 40, Z + 8], pos: [268, 40, Z + 8], fl: fF });
    const frG = grp(root3, 262, 74, Z);
    const panM = MT.lam('#2a2f33');
    lathe(frG, [[0, 0], [8.6, 0], [9.2, 0.3], [10.4, 3.2], [10.1, 3.3], [8.9, 0.6], [0, 0.6]], panM, 0, 0, 0, 36);
    K.rod(frG, [0, 10.2, 2.8], [0, 22, 4.6], 0.9, '#1f272c');
    const frS = soilLayer(frG, 8.7, 0.6);
    const vapor = new T.Group(); frG.add(vapor); vapor.visible = false;
    const vapM = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.25, depthWrite: false });
    for (let i = 0; i < 6; i++) { const v = new T.Mesh(new T.SphereGeometry(1.6, 10, 8), vapM); v.position.set(Math.cos(i * 1.1) * 4, 3 + i, Math.sin(i * 1.1) * 4); v.userData.i = i; vapor.add(v); }
    item('frig', 'frig', frG, { name: 'Frigideira com a espátula', lip: 3.3, hw: 10, tilt: 1.3, tare: 374.2, home0: [262, 74, Z], snd: 'bandeja', sl: frS, vapor: vapor, cap: 'frig' });
    const balG = new T.Group(); root3.add(balG);
    const BALG = balancaBancada(balG, 286, 20, 28, 34, Z + 7.9, 11, { digits: 6, unit: 'g' });
    label(balG, 289, 44.6, Z + 4.4, 8, 1.1, MT.plateTex(['1500 g  d = 0,1 g'], { w: 256, h: 34, bg: '#ebe6da', fg: '#3a4247' }));
    station('balG', balG, { name: 'Balança de 1,5 kg (0,1 g)', anchor: [BALG.pan[0], BALG.pan[1], BALG.pan[2]], pan: BALG.pan, cap: 1500, d: 0.1, tex: BALG.tex });
    // placa de vidro para ver se ainda sai vapor
    const viG = grp(root3, 300, 76, Z);
    const vidroM = new T.MeshPhongMaterial({ color: MT.col('#eaf6fb'), transparent: true, opacity: 0.45, shininess: 110, depthWrite: false });
    bx(viG, -6, -4.5, 0, 12, 9, 0.5, vidroM);
    const embM = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false });
    const emb = new T.Mesh(new T.PlaneGeometry(11, 8), embM); emb.rotation.x = -Math.PI / 2; emb.position.y = 0.52; viG.add(emb);
    item('vidro', 'vidro', viG, { name: 'Placa de vidro', lip: 1, hw: 0, tilt: 0.3, home0: [300, 76, Z], snd: 'placa', embM: embM });

    // ---- grãos caindo (concha)
    const grains = [];
    const grM = new T.MeshLambertMaterial({ color: COR_UMIDO.clone(), map: soilTex });
    for (let i = 0; i < 14; i++) { const gr = rock(root3, 0, 0, 0.45, grM); gr.visible = false; grains.push(gr); }
    const drops = [];
    for (let i = 0; i < 8; i++) { const d = new T.Mesh(new T.SphereGeometry(0.45, 8, 6), MT.lam('#dff0ff')); d.visible = false; scene.add(d); drops.push(d); }
    // ---- anel no alvo
    const ringM = new T.MeshBasicMaterial({ color: '#3ecf6e', transparent: true, opacity: 0.9, depthTest: false });
    const ring = new T.Mesh(new T.RingGeometry(0.84, 1, 48), ringM);
    ring.rotation.x = -Math.PI / 2; ring.renderOrder = 10; ring.visible = false; scene.add(ring);

    root3.traverse(function (m) { if (m.isMesh) m.receiveShadow = true; });
    if (!LR) room.traverse(function (m) { if (m.isMesh) m.castShadow = false; });   // na sala comum, o próprio labroom decide

    // camada de solo de um recipiente: g = massa total úmida (g), dry = 0 (úmido) a 1 (seco)
    function showSoil(it, g, dry, wet) {
      const sl = it.sl;
      if (!sl) return;
      sl.o.visible = g > 0.05;
      const full = it.kind === 'rec' ? 20 : it.kind === 'pote' ? 60 : 230;
      sl.o.scale.set(sl.r * (0.7 + 0.3 * Math.min(1, g / full)), Math.max(0.05, 1.6 * Math.min(1, g / full) * (it.kind === 'frig' ? 1.2 : 1)), sl.r * (0.7 + 0.3 * Math.min(1, g / full)));
      sl.m.color.copy(COR_UMIDO).lerp(COR_SECO, Math.max(0, Math.min(1, dry)));
      if (wet) sl.m.color.multiplyScalar(0.85);
    }

    return {
      T: T, Z: Z, BL: BL, ROOM: ROOM, SOIL: SOIL,
      LR: LR,
      BOUNDS: LR ? LR.bounds : { x0: -40, x1: BL + 50, y0: 108, y1: 240 },
      BLOCKED: LR ? LR.walk.blocked : null,
      SPOTS: [
        { n: 'Amostra e balança', x: 60, y: 146, yaw: 0, pitch: -0.56 },
        { n: 'Speedy', x: 132, y: 146, yaw: 0, pitch: -0.56 },
        { n: 'Álcool', x: 200, y: 146, yaw: 0, pitch: -0.56 },
        { n: 'Frigideira', x: 280, y: 146, yaw: 0, pitch: -0.56 }
      ],
      // onde se pode soltar uma peça: a bancada da frente, fora do speedy e do fogareiro
      DROPS: [{ z: Z, x0: 4, x1: BL - 4, y0: 60, y1: 86 }],
      // vista de perto do speedy: de cima do manômetro
      FOC: { speedy: { eye: [SPX + 6, SPY + 26, Z + 50], at: [SPX + 4, SPY, Z + 20] } },
      scene: scene, cam: cam, root3: root3, IT: IT, ST: ST,
      SK: SK, spSoil: spSoil, CAP0: CAP0, CAPOFF: CAPOFF, SP0: SK.sp.position.clone(), capFly: capFly, spheresFly: spheresFly, cabeca: cabeca, palito: palito,
      grains: grains, grM: grM, drops: drops, ring: ring, ringM: ringM, soilTex: soilTex,
      COR_SECO: COR_SECO, COR_UMIDO: COR_UMIDO, baciaM: baciaM, emb: emb,
      showSoil: showSoil, paint: function () {},
      posOf: posOf, setPos: setPos, mats: MT
    };
  }
  root.EduSolosUmiScene = buildUmiScene;
})(this);
