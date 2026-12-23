// Ensaio 5, Limites de liquidez e de plasticidade (ABNT NBR 6459:2025 e NBR 7180:2025): a cena.
// Na bancada de Caracterização de verdade (x de 60 a 480, coordenadas do laboratório). Saem dela só os aparelhos
// deste ensaio, do peneiramento e da sedimentação; a massa específica fica no lugar, à esquerda.
(function (root) {
  'use strict';
  function cena(opt) {
    const SOIL = opt.soil, SYS = root.EduSolosSystems, REC = root.EduSolosModels.recipientes, LIM = root.EduSolosModels.limites;
    const L = SYS.labScene(opt, { active: ['lim', 'pen', 'sed'], bench: 'car', BL: 480, target: [310, 60, 60], shadow: { left: -260, right: 260, top: 200, bottom: -200, near: 100, far: 2600 },
      hide: function (lab) { return cadernoDaBancada(lab, opt.T); } });
    const T = L.T, K = L.K, MT = L.MT, M = L.M, P = L.P, Z = L.Z, root3 = L.root3, IT = L.IT, ST = L.ST, item = L.item, station = L.station, grp = L.grp;
    const d = { T: T, M: M, MT: MT, K: K, lathe: P.lathe };
    const SECO = MT.col(SOIL.cor), PASTA = MT.col(SOIL.cor).multiplyScalar(0.52);
    function soilM(umido) { const m = L.soilMat((umido ? PASTA : SECO).clone()); if (umido) m.roughness = 0.5; return m; }
    // pasta: quanto mais água, mais escura e brilhante. u de 0 (seca) a 1 (muito mole)
    function pinta(m, u) { const k = Math.max(0, Math.min(1, u)); m.color.copy(SECO).lerp(PASTA, Math.min(1, k * 1.5)); m.roughness = 0.95 - 0.62 * k; }

    // ================================================= trecho 1: amostra, água, balança e bandeja de cápsulas
    const cad = grp(root3, 164, 74, Z); K.caderno(cad, 0, 0, 0);
    station('caderno', cad, [], { name: 'Caderno', anchor: [164, 74, Z + 2] });
    // as duas metades da amostra, cada uma na sua cápsula de porcelana: uma para cada limite
    [['porcL', 'LL', 203, 58], ['porcP', 'LP', 386, 60]].forEach(function (q) {
      const g = grp(root3, q[2], q[3], Z), m = soilM(false), c = LIM.capsulaPorcelana(d, g, { soilMat: m, label: q[1] });
      station(q[0], g, [], { name: 'Cápsula de porcelana do ' + q[1], lip: 5.5, anchor: [q[2], q[3], Z + 5.5], lim: q[1], nivel: c.nivel, mat: m });
    });
    const pisG = grp(root3, 228, 66, Z), pis = REC.pisseta({ T: T, M: M, MT: MT, put: P.put, lathe: P.lathe }, pisG, { label: 'Água destilada' });
    item('pisseta', 'pisseta', pisG, { name: 'Pisseta', lip: 24, hw: 7.2, tilt: 0.5, home0: [228, 66, Z], sockets: pis.sockets });
    const espG = grp(root3, 184, 80, Z); REC.espatula({ T: T, M: M, put: P.put }, espG, { scale: 1 }).position.y = 0.14;
    const espSolo = new T.Mesh(new T.SphereGeometry(1, 16, 10), soilM(true)); espSolo.scale.set(1.5, 0.45, 0.75); espSolo.position.set(-6.6, 1.05, 0); espSolo.visible = false; espG.add(espSolo);
    item('esp', 'esp', espG, { name: 'Espátula', lip: 0.5, hw: -6, home0: [184, 80, Z], snd: 'concha', inC: null, carga: null, solo: espSolo });
    const balG = new T.Group(); root3.add(balG);
    const bal = root.EduSolosModels.balancas.bancada({ T: T, M: M, MT: MT, Z: Z, bx: P.bx, cyl: P.cyl, put: P.put }, balG, 156, 12, 24, 30, Z + 6.8, 0, { digits: 6, unit: 'g' });
    station('bal', balG, [bal.pan], { name: 'Balança de precisão', accepts: 'capsula', readout: { key: 'bal', post: 0 }, pan: bal.pan, tex: bal.tex, anchor: bal.pan });

    // ================================================= trecho 2: os dois aparelhos, as conchas e o cinzel
    const APAR = {};
    [['casM', 262, false, 'Aparelho de Casagrande manual'], ['casE', 300, true, 'Aparelho de Casagrande elétrico']].forEach(function (q) {
      const g = grp(root3, q[1], 42, Z), a = LIM.casagrande(d, g, { motor: q[2] }), p0 = a.concha(0).pos;
      APAR[q[0]] = a;
      a.lugar = function (u) { const c = a.concha(u); return { p: [q[1] + c.pos[0], 42 + c.pos[1], Z + c.pos[2]], rot: c.rot }; };
      station(q[0], g, [[q[1] + p0[0], 42 + p0[1], Z + p0[2]]], { name: q[3], accepts: 'concha_lim', motor: q[2], anchor: [q[1], 42, Z + 16] });
    });
    [['conM', 'casM', 'Concha do aparelho manual'], ['conE', 'casE', 'Concha do aparelho elétrico']].forEach(function (q) {
      const p = APAR[q[1]].lugar(0).p, g = grp(root3, p[0], p[1], p[2]), m = soilM(true), c = LIM.conchaCasagrande(d, g, { soilMat: m });
      item(q[0], 'concha_lim', g, { name: q[2], lip: 3.8, hw: 6, home0: p, casa: q[1], c: c, mat: m, snd: 'capsula' });
    });
    const cinG = grp(root3, 338, 76, Z); cinG.rotation.y = -0.2; LIM.cinzel(d, cinG);
    item('cinzel', 'cinzel', cinG, { name: 'Cinzel', lip: 0.4, hw: 0, home0: [338, 76, Z], restRot: [0, -0.2, 0], snd: 'concha' });

    // ================================================= trecho 3: placa de vidro, bolinha e gabarito
    const vG = grp(root3, 350, 40, Z), vid = LIM.placaVidro(d, vG), gb = grp(vG, 0, -10, vid.topo); LIM.gabarito(d, gb);
    station('vidro', vG, [], { name: 'Placa de vidro esmerilhado', anchor: [350, 40, Z + 2], topo: Z + vid.topo });
    const bolG = grp(root3, 0, 0, -400), bolM = soilM(true), bol = LIM.rolinho(d, bolG, { soilMat: bolM }); bolG.visible = false;
    item('bola', 'bola', bolG, { name: 'Bolinha de solo', drag: false, noDrop: true, home0: [0, 0, -400], r: bol, mat: bolM, lip: 2, st: null });

    // ================================================= bandeja com as dez cápsulas; vai inteira à estufa e ao dessecador
    const BX = 290, BY = 72, bdG = grp(root3, BX, BY, Z), bd = LIM.bandejaCapsulas(d, bdG), CAPS = [];
    item('band', 'band_cap', bdG, { name: 'Bandeja de cápsulas', lip: 4, hw: 21, home0: [BX, BY, Z], vagas: bd.vagas, snd: 'bandeja' });
    [11.42, 11.87, 12.05, 11.63, 11.96, 12.21, 11.74, 11.58, 12.13, 11.69].forEach(function (tara, i) {
      const g = grp(root3, BX + bd.vagas[i][0], BY + bd.vagas[i][1], Z + bd.vagas[i][2]), m = soilM(true), s = REC.capsulaNumerada({ T: T, M: M, MT: MT, lathe: P.lathe }, g, { label: 'C-' + (i + 1), soilMat: m }).soil;
      CAPS.push(item('cap' + (i + 1), 'capsula', g, { name: 'Cápsula C-' + (i + 1), n: i + 1, vaga: i, tare: tara, lip: 3.85, hw: 3.4, home0: [BX + bd.vagas[i][0], BY + bd.vagas[i][1], Z + bd.vagas[i][2]], soilMesh: s, mat: m }));
    });

    // ================================================= trecho 4: dessecador de gabinete e estufa
    const estufa = root.EduSolosOven.scene(L, { x: 430, accepts: 'band_cap', vagas: [[453, 23, Z + 16.4]] });
    const desG = grp(root3, 404, 18, Z), des = LIM.dessecadorGabinete(d, desG);
    station('des', desG, [[404, 18, Z + des.piso]], { name: 'Dessecador', accepts: 'band_cap', porta: des.porta, k: 0, open: false, anchor: [404, 18, Z + 20], info: 'Dessecador de gabinete com sílica. A porta abre sozinha; a bandeja esfria em cerca de 30 min.' });

    const grM = soilM(true), grains = SYS.soilGrains(L, 8, 0.4, grM);
    root3.traverse(function (m) { if (m.isMesh && m.material !== M.brass) m.receiveShadow = true; });
    return {
      T: T, Z: Z, SOIL: SOIL, LR: L.LR, scene: L.scene, cam: L.cam, root3: root3, IT: IT, ST: ST, mats: MT, CAPS: CAPS, APAR: APAR, estufa: estufa, pinta: pinta, redraw: P.redraw,
      posOf: L.posOf, setPos: L.setPos, paint: function () {}, grains: grains, grM: grM, drops: [],
      RANHURA: [246, 74, Z],   // onde a concha fica enquanto se abre a ranhura
      ENCHER: [203, 78, Z],    // e enquanto se põe a pasta nela
      extraObstacles: [{ x0: 195, x1: 211, y0: 68, y1: 86, z: Z }, { x0: 237, x1: 255, y0: 64, y1: 84, z: Z }],
      SPOTS: [
        { n: 'Amostra e balança', x: 196, y: 150, yaw: 0, pitch: -0.56 }, { n: 'Aparelhos de Casagrande', x: 282, y: 150, yaw: 0, pitch: -0.56 },
        { n: 'Placa de vidro', x: 362, y: 150, yaw: 0, pitch: -0.56 }, { n: 'Dessecador e estufa', x: 430, y: 152, yaw: 0, pitch: -0.4 }
      ],
      BOUNDS: L.BOUNDS, BLOCKED: L.BLOCKED, DROPS: [{ z: Z, x0: 150, x1: 477, y0: 6, y1: 86 }],
      FOC: { bal: { eye: [bal.pan[0], bal.pan[1] + 36, Z + 28], at: [bal.pan[0], bal.pan[1], Z + 7] }, est: estufa.foco, des: { eye: [404, 84, Z + 30], at: [404, 20, Z + 8] } }
    };
  }
  // o caderno parado da bancada cai no meio do ensaio: sai, porque o ensaio tem o dele
  function cadernoDaBancada(lab, T) {
    const car = lab.zones.car, eq = Object.keys(lab.eq).map(function (k) { return lab.eq[k]; });
    lab.scene.updateMatrixWorld(true);
    return car.children.filter(function (c) {
      if (eq.indexOf(c) >= 0) return false;
      const b = new T.Box3().setFromObject(c); return b.min.y > 89 && b.max.y < 96 && b.min.x > 240 && b.max.x < 272 && b.min.z > 50;
    });
  }
  root.EduSolosLimScene = cena;
})(this);
