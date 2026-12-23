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
    function soilM(id) { return new T.MeshStandardMaterial({ color: MT.col('#ffffff'), map: soilTex[id || SOILS[0].id], bumpMap: MT.tex.soilBump, bumpScale: 0.85, roughness: 0.93, metalness: 0.02 }); }
    function soilCol(id) { const s = SOILS.filter(function (q) { return q.id === id; })[0]; return MT.col(s ? s.cor : '#a07050'); }

    const root3 = new T.Group();
    scene.add(root3);
    // sala comum (engine/labroom.js): o laboratório inteiro em volta do balcão; sem ela, a sala própria de antes
    const LR = opt.B && opt.labOpt && root.EduSolosLabRoom ? root.EduSolosLabRoom({ T: T, P: P, M: M, MT: MT, kit: K, B: opt.B, labOpt: opt.labOpt, active: ['tat'], c: 860, front: 940 }) : null;
    if (LR) { root3.add(LR.g); LR.env(scene, cam); LR.walk.mark(-2, 0, BL + 2, 94); }
    const room = LR ? LR.room : P.room(root3, ROOM, { windows: [[0, 128, 154, 236], [190, 318, 154, 236]], lamps: { xs: [60, 200, 330], ys: [60, 170] } });
    if (!LR) P.bench(root3, BL, Z, { pillars: [0, 160, 320] });

    const IT = {}, ST = {};
    // poses na mão centralizadas em engine/poses.js
    function item(id, kind, g, o) {
      const hd = root.EduSolosPoses ? root.EduSolosPoses.get(kind) : [];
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

    // ================================================= posto 1: bacias com amostras + potinho de torrões/grãos na frente
    const BAS = [], TORR = [], POTS = [];
    const potPorcM = new T.MeshPhongMaterial({ color: MT.col('#f6f4ee'), shininess: 95, specular: MT.col('#ffffff') });
    const TPOS = [[-2.0, -1.1, 1.55], [2.1, -0.5, 1.65], [-0.1, 2.0, 1.45]];
    L.forEach(function (k, i) {
      const x = 24 + i * 32, y = 44, py = 69;
      const g = grp(root3, x, y, Z);
      root.EduSolosModels.recipientes.bacia({ M: M, lathe: lathe }, g, { scale: 0.72, segs: 52 });
      const m = soilM();
      const heap = lathe(g, [[0.01, 0.45], [8.2, 0.45], [10.8, 3.6], [9.5, 4.4], [5.4, 5.05], [0.01, 5.25]], m, 0, 0, 0, 40);

      // potinho dedicado na frente da amostra: guarda torrões (silte/argila) ou grãos soltos (areia)
      const potG = grp(root3, x, py, Z);
      lathe(potG, [
        [0.01, 0], [4.5, 0], [5.4, 0.45], [6.2, 2.2], [5.95, 2.45], [5.55, 2.25], [4.75, 0.65], [0.01, 0.55]
      ], potPorcM, 0, 0, 0, 32);

      // montinho de grãos soltos para solo arenoso (sem torrões)
      const sandM = soilM();
      const sandG = new T.Group();
      lathe(sandG, [[0.01, 0.55], [4.4, 0.55], [4.6, 1.25], [2.8, 1.95], [0.01, 2.25]], sandM, 0, 0, 0, 26);
      for (let gIdx = 0; gIdx < 10; gIdx++) {
        const ang = gIdx * 2.399, rad = 1.1 + (gIdx % 3) * 1.1;
        const gr = rock(sandG, Math.cos(ang) * rad, Math.sin(ang) * rad, 0.28 + (gIdx % 3) * 0.08, sandM);
        gr.position.y = Math.max(0.95, 2.05 - rad * 0.28);
      }
      sandG.visible = false;
      potG.add(sandG);

      // torrões secos separados dentro do potinho (silte e argila)
      const tors = [];
      TPOS.forEach(function (q, j) {
        const tm = soilM();
        const tr = rock(potG, q[0], q[1], q[2], tm); tr.position.y = 0.95 + q[2] * 0.42;
        tr.userData.st = 'tor:' + k + ':' + j;
        const gl = outline(tr);
        const t = { k: k, j: j, m: tr, mat: tm, glow: gl, home: tr.position.clone(), parent: potG, broken: false };
        tors.push(t); TORR.push(t);
        station('tor:' + k + ':' + j, tr, { name: 'Torrão seco da amostra ' + k, letter: k, tor: t, anchor: [x + q[0], py + q[1], Z + 3.2] });
      });

      tag(root3, x, 79.5, Z + 0.2, k, 6).rotation.x = -1.2;
      POTS.push({ k: k, g: potG, sandG: sandG, sandM: sandM, tors: tors });
      station('pot:' + k, potG, { name: 'Pote de torrões / grãos ' + k, letter: k, anchor: [x, py, Z + 3.0] });
      BAS.push({ k: k, g: g, m: m, heap: heap, tors: tors, pot: POTS[POTS.length - 1] });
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
    // o punhado na mão: montinho orgânico irregular de solo com grânulos naturais (modelo canônico REC.punhado)
    const punM = soilM();
    const punG = grp(root3, 0, 0, -400);
    root.EduSolosModels.recipientes.punhado({ T: T, rock: rock }, punG, { soilMat: punM });
    punG.visible = false;
    item('punhado', 'punhado', punG, { name: 'Punhado de solo', drag: false, noDrop: true, mat: punM, home0: [0, 0, -400] });

    // ---- concha de inox curva compartilhada (models/recipientes.js)
    const conchaG = grp(root3, 112, 78, Z);
    conchaG.rotation.y = Math.PI / 2;
    const coM = soilM();
    const coSoil = root.EduSolosModels.recipientes.concha(
      { T: T, M: M, K: K, put: put }, conchaG, { scale: 0.78, soilMat: coM }
    ).soil;
    item('concha', 'concha', conchaG, {
      name: 'Concha', lip: 1.6, hw: 6, tilt: 1.05, load: null, home0: [112, 78, Z], restRot: [0, Math.PI / 2, 0],
      show: function (sid) { coSoil.visible = !!this.load; if (this.load && sid) { coM.map = soilTex[sid]; coM.needsUpdate = true; } }
    });

    // ================================================= posto 2: placa de cerâmica, pia e pano
    // placa branca esmaltada (modelo canônico REC.placaCeramica); sobre ela, as camadas de cada uso
    const placaG = grp(root3, 156, 50, Z);
    const _placa = root.EduSolosModels.recipientes.placaCeramica({ T: T, M: M, MT: MT, cyl: cyl, put: put }, placaG);
    const PZ = _placa.topZ;
    // Geometria orgânica irregular para solo espalhado e pasta na placa cerâmica (sem disco geométrico perfeito)
    function makeIrregularPlateSoil(h, sSeed) {
      const geo = new T.CylinderGeometry(1, 1.06, h, 36, 3);
      geo.translate(0, h * 0.5, 0);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const r = Math.hypot(x, z);
        const ang = Math.atan2(z, x);
        const lobe = 1.0 + 0.17 * Math.sin(ang * 3 + sSeed) + 0.11 * Math.cos(ang * 5 - sSeed * 1.4) + 0.06 * Math.sin(ang * 7 + sSeed * 0.7);
        pos.setX(i, x * lobe);
        pos.setZ(i, z * lobe);
        if (y > h * 0.2) {
          const dome = Math.max(0.15, 1 - 0.55 * r * r);
          const bump = 0.28 * h * (Math.sin(x * 5.2 + z * 3.8 + sSeed) * Math.cos(x * 3.1 - z * 6.4));
          pos.setY(i, Math.max(0.05, y * (0.65 + 0.75 * dome) + bump));
        }
      }
      geo.computeVertexNormals();
      return geo;
    }
    const plDry = new T.Mesh(makeIrregularPlateSoil(0.55, 1.1), soilM()); plDry.position.y = PZ; plDry.visible = false; put(placaG, plDry);
    const plHeapM = soilM();
    const plHeap = new T.Mesh(makeIrregularPlateSoil(2.15, 2.3), plHeapM); plHeap.scale.set(4.5, 1, 4.1); plHeap.position.y = PZ; plHeap.visible = false; put(placaG, plHeap);
    const plWetM = new T.MeshPhongMaterial({ color: MT.col('#ffffff'), map: soilTex[SOILS[0].id], shininess: 10, specular: MT.col('#000000') });
    const plWet = new T.Mesh(makeIrregularPlateSoil(0.65, 3.7), plWetM); plWet.position.y = PZ; plWet.visible = false; put(placaG, plWet);
    const plWaterM = new T.MeshPhongMaterial({ color: MT.col('#d5ecf7'), transparent: true, opacity: 0.55, shininess: 120, specular: MT.col('#ffffff'), depthWrite: false });
    const plWater = new T.Mesh(new T.CylinderGeometry(1, 1, 0.3, 32).translate(0, 0.15, 0), plWaterM); plWater.position.y = PZ + 0.02; plWater.visible = false; placaG.add(plWater);
    const plTurbM = new T.MeshLambertMaterial({ color: MT.col('#a07050'), transparent: true, opacity: 0, depthWrite: false });
    const plTurb = new T.Mesh(new T.RingGeometry(3.4, 7.5, 40), plTurbM); plTurb.rotation.x = -Math.PI / 2; plTurb.position.y = PZ + 0.34; plTurb.visible = false; placaG.add(plTurb);
    const plResM = new T.MeshLambertMaterial({ color: MT.col('#9c5b3f'), transparent: true, opacity: 0.5, depthWrite: false });
    const plRes = new T.Mesh(new T.CircleGeometry(8.5, 30), plResM); plRes.rotation.x = -Math.PI / 2; plRes.position.y = PZ + 0.03; plRes.visible = false; placaG.add(plRes);
    item('placa', 'placa', placaG, { name: 'Placa de cerâmica', lip: 3, hw: 0, tilt: 0.9, home0: [156, 50, Z] });

    // pia de apoio em inox com a torneira (modelo canônico models/ensaios-prep.js)
    const PX = 208, PY = 42;
    const pia = grp(root3, PX, PY, Z);
    const _pia = root.EduSolosModels.prep.piaTorneira({ T: T, M: M, MT: MT, K: K, bx: bx, cyl: cyl }, pia, { jetVisible: false });
    const jet = _pia.jet;
    station('pia', pia, { name: 'Pia', anchor: [PX, PY - 2.8, Z + 16] });
    // pano de microfibra dobrado em 3 camadas (modelo canônico REC.panoDobrado)
    const panoG = grp(root3, 178, 80, Z);
    root.EduSolosModels.recipientes.panoDobrado({ T: T, MT: MT, K: K, put: put }, panoG);
    item('pano', 'pano', panoG, { name: 'Pano', lip: 1.8, hw: 0, tilt: 0.3, home0: [178, 80, Z] });

    // pisseta de água destilada (modelo canônico REC.pisseta)
    const pis = grp(root3, 136, 74, Z);
    const _pis = root.EduSolosModels.recipientes.pisseta({ T: T, MT: MT, put: put }, pis);
    const drops = [], dropG = new T.SphereGeometry(0.45, 8, 6), dropM = MT.lam('#9fd3ef');
    for (let i = 0; i < 8; i++) { const d = new T.Mesh(dropG, dropM); d.visible = false; scene.add(d); drops.push(d); }
    item('pisseta', 'pisseta', pis, { name: 'Pisseta', lip: 24, hw: 7.2, tilt: 0.9, home0: [136, 74, Z], sockets: _pis.sockets, holdOffset: [17, -23, -44], holdRot: [0.06, -0.3, 0] });

    // ================================================= posto 3: provetas de 250 mL com 200 mL de água
    const PROV = [];
    const rack = new T.Group(); root3.add(rack);
    root.EduSolosModels.prep.suporteProvetas({ T: T, M: M, MT: MT, K: K, bx: bx, cyl: cyl }, rack, { Z: Z });
    const RS = [];
    L.forEach(function (k, i) {
      const x = 262 + i * 16, y = 34;
      RS.push([x, y, Z + 1.6]);
      const g = grp(root3, x, y, Z + 1.6);
      // base hexagonal chanfrada de vidro + colar de transição
      cyl(g, 0, 0, 0, 3.65, 0.65, M.glassEdge, 6);
      cyl(g, 0, 0, 0.65, 2.75, 0.45, M.glassEdge, 24, 3.25);
      const H = 32, R = 2.4, wH = 25;
      const wM = new T.MeshPhongMaterial({ color: MT.col('#bfe6f8'), transparent: true, opacity: 0.46, shininess: 140, specular: MT.col('#ffffff'), depthWrite: false });
      const wMesh = cyl(g, 0, 0, 1.05, R * 0.91, wH, wM, 24); wMesh.castShadow = false; wMesh.renderOrder = 1;
      const menR = new T.Mesh(new T.TorusGeometry(R * 0.88, 0.08, 8, 24), new T.MeshPhongMaterial({ color: MT.col('#e2f5ff'), transparent: true, opacity: 0.7, shininess: 160, depthWrite: false }));
      menR.rotation.x = Math.PI / 2; menR.position.y = 1.05 + wH; menR.renderOrder = 2; g.add(menR);
      const turbM = new T.MeshLambertMaterial({ color: MT.col('#a07050'), transparent: true, opacity: 0, depthWrite: false });
      const tMesh = cyl(g, 0, 0, 1.1, R * 0.89, wH - 0.1, turbM, 24); tMesh.castShadow = false; tMesh.renderOrder = 2;
      // faixa inferior mais densa de suspensão (mostra o clareamento gradual de cima para baixo)
      const turbLowM = new T.MeshLambertMaterial({ color: MT.col('#8e6042'), transparent: true, opacity: 0, depthWrite: false });
      const turbLow = cyl(g, 0, 0, 1.1, R * 0.885, wH * 0.48, turbLowM, 24); turbLow.castShadow = false; turbLow.renderOrder = 2;
      const sedM = soilM();
      const sed = cyl(g, 0, 0, 1.05, R * 0.89, 1, sedM, 24);
      sed.visible = false;
      // segunda camada decantada (fração mais fina de silte/argila que assenta sobre a base)
      const sedTopM = soilM();
      const sedTop = cyl(g, 0, 0, 2.05, R * 0.885, 1, sedTopM, 24);
      sedTop.visible = false;
      const glass = cyl(g, 0, 0, 0.95, R, H, M.glass, 28, null, true);
      glass.castShadow = false; glass.renderOrder = 3;
      // borda superior virada com bico vertedor
      const rimT = new T.Mesh(new T.TorusGeometry(R + 0.12, 0.22, 10, 28), M.glassEdge); rimT.rotation.x = Math.PI / 2; rimT.position.y = H + 1.05; g.add(rimT);
      // escala graduada impressa em vidro (50 a 250 mL) + selo da amostra
      const proCv = document.createElement('canvas'); proCv.width = 256; proCv.height = 512;
      const pc = proCv.getContext('2d');
      pc.clearRect(0, 0, 256, 512);
      pc.strokeStyle = '#183668'; pc.fillStyle = '#183668';
      pc.font = 'bold 20px sans-serif'; pc.textAlign = 'center';
      pc.fillText('250 mL', 128, 34);
      pc.font = '14px sans-serif'; pc.fillText('±2 mL · 20°C', 128, 54);
      pc.lineWidth = 2;
      pc.beginPath(); pc.moveTo(96, 86); pc.lineTo(96, 476); pc.stroke();
      pc.textAlign = 'left'; pc.font = 'bold 16px sans-serif';
      for (let m = 1; m <= 25; m++) {
        const yy = 476 - m * 15.4;
        const major = (m % 5 === 0);
        pc.lineWidth = major ? 2.6 : 1.4;
        pc.beginPath(); pc.moveTo(96, yy); pc.lineTo(96 + (major ? 36 : 18), yy); pc.stroke();
        if (major) pc.fillText(String(m * 10), 138, yy + 5);
      }
      const proTex = new T.CanvasTexture(proCv); proTex.encoding = T.sRGBEncoding;
      const proScaleM = new T.MeshBasicMaterial({ map: proTex, transparent: true, depthWrite: false, side: T.DoubleSide });
      const proScale = new T.Mesh(new T.CylinderGeometry(R + 0.04, R + 0.04, H - 2.5, 28, 1, true, -0.95, 1.9), proScaleM);
      proScale.position.y = H / 2 + 1.0; proScale.renderOrder = 4; g.add(proScale);
      const stop = cyl(g, 0, 0, H + 1.05, R * 0.9, 2, M.rubber, 18, R * 1.05);
      stop.visible = false;
      const lb = new T.MeshLambertMaterial({ map: MT.plateTex([k], { w: 96, h: 96, bg: '#fffdf4', fg: '#14213d' }) });
      const lab = new T.Mesh(new T.CylinderGeometry(R + 0.05, R + 0.05, 2.6, 16, 1, true, Math.PI - 0.65, 1.3), lb); lab.position.y = H - 3.0; g.add(lab);
      PROV.push({ k: k, g: g, turbM: turbM, turbLow: turbLow, turbLowM: turbLowM, sed: sed, sedM: sedM, sedTop: sedTop, sedTopM: sedTopM, stop: stop, H: H, wH: wH });
      item('pro:' + k, 'proveta', g, { name: 'Proveta ' + k, letter: k, lip: H + 1, hw: 0, tilt: 1.4, home0: [x, y, Z + 1.6], holdOffset: [16, -25, -45] });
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
        if (b.pot) {
          b.pot.sandM.map = soilTex[id]; b.pot.sandM.needsUpdate = true;
          b.pot.sandG.visible = id === 'arenoso';
        }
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
        if (p.turbLowM) { p.turbLowM.color.copy(soilCol(id)).multiplyScalar(0.82); p.turbLowM.opacity = 0; }
        if (p.sedTopM) { p.sedTopM.map = soilTex[id]; p.sedTopM.color.set('#ffffff').lerp(soilCol(id), 0.25); p.sedTopM.needsUpdate = true; p.sedTop.visible = false; }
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
      // bancada completa (usa a largura real de LR.benches.frente — 450 cm); obstáculos (pia, suporte, estufa fixa) são bloqueados via collectObstacles
      DROPS: [{ z: Z, x0: 4, x1: (LR && LR.benches && LR.benches.frente ? LR.benches.frente.x1 - 4 : BL - 4), y0: 6, y1: 86 }].concat(
        (LR && LR.benches && LR.benches.esquerda)
          ? [{ z: LR.benches.esquerda.z, x0: LR.benches.esquerda.x0 + 4, x1: LR.benches.esquerda.x1 - 4, y0: LR.benches.esquerda.y0 + 4, y1: LR.benches.esquerda.y1 - 4 }]
          : []
      ),
      FOC: {},
      scene: scene, cam: cam, root3: root3, IT: IT, ST: ST,
      BAS: BAS, TORR: TORR, POTS: POTS, PROV: PROV, bits: bits,
      placa: { g: placaG, dry: plDry, heap: plHeap, heapM: plHeapM, wet: plWet, wetM: plWetM, water: plWater, waterM: plWaterM, turb: plTurb, turbM: plTurbM, res: plRes, resM: plResM },
      jet: jet, drops: drops, soilTex: soilTex, wetTex: wetTex, soilCol: soilCol,
      grains: grains, grM: grM, ring: ring, ringM: ringM,
      paint: function (m, id) { if (id && soilTex[id]) { m.map = soilTex[id]; m.needsUpdate = true; } },
      posOf: posOf, setPos: setPos, applySlots: applySlots, mats: MT
    };
  }
  root.EduSolosTatScene = buildTatScene;
})(this);
