// Ensaio 3 do EduSolos, Umidade por métodos rápidos: a cena 3D (bancada, objetos IT e estações ST).
// Quatro postos na bancada, como o Samuel pediu (19/12/2026): a amostra com a balança de precisão; o speedy
// (DNIT 456/2025-ME); o álcool, num pote mexido com a espátula até secar (DNER-ME 088/94, cancelada, usada
// como base); e a frigideira no fogareiro, mexida com a espátula, com a balança de 1,5 kg e a placa de vidro
// (DNIT 456/2025-ME). O fósforo acende o álcool e o fogareiro.
// A sala, a luz e a bancada vêm de engine/models.js; os materiais, de engine/mats.js; o speedy, do kit (world.js).
// Coordenadas do mundo (x, y, z) em cm: x ao longo da bancada, y em profundidade (0 = parede), z para cima.
// Three.js usa (x, z, y).
(function (root) {
  function buildUmiScene(opt) {
    const T = opt.T, K = opt.kit;
    const MT = root.EduSolosMats(T), M = MT.M;
    const P = root.EduSolosModels(T, K, M);
    const SOIL = opt.soils[0];
    const Z = 90, BL = 330;
    const ROOM = { x0: -70, x1: BL + 80, y0: -16, y1: 260, h: 290 };

    const scene = new T.Scene();
    scene.background = MT.col('#cfc5b3');
    P.lights(scene, MT, { target: [170, 60, 60], shadow: { left: -260, right: 260, top: 200, bottom: -200, near: 100, far: 2600 } });
    const cam = new T.PerspectiveCamera(58, 1.6, 2, 3000);
    const put = P.put, bx = P.bx, cyl = P.cyl, lathe = P.lathe, label = P.label, rock = P.rock;
    function grp(p, x, y, z) { return K.pivot(p, x, y, z); }

    // ---- textura do solo, úmido (escuro) e seco (claro); a cor do solo no recipiente vai de um ao outro
    let seed = 41;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    const soilTex = P.canvasTex(256, 256, function (g, w, h) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        const r = 0.8 + rnd() * 2.2;
        g.fillStyle = rnd() < 0.5 ? 'rgba(255,245,225,.45)' : 'rgba(60,35,20,.35)';
        g.beginPath(); g.ellipse(rnd() * w, rnd() * h, r, r * 0.7, rnd() * 3, 0, 6.2832); g.fill();
      }
    });
    soilTex.wrapS = soilTex.wrapT = T.RepeatWrapping;
    const COR_SECO = MT.col(SOIL.cor);
    const COR_UMIDO = MT.col(SOIL.cor).multiplyScalar(0.55);
    function soilM() { return new T.MeshLambertMaterial({ color: COR_UMIDO.clone(), map: soilTex }); }

    const root3 = new T.Group();
    scene.add(root3);
    // sala comum (engine/labroom.js): o laboratório inteiro em volta do balcão; sem ela, a sala própria de antes
    const LR = opt.B && opt.labOpt && root.EduSolosLabRoom ? root.EduSolosLabRoom({ T: T, P: P, M: M, MT: MT, kit: K, B: opt.B, labOpt: opt.labOpt, active: ['umi'], c: 860, front: 940 }) : null;
    if (LR) { root3.add(LR.g); LR.env(scene, cam); LR.walk.mark(-2, 0, BL + 2, 94); }
    const room = LR ? LR.room : P.room(root3, ROOM, { windows: [[0, 128, 154, 236], [190, 318, 154, 236]], lamps: { xs: [60, 200, 330], ys: [60, 170] } });
    P.bench(root3, BL, Z, { pillars: [0, 160, 320] });

    const IT = {}, ST = {};
    // poses na mão centralizadas em engine/poses.js
    function item(id, kind, g, o) {
      const hd = root.EduSolosPoses ? root.EduSolosPoses.get(kind) : [];
      const it = Object.assign({ id: id, kind: kind, g: g, slot: null, drag: true, lip: 4, on: null, show: function () {}, holdOffset: hd[0], holdRot: hd[1] }, o || {});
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
    const FLAME = new T.MeshBasicMaterial({ color: '#ff7b1c', transparent: true, opacity: 0.82, depthWrite: false });
    const FLAME_A = new T.MeshBasicMaterial({ color: '#ff6a14', transparent: true, opacity: 0.72, depthWrite: false });
    const FLAME_Y = new T.MeshBasicMaterial({ color: '#ffbd38', transparent: true, opacity: 0.68, depthWrite: false, blending: T.AdditiveBlending });
    const FLAME_G = new T.MeshBasicMaterial({ color: '#4aa2ff', transparent: true, opacity: 0.58, depthWrite: false, blending: T.AdditiveBlending });
    const FLAME_GEO = new T.LatheGeometry([[0.01, 0], [0.58, 0.10], [0.96, 0.28], [0.84, 0.50], [0.52, 0.74], [0.20, 0.90], [0.01, 1.0]].map(function (q) { return new T.Vector2(q[0], q[1]); }), 16);
    function flame(p, cx, cy, cz, r, h, m) {
      const o = new T.Mesh(FLAME_GEO, m || FLAME);
      o.position.set(cx, cz, cy); o.scale.set(r, h, r); o.castShadow = false;
      o.userData.baseH = h; o.userData.baseR = r;
      p.add(o);
      return o;
    }
    // espátula de aço inox com cabo de madeira clara natural (2 talas rebitadas em espiga completa)
    const espM = M.inoxD || M.steel;
    const espWoodCv = document.createElement('canvas'); espWoodCv.width = 128; espWoodCv.height = 64;
    const ewCtx = espWoodCv.getContext('2d');
    ewCtx.fillStyle = '#dcb074'; ewCtx.fillRect(0, 0, 128, 64);
    for (let y = 0; y < 64; y += 3) {
      ewCtx.fillStyle = (y % 6 === 0) ? 'rgba(145,92,38,0.16)' : 'rgba(255,236,195,0.12)';
      ewCtx.fillRect(0, y, 128, 1.5);
    }
    const espWoodTex = new T.CanvasTexture(espWoodCv); espWoodTex.encoding = T.sRGBEncoding;
    const caboM = new T.MeshPhongMaterial({ color: MT.col('#e4bc82'), map: espWoodTex, shininess: 28, specular: MT.col('#6b4f2b') });
    function espatulaG(p) {
      const g = new T.Group(); p.add(g);
      // lâmina reta em aço inox com ponta semicircular arredondada + espiga interna atravessando o cabo
      const sh = new T.Shape();
      sh.moveTo(8.6, -0.68); sh.lineTo(-7.2, -0.88);
      sh.absarc(-7.2, 0, 0.88, -Math.PI / 2, Math.PI / 2, true);
      sh.lineTo(8.6, 0.68); sh.lineTo(8.6, -0.68);
      const bl = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 }), espM);
      bl.rotation.x = -Math.PI / 2; bl.position.y = 0.24; put(g, bl);
      // duas talas planas chanfradas de madeira clara (superior e inferior) deixando a espiga metálica aparente na fenda lateral
      const hSh = new T.Shape();
      hSh.moveTo(1.2, -0.92); hSh.lineTo(8.4, -0.96);
      hSh.absarc(8.4, 0, 0.96, -Math.PI / 2, Math.PI / 2, false);
      hSh.lineTo(1.2, 0.92); hSh.lineTo(1.2, -0.92);
      const scaleGeo = new T.ExtrudeGeometry(hSh, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.10, bevelSize: 0.10, bevelSegments: 2 });
      scaleGeo.rotateX(-Math.PI / 2);
      const topScale = new T.Mesh(scaleGeo, caboM); topScale.position.y = 0.44; put(g, topScale);
      const botScale = new T.Mesh(scaleGeo, caboM); botScale.position.y = -0.22; put(g, botScale);
      // dois rebites metálicos prateados embutidos nas duas faces
      [3.4, 6.6].forEach(function (rx) {
        cyl(g, rx, 0, 0.84, 0.22, 0.08, M.chrome, 14);
        cyl(g, rx, 0, -0.36, 0.22, 0.08, M.chrome, 14);
      });
      return g;
    }
    // camada de solo dentro de um recipiente: um disco que sobe com a massa e muda de cor ao secar
    function soilLayer(p, r, z0) {
      const m = soilM();
      const o = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 30).translate(0, 0.5, 0), m);
      o.position.y = z0; o.scale.set(r, 0.01, r); o.visible = false; p.add(o);
      return { o: o, m: m, r: r, z0: z0 };
    }

    // ---- balança de bancada (geometria 3D centralizada em models/balancas.js)
    function balancaBancada(g, x0, y0, w, d, panTop, round, lcdOpt) {
      return root.EduSolosModels.balancas.bancada(
        { T: T, M: M, MT: MT, Z: Z, bx: bx, cyl: cyl, put: put },
        g, x0, y0, w, d, panTop, round, lcdOpt
      );
    }

    // ================================================= posto 1: amostra e balança de precisão
    const bacia = grp(root3, 28, 50, Z);
    root.EduSolosModels.recipientes.bacia({ M: M, lathe: lathe }, bacia, { scale: 0.72, segs: 52 });
    const baciaM = new T.MeshLambertMaterial({ color: COR_UMIDO.clone(), map: soilTex });
    lathe(bacia, [[0.01, 0.45], [8.2, 0.45], [10.8, 3.6], [9.5, 4.4], [5.4, 5.05], [0.01, 5.25]], baciaM, 0, 0, 0, 40);
    station('bacia', bacia, { name: 'Amostra úmida (' + SOIL.n.toLowerCase() + ')', anchor: [28, 50, Z + 7] });
    const balP = new T.Group(); root3.add(balP);
    const BALP = balancaBancada(balP, 52, 24, 24, 30, Z + 6.8, 0, { digits: 6, unit: 'g' });
    station('bal', balP, { name: 'Balança de precisão (200 g, 0,01 g)', anchor: [BALP.pan[0], BALP.pan[1], BALP.pan[2]], pan: BALP.pan, cap: 200, d: 0.01, tex: BALP.tex });

    // concha de inox curva compartilhada (models/recipientes.js)
    const conchaG = grp(root3, 40, 78, Z);
    const coM = new T.MeshLambertMaterial({ color: COR_UMIDO.clone(), map: soilTex });
    const coSoil = root.EduSolosModels.recipientes.concha(
      { T: T, M: M, K: K, put: put }, conchaG, { scale: 0.78, soilMat: coM }
    ).soil;
    item('concha', 'concha', conchaG, {
      name: 'Concha', lip: 1.6, hw: 6, tilt: 1.05, load: false, home0: [40, 78, Z], snd: 'concha',
      show: function () { coSoil.visible = !!this.load; }
    });
    const cad = grp(root3, 90, 76, Z);
    K.caderno(cad, 0, 0, 0);
    station('caderno', cad, { name: 'Caderno', anchor: [90, 76, Z + 2] });

    // ================================================= posto 2: speedy
    const SPX = 130, SPY = 46;
    const spG = new T.Group(); root3.add(spG);
    const SK = K.speedy(spG, SPX, SPY, Z);
    // amostra que aparece dentro da garrafa (visível com a tampa aberta) e as esferas de aço
    const spSoil = new T.Mesh(new T.CylinderGeometry(3.1, 3.1, 0.3, 20), soilM());
    spSoil.position.set(-SK.dx, SK.H + 0.2, 0); spSoil.visible = false; SK.sp.add(spSoil);
    // a tampa (SK.cap) desenrosca e vai para a bancada, à esquerda do speedy; CAP0 é o lugar dela no aparelho
    const CAP0 = SK.cap.position.clone(), CAPOFF = [SPX - 22, SPY + 14, Z];
    station('speedy', spG, { name: 'Speedy', anchor: [SPX, SPY, Z + 24] });
    // estojo de ampolas CaC2 e esferas (geometria 3D centralizada em models/ensaios-prep.js)
    const ampG = grp(root3, 150, 74, Z);
    root.EduSolosModels.prep.estojoCaC2({ T: T, M: M, MT: MT, K: K, bx: bx, cyl: cyl, put: put, label: label }, ampG);
    station('amp', ampG, { name: 'Ampolas de carbureto e esferas', anchor: [150, 74, Z + 4] });
    const spheresFly = [];
    for (let i = 0; i < 3; i++) { const b = K.sphere(scene, 0, 0, 0, 0.7, M.chrome); b.visible = false; spheresFly.push(b); }
    // a cápsula de carbureto que vai do estojo para a garrafa
    const capFly = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 2.6, 10), MT.lam('#8a6a52')); capFly.visible = false; scene.add(capFly);
    // recipiente metálico de alumínio escovado para pesar a amostra do speedy (base estampada e borda virada)
    const recG = grp(root3, 108, 76, Z);
    lathe(recG, [
      [0.01, 0.06], [2.45, 0.06], [2.62, 0], [2.92, 0.04], [3.06, 0.28], [3.16, 1.2],
      [3.24, 1.35], [3.18, 1.5], [3.26, 2.28], [3.42, 2.42], [3.34, 2.55], [3.15, 2.48],
      [3.04, 2.28], [2.9, 0.45], [2.65, 0.28], [0.01, 0.28]
    ], M.aluD || M.steel, 0, 0, 0, 40);
    const recS = soilLayer(recG, 2.7, 0.3);
    item('rec', 'rec', recG, { name: 'Recipiente do speedy', lip: 2.4, hw: 3, tilt: 1.6, tare: 14.62, home0: [108, 76, Z], snd: 'capsula', sl: recS, cap: 'speedy' });

    // ================================================= posto 3: álcool (pote, frasco, espátula e fósforos)
    // suporte refratário de bancada e pote do álcool (geometria 3D centralizada em models/termicos.js)
    const supA = grp(root3, 196, 52, Z);
    root.EduSolosModels.termicos.suporteAlcool({ T: T, M: M, MT: MT, cyl: cyl, put: put }, supA);
    station('supA', supA, { name: 'Suporte do pote', anchor: [196, 52, Z + 3.4], pos: [196, 52, Z + 3.4] });
    const poteG = grp(root3, 196, 52, Z + 3.4);
    const _pote = root.EduSolosModels.termicos.pote(
      { T: T, M: M, MT: MT, lathe: lathe, soilLayer: soilLayer, flame: flame, FLAME_A: FLAME_A, FLAME_Y: FLAME_Y },
      poteG
    );
    const poteS = _pote.poteS, poteAlc = _pote.poteAlc, fA = _pote.fA;
    item('pote', 'pote', poteG, { name: 'Pote do álcool', lip: 4.8, hw: 5, tilt: 1.6, tare: 62.37, home0: [196, 52, Z + 3.4], home: 'supA', snd: 'capsula', sl: poteS, alc: poteAlc, fl: fA, cap: 'pote' });
    // frasco de álcool etílico
    const alG = grp(root3, 212, 70, Z);
    // frasco de álcool etílico: HDPE translúcido com líquido interno, rótulo técnico + marcação de nível e tampa vermelha com lacre
    const alLiqM = new T.MeshPhongMaterial({ color: MT.col('#d8ecfa'), transparent: true, opacity: 0.45, shininess: 130, depthWrite: false });
    const alLiq = cyl(alG, 0, 0, 0.35, 3.35, 7.6, alLiqM, 28); alLiq.castShadow = false; alLiq.renderOrder = 1;
    const alPl = new T.MeshPhongMaterial({ color: MT.col('#f2f5f8'), transparent: true, opacity: 0.62, shininess: 80, specular: MT.col('#ffffff'), depthWrite: false, side: T.DoubleSide });
    const alBody = lathe(alG, [
      [0.01, 0.1], [2.9, 0.1], [3.35, 0], [3.62, 0.4], [3.62, 10.4],
      [3.42, 11.4], [2.5, 12.7], [1.72, 13.15], [1.62, 13.4], [1.62, 14.4]
    ], alPl, 0, 0, 0, 36);
    alBody.castShadow = false; alBody.renderOrder = 2;
    const alCv = document.createElement('canvas'); alCv.width = 512; alCv.height = 256;
    const ac = alCv.getContext('2d');
    ac.clearRect(0, 0, 512, 256);
    ac.fillStyle = 'rgba(255,255,255,0.92)'; ac.fillRect(24, 24, 240, 208);
    ac.strokeStyle = '#c0392b'; ac.lineWidth = 4; ac.strokeRect(28, 28, 232, 200);
    ac.fillStyle = '#c0392b'; ac.fillRect(28, 28, 232, 46);
    ac.fillStyle = '#ffffff'; ac.textAlign = 'center'; ac.textBaseline = 'middle';
    ac.font = 'bold 24px sans-serif'; ac.fillText('ÁLCOOL ETÍLICO', 144, 52);
    ac.fillStyle = '#222a30'; ac.font = 'bold 22px sans-serif'; ac.fillText('92,8° INPM', 144, 106);
    ac.font = '16px sans-serif'; ac.fillText('HIDRATADO · 1000 mL', 144, 136);
    // losango inflamável vermelho
    ac.save(); ac.translate(144, 186); ac.rotate(Math.PI / 4);
    ac.fillStyle = '#d93829'; ac.fillRect(-18, -18, 36, 36);
    ac.strokeStyle = '#ffffff'; ac.lineWidth = 2; ac.strokeRect(-14, -14, 28, 28);
    ac.restore();
    // marcações de volume na lateral transparente
    ac.strokeStyle = '#8b2d23'; ac.fillStyle = '#8b2d23'; ac.textAlign = 'left'; ac.font = 'bold 14px sans-serif';
    ac.lineWidth = 2; ac.beginPath(); ac.moveTo(350, 36); ac.lineTo(350, 224); ac.stroke();
    for (let m = 1; m <= 4; m++) {
      const yy = 224 - m * 44;
      ac.beginPath(); ac.moveTo(350, yy); ac.lineTo(374, yy); ac.stroke();
      ac.fillText((m * 250) + ' mL', 380, yy + 4);
    }
    const alLabTex = new T.CanvasTexture(alCv); alLabTex.encoding = T.sRGBEncoding;
    const alLabMesh = new T.Mesh(new T.CylinderGeometry(3.66, 3.66, 7.6, 36, 1, true), new T.MeshBasicMaterial({ map: alLabTex, transparent: true, depthWrite: false, side: T.DoubleSide }));
    alLabMesh.position.y = 5.6; alLabMesh.renderOrder = 3; alG.add(alLabMesh);
    const alCap = new T.Group(); alCap.position.y = 14.0; alG.add(alCap);
    const alCapM = new T.MeshPhongMaterial({ color: MT.col('#d93829'), shininess: 80, specular: MT.col('#ff9c90') });
    const alRibM = new T.MeshPhongMaterial({ color: MT.col('#b0281c'), shininess: 60 });
    cyl(alCap, 0, 0, 0, 1.88, 0.36, alRibM, 24);
    cyl(alCap, 0, 0, 0.38, 1.78, 1.52, alCapM, 24);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2;
      const r = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 1.38, 6), alRibM);
      r.position.set(Math.cos(a) * 1.79, 1.12, Math.sin(a) * 1.79); alCap.add(r);
    }
    item('alcool', 'alcool', alG, { name: 'Álcool etílico', lip: 14.4, hw: 1.6, tilt: 1.9, home0: [212, 70, Z], snd: 'pisseta', capG: alCap });
    // caixa de fósforos (geometria 3D centralizada em models/termicos.js)
    const foG = grp(root3, 180, 80, Z);
    const _fo = root.EduSolosModels.termicos.caixaFosforos(
      { T: T, MT: MT, K: K, bx: bx, flame: flame, FLAME: FLAME, FLAME_Y: FLAME_Y },
      foG
    );
    const gaveta = _fo.gaveta, palito = _fo.palito, cabeca = _fo.cabeca, fM = _fo.fM;
    item('fosforo', 'fosforo', foG, { name: 'Fósforos', lip: 2, hw: 4.3, tilt: 0.4, home0: [180, 80, Z], snd: 'saco', fl: fM, cabeca: cabeca, gaveta: gaveta, palito: palito });
    // espátula de aço inox com cabo de madeira, uma só para o pote e para a frigideira
    const espG = grp(root3, 236, 82, Z);
    const espM2 = espatulaG(espG); espM2.position.y = 0.5;
    item('esp', 'esp', espG, { name: 'Espátula', lip: 0.5, hw: -6, tilt: 0.6, home0: [236, 82, Z], snd: 'concha', inC: null, mass: 38.4 });

    // ================================================= posto 4: frigideira, fogareiro, balança de 1,5 kg e vidro
    const fog = grp(root3, 268, 40, Z);
    const _fog = root.EduSolosModels.termicos.fogareiro(
      { T: T, M: M, MT: MT, K: K, cyl: cyl, put: put, flame: flame, FLAME_G: FLAME_G },
      fog
    );
    const fF = _fog.fF;
    station('fog', fog, { name: 'Fogareiro', anchor: [268, 40, Z + 8], pos: [268, 40, Z + 8], fl: fF });
    const frG = grp(root3, 262, 74, Z);
    const _frig = root.EduSolosModels.termicos.frigideira(
      { T: T, M: M, MT: MT, K: K, lathe: lathe, soilLayer: soilLayer, cyl: cyl },
      frG
    );
    const frS = _frig.frS, vapor = _frig.vapor;
    item('frig', 'frig', frG, { name: 'Frigideira com a espátula', lip: 3.3, hw: 10, tilt: 1.3, tare: 374.2, home0: [262, 74, Z], snd: 'bandeja', sl: frS, vapor: vapor, cap: 'frig' });
    const balG = new T.Group(); root3.add(balG);
    const BALG = balancaBancada(balG, 286, 20, 28, 34, Z + 7.9, 11, { digits: 6, unit: 'g' });
    station('balG', balG, { name: 'Balança de 1,5 kg (0,1 g)', anchor: [BALG.pan[0], BALG.pan[1], BALG.pan[2]], pan: BALG.pan, cap: 1500, d: 0.1, tex: BALG.tex });
    // placa de vidro borossilicato lapidada com bordas chanfradas esverdeadas (teste de vapor)
    const viG = grp(root3, 300, 76, Z);
    const vidroM = new T.MeshPhongMaterial({ color: MT.col('#d4f0ec'), transparent: true, opacity: 0.42, shininess: 165, specular: MT.col('#ffffff'), depthWrite: false });
    const vidroEdgeM = new T.MeshPhongMaterial({ color: MT.col('#7eb8ad'), transparent: true, opacity: 0.78, shininess: 140, specular: MT.col('#e4fffb') });
    const vSh = new T.Shape();
    vSh.moveTo(-5.6, -4.2); vSh.lineTo(5.6, -4.2); vSh.quadraticCurveTo(5.9, -4.2, 5.9, -3.9);
    vSh.lineTo(5.9, 3.9); vSh.quadraticCurveTo(5.9, 4.2, 5.6, 4.2);
    vSh.lineTo(-5.6, 4.2); vSh.quadraticCurveTo(-5.9, 4.2, -5.9, 3.9);
    vSh.lineTo(-5.9, -3.9); vSh.quadraticCurveTo(-5.9, -4.2, -5.6, -4.2);
    const vGeo = new T.ExtrudeGeometry(vSh, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 });
    vGeo.rotateX(-Math.PI / 2);
    const vPlate = new T.Mesh(vGeo, vidroM);
    vPlate.position.y = 0.08; vPlate.castShadow = false; vPlate.renderOrder = 2; viG.add(vPlate);
    // moldura periférica translúcida simulando a refração esverdeada típica da borda do vidro
    const vOut = new T.Shape();
    vOut.moveTo(-5.7, -4.3); vOut.lineTo(5.7, -4.3); vOut.lineTo(6.0, -4.0); vOut.lineTo(6.0, 4.0);
    vOut.lineTo(5.7, 4.3); vOut.lineTo(-5.7, 4.3); vOut.lineTo(-6.0, 4.0); vOut.lineTo(-6.0, -4.0); vOut.closePath();
    const vHole = new T.Path();
    vHole.moveTo(-5.55, -4.15); vHole.lineTo(5.55, -4.15); vHole.lineTo(5.82, -3.88); vHole.lineTo(5.82, 3.88);
    vHole.lineTo(5.55, 4.15); vHole.lineTo(-5.55, 4.15); vHole.lineTo(-5.82, 3.88); vHole.lineTo(-5.82, -3.88); vHole.closePath();
    vOut.holes.push(vHole);
    const vEdgeGeo = new T.ExtrudeGeometry(vOut, { depth: 0.44, bevelEnabled: false });
    vEdgeGeo.rotateX(-Math.PI / 2);
    const vEdge = new T.Mesh(vEdgeGeo, vidroEdgeM);
    vEdge.position.y = 0.03; vEdge.castShadow = false; vEdge.renderOrder = 1; viG.add(vEdge);
    // textura procedural de condensação (névoa radial + microgotículas de vapor d'água)
    const fogTex = MT.draw(256, 256, function (g, w, h) {
      g.clearRect(0, 0, w, h);
      const gr = g.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.46);
      gr.addColorStop(0, 'rgba(242,250,255,0.92)');
      gr.addColorStop(0.55, 'rgba(232,245,252,0.68)');
      gr.addColorStop(0.88, 'rgba(225,242,250,0.22)');
      gr.addColorStop(1, 'rgba(225,242,250,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      let s = 913;
      const r0 = function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
      for (let i = 0; i < 140; i++) {
        const a = r0() * Math.PI * 2, d = Math.sqrt(r0()) * w * 0.42;
        const x = w * 0.5 + Math.cos(a) * d, y = h * 0.5 + Math.sin(a) * d;
        const rad = 1.2 + r0() * 3.2;
        g.fillStyle = 'rgba(255,255,255,' + (0.35 + r0() * 0.45).toFixed(2) + ')';
        g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
      }
    });
    const embM = new T.MeshBasicMaterial({ map: fogTex, transparent: true, opacity: 0, depthWrite: false });
    const emb = new T.Mesh(new T.PlaneGeometry(10.8, 7.8), embM); emb.rotation.x = -Math.PI / 2; emb.position.y = 0.52; emb.renderOrder = 3; viG.add(emb);
    item('vidro', 'vidro', viG, { name: 'Placa de vidro', lip: 1, hw: 0, tilt: 0.3, home0: [300, 76, Z], snd: 'placa', embM: embM });

    // ---- grãos caindo (concha)
    const grains = [];
    const grM = new T.MeshLambertMaterial({ color: COR_UMIDO.clone(), map: soilTex });
    for (let i = 0; i < 14; i++) { const gr = rock(root3, 0, 0, 0.45, grM); gr.visible = false; grains.push(gr); }
    const drops = [], dropG = new T.SphereGeometry(0.45, 8, 6), dropM = MT.lam('#dff0ff');
    for (let i = 0; i < 8; i++) { const d = new T.Mesh(dropG, dropM); d.visible = false; scene.add(d); drops.push(d); }
    // ---- anel no alvo
    const ringM = new T.MeshBasicMaterial({ color: '#3ecf6e', transparent: true, opacity: 0.9, depthTest: false });
    const ring = new T.Mesh(new T.RingGeometry(0.84, 1, 48), ringM);
    ring.rotation.x = -Math.PI / 2; ring.renderOrder = 10; ring.visible = false; scene.add(ring);

    root3.traverse(function (m) { if (m.isMesh) m.receiveShadow = true; });
    if (!LR) room.traverse(function (m) { if (m.isMesh) m.castShadow = false; });   // na sala comum, o próprio labroom decide

    // camada de solo de um recipiente: g = massa total úmida (g), dry = 0 (úmido) a 1 (seco)
    function showSoil(it, g, dry, wet) {
      const sl = it.sl;
      if (!sl) return;
      sl.o.visible = g > 0.05;
      const full = it.kind === 'rec' ? 20 : it.kind === 'pote' ? 60 : 230;
      sl.o.scale.set(sl.r * (0.7 + 0.3 * Math.min(1, g / full)), Math.max(0.05, 1.6 * Math.min(1, g / full) * (it.kind === 'frig' ? 1.2 : 1)), sl.r * (0.7 + 0.3 * Math.min(1, g / full)));
      sl.m.color.copy(COR_UMIDO).lerp(COR_SECO, Math.max(0, Math.min(1, dry)));
      if (wet) sl.m.color.multiplyScalar(0.85);
    }

    return {
      T: T, Z: Z, BL: BL, ROOM: ROOM, SOIL: SOIL,
      LR: LR,
      BOUNDS: LR ? LR.bounds : { x0: -40, x1: BL + 50, y0: 108, y1: 240 },
      BLOCKED: LR ? LR.walk.blocked : null,
      SPOTS: [
        { n: 'Amostra e balança', x: 60, y: 146, yaw: 0, pitch: -0.56 },
        { n: 'Speedy', x: 132, y: 146, yaw: 0, pitch: -0.56 },
        { n: 'Álcool', x: 200, y: 146, yaw: 0, pitch: -0.56 },
        { n: 'Frigideira', x: 280, y: 146, yaw: 0, pitch: -0.56 }
      ],
      // onde se pode soltar uma peça: a bancada da frente, fora do speedy e do fogareiro
      DROPS: [{ z: Z, x0: 4, x1: BL - 4, y0: 60, y1: 86 }],
      // vista de perto do speedy: de cima do manômetro
      FOC: { speedy: { eye: [SPX + 6, SPY + 26, Z + 50], at: [SPX + 4, SPY, Z + 20] } },
      scene: scene, cam: cam, root3: root3, IT: IT, ST: ST,
      SK: SK, spSoil: spSoil, CAP0: CAP0, CAPOFF: CAPOFF, SP0: SK.sp.position.clone(), capFly: capFly, spheresFly: spheresFly, cabeca: cabeca, palito: palito,
      grains: grains, grM: grM, drops: drops, ring: ring, ringM: ringM, soilTex: soilTex,
      COR_SECO: COR_SECO, COR_UMIDO: COR_UMIDO, baciaM: baciaM, emb: emb,
      showSoil: showSoil, paint: function () {},
      posOf: posOf, setPos: setPos, mats: MT
    };
  }
  root.EduSolosUmiScene = buildUmiScene;
})(this);
