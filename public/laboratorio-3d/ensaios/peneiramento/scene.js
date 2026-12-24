// Ensaio 6, Granulometria por peneiramento (ABNT NBR 7181): a cena.
// Na bancada de Caracterização (coordenadas do laboratório), só para este ensaio. As peneiras saem da prateleira de verdade, a
// lavagem é no tanque da sala e a estufa fica na bancada da frente, como no ensaio 5.
(function (root) {
  'use strict';
  // aberturas em mm, da maior para a menor. Os índices valem para tudo: classe i é o que fica retido na peneira i
  const AB = [50, 38, 25, 19, 9.5, 4.8, 2, 1.2, 0.6, 0.42, 0.25, 0.15, 0.075], NOME = ['50', '38', '25', '19', '9,5', '4,8', '2,0', '1,2', '0,6', '0,42', '0,25', '0,15', '0,075'];
  const FILAS = [{ z: 140, it: [0, 1, 2, 3, 4, 5, 'tampa'] }, { z: 174, it: [6, 7, 8, 9, 10, 11, 12, 'fundo'] }], GAP = [30, 28, 26, 24, 22, 20, 16, 12, 10, 9, 8, 7, 6];
  function cena(opt) {
    const SOIL = opt.soil, SYS = root.EduSolosSystems, REC = root.EduSolosModels.recipientes, LIM = root.EduSolosModels.limites, CAR = root.EduSolosModels.car, PN = root.EduSolosModels.peneiramento;
    const L = SYS.labScene(opt, { active: ['pen', 'lim'], leva: { pic: -40, sed: -192 }, staticOven: false, bench: 'car', BL: 480, target: [260, 60, 60], shadow: { left: -260, right: 260, top: 200, bottom: -200, near: 100, far: 2600 }, hide: function (lab) { return daPrateleira(lab, opt.T); } });
    const T = L.T, K = L.K, MT = L.MT, M = L.M, P = L.P, Z = L.Z, root3 = L.root3, IT = L.IT, ST = L.ST, item = L.item, station = L.station, grp = L.grp, d = { T: T, M: M, MT: MT, K: K, P: P, lathe: P.lathe };
    const SECO = MT.col(SOIL.cor), MOLH = MT.col(SOIL.cor).multiplyScalar(0.5);
    function soilM() { return L.soilMat(SECO.clone()); }
    // u de 0 (seco) a 1 (encharcado)
    function pinta(m, u) { m.color.copy(SECO).lerp(MOLH, Math.min(1, Math.max(0, u))); m.roughness = 0.94 - 0.5 * Math.min(1, u); }
    // solo dentro de uma peça: camada baixa vira grãos. mostra(massa em g, tamanho em mm)
    function solo(g, o) {
      const m = o.mat, v = SYS.soilView(T, { g: g, layer: o.layer, mat: m, r: o.r, y: o.y, n: 90, lvl: function (q, h) { q.visible = h > 0.05; q.scale.y = Math.max(0.01, h); } });
      return function (massa, mm) { v(massa > 0.05 ? { ret: mm >= 4.8 ? '4,8 mm' : mm >= 1 ? '2,0 mm' : '0,42 mm' } : null, massa / 1000 * o.alt, massa / 1000); };
    }
    // ================================================= trecho 1: amostra, balanças e concha
    const cad = grp(root3, 76, 74, Z); K.caderno(cad, 0, 0, 0); station('caderno', cad, [], { name: 'Caderno', anchor: [76, 74, Z + 2] });
    const lixG = grp(root3, 32, 48, 0); root.EduSolosModels.mobiliario.lixeirasLab({ T: T, K: K, M: M, MT: MT }, lixG, { so: 'solo', aberta: true });
    station('lixo', lixG, [], { name: 'Lixeira de solo', anchor: [32, 48, 53], info: 'Para o solo já pesado.' });
    function bacia(id, x, y, nome, tara) {
      const g = grp(root3, x, y, Z), m = soilM(); REC.bacia({ M: M, lathe: P.lathe }, g, { scale: 0.86, segs: 48 });
      const h = P.lathe(g, [[0.01, 0], [9.4, 0], [12.4, 3.4], [10.6, 4.2], [5.6, 4.9], [0.01, 5.1]], m, 0, 0, 0, 40); h.position.y = 0.55; h.visible = false;
      item(id, 'saco', g, { name: nome, lip: 7.3, hw: 14.6, tilt: 0.95, home0: [x, y, Z], tare: tara, mat: m, mostra: function (q) { h.visible = q > 1; h.scale.set(0.55 + 0.45 * Math.min(1, q / 900), Math.max(0.12, q / 1000), 0.55 + 0.45 * Math.min(1, q / 900)); } });
    }
    bacia('amostra', 92, 34, 'Bacia da amostra', 318.5); bacia('passou', 129, 34, 'Bacia de pesagem', 316.9);
    const conG = grp(root3, 112, 76, Z), conS = REC.concha({ T: T, M: M, K: K, put: P.put }, conG, { scale: 0.78, soilMat: soilM() }).soil;
    item('concha', 'concha', conG, { name: 'Concha', lip: 1.6, hw: 6, tilt: 1.05, load: 0, home0: [112, 76, Z], snd: 'concha', show: function () { SYS.scoopLoad(conS, IT.concha.load / SYS.CONCHA); } });
    function balanca(id, x0, w, dep, round, nome, dig, extra, info) { const g = new T.Group(); root3.add(g); const b = root.EduSolosModels.balancas.bancada({ T: T, M: M, MT: MT, Z: Z, bx: P.bx, cyl: P.cyl, put: P.put }, g, x0, 8, w, dep, Z + 6.8, round, { digits: dig, unit: 'g' }, extra); station(id, g, [b.pan], { name: nome, readout: { key: id, post: 0 }, pan: b.pan, tex: b.tex, anchor: b.pan, info: info }); return b; }
    balanca('balG', 150, 32, 38, 0, 'Balança de 5 kg', 6, { corpo: '#4f6f8f', prato: 21, placa: '5 kg   d = 0,5 g', placaBg: '#22384f' }, 'Balança de 5 kg com precisão de 0,5 g: a que a norma pede para grãos de 5 a 25 mm. Clique nela para zerar com a bacia vazia no prato (tara).'); const bP = balanca('bal', 188, 22, 30, 7.6, 'Balança de precisão', 6, { redoma: 9.6, placa: '200 g   d = 0,01 g', placaBg: '#8a2f2f' }, 'Balança com precisão de 0,01 g. Clique nela para zerar com a cuba vazia no prato (tara).');
    const cuG = grp(root3, 199, 67, Z), cuM = soilM(), cu = PN.cuba(d, cuG, { soilMat: cuM }); item('cuba', 'pan', cuG, { name: 'Cuba de pesagem', sozinha: true, tare: 41.36, lip: 3.2, hw: 7.5, tilt: 1.2, home0: [199, 67, Z], mat: cuM, snd: 'capsula', mostra: solo(cuG, { layer: cu.soil, mat: cuM, r: 5.4, y: 0.5, alt: 4 }) });
    const esG = grp(root3, 252, 80, Z); CAR.buildEscova(d, esG); item('escova', 'escova_malha', esG, { name: 'Escova de cerdas metálicas', drag: false, lip: 3, hw: 6, home0: [252, 80, Z], snd: 'escova_malha' });
    // três cápsulas para a umidade higroscópica, numa bandeja que vai inteira à estufa
    const BX = 146, BY = 72, bcG = grp(root3, BX, BY, Z), bc = LIM.bandejaCapsulas(d, bcG, { cols: 3, filas: 1 }), CAPS = []; item('band', 'band_cap', bcG, { name: 'Bandeja das cápsulas', lip: 4, hw: 14, luva: 12.6, luvaY: 1.6, home0: [BX, BY, Z], vagas: bc.vagas, snd: 'bandeja' });
    [11.84, 12.07, 11.69].forEach(function (tara, i) { const v = bc.vagas[i], h0 = [BX + v[0], BY + v[1], Z + v[2]], g = grp(root3, h0[0], h0[1], h0[2]), m = soilM(), s = REC.capsulaNumerada({ T: T, M: M, MT: MT, lathe: P.lathe }, g, { label: 'C-' + (i + 1), soilMat: m }).soil; CAPS.push(item('cap' + (i + 1), 'capsula', g, { name: 'Cápsula C-' + (i + 1), n: i + 1, vaga: i, tare: tara, lip: 3.85, hw: 3.4, home0: h0, mat: m, mostra: function (q) { s.visible = q > 0.5; s.scale.y = Math.max(0.15, q / 11 * 1.15); } })); });

    // ================================================= prateleira: treze peneiras, tampa e fundo
    const PEN = [];
    FILAS.forEach(function (f) {
      const passo = 230 / f.it.length;
      f.it.forEach(function (k, i) {
        const x = 170 + passo * (i + 0.5), z = f.z + 2.2, g = grp(root3, x, 11, z), fin = i % 2 ? 'inox' : 'brass', m = soilM(), casa = [x, 11, z];
        if (k === 'tampa') { CAR.buildTampa(d, g, { r: 10.65, h: 1.6, finish: 'inox' }); item('tampa', 'tampa', g, { name: 'Tampa', lip: 1.6, hw: 10.6, home0: casa, alt: 1.6 }); return; }
        if (k === 'fundo') { const q = CAR.buildFundo(d, g, { r: 10.4, h: 3.2, finish: 'inox', soil: true, soilMat: m }); item('fundo', 'fundo', g, { name: 'Fundo', lip: 3.2, hw: 10.4, tilt: 1.3, home0: casa, alt: 3.2, mat: m, mostra: solo(g, { layer: q.soil, mat: m, r: 8.4, y: 0.7, alt: 2.3 }) }); return; }
        const q = CAR.buildPeneira(d, g, { r: 10.4, h: 4.5, brass: fin === 'brass', mm: NOME[k] + ' mm', subLabel: 'NBR 7181', gapPx: GAP[k], soilMat: m });
        PEN[k] = item('p' + k, 'sieve', g, { name: 'Peneira de ' + NOME[k] + ' mm', i: k, ab: AB[k], lip: 4.5, hw: 10.4, tilt: 1.3, home0: casa, casa: casa, leque: [0, 4.4, 0], alt: 4.5, mat: m, mostra: solo(g, { layer: q.soil, mat: m, r: 8.4, y: 1.25, alt: 2.3 }) });
      });
    });

    // o fundo da prateleira também é alvo, atrás das peneiras: é onde se guarda a que está na mão
    const prG = new T.Group(), prM = new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }); root3.add(prG);
    const prB = new T.Mesh(new T.BoxGeometry(230, 64, 0.3), prM); prB.position.set(285, 172, 0.25); prB.castShadow = false; prG.add(prB);
    station('prat', prG, [], { name: 'Prateleira das peneiras', anchor: [285, 11, 150], info: 'Cada peneira volta para o lugar dela.' });

    // segundo fundo: a peneira de 2,0 mm viaja nele até o tanque, enquanto o outro leva a de 0,075 mm
    const f2G = grp(root3, 344, 58, Z); CAR.buildFundo(d, f2G, { r: 10.4, h: 3.2, finish: 'inox' }); item('fundo2', 'fundo2', f2G, { name: 'Segundo fundo', lip: 3.2, hw: 10.4, home0: [344, 58, Z], alt: 3.2 });

    // ================================================= trecho 2: lugar da pilha e agitador
    const AX = 432, AY = 27, agG = grp(root3, AX, AY, Z), ag = CAR.buildAgitador(d, agG, { mode: 'empty', stack: [] }); ag.setClamped(false);
    // o vão entre as hastes também é o agitador, para a mira
    const vao = new T.Mesh(new T.BoxGeometry(26, 40, 22), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })); vao.position.set(0, 35, -1); vao.castShadow = false; agG.add(vao);
    station('agit', agG, [[AX, AY - 1, Z + ag.plateZ]], { name: 'Agitador de peneiras', anchor: [AX, AY, Z + 22], ag: ag, info: 'Vibra a pilha toda. Prenda, ligue e espere 10 min.' });

    // ================================================= bandejas da estufa: uma para cada parte lavada
    [['bandG', 398, 'Bandeja do material grosso', 'G', 284.35], ['bandF', 438, 'Bandeja do material fino', 'F', 281.9]].forEach(function (q) { const g = grp(root3, q[1], 62, Z), m = soilM(), b = PN.bandeja(d, g, { soilMat: m }); item(q[0], 'pan', g, { name: q[2], parte: q[3], tare: q[4], leque: [0, 5.4, 0], luva: 12.1, lip: 3, hw: 10.5, tilt: 1.2, home0: [q[1], 62, Z], mat: m, snd: 'bandeja', mostra: solo(g, { layer: b.soil, mat: m, r: 6.6, y: 0.5, alt: 2.8 }) }); });

    // ================================================= tanque da sala e estufa da bancada da frente
    const pG = grp(root3, 618, 892, 0), alvo = new T.Mesh(new T.BoxGeometry(98, 24, 98), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })); alvo.position.y = 96; alvo.castShadow = false; pG.add(alvo);
    station('pia', pG, [], { name: 'Tanque de lavagem', anchor: [618, 900, 92], info: 'Torneira e ralo. Segure a peneira debaixo da água até ela sair limpa.' });
    const FR = SYS.FRENTE, estufa = root.EduSolosOven.scene(L, { x: 394, accepts: ['pan', 'band_cap'], vagas: [[417, 23, Z + 16.4], [417, 13.5, Z + 31.4], [417, 31, Z + 31.4]], em: FR });

    const grM = soilM(), grains = SYS.soilGrains(L, 14, 0.42, grM);
    return {
      T: T, Z: Z, SOIL: SOIL, LR: L.LR, scene: L.scene, cam: L.cam, root3: root3, IT: IT, ST: ST, mats: MT, PEN: PEN, CAPS: CAPS, AB: AB, NOME: NOME, estufa: estufa, pinta: pinta, redraw: P.redraw, posOf: L.posOf, setPos: L.setPos, paint: function () {}, grains: grains, grM: grM, drops: [], GIRO: FR.giro, MOLH: MOLH,
      BICO: [618, 921.5, 99.5], LAVA: [618, 916.5, 77], TANQUE: { x: 618, y: 892, w: 75.6, d: 75.6, fundo: 12.9, cheio: 11, cor: MT.col(SOIL.cor).multiplyScalar(0.72) },   // a peneira fica dentro do tanque, abaixo da borda
      APOIO: { fundo2: [582, 856, 84.3], fundo: [654, 856, 84.3] },   // cantos da beirada do tanque: o fundo espera ali a lavagem, e o conjunto fica ali depois
      PARADA: [[229, 33, Z], [229, 58, Z], [252, 32, Z]],   // onde fica na bancada a peneira que tem solo
      MONTA: [274, 60, Z],   // onde a pilha se monta, na frente da prateleira
      SPOTS: [{ n: 'Amostra e balanças', x: 146, y: 146, yaw: 0, pitch: -0.56 }, { n: 'Peneiras', x: 290, y: 146, yaw: 0, pitch: -0.3 }, { n: 'Bandejas e agitador', x: 416, y: 146, yaw: 0, pitch: -0.56 }, { n: 'Tanque de lavagem', x: 618, y: 800, yaw: Math.PI, pitch: -0.62 }, { n: 'Estufa', x: 150, y: 450, yaw: Math.PI / 2, pitch: -0.36 }],
      BOUNDS: L.BOUNDS, BLOCKED: L.BLOCKED, DROPS: [{ z: Z, x0: 63, x1: 477, y0: 6, y1: 86 }, { z: Z, x0: 6, x1: 86, y0: 414, y1: 856 }],
      FOC: { bal: { eye: [bP.pan[0], bP.pan[1] + 36, Z + 28], at: [bP.pan[0], bP.pan[1], Z + 7] }, est: estufa.foco }
    };
  }
  // as peneiras paradas da prateleira saem: o ensaio põe as dele no mesmo lugar. As tábuas ficam
  function daPrateleira(lab, T) {
    const l = [], v = new T.Vector3(); lab.scene.updateMatrixWorld(true);
    lab.zones.car.traverse(function (o) { if (o.type !== 'Group' || o.parent === lab.zones.car) return; o.getWorldPosition(v); if ((Math.abs(v.y - 142.2) < 0.3 || Math.abs(v.y - 176.2) < 0.3) && v.x > 170 && v.x < 400 && v.z < 30) l.push(o); });
    return l;
  }
  root.EduSolosPenScene = cena;
})(this);
