// Equipamentos interativos da bancada de Caracterização (ABNT NBR 7181 — Granulometria e futuros ensaios).
// Geometria 3D reutilizável + registro no EduSolosCatalog (studio.html). Sem dependências externas (file:// safe).
(function (root) {
  'use strict';

  const MROOT = root.EduSolosModels = root.EduSolosModels || {};
  const CAR = MROOT.car = MROOT.car || {};
  const _dsCache = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  const _texCache = {};

  function makeCanvasTex(T, w, h, drawFn) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const c = cv.getContext('2d');
    if (!c) return null;
    drawFn(c, w, h);
    const tx = new T.CanvasTexture(cv);
    if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
    tx.needsUpdate = true;
    return tx;
  }

  // ---- Helpers de acabamento compartilhados (placas curvas com rebites e metal dupla-face)
  function getFinishMat(T, M, MT, finish) {
    const isBrass = finish === 'brass';
    const k = 'carRim|' + (isBrass ? 'brass' : 'inox');
    if (isBrass && _texCache[k]) return _texCache[k];
    if (isBrass) {
      const m = MT && MT.phoShared ? MT.phoShared('#d4a644', 95, '#fff0c0', { side: T.DoubleSide })
        : new T.MeshPhongMaterial({ color: MT ? MT.col('#d4a644') : 0xd4a644, shininess: 95, specular: MT ? MT.col('#fff0c0') : 0xfff0c0, side: T.DoubleSide });
      m.userData = Object.assign({}, m.userData || {}, { shared: true });
      _texCache[k] = m;
      return m;
    }
    const base = (M && (M.inoxD || M.aluD || M.steel)) || null;
    const dm = base ? doubleSideMat(T, base) : (MT && MT.phoShared ? MT.phoShared('#cfd6dc', 95, '#ffffff', { side: T.DoubleSide }) : new T.MeshPhongMaterial({ color: 0xcfd6dc, shininess: 95, side: T.DoubleSide }));
    // sem cache global: o aço vem da paleta de cada cena (guardado, era reconvertido a cada sala e escurecia)
    return dm;
  }

  function panelTex(T) {
    if (_texCache.panel) return _texCache.panel;
    const tex = makeCanvasTex(T, 512, 160, function (c, w, h) {
      c.fillStyle = '#dde2e6'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#8b959e'; c.lineWidth = 4; c.strokeRect(4, 4, w - 8, h - 8);
      c.fillStyle = '#1a365d'; c.fillRect(8, 8, w - 16, 28);
      c.fillStyle = '#f8fafc'; c.font = 'bold 16px sans-serif'; c.textAlign = 'left';
      c.fillText('AGITADOR ELETROMAGNÉTICO DE PENEIRAS', 18, 27);
      c.textAlign = 'right'; c.fillStyle = '#93c5fd'; c.font = 'bold 14px sans-serif';
      c.fillText('NBR 7181', w - 18, 27);
      c.fillStyle = '#1e293b'; c.font = 'bold 13px sans-serif'; c.textAlign = 'center';
      c.fillText('AMPLITUDE', 100, 146);
      c.fillText('TIMER', 240, 146);
      [100, 240].forEach(function (kx) {
        for (let i = 0; i <= 10; i++) {
          const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
          c.strokeStyle = i >= 8 ? '#dc2626' : '#334155'; c.lineWidth = i % 2 === 0 ? 2.6 : 1.4;
          c.beginPath();
          c.moveTo(kx + Math.cos(a) * 32, 86 + Math.sin(a) * 32);
          c.lineTo(kx + Math.cos(a) * 40, 86 + Math.sin(a) * 40);
          c.stroke();
        }
      });
      c.fillStyle = '#334155'; c.font = 'bold 12px sans-serif'; c.textAlign = 'left';
      c.fillText('MIN', 340, 56);
      c.fillText('HZ', 340, 112);
    });
    if (tex) {
      tex.userData = { shared: true };
      _texCache.panel = tex;
    }
    return tex;
  }

  function makeMiniLcd(T, initText, fgColor) {
    const cv = typeof document !== 'undefined' ? document.createElement('canvas') : null;
    if (!cv) return { mat: new T.MeshBasicMaterial({ color: 0x101820 }), draw: function () {} };
    cv.width = 160; cv.height = 64;
    const c = cv.getContext('2d');
    const tx = new T.CanvasTexture(cv);
    if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
    function draw(txt, col) {
      c.fillStyle = '#0d151c'; c.fillRect(0, 0, 160, 64);
      c.strokeStyle = '#273545'; c.lineWidth = 4; c.strokeRect(2, 2, 156, 60);
      c.fillStyle = col || fgColor || '#4ade80';
      c.font = 'bold 38px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(String(txt), 80, 34);
      tx.needsUpdate = true;
    }
    draw(initText || '00:00');
    return { mat: new T.MeshBasicMaterial({ map: tx, toneMapped: false }), draw: draw };
  }

  // ---- 1. Agitador eletromagnético de peneiras (ÚNICO modelo canônico, paramétrico: vazio ↔ pilha máxima)
  // Origem local: (0, 0, 0) no centro da base sobre o tampo; frente voltada para +Y (Three.js +Z).
  // Mecanismo fiel à referência (Produtest/SPLabor):
  //   - 2 hastes roscadas verticais laterais fixas na base
  //   - travessa deslizante (clamp) com buchas laterais abraçando as hastes
  //   - 2 fusos roscados verticais com manípulos estrelados no topo e sapatas circulares que
  //     pressionam diretamente a tampa lisa (sem alça)
  // API de estado para o ensaio futuro:
  //   ag.setState({ hasFundo, count: 0..6, hasTampa, clamped, knobTurn })
  const DEFAULT_STACK = [
    ['0,075 mm', 6], ['0,30 mm', 8], ['0,60 mm', 10],
    ['1,2 mm', 12], ['2,0 mm', 16], ['4,8 mm', 20]
  ];
  CAR.DEFAULT_STACK = DEFAULT_STACK;

  CAR.buildAgitador = function (d, g, opt) {
    const o = opt || {};
    const T = d.T, M = d.M, MT = d.MT, P = d.P;
    const bx = P.bx, cyl = P.cyl, put = P.put;

    const DARK = MT.lamShared ? MT.lamShared('#22272c') : MT.lam('#22272c');
    const BASE_M = MT.stdShared ? MT.stdShared({ color: '#e4e7ea', roughness: 0.42, metalness: 0.12 }) : new T.MeshStandardMaterial({ color: MT.col('#e4e7ea'), roughness: 0.42, metalness: 0.12 });
    const TRIM_M = MT.lamShared ? MT.lamShared('#2e363e') : MT.lam('#2e363e');
    const STEEL = M.steel || M.inoxD;
    const STEEL2 = M.steelDark || M.chrome;
    const CHROME = M.chrome || STEEL;
    const RUBBER = MT.lamShared ? MT.lamShared('#1b2024') : MT.lam('#1b2024');
    const BRASS = M.brass || (MT.stdShared ? MT.stdShared({ color: '#c9a654', roughness: 0.30, metalness: 0.78 }) : new T.MeshStandardMaterial({ color: MT.col('#c9a654'), roughness: 0.30, metalness: 0.78 }));

    // 4 pés antivibração + carcaça principal esmaltada
    [[-14, -14], [14, -14], [-14, 14], [14, 14]].forEach(function (fp) {
      cyl(g, fp[0], fp[1], 0, 1.5, 1.2, RUBBER, 12);
    });
    bx(g, -17, -17, 1.2, 34, 34, 12.6, BASE_M);
    bx(g, -17.5, -17.5, 1.2, 35, 35, 1.2, TRIM_M, false);
    bx(g, -17.5, -17.5, 13.4, 35, 35, 0.8, STEEL2, false);

    // Painel frontal (em y = +17.1)
    const pTex = panelTex(T);
    const pMat = pTex ? (MT.lamShared ? MT.lamShared('#ffffff', pTex) : new T.MeshLambertMaterial({ map: pTex })) : (MT.lamShared ? MT.lamShared('#dde2e6') : MT.lam('#dde2e6'));
    const panel = new T.Mesh(new T.PlaneGeometry(31.5, 10.2), pMat);
    panel.position.set(0, 7.6, 17.12);
    g.add(panel);

    // 2 botões giratórios (Amplitude e Timer)
    [-9.6, -1.0].forEach(function (kx) {
      const kb = new T.Mesh(new T.CylinderGeometry(1.5, 1.7, 1.4, 18), DARK);
      kb.rotation.x = Math.PI / 2;
      kb.position.set(kx, 6.9, 17.7);
      put(g, kb, false);
      const cap = new T.Mesh(new T.CylinderGeometry(1.1, 1.1, 0.25, 16), STEEL2);
      cap.rotation.x = Math.PI / 2;
      cap.position.set(kx, 6.9, 18.45);
      g.add(cap);
    });

    // Visores digitais MIN e HZ + LED de status + botões Ligar/Parar
    const lcdMin = makeMiniLcd(T, '10:00', '#4ade80');
    const lcdHz = makeMiniLcd(T, '60 Hz', '#f87171');
    const mMin = new T.Mesh(new T.PlaneGeometry(6.4, 2.5), lcdMin.mat);
    mMin.name = 'visor_min'; mMin.userData = { part: 'visor_min', dynamic: true };
    mMin.position.set(7.9, 9.2, 17.18); g.add(mMin);
    const mHz = new T.Mesh(new T.PlaneGeometry(6.4, 2.5), lcdHz.mat);
    mHz.name = 'visor_hz'; mHz.userData = { part: 'visor_hz', dynamic: true };
    mHz.position.set(7.9, 5.1, 17.18); g.add(mHz);

    const ledMat = new T.MeshBasicMaterial({ color: '#ef4444' });
    const led = new T.Mesh(new T.SphereGeometry(0.55, 12, 10), ledMat);
    led.name = 'led_status'; led.userData = { part: 'led_status', dynamic: true };
    led.position.set(13.6, 10.6, 17.3); g.add(led);

    const btnOn = bx(g, 12.2, 17.0, 7.4, 2.8, 0.7, 2.1, MT.lamShared ? MT.lamShared('#16a34a') : MT.lam('#16a34a'), false);
    btnOn.name = 'btn_on';
    const btnOff = bx(g, 12.2, 17.0, 4.0, 2.8, 0.7, 2.1, MT.lamShared ? MT.lamShared('#dc2626') : MT.lam('#dc2626'), false);
    btnOff.name = 'btn_off';

    // Prato vibratório + pivô da pilha de peneiras (vibra junto!)
    const vib = new T.Group();
    vib.name = 'vib';
    vib.position.set(0, 14.2, -1.0);
    g.add(vib);

    cyl(vib, 0, 0, 0, 12.6, 1.1, CHROME, 32);
    cyl(vib, 0, 0, 1.1, 11.2, 0.4, RUBBER, 32);
    const sockPrato = new T.Object3D();
    sockPrato.name = 'socket_prato';
    sockPrato.userData = { socket: 'prato' };
    sockPrato.position.set(0, 1.5, 0);
    vib.add(sockPrato);

    // 2 hastes roscadas verticais laterais fixas na base
    const ROD_H = 44.0;
    const ROD_Z0 = 13.8;
    const rodRingGeo = new T.CylinderGeometry(0.94, 0.94, 0.22, 10);
    const rodRingZs = [];
    for (let rz = ROD_Z0 + 12; rz < ROD_Z0 + ROD_H; rz += 1.6) rodRingZs.push(rz);
    [-13.5, 13.5].forEach(function (dx) {
      cyl(g, dx, -1.0, ROD_Z0, 1.55, 1.4, DARK, 14);
      cyl(g, dx, -1.0, ROD_Z0 + 0.4, 0.82, ROD_H + 1.0, STEEL2, 12);
    });
    if (T.InstancedMesh && rodRingZs.length) {
      const im = new T.InstancedMesh(rodRingGeo, STEEL, rodRingZs.length * 2), mx = new T.Matrix4();
      const yMid = ROD_Z0 + 12 + (ROD_H - 12) / 2;
      im.position.set(0, yMid, -1.0);
      let idx = 0;
      [-13.5, 13.5].forEach(function (dx) {
        rodRingZs.forEach(function (rz) { mx.makeTranslation(dx, rz + 0.11 - yMid, 0); im.setMatrixAt(idx++, mx); });
      });
      im.instanceMatrix.needsUpdate = true; im.castShadow = false; im.receiveShadow = true; g.add(im);
    } else {
      [-13.5, 13.5].forEach(function (dx) { rodRingZs.forEach(function (rz) { cyl(g, dx, -1.0, rz, 0.94, 0.22, STEEL, 10); }); });
    }

    // Travessa deslizante com buchas laterais + 2 fusos centrais com manípulos estrelados e sapatas circulares
    const clamp = new T.Group();
    clamp.name = 'clamp';
    g.add(clamp);

    // barra horizontal + borrachas/guias + 2 buchas laterais abraçando as hastes em [-13.5, +13.5]
    bx(clamp, -15.4, -2.1, 0, 30.8, 4.2, 1.8, STEEL);
    bx(clamp, -3.5, -2.2, -0.15, 7.0, 4.4, 0.3, RUBBER, false);
    [-13.5, 13.5].forEach(function (dx) {
      cyl(clamp, dx, 0, -0.3, 1.45, 2.4, STEEL2, 14);
      cyl(clamp, dx, 0, 2.1, 1.15, 0.6, DARK, 12);
    });

    // 2 fusos verticais com manípulos estrelados no topo e sapatas circulares abaixo (pressionam a tampa lisa)
    const PAD_DROP = 3.2; // distância do fundo da sapata abaixo da base da travessa
    const knobs = [];
    const screws = [];
    [-5.6, 5.6].forEach(function (dx) {
      // bucha guia soldada na travessa
      cyl(clamp, dx, 0, 1.8, 1.25, 0.9, STEEL2, 12);
      const scr = new T.Group();
      scr.position.set(dx, 0, 0);
      clamp.add(scr);
      // fuso roscado vertical descendo até a sapata e subindo até o manípulo
      cyl(scr, 0, 0, -PAD_DROP + 0.55, 0.62, 11.4, STEEL2, 12);
      const scrZs = [];
      for (let sz = -PAD_DROP + 1.0; sz < 8.0; sz += 1.0) scrZs.push(sz);
      if (T.InstancedMesh && scrZs.length) {
        const im = new T.InstancedMesh(new T.CylinderGeometry(0.72, 0.72, 0.16, 10), STEEL, scrZs.length), mx = new T.Matrix4();
        const syMid = 3.0;
        im.position.y = syMid;
        scrZs.forEach(function (sz, i) { mx.makeTranslation(0, sz + 0.08 - syMid, 0); im.setMatrixAt(i, mx); });
        im.instanceMatrix.needsUpdate = true; im.castShadow = false; im.receiveShadow = true; scr.add(im);
      } else {
        scrZs.forEach(function (sz) { cyl(scr, 0, 0, sz, 0.72, 0.16, STEEL, 10); });
      }
      // sapata circular cromada com base de borracha que pressiona a tampa
      cyl(scr, 0, 0, -PAD_DROP, 2.25, 0.30, RUBBER, 18);
      cyl(scr, 0, 0, -PAD_DROP + 0.30, 2.25, 0.55, CHROME, 18);
      // manípulo estrelado preto no topo
      const kn = new T.Group();
      kn.position.set(0, 8.6, 0);
      scr.add(kn);
      cyl(kn, 0, 0, -0.6, 1.35, 2.2, DARK, 12);
      for (let k = 0; k < 3; k++) {
        const lobe = new T.Mesh(new T.BoxGeometry(4.6, 1.35, 1.1), DARK);
        lobe.position.set(0, 0.95, 0);
        lobe.rotation.y = (k * Math.PI) / 3;
        kn.add(lobe);
      }
      cyl(kn, 0, 0, 1.65, 0.65, 0.32, BRASS, 10);
      knobs.push(kn);
      screws.push(scr);
    });

    // Grupo interno paramétrico da pilha (fundo + até 6 peneiras + tampa lisa)
    const stackDef = o.stack || DEFAULT_STACK;
    const finishOpt = o.finish || 'brass';
    const isMixed = finishOpt === 'mixed';
    const baseFinish = finishOpt === 'inox' ? 'inox' : 'brass';
    const segs = o.segs || 28;
    const stackG = new T.Group();
    stackG.name = 'pilha_peneiras';
    stackG.position.y = sockPrato.position.y;
    vib.add(stackG);

    const FUNDO_H = 3.2;
    const SIEVE_H = 4.5;
    const SIEVE_STEP = 4.2; // passo real de encaixe (degrau inferior 0.3 cm)
    const TAMPA_H = 1.6;

    const fundoG = new T.Group(); fundoG.name = 'fundo_stack';
    CAR.buildFundo(d, fundoG, { r: 10.4, h: FUNDO_H, segs: segs, finish: baseFinish });
    stackG.add(fundoG);

    const sieveGroups = [];
    for (let i = 0; i < stackDef.length; i++) {
      const sFin = (stackDef[i][2]) || (isMixed ? (i % 2 === 0 ? 'brass' : 'inox') : baseFinish);
      const sg = new T.Group();
      sg.name = 'peneira_stack_' + i;
      sg.position.y = FUNDO_H + i * SIEVE_STEP;
      CAR.buildPeneira(d, sg, {
        r: 10.4, h: SIEVE_H, segs: segs, finish: sFin, brass: sFin === 'brass',
        sizeLabel: stackDef[i][0], mm: stackDef[i][0], subLabel: 'NBR 7181', gapPx: stackDef[i][1]
      });
      stackG.add(sg);
      sieveGroups.push(sg);
    }

    const tampaG = new T.Group(); tampaG.name = 'tampa_stack';
    CAR.buildTampa(d, tampaG, { r: 10.65, h: TAMPA_H, segs: segs, finish: isMixed ? 'inox' : baseFinish });
    stackG.add(tampaG);

    function computeStackTop(state) {
      let h = sockPrato.position.y;
      if (state.hasFundo) h += FUNDO_H;
      if (state.count > 0) h += (state.count - 1) * SIEVE_STEP + SIEVE_H;
      if (state.hasTampa) h += TAMPA_H - 0.1;
      return h;
    }

    // Posiciona travessa: quando travada, as sapatas dos 2 fusos encostam exatamente em topZ (tampa lisa)
    function setClamped(locked, topZ, knobTurn) {
      const lidTop = topZ != null ? topZ : 28;
      if (locked) {
        // fundo da sapata = clamp.position.y - PAD_DROP === 14.2 + lidTop
        clamp.position.set(0, 14.2 + lidTop + PAD_DROP, -1.0);
        clamp.rotation.x = 0;
        const turn = knobTurn != null ? knobTurn : 1.0;
        knobs.forEach(function (kn) { kn.rotation.y = turn * 1.8; });
      } else {
        // levantada no topo das hastes (folga livre para encaixar fundo, peneiras e tampa)
        clamp.position.set(0, ROD_Z0 + ROD_H - 3.6, -1.0);
        clamp.rotation.x = 0;
        knobs.forEach(function (kn) { kn.rotation.y = 0; });
      }
    }

    const curState = { hasFundo: false, count: 0, hasTampa: false, clamped: false, knobTurn: 0 };
    function setState(next) {
      if (next) Object.assign(curState, next);
      curState.count = Math.max(0, Math.min(sieveGroups.length, curState.count | 0));
      fundoG.visible = !!curState.hasFundo;
      for (let i = 0; i < sieveGroups.length; i++) {
        sieveGroups[i].visible = i < curState.count;
        sieveGroups[i].position.y = (curState.hasFundo ? FUNDO_H : 0) + i * SIEVE_STEP;
      }
      tampaG.visible = !!curState.hasTampa;
      const tY = (curState.hasFundo ? FUNDO_H : 0) + (curState.count > 0 ? (curState.count - 1) * SIEVE_STEP + SIEVE_H - 0.1 : 0);
      tampaG.position.y = tY;
      const topZ = computeStackTop(curState);
      setClamped(!!curState.clamped, topZ, curState.knobTurn);
      return topZ;
    }

    if (o.mode === 'full') {
      setState({
        hasFundo: o.hasFundo !== false,
        count: o.count != null ? o.count : stackDef.length,
        hasTampa: o.hasTampa !== false,
        clamped: o.clamped !== false,
        knobTurn: o.knobTurn != null ? o.knobTurn : 1
      });
    } else if (o.mode === 'empty' || o.count === 0) {
      setState({ hasFundo: !!o.hasFundo, count: 0, hasTampa: !!o.hasTampa, clamped: !!o.clamped, knobTurn: 0 });
    } else {
      // padrão sem opt.mode: vazio pronto para o ensaio passo-a-passo
      setState({
        hasFundo: !!o.hasFundo,
        count: o.count || 0,
        hasTampa: !!o.hasTampa,
        clamped: !!o.clamped,
        knobTurn: o.knobTurn || 0
      });
    }

    return {
      g: g,
      vib: vib,
      clamp: clamp,
      knobs: knobs,
      screws: screws,
      stackG: stackG,
      fundoG: fundoG,
      sieveGroups: sieveGroups,
      tampaG: tampaG,
      maxSieves: sieveGroups.length,
      ledMat: ledMat,
      lcdMin: lcdMin,
      lcdHz: lcdHz,
      btnOn: btnOn,
      btnOff: btnOff,
      plateZ: 15.7,
      plateY: -1.0,
      sockets: { prato: sockPrato },
      parts: { vib: vib, clamp: clamp, visor_min: mMin, visor_hz: mHz, led_status: led, btn_on: btnOn, btn_off: btnOff, pilha_peneiras: stackG },
      state: curState,
      setState: setState,
      setClamped: setClamped,
      getStackTop: function () { return computeStackTop(curState); }
    };
  };

  function doubleSideMat(T, base) {
    if (!base) return base;
    if (base.side === T.DoubleSide) return base;
    if (_dsCache && _dsCache.has(base)) return _dsCache.get(base);
    const ds = base.clone ? base.clone() : base;
    ds.side = T.DoubleSide;
    ds.userData = Object.assign({}, ds.userData || {}, { shared: true });
    if (_dsCache) _dsCache.set(base, ds);
    return ds;
  }

  // ---- 2. Peneira ABNT NBR 7181 — delega ao modelo canônico buildPeneiraLatao (models/ensaios-prep.js)
  CAR.buildPeneira = function (d, g, opt) {
    const o = opt || {};
    const prep = root.EduSolosModels && root.EduSolosModels.prep;
    if (prep && prep.peneiraLatao) {
      return prep.peneiraLatao(d, g, {
        r: o.r || 10.4,
        h: o.h || 4.8,
        segs: o.segs || 32,
        finish: o.brass ? 'brass' : 'inox',
        sizeLabel: o.mm || o.sizeLabel || '4,8 mm',
        subLabel: o.subLabel || (o.code ? ('ABNT ' + o.code) : 'ABNT · PENEIRA'),
        gapPx: o.gapPx || 16,
        soil: true,
        soilMat: o.soilMat,
        coarse: o.coarse
      });
    }
    const T = d.T, M = d.M, MT = d.MT, P = d.P;
    const R = o.r || 10.4, H = o.h || 4.8;
    const rimMat = o.brass ? (M.brass || M.steel) : (M.inoxD || M.steel);
    const wall = new T.Mesh(new T.CylinderGeometry(R, R, H, 28, 1, true), doubleSideMat(T, rimMat));
    wall.position.y = H / 2; P.put(g, wall);
    const soil = new T.Mesh(new T.CylinderGeometry(R - 0.35, R - 0.35, 1, 24).translate(0, 0.5, 0), o.soilMat || MT.lam('#b37a4e'));
    soil.position.y = 1.12; soil.scale.set(1, 0.01, 1); soil.visible = false; g.add(soil);
    const pebbles = new T.Group(); pebbles.visible = false; g.add(pebbles);
    return { g: g, soil: soil, pebbles: pebbles, r: R, h: H };
  };

  // ---- 3. Fundo coletor de peneira = própria peneira canônica com fundo sólido e SEM tag de nome
  CAR.buildFundo = function (d, g, opt) {
    const T = d.T, M = d.M, MT = d.MT, P = d.P;
    const o = opt || {};
    const R = o.r || 10.4;
    const H = o.h || 3.4;
    const finish = (o.finish === 'inox') ? 'inox' : ((o.finish === 'brass' || o.brass) ? 'brass' : 'brass');
    const prep = root.EduSolosModels && root.EduSolosModels.prep;
    if (prep && prep.peneiraLatao) {
      return prep.peneiraLatao(d, g, {
        r: R, h: H, segs: o.segs || 36, finish: finish,
        solidBottom: true, noLabel: true, soil: !!o.soil, soilMat: o.soilMat
      });
    }
    const rimMat = getFinishMat(T, M, MT, finish);
    P.cyl(g, 0, 0, 0, R, H, rimMat, o.segs || 36);
    return { g: g, soil: null, r: R, h: H };
  };

  // ---- 4. Tampa metálica lisa SEM alça e SEM tag de nome (compatível com o aro da peneira canônica)
  CAR.buildTampa = function (d, g, opt) {
    const T = d.T, M = d.M, MT = d.MT, P = d.P;
    const o = opt || {};
    const R = o.r || 10.65;
    const H = o.h || 1.6;
    const sx = R / 10.68;
    const sy = H / 1.6;
    const segs = o.segs || 36;
    const finish = (o.finish === 'inox') ? 'inox' : ((o.finish === 'brass' || o.brass) ? 'brass' : 'brass');
    const mat = getFinishMat(T, M, MT, finish);

    // disco liso plano com saia curta de encaixe e borda arredondada (sem alça e sem etiqueta)
    const pts = [
      [10.20, 0.0], [10.42, 0.0], [10.45, 0.65], [10.70, 0.80],
      [10.92, 0.95], [10.92, 1.48], [10.68, 1.60], [0.01, 1.60]
    ].map(function (q) { return new T.Vector2(q[0] * sx, q[1] * sy); });
    const lid = new T.Mesh(new T.LatheGeometry(pts, segs), mat);
    P.put(g, lid);
    return { g: g, r: R, h: H };
  };

  // ---- 5. Escova de cerdas de latão para limpeza de malha (cabo torneado de madeira + tufos redondos)
  CAR.buildEscova = function (d, g) {
    const T = d.T, MT = d.MT, P = d.P;
    const wood = MT.phoShared ? MT.phoShared('#c8925c', 26, '#ffe5c4') : MT.lam('#c8925c');
    const holeM = MT.lamShared ? MT.lamShared('#3e2815') : MT.lam('#3e2815');
    const bristleCoreM = MT.phoShared ? MT.phoShared('#b0832e', 55, '#ffe89c') : MT.lam('#b0832e');
    const bristleM = MT.phoShared ? MT.phoShared('#d4a842', 95, '#fff0b8') : MT.lam('#d4a842');
    const bristleTipM = MT.phoShared ? MT.phoShared('#e2be5a', 110, '#fff7cf') : MT.lam('#e2be5a');

    // Grupo horizontal centrado em x = 0, apoiado naturalmente em y = 0 (raio máximo do cabo = 1.62 cm)
    const rootB = new T.Group();
    rootB.position.set(-7.6, 1.62, 0);
    g.add(rootB);

    // Cabo de madeira torneado (ponta arredondada -> empunhadura -> pescoço -> bocal cilíndrico)
    const hPts = [
      [0.01, 0.00], [0.55, 0.14], [0.95, 0.55], [1.18, 1.35],
      [1.36, 2.75], [1.44, 4.30], [1.34, 5.75], [1.06, 7.00],
      [0.90, 7.75], [0.98, 8.35], [1.42, 8.95], [1.62, 9.65],
      [1.62, 11.45], [1.52, 11.68], [1.32, 11.72], [0.01, 11.72]
    ].map(function (q) { return new T.Vector2(q[0], q[1]); });
    const handle = new T.Mesh(new T.LatheGeometry(hPts, 24), wood);
    handle.rotation.z = -Math.PI / 2;
    P.put(rootB, handle);

    // Face frontal do bocal com furos escuros onde entram os tufos
    const face = new T.Mesh(new T.CylinderGeometry(1.36, 1.36, 0.08, 20), holeM);
    face.rotation.z = -Math.PI / 2;
    face.position.set(11.69, 0, 0);
    rootB.add(face);

    // Núcleo interno compacto das cerdas de latão (evita vazios no centro)
    const core = new T.Mesh(new T.CylinderGeometry(1.22, 1.06, 3.05, 18), bristleCoreM);
    core.rotation.z = -Math.PI / 2;
    core.position.set(13.15, 0, 0);
    P.put(rootB, core, false);

    // Anel externo (10 tufos) + anel interno (5 tufos) levemente abertos em leque (sem atravessar y = 0)
    const outerTuftGeo = new T.CylinderGeometry(0.24, 0.20, 3.35, 8);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const t = new T.Mesh(outerTuftGeo, i % 2 === 0 ? bristleM : bristleTipM);
      const r0 = 0.94, len = 3.35, spread = 0.09;
      t.position.set(11.62 + len * 0.48, Math.sin(a) * (r0 + 0.12), Math.cos(a) * (r0 + 0.12));
      t.quaternion.setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        new T.Vector3(1, Math.sin(a) * spread, Math.cos(a) * spread).normalize()
      );
      rootB.add(t);
    }
    const innerTuftGeo = new T.CylinderGeometry(0.22, 0.18, 3.55, 8);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      const t = new T.Mesh(innerTuftGeo, bristleM);
      const r0 = 0.48, spread = 0.04;
      t.position.set(11.62 + 1.72, Math.sin(a) * r0, Math.cos(a) * r0);
      t.quaternion.setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        new T.Vector3(1, Math.sin(a) * spread, Math.cos(a) * spread).normalize()
      );
      rootB.add(t);
    }

    // Fios soltos mais finos no perímetro para dar aspecto real de escova de aço/latão
    const strayGeo = new T.CylinderGeometry(0.055, 0.04, 3.75, 5);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.18;
      const s = new T.Mesh(strayGeo, bristleTipM);
      const r0 = 1.06, spread = 0.13 + (i % 2) * 0.03;
      s.position.set(11.62 + 1.82, Math.sin(a) * (r0 + 0.14), Math.cos(a) * (r0 + 0.14));
      s.quaternion.setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        new T.Vector3(1, Math.sin(a) * spread, Math.cos(a) * spread).normalize()
      );
      rootB.add(s);
    }
    return { g: g };
  };

  // ---- 6. Bandeja rasa de pesagem em aço inox com camada de solo dinâmica
  CAR.buildBandejaPesagem = function (d, g, opt) {
    const T = d.T, M = d.M, MT = d.MT, P = d.P;
    const o = opt || {};
    const W = o.w || 22, D = o.d || 18, H = o.h || 3.2;
    const mat = M.inoxD || M.steel;

    root.EduSolosModels.recipientes.chapa({ T: T, M: M }, g, { w: W, d: D, h: H + 0.4, piso: 0.4, r: 1.5, mat: mat });

    const soilMat = o.soilMat || MT.lam('#b37a4e');
    const soil = new T.Mesh(new T.BoxGeometry(W - 1.2, 1, D - 1.2).translate(0, 0.5, 0), soilMat);
    soil.position.y = 0.44;
    soil.scale.y = 0.01;
    soil.visible = false;
    soil.castShadow = false;
    g.add(soil);

    return { g: g, soil: soil, w: W, d: D, h: H };
  };


  // =========================================================================
  // ENSAIO 4 — MASSA ESPECÍFICA DOS SÓLIDOS (ABNT NBR 17212:2025)
  // =========================================================================

  function makePicVacGaugeTex(T) {
    if (_texCache.picVac) return _texCache.picVac;
    const tx = makeCanvasTex(T, 256, 256, function (c, w, h) {
      const cx = w / 2, cy = h / 2, R = 114;
      c.fillStyle = '#f8fafc';
      c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#cbd5e1'; c.lineWidth = 4; c.stroke();
      const a0 = Math.PI * 0.75, span = Math.PI * 1.5;
      // faixa normativa >= 88 kPa em verde
      const a88 = a0 + 0.88 * span;
      c.strokeStyle = '#16a34a'; c.lineWidth = 11;
      c.beginPath(); c.arc(cx, cy, R - 18, a88, a0 + span); c.stroke();
      // faixa 0..88 kPa em azul discreto
      c.strokeStyle = '#3b82f6'; c.lineWidth = 5;
      c.beginPath(); c.arc(cx, cy, R - 18, a0, a88); c.stroke();
      for (let i = 0; i <= 20; i++) {
        const f = i / 20, a = a0 + f * span;
        const maj = (i % 4 === 0);
        c.strokeStyle = '#0f172a'; c.lineWidth = maj ? 3 : 1.5;
        c.beginPath();
        c.moveTo(cx + Math.cos(a) * (R - (maj ? 26 : 18)), cy + Math.sin(a) * (R - (maj ? 26 : 18)));
        c.lineTo(cx + Math.cos(a) * (R - 7), cy + Math.sin(a) * (R - 7));
        c.stroke();
        if (maj) {
          c.fillStyle = '#0f172a'; c.font = 'bold 17px sans-serif';
          c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(String(i * 5), cx + Math.cos(a) * (R - 43), cy + Math.sin(a) * (R - 43));
        }
      }
      c.fillStyle = '#0f172a'; c.font = 'bold 16px sans-serif'; c.textAlign = 'center';
      c.fillText('VÁCUO', cx, cy - 28);
      c.fillStyle = '#15803d'; c.font = 'bold 14px sans-serif';
      c.fillText('88 kPa mín.', cx, cy + 32);
      c.fillStyle = '#475569'; c.font = 'bold 15px sans-serif';
      c.fillText('kPa', cx, cy + 54);
    });
    if (tx) { tx.userData = { shared: true }; _texCache.picVac = tx; }
    return tx;
  }

  function makePicLabelTex(T, line1, line2) {
    const k = 'picLbl|' + line1 + '|' + line2;
    if (_texCache[k]) return _texCache[k];
    const tx = makeCanvasTex(T, 256, 128, function (c, w, h) {
      c.clearRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,0.88)';
      c.fillRect(10, 14, w - 20, h - 28);
      c.strokeStyle = '#1e3a8a'; c.lineWidth = 4;
      c.strokeRect(10, 14, w - 20, h - 28);
      c.fillStyle = '#0f172a'; c.font = 'bold 34px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(line1 || '500 mL', w / 2, h * 0.40);
      c.fillStyle = '#1e40af'; c.font = 'bold 22px sans-serif';
      c.fillText(line2 || '20 °C · NBR', w / 2, h * 0.72);
    });
    if (tx) { tx.userData = { shared: true }; _texCache[k] = tx; }
    return tx;
  }

  function makeBequerGradTex(T) {
    if (_texCache.beqGrad) return _texCache.beqGrad;
    const tx = makeCanvasTex(T, 256, 256, function (c, w, h) {
      c.clearRect(0, 0, w, h);
      c.strokeStyle = 'rgba(248,250,252,0.92)';
      c.fillStyle = 'rgba(248,250,252,0.95)';
      c.font = 'bold 20px sans-serif'; c.textAlign = 'left';
      for (let i = 1; i <= 5; i++) {
        const y = h - 26 - (i / 5) * (h - 68);
        c.lineWidth = i % 2 === 0 ? 3 : 2;
        c.beginPath(); c.moveTo(24, y); c.lineTo(i % 2 === 0 ? 64 : 48, y); c.stroke();
        c.fillText(String(i * 50), 70, y + 6);
      }
      c.font = 'bold 18px sans-serif';
      c.fillText('250 mL', 148, 34);
    });
    if (tx) { tx.userData = { shared: true }; _texCache.beqGrad = tx; }
    return tx;
  }

  // ---- 7. Copo de dispersão em aço inox com 4 chicanas internas, 2 longas e 2 curtas (NBR 17212:2025 Fig. 3)
  // Ø base 6,5 cm (r=3,25), Ø topo 9,5 cm (r=4,75), H = 17,8 cm. Origem na base (y = 0).
  CAR.buildCopoDispersor = function (d, g, opt) {
    const T = d.T, M = d.M, MT = d.MT, P = d.P;
    const o = opt || {};
    const segs = o.segs || 36;
    const H = 17.8, RB = 3.25, RT = 4.75;
    const inox = getFinishMat(T, M, MT, 'inox');
    const rimM = M.chrome || inox;

    // Parede troncocônica oca + fundo plano + borda virolada
    const prof = [
      [0.01, 0], [RB, 0], [RB + 0.12, 0.4], [RT, H - 0.55],
      [RT + 0.30, H - 0.15], [RT + 0.12, H], [RT - 0.18, H - 0.15],
      [RT - 0.22, H - 0.55], [RB - 0.18, 0.55], [0.01, 0.55]
    ];
    P.lathe(g, prof, inox, 0, 0, 0, segs);

    // chicanas fixas da Fig. 3: duas longas de um lado e duas curtas do outro, a 60°, encostadas por dentro na parede
    const baffleM = M.steelDark || inox, lean = Math.atan((RT - RB) / H);
    [[150, 1.0, 15.6], [210, 1.0, 15.6], [30, 5.4, 11.2], [-30, 5.4, 11.2]].forEach(function (q) {
      const a = q[0] * Math.PI / 180, ym = q[1] + q[2] / 2;
      const pv = new T.Group(); pv.rotation.y = -a; g.add(pv);
      const bf = new T.Mesh(new T.BoxGeometry(0.5, q[2], 0.34), baffleM);
      bf.position.set(RB + (RT - RB) * (ym / H) - 0.48, ym, 0);
      bf.rotation.z = -lean;
      pv.add(bf);
    });
    // friso da base (Fig. 1)
    const bead = new T.Mesh(new T.TorusGeometry(RB + 0.1, 0.2, 8, 28), rimM);
    bead.rotation.x = Math.PI / 2; bead.position.y = 0.24;
    g.add(bead);

    // Suspensão interna (ajustável de 0 a 1, com raio escalado para nunca atravessar a parede cônica)
    const suspMat = new T.MeshLambertMaterial({ color: MT ? MT.col('#845735') : 0x845735, transparent: true, opacity: 0.94 });
    const suspGeo = new T.CylinderGeometry(4.05, 2.82, 1, 24);
    suspGeo.translate(0, 0.5, 0);
    const susp = new T.Mesh(suspGeo, suspMat);
    susp.name = 'suspensao';
    susp.position.y = 0.62;
    susp.scale.set(0.85, 0.01, 0.85);
    susp.visible = false;
    g.add(susp);

    const sockTopo = new T.Object3D();
    sockTopo.name = 'socket_topo';
    sockTopo.userData = { socket: 'topo' };
    sockTopo.position.set(0, H, 0);
    g.add(sockTopo);

    return {
      g: g,
      sockets: { topo: sockTopo },
      parts: { suspensao: susp, suspMat: suspMat },
      setLevel: function (frac, turbid) {
        const f = Math.max(0, Math.min(1, frac || 0));
        susp.visible = f > 0.02;
        const hSusp = Math.max(0.05, f * (H - 3.2));
        // Raio interno da parede em y = 0.62 + hSusp: varia de 3.07 (base) a 4.53 (topo)
        const rInnerTop = (RB - 0.18) + ((RT - 0.22) - (RB - 0.18)) * (hSusp / (H - 1.1));
        const rScale = Math.min(1, Math.max(0.55, (rInnerTop - 0.34) / 4.05));
        susp.scale.set(rScale, hSusp, rScale);
        const colHex = turbid === false ? '#b7dced' : (turbid === 'dispersed' ? '#6f4729' : '#855836');
        if (MT) suspMat.color.copy(MT.col(colHex));
        else suspMat.color.set(colHex);
        suspMat.opacity = turbid === false ? 0.58 : 0.94;
      }
    };
  };

  // ---- 8. Aparelho de dispersão elétrica (>= 9.000 r/min, NBR 17212:2025 Figs. 1–2)
  // Base pesada esmaltada, coluna inox, motor vertical, haste cromada e hélice Ø 19 mm (r=0,95 cm).
  CAR.buildDispersor = function (d, g, opt) {
    const T = d.T, M = d.M, MT = d.MT, P = d.P;
    const o = opt || {};
    const bx = P.bx, cyl = P.cyl, put = P.put;

    const WHITE = MT.stdShared ? MT.stdShared({ color: '#eceef0', roughness: 0.36, metalness: 0.12 }) : new T.MeshStandardMaterial({ color: 0xeceef0, roughness: 0.36, metalness: 0.12 });
    const DARK = MT.lamShared ? MT.lamShared('#1f2429') : MT.lam('#1f2429');
    const RUBBER = MT.lamShared ? MT.lamShared('#181c20') : MT.lam('#181c20');
    const CHROME = M.chrome || M.steel;
    const STEEL2 = M.steelDark || CHROME;

    // 4 pés de borracha (min.y = 0) + base em U / ferradura pesada
    [[-6.4, -7.2], [6.4, -7.2], [-6.4, 7.2], [6.4, 7.2]].forEach(function (fp) {
      cyl(g, fp[0], fp[1] < 0 ? -10.4 : fp[1], 0, 1.15, 0.9, RUBBER, 12);
    });
    bx(g, -8.2, -12.2, 0.9, 16.4, 21.4, 2.8, WHITE);
    bx(g, -8.4, -12.4, 0.9, 16.8, 21.8, 0.5, DARK, false);
    // o copo assenta na base, sob a haste
    cyl(g, 0, 2.6, 3.7, 3.9, 0.3, STEEL2, 28);
    const sockCopo = new T.Object3D();
    sockCopo.name = 'socket_copo';
    sockCopo.userData = { socket: 'copo' };
    sockCopo.position.set(0, 4.0, 2.6);
    g.add(sockCopo);

    // Fig. 1: coluna única, trava com parafuso, caixa do motor e cabeçote da haste, um na frente do outro
    cyl(g, 0, -8.8, 3.7, 1.9, 1.6, STEEL2, 18);
    cyl(g, 0, -8.8, 5.3, 0.95, 43.5, CHROME, 18);
    bx(g, -2.3, -10.9, 31.5, 4.6, 4.2, 11.0, STEEL2);
    const knob = new T.Mesh(new T.CylinderGeometry(1.15, 1.15, 1.5, 16), DARK);
    knob.rotation.z = Math.PI / 2; knob.position.set(3.0, 33.6, -8.8); g.add(knob);
    bx(g, -2.2, -6.8, 34.4, 4.4, 0.9, 5.2, STEEL2);
    bx(g, -4.2, -6.0, 32.0, 8.4, 5.4, 11.6, WHITE);
    bx(g, -2.2, -0.7, 34.4, 4.4, 0.8, 5.2, STEEL2);
    bx(g, -4.0, 0.0, 32.0, 8.0, 5.6, 11.6, WHITE);
    cyl(g, 0, 2.6, 43.6, 1.3, 1.2, DARK, 16);
    // botão de velocidade na lateral do motor
    const dialK = new T.Mesh(new T.CylinderGeometry(1.4, 1.4, 0.7, 20), DARK);
    dialK.rotation.z = Math.PI / 2; dialK.position.set(4.5, 37.6, -3.3); g.add(dialK);

    // Painel frontal no cabeçote (chave + LED + visor RPM)
    const lcdRpm = makeMiniLcd(T, '0 RPM', '#38bdf8');
    const mRpm = new T.Mesh(new T.PlaneGeometry(5.6, 2.0), lcdRpm.mat);
    mRpm.name = 'visor_rpm'; mRpm.userData = { part: 'visor_rpm', dynamic: true };
    mRpm.position.set(-0.6, 40.4, 5.64);
    g.add(mRpm);
    const ledMat = new T.MeshBasicMaterial({ color: '#ef4444' });
    const led = new T.Mesh(new T.SphereGeometry(0.42, 10, 8), ledMat);
    led.name = 'led_disp'; led.userData = { part: 'led_disp', dynamic: true };
    led.position.set(3.1, 40.4, 5.7);
    g.add(led);
    const btn = bx(g, -1.1, 5.5, 34.2, 2.2, 0.6, 1.8, MT.lamShared ? MT.lamShared('#dc2626') : MT.lam('#dc2626'), false);
    btn.name = 'btn_disp';

    // Eixo vertical + hélice Ø 19 mm de três pás torcidas (Fig. 2 da NBR 17212)
    const helice = new T.Group();
    helice.name = 'helice';
    helice.userData = { part: 'helice', dynamic: true };
    helice.position.set(0, 6.6, 2.6); // 2,45 cm acima do fundo do copo (conforme norma)
    g.add(helice);

    // haste cromada descendo do motor até a hélice
    cyl(helice, 0, 0, 0, 0.32, 25.8, CHROME, 12);
    // cubo + 3 pás torcidas (Ø 19 mm)
    cyl(helice, 0, 0, -0.25, 0.48, 0.65, STEEL2, 12);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const blade = new T.Mesh(new T.BoxGeometry(0.72, 0.1, 0.78), CHROME);
      blade.position.set(Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55);
      blade.rotation.order = 'YXZ';
      blade.rotation.y = -a;
      blade.rotation.x = 0.35;
      helice.add(blade);
    }

    let cupRef = null;
    if (o.withCup !== false) {
      const cg = new T.Group();
      cupRef = CAR.buildCopoDispersor(d, cg, { segs: 28 });
      if (o.demoLiquid) cupRef.setLevel(0.68, true);
      sockCopo.add(cg);
    }

    return {
      g: g,
      sockets: { copo: sockCopo },
      parts: { helice: helice, led: led, ledMat: ledMat, lcdRpm: lcdRpm, btn: btn },
      cup: cupRef,
      setRunning: function (on, rpmText) {
        ledMat.color.set(on ? '#22c55e' : '#ef4444');
        lcdRpm.draw(on ? (rpmText || '10000') : '0 RPM', on ? '#4ade80' : '#38bdf8');
      }
    };
  };

  // ---- 9. Picnômetro / Balão Volumétrico 500 cm³ (ABNT NBR 17212:2025 Seção 3.3)
  // Fundo chato r=5,1 cm, bojo piriforme, gargalo estreito r=0,95 cm, traço de aferição em y=20,2 cm, H=26,5 cm.
  CAR.buildPicnometro = function (d, g, opt) {
    const T = d.T, M = d.M, MT = d.MT, P = d.P;
    const o = opt || {};
    const segs = o.segs || 36;

    const glassM = new T.MeshPhongMaterial({
      color: MT ? MT.col('#dff2f9') : 0xdff2f9,
      transparent: true, opacity: 0.34, shininess: 165,
      specular: MT ? MT.col('#ffffff') : 0xffffff,
      depthWrite: false, side: T.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
    });
    const rimGlassM = new T.MeshPhongMaterial({
      color: MT ? MT.col('#d4eef8') : 0xd4eef8,
      transparent: true, opacity: 0.56, shininess: 185,
      depthWrite: false
    });

    // Perfil externo do balão volumétrico de 500 mL (min.y = 0)
    const pts = [
      [0.01, 0], [4.3, 0], [4.95, 0.35], [5.25, 1.5], [5.15, 3.8],
      [4.55, 6.6], [3.35, 9.6], [1.95, 12.2], [1.10, 14.0],
      [0.95, 15.2], [0.95, 25.4], [1.18, 26.2], [1.06, 26.5], [0.84, 26.2], [0.84, 25.4]
    ];
    const body = P.lathe(g, pts, glassM, 0, 0, 0, segs);
    body.castShadow = false;
    body.renderOrder = 3;

    // Anel de reforço na boca
    const lip = new T.Mesh(new T.TorusGeometry(1.06, 0.13, 8, 24), rimGlassM);
    lip.rotation.x = Math.PI / 2;
    lip.position.y = 26.35;
    lip.renderOrder = 4;
    g.add(lip);

    // Traço de aferição (marca do menisco 500 mL a 20 °C) bem visível no gargalo
    const markMat = new T.MeshBasicMaterial({ color: '#2f7bff' });
    const markRing = new T.Mesh(new T.TorusGeometry(0.97, 0.05, 8, 32), markMat);
    markRing.name = 'traco_menisco';
    markRing.rotation.x = Math.PI / 2;
    markRing.position.y = 20.2;
    markRing.renderOrder = 5;
    g.add(markRing);

    // Etiqueta gravada no bojo ("500 mL / P-1")
    const lblTex = makePicLabelTex(T, '500 mL', o.label || '20 °C · P-1');
    if (lblTex) {
      const lblM = new T.MeshBasicMaterial({ map: lblTex, transparent: true, depthWrite: false });
      const lbl = new T.Mesh(new T.CylinderGeometry(4.48, 4.92, 2.8, 20, 1, true, -0.55, 1.1), lblM);
      lbl.position.y = 5.4;
      lbl.renderOrder = 4;
      g.add(lbl);
    }

    // Camada de solo no fundo
    const soilMat = new T.MeshLambertMaterial({ color: MT ? MT.col(o.corSolo || '#c98a5c') : 0xc98a5c }); soilMat.color.multiplyScalar(0.5);   // no picnômetro o solo está sempre molhado
    const solo = new T.Mesh(new T.CylinderGeometry(4.6, 4.75, 1.6, 28), soilMat);
    solo.name = 'solo';
    solo.position.y = 0.95;
    solo.visible = !!o.demoSoil;
    g.add(solo);

    // Líquido interno (bojo + coluna do gargalo) — água barrenta marrom com solo em suspensão
    const liqMat = new T.MeshPhongMaterial({
      color: MT ? MT.col('#7c5030') : 0x7c5030,
      transparent: true, opacity: 0.90, shininess: 85, depthWrite: true
    });
    // perfil interno do bojo até a base do gargalo (y = 14); o líquido é cortado na altura certa, sem achatar
    const NECK0 = 14.0, MARK = 20.2, RN = 0.86;
    const inner = [[4.05, 0.38], [4.68, 0.65], [4.92, 1.6], [4.82, 3.8], [4.22, 6.5], [3.05, 9.4], [1.74, 12.0], [RN, NECK0]];
    function bojoGeo(y) {
      const pts = [new T.Vector2(0.01, 0.38)];
      for (let i = 0; i < inner.length; i++) {
        const q = inner[i], p = inner[i - 1];
        if (q[1] <= y) { pts.push(new T.Vector2(q[0], q[1])); continue; }
        if (p) { const k = (y - p[1]) / (q[1] - p[1]); pts.push(new T.Vector2(p[0] + (q[0] - p[0]) * k, y)); }
        break;
      }
      pts.push(new T.Vector2(0.01, Math.min(y, NECK0)));
      return new T.LatheGeometry(pts, 28);
    }
    const liqBojo = new T.Mesh(bojoGeo(NECK0), liqMat);
    g.add(liqBojo);
    liqBojo.name = 'liquido_bojo';
    liqBojo.castShadow = false;
    liqBojo.renderOrder = 1;
    liqBojo.visible = false;

    // no gargalo a água é mais clara, para dar para ler o menisco
    const neckMat = new T.MeshPhongMaterial({ color: MT ? MT.col('#a98058') : 0xa98058, transparent: true, opacity: 0.82, shininess: 110, side: T.DoubleSide });
    const liqNeckGeo = new T.CylinderGeometry(RN, RN, 1, 24, 1, true);
    liqNeckGeo.translate(0, 0.5, 0);
    const liqNeck = new T.Mesh(liqNeckGeo, neckMat);
    liqNeck.name = 'liquido_gargalo';
    liqNeck.position.y = NECK0 - 0.02;
    liqNeck.scale.y = 0.01;
    liqNeck.renderOrder = 1;
    liqNeck.visible = false;
    g.add(liqNeck);

    const menMat = new T.MeshPhongMaterial({ color: MT ? MT.col('#e6c49a') : 0xe6c49a, transparent: true, opacity: 0.95, shininess: 180, side: T.DoubleSide });
    // menisco: a origem é a base da curva (o ponto que tangencia o traço); a água sobe rente à parede do vidro
    const menisco = P.lathe(g, [[RN, 0], [RN, 0.46], [0.80, 0.30], [0.66, 0.15], [0.44, 0.05], [0.22, 0.008], [0.01, 0]], menMat, 0, 0, 0, 24);
    menisco.name = 'menisco';
    menisco.castShadow = false;
    menisco.position.y = MARK;
    menisco.renderOrder = 2;
    menisco.visible = false;

    // 28 pequenas bolhas de ar subindo da camada de solo durante os ciclos de vácuo
    const bolhas = new T.Group();
    bolhas.name = 'bolhas';
    const bubGeo = new T.SphereGeometry(0.11, 8, 6);
    const bubMat = new T.MeshBasicMaterial({ color: '#f3f9fc', transparent: true, opacity: 0.80 });
    const bubList = [];
    for (let i = 0; i < 28; i++) {
      const bm = new T.Mesh(bubGeo, bubMat);
      const a = i * 2.39996;
      const r = 0.35 + (i % 6) * 0.58;
      const scB = 0.65 + (i % 4) * 0.22;
      bm.scale.set(scB, scB * 1.15, scB);
      bm.position.set(Math.cos(a) * r, 1.0 + (i / 28) * 12.0, Math.sin(a) * r);
      bm.userData = { a: a, r: r, phase: i / 28, spd: 0.55 + (i % 5) * 0.14 };
      bm.renderOrder = 2;
      bolhas.add(bm);
      bubList.push(bm);
    }
    bolhas.visible = false;
    g.add(bolhas);

    // Rolha perfurada + pino de vidro para conexão da bomba de vácuo
    const rolha = new T.Group();
    rolha.name = 'rolha_vacuo';
    rolha.position.y = 25.4;
    const stopM = MT.lamShared ? MT.lamShared('#23272c') : MT.lam('#23272c');
    P.cyl(rolha, 0, 0, 0, 1.02, 2.0, stopM, 18, 0.86);
    P.cyl(rolha, 0, 0, 1.8, 0.24, 2.6, rimGlassM, 10);
    rolha.visible = false;
    g.add(rolha);

    const sockBoca = new T.Object3D();
    sockBoca.name = 'socket_boca';
    sockBoca.userData = { socket: 'boca' };
    sockBoca.position.set(0, 26.5, 0);
    g.add(sockBoca);

    // nível em cm a partir do fundo; acima de 14 cm é a base do menisco (o traço fica em 20,2)
    let lastY = -1;
    function setY(y, turbid) {
      const on = y > 0.6, isT = turbid !== false;
      liqBojo.visible = on;
      liqNeck.visible = menisco.visible = on && y > NECK0 + 0.05;
      if (MT) { liqMat.color.copy(MT.col(isT ? '#7c5030' : '#b8e0f5')); neckMat.color.copy(MT.col(isT ? '#a98058' : '#b8e0f5')); }
      liqMat.opacity = isT ? 0.90 : 0.56; neckMat.opacity = isT ? 0.82 : 0.5;
      if (!on) return;
      const yb = Math.min(y, NECK0);
      if (Math.abs(yb - lastY) > 0.04) { lastY = yb; liqBojo.geometry.dispose(); liqBojo.geometry = bojoGeo(yb); }
      liqNeck.scale.y = Math.max(0.01, y - NECK0 + 0.02);
      menisco.position.y = y;
    }
    // fração antiga do catálogo: 0,72 é a base do gargalo e 1 é o traço
    function setLevel(frac, turbid) {
      const f = Math.max(0, Math.min(1.08, frac || 0));
      setY(f <= 0.72 ? f / 0.72 * NECK0 : NECK0 + (f - 0.72) / 0.28 * (MARK - NECK0), turbid);
    }

    function setBubbles(t, intensity, maxH) {
      const on = (intensity || 0) > 0.02;
      bolhas.visible = on;
      if (!on) return;
      const topY = maxH || 12.8;
      for (let i = 0; i < bubList.length; i++) {
        const bm = bubList[i], ud = bm.userData;
        const u = (ud.phase + t * ud.spd * (0.65 + 0.45 * intensity)) % 1;
        const y = 0.9 + u * (topY - 0.9);
        const maxR = y > 13.5 ? 0.52 : Math.max(0.42, 4.15 * (1 - Math.min(1, (y - 0.9) / 12.8) * 0.80));
        const r = Math.min(ud.r, maxR);
        const wob = Math.sin(t * 4.5 + i) * 0.14;
        bm.position.set(Math.cos(ud.a + t * 0.6) * r + wob, y, Math.sin(ud.a + t * 0.6) * r - wob);
        bm.visible = (i / bubList.length) <= Math.min(1, intensity * 1.15);
      }
    }

    if (o.demoLevel != null) setLevel(o.demoLevel, o.demoTurbid !== false);

    return {
      g: g,
      sockets: { boca: sockBoca },
      parts: { solo: solo, liqBojo: liqBojo, liqNeck: liqNeck, menisco: menisco, bolhas: bolhas, rolha: rolha, markRing: markRing },
      MARK: MARK,
      setY: setY,
      setLevel: setLevel,
      setBubbles: setBubbles
    };
  };

  // ---- 10. Bomba de vácuo com vacuômetro graduado 0–100 kPa (88 kPa mín. — NBR 17212:2025)
  CAR.buildBombaVacuo = function (d, g, opt) {
    const T = d.T, M = d.M, MT = d.MT, P = d.P;
    const bx = P.bx, cyl = P.cyl, put = P.put;

    const DARK = MT.lamShared ? MT.lamShared('#22272c') : MT.lam('#22272c');
    const RUBBER = MT.lamShared ? MT.lamShared('#14171a') : MT.lam('#14171a');
    const CREAM = MT.stdShared ? MT.stdShared({ color: '#e6e0ce', roughness: 0.42, metalness: 0.10 }) : new T.MeshStandardMaterial({ color: 0xe6e0ce, roughness: 0.42, metalness: 0.10 });
    const CREAM2 = MT.lamShared ? MT.lamShared('#cfc6ae') : MT.lam('#cfc6ae');
    const ALU = M.aluD || M.steel;
    const BRASS = M.brass || (MT.stdShared ? MT.stdShared({ color: '#c9a654', roughness: 0.30, metalness: 0.78 }) : new T.MeshStandardMaterial({ color: 0xc9a654, roughness: 0.30, metalness: 0.78 }));
    const GLASS = new T.MeshPhongMaterial({ color: MT ? MT.col('#e6f5fa') : 0xe6f5fa, transparent: true, opacity: 0.34, shininess: 140, depthWrite: false });
    const AMBER = MT.lamShared ? MT.lamShared('#d99e46') : MT.lam('#d99e46');

    // 4 pés (min.y = 0) + base metálica
    [[-12.5, -6.5], [12.5, -6.5], [-12.5, 6.5], [12.5, 6.5]].forEach(function (fp) {
      cyl(g, fp[0], fp[1], 0, 1.3, 0.85, RUBBER, 12);
    });
    bx(g, -14.5, -8.2, 0.85, 29, 16.4, 1.3, DARK);

    // Motor cilíndrico horizontal com 8 aletas de refrigeração
    const motor = new T.Mesh(new T.CylinderGeometry(5.0, 5.0, 13.6, 26), CREAM);
    motor.rotation.z = Math.PI / 2;
    motor.position.set(-5.4, 8.0, 0);
    put(g, motor);
    for (let i = 0; i < 8; i++) {
      const fin = new T.Mesh(new T.CylinderGeometry(5.32, 5.32, 0.36, 26), CREAM2);
      fin.rotation.z = Math.PI / 2;
      fin.position.set(-10.8 + i * 1.55, 8.0, 0);
      g.add(fin);
    }
    bx(g, -8.2, -2.2, 12.6, 5.4, 4.4, 2.2, '#3a4248' ? (MT.lamShared ? MT.lamShared('#3a4248') : DARK) : DARK);

    // Cabeçote usinado + visor de óleo
    bx(g, 1.4, -6.2, 2.15, 9.8, 12.4, 10.4, ALU);
    bx(g, 1.1, -6.5, 12.55, 10.4, 13.0, 0.9, M.steelDark || DARK);
    const oilRim = new T.Mesh(new T.CylinderGeometry(2.1, 2.1, 0.7, 20), DARK);
    oilRim.rotation.x = Math.PI / 2;
    oilRim.position.set(6.2, 6.4, 6.35);
    g.add(oilRim);
    const oilGlass = new T.Mesh(new T.CylinderGeometry(1.6, 1.6, 0.35, 18), MT.lamShared ? MT.lamShared('#c87d28') : MT.lam('#c87d28'));
    oilGlass.rotation.x = Math.PI / 2;
    oilGlass.position.set(6.2, 6.4, 6.62);
    g.add(oilGlass);

    // Chave liga/desliga + LED
    bx(g, -13.2, 5.2, 2.15, 4.2, 2.5, 2.8, RUBBER);
    const swBtn = bx(g, -11.8, 7.5, 3.0, 1.4, 0.55, 1.4, MT.lamShared ? MT.lamShared('#dc2626') : MT.lam('#dc2626'), false);
    swBtn.name = 'btn_vacuo';
    const ledMat = new T.MeshBasicMaterial({ color: '#ef4444' });
    const led = new T.Mesh(new T.SphereGeometry(0.45, 10, 8), ledMat);
    led.name = 'led_vacuo'; led.userData = { part: 'led_vacuo', dynamic: true };
    led.position.set(-10.0, 4.0, 7.8);
    g.add(led);

    // Coletor de latão + registro de agulha + vacuômetro graduado 0–100 kPa
    bx(g, 2.4, -1.4, 13.45, 8.2, 2.8, 2.1, BRASS);
    cyl(g, 9.2, 0, 15.55, 0.52, 2.2, BRASS, 12);
    cyl(g, 9.2, 0, 17.75, 1.4, 0.65, DARK, 14); // registro de agulha

    // Vacuômetro com ponteiro animado (0 a 100 kPa)
    cyl(g, 4.4, 0, 15.55, 0.52, 1.8, BRASS, 12);
    const gR = 3.25, gY = 20.4;
    const gCase = new T.Mesh(new T.CylinderGeometry(gR, gR, 1.4, 28), M.steel || ALU);
    gCase.rotation.x = Math.PI / 2;
    gCase.position.set(4.4, gY, 0);
    put(g, gCase);
    const vacTex = makePicVacGaugeTex(T);
    const faceMat = vacTex ? new T.MeshLambertMaterial({ map: vacTex }) : new T.MeshLambertMaterial({ color: '#f8fafc' });
    const face = new T.Mesh(new T.CircleGeometry(gR * 0.90, 28), faceMat);
    face.position.set(4.4, gY, 0.74);
    g.add(face);

    const ponteiro = new T.Group();
    ponteiro.name = 'ponteiro_vacuo';
    ponteiro.userData = { part: 'ponteiro_vacuo', dynamic: true };
    ponteiro.position.set(4.4, gY, 0.82);
    const nd = new T.Mesh(new T.BoxGeometry(0.16 * gR, 0.72 * gR, 0.08), MT.lamShared ? MT.lamShared('#dc2626') : MT.lam('#dc2626'));
    nd.position.y = 0.26 * gR;
    ponteiro.add(nd);
    const hub = new T.Mesh(new T.CircleGeometry(0.16 * gR, 12), DARK);
    hub.position.z = 0.05;
    ponteiro.add(hub);
    g.add(ponteiro);

    // Frasco de segurança (trap de umidade) ao lado
    cyl(g, 17.2, 2.0, 0, 3.0, 7.6, GLASS, 22);
    cyl(g, 17.2, 2.0, 7.6, 3.1, 2.2, DARK, 20);
    cyl(g, 16.4, 2.0, 9.6, 0.28, 1.6, AMBER, 10);
    cyl(g, 18.0, 2.0, 9.6, 0.28, 1.6, AMBER, 10);

    // Conector em T/Y de saída de vácuo
    const sockOut = new T.Object3D();
    sockOut.name = 'socket_saida';
    sockOut.userData = { socket: 'saida' };
    sockOut.position.set(18.0, 11.2, 2.0);
    g.add(sockOut);

    function setKpa(kpa) {
      const f = Math.max(0, Math.min(1, (kpa || 0) / 100));
      // 0 kPa = +135° (+2.356 rad), 100 kPa = -135° (-2.356 rad)
      ponteiro.rotation.z = (0.75 - f * 1.5) * Math.PI;
    }
    setKpa(0);

    return {
      g: g,
      sockets: { saida: sockOut },
      parts: { ponteiro: ponteiro, led: led, ledMat: ledMat, swBtn: swBtn },
      setKpa: setKpa,
      setRunning: function (on) { ledMat.color.set(on ? '#22c55e' : '#ef4444'); }
    };
  };

  // ---- 11. Funil de vidro borossilicato (haste longa fina para gargalo do picnômetro)
  CAR.buildFunilVidro = function (d, g, opt) {
    const T = d.T, MT = d.MT, P = d.P;
    const glassM = new T.MeshPhongMaterial({
      color: MT ? MT.col('#e8f7fc') : 0xe8f7fc,
      transparent: true, opacity: 0.34, shininess: 165,
      specular: MT ? MT.col('#ffffff') : 0xffffff,
      depthWrite: false, side: T.DoubleSide
    });
    // Cone Ø 8,4 cm no topo -> haste Ø 1,1 cm (r = 0,55 cm), H = 13,5 cm, min.y = 0
    const pts = [
      [0.42, 0], [0.56, 0], [0.56, 6.2], [4.1, 13.1], [4.32, 13.45], [4.18, 13.5], [3.95, 13.1], [0.42, 6.2]
    ];
    const m = P.lathe(g, pts, glassM, 0, 0, 0, 32);
    m.castShadow = false;
    m.renderOrder = 3;

    const sockTopo = new T.Object3D();
    sockTopo.name = 'socket_topo'; sockTopo.userData = { socket: 'topo' };
    sockTopo.position.set(0, 13.5, 0); g.add(sockTopo);
    return { g: g, sockets: { topo: sockTopo }, parts: {} };
  };

  // ---- 12. Conta-gotas / pipeta de vidro com bulbo de borracha (ajuste fino do menisco)
  // Em repouso deitado sobre a bancada (min.y = 0).
  CAR.buildContaGotas = function (d, g, opt) {
    const T = d.T, MT = d.MT, P = d.P;
    const rootC = new T.Group();
    rootC.rotation.z = -Math.PI / 2;
    rootC.position.set(0, 0.95, 0); // raio do bulbo = 0.95 -> toca exatamente y = 0
    g.add(rootC);

    const glassM = new T.MeshPhongMaterial({
      color: MT ? MT.col('#eaf8fc') : 0xeaf8fc,
      transparent: true, opacity: 0.38, shininess: 170,
      depthWrite: false, side: T.DoubleSide
    });
    const bulbM = MT.lamShared ? MT.lamShared('#c83e2b') : MT.lam('#c83e2b');
    const waterM = new T.MeshPhongMaterial({ color: '#a8dcf5', transparent: true, opacity: 0.65, shininess: 120 });

    // Tubo de vidro afilado (-7 a +3,5 cm ao longo de Y local)
    P.lathe(rootC, [[0.09, -7.2], [0.16, -6.2], [0.34, -4.6], [0.34, 3.6], [0.46, 3.9], [0.34, 4.0]], glassM, 0, 0, 0, 20);
    // Coluna de água interna
    const agua = new T.Mesh(new T.CylinderGeometry(0.24, 0.14, 5.2, 14), waterM);
    agua.name = 'agua'; agua.position.y = -2.0; rootC.add(agua);
    // Bulbo de borracha vermelha (r = 0.95 cm)
    const bulbo = P.lathe(rootC, [[0.38, 3.6], [0.68, 4.1], [0.95, 5.3], [0.92, 6.7], [0.60, 7.6], [0.01, 7.9]], bulbM, 0, 0, 0, 22);
    bulbo.name = 'bulbo';

    const sockPonta = new T.Object3D();
    sockPonta.name = 'socket_ponta'; sockPonta.userData = { socket: 'ponta' };
    sockPonta.position.set(-7.2, 0.95, 0); g.add(sockPonta);
    return { g: g, sockets: { ponta: sockPonta }, parts: { agua: agua, bulbo: bulbo } };
  };

  // ---- 13. Béquer graduado de vidro borossilicato 250 mL (imersão de 12 h — NBR 17212:2025)
  CAR.buildBequerVidro = function (d, g, opt) {
    const T = d.T, MT = d.MT, P = d.P;
    const o = opt || {};
    const R = 3.5, H = 9.6;
    const glassM = new T.MeshPhongMaterial({
      color: MT ? MT.col('#dff2f9') : 0xdff2f9,
      transparent: true, opacity: 0.34, shininess: 165,
      depthWrite: false, side: T.DoubleSide
    });
    const body = P.lathe(g, [[0.01, 0], [R - 0.15, 0], [R, 0.25], [R, H - 0.3], [R + 0.22, H], [R - 0.15, H], [R - 0.18, 0.3], [0.01, 0.3]], glassM, 0, 0, 0, 32);
    body.castShadow = false; body.renderOrder = 3;

    const gradTex = makeBequerGradTex(T);
    if (gradTex) {
      const gm = new T.MeshBasicMaterial({ map: gradTex, transparent: true, depthWrite: false });
      const scaleMesh = new T.Mesh(new T.CylinderGeometry(R + 0.05, R + 0.05, H - 1.2, 24, 1, true, -0.7, 1.4), gm);
      scaleMesh.position.y = H * 0.5;
      scaleMesh.renderOrder = 4;
      g.add(scaleMesh);
    }

    const soloM = new T.MeshLambertMaterial({ color: MT ? MT.col(o.corSolo || '#c98a5c') : 0xc98a5c }), corSeca = soloM.color.clone();
    const solo = new T.Mesh(new T.CylinderGeometry(R - 0.44, R - 0.44, 1.45, 24), soloM);
    solo.name = 'solo'; solo.position.y = 1.15; solo.visible = !!o.demoSoil; g.add(solo);

    const aguaM = new T.MeshPhongMaterial({ color: '#b4dff5', transparent: true, opacity: 0.58, shininess: 100, depthWrite: true });
    const aguaGeo = new T.CylinderGeometry(R - 0.40, R - 0.40, 1, 24);
    aguaGeo.translate(0, 0.5, 0);
    const agua = new T.Mesh(aguaGeo, aguaM);
    agua.name = 'agua'; agua.position.y = 0.42; agua.scale.y = o.demoWater ? 5.2 : 0.01; agua.visible = !!o.demoWater; agua.renderOrder = 1;
    g.add(agua);

    const sockTopo = new T.Object3D();
    sockTopo.name = 'socket_topo'; sockTopo.userData = { socket: 'topo' };
    sockTopo.position.set(0, H, 0); g.add(sockTopo);

    return {
      g: g,
      sockets: { topo: sockTopo },
      parts: { solo: solo, agua: agua, aguaM: aguaM },
      setState: function (hasSoil, waterFrac, turbid) {
        solo.visible = !!hasSoil;
        const wf = Math.max(0, Math.min(1, waterFrac || 0));
        agua.visible = wf > 0.02; soloM.color.copy(corSeca).multiplyScalar(1 - 0.5 * Math.min(1, wf * 6));   // escurece com a água, não antes
        agua.scale.y = Math.max(0.1, wf * (H - 2.0));
        const isBrown = !!(turbid || (hasSoil && wf > 0.02));
        if (MT) aguaM.color.copy(MT.col(isBrown ? '#855836' : '#b4dff5'));
        else aguaM.color.set(isBrown ? '#855836' : '#b4dff5');
        aguaM.opacity = isBrown ? 0.86 : 0.56;
      }
    };
  };

  // ---- 14. Papel absorvente dobrado (secagem do picnômetro e interior do gargalo)
  CAR.buildPapelAbsorvente = function (d, g, opt) {
    const T = d.T, MT = d.MT, P = d.P;
    const papM = MT.lamShared ? MT.lamShared('#f6f5f0') : MT.lam('#f6f5f0');
    const papM2 = MT.lamShared ? MT.lamShared('#eceae2') : MT.lam('#eceae2');
    // Maço de folhas dobradas em camadas sutis (min.y = 0)
    P.bx(g, -5.5, -5.5, 0, 11.0, 11.0, 0.65, papM2);
    P.bx(g, -5.3, -5.3, 0.65, 10.6, 10.6, 0.60, papM);
    const topLeaf = new T.Mesh(new T.BoxGeometry(10.2, 0.35, 10.2), papM);
    topLeaf.position.set(0.2, 1.42, 0.15);
    topLeaf.rotation.y = 0.06;
    P.put(g, topLeaf, false);
    return { g: g, sockets: {}, parts: {} };
  };

  // ---- Registro no catálogo central (studio.html)
  const C = root.EduSolosCatalog;
  if (!C) return;
  const CAT = 'Caracterização (NBR 7181)';

  function makeD(ctx) { return { T: ctx.T, M: ctx.M, MT: ctx.MT, P: ctx.P, K: ctx.K }; }

  C.register('agitador_peneiras', {
    name: 'Agitador eletromagnético (NBR 7181)', cat: CAT, animated: true,
    build: function (ctx, opt) {
      const o = opt || {};
      const g = new ctx.T.Group();
      const mode = o.mode || 'full';
      const res = CAR.buildAgitador(makeD(ctx), g, {
        mode: mode,
        finish: o.finish || 'mixed',
        count: o.count,
        hasFundo: o.hasFundo,
        hasTampa: o.hasTampa,
        clamped: o.clamped
      });
      const baseVibX = res.vib.position.x;
      return {
        g: g,
        sockets: res.sockets,
        parts: res.parts,
        setState: res.setState,
        animate: function (t) {
          res.vib.position.x = baseVibX + Math.sin(t * 42) * 0.45;
          res.vib.rotation.y = Math.sin(t * 21) * 0.02;
        }
      };
    }
  });

  C.register('peneira_nbr', {
    name: 'Peneira ABNT #4 (4,8 mm)', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const r = CAR.buildPeneira(makeD(ctx), g, { code: '#4', mm: '4,8 mm', gapPx: 20, brass: true, coarse: 2 });
      r.soil.visible = true; r.soil.scale.y = 0.9; r.pebbles.visible = true;
      return { g: g };
    }
  });

  C.register('tampa_peneira', {
    name: 'Tampa de peneira', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      CAR.buildTampa(makeD(ctx), g);
      return { g: g };
    }
  });

  C.register('escova_peneira', {
    name: 'Escova de cerdas (malha)', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      CAR.buildEscova(makeD(ctx), g);
      return { g: g };
    }
  });

  C.register('bandeja_pesagem', {
    name: 'Bandeja de pesagem (inox)', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const r = CAR.buildBandejaPesagem(makeD(ctx), g);
      r.soil.visible = true; r.soil.scale.y = 1.1;
      return { g: g };
    }
  });

  const CAT_PIC = 'Massa Específica (NBR 17212)';

  C.register('dispersor_nbr', {
    name: 'Dispersor elétrico (NBR 17212)', cat: CAT_PIC, animated: true,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const r = CAR.buildDispersor(makeD(ctx), g, { withCup: true, demoLiquid: true });
      r.setRunning(true, '10000');
      return {
        g: g, sockets: r.sockets, parts: r.parts,
        animate: function (t) { r.parts.helice.rotation.y = t * 48; }
      };
    }
  });

  C.register('copo_dispersor', {
    name: 'Copo de dispersão com chicanas', cat: CAT_PIC,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const r = CAR.buildCopoDispersor(makeD(ctx), g);
      r.setLevel(0.62, true);
      return { g: g, sockets: r.sockets, parts: r.parts };
    }
  });

  C.register('picnometro_500', {
    name: 'Picnômetro 500 cm³ (20 °C)', cat: CAT_PIC, animated: true,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const r = CAR.buildPicnometro(makeD(ctx), g, { label: '20 °C · P-1', demoSoil: true, demoLevel: 1.0, demoTurbid: true });
      return {
        g: g, sockets: r.sockets, parts: r.parts,
        animate: function (t) { r.setBubbles(t, 0.85); }
      };
    }
  });

  C.register('bomba_vacuo_nbr', {
    name: 'Bomba de vácuo (88 kPa mín.)', cat: CAT_PIC, animated: true,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const r = CAR.buildBombaVacuo(makeD(ctx), g);
      r.setRunning(true);
      return {
        g: g, sockets: r.sockets, parts: r.parts,
        animate: function (t) { r.setKpa(44 + 46 * (0.5 + 0.5 * Math.sin(t * 1.4))); }
      };
    }
  });

  C.register('funil_vidro', {
    name: 'Funil de vidro (haste longa)', cat: CAT_PIC,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const r = CAR.buildFunilVidro(makeD(ctx), g);
      return { g: g, sockets: r.sockets, parts: r.parts };
    }
  });

  C.register('conta_gotas', {
    name: 'Conta-gotas (ajuste de menisco)', cat: CAT_PIC,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const r = CAR.buildContaGotas(makeD(ctx), g);
      return { g: g, sockets: r.sockets, parts: r.parts };
    }
  });

  C.register('bequer_250', {
    name: 'Béquer graduado 250 mL', cat: CAT_PIC,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const r = CAR.buildBequerVidro(makeD(ctx), g, { demoSoil: true, demoWater: true });
      return { g: g, sockets: r.sockets, parts: r.parts };
    }
  });

  C.register('papel_absorvente', {
    name: 'Papel absorvente (laboratório)', cat: CAT_PIC,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const r = CAR.buildPapelAbsorvente(makeD(ctx), g);
      return { g: g, sockets: r.sockets, parts: r.parts };
    }
  });

})(this);
