// Ensaio 7, Sedimentação (ABNT NBR 7181:2025, 4.3): a cena.
// Na bancada de Caracterização, só para este ensaio: amostra e defloculante, dispersão, banho e o lugar das leituras.
(function (root) {
  'use strict';
  function cena(opt) {
    const SOIL = opt.soil, SYS = root.EduSolosSystems, REC = root.EduSolosModels.recipientes, CAR = root.EduSolosModels.car, SED = root.EduSolosModels.sedimentacao, DIM = SED.DIM;
    const L = SYS.labScene(opt, { active: ['sed', 'lim'], leva: { pic: -40, pen: -180 }, staticOven: false, bench: 'car', BL: 480, target: [260, 60, 60], shadow: { left: -260, right: 260, top: 200, bottom: -200, near: 100, far: 2600 } });
    const T = L.T, K = L.K, MT = L.MT, M = L.M, P = L.P, Z = L.Z, root3 = L.root3, IT = L.IT, ST = L.ST, item = L.item, station = L.station, grp = L.grp, d = { T: T, M: M, MT: MT, K: K, P: P, lathe: P.lathe };
    const COR = MT.col(SOIL.cor), AGUA = MT.col(SOIL.cor).multiplyScalar(0.82); function soilM() { return L.soilMat(COR.clone()); }

    // ================================================= trecho 1: amostra, balança e defloculante
    const cad = grp(root3, 76, 74, Z); K.caderno(cad, 0, 0, 0); station('caderno', cad, [], { name: 'Caderno', anchor: [76, 74, Z + 2] });
    const baG = grp(root3, 92, 34, Z), baM = soilM(); REC.bacia({ M: M, lathe: P.lathe }, baG, { scale: 0.86, segs: 48 }); const baS = P.lathe(baG, [[0.01, 0], [9.4, 0], [12.4, 3.4], [10.6, 4.2], [5.6, 4.9], [0.01, 5.1]], baM, 0, 0, 0, 40); baS.position.y = 0.55; baS.scale.set(0.92, 0.8, 0.92);
    station('bacia', baG, [], { name: 'Bacia com o solo que passou em 2,0 mm', anchor: [92, 34, Z + 5], info: 'Sobra do ensaio 6, seca ao ar. Pegue com a concha.' });
    const coG = grp(root3, 112, 72, Z), coS = REC.concha({ T: T, M: M, K: K, put: P.put }, coG, { scale: 0.74, soilMat: baM }).soil; coG.rotation.y = Math.PI / 2;
    item('concha', 'concha', coG, { name: 'Concha', lip: 1.6, hw: 6, load: 0, home0: [112, 72, Z], restRot: [0, Math.PI / 2, 0], show: function () { SYS.scoopLoad(coS, this.load / SYS.CONCHA); } });
    const blG = new T.Group(); root3.add(blG); const bl = root.EduSolosModels.balancas.bancada({ T: T, M: M, MT: MT, Z: Z, bx: P.bx, cyl: P.cyl, put: P.put }, blG, 122, 8, 24, 30, Z + 6.8, 7.4, { digits: 6, unit: 'g' }, { placa: '500 g   d = 0,01 g', placaBg: '#8a2f2f' });
    station('bal', blG, [bl.pan], { name: 'Balança de precisão', readout: { key: 'bal', post: 0 }, pan: bl.pan, tex: bl.tex, anchor: bl.pan, info: 'Precisão de 0,01 g. Clique nela para zerar com o béquer vazio no prato (tara).' });
    const beG = grp(root3, 160, 58, Z), be = CAR.buildBequerVidro(d, beG);
    item('beq', 'bequer', beG, { name: 'Béquer de 250 cm³', lip: 9.6, hw: 3.6, tilt: 1.5, tare: 98.42, home0: [160, 58, Z], ref: be });
    const frG = grp(root3, 160, 24, Z), fr = SED.frasco(d, frG); item('frasco', 'frasco', frG, { name: 'Frasco de defloculante', lip: 18.4, hw: 1.7, tilt: 1.35, home0: [160, 24, Z], tampa: fr.tampa });
    const p2G = grp(root3, 176, 26, Z), p2 = SED.proveta250(d, p2G); p2.traco(125); item('p250', 'proveta250', p2G, { name: 'Proveta de 250 cm³', lip: p2.H, hw: 2.1, tilt: 1.45, home0: [176, 26, Z], ref: p2 });
    const bgG = grp(root3, 190, 71, Z + 0.36), bgC = new T.Group(); bgC.position.y = -11; bgG.add(bgC); SED.bagueta(d, bgC); bgG.rotation.z = Math.PI / 2; item('bagueta', 'bagueta', bgG, { name: 'Bagueta de vidro', lip: 11, hw: 11, home0: [190, 71, Z + 0.36], restRot: [0, 0, Math.PI / 2] });

    // ================================================= trecho 2: água destilada, copo e dispersor
    const piG = grp(root3, 196, 30, Z); REC.pisseta({ T: T, M: M, MT: MT, put: P.put, lathe: P.lathe }, piG, { label: 'Água destilada' }); item('pisseta', 'pisseta', piG, { name: 'Pisseta', lip: 18, hw: 4.5, tilt: 0.72, home0: [196, 30, Z] });
    const cpG = grp(root3, 226, 64, Z), cp = CAR.buildCopoDispersor(d, cpG); item('copo', 'copo_disp', cpG, { name: 'Copo de dispersão', lip: 17.8, hw: 4.6, tilt: 1.5, home0: [226, 64, Z], ref: cp });
    const diG = grp(root3, 226, 28, Z), di = CAR.buildDispersor(d, diG, { withCup: false }); station('disp', diG, [[226, 30.6, Z + 4]], { name: 'Dispersor', accepts: ['copo_disp'], anchor: [226, 31, Z + 16], ref: di, info: 'Hélice a 10.000 rotações por minuto. Encaixe o copo e clique para ligar por 15 min.' });

    // ================================================= trecho 3: proveta de 1.000 cm³ e banho
    const prG = grp(root3, 262, 60, Z), pr = SED.proveta(d, prG, { solo: soilM(), cor: AGUA }); item('pro', 'proveta1000', prG, { name: 'Proveta de 1.000 cm³', lip: DIM.TOPO, hw: 3.3, home0: [262, 60, Z], ref: pr });
    const BX = 304, BY = 40, bnG = grp(root3, BX, BY, Z), bn = SED.banho(d, bnG), VG = bn.vagas.map(function (v) { return [BX + v[0], BY + v[1], Z + bn.piso]; });
    station('banho', bnG, [VG[0]], { name: 'Banho com termostato', accepts: ['proveta1000'], anchor: [VG[0][0], BY, Z + 40], info: 'Água a 24 °C até a altura do traço. Mantém a suspensão com a mesma temperatura até a última leitura.' });
    // a proveta de água limpa mora na outra vaga: é onde o densímetro espera entre as leituras
    const lpG = grp(root3, VG[1][0], VG[1][1], VG[1][2]), lp = SED.proveta(d, lpG, {}); lp.nivel(DIM.H1); lp.turva(null); station('limpa', lpG, [], { name: 'Proveta com água limpa', anchor: [VG[1][0], VG[1][1], VG[1][2] + 46], info: 'Na mesma temperatura da suspensão. O densímetro fica aqui entre uma leitura e outra.' });
    const FL = VG[1][2] + DIM.Y0 + DIM.H1 - SED.queda(1) - DIM.BULBO / 2, dnG = grp(root3, VG[1][0], VG[1][1], FL), dn = SED.densimetro(d, dnG); item('densi', 'densimetro', dnG, { name: 'Densímetro', lip: dn.alto, hw: 1.5, home0: [VG[1][0], VG[1][1], FL] });

    // ================================================= trecho 4: lugar das leituras
    const msG = grp(root3, 368, 46, Z), bor = MT.lamShared ? MT.lamShared('#2f3a42') : MT.lam('#2f3a42'); P.cyl(msG, 0, 0, 0, 7.4, 0.35, bor, 44); const anel = new T.Mesh(new T.RingGeometry(5.5, 5.9, 48).rotateX(-Math.PI / 2), MT.lam('#d9b24a')); anel.position.y = 0.37; msG.add(anel);
    station('mesa', msG, [[368, 46, Z + 0.4]], { name: 'Lugar das primeiras leituras', accepts: ['proveta1000'], anchor: [368, 46, Z + 1], info: 'Depois de agitar, a proveta fica parada aqui nos primeiros 2 min.' });
    const suG = grp(root3, 398, 40, Z); SED.suporteTermo(d, suG); station('suporte', suG, [[398.4, 40, Z + 1.05]], { name: 'Suporte do termômetro', anchor: [398, 40, Z + 14] });
    const tmG = grp(root3, 398.4, 40, Z + 1.05); K.termometro(tmG, 0, 0, 0).quaternion.identity(); item('termo', 'termometro', tmG, { name: 'Termômetro', lip: 1.2, hw: 1, deita: 0.55, home0: [398.4, 40, Z + 1.05] });
    const crG = grp(root3, 420, 56, Z), cr = MT.lcdTex({ w: 200, h: 124, digits: 4, unit: '' }); REC.cronometro({ T: T, M: M, display: function (g) { const m = new T.Mesh(new T.PlaneGeometry(5.1, 3.2), new T.MeshBasicMaterial({ map: cr, toneMapped: false })); m.position.set(0, 4.8, 1.62); g.add(m); } }, crG); station('crono', crG, [], { name: 'Cronômetro', anchor: [420, 56, Z + 9], info: 'Conta desde que a proveta parou de ser agitada.', tex: cr });

    const grM = soilM(), grains = SYS.soilGrains(L, 14, 0.36, grM);
    return {
      T: T, Z: Z, SOIL: SOIL, LR: L.LR, scene: L.scene, cam: L.cam, root3: root3, IT: IT, ST: ST, mats: MT, DIM: DIM, FL: FL, COR: '#' + AGUA.getHexString(), posOf: L.posOf, setPos: L.setPos, paint: function () {}, grains: grains, grM: grM, drops: [],
      SPOTS: [{ n: 'Amostra e defloculante', x: 142, y: 146, yaw: 0, pitch: -0.56 }, { n: 'Dispersão', x: 222, y: 146, yaw: 0, pitch: -0.48 }, { n: 'Proveta e banho', x: 296, y: 148, yaw: 0, pitch: -0.4 }, { n: 'Leituras', x: 384, y: 146, yaw: 0, pitch: -0.44 }],
      BOUNDS: L.BOUNDS, BLOCKED: L.BLOCKED, DROPS: [{ z: Z, x0: 63, x1: 477, y0: 6, y1: 86 }],
      FOC: { bal: { eye: [bl.pan[0], bl.pan[1] + 36, Z + 28], at: [bl.pan[0], bl.pan[1], Z + 7] } }
    };
  }
  root.EduSolosSedScene = cena;
})(this);
