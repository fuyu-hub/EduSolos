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
    if (_texCache[k]) return _texCache[k];
    if (isBrass) {
      const m = MT && MT.phoShared ? MT.phoShared('#d4a644', 95, '#fff0c0', { side: T.DoubleSide })
        : new T.MeshPhongMaterial({ color: MT ? MT.col('#d4a644') : 0xd4a644, shininess: 95, specular: MT ? MT.col('#fff0c0') : 0xfff0c0, side: T.DoubleSide });
      m.userData = Object.assign({}, m.userData || {}, { shared: true });
      _texCache[k] = m;
      return m;
    }
    const base = (M && (M.inoxD || M.aluD || M.steel)) || null;
    const dm = base ? doubleSideMat(T, base) : (MT && MT.phoShared ? MT.phoShared('#cfd6dc', 95, '#ffffff', { side: T.DoubleSide }) : new T.MeshPhongMaterial({ color: 0xcfd6dc, shininess: 95, side: T.DoubleSide }));
    _texCache[k] = dm;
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
    [-13.5, 13.5].forEach(function (dx) {
      cyl(g, dx, -1.0, ROD_Z0, 1.55, 1.4, DARK, 14);
      cyl(g, dx, -1.0, ROD_Z0 + 0.4, 0.82, ROD_H + 1.0, STEEL2, 12);
      for (let rz = ROD_Z0 + 12; rz < ROD_Z0 + ROD_H; rz += 1.6) {
        cyl(g, dx, -1.0, rz, 0.94, 0.22, STEEL, 10);
      }
    });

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
      for (let sz = -PAD_DROP + 1.0; sz < 8.0; sz += 1.0) {
        cyl(scr, 0, 0, sz, 0.72, 0.16, STEEL, 10);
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

    P.bx(g, -W / 2, -D / 2, 0, W, D, 0.4, mat);
    P.bx(g, -W / 2, -D / 2, 0.4, W, 0.45, H, mat);
    P.bx(g, -W / 2, D / 2 - 0.45, 0.4, W, 0.45, H, mat);
    P.bx(g, -W / 2, -D / 2, 0.4, 0.45, D, H, mat);
    P.bx(g, W / 2 - 0.45, -D / 2, 0.4, 0.45, D, H, mat);

    const soilMat = o.soilMat || MT.lam('#b37a4e');
    const soil = new T.Mesh(new T.BoxGeometry(W - 1.2, 1, D - 1.2).translate(0, 0.5, 0), soilMat);
    soil.position.y = 0.44;
    soil.scale.y = 0.01;
    soil.visible = false;
    soil.castShadow = false;
    g.add(soil);

    return { g: g, soil: soil, w: W, d: D, h: H };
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
})(this);
