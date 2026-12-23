// Cena 3D do Ensaio 4 — Massa específica dos sólidos < 2,0 mm (ABNT NBR 17212:2025).
// Montada na bancada principal de 450 cm do laboratório real (frame: 'bench', active: ['pic']),
// com 2 cápsulas (tara + Ms), 2 béqueres, 2 dispersores + 2 copos, bomba de vácuo 88 kPa,
// 2 picnômetros de 500 cm³, funil, conta-gotas, papel absorvente e termômetro deitado.
(function (root) {
  'use strict';

  function buildPicScene(opt) {
    const T = opt.T, K = opt.kit;
    const SOIL = Array.isArray(opt.soils) ? opt.soils[0] : (opt.soils || { id: 'solo', n: 'Areia siltosa', c: '#8c5e3a', gs: 2.66 });
    const BL = 450, Z = 90;
    const ROOM = { x0: -250, x1: 690, y0: -50, y1: 650, H: 310 };
    const scene = new T.Scene();
    scene.background = new T.Color('#c8d4dc');

    const cam = new T.PerspectiveCamera(56, 16 / 9, 0.5, 2200);
    cam.position.set(160, 152, 200);

    const MT = root.EduSolosMats(T);
    const M = MT.M;
    const P = root.EduSolosModels(T, K, M);
    const bx = P.bx, cyl = P.cyl, put = P.put, lathe = P.lathe, rock = P.rock;

    const MODELS = root.EduSolosModels || {};
    const CAR = MODELS.car || MODELS.ensaiosCar;
    const REC = MODELS.recipientes;
    const BAL = MODELS.balancas;
    const ESC = MODELS.escritorio;
    if (!CAR) throw new Error('EduSolosModels.ensaiosCar ausente. Carregue models/ensaios-car.js.');

    P.lights(scene, MT, { target: [210, 60, 60], shadow: { left: -280, right: 280, top: 220, bottom: -220, near: 100, far: 2600 } });
    const root3 = new T.Group();
    scene.add(root3);

    // Laboratório real (bancada principal 450 cm + bancada lateral esquerda intacta)
    const LR = opt.B && opt.labOpt && root.EduSolosLabRoom
      ? root.EduSolosLabRoom({ T: T, P: P, M: M, MT: MT, kit: K, B: opt.B, labOpt: opt.labOpt, active: ['pic'], c: 860, front: 940 })
      : null;
    if (LR) { root3.add(LR.g); LR.env(scene, cam); LR.walk.mark(-2, 0, BL + 2, 94); }
    const room = LR ? LR.room : P.room(root3, ROOM, { windows: [[0, 128, 154, 236], [190, 318, 154, 236]], lamps: { xs: [60, 200, 340], ys: [60, 170] } });
    if (!LR) P.bench(root3, BL, Z, { pillars: [0, 150, 300, 440] });

    const IT = {}, ST = {};
    function grp(p, x, y, z) { const g = new T.Group(); g.position.set(x, z, y); p.add(g); return g; }
    function posOf(o) { const p = o.g.position; return [p.x, p.z, p.y]; }
    function setPos(o, x, y, z) { o.g.position.set(x, z, y); }
    function item(id, kind, g, extra) {
      g.userData.it = id;
      const o = Object.assign({ id: id, kind: kind, g: g, drag: true, lip: 3, hw: 4, tilt: 0.9 }, extra);
      IT[id] = o;
      return o;
    }
    function station(id, g, slots, extra) {
      g.userData.st = id;
      const o = Object.assign({ id: id, g: g, slots: (slots || []).map(function (p) { return { p: p, it: null }; }) }, extra);
      ST[id] = o;
      return o;
    }

    // Material e geometria orgânica realista de solo arenoso/siltoso granulado (< 2,0 mm)
    function soilM() {
      const c = new T.Color(SOIL && SOIL.c ? SOIL.c : '#8c5e3a');
      return new T.MeshLambertMaterial({ color: c, map: (MT.tex && MT.tex.soil) || null });
    }
    function makeOrganicMoundGeo(segs, amp) {
      const geo = new T.SphereGeometry(1, segs || 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52);
      const pos = geo.attributes.position;
      const a = amp || 0.22;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
        const r = Math.hypot(vx, vz);
        const h = vy * (1 + a * Math.sin(vx * 7.3 + vz * 5.9) * Math.cos(vz * 8.1 - vx * 4.7) * Math.min(1, r * 1.4));
        pos.setY(i, Math.max(0.02, h));
      }
      geo.computeVertexNormals();
      return geo;
    }

    const dCar = { T: T, M: M, MT: MT, P: P };

    // =========================================================================
    // POSTO 1 (X = 16..114): Caderno, Bacia de Solo, Concha, 2 Cápsulas e Balança (0,01 g)
    // =========================================================================

    // 1. Caderno de ensaio (X=22, Y=72)
    const cadG = grp(root3, 22, 72, Z);
    if (ESC && ESC.caderno) ESC.caderno({ T: T, M: M, MT: MT, bx: bx, cyl: cyl, put: put }, cadG, { angle: 0.20, scale: 1.0 });
    else bx(cadG, -7, -9, 0, 14, 18, 0.9, M.pap || M.wall);
    station('caderno', cadG, [], { name: 'Caderno (C)', anchor: [22, 72, Z + 2] });

    // 2. Bacia com amostra de solo seco ao ar (< 2,0 mm) (X=46, Y=36)
    const soloG = grp(root3, 46, 36, Z);
    lathe(soloG, [
      [0.01, 0.25], [7.8, 0.25], [10.4, 2.2], [11.6, 5.2], [12.0, 5.4],
      [11.3, 5.5], [10.8, 4.9], [9.6, 2.2], [7.4, 0.65], [0.01, 0.65]
    ], M.aluD || M.steel, 0, 0, 0, 32);
    const soloMesh = new T.Mesh(makeOrganicMoundGeo(28, 0.24), soilM());
    soloMesh.position.y = 0.7; soloMesh.scale.set(9.6, 3.6, 9.6); soloG.add(soloMesh);
    station('solo', soloG, [], {
      name: 'Amostra de solo (< 2,0 mm)',
      anchor: [46, 36, Z + 5]
    });

    // 3. Concha metálica com cabo virado para o jogador (X=48, Y=70)
    const conchaG = grp(root3, 48, 70, Z);
    conchaG.rotation.y = Math.PI / 2;
    const coM = soilM();
    const coSoil = REC && REC.concha
      ? REC.concha({ T: T, M: M, K: K, put: put }, conchaG, { scale: 0.74, soilMat: coM }).soil
      : new T.Group();
    if (coSoil) coSoil.visible = false;
    item('concha', 'concha', conchaG, {
      name: 'Concha metálica', lip: 1.6, hw: 6, tilt: 1.05,
      home0: [48, 70, Z], restRot: [0, Math.PI / 2, 0],
      load: false,
      show: function () { if (coSoil) coSoil.visible = !!this.load; }
    });

    // 4. Duas cápsulas metálicas numeradas (Cápsula 1 para P-1, Cápsula 2 para P-2)
    function buildCap(id, num, x, y, tare) {
      const capG = grp(root3, x, y, Z);
      lathe(capG, [
        [0.01, 0.08], [2.4, 0.08], [2.9, 0], [3.2, 0.25], [3.2, 3.5], [3.35, 3.75],
        [3.05, 3.85], [2.95, 3.5], [2.95, 0.38], [0.01, 0.38]
      ], M.aluD || M.steel, 0, 0, 0, 32);
      // Faixa colorida sutil para distinguir Cápsula 1 (azul) e Cápsula 2 (âmbar)
      const bandM = MT.lamShared ? MT.lamShared(num === 1 ? '#2563eb' : '#d97706') : MT.lam(num === 1 ? '#2563eb' : '#d97706');
      const band = new T.Mesh(new T.CylinderGeometry(3.24, 3.24, 0.55, 28, 1, true), bandM);
      band.position.y = 2.4; capG.add(band);

      const capSoil = new T.Mesh(makeOrganicMoundGeo(24, 0.20), soilM());
      capSoil.position.y = 0.4; capSoil.scale.set(2.8, 0.01, 2.8); capSoil.visible = false; capG.add(capSoil);
      return item(id, 'capsula', capG, {
        name: 'Cápsula ' + num + ' (P-' + num + ')', num: num, lip: 3.85, hw: 3.4, tilt: 1.2,
        tare: tare, home0: [x, y, Z], soilMesh: capSoil, massG: 0,
        show: function () {
          const m = this.massG || 0;
          capSoil.visible = m > 0.5;
          capSoil.scale.set(2.8, Math.max(0.15, Math.min(2.6, (m / 65) * 2.4)), 2.8);
        }
      });
    }
    buildCap('cap1', 1, 65, 66, 18.42);
    buildCap('cap2', 2, 76, 66, 18.76);

    // 5. Balança de precisão 1,5 kg / 0,01 g (X=86..112, Y=22..54)
    const balG = new T.Group(); root3.add(balG);
    const BAL_OBJ = BAL && BAL.bancada
      ? BAL.bancada(
          { T: T, M: M, MT: MT, Z: Z, bx: bx, cyl: cyl, put: put },
          balG, 86, 22, 26, 32, Z + 7.4, 9.2, { digits: 7, unit: 'g', initialText: '0,00 g' }
        )
      : { pan: [99, 36, Z + 7.4], tex: null };
    const balPan = BAL_OBJ.pan;
    const balTex = BAL_OBJ.tex;
    station('bal', balG, [balPan], {
      name: 'Balança de precisão (0,01 g)',
      accepts: ['capsula', 'picnometro'],
      readout: { key: 'bal', post: 0 },
      anchor: [balPan[0], balPan[1], balPan[2] + 4],
      pan: balPan, tex: balTex
    });

    // =========================================================================
    // POSTO 2 (X = 122..224): 2 Béqueres, Pisseta, 2 Dispersores e 2 Copos
    // =========================================================================

    // 6. Dois béqueres graduados 250 mL para imersão de 12 h (B-1 e B-2)
    function buildBeq(id, num, x, y) {
      const g = grp(root3, x, y, Z);
      const ref = CAR.buildBequerVidro(dCar, g, { demoSoil: false, demoWater: false });
      return item(id, 'bequer', g, {
        name: 'Béquer ' + num + ' (250 mL · P-' + num + ')', num: num, lip: 9.6, hw: 3.5, tilt: 1.0,
        home0: [x, y, Z], ref: ref
      });
    }
    buildBeq('beq1', 1, 128, 58);
    buildBeq('beq2', 2, 141, 58);

    // 7. Pisseta de água destilada (X=135, Y=30)
    const pisG = grp(root3, 135, 30, Z);
    if (REC && REC.pisseta) REC.pisseta({ T: T, M: M, MT: MT, put: put, lathe: lathe }, pisG, { label: 'Água destilada' });
    else K.pisseta(pisG, 0, 0, 0);
    item('pisseta', 'pisseta', pisG, {
      name: 'Pisseta (água destilada)', lip: 18, hw: 4.5, tilt: 0.72,
      home0: [135, 30, Z]
    });

    // 8. Dois dispersores mecânicos (>= 9 000 r/min, sem copo fixo) + dois copos de dispersão
    function buildDispAndCopo(num, x) {
      const dispY = 28, copoY = 66;
      const dG = grp(root3, x, dispY, Z);
      const dRef = CAR.buildDispersor(dCar, dG, { withCup: false });
      const slotPos = [x, dispY + 2.5, Z + 1.9];
      station('disp' + num, dG, [slotPos], {
        name: 'Dispersor ' + num + ' (≥ 9 000 r/min)', num: num,
        accepts: ['copo_disp'],
        anchor: [x, dispY + 3, Z + 16],
        ref: dRef
      });

      const cG = grp(root3, x, copoY, Z);
      const cRef = CAR.buildCopoDispersor(dCar, cG, { demoLevel: 0 });
      item('copo' + num, 'copo_disp', cG, {
        name: 'Copo de dispersão ' + num + ' (P-' + num + ')', num: num, lip: 18.2, hw: 4.8, tilt: 0.85,
        home0: [x, copoY, Z], ref: cRef
      });
      return dRef;
    }
    const disp1Ref = buildDispAndCopo(1, 172);
    const disp2Ref = buildDispAndCopo(2, 204);

    // =========================================================================
    // POSTO 3 (X = 232..314): Funil, Bomba de Vácuo (88 kPa) e Picnômetros P-1 / P-2
    // =========================================================================

    // 9. Funil de vidro haste longa (X=234, Y=72)
    const funG = grp(root3, 234, 72, Z);
    CAR.buildFunilVidro(dCar, funG);
    item('funil', 'funil', funG, {
      name: 'Funil de vidro', lip: 13.5, hw: 4.3, tilt: 0.4,
      home0: [234, 72, Z]
    });

    // 10. Bomba de vácuo (88 kPa) atrás dos dois picnômetros (X=270, Y=24)
    const BMB_X = 270, BMB_Y = 24;
    const bmbG = grp(root3, BMB_X, BMB_Y, Z);
    const bmbRef = CAR.buildBombaVacuo(dCar, bmbG);
    station('bomba', bmbG, [], {
      name: 'Bomba de vácuo (88 kPa)',
      anchor: [BMB_X + 3, BMB_Y, Z + 16],
      ref: bmbRef
    });

    // 11. Pano marrom de bancada + Picnômetros P-1 e P-2 (500 cm³ a 20 °C)
    bx(root3, 248, 42, Z, 44, 24, 0.35, MT.lamShared ? MT.lamShared('#8c6139') : MT.lam('#8c6139'), false);
    const PIC1_POS = [259, 54, Z + 0.42];
    const PIC2_POS = [281, 54, Z + 0.42];

    const pic1G = grp(root3, PIC1_POS[0], PIC1_POS[1], PIC1_POS[2]);
    const pic1Ref = CAR.buildPicnometro(dCar, pic1G, { label: '20 °C · P-1' });
    const pic1 = item('pic1', 'picnometro', pic1G, {
      name: 'Picnômetro P-1 (500 cm³)', num: 1, lip: 26.5, hw: 5.2, tilt: 0.65,
      home0: PIC1_POS.slice(), ref: pic1Ref
    });

    const pic2G = grp(root3, PIC2_POS[0], PIC2_POS[1], PIC2_POS[2]);
    const pic2Ref = CAR.buildPicnometro(dCar, pic2G, { label: '20 °C · P-2' });
    const pic2 = item('pic2', 'picnometro', pic2G, {
      name: 'Picnômetro P-2 (500 cm³)', num: 2, lip: 26.5, hw: 5.2, tilt: 0.65,
      home0: PIC2_POS.slice(), ref: pic2Ref
    });

    // =========================================================================
    // POSTO 4 (X = 314..368): Conta-gotas, Papel Absorvente e Termômetro (deitado)
    // =========================================================================

    // 12. Conta-gotas para ajuste fino do menisco (X=322, Y=70)
    const cgG = grp(root3, 322, 70, Z);
    const cgRef = CAR.buildContaGotas(dCar, cgG);
    item('contagotas', 'contagotas', cgG, {
      name: 'Conta-gotas (menisco)', lip: 1.9, hw: 7.5, tilt: 0.8,
      home0: [322, 70, Z], ref: cgRef
    });

    // 13. Papel absorvente dobrado (X=348, Y=68)
    const papG = grp(root3, 348, 68, Z);
    CAR.buildPapelAbsorvente(dCar, papG);
    item('papel', 'papel', papG, {
      name: 'Papel absorvente', lip: 1.6, hw: 5.5, tilt: 0.4,
      home0: [348, 68, Z]
    });

    // 14. Termômetro 0–50 °C / 0,1 °C deitado horizontalmente na bancada (X=334, Y=42)
    const termG = grp(root3, 334, 42, Z + 0.55);
    if (K.termometro) K.termometro(termG, 0, 0, 0);
    termG.rotation.set(0, 0, Math.PI / 2);
    item('termometro', 'termometro', termG, {
      name: 'Termômetro (0,1 °C)', lip: 1.2, hw: 8, tilt: 0.5,
      home0: [334, 42, Z + 0.55], restRot: [0, 0, Math.PI / 2]
    });

    // =========================================================================
    // MANGUEIRAS DE VÁCUO EM Y + PARTÍCULAS (GRÃOS / GOTAS) + ANEL
    // =========================================================================
    const vacHoseGroup = new T.Group();
    vacHoseGroup.visible = false;
    root3.add(vacHoseGroup);
    const hoseMat = MT.lamShared ? MT.lamShared('#d99e46') : MT.lam('#d99e46');

    function rebuildVacuumHoses(p1, p2, use1, use2) {
      while (vacHoseGroup.children.length) {
        const ch = vacHoseGroup.children[0];
        if (ch.geometry) ch.geometry.dispose();
        vacHoseGroup.remove(ch);
      }
      const src = new T.Vector3(BMB_X + 18.0, Z + 11.2, BMB_Y + 2.0);
      const mid = new T.Vector3((p1[0] + p2[0]) * 0.5, Z + 35.0, (BMB_Y + p1[1]) * 0.5);
      const curves = [
        new T.CatmullRomCurve3([src, new T.Vector3(BMB_X + 12, Z + 26, BMB_Y + 12), mid])
      ];
      if (use1) {
        const dst1 = new T.Vector3(p1[0], p1[2] + 28.4, p1[1]);
        curves.push(new T.CatmullRomCurve3([mid, new T.Vector3(p1[0], Z + 34, p1[1] - 4), dst1]));
      }
      if (use2) {
        const dst2 = new T.Vector3(p2[0], p2[2] + 28.4, p2[1]);
        curves.push(new T.CatmullRomCurve3([mid, new T.Vector3(p2[0], Z + 34, p2[1] - 4), dst2]));
      }
      curves.forEach(function (cv) {
        vacHoseGroup.add(new T.Mesh(new T.TubeGeometry(cv, 18, 0.38, 8, false), hoseMat));
      });
    }

    const grains = [];
    const grM = soilM();
    for (let i = 0; i < 14; i++) {
      const gr = rock(root3, 0, 0, 0.42, grM);
      gr.visible = false; grains.push(gr);
    }
    const drops = [];
    const dropGeo = new T.SphereGeometry(0.32, 8, 6);
    const dropMat = MT.lamShared ? MT.lamShared('#cfefff') : MT.lam('#cfefff');
    for (let i = 0; i < 8; i++) {
      const dr = new T.Mesh(dropGeo, dropMat);
      dr.visible = false; root3.add(dr); drops.push(dr);
    }

    const ringM = new T.MeshBasicMaterial({ color: '#3ecf6e', transparent: true, opacity: 0.9, depthTest: false });
    const ring = new T.Mesh(new T.RingGeometry(0.84, 1, 48), ringM);
    ring.rotation.x = -Math.PI / 2; ring.renderOrder = 10; ring.visible = false; scene.add(ring);

    root3.traverse(function (m) { if (m.isMesh) m.receiveShadow = true; });
    if (!LR) room.traverse(function (m) { if (m.isMesh) m.castShadow = false; });

    // =========================================================================
    // HELPERS DE ANIMAÇÃO (2 DISPERSORES, VÁCUO 88 kPa COM PULSO NA BOMBA + BOLHAS)
    // =========================================================================
    let curKpa = 0, vacClock = 0;
    const dispRefs = { 1: disp1Ref, 2: disp2Ref };

    const animHelpers = {
      setVacuumHoses: function (on, use1, use2) {
        const u1 = on && (use1 !== false);
        const u2 = on && (use2 !== false);
        vacHoseGroup.visible = !!(u1 || u2);
        pic1Ref.parts.rolha.visible = !!u1;
        pic2Ref.parts.rolha.visible = !!u2;
        if (u1 || u2) rebuildVacuumHoses(posOf(pic1), posOf(pic2), u1, u2);
      },
      tickDispersor: function (num, dt, running) {
        if (typeof running === 'undefined') { running = !!dt; dt = num; num = 1; }
        const dr = dispRefs[num];
        if (!dr) return;
        dr.setRunning(!!running, running ? '10000' : '0 RPM');
        if (running) dr.parts.helice.rotation.y += dt * 52;
      },
      tickVacuum: function (dt, active, targetKpa, i1, i2, h1, h2) {
        const goal = active ? (targetKpa != null ? targetKpa : 88) : 0;
        curKpa += (goal - curKpa) * Math.min(1, dt * (active ? 2.4 : 4.2));
        bmbRef.setRunning(!!active);
        const kpaWobble = active ? Math.sin(vacClock * 18) * 0.75 * (curKpa / 88) : 0;
        bmbRef.setKpa(Math.max(0, curKpa + kpaWobble));
        vacClock += dt;
        const f = curKpa / 88;
        // Picnômetros ficam parados: apenas pequenas bolhas sobem dentro do líquido!
        pic1G.rotation.z = 0;
        pic2G.rotation.z = 0;
        pic1Ref.setBubbles(vacClock, active && (i1 || 0) > 0 ? Math.max(0.15, i1 * f) : 0, h1 || 12.6);
        pic2Ref.setBubbles(vacClock + 0.43, active && (i2 || 0) > 0 ? Math.max(0.15, i2 * f) : 0, h2 || 12.6);
        // Bomba de vácuo pulsa suavemente (aumenta e reduz como um balão/pistão)
        if (active && f > 0.05) {
          const pulse = Math.sin(vacClock * 14.5) * 0.032 * f;
          bmbG.scale.set(1 + pulse, 1 - pulse * 0.55, 1 + pulse);
        } else {
          bmbG.scale.set(1, 1, 1);
        }
        return curKpa;
      },
      meniscusFocusFor: function (pic) {
        const p = posOf(pic);
        return {
          eye: [p[0], p[1] + 17, p[2] + 20.8],
          at: [p[0], p[1], p[2] + 20.2]
        };
      },
      wipeDrops: function (pic) {
        if (pic && pic.ref && pic.ref.parts && pic.ref.parts.gotasExt) {
          pic.ref.parts.gotasExt.visible = false;
        }
      }
    };

    return {
      T: T, Z: Z, BL: BL, ROOM: ROOM, SOIL: SOIL, LR: LR,
      BOUNDS: LR ? LR.bounds : { x0: -40, x1: BL + 50, y0: 108, y1: 240 },
      BLOCKED: LR ? LR.walk.blocked : null,
      SPOTS: [
        { n: 'Amostra e balança', x: 66, y: 148, yaw: 0, pitch: -0.52 },
        { n: 'Imersão e dispersores', x: 172, y: 148, yaw: 0, pitch: -0.48 },
        { n: 'Picnômetros e vácuo', x: 268, y: 148, yaw: 0, pitch: -0.48 },
        { n: 'Menisco e termômetro', x: 334, y: 148, yaw: 0, pitch: -0.52 }
      ],
      DROPS: [{ z: Z, x0: 4, x1: (LR && LR.benches && LR.benches.frente ? LR.benches.frente.x1 - 4 : BL - 4), y0: 6, y1: 86 }].concat(
        (LR && LR.benches && LR.benches.esquerda)
          ? [{ z: LR.benches.esquerda.z, x0: LR.benches.esquerda.x0 + 4, x1: LR.benches.esquerda.x1 - 4, y0: LR.benches.esquerda.y0 + 4, y1: LR.benches.esquerda.y1 - 4 }]
          : []
      ),
      FOC: {
        bal: { eye: [balPan[0], balPan[1] + 34, Z + 26], at: [balPan[0], balPan[1], Z + 8] },
        bomba: { eye: [BMB_X + 4, BMB_Y + 34, Z + 26], at: [BMB_X + 4, BMB_Y, Z + 19] },
        disp1: { eye: [172, 70, Z + 28], at: [172, 30, Z + 18] },
        disp2: { eye: [204, 70, Z + 28], at: [204, 30, Z + 18] },
        menisco1: animHelpers.meniscusFocusFor(pic1),
        menisco2: animHelpers.meniscusFocusFor(pic2)
      },
      scene: scene, cam: cam, root3: root3,
      IT: IT, ST: ST,
      pic1: pic1, pic2: pic2, balTex: balTex,
      grains: grains, drops: drops, ring: ring, ringM: ringM,
      animHelpers: animHelpers,
      redraw: P.redraw, paint: function () {}, posOf: posOf, setPos: setPos, mats: MT
    };
  }

  root.EduSolosPicScene = buildPicScene;
})(this);
