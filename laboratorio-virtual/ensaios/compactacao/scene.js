// Ensaio 8, Compactação (ABNT NBR 7182:2025): a cena.
// Na bancada da frente. O molde se monta e desmonta em cima dela; os golpes são no chão, na frente, sobre uma base de concreto.
(function (root) {
  'use strict';
  function cena(opt) {
    const SOIL = opt.soil, SYS = root.EduSolosSystems, REC = root.EduSolosModels.recipientes, SED = root.EduSolosModels.sedimentacao, CO = root.EduSolosModels.compactacao, CP = root.EduSolosCompactar;
    const CIL = CP.CIL.pequeno, EN = CP.energia('pequeno', 'normal'), SOQ = CP.SOQ[EN.soq], BX = 262, BY = 215, LB = 34, BH = 10;
    const L = SYS.labScene(opt, { active: [], ensaio: 'pc', staticOven: false, BL: 450, mark: [[BX - LB / 2, BY - LB / 2, BX + LB / 2, BY + LB / 2]], target: [200, 60, 60], shadow: { left: -280, right: 280, top: 220, bottom: -220, near: 100, far: 2600 }, pillars: [0, 150, 300, 440] });
    const T = L.T, K = L.K, MT = L.MT, M = L.M, P = L.P, Z = L.Z, root3 = L.root3, IT = L.IT, ST = L.ST, item = L.item, station = L.station, d = { T: T, M: M, MT: MT, K: K, P: P, lathe: P.lathe };
    const SECO = MT.col(SOIL.cor), UMIDO = MT.col(SOIL.cor).multiplyScalar(0.4); function soilM(u) { const m = L.soilMat(SECO.clone()); pinta(m, u || 0); return m; }
    // do solo seco ao ar (u = 0) ao bem úmido (u = 1)
    function tinta(c, u) { return c.copy(SECO).lerp(UMIDO, Math.pow(Math.max(0, Math.min(1, u)), 0.65)); }
    function pinta(m, u) { const k = Math.max(0, Math.min(1, u)); tinta(m.color, k); m.roughness = 0.95 - 0.35 * k * k; }
    function grp(x, y, z) { return L.grp(root3, x, y, z == null ? Z : z); } function em(x, y, z) { return [x, y, z == null ? Z : z]; }

    // ================================================= no chão, na frente da bancada: a base rígida
    const bcG = grp(BX, BY, 0); CO.concreto(d, bcG, LB, BH); station('chao', bcG, [[BX, BY, BH]], { name: 'Base de concreto', anchor: [BX, BY, BH + 4], info: 'Base rígida: o golpe vai todo para o solo. Traga o conjunto montado para cá.' });

    // ================================================= montagem: prato-base, papel-filtro, molde, colar e soquete
    const pbG = grp(30, 58), base = CO.base(d, pbG, CIL); item('prato', 'prato', pbG, { name: 'Prato-base com tirantes', lip: 2, hw: 11, semGiro: true, home0: em(30, 58), ref: base });
    const folha = function (g, y, r, cor) { const m = new T.Mesh(new T.CylinderGeometry(r, r, 0.05, 40), MT.lam(cor)); m.position.y = y; m.receiveShadow = true; g.add(m); return m; }, disco = folha(pbG, CO.BASE_H - 0.1, CIL.R - 0.05, '#f2efe6'); disco.visible = false;
    const ppG = grp(12, 20); const pilhaP = new T.Mesh(new T.CylinderGeometry(4.95, 4.95, 0.7, 40), MT.lam('#f2efe6')); pilhaP.position.y = 0.36; ppG.add(pilhaP); const usG = grp(23.6, 20), usados = []; usG.userData.st = 'papel'; for (let i = 0; i < 8; i++) { const u = folha(usG, 0.03 + i * 0.07, CIL.R - 0.05, i % 2 ? '#cdb193' : '#d6bfa3'); u.position.x = (i % 3) * 0.3; u.position.z = (i % 2) * 0.4; u.visible = false; usados.push(u); }
    station('papel', ppG, [], { name: 'Papel-filtro', anchor: em(12, 20, Z + 1), pilha: pilhaP, usados: usados, info: 'Um disco por ponto, do diâmetro do molde. Não deixa o solo grudar no prato.' });
    const moM = soilM(), moG = grp(48, 22), mo = CO.molde(d, moG, CIL, { solo: moM }); item('mol', 'molde', moG, { name: 'Molde cilíndrico', lip: CIL.H, hw: 9.5, semGiro: true, tare: 2386, home0: em(48, 22), ref: mo, mat: moM });
    // invisível, só para a mira: o vão do anel e o espaço entre os tirantes valem como a peça
    const naMira = function (g, r, h, y) { const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 24), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); m.position.y = y + h / 2; g.add(m); }; naMira(pbG, 4.6, 13, 1);
    const clG = grp(72, 22); CO.colar(d, clG, CIL); naMira(clG, CIL.R, 0.1, 2.4); item('colar', 'colar', clG, { name: 'Cilindro complementar', lip: 5, hw: 9.5, home0: em(72, 22) });
    // deitado na bancada, com o pé para a direita; a origem fica no meio do tubo
    const PE = 23, SR = SOQ.r + 0.46, sqG = grp(32, 79, Z + SR), sqI = new T.Group(); sqI.position.y = -PE; sqG.add(sqI); const sq = CO.soquete(d, sqI, SOQ); sq.peso(0); sqG.rotation.z = Math.PI / 2; item('soq', 'soquete', sqG, { name: 'Soquete de 2,5 kg', lip: PE, hw: 23, pe: PE, home0: em(32, 79, Z + SR), restRot: [0, 0, Math.PI / 2], restZ: SR, ref: sq });
    const rgG = grp(76, 74); CO.regua(d, rgG); item('regua', 'regua', rgG, { name: 'Régua biselada', lip: 0.6, hw: 15, home0: em(76, 74) });

    // ================================================= bandeja com o solo e a água
    const mSolo = soilM(); mSolo.color.set('#ffffff'); mSolo.vertexColors = true; const TX = 136, TY = 56, bdG = grp(TX, TY), bd = CO.bandeja(d, bdG, { solo: mSolo }); station('tray', bdG, [em(TX, TY, Z + 2.2)], { name: 'Bandeja com o solo', anchor: em(TX, TY, Z + 4), ref: bd, mat: mSolo });
    const piG = grp(112, 18); REC.pisseta({ T: T, M: M, MT: MT, put: P.put, lathe: P.lathe }, piG, { label: 'Água destilada' }); item('pisseta', 'pisseta', piG, { name: 'Pisseta', lip: 18, hw: 4.5, tilt: 0.72, home0: em(112, 18) });
    const p2G = grp(136, 18), p2 = SED.proveta250(d, p2G); item('p250', 'proveta250', p2G, { name: 'Proveta de 250 cm³', lip: p2.H, hw: 2.1, tilt: 1.45, home0: em(136, 18), ref: p2 });
    const coM = soilM(), coG = grp(192, 74), coS = REC.concha({ T: T, M: M, K: K, put: P.put }, coG, { scale: 1, soilMat: coM }).soil; item('concha', 'concha', coG, { name: 'Concha', lip: 2, hw: 8, load: 0, home0: em(192, 74), mat: coM, show: function () { SYS.scoopLoad(coS, this.load / 750); } });
    const espG = grp(186, 58); REC.espatula({ T: T, M: M, put: P.put }, espG, { scale: 1 }).position.y = 0.14; const espM = soilM(0.7), espS = new T.Mesh(new T.SphereGeometry(1, 16, 10), espM); espS.scale.set(1.5, 0.45, 0.75); espS.position.set(-6.6, 1.05, 0); espS.visible = false; espG.add(espS); item('esp', 'esp', espG, { name: 'Espátula', lip: 0.5, hw: -6, home0: em(186, 58), snd: 'concha', carga: null, solo: espS });

    // ================================================= pesar, extrair e tirar a umidade
    const BAL = root.EduSolosModels.balancas; function balanca(id, x, w, dep, round, nome, lcd, extra, info) { const g = new T.Group(); root3.add(g); const b = BAL.bancada({ T: T, M: M, MT: MT, Z: Z, bx: P.bx, cyl: P.cyl, put: P.put }, g, x, 4, w, dep, Z + 6.8, round, lcd, extra); station(id, g, [b.pan], { name: nome, readout: { key: id, post: 2 }, pan: b.pan, tex: b.tex, anchor: b.pan, info: info }); return b; }
    const bG = balanca('balG', 180, 30, 36, 0, 'Balança de 20 kg', { digits: 5, unit: 'g' }, { placa: '20 kg   d = 1 g', placaBg: '#2f5d8a', corpo: '#3f5568' }, 'Precisão de 1 g. Pesa o molde, vazio e com o solo compactado.');
    const exG = grp(362, 71), ex = CO.extrator(d, exG, CIL); station('ext', exG, [em(362, 71, Z + ex.topo), em(362, 71, Z + ex.topo + CIL.H)], { name: 'Extrator', anchor: em(362, 71, Z + ex.topo), ref: ex, info: 'Macaco hidráulico. O êmbolo empurra o solo por baixo, e o prato de trava segura o molde.' });
    const tvG = grp(321, 66); CO.trava(d, tvG, CIL); naMira(tvG, CIL.R + 0.1, 0.1, 0.6); item('trava', 'trava', tvG, { name: 'Prato de trava', lip: 1.7, hw: 12.9, semGiro: true, home0: em(321, 66) });
    const cpM = soilM(0.6), cpG = L.grp(root3, 0, 0, -400), cp = CO.corpo(d, cpG, CIL, { solo: cpM }); cpG.visible = false; item('corpo', 'corpo_prova', cpG, { name: 'Corpo de prova', lip: CIL.H, hw: 5, noDrop: true, home0: [0, 0, -400], ref: cp, mat: cpM });
    const bP = balanca('bal', 274, 24, 30, 7.4, 'Balança de precisão', { digits: 6, unit: 'g' }, { placa: '500 g   d = 0,01 g', placaBg: '#8a2f2f' }, 'Precisão de 0,01 g. Pesa as cápsulas.');
    const SE = root.EduSolosCapsulas.scene(L, { aqui: true, des: 324, x: 290, y: 64, cols: 4, filas: 3, taras: [14.62, 14.91, 15.08, 14.77, 15.23, 14.85, 15.11, 14.69, 14.97, 15.02, 14.81, 15.17], mat: function () { return soilM(0.6); } });
    const cad = grp(246, 66); K.caderno(cad, 0, 0, 0); station('caderno', cad, [], { name: 'Caderno', anchor: em(246, 66, Z + 2) });

    const grM = soilM(0.4), grains = SYS.soilGrains(L, 14, 0.42, grM);
    return {
      T: T, Z: Z, SOIL: SOIL, LR: L.LR, scene: L.scene, cam: L.cam, root3: root3, IT: IT, ST: ST, mats: MT, posOf: L.posOf, setPos: L.setPos, paint: function () {}, grains: grains, grM: grM, drops: [], redraw: P.redraw, pinta: pinta, tinta: tinta,
      CAPS: SE.CAPS, estufa: SE.estufa, GIRO: SE.GIRO, CIL: CIL, SOQ: SOQ, EN: EN, BASE_H: CO.BASE_H, CHAO: [BX, BY, BH], EXT: em(362, 71, Z + ex.topo), TRAY: em(TX, TY, Z), BAND: { W: 60, D: 42 },
      SPOTS: [{ n: 'Montagem do molde', x: 38, y: 148, yaw: 0, pitch: -0.56 }, { n: 'Bandeja e água', x: 142, y: 148, yaw: 0, pitch: -0.52 }, { n: 'Balanças e extrator', x: 336, y: 150, yaw: 0.35, pitch: -0.46 }, SE.SPOT],
      BOUNDS: L.BOUNDS, BLOCKED: L.BLOCKED, DROPS: [{ z: Z, x0: 4, x1: 446, y0: 6, y1: 86 }],
      FOC: Object.assign({ bal: { eye: [bP.pan[0], bP.pan[1] + 36, Z + 28], at: [bP.pan[0], bP.pan[1], Z + 7] }, balG: { eye: [bG.pan[0], bG.pan[1] + 46, Z + 38], at: [bG.pan[0], bG.pan[1] + 4, Z + 7] } }, SE.FOC)
    };
  }
  root.EduSolosPcScene = cena;
})(this);
