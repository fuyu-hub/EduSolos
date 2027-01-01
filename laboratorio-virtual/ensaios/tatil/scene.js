// Ensaio 2 do EduSolos, Identificação tátil-visual: a cena 3D (bancada, objetos IT e estações ST).
// Três amostras cegas (A, B e C) de solos contrastantes: arenoso, siltoso e argiloso, em ordem sorteada.
// Bancada em três postos, como o Samuel desenhou (19/12/2026): as bacias com as amostras e os torrões;
// as cápsulas de solo, com a pisseta, a espátula e a placa; e as provetas. A placa se lava no tanque da sala.
// A sala, a luz e a bancada vêm de engine/models.js; os materiais, de engine/mats.js; os solos, de engine/soil.js.
// Coordenadas do mundo (x, y, z) em cm: x ao longo da bancada, y em profundidade (0 = parede), z para cima.
// Three.js usa (x, z, y).
(function (root) {
  function buildTatScene(opt) {
    const L0 = root.EduSolosSystems.labScene(opt, { active: ['tat'], BL: 330, shadow: { left: -260, right: 260, top: 200, bottom: -200, near: 100, far: 2600 }, pillars: [0, 160, 320] });
    const T = L0.T, K = L0.K, MT = L0.MT, M = L0.M, P = L0.P, Z = L0.Z, BL = L0.BL, LR = L0.LR, scene = L0.scene, cam = L0.cam, root3 = L0.root3;
    const IT = L0.IT, ST = L0.ST, item = L0.item, posOf = L0.posOf, setPos = L0.setPos;
    const SOILS = opt.soils;
    const L = ['A', 'B', 'C'];

    const canvasTex = P.canvasTex;
    const put = P.put, bx = P.bx, cyl = P.cyl, lathe = P.lathe, label = P.label, rock = P.rock;
    function grp(p, x, y, z) { return K.pivot(p, x, y, z); }

    // ---- textura de cada solo: areia com grãos grandes e claros, silte fosco e fino, argila lisa e uniforme
    let seed = 23;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    const GRAIN = { arenoso: [900, 1.6, 3.4, 0.55], siltoso: [700, 0.6, 1.3, 0.3], argiloso: [260, 0.4, 0.9, 0.16] };
    const soilTex = {};
    SOILS.forEach(function (s) {
      const gq = GRAIN[s.id] || GRAIN.siltoso;
      function draw() {
        return canvasTex(256, 256, function (g, w, h) {
          g.fillStyle = s.cor; g.fillRect(0, 0, w, h);
          for (let i = 0; i < gq[0]; i++) {
            const r = gq[1] + rnd() * (gq[2] - gq[1]);
            g.fillStyle = rnd() < 0.5 ? 'rgba(255,240,210,' + gq[3] + ')' : 'rgba(60,30,15,' + gq[3] + ')';
            g.beginPath(); g.ellipse(rnd() * w, rnd() * h, r, r * (0.6 + rnd() * 0.4), rnd() * 3, 0, 6.2832); g.fill();
          }
        });
      }
      soilTex[s.id] = draw(); soilTex[s.id].wrapS = soilTex[s.id].wrapT = T.RepeatWrapping;
    });
    function soilM(id) { return new T.MeshStandardMaterial({ color: MT.col('#ffffff'), map: soilTex[id || SOILS[0].id], bumpMap: MT.tex.soilBump, bumpScale: 0.85, roughness: 0.93, metalness: 0.02 }); }
    function soilCol(id) { const s = SOILS.filter(function (q) { return q.id === id; })[0]; return MT.col(s ? s.cor : '#a07050'); }


    function station(id, g, x) { return L0.station(id, g, [], x); }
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
    // a pitada de grãos soltos, no lugar do torrão, quando o solo não forma torrão
    const pitM = soilM(), pitG = new T.Group(); root.EduSolosModels.recipientes.punhado({ T: T, rock: rock }, pitG, { soilMat: pitM }); pitG.scale.setScalar(0.62); pitG.position.y = -0.5; torG.add(pitG);
    torG.visible = false;
    item('torrao', 'torrao', torG, { name: 'Torrão seco', drag: false, noDrop: true, mesh: torMesh, pitada: pitG, pitM: pitM, home0: [0, 0, -400] });
    // o punhado na mão: montinho orgânico irregular de solo com grânulos naturais (modelo canônico REC.punhado)
    const punM = soilM();
    const punG = grp(root3, 0, 0, -400);
    const monte = new T.Group(); punG.add(monte); root.EduSolosModels.recipientes.punhado({ T: T, rock: rock }, monte, { soilMat: punM });
    punG.visible = false;
    item('punhado', 'punhado', punG, { name: 'Punhado de solo', drag: false, noDrop: true, mat: punM, monte: monte, home0: [0, 0, -400] });

    // ---- concha de inox curva compartilhada (models/recipientes.js)
    const conchaG = grp(root3, 236, 76, Z);
    conchaG.rotation.y = Math.PI / 2;
    const coM = soilM();
    const coSoil = root.EduSolosModels.recipientes.concha(
      { T: T, M: M, K: K, put: put }, conchaG, { scale: 0.78, soilMat: coM }
    ).soil;
    item('concha', 'concha', conchaG, {
      name: 'Concha', lip: 1.6, hw: 6, tilt: 1.05, load: null, home0: [236, 76, Z], restRot: [0, Math.PI / 2, 0],
      show: function (sid) { root.EduSolosSystems.scoopLoad(coSoil, this.load ? 1 : 0); if (this.load && sid) { coM.map = soilTex[sid]; coM.needsUpdate = true; } }
    });

    // ================================================= posto 2: três cápsulas de solo, pisseta e pia
    const CAPS = L.map(function (k, i) {
      const x = 134 + i * 13, y = 46, g = grp(root3, x, y, Z), m = soilM(), solo = root.EduSolosModels.recipientes.capsulaNumerada({ T: T, M: M, MT: MT, lathe: lathe }, g, { label: k, soilMat: m }).soil;
      solo.visible = true; solo.scale.y = 1.1; const agM = new T.MeshPhongMaterial({ color: MT.col('#b4dff5'), transparent: true, opacity: 0.55, shininess: 140, depthWrite: false }), agua = new T.Mesh(new T.CircleGeometry(2.75, 32).rotateX(-Math.PI / 2), agM); agua.visible = false; agua.renderOrder = 2; agua.userData.ns = true; g.add(agua);
      station('cap:' + k, g, { name: 'Cápsula com a amostra ' + k, letter: k, lip: 3.85, anchor: [x, y, Z + 4] });
      return { k: k, g: g, m: m, solo: solo, agua: agua };
    });
    // espátula, com a porção de pasta na ponta, e a placa branca, com uma faixa para o rastro de cada amostra
    const espG = grp(root3, 150, 72, Z); root.EduSolosModels.recipientes.espatula({ T: T, M: M, put: put }, espG, { scale: 1 }).position.y = 0.14;
    const espM = soilM(), espSolo = new T.Mesh(new T.SphereGeometry(1, 18, 12), espM); espSolo.scale.set(1.7, 0.5, 0.95); espSolo.position.set(-6.6, 1.0, 0); espSolo.visible = false; espG.add(espSolo);
    item('esp', 'esp', espG, { name: 'Espátula', lip: 0.5, hw: -6, home0: [150, 72, Z], snd: 'concha', inC: null, carga: null, solo: espSolo, mat: espM });
    const placaG = grp(root3, 196, 48, Z), PZ = root.EduSolosModels.recipientes.placaCeramica({ T: T, M: M, MT: MT, cyl: cyl, put: put }, placaG).topZ, FAIXA = [-7.2, 0, 7.2], COMP = 17;
    const RASTRO = L.map(function (k, i) {
      const rg = new T.Group(); rg.position.set(FAIXA[i], PZ, 1); placaG.add(rg);
      const lt = label(placaG, FAIXA[i] - 1.1, -9.9, PZ + 0.02, 2.2, 1.65, MT.plateTex([k], { w: 96, h: 72, bg: '#faf9f5', fg: '#14213d' })); lt.rotation.x = -Math.PI / 2; lt.position.set(FAIXA[i], PZ + 0.02, -9.6);
      return Object.assign({ k: k, x: FAIXA[i] }, root.EduSolosModels.recipientes.rastro({ T: T }, rg, { w: 5.4, l: COMP }));
    });
    item('placa', 'placa', placaG, { name: 'Placa de cerâmica', lip: 2, hw: 11.7, home0: [196, 48, Z] });

    const TQ = root.EduSolosSystems.tanque(L0, true, MT.col('#9a6a48'));
    // pisseta de água destilada (modelo canônico REC.pisseta)
    const pis = grp(root3, 112, 48, Z);
    const _pis = root.EduSolosModels.recipientes.pisseta({ T: T, MT: MT, put: put }, pis);
    const drops = [], dropG = new T.SphereGeometry(0.45, 8, 6), dropM = MT.lam('#9fd3ef');
    for (let i = 0; i < 8; i++) { const d = new T.Mesh(dropG, dropM); d.visible = false; scene.add(d); drops.push(d); }
    item('pisseta', 'pisseta', pis, { name: 'Pisseta', lip: 24, hw: 7.2, tilt: 0.9, home0: [112, 48, Z], sockets: _pis.sockets, holdOffset: [17, -23, -44], holdRot: [0.06, -0.3, 0] });

    // ================================================= posto 3: provetas de 250 mL com 200 mL de água
    const PROV = [];
    const rack = new T.Group(); root3.add(rack);
    root.EduSolosModels.prep.suporteProvetas({ T: T, M: M, MT: MT, K: K, bx: bx, cyl: cyl }, rack, { Z: Z });
    const RS = [];
    L.forEach(function (k, i) {
      const x = 262 + i * 16, y = 34;
      RS.push([x, y, Z + 2.26]);
      const g = grp(root3, x, y, Z + 2.26);   // em cima do apoio de borracha do suporte
      // o vidro e a graduação são os mesmos de toda proveta do laboratório; 200 cm³ dão wH de água
      const H = 32, R = 2.4, wH = 25; root.EduSolosModels.sedimentacao.corpoProveta({ T: T }, g, { R: R * 0.925, H: H + 1.05, y0: 1.05, vcm: 200 / wH, pe: [3.3, 3.65, 0.65] });
      const wM = new T.MeshPhongMaterial({ color: MT.col('#bfe6f8'), transparent: true, opacity: 0.46, shininess: 140, specular: MT.col('#ffffff'), depthWrite: false });
      const wMesh = cyl(g, 0, 0, 1.05, R * 0.91, wH, wM, 24); wMesh.castShadow = false; wMesh.renderOrder = 1;
      const menR = new T.Mesh(new T.TorusGeometry(R * 0.88, 0.08, 8, 24), new T.MeshPhongMaterial({ color: MT.col('#e2f5ff'), transparent: true, opacity: 0.7, shininess: 160, depthWrite: false }));
      menR.rotation.x = Math.PI / 2; menR.position.y = 1.05 + wH; menR.renderOrder = 2; g.add(menR);
      // suspensão: um cilindro em faixas, cada anel com a sua opacidade (a água clareia de cima para baixo)
      const FX = 26;
      const turbM = new T.MeshLambertMaterial({ color: MT.col('#a07050'), vertexColors: true, transparent: true, depthWrite: false });
      const tGeo = new T.CylinderGeometry(R * 0.875, R * 0.875, wH - 0.1, 24, FX, true);
      tGeo.setAttribute('color', new T.BufferAttribute(new Float32Array(tGeo.attributes.position.count * 4), 4));
      const tMesh = new T.Mesh(tGeo, turbM); tMesh.position.y = 1.1 + (wH - 0.1) / 2; tMesh.renderOrder = 2; tMesh.castShadow = false; g.add(tMesh);
      // conc(profundidade em cm) de 0 a 1
      // solo: altura do que já está no fundo; ali não há suspensão, para as duas malhas não brigarem pelo mesmo lugar
      const setTurb = function (conc, solo) {
        const p = tGeo.attributes.position, c = tGeo.attributes.color, topo = (wH - 0.1) / 2;
        for (let v = 0; v < p.count; v++) { const y = p.getY(v); c.setXYZW(v, 1, 1, 1, y + topo < (solo || 0) - 0.35 ? 0 : 0.9 * conc(topo - y)); }
        c.needsUpdate = true;
      };
      const sedM = soilM();
      const sed = cyl(g, 0, 0, 1.05, R * 0.9, 1, sedM, 32);
      sed.visible = false;
      // segunda camada decantada (fração mais fina de silte/argila que assenta sobre a base)
      const sedTopM = soilM();
      const sedTop = cyl(g, 0, 0, 2.05, R * 0.9, 1, sedTopM, 32);
      sedTop.visible = false;
      const stop = cyl(g, 0, 0, H + 1.05, R * 0.9, 2, M.rubber, 18, R * 1.05);
      stop.visible = false;
      const lb = new T.MeshLambertMaterial({ map: MT.plateTex([k], { w: 96, h: 96, bg: '#fffdf4', fg: '#14213d' }) });
      const lab = new T.Mesh(new T.CylinderGeometry(R + 0.05, R + 0.05, 2.6, 16, 1, true, Math.PI - 0.65, 1.3), lb); lab.position.y = H - 3.0; g.add(lab);
      PROV.push({ k: k, g: g, turbM: turbM, setTurb: setTurb, sed: sed, sedM: sedM, sedTop: sedTop, sedTopM: sedTopM, stop: stop, H: H, wH: wH });
      item('pro:' + k, 'proveta', g, { name: 'Proveta ' + k, letter: k, lip: H + 1, hw: 0, tilt: 1.4, home0: [x, y, Z + 2.26], holdOffset: [16, -25, -45] });
    });
    station('suporte', rack, { name: 'Suporte das provetas', anchor: [276, 34, Z + 2] });
    const cad = grp(root3, 318, 74, Z);
    K.caderno(cad, 0, 0, 0);
    station('caderno', cad, { name: 'Caderno', anchor: [318, 74, Z + 2] });

    // ---- grãos caindo (cápsula para a mão, concha para a proveta e entre os dedos)
    const grM = soilM(), grains = root.EduSolosSystems.soilGrains(L0, 14, 0.45, grM);
    root3.traverse(function (m) { if (m.isMesh) m.receiveShadow = true; });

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
      CAPS.forEach(function (c) { c.m.map = soilTex[slots[c.k]]; c.m.needsUpdate = true; }); RASTRO.forEach(function (q) { q.cor(soilCol(slots[q.k]).multiplyScalar(0.55)); });
      bits.forEach(function (b) { b.visible = false; });
      PROV.forEach(function (p) {
        const id = slots[p.k];
        p.sedM.map = soilTex[id]; p.sedM.needsUpdate = true; p.turbM.color.copy(soilCol(id));
        if (p.sedTopM) { p.sedTopM.map = soilTex[id]; p.sedTopM.color.set('#ffffff').lerp(soilCol(id), 0.25); p.sedTopM.needsUpdate = true; p.sedTop.visible = false; }
        p.sed.visible = false; p.ck = null; p.stop.visible = false; p.g.rotation.set(0, 0, 0);
      });
    }

    return {
      Z: Z, BL: BL, L: L, RS: RS,
      LR: LR,
      BOUNDS: L0.BOUNDS, BLOCKED: L0.BLOCKED,
      SPOTS: [
        { n: 'Amostras e torrões', x: 56, y: 146, yaw: 0, pitch: -0.56 },
        { n: 'Cápsulas e placa', x: 160, y: 146, yaw: 0, pitch: -0.56 },
        { n: 'Provetas', x: 280, y: 150, yaw: 0, pitch: -0.36 },
        TQ.SPOT
      ],
      // bancada completa (usa a largura real de LR.benches.frente — 450 cm); obstáculos (suporte, estufa fixa) são bloqueados via collectObstacles
      DROPS: [{ z: Z, x0: 4, x1: (LR && LR.benches && LR.benches.frente ? LR.benches.frente.x1 - 4 : BL - 4), y0: 6, y1: 86 }].concat(
        (LR && LR.benches && LR.benches.esquerda)
          ? [{ z: LR.benches.esquerda.z, x0: LR.benches.esquerda.x0 + 4, x1: LR.benches.esquerda.x1 - 4, y0: LR.benches.esquerda.y0 + 4, y1: LR.benches.esquerda.y1 - 4 }]
          : []
      ),
      FOC: {},
      scene: scene, cam: cam, root3: root3, IT: IT, ST: ST,
      BAS: BAS, TORR: TORR, POTS: POTS, PROV: PROV, bits: bits,
      CAPS: CAPS, RASTRO: RASTRO, COMP: COMP, PZ: PZ, BICO: TQ.BICO, LAVA: TQ.LAVA, TANQUE: TQ.TANQUE, VISTA_TANQUE: TQ.VISTA,
      drops: drops, soilTex: soilTex, soilCol: soilCol,
      grains: grains, grM: grM,
      paint: function (m, id) { if (id && soilTex[id]) { m.map = soilTex[id]; m.needsUpdate = true; } },
      posOf: posOf, setPos: setPos, applySlots: applySlots, mats: MT
    };
  }
  root.EduSolosTatScene = buildTatScene;
})(this);
