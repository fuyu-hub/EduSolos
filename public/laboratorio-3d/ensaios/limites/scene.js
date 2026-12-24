// Ensaio 5, Limites de liquidez e de plasticidade (ABNT NBR 6459:2025 e NBR 7180:2025): a cena.
// Na bancada de Caracterização de verdade (x de 60 a 480, coordenadas do laboratório), que fica só para este ensaio.
// A massa específica, o peneiramento, a sedimentação, a estufa, o dessecador e o café vão para a bancada da frente.
(function (root) {
  'use strict';
  function cena(opt) {
    const SOIL = opt.soil, SYS = root.EduSolosSystems, REC = root.EduSolosModels.recipientes, LIM = root.EduSolosModels.limites;
    const L = SYS.labScene(opt, { active: ['lim'], leva: { pic: -40, pen: -180, sed: -192 }, staticOven: false, mark: [[13, 29, 51, 67]], bench: 'car', BL: 480, target: [250, 60, 60], shadow: { left: -260, right: 260, top: 200, bottom: -200, near: 100, far: 2600 } });
    const T = L.T, K = L.K, MT = L.MT, M = L.M, P = L.P, Z = L.Z, root3 = L.root3, IT = L.IT, ST = L.ST, item = L.item, station = L.station, grp = L.grp;
    const d = { T: T, M: M, MT: MT, K: K, lathe: P.lathe };
    const SECO = MT.col(SOIL.cor), PASTA = MT.col(SOIL.cor).multiplyScalar(0.52);
    function soilM(umido) { const m = L.soilMat((umido ? PASTA : SECO).clone()); if (umido) m.roughness = 0.5; return m; }
    // pasta: do solo seco (u = 0) à pasta mole (u = 1), a cor escurece e o brilho aumenta sem salto
    function pinta(m, u) { const k = Math.max(0, Math.min(1, u)); m.color.copy(SECO).lerp(PASTA, k); m.roughness = 0.95 - 0.62 * k * k; }

    // ================================================= trecho 1: amostra, água, balança e bandeja de cápsulas
    const cad = grp(root3, 172, 40, Z); K.caderno(cad, 0, 0, 0);
    station('caderno', cad, [], { name: 'Caderno', anchor: [172, 40, Z + 2] });
    // as duas metades da amostra, uma para cada limite. A do LL é maior, para misturar com folga
    [['porcL', 'LL', 122, 54, 1.45], ['porcP', 'LP', 392, 56, 1]].forEach(function (q) {
      const g = grp(root3, q[2], q[3], Z), m = soilM(false), c = LIM.capsulaPorcelana(d, g, { soilMat: m, label: q[1], scale: q[4] });
      station(q[0], g, [], { name: 'Cápsula de porcelana do ' + q[1], lip: 5.5 * q[4], k: q[4], anchor: [q[2], q[3], Z + 5.5 * q[4]], lim: q[1], nivel: c.nivel, mat: m });
    });
    // solo seco de reserva, já passado em 0,42 mm, e a concha para levá-lo às cápsulas
    const bacG = grp(root3, 86, 32, Z), bacM = soilM(false); REC.baciaComSolo({ M: M, lathe: P.lathe }, bacG, { scale: 0.92, segs: 48, soilMat: bacM });
    station('bacia', bacG, [], { name: 'Bacia de solo seco', lip: 7.8, anchor: [86, 32, Z + 7.8], info: 'Solo seco ao ar, passado na peneira de 0,42 mm. Serve para encher de novo uma cápsula.' });
    const conG = grp(root3, 84, 72, Z), conS = REC.concha({ T: T, M: M, K: K, put: P.put }, conG, { scale: 0.78, soilMat: soilM(false) }).soil;
    item('concha', 'concha', conG, { name: 'Concha', lip: 1.6, hw: 6, tilt: 1.05, load: 0, home0: [84, 72, Z], restRot: [0, 0, 0], snd: 'concha', show: function () { SYS.scoopLoad(conS, IT.concha.load ? 0.8 : 0); } });
    // lixeira de solo, trazida para o lado da bancada
    const lixG = grp(root3, 32, 48, 0); root.EduSolosModels.mobiliario.lixeirasLab({ T: T, K: K, M: M, MT: MT }, lixG, { so: 'solo', aberta: true });
    station('lixo', lixG, [], { name: 'Lixeira de solo', anchor: [32, 48, 53], info: 'Com a mão vazia, um clique joga fora a pasta que passou do ponto.' });
    const pisG = grp(root3, 150, 40, Z), pis = REC.pisseta({ T: T, M: M, MT: MT, put: P.put, lathe: P.lathe }, pisG, { label: 'Água destilada' });
    item('pisseta', 'pisseta', pisG, { name: 'Pisseta', lip: 24, hw: 7.2, tilt: 0.5, home0: [150, 40, Z], sockets: pis.sockets });
    const espG = grp(root3, 172, 74, Z); REC.espatula({ T: T, M: M, put: P.put }, espG, { scale: 1 }).position.y = 0.14;
    const espSolo = new T.Mesh(new T.SphereGeometry(1, 16, 10), soilM(true)); espSolo.scale.set(1.5, 0.45, 0.75); espSolo.position.set(-6.6, 1.05, 0); espSolo.visible = false; espG.add(espSolo);
    item('esp', 'esp', espG, { name: 'Espátula', lip: 0.5, hw: -6, home0: [172, 74, Z], snd: 'concha', inC: null, carga: null, solo: espSolo });
    const balG = new T.Group(); root3.add(balG);
    const bal = root.EduSolosModels.balancas.bancada({ T: T, M: M, MT: MT, Z: Z, bx: P.bx, cyl: P.cyl, put: P.put }, balG, 186, 12, 24, 30, Z + 6.8, 0, { digits: 6, unit: 'g' });
    station('bal', balG, [bal.pan], { name: 'Balança de precisão', accepts: 'capsula', readout: { key: 'bal', post: 0 }, pan: bal.pan, tex: bal.tex, anchor: bal.pan });

    // ================================================= trecho 2: os dois aparelhos, com a concha presa, e o cinzel
    const APAR = {};
    [['casM', 252, false, 'Aparelho de Casagrande manual'], ['casE', 296, true, 'Aparelho de Casagrande elétrico']].forEach(function (q) {
      const g = grp(root3, q[1], 42, Z), m = soilM(true), a = APAR[q[0]] = LIM.casagrande(d, g, { motor: q[2], soilMat: m }), p = a.concha(0).pos;
      // centro da concha apoiada, no fundo de fora: é daí que saem as vistas e os gestos
      station(q[0], g, [], { name: q[3], motor: q[2], anchor: [q[1], 42, Z + 16], centro: [q[1] + p[0], 42 + p[1], Z + p[2]], con: a.con, mat: m, sol: null });
    });
    const cinG = grp(root3, 226, 78, Z), cin = LIM.cinzel(d, cinG);
    item('cinzel', 'cinzel', cinG, { name: 'Cinzel', lip: 0.4, hw: 0, home0: [226, 78, Z], em: cin.em, raio: cin.raio, snd: 'concha' });

    // ================================================= trecho 3: placa de vidro, bolinha e gabarito
    const vG = grp(root3, 350, 40, Z), vid = LIM.placaVidro(d, vG), gb = grp(vG, 0, -10, vid.topo); LIM.gabarito(d, gb);
    station('vidro', vG, [], { name: 'Placa de vidro esmerilhado', anchor: [350, 40, Z + 2], topo: Z + vid.topo });
    const bolG = grp(root3, 0, 0, -400), bolM = soilM(true), bol = LIM.rolinho(d, bolG, { soilMat: bolM }); bolG.visible = false;
    item('bola', 'bola', bolG, { name: 'Bolinha de solo', drag: false, noDrop: true, home0: [0, 0, -400], r: bol, mat: bolM, lip: 2, st: null });

    // ================================================= bandeja com as dez cápsulas; vai inteira à estufa e ao dessecador
    const BX = 292, BY = 72, bdG = grp(root3, BX, BY, Z), bd = LIM.bandejaCapsulas(d, bdG), CAPS = [];
    item('band', 'band_cap', bdG, { name: 'Bandeja de cápsulas', lip: 4, hw: 21, luva: 19.6, luvaY: 1.6, home0: [BX, BY, Z], vagas: bd.vagas, snd: 'bandeja' });
    [11.42, 11.87, 12.05, 11.63, 11.96, 12.21, 11.74, 11.58, 12.13, 11.69].forEach(function (tara, i) {
      const g = grp(root3, BX + bd.vagas[i][0], BY + bd.vagas[i][1], Z + bd.vagas[i][2]), m = soilM(true), s = REC.capsulaNumerada({ T: T, M: M, MT: MT, lathe: P.lathe }, g, { label: 'C-' + (i + 1), soilMat: m }).soil;
      CAPS.push(item('cap' + (i + 1), 'capsula', g, { name: 'Cápsula C-' + (i + 1), n: i + 1, vaga: i, tare: tara, lip: 3.85, hw: 3.4, home0: [BX + bd.vagas[i][0], BY + bd.vagas[i][1], Z + bd.vagas[i][2]], soilMesh: s, mat: m }));
    });

    // ================================================= bancada da frente: estufa e dessecador, ao longo da outra parede
    const FR = SYS.FRENTE, estufa = root.EduSolosOven.scene(L, { x: 394, accepts: 'band_cap', vagas: [[417, 23, Z + 16.4]], em: FR });
    const desP = FR.ponto([352, 18, Z]), desG = grp(root3, desP[0], desP[1], Z), des = LIM.dessecadorGabinete(d, desG); desG.rotation.y = FR.giro;
    station('des', desG, [[desP[0], desP[1], Z + des.piso]], { name: 'Dessecador', accepts: 'band_cap', porta: des.porta, k: 0, open: false, anchor: [desP[0], desP[1], Z + 20], info: 'Dessecador de gabinete com sílica. A porta abre sozinha; a bandeja esfria em cerca de 30 min.' });

    const grM = soilM(true), grains = SYS.soilGrains(L, 8, 0.4, grM);
    root3.traverse(function (m) { if (m.isMesh && m.material !== M.brass) m.receiveShadow = true; });
    return {
      T: T, Z: Z, SOIL: SOIL, LR: L.LR, scene: L.scene, cam: L.cam, root3: root3, IT: IT, ST: ST, mats: MT, CAPS: CAPS, APAR: APAR, estufa: estufa, pinta: pinta, redraw: P.redraw,
      posOf: L.posOf, setPos: L.setPos, paint: function () {}, grains: grains, grM: grM, drops: [],
      GIRO: FR.giro,           // a bandeja vira junto quando vai à outra bancada
      SPOTS: [
        { n: 'Pasta do LL', x: 122, y: 146, yaw: 0, pitch: -0.56 }, { n: 'Aparelhos de Casagrande', x: 262, y: 146, yaw: 0, pitch: -0.56 },
        { n: 'Placa de vidro', x: 366, y: 146, yaw: 0, pitch: -0.56 }, { n: 'Estufa e dessecador', x: 150, y: 470, yaw: Math.PI / 2, pitch: -0.36 }
      ],
      BOUNDS: L.BOUNDS, BLOCKED: L.BLOCKED, DROPS: [{ z: Z, x0: 63, x1: 477, y0: 6, y1: 86 }, { z: Z, x0: 6, x1: 86, y0: 414, y1: 856 }],
      FOC: { bal: { eye: [bal.pan[0], bal.pan[1] + 36, Z + 28], at: [bal.pan[0], bal.pan[1], Z + 7] }, est: estufa.foco, des: { eye: FR.ponto([352, 84, Z + 30]), at: FR.ponto([352, 20, Z + 8]) } }
    };
  }
  root.EduSolosLimScene = cena;
})(this);
