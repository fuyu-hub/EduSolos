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
    // o punhado na mão: montinho orgânico irregular de solo com grânulos naturais
    const punM = soilM();
    const punG = grp(root3, 0, 0, -400);
    const punGeo = new T.SphereGeometry(1.85, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52);
    const pPos = punGeo.attributes.position;
    for (let i = 0; i < pPos.count; i++) {
      const vx = pPos.getX(i), vy = pPos.getY(i), vz = pPos.getZ(i);
      const a = Math.atan2(vz, vx), r = Math.hypot(vx, vz);
      const wave = 1 + 0.14 * Math.sin(a * 3 + 0.7) + 0.09 * Math.cos(a * 5 - 1.1) + 0.06 * Math.sin(r * 4.5 + a * 2);
      const h = Math.max(0, vy * 0.68 * (0.9 + 0.18 * Math.cos(vx * 2.1 - vz * 1.7)));
      pPos.setXYZ(i, vx * wave, h, vz * wave);
    }
    punGeo.computeVertexNormals();
    const punBase = new T.Mesh(punGeo, punM);
    punBase.castShadow = true; punBase.receiveShadow = true; punG.add(punBase);
    const punDisc = new T.Mesh(new T.CircleGeometry(1.82, 22), punM);
    punDisc.rotation.x = Math.PI / 2; punDisc.position.y = 0.02; punG.add(punDisc);
    for (let j = 0; j < 9; j++) {
      const ang = j * 2.399, rad = 0.55 + (j % 3) * 0.42;
      const sz = 0.18 + (j % 4) * 0.07;
      const gr = rock(punG, Math.cos(ang) * rad, Math.sin(ang) * rad, sz, punM);
      gr.position.y = Math.max(0.14, 1.05 - rad * 0.52);
    }
    punG.visible = false;
    item('punhado', 'punhado', punG, { name: 'Punhado de solo', drag: false, noDrop: true, mat: punM, home0: [0, 0, -400] });

    // ---- concha de inox curva compartilhada (models/recipientes.js)
    const conchaG = grp(root3, 112, 80, Z);
    const coM = soilM();
    const coSoil = root.EduSolosModels.recipientes.concha(
      { T: T, M: M, K: K, put: put }, conchaG, { scale: 0.78, soilMat: coM }
    ).soil;
    item('concha', 'concha', conchaG, {
      name: 'Concha', lip: 1.6, hw: 6, tilt: 1.05, load: null, home0: [112, 80, Z],
      show: function (sid) { coSoil.visible = !!this.load; if (this.load && sid) { coM.map = soilTex[sid]; coM.needsUpdate = true; } }
    });

    // ================================================= posto 2: placa de cerâmica, pia e pano
    // placa branca esmaltada, que se leva à pia; sobre ela, as camadas de cada uso
    const placaG = grp(root3, 156, 50, Z);
    const tileM = new T.MeshPhongMaterial({ color: MT.col('#faf9f5'), shininess: 135, specular: MT.col('#ffffff') });
    const tileBaseM = MT.lam('#cfc4b2');
    [[-10.4, -10.4], [10.4, -10.4], [-10.4, 10.4], [10.4, 10.4]].forEach(function (q) { cyl(placaG, q[0], q[1], 0, 0.9, 0.2, M.foot, 14); });
    function roundRectShape(w, h, r) {
      const s = new T.Shape(), hw = w / 2, hh = h / 2;
      s.moveTo(-hw + r, -hh); s.lineTo(hw - r, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + r);
      s.lineTo(hw, hh - r); s.quadraticCurveTo(hw, hh, hw - r, hh);
      s.lineTo(-hw + r, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - r);
      s.lineTo(-hw, -hh + r); s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
      return s;
    }
    const baseGeo = new T.ExtrudeGeometry(roundRectShape(23.8, 23.8, 0.5), { depth: 0.42, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.08, bevelSegments: 2 });
    baseGeo.rotateX(-Math.PI / 2);
    const baseMesh = new T.Mesh(baseGeo, tileBaseM);
    baseMesh.position.y = 0.22; put(placaG, baseMesh);
    const topGeo = new T.ExtrudeGeometry(roundRectShape(23.4, 23.4, 0.45), { depth: 0.34, bevelEnabled: true, bevelThickness: 0.10, bevelSize: 0.12, bevelSegments: 3 });
    topGeo.rotateX(-Math.PI / 2);
    const topMesh = new T.Mesh(topGeo, tileM);
    topMesh.position.y = 0.68; put(placaG, topMesh);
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
    // mesa traseira em inox conectada à cuba onde a torneira se apoia
    bx(pia, -16, -18.5, 0, 32, 5.5, 11, M.steel);
    cyl(pia, 0, -15.5, 11, 2.6, 0.6, M.steelDark, 20);
    cyl(pia, 0, 0, 0.85, 1.4, 0.15, M.steelDark, 18);
    cyl(pia, 0, -15.5, 11.4, 1.3, 10.8, M.chrome, 18);
    K.rod(pia, [0, -15.5, 22], [0, -7.5, 24.5], 1.0, M.chrome, 14);
    K.rod(pia, [0, -7.5, 24.5], [0, -5.5, 21.5], 0.9, M.chrome, 14);
    K.rod(pia, [0.9, -15.5, 18], [4.8, -15.5, 18], 0.6, M.chrome, 10);
    const jetM = new T.MeshLambertMaterial({ color: MT.col('#d5ecf7'), transparent: true, opacity: 0.55, depthWrite: false });
    const jet = cyl(pia, 0, -5.5, 2, 0.55, 19.4, jetM, 12);
    jet.visible = false;
    station('pia', pia, { name: 'Pia', anchor: [PX, PY - 5.5, Z + 16] });
    // pano de microfibra dobrado em 3 camadas macias com textura atoalhada e dobras arredondadas
    const panoG = grp(root3, 178, 80, Z);
    const panoCv = document.createElement('canvas'); panoCv.width = 128; panoCv.height = 128;
    const pCtx = panoCv.getContext('2d');
    pCtx.fillStyle = '#dce4ec'; pCtx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 4) {
      for (let x = 0; x < 128; x += 4) {
        pCtx.fillStyle = ((x + y) % 8 === 0) ? 'rgba(255,255,255,0.22)' : 'rgba(60,80,105,0.14)';
        pCtx.fillRect(x, y, 2, 2);
      }
    }
    pCtx.strokeStyle = 'rgba(255,255,255,0.35)'; pCtx.lineWidth = 2; pCtx.setLineDash([4, 3]);
    pCtx.strokeRect(5, 5, 118, 118);
    const panoTex = new T.CanvasTexture(panoCv); panoTex.encoding = T.sRGBEncoding;
    const panoM1 = new T.MeshLambertMaterial({ color: MT.col('#567ca6'), map: panoTex });
    const panoM2 = new T.MeshLambertMaterial({ color: MT.col('#668cb8'), map: panoTex });
    const panoM3 = new T.MeshLambertMaterial({ color: MT.col('#769cc9'), map: panoTex });
    function clothLayer(w, d, th, y0, mat, waveAmp) {
      const geo = new T.ExtrudeGeometry(roundRectShape(w, d, 0.7), { depth: th, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.18, bevelSegments: 3 });
      geo.rotateX(-Math.PI / 2);
      if (waveAmp) {
        const gp = geo.attributes.position;
        for (let i = 0; i < gp.count; i++) {
          const vx = gp.getX(i), vy = gp.getY(i), vz = gp.getZ(i);
          gp.setY(i, vy + waveAmp * Math.sin(vx * 0.55) * Math.cos(vz * 0.65));
        }
        geo.computeVertexNormals();
      }
      const m = new T.Mesh(geo, mat); m.position.y = y0; put(panoG, m); return m;
    }
    clothLayer(11.6, 7.6, 0.34, 0.14, panoM1, 0.03);
    clothLayer(11.2, 7.3, 0.32, 0.68, panoM2, 0.05);
    clothLayer(10.8, 7.0, 0.30, 1.22, panoM3, 0.07);
    K.cylY(panoG, -5.85, -3.55, 0.58, 0.44, 7.1, panoM2, 14);
    K.cylY(panoG, 5.65, -3.4, 1.08, 0.40, 6.8, panoM3, 14);
    item('pano', 'pano', panoG, { name: 'Pano', lip: 1.8, hw: 0, tilt: 0.3, home0: [178, 80, Z] });

    // pisseta de água destilada: frasco LDPE translúcido com água interna, tubo sifão, graduação mL e rótulo
    const pis = grp(root3, 136, 74, Z);
    const PB = new T.MeshPhongMaterial({ color: MT.col('#1f44b8'), shininess: 85, specular: MT.col('#8aa8ff') });
    const PBD = new T.MeshPhongMaterial({ color: MT.col('#173494'), shininess: 65 });
    const pisWaterM = new T.MeshPhongMaterial({ color: MT.col('#a8dcf5'), transparent: true, opacity: 0.52, shininess: 140, specular: MT.col('#ffffff'), depthWrite: false });
    const pisWaterTopM = new T.MeshPhongMaterial({ color: MT.col('#cceeff'), transparent: true, opacity: 0.65, shininess: 160, specular: MT.col('#ffffff'), depthWrite: false });
    const pisWater = cyl(pis, 0, 0, 0.35, 3.55, 8.2, pisWaterM, 28);
    pisWater.castShadow = false; pisWater.renderOrder = 1;
    const pisMen = new T.Mesh(new T.CircleGeometry(3.55, 28), pisWaterTopM);
    pisMen.rotation.x = -Math.PI / 2; pisMen.position.y = 8.56; pisMen.renderOrder = 2; pis.add(pisMen);
    // tubo sifão interno mergulhado na água até o fundo
    const dipC = new T.CatmullRomCurve3([new T.Vector3(0, 15.2, 0), new T.Vector3(0.05, 9.5, 0.05), new T.Vector3(0.45, 3.5, 0.35), new T.Vector3(1.4, 0.55, 0.9)]);
    const dipM = new T.MeshPhongMaterial({ color: MT.col('#e4eef5'), transparent: true, opacity: 0.62, shininess: 60 });
    const dipMesh = new T.Mesh(new T.TubeGeometry(dipC, 20, 0.24, 8), dipM);
    dipMesh.castShadow = false; dipMesh.renderOrder = 2; pis.add(dipMesh);
    // corpo translúcido do frasco (LDPE semitransparente)
    const pisBodyM = new T.MeshPhongMaterial({ color: MT.col('#f2f6fa'), transparent: true, opacity: 0.40, shininess: 95, specular: MT.col('#ffffff'), depthWrite: false, side: T.DoubleSide });
    const pisBody = lathe(pis, [
      [0.01, 0.12], [2.8, 0.12], [3.35, 0], [3.72, 0.32], [3.84, 1.05], [3.84, 11.4],
      [3.65, 12.6], [3.02, 13.6], [2.22, 14.2], [2.05, 14.45], [2.05, 15.1]
    ], pisBodyM, 0, 0, 0, 36);
    pisBody.castShadow = false; pisBody.renderOrder = 3;
    // impressão direta no frasco (fundo transparente): nome "ÁGUA DESTILADA / H2O" + escala de nível em mL
    const pisCv = document.createElement('canvas'); pisCv.width = 512; pisCv.height = 320;
    const qx = pisCv.getContext('2d');
    qx.clearRect(0, 0, 512, 320);
    // faixa frontal com nome e fórmula
    qx.fillStyle = '#193b9e'; qx.textAlign = 'center'; qx.textBaseline = 'middle';
    qx.font = 'bold 34px sans-serif'; qx.fillText('ÁGUA', 128, 92);
    qx.font = 'bold 28px sans-serif'; qx.fillText('DESTILADA', 128, 128);
    qx.strokeStyle = '#193b9e'; qx.lineWidth = 3;
    qx.beginPath(); qx.moveTo(46, 150); qx.lineTo(210, 150); qx.stroke();
    qx.font = 'bold 26px sans-serif'; qx.fillText('H₂O  ·  500 mL', 128, 178);
    // losango de segurança de laboratório
    qx.save(); qx.translate(128, 232); qx.rotate(Math.PI / 4);
    qx.strokeStyle = '#193b9e'; qx.lineWidth = 3; qx.strokeRect(-22, -22, 44, 44);
    qx.fillStyle = 'rgba(30,90,210,0.85)'; qx.fillRect(-20, -20, 20, 20);
    qx.fillStyle = 'rgba(215,50,40,0.85)'; qx.fillRect(0, -20, 20, 20);
    qx.fillStyle = 'rgba(235,190,30,0.85)'; qx.fillRect(0, 0, 20, 20);
    qx.fillStyle = 'rgba(255,255,255,0.9)'; qx.fillRect(-20, 0, 20, 20);
    qx.restore();
    // marcações graduadas de nível (100 a 500 mL) na lateral e verso
    [320, 440].forEach(function (cx) {
      qx.strokeStyle = '#193b9e'; qx.fillStyle = '#193b9e'; qx.textAlign = 'left'; qx.font = 'bold 17px sans-serif';
      qx.lineWidth = 2.5;
      qx.beginPath(); qx.moveTo(cx, 38); qx.lineTo(cx, 286); qx.stroke();
      for (let m = 1; m <= 10; m++) {
        const yy = 286 - m * 24;
        const major = (m % 2 === 0);
        qx.lineWidth = major ? 2.8 : 1.6;
        qx.beginPath(); qx.moveTo(cx, yy); qx.lineTo(cx + (major ? 26 : 14), yy); qx.stroke();
        if (major) qx.fillText((m * 50) + ' mL', cx + 30, yy + 1);
      }
    });
    const pisPrintTex = new T.CanvasTexture(pisCv); pisPrintTex.encoding = T.sRGBEncoding;
    const pisPrintM = new T.MeshBasicMaterial({ map: pisPrintTex, transparent: true, depthWrite: false, side: T.DoubleSide });
    const pisPrint = new T.Mesh(new T.CylinderGeometry(3.88, 3.88, 9.6, 36, 1, true), pisPrintM);
    pisPrint.position.set(0, 6.2, 0); pisPrint.renderOrder = 4; pis.add(pisPrint);
    // tampa de rosca azul com frisos verticais + bico curvo afilado
    cyl(pis, 0, 0, 14.85, 2.42, 2.35, PB, 24);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2;
      const rib = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 2.0, 6), PBD);
      rib.position.set(Math.cos(a) * 2.43, 16.02, Math.sin(a) * 2.43); pis.add(rib);
    }
    cyl(pis, 0, 0, 17.2, 1.65, 0.55, PB, 20);
    const nz = new T.CatmullRomCurve3([[0, 0, 17.4], [0, 0, 21.2], [0.4, 0, 22.8], [1.8, 0, 23.9], [4.4, 0, 24.3], [7.2, 0, 24.0]].map(function (q) { return new T.Vector3(q[0], q[2], q[1]); }));
    put(pis, new T.Mesh(new T.TubeGeometry(nz, 28, 0.40, 10), PB));
    const nzTip = new T.Mesh(new T.ConeGeometry(0.40, 1.1, 10), PB);
    nzTip.rotation.z = -Math.PI / 2 - 0.12; nzTip.position.set(7.65, 23.92, 0); put(pis, nzTip);
    const drops = [], dropG = new T.SphereGeometry(0.45, 8, 6), dropM = MT.lam('#9fd3ef');
    for (let i = 0; i < 8; i++) { const d = new T.Mesh(dropG, dropM); d.visible = false; scene.add(d); drops.push(d); }
    item('pisseta', 'pisseta', pis, { name: 'Pisseta', lip: 24, hw: 7.2, tilt: 0.9, home0: [136, 74, Z] });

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
      // onde se pode soltar uma peça: a bancada inteira menos o fundo atrás do suporte das provetas e a pia,
      // de onde ela não daria para pegar de volta (a tábua do suporte e a cuba ficam na frente)
      DROPS: [{ z: Z, x0: 4, x1: 182, y0: 30, y1: 86 }, { z: Z, x0: 182, x1: 218, y0: 60, y1: 86 }, { z: Z, x0: 218, x1: 246, y0: 30, y1: 86 },
        { z: Z, x0: 246, x1: 310, y0: 48, y1: 86 }, { z: Z, x0: 310, x1: BL - 4, y0: 30, y1: 86 }],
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
