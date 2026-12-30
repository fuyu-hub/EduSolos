// Ensaio 9, Índice de Suporte Califórnia (ABNT NBR 9895:2025): a cena.
// Na bancada da frente se molda e se monta a expansão; na ilha ficam o tanque, a grelha de escorrer e a prensa, no lugar de sempre.
(function (root) {
  'use strict';
  function cena(opt) {
    const SOIL = opt.soil, SYS = root.EduSolosSystems, MO = root.EduSolosModels, REC = MO.recipientes, CO = MO.compactacao, CB = MO.cbr, CP = root.EduSolosCompactar, CT = root.EduSolosCbrContas;
    const CIL = CP.CIL.grande, EN = CP.energia('grande', 'normal'), SOQ = CP.SOQ[EN.soq], BX = 262, BY = 215, LB = 34, BH = 10, PA = 950, TQ = SYS.ILHA.ponto([CB.LUGAR.tanque[0], CB.LUGAR.tanque[1], 0]);
    // a base de concreto e a bandeja que ficavam no chão da ilha estão em uso aqui na frente
    const L = SYS.labScene(opt, { active: ['cbr'], hide: function (lab) { const q = lab.eq.pc && lab.eq.pc.getObjectByName('bandeja_chao'); return q ? [q] : []; }, ensaio: 'cbr', staticOven: false, BL: 450, mark: [[BX - LB / 2, BY - LB / 2, BX + LB / 2, BY + LB / 2], [TQ[0] - CB.TANQUE.W / 2, TQ[1] - CB.TANQUE.D / 2, TQ[0] + CB.TANQUE.W / 2, TQ[1] + CB.TANQUE.D / 2]], target: [200, 60, 60], shadow: { left: -280, right: 280, top: 220, bottom: -220, near: 100, far: 2600 }, pillars: [0, 150, 300, 440] });
    const T = L.T, K = L.K, MT = L.MT, M = L.M, P = L.P, Z = L.Z, root3 = L.root3, IT = L.IT, ST = L.ST, item = L.item, station = L.station, d = { T: T, M: M, MT: MT, K: K, P: P, lathe: P.lathe }, IL = SYS.ILHA;
    const SECO = MT.col(SOIL.cor), UMIDO = MT.col(SOIL.cor).multiplyScalar(0.4); function soilM(u) { const m = L.soilMat(SECO.clone()); pinta(m, u || 0); return m; }
    // do solo seco ao ar (u = 0) ao bem úmido (u = 1)
    function pinta(m, u) { const k = Math.max(0, Math.min(1, u)); m.color.copy(SECO).lerp(UMIDO, Math.pow(k, 0.65)); m.roughness = 0.95 - 0.35 * k * k; }
    function tom(w) { return (w - SOIL.WH) / (0.2 - SOIL.WH); }
    function grp(x, y, z) { return L.grp(root3, x, y, z == null ? Z : z); } function em(x, y, z) { return [x, y, z == null ? Z : z]; } const WO = SOIL.comp.wot;

    // ================================================= no chão, na frente da bancada: a base rígida
    const bcG = grp(BX, BY, 0); CO.concreto(d, bcG, LB, BH); station('chao', bcG, [[BX, BY, BH]], { name: 'Base de concreto', anchor: [BX, BY, BH + 4], info: 'Base rígida: o golpe vai todo para o solo. Traga o conjunto montado para cá.' });

    // ================================================= moldagem: prato-base, disco espaçador, papel-filtro, molde, colar, soquete e régua
    const naMira = function (g, r, h, y) { const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 24), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); m.position.y = y + h / 2; g.add(m); };
    const pbG = grp(24, 52), base = CO.base(d, pbG, CIL); naMira(pbG, 7, 16, 1); item('prato', 'prato', pbG, { name: 'Prato-base com tirantes', lip: 2, hw: 13.6, semGiro: true, holdOffset: [16, -30, -66], home0: em(24, 52), ref: base });
    const deG = grp(56, 48), de = CB.espacador(d, deG, CIL); item('disco', 'disco_esp', deG, { name: 'Disco espaçador', lip: CIL.disco, hw: 7.6, home0: em(56, 48), ref: de });
    root.EduSolosPapel.cena(L, { x: 80, y: 14, usX: 97, r: CIL.R - 0.05 });
    const moM = soilM(tom(WO)), moG = grp(24, 18), mo = CO.molde(d, moG, CIL, { solo: moM }); item('mol', 'molde', moG, { name: 'Molde cilíndrico', lip: CO.ALTO(CIL), hw: 12.4, semGiro: true, tare: 4218, holdOffset: [17, -20, -56], home0: em(24, 18), ref: mo, mat: moM });
    const clG = grp(52, 18); CO.colar(d, clG, CIL); naMira(clG, CIL.R, 0.1, 2.4); item('colar', 'colar', clG, { name: 'Cilindro complementar', lip: 5, hw: 12.4, home0: em(52, 18) });
    const PE = 31, SR = SOQ.r + 0.46, sqG = grp(37, 81, Z + SR), sqI = new T.Group(); sqI.position.y = -PE; sqG.add(sqI); const sq = CO.soquete(d, sqI, SOQ); sq.peso(0); sqG.rotation.z = Math.PI / 2; item('soq', 'soquete', sqG, { name: 'Soquete de 4,5 kg', lip: PE, hw: 32, pe: PE, holdOffset: [16, -4, -70], home0: em(37, 81, Z + SR), restRot: [0, 0, Math.PI / 2], restZ: SR, ref: sq });
    const rgG = grp(89, 82); CO.regua(d, rgG); item('regua', 'regua', rgG, { name: 'Régua biselada', lip: 0.6, hw: 15, home0: em(89, 82) });

    // ================================================= bandeja com o solo já na umidade ótima, concha e espátula
    const mSolo = soilM(tom(WO)), TX = 136, TY = 54, bdG = grp(TX, TY), bd = CO.bandeja(d, bdG, { solo: mSolo }); station('tray', bdG, [em(TX, TY, Z + 2.2)], { name: 'Bandeja com o solo', anchor: em(TX, TY, Z + 4), ref: bd, mat: mSolo });
    const coM = soilM(tom(WO)), coG = grp(180, 76), coS = REC.concha({ T: T, M: M, K: K, put: P.put }, coG, { scale: 1.1, soilMat: coM }).soil; item('concha', 'concha', coG, { name: 'Concha', lip: 2, hw: 8.6, load: 0, cabe: PA, home0: em(180, 76), mat: coM, show: function () { SYS.scoopLoad(coS, this.load / PA); } });
    const espG = grp(186, 58); REC.espatula({ T: T, M: M, put: P.put }, espG, { scale: 1 }).position.y = 0.14; const espS = new T.Mesh(new T.SphereGeometry(1, 16, 10), soilM(0.7)); espS.scale.set(1.5, 0.45, 0.75); espS.position.set(-6.6, 1.05, 0); espS.visible = false; espG.add(espS); item('esp', 'esp', espG, { name: 'Espátula', lip: 0.5, hw: -6, home0: em(186, 58), snd: 'concha', carga: null, solo: espS });

    // ================================================= balanças, cápsulas, estufa e caderno
    const BAL = MO.balancas; function balanca(id, x, w, dep, round, nome, lcd, extra, info) { const g = new T.Group(); root3.add(g); const b = BAL.bancada({ T: T, M: M, MT: MT, Z: Z, bx: P.bx, cyl: P.cyl, put: P.put }, g, x, 4, w, dep, Z + 6.8, round, lcd, extra); station(id, g, [b.pan], { name: nome, readout: { key: id, post: 2 }, pan: b.pan, tex: b.tex, anchor: b.pan, info: info }); return b; }
    const bG = balanca('balG', 180, 30, 36, 0, 'Balança de 20 kg', { digits: 5, unit: 'g' }, { placa: '20 kg   d = 1 g', placaBg: '#2f5d8a', corpo: '#3f5568' }, 'Precisão de 1 g. Pesa o molde, vazio e com o solo compactado.');
    const bP = balanca('bal', 274, 24, 30, 7.4, 'Balança de precisão', { digits: 6, unit: 'g' }, { placa: '500 g   d = 0,01 g', placaBg: '#8a2f2f' }, 'Precisão de 0,01 g. Pesa as cápsulas.');
    const SE = root.EduSolosCapsulas.scene(L, { aqui: true, des: 324, x: 290, y: 64, cols: 3, filas: 2, taras: [14.62, 14.91, 15.08, 14.77, 15.23, 14.85], mat: function () { return soilM(0.6); } });
    const cad = grp(376, 72); K.caderno(cad, 0, 0, 0); station('caderno', cad, [], { name: 'Caderno', anchor: em(376, 72, Z + 2) });

    // ================================================= expansão: prato perfurado (que vira o conjunto), prato com haste, sobrecarga e relógio
    const c3M = soilM(tom(WO)), c3G = grp(224, 22), c3 = CB.conjunto(d, c3G, CIL, { solo: c3M, n: 3 }); item('cj', 'cj_cbr', c3G, { name: 'Prato-base perfurado', lip: 2, hw: 13.6, semGiro: true, home0: em(224, 22), ref: c3, mat: c3M });
    const haG = grp(208, 62); CB.haste(d, haG); item('haste', 'haste_cbr', haG, { name: 'Prato perfurado com haste', lip: 3, hw: 7.6, home0: em(208, 62) });
    const soG = grp(226, 62); CB.sobrecarga(d, soG); item('sobre', 'sobrecarga', soG, { name: 'Sobrecarga de 4.540 g', lip: 4, hw: 7.6, home0: em(226, 62) });
    const reG = grp(247, 64), re = CB.relogio(d, reG, CIL); re.le(0); item('relogio', 'relogio_cbr', reG, { name: 'Relógio comparador no suporte', lip: 9, hw: 9.2, home0: em(247, 64), ref: re });

    // ================================================= na ilha: tanque, grelha de escorrer e prensa
    const Q = CB.TANQUE, tp = TQ, tqG = grp(tp[0], tp[1], 0), tq = CB.tanque(d, tqG), GT = IL.giro - Math.PI / 2; tqG.rotation.y = GT;
    const vaga = function (i) { const v = Q.vagas[i]; return [tp[0] - v[0], tp[1] - v[1], Q.piso]; }; station('tanque', tqG, [vaga(0), vaga(CB.OCUPA[4])], { name: 'Tanque de imersão', anchor: [tp[0], tp[1], Q.H], ref: tq, info: 'Os corpos de prova 1, 2, 4 e 5 já estão na água. A imersão dura no mínimo 96 h.' });
    [1, 2, 5].forEach(function (n) { const v = vaga(CB.OCUPA[n]), g = grp(v[0], v[1], v[2]), s = soilM(tom(WO + CT.CPS[n - 1].dw)), q = CB.conjunto(d, g, CIL, { solo: s, n: n, leve: true }), mm = CT.incha(CT.CPS[n - 1].exp, 96); g.rotation.y = GT; g.userData.st = 'tanque'; q.porcas(1); q.incha(mm / 10); q.relogio.le(1 + n * 0.13 + mm); });
    const c4M = soilM(tom(WO + CT.CPS[3].dw)), v4 = vaga(CB.OCUPA[4]), c4G = grp(v4[0], v4[1], v4[2]), c4 = CB.conjunto(d, c4G, CIL, { solo: c4M, n: 4, leve: true, abre: true }); c4.porcas(1); c4G.rotation.y = GT; item('cj4', 'cj_cbr', c4G, { name: 'Corpo de prova 4', lip: 19, hw: 13.6, semGiro: true, home0: v4, restRot: [0, GT, 0], ref: c4, mat: c4M });
    // na grelha, o conjunto fica deitado, com a boca para a pessoa e um pouco para baixo
    const LE = CB.LUGAR.escorre, ep = IL.ponto([LE[0], LE[1], Z]), esG = grp(ep[0], ep[1]), DT = CB.deitado(CIL), qd = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), IL.giro).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), DT.giro)), ed = new T.Euler().setFromQuaternion(qd); esG.rotation.y = IL.giro; CB.escorredor(d, esG);
    const escorrePe = CB.ESCORRE.vagas.map(function (v) { return IL.ponto([LE[0] + v, LE[1], Z + CB.ESCORRE.topo]); });
    station('escorre', esG, CB.ESCORRE.vagas.map(function (v) { return IL.ponto([LE[0] + v, LE[1] + DT.y, Z + CB.ESCORRE.topo + DT.z]); }), { name: 'Grelha de escorrer', anchor: [ep[0], ep[1], Z + 3], info: 'O corpo de prova sai do tanque e escorre aqui por 15 min, deitado; depois fica em pé para tirar o prato com a haste.' });
    const LP = CB.LUGAR.prensa, pp = IL.ponto([LP[0], LP[1], Z]), prG = grp(pp[0], pp[1]), pr = CB.prensa(d, prG); prG.rotation.y = IL.giro; const miG = new T.Group(); miG.position.set(pr.eixo[0], 0, pr.eixo[1]); prG.add(miG); naMira(miG, 12, CB.PRENSA.ponta - CB.PRENSA.topo, CB.PRENSA.topo); const naPr = function (x, y, z) { return IL.ponto([LP[0] + x, LP[1] + y, Z + z]); }, eixo = naPr(pr.eixo[0], pr.eixo[1], CB.PRENSA.topo);
    station('prensa', prG, [eixo], { name: 'Prensa CBR', anchor: eixo, ref: pr, info: 'Prensa automática de 50 kN. O pistão tem 49,6 mm, e o prato sobe a 1,27 mm por minuto.' });
    [['sobe', 'Tecla ▲'], ['desce', 'Tecla ▼'], ['corre', 'Tecla ↵']].forEach(function (k) { const g = pr.teclas[k[0]]; station(k[0], g, [], { name: k[1], anchor: naPr(pr.tela[0] + { sobe: -5.2, desce: 0, corre: 5.2 }[k[0]], pr.tela[2] + 3, pr.tela[1] - 6) }); });
    // o relógio e a haste do corpo de prova 4 só existem soltos depois de tirados. Soltos, os dos dois ficam no fundo da ilha, entre a grelha e a prensa, e na frente deles cabe um corpo de prova
    const guarda = { relogio: IL.ponto([75, 13, Z]), rel4: IL.ponto([95, 13, Z]), haste: IL.ponto([113, 13, Z]), haste4: IL.ponto([130, 13, Z]) };
    const r4G = L.grp(root3, 0, 0, -400), r4 = CB.relogio(d, r4G, CIL, { leve: true }); r4G.visible = false; item('rel4', 'relogio_cbr', r4G, { name: 'Relógio comparador no suporte', lip: 9, hw: 9.2, home0: guarda.rel4, ref: r4 });
    const h4G = L.grp(root3, 0, 0, -400); CB.haste(d, h4G); h4G.visible = false; item('haste4', 'haste_cbr', h4G, { name: 'Prato perfurado com haste', lip: 3, hw: 7.6, home0: guarda.haste4 });

    const grM = soilM(tom(WO)), grains = SYS.soilGrains(L, 14, 0.42, grM), ts = [tp[0] + 10, 438], ps = IL.ponto([LP[0], 132, 0]), es = IL.ponto([LE[0], 130, 0]);
    return {
      T: T, Z: Z, SOIL: SOIL, LR: L.LR, scene: L.scene, cam: L.cam, root3: root3, IT: IT, ST: ST, mats: MT, posOf: L.posOf, setPos: L.setPos, paint: function () {}, grains: grains, grM: grM, drops: [], redraw: P.redraw, pinta: pinta, tom: tom,
      CAPS: SE.CAPS, estufa: SE.estufa, GIRO: SE.GIRO, CIL: CIL, SOQ: SOQ, EN: EN, CB: CB, HM: CO.ALTO(CIL), BASE_H: CO.BASE_H - 0.06, CHAO: [BX, BY, BH], TRAY: em(TX, TY, Z), PA: PA, GT: GT, ROT: { tanque: [0, GT, 0], prensa: [0, IL.giro, 0], escorre: [ed.x, ed.y, ed.z] }, ESCORRE_PE: escorrePe, EIXO: eixo, GUARDA: guarda,
      SPOTS: [{ n: 'Montagem do molde', x: 40, y: 150, yaw: 0, pitch: -0.56 }, { n: 'Solo e expansão', x: 190, y: 150, yaw: 0, pitch: -0.52 }, SE.SPOT, { n: 'Tanque de imersão', x: ts[0], y: ts[1], yaw: Math.PI, pitch: -0.72 }, { n: 'Grelha de escorrer', x: es[0], y: es[1], yaw: -Math.PI / 2, pitch: -0.55 }, { n: 'Prensa CBR', x: ps[0], y: ps[1], yaw: -Math.PI / 2, pitch: -0.16 }],
      BOUNDS: L.BOUNDS, BLOCKED: L.BLOCKED, DROPS: [{ z: Z, x0: 4, x1: 446, y0: 6, y1: 86 }, { z: Z, x0: 474, x1: 556, y0: 626, y1: 706 }],
      VISTAS: {
        prensa: { label: 'Penetração', eye: naPr(4, 88, 74), at: naPr(3, 0, 55) }, pistao: { label: 'Encostar o pistão', eye: naPr(-6, 66, 92), at: naPr(pr.eixo[0] + 2, 0, 58) }, visor: { label: 'Leitura', eye: naPr(pr.tela[0], 40, pr.tela[1] + 11), at: naPr(pr.tela[0], pr.tela[2], pr.tela[1]) },
        // de frente para o mostrador e de cima, por fora da parede do tanque
        relogio: function (it) { const p = it.g.position, D = it.g.getWorldDirection(new T.Vector3()), h = p.y + CB.CJ.borda + it.ref.relogio.YC; return { label: 'Relógio comparador', eye: [p.x + D.x * 23, p.z + D.z * 23, h + 21], at: [p.x, p.z, h] }; }
      },
      FOC: Object.assign({ bal: { eye: [bP.pan[0], bP.pan[1] + 36, Z + 28], at: [bP.pan[0], bP.pan[1], Z + 7] }, balG: { eye: [bG.pan[0], bG.pan[1] + 50, Z + 46], at: [bG.pan[0], bG.pan[1] + 4, Z + 10] }, prensa: { eye: naPr(4, 88, 74), at: naPr(3, 0, 55) }, tanque: { eye: [tp[0], tp[1] - 74, 104], at: [tp[0], tp[1], 24] } }, SE.FOC)
    };
  }
  root.EduSolosCbrScene = cena;
})(this);
