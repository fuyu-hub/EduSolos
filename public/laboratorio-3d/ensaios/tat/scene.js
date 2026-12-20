// Ensaio 2 do EduSolos, Identificação tátil-visual: a cena 3D (bancada, objetos IT e estações ST).
// Três amostras cegas (A, B e C) de solos contrastantes: arenoso, siltoso e argiloso, em ordem sorteada.
// Bancada em três postos, como o Samuel desenhou (19/12/2026): as bacias com as amostras e os torrões;
// a placa de cerâmica com a pia e o pano; e as provetas. Não há mão: a placa faz o papel dela.
// A sala, a luz e a bancada vêm de engine/models.js; os materiais, de engine/mats.js; os solos, de engine/soil.js.
// Coordenadas do mundo (x, y, z) em cm: x ao longo da bancada, y em profundidade (0 = parede), z para cima.
// Three.js usa (x, z, y).
(function (root) {
  function buildTatScene(opt) {
    const T = opt.T, K = opt.kit;
    const MT = root.EduSolosMats(T), M = MT.M;
    const P = root.EduSolosModels(T, K, M);
    const SOILS = opt.soils;
    const Z = 90, BL = 330;
    const ROOM = { x0: -70, x1: BL + 80, y0: -16, y1: 260, h: 290 };
    const L = ['A', 'B', 'C'];

    const scene = new T.Scene();
    scene.background = MT.col('#cfc5b3');
    P.lights(scene, MT, { target: [170, 60, 60], shadow: { left: -260, right: 260, top: 200, bottom: -200, near: 100, far: 2600 } });
    const cam = new T.PerspectiveCamera(58, 1.6, 2, 3000);
    const canvasTex = P.canvasTex;
    const put = P.put, bx = P.bx, cyl = P.cyl, lathe = P.lathe, label = P.label, rock = P.rock;
    function grp(p, x, y, z) { return K.pivot(p, x, y, z); }

    // ---- textura de cada solo: areia com grãos grandes e claros, silte fosco e fino, argila lisa e uniforme
    let seed = 23;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    const GRAIN = { arenoso: [900, 1.6, 3.4, 0.55], siltoso: [700, 0.6, 1.3, 0.3], argiloso: [260, 0.4, 0.9, 0.16] };
    const soilTex = {}, wetTex = {};
    SOILS.forEach(function (s) {
      const gq = GRAIN[s.id] || GRAIN.siltoso;
      function draw(dark) {
        return canvasTex(256, 256, function (g, w, h) {
          g.fillStyle = s.cor; g.fillRect(0, 0, w, h);
          if (dark) { g.fillStyle = 'rgba(40,20,10,.38)'; g.fillRect(0, 0, w, h); }
          for (let i = 0; i < gq[0]; i++) {
            const r = gq[1] + rnd() * (gq[2] - gq[1]);
            g.fillStyle = rnd() < 0.5 ? 'rgba(255,240,210,' + gq[3] * (dark ? 0.5 : 1) + ')' : 'rgba(60,30,15,' + gq[3] + ')';
            g.beginPath(); g.ellipse(rnd() * w, rnd() * h, r, r * (0.6 + rnd() * 0.4), rnd() * 3, 0, 6.2832); g.fill();
          }
        });
      }
      soilTex[s.id] = draw(false); wetTex[s.id] = draw(true);
      [soilTex[s.id], wetTex[s.id]].forEach(function (t) { t.wrapS = t.wrapT = T.RepeatWrapping; });
    });
    function soilM(id) { return new T.MeshLambertMaterial({ color: MT.col('#ffffff'), map: soilTex[id || SOILS[0].id] }); }
    function soilCol(id) { const s = SOILS.filter(function (q) { return q.id === id; })[0]; return MT.col(s ? s.cor : '#a07050'); }

    const root3 = new T.Group();
    scene.add(root3);
    // sala comum (engine/labroom.js): o laboratório inteiro em volta do balcão; sem ela, a sala própria de antes
    const LR = opt.B && opt.labOpt && root.EduSolosLabRoom ? root.EduSolosLabRoom({ T: T, P: P, M: M, MT: MT, kit: K, B: opt.B, labOpt: opt.labOpt, active: ['tat'], c: 860, front: 940 }) : null;
    if (LR) { root3.add(LR.g); LR.env(scene, cam); LR.walk.mark(-2, 0, BL + 2, 94); }
    const room = LR ? LR.room : P.room(root3, ROOM, { windows: [[0, 128, 154, 236], [190, 318, 154, 236]], lamps: { xs: [60, 200, 330], ys: [60, 170] } });
    P.bench(root3, BL, Z, { pillars: [0, 160, 320] });

    const IT = {}, ST = {};
    const HOLD = {
      concha: [[13, -13, -44], [0, Math.PI / 2, 0.78]], pisseta: [[12, -18, -42], [0, Math.PI / 2, -0.6]],
      placa: [[10, -19, -56], [0.6, 0, 0]], proveta: [[10, -22, -42], [0.05, 0, 0]],
      torrao: [[0, -5.5, -25], [0.25, 0, 0]], punhado: [[8, -11, -31], [0.6, 0, 0]], pano: [[13, -14, -38], [0.5, 0.3, 0]]
    };
    function item(id, kind, g, o) {
      const hd = HOLD[kind] || [];
      const it = Object.assign({ id: id, kind: kind, g: g, slot: null, drag: true, lip: 6, show: function () {}, holdOffset: hd[0], holdRot: hd[1] }, o || {});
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
    function tag(p, x, y, z, txt, w) {
      const tex = MT.plateTex([txt], { w: 128, h: 96, bg: '#fffdf4', fg: '#14213d' });
      return label(p, x - (w || 4) / 2, y, z, w || 4, (w || 4) * 0.75, tex);
    }
    // destaque do torrão na mira: o torrão inteiro fica verde (brilho próprio do material), sem contorno
    function outline(mesh) {
      const m = mesh.material;
      return {
        _v: false,
        get visible() { return this._v; },
        set visible(v) { this._v = !!v; m.emissive.setHex(v ? 0x3fc463 : 0x000000); }
      };
    }

    // ================================================= posto 1: as bacias com as amostras e os torrões
    // a bacia de alumínio do ensaio 1, menor, com o solo todo dentro e alguns torrões por cima
    const basM = new T.MeshPhongMaterial({ color: MT.col('#c3c9cd'), shininess: 55, specular: MT.col('#a9b0b4'), side: T.DoubleSide });
    const BAS = [], TORR = [];
    const TPOS = [[-4.4, -2.2, 2.1], [3.6, 3.0, 2.4], [4.8, -3.9, 1.8], [-1.8, 4.6, 1.7]];
    L.forEach(function (k, i) {
      const x = 24 + i * 32, y = 52;
      const g = grp(root3, x, y, Z);
      lathe(g, [[0, 0], [11.5, 0], [12.2, 0.4], [16.6, 8.6], [17.3, 9.1], [17.6, 9.6], [17.2, 9.9], [16.4, 9.2], [11.8, 0.8], [0, 0.8]].map(function (q) { return [q[0] * 0.72, q[1] * 0.72]; }), basM, 0, 0, 0, 44);
      const m = soilM();
      const heap = lathe(g, [[0, 0.6], [8.3, 0.6], [10.9, 4.6], [9.6, 5.3], [5.5, 5.9], [0, 6.1]], m, 0, 0, 0, 36);
      // torrões: cada um é uma estação (clique leva à mão); a areia não tem nenhum
      const tors = [];
      TPOS.forEach(function (q, j) {
        const tm = soilM();
        const tr = rock(g, q[0], q[1], q[2], tm); tr.position.y = 5.6 + q[2] * 0.3;
        tr.userData.st = 'tor:' + k + ':' + j;
        const gl = outline(tr);
        const t = { k: k, j: j, m: tr, mat: tm, glow: gl, home: tr.position.clone(), parent: g, broken: false };
        tors.push(t); TORR.push(t);
        station('tor:' + k + ':' + j, tr, { name: 'Torrão seco da amostra ' + k, letter: k, tor: t, anchor: [x + q[0], y + q[1], Z + 7] });
      });
      tag(root3, x, 72.5, Z + 0.2, k, 6).rotation.x = -1.2;
      BAS.push({ k: k, g: g, m: m, heap: heap, tors: tors });
      station('band:' + k, g, { name: 'Amostra ' + k, letter: k, anchor: [x, y, Z + 7] });
    });
    // pedaços do torrão quebrado (argila) e o pó (silte), que caem na frente da câmera
    const bits = [];
    for (let j = 0; j < 10; j++) { const b = rock(scene, 0, 0, j < 3 ? 0.9 : 0.35, soilM()); b.visible = false; bits.push(b); }
    // o torrão na mão: a mesma forma do torrão escolhido na bacia (rules.pickTor troca a malha)
    const torG = grp(root3, 0, 0, -400);
    const torMesh = new T.Mesh(new T.IcosahedronGeometry(1, 1), soilM()); torG.add(torMesh);
    torG.visible = false;
    item('torrao', 'torrao', torG, { name: 'Torrão seco', drag: false, noDrop: true, mesh: torMesh, home0: [0, 0, -400] });
    // o punhado na mão: um montinho do solo da bacia (clique na bacia pega; segurar o clique esfrega)
    const punM = soilM();
    const punG = grp(root3, 0, 0, -400);
    lathe(punG, [[0, 0], [1.9, 0], [1.7, 0.5], [1.05, 1.0], [0, 1.2]], punM, 0, 0, 0, 20);
    for (let j = 0; j < 5; j++) rock(punG, Math.cos(j * 1.3) * 0.95, Math.sin(j * 1.3) * 0.95, 0.26, punM).position.y = 0.65;
    punG.visible = false;
    item('punhado', 'punhado', punG, { name: 'Punhado de solo', drag: false, noDrop: true, mat: punM, home0: [0, 0, -400] });

    // ---- concha de inox (a mesma do ensaio 1, menor)
    const conchaG = grp(root3, 112, 80, Z);
    const SC = { x0: -4, x1: 6, w: 6, hb: 5, hf: 1.0, t: 0.22 };
    const scM = new T.MeshPhongMaterial({ color: MT.col('#b3bbc0'), shininess: 70, specular: MT.col('#a0a8ac'), side: T.DoubleSide });
    bx(conchaG, SC.x0, -SC.w / 2, 0, SC.x1 - SC.x0, SC.w, SC.t, scM);
    [-SC.w / 2, SC.w / 2 - SC.t].forEach(function (yy) { K.prism(conchaG, [[SC.x0, 0], [SC.x1, 0], [SC.x1, SC.hf], [SC.x0, SC.hb]], yy, yy + SC.t, scM); });
    bx(conchaG, SC.x0 - SC.t, -SC.w / 2, 0, SC.t, SC.w, SC.hb, scM);
    K.rod(conchaG, [SC.x0 - 0.2, 0, 2.6], [SC.x0 - 9, 0, 3.8], 0.65, M.chrome, 16);
    K.sphere(conchaG, SC.x0 - 9.1, 0, 3.8, 0.66, M.chrome);
    const coM = soilM();
    const coSoil = new T.Mesh(new T.BoxGeometry(8, 1.6, SC.w - 0.8).translate(0, 0.8, 0), coM);
    coSoil.position.set(0, 0.25, 0); coSoil.visible = false; conchaG.add(coSoil);
    item('concha', 'concha', conchaG, {
      name: 'Concha', lip: 1.6, hw: 6, tilt: 1.05, load: null, home0: [112, 80, Z],
      show: function (sid) { coSoil.visible = !!this.load; if (this.load && sid) { coM.map = soilTex[sid]; coM.needsUpdate = true; } }
    });

    // ================================================= posto 2: placa de cerâmica, pia e pano
    // placa branca esmaltada, que se leva à pia; sobre ela, as camadas de cada uso
    const placaG = grp(root3, 156, 50, Z);
    const tileM = new T.MeshPhongMaterial({ color: MT.col('#f6f4ee'), shininess: 95, specular: MT.col('#d8d8d4') });
    bx(placaG, -12, -12, 0, 24, 24, 1.1, tileM);
    bx(placaG, -12, -12, 0, 24, 24, 0.2, MT.lam('#d9d4c6'), false);
    const PZ = 1.12;
    const plDry = new T.Mesh(new T.CylinderGeometry(1, 1, 0.25, 30).translate(0, 0.125, 0), soilM()); plDry.position.y = PZ; plDry.visible = false; put(placaG, plDry);
    const plHeapM = soilM();
    const plHeap = lathe(placaG, [[0, 0], [4.6, 0], [3.4, 1.1], [1.6, 1.9], [0, 2.1]], plHeapM, 0, 0, PZ, 26); plHeap.visible = false;
    const plWetM = new T.MeshPhongMaterial({ color: MT.col('#ffffff'), map: soilTex[SOILS[0].id], shininess: 10, specular: MT.col('#000000') });
    const plWet = new T.Mesh(new T.CylinderGeometry(1, 1, 0.35, 30).translate(0, 0.175, 0), plWetM); plWet.position.y = PZ; plWet.visible = false; put(placaG, plWet);
    const plWaterM = new T.MeshPhongMaterial({ color: MT.col('#d5ecf7'), transparent: true, opacity: 0.55, shininess: 120, specular: MT.col('#ffffff'), depthWrite: false });
    const plWater = new T.Mesh(new T.CylinderGeometry(1, 1, 0.3, 32).translate(0, 0.15, 0), plWaterM); plWater.position.y = PZ + 0.02; plWater.visible = false; placaG.add(plWater);
    const plTurbM = new T.MeshLambertMaterial({ color: MT.col('#a07050'), transparent: true, opacity: 0, depthWrite: false });
    const plTurb = new T.Mesh(new T.RingGeometry(3.4, 7.5, 40), plTurbM); plTurb.rotation.x = -Math.PI / 2; plTurb.position.y = PZ + 0.34; plTurb.visible = false; placaG.add(plTurb);
    const plResM = new T.MeshLambertMaterial({ color: MT.col('#9c5b3f'), transparent: true, opacity: 0.5, depthWrite: false });
    const plRes = new T.Mesh(new T.CircleGeometry(8.5, 30), plResM); plRes.rotation.x = -Math.PI / 2; plRes.position.y = PZ + 0.03; plRes.visible = false; placaG.add(plRes);
    item('placa', 'placa', placaG, { name: 'Placa de cerâmica', lip: 3, hw: 0, tilt: 0.9, home0: [156, 50, Z] });

    // pia de apoio em inox com a torneira; o jato aparece ao lavar
    const PX = 200, PY = 44;
    const pia = grp(root3, PX, PY, Z);
    K.tray(pia, -16, -13, 0, 32, 26, 11, M.steel);
    cyl(pia, 0, 0, 0.85, 1.4, 0.15, M.steelDark, 18);
    cyl(pia, 0, -15.5, 0, 1.6, 22, M.chrome, 18);
    K.rod(pia, [0, -15.5, 22], [0, -7.5, 24.5], 1.0, M.chrome, 14);
    K.rod(pia, [0, -7.5, 24.5], [0, -5.5, 21.5], 0.9, M.chrome, 14);
    K.rod(pia, [2.5, -15.5, 18], [5.5, -15.5, 18], 0.6, M.chrome, 10);
    const jetM = new T.MeshLambertMaterial({ color: MT.col('#d5ecf7'), transparent: true, opacity: 0.55, depthWrite: false });
    const jet = cyl(pia, 0, -5.5, 2, 0.55, 19.4, jetM, 12);
    jet.visible = false;
    station('pia', pia, { name: 'Pia', anchor: [PX, PY - 5.5, Z + 16] });
    // pano dobrado: pega-se o pano e passa-se na placa
    const panoG = grp(root3, 178, 80, Z);
    bx(panoG, -6, -4, 0, 12, 8, 1.4, MT.lam('#5d7fa3'));
    bx(panoG, -6, -4, 1.4, 12, 8, 0.1, MT.lam('#7393b5'), false);
    item('pano', 'pano', panoG, { name: 'Pano', lip: 1.5, hw: 0, tilt: 0.3, home0: [178, 80, Z] });

    // pisseta de água destilada: frasco branco leitoso, tampa azul de rosca e bico azul curvo
    const PL = MT.lam('#f2f4f1'), PB = MT.lam('#2443b8');
    const pis = grp(root3, 136, 74, Z);
    lathe(pis, [[0, 0], [3.4, 0], [3.75, 0.35], [3.82, 1.1], [3.82, 11.4], [3.62, 12.6], [3.0, 13.6], [2.2, 14.2], [2.05, 14.4], [2.05, 15.1], [0, 15.1]], PL, 0, 0, 0, 32);
    const lbm = new T.MeshLambertMaterial({ map: MT.plateTex(['ÁGUA', 'DESTILADA'], { w: 256, h: 160, bg: '#f2f4f1', fg: '#1f3a9e', weight: 700 }) });
    [0, Math.PI].forEach(function (a) {
      const o = new T.Mesh(new T.CylinderGeometry(3.86, 3.86, 4.6, 24, 1, true, a - 0.85, 1.7), lbm);
      o.position.set(0, 6.5, 0); pis.add(o);
    });
    cyl(pis, 0, 0, 14.9, 2.4, 2.3, PB, 18);
    cyl(pis, 0, 0, 17.2, 1.7, 0.5, PB, 18);
    const nz = new T.CatmullRomCurve3([[0, 0, 17.4], [0, 0, 21.2], [0.4, 0, 22.8], [1.8, 0, 23.9], [4.4, 0, 24.3], [7.2, 0, 24.0]].map(function (q) { return new T.Vector3(q[0], q[2], q[1]); }));
    put(pis, new T.Mesh(new T.TubeGeometry(nz, 24, 0.42, 8), PB));
    const drops = [];
    for (let i = 0; i < 8; i++) { const d = new T.Mesh(new T.SphereGeometry(0.45, 8, 6), MT.lam('#9fd3ef')); d.visible = false; scene.add(d); drops.push(d); }
    item('pisseta', 'pisseta', pis, { name: 'Pisseta', lip: 24, hw: 7.2, tilt: 0.9, home0: [136, 74, Z] });

    // ================================================= posto 3: provetas de 250 mL com 200 mL de água
    const PROV = [];
    const rack = new T.Group(); root3.add(rack);
    bx(rack, 248, 24, Z, 60, 20, 1.6, M.shelf);
    bx(rack, 248, 22, Z, 60, 2, 14, M.shelfDark);
    const RS = [];
    L.forEach(function (k, i) {
      const x = 262 + i * 16, y = 34;
      RS.push([x, y, Z + 1.6]);
      const g = grp(root3, x, y, Z + 1.6);
      cyl(g, 0, 0, 0, 3.4, 0.8, M.glassEdge, 6);
      const H = 32, R = 2.4, wH = 25;
      const wM = new T.MeshLambertMaterial({ color: MT.col('#d6ecf6'), transparent: true, opacity: 0.42, depthWrite: false });
      const wMesh = cyl(g, 0, 0, 0.9, R * 0.92, wH, wM, 20); wMesh.renderOrder = 1;
      const turbM = new T.MeshLambertMaterial({ color: MT.col('#a07050'), transparent: true, opacity: 0, depthWrite: false });
      const tMesh = cyl(g, 0, 0, 0.95, R * 0.9, wH - 0.1, turbM, 20); tMesh.renderOrder = 2;
      const sedM = soilM();
      const sed = cyl(g, 0, 0, 0.9, R * 0.9, 1, sedM, 20);
      sed.visible = false;
      const glass = cyl(g, 0, 0, 0.8, R, H, M.glass, 22, null, true);
      glass.castShadow = false; glass.renderOrder = 3;
      lathe(g, [[R, H + 0.8], [R + 0.5, H + 1.1], [R + 0.3, H + 1.4], [R, H + 1.2]], M.glassEdge, 0, 0, 0, 20);
      for (let j = 1; j <= 5; j++) bx(g, -0.6, R * 0.95, 0.9 + wH * j / 5 * 0.8, 1.2, 0.1, 0.12, M.plasticDark, false);
      const stop = cyl(g, 0, 0, H + 0.9, R * 0.9, 2, M.rubber, 16, R * 1.05);
      stop.visible = false;
      const lb = new T.MeshLambertMaterial({ map: MT.plateTex([k], { w: 96, h: 96, bg: '#fffdf4', fg: '#14213d' }) });
      const lab = new T.Mesh(new T.CylinderGeometry(R * 1.02, R * 1.02, 2.6, 16, 1, true, -0.7, 1.4), lb); lab.position.y = H - 3.2; g.add(lab);
      PROV.push({ k: k, g: g, turbM: turbM, sed: sed, sedM: sedM, stop: stop, H: H, wH: wH });
      item('pro:' + k, 'proveta', g, { name: 'Proveta ' + k, letter: k, lip: H + 1, hw: 0, tilt: 1.4, home0: [x, y, Z + 1.6] });
    });
    station('suporte', rack, { name: 'Suporte das provetas', anchor: [276, 34, Z + 2] });
    const cad = grp(root3, 318, 74, Z);
    K.caderno(cad, 0, 0, 0);
    station('caderno', cad, { name: 'Caderno', anchor: [318, 74, Z + 2] });

    // ---- grãos caindo (concha para a placa ou a proveta)
    const grains = [];
    const grM = soilM();
    for (let i = 0; i < 14; i++) { const gr = rock(root3, 0, 0, 0.45, grM); gr.visible = false; grains.push(gr); }
    // ---- anel no alvo
    const ringM = new T.MeshBasicMaterial({ color: '#3ecf6e', transparent: true, opacity: 0.9, depthTest: false });
    const ring = new T.Mesh(new T.RingGeometry(0.84, 1, 48), ringM);
    ring.rotation.x = -Math.PI / 2; ring.renderOrder = 10; ring.visible = false; scene.add(ring);

    root3.traverse(function (m) { if (m.isMesh) m.receiveShadow = true; });
    if (!LR) room.traverse(function (m) { if (m.isMesh) m.castShadow = false; });   // na sala comum, o próprio labroom decide

    // pinta cada peça com o solo sorteado para a letra (slots: { A: 'siltoso', ... })
    function applySlots(slots) {
      BAS.forEach(function (b) {
        const id = slots[b.k];
        b.m.map = soilTex[id]; b.m.needsUpdate = true;
        b.tors.forEach(function (t) {
          t.mat.map = soilTex[id]; t.mat.needsUpdate = true;
          if (t.m.parent !== t.parent) t.parent.attach(t.m);
          t.m.position.copy(t.home); t.m.rotation.set(0, t.m.rotation.y, 0); t.m.scale.setScalar(1);
          t.m.visible = id !== 'arenoso'; t.broken = false; t.glow.visible = false;
        });
      });
      bits.forEach(function (b) { b.visible = false; });
      PROV.forEach(function (p) {
        const id = slots[p.k];
        p.sedM.map = soilTex[id]; p.sedM.needsUpdate = true; p.turbM.color.copy(soilCol(id));
        p.sed.visible = false; p.turbM.opacity = 0; p.stop.visible = false; p.g.rotation.set(0, 0, 0);
      });
    }

    return {
      Z: Z, BL: BL, ROOM: ROOM, L: L, RS: RS,
      LR: LR,
      BOUNDS: LR ? LR.bounds : { x0: -40, x1: BL + 50, y0: 108, y1: 240 },
      BLOCKED: LR ? LR.walk.blocked : null,
      SPOTS: [
        { n: 'Amostras e torrões', x: 56, y: 146, yaw: 0, pitch: -0.56 },
        { n: 'Placa e pia', x: 172, y: 146, yaw: 0, pitch: -0.56 },
        { n: 'Provetas', x: 280, y: 150, yaw: 0, pitch: -0.36 }
      ],
      // onde se pode soltar uma peça: a bancada inteira menos o fundo atrás do suporte das provetas e a pia,
      // de onde ela não daria para pegar de volta (a tábua do suporte e a cuba ficam na frente)
      DROPS: [{ z: Z, x0: 4, x1: 182, y0: 30, y1: 86 }, { z: Z, x0: 182, x1: 218, y0: 60, y1: 86 }, { z: Z, x0: 218, x1: 246, y0: 30, y1: 86 },
        { z: Z, x0: 246, x1: 310, y0: 48, y1: 86 }, { z: Z, x0: 310, x1: BL - 4, y0: 30, y1: 86 }],
      FOC: {},
      scene: scene, cam: cam, root3: root3, IT: IT, ST: ST,
      BAS: BAS, TORR: TORR, PROV: PROV, bits: bits,
      placa: { g: placaG, dry: plDry, heap: plHeap, heapM: plHeapM, wet: plWet, wetM: plWetM, water: plWater, waterM: plWaterM, turb: plTurb, turbM: plTurbM, res: plRes, resM: plResM },
      jet: jet, drops: drops, soilTex: soilTex, wetTex: wetTex, soilCol: soilCol,
      grains: grains, grM: grM, ring: ring, ringM: ringM,
      paint: function (m, id) { if (id && soilTex[id]) { m.map = soilTex[id]; m.needsUpdate = true; } },
      posOf: posOf, setPos: setPos, applySlots: applySlots, mats: MT
    };
  }
  root.EduSolosTatScene = buildTatScene;
})(this);
