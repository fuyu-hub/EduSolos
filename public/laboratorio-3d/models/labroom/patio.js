// Pátio externo, céu, gradil perimetral, vegetação brasileira e campus do laboratório.
// Extraído de engine/labroom.js reutilizando models/labroom/sala.js e models/labroom/externo.js.
(function (root) {
  'use strict';

  root.EduSolosModels = root.EduSolosModels || {};
  root.EduSolosModels.labroom = root.EduSolosModels.labroom || {};

  function buildPatio(ctx, ext, far, cfg) {
    const T = ctx.T, P = ctx.P, M = ctx.M, MT = ctx.MT, K = ctx.K;
    const R = cfg.R, YD = cfg.YD, BX0 = cfg.BX0, BX1 = cfg.BX1, BY0 = cfg.BY0, BY1 = cfg.BY1;
    const mark = cfg.mark, footEns = cfg.footEns;

    const LMc = {};
    function lamC(c) { return MT.lamShared ? MT.lamShared(c) : (LMc[c] || (LMc[c] = MT.lam(c))); }
    let sd2 = 515;
    function rnd() { sd2 = (sd2 * 16807) % 2147483647; return sd2 / 2147483647; }

    // gramado procedural expandido (raio 4600 cm) — paleta naturalizada (A01) em PBR fosco
    const gtex = P.canvasTex(256, 256, function (gc, w, h) {
      gc.fillStyle = '#7d905d'; gc.fillRect(0, 0, w, h);
      for (let i = 0; i < 420; i++) {
        gc.fillStyle = rnd() < 0.5 ? 'rgba(96,114,68,0.28)' : 'rgba(154,166,116,0.25)';
        gc.beginPath(); gc.arc(rnd() * w, rnd() * h, 4 + rnd() * 16, 0, 7); gc.fill();
      }
      gc.globalAlpha = 0.50;
      for (let i = 0; i < 1600; i++) {
        const x = rnd() * w, y = rnd() * h, l = 2 + rnd() * 5;
        gc.strokeStyle = rnd() < 0.5 ? '#657848' : (rnd() < 0.6 ? '#98a672' : '#b4aa7c');
        gc.lineWidth = 1; gc.beginPath(); gc.moveTo(x, y); gc.lineTo(x + (rnd() - 0.5) * 2, y - l); gc.stroke();
      }
      gc.globalAlpha = 1;
    });
    gtex.wrapS = gtex.wrapT = T.RepeatWrapping; gtex.repeat.set(48, 48); gtex.anisotropy = 4;
    const GRAMA = new T.MeshLambertMaterial({ map: gtex, color: 0xffffff });
    const CX = (R.x0 + R.x1) / 2, CY = 220;
    const chao = new T.Mesh(new T.CircleGeometry(4600, 48), GRAMA);
    chao.rotation.x = -Math.PI / 2; chao.position.set(CX, -0.8, CY); far.add(chao);

    // calçada de concreto procedural com manchas sutis e juntas de dilatação cruzadas
    const calcTex = P.canvasTex(256, 256, function (gc, w, h) {
      gc.fillStyle = '#cfcbc2'; gc.fillRect(0, 0, w, h);
      for (let i = 0; i < 65; i++) {
        const x = rnd() * w, y = rnd() * h, r = 10 + rnd() * 34;
        const rg = gc.createRadialGradient(x, y, 0, x, y, r);
        const c = rnd() < 0.5 ? '92,88,82' : '242,240,235';
        rg.addColorStop(0, 'rgba(' + c + ',0.13)'); rg.addColorStop(1, 'rgba(' + c + ',0)');
        gc.fillStyle = rg; gc.fillRect(x - r, y - r, r * 2, r * 2);
      }
      for (let i = 0; i < 900; i++) {
        gc.fillStyle = rnd() < 0.5 ? 'rgba(70,68,64,0.12)' : 'rgba(248,246,240,0.14)';
        gc.fillRect(rnd() * w, rnd() * h, 1.5, 1.5);
      }
      // juntas de dilatação cruzadas (placas 128 x 128)
      gc.fillStyle = 'rgba(84,80,74,0.68)';
      for (let k = 0; k <= 2; k++) {
        gc.fillRect(k * 128 - 1.2, 0, 2.4, h);
        gc.fillRect(0, k * 128 - 1.2, w, 2.4);
      }
      gc.fillStyle = 'rgba(255,255,255,0.28)';
      for (let k = 0; k < 2; k++) {
        gc.fillRect(k * 128 + 1.4, 0, 1.2, h);
        gc.fillRect(0, k * 128 + 1.4, w, 1.2);
      }
    });
    calcTex.wrapS = calcTex.wrapT = T.RepeatWrapping; calcTex.repeat.set(9, 9);
    const CALC = new T.MeshLambertMaterial({ map: calcTex, color: 0xffffff });
    P.bx(ext, BX0 - 100, BY0 - 100, -2.1, BX1 - BX0 + 200, BY1 - BY0 + 200, 2, CALC, false);

    // M36: área de terra/areia do SPT com borda radial suavizada integrando-se à grama
    const SPX = cfg.SPX != null ? cfg.SPX : 300;
    const SPY = cfg.SPY != null ? cfg.SPY : -390;
    const sptTex = (typeof document !== 'undefined' && document.createElement) ? (function () {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
      const gc = cv.getContext('2d');
      if (!gc) return null;
      gc.clearRect(0, 0, 256, 256);
      // disco base com granulação terrosa
      const rad = gc.createRadialGradient(128, 128, 30, 128, 128, 126);
      rad.addColorStop(0.0, 'rgba(156,118,86,1.0)');
      rad.addColorStop(0.62, 'rgba(148,112,82,0.96)');
      rad.addColorStop(0.84, 'rgba(138,108,78,0.52)');
      rad.addColorStop(1.0, 'rgba(130,104,76,0.0)');
      gc.fillStyle = rad; gc.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 650; i++) {
        const ang = rnd() * 6.283, rr = Math.sqrt(rnd()) * 108;
        const x = 128 + Math.cos(ang) * rr, y = 128 + Math.sin(ang) * rr;
        const alpha = (1 - Math.max(0, (rr - 76) / 40)) * 0.34;
        gc.fillStyle = rnd() < 0.55 ? ('rgba(88,60,40,' + alpha.toFixed(2) + ')') : ('rgba(212,184,150,' + alpha.toFixed(2) + ')');
        gc.beginPath(); gc.arc(x, y, 1.0 + rnd() * 2.8, 0, 6.283); gc.fill();
      }
      const tx = new T.CanvasTexture(cv);
      if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
      return tx;
    })() : null;
    const terraMat = sptTex
      ? new T.MeshLambertMaterial({ map: sptTex, transparent: true, depthWrite: false })
      : lamC('#9c7656');
    const terra = new T.Mesh(new T.PlaneGeometry(520, 410), terraMat);
    terra.rotation.x = -Math.PI / 2; terra.position.set(SPX, -0.45, SPY); terra.renderOrder = 1; ext.add(terra);
    // pisantes espaçados até a área do SPT (sem sobreposição / z-fighting)
    const sptSteps = [];
    for (let i = 0; i < 5; i++) {
      const t = i / 4, x = 620 + (SPX + 145 - 620) * t, y = -158 - t * 188;
      sptSteps.push([x, y]);
      P.bx(ext, x - 22, y - 14, -0.5, 44, 28, 1.0, i % 2 ? lamC('#bbb6aa') : lamC('#b1ac9e'), false);
    }

    // M34: tufos de grama em grass cards cruzados (alphaTest) — zero cones sólidos
    if (T.InstancedMesh) {
      const TOTAL_TUFS = 760;
      const bladeTex = (typeof document !== 'undefined' && document.createElement) ? (function () {
        const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
        const gc = cv.getContext('2d');
        if (!gc) return null;
        gc.clearRect(0, 0, 64, 64);
        const blades = [
          [10, 64, 6, 30, 14, 64], [18, 64, 15, 16, 22, 64], [26, 64, 29, 10, 31, 64],
          [34, 64, 37, 14, 39, 64], [42, 64, 48, 22, 47, 64], [50, 64, 58, 32, 55, 64],
          [22, 64, 24, 24, 27, 64], [38, 64, 41, 20, 44, 64]
        ];
        blades.forEach(function (b, idx) {
          gc.fillStyle = idx % 3 === 0 ? '#7c8f5c' : (idx % 3 === 1 ? '#8fa06b' : '#a8a878');
          gc.beginPath(); gc.moveTo(b[0], b[1]); gc.lineTo(b[2], b[3]); gc.lineTo(b[4], b[5]); gc.closePath(); gc.fill();
        });
        const tx = new T.CanvasTexture(cv);
        if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
        return tx;
      })() : null;
      // 2 quads cruzados em X (8 vértices, 4 triângulos) numa única BufferGeometry
      const hw = 6.5, bh = 8.5;
      const posArr = new Float32Array([
        -hw, 0, 0,   hw, 0, 0,   hw, bh, 0,  -hw, bh, 0,
          0, 0, -hw,  0, 0, hw,   0, bh, hw,   0, bh, -hw
      ]);
      const nrmArr = new Float32Array([
        0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0,
        0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0
      ]);
      const uvArr = new Float32Array([
        0, 0, 1, 0, 1, 1, 0, 1,
        0, 0, 1, 0, 1, 1, 0, 1
      ]);
      const idxArr = [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7];
      const tuftGeo = new T.BufferGeometry();
      tuftGeo.setAttribute('position', new T.BufferAttribute(posArr, 3));
      tuftGeo.setAttribute('normal', new T.BufferAttribute(nrmArr, 3));
      tuftGeo.setAttribute('uv', new T.BufferAttribute(uvArr, 2));
      tuftGeo.setIndex(idxArr);
      // MeshBasicMaterial evita backfaces pretas em DoubleSide no Three r128 e casa o tom com o gramado
      const tuftMat = new T.MeshBasicMaterial({
        color: 0xffffff,
        map: bladeTex || null,
        alphaTest: bladeTex ? 0.42 : 0,
        side: T.DoubleSide
      });
      const grassInst = new T.InstancedMesh(tuftGeo, tuftMat, TOTAL_TUFS);
      grassInst.castShadow = false;
      grassInst.receiveShadow = true;
      grassInst.userData.ns = true;
      grassInst.raycast = function () {};
      const dummy = new T.Object3D();
      const gCols = [MT.col('#8ca068'), MT.col('#98aa72'), MT.col('#a5b27e')];
      let placed = 0, guard = 0;
      while (placed < 480 && guard < 5000) {
        guard++;
        const gx = YD.x0 + 20 + rnd() * (YD.x1 - YD.x0 - 40);
        const gy = YD.y0 + 20 + rnd() * (YD.y1 - YD.y0 - 40);
        if (gx > BX0 - 115 && gx < BX1 + 115 && gy > BY0 - 115 && gy < BY1 + 115) continue;
        const dx = (gx - SPX) / 245, dy = (gy - SPY) / (245 * 0.78);
        if (dx * dx + dy * dy < 1.0) continue;
        let onStep = false;
        for (let si = 0; si < sptSteps.length; si++) {
          if (Math.abs(gx - sptSteps[si][0]) < 34 && Math.abs(gy - sptSteps[si][1]) < 26) { onStep = true; break; }
        }
        if (onStep) continue;
        dummy.position.set(gx, -0.7, gy);
        dummy.rotation.set(0, rnd() * Math.PI * 2, 0);
        dummy.scale.set(0.75 + rnd() * 0.8, 0.65 + rnd() * 0.75, 0.75 + rnd() * 0.8);
        dummy.updateMatrix();
        grassInst.setMatrixAt(placed, dummy.matrix);
        grassInst.setColorAt(placed, gCols[placed % 3]);
        placed++;
      }
      while (placed < TOTAL_TUFS) {
        const ang = rnd() * Math.PI * 2;
        const rad = 850 + rnd() * 1450;
        const gx = CX + Math.cos(ang) * rad;
        const gy = CY + Math.sin(ang) * rad;
        if (gx > YD.x0 - 20 && gx < YD.x1 + 20 && gy > YD.y0 - 20 && gy < YD.y1 + 20) continue;
        dummy.position.set(gx, -0.7, gy);
        dummy.rotation.set(0, rnd() * Math.PI * 2, 0);
        dummy.scale.set(0.9 + rnd() * 0.9, 0.75 + rnd() * 0.85, 0.9 + rnd() * 0.9);
        dummy.updateMatrix();
        grassInst.setMatrixAt(placed, dummy.matrix);
        grassInst.setColorAt(placed, gCols[placed % 3]);
        placed++;
      }
      grassInst.instanceMatrix.needsUpdate = true;
      if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
      far.add(grassInst);
    }

    // materiais dinâmicos dia/noite do campus externo (controlados por labroom.setTime)
    const lampBulbMat = new T.MeshStandardMaterial({
      color: MT.col('#e4ebf0'),
      emissive: MT.col('#ffe9b0'),
      emissiveIntensity: 0,
      roughness: 0.25,
      metalness: 0.05
    });
    const lampGlowMat = (MT.tex && MT.tex.ledGlow)
      ? new T.MeshBasicMaterial({
          color: MT.col('#ffe6a6'),
          map: MT.tex.ledGlow,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: T.AdditiveBlending,
          toneMapped: false
        })
      : null;
    const blockWinMat = new T.MeshStandardMaterial({
      color: MT.col('#4d6f82'),
      emissive: MT.col('#ffdf96'),
      emissiveIntensity: 0,
      roughness: 0.24,
      metalness: 0.32
    });
    const waterTex = P.canvasTex(256, 256, function (gc, w, h) {
      gc.fillStyle = '#25708a'; gc.fillRect(0, 0, w, h);
      for (let i = 0; i < 48; i++) {
        const y = rnd() * h;
        gc.strokeStyle = rnd() < 0.5 ? 'rgba(186,234,248,0.22)' : 'rgba(18,74,94,0.24)';
        gc.lineWidth = 2 + rnd() * 5;
        gc.beginPath(); gc.moveTo(0, y);
        gc.quadraticCurveTo(w * 0.5, y + (rnd() - 0.5) * 14, w, y);
        gc.stroke();
      }
    });
    waterTex.wrapS = waterTex.wrapT = T.RepeatWrapping;
    waterTex.repeat.set(3, 2);
    const pondWaterMat = new T.MeshPhongMaterial({
      color: MT.col('#338ca8'),
      map: waterTex,
      shininess: 115,
      specular: MT.col('#d8f3ff'),
      transparent: true,
      opacity: 0.92
    });

    const LMa = root.EduSolosModels && root.EduSolosModels.labroom;
    const EMa = root.EduSolosModels && root.EduSolosModels.externo;
    const eCtx = { T: T, K: K, M: M, MT: MT };

    // árvores brasileiras refinadas no pátio (ipê-rosa, ipê-branco, mangueira e ipê-amarelo)
    [
      [1060, -430, 1.18, 0.4, 'ipe_rosa'],
      [-250, 120, 0.92, 1.7, 'ipe_branco'],
      [1120, 640, 1.12, 2.9, 'mangueira'],
      [-255, 880, 0.94, 4.1, 'ipe_amarelo']
    ].forEach(function (q) {
      const ag = new T.Group();
      if (EMa && EMa.arvoreBrasileira) {
        EMa.arvoreBrasileira(eCtx, ag, { species: q[4] });
      } else if (LMa && LMa.arvorePatio) {
        LMa.arvorePatio(eCtx, ag);
      }
      ag.scale.setScalar(q[2]); ag.rotation.y = q[3]; ag.position.set(q[0], 0, q[1]);
      ext.add(ag);
    });

    // arbustos no pátio interno
    [[-280, -560], [-140, -590], [880, -590], [1200, -100], [1200, 300], [-290, 480], [500, 1090], [800, 1090]].forEach(function (q, i) {
      if (EMa && EMa.arbustoPatio) {
        const ab = new T.Group();
        EMa.arbustoPatio(eCtx, ab);
        ab.rotation.y = i * 1.3; ab.position.set(q[0], 0, q[1]);
        ext.add(ab);
      }
    });

    // 4 postes LED no pátio interno (com colisão registrada via footEns)
    if (EMa && EMa.posteCampus) {
      [
        [YD.x0 + 55, YD.y0 + 70, 0.6],
        [YD.x1 - 55, YD.y0 + 70, Math.PI - 0.6],
        [YD.x1 - 55, YD.y1 - 80, Math.PI + 0.4],
        [YD.x0 + 55, YD.y1 - 80, -0.4]
      ].forEach(function (q) {
        const pg = new T.Group();
        EMa.posteCampus(eCtx, pg, { bulbMat: lampBulbMat, glowMat: lampGlowMat });
        pg.position.set(q[0], 0, q[1]); pg.rotation.y = q[2];
        ext.add(pg);
        if (footEns) footEns(pg);
      });
    }

    // condensadoras do ar-condicionado na fachada direita
    const acPipeM = lamC('#d8d8d2');
    [300, 560].forEach(function (yy) {
      if (LMa && LMa.condensadoraAC) {
        const cg = new T.Group();
        LMa.condensadoraAC(eCtx, cg);
        cg.rotation.y = Math.PI / 2; cg.position.set(BX1 + 5, 0, yy + 84);
        ext.add(cg);
        if (footEns) footEns(cg);
      }
      K.rod(ext, [BX1 + 12, yy + 80, 62], [BX1 + 2.5, yy + 80, 150], 1.2, acPipeM);
    });

    // gradil perimetral delegando ao módulo externo.gradilPatio
    const fenceG = new T.Group(); fenceG.userData.ns = true; ext.add(fenceG);
    const SEG = 240;
    function lado(xa, ya, xb, yb) {
      const L = Math.hypot(xb - xa, yb - ya);
      const ang = -Math.atan2(yb - ya, xb - xa);
      const n = Math.max(1, Math.round(L / SEG));
      const sx = (L / n) / SEG;
      for (let i = 0; i < n; i++) {
        const t0 = i / n;
        const x = xa + (xb - xa) * t0;
        const y = ya + (yb - ya) * t0;
        if (EMa && EMa.gradilPatio) {
          const seg = new T.Group();
          EMa.gradilPatio(eCtx, seg);
          seg.position.set(x, 0, y);
          seg.rotation.y = ang;
          seg.scale.set(sx, 1, 1);
          fenceG.add(seg);
        }
      }
      if (mark) mark(Math.min(xa, xb) - 4, Math.min(ya, yb) - 4, Math.max(xa, xb) + 4, Math.max(ya, yb) + 4);
    }
    const FX0g = YD.x0 + 6, FX1g = YD.x1 - 6, FY0g = YD.y0 + 6, FY1g = YD.y1 - 6;
    lado(FX0g, FY0g, FX1g, FY0g);
    lado(FX1g, FY0g, FX1g, FY1g);
    lado(FX1g, FY1g, FX0g, FY1g);
    lado(FX0g, FY1g, FX0g, FY0g);

    // ---- campus externo fora da grade (alamedas, mobiliário, lago, passarela, estacionamento, árvores e 4 blocos)
    const walkM = lamC('#c9c5bc');
    // alameda frontal correndo em frente ao pátio + ramais para blocos e estacionamento
    P.bx(far, -1800, YD.y0 - 280, -0.5, 4200, 210, 1.4, walkM, false);
    P.bx(far, YD.x1 + 90, YD.y0 - 280, -0.5, 200, 2600, 1.4, walkM, false);
    P.bx(far, -1800, YD.y1 + 140, -0.5, 3600, 190, 1.4, walkM, false);

    if (EMa) {
      // totem do campus, bicicletário e lixeiras seletivas junto à alameda frontal
      if (EMa.totemCampus) {
        const tg = new T.Group(); EMa.totemCampus(eCtx, tg);
        tg.position.set(780, 0, YD.y0 - 65); far.add(tg);
      }
      if (EMa.bicicletario) {
        const bg = new T.Group(); EMa.bicicletario(eCtx, bg);
        bg.position.set(160, 0, YD.y0 - 65); far.add(bg);
      }
      if (EMa.lixeirasSeletivas) {
        const lg = new T.Group(); EMa.lixeirasSeletivas(eCtx, lg);
        lg.position.set(-140, 0, YD.y0 - 65); far.add(lg);
      }
      // 6 arbustos ornamentais ao longo da alameda externa
      if (EMa.arbustoPatio) {
        [[960, YD.y0 - 55], [460, YD.y0 - 55], [-360, YD.y0 - 55], [YD.x1 + 60, -240], [YD.x1 + 60, 420], [YD.x1 + 60, 960]].forEach(function (q, i) {
          const ab = new T.Group(); EMa.arbustoPatio(eCtx, ab);
          ab.position.set(q[0], 0, q[1]); ab.rotation.y = i * 1.1; far.add(ab);
        });
      }
      // passarela coberta ligando a alameda frontal ao bloco acadêmico norte
      if (EMa.passarelaCoberta) {
        const pw = new T.Group();
        EMa.passarelaCoberta(eCtx, pw, { len: 1050, w: 220, h: 265 });
        pw.position.set(-620, 0, YD.y0 - 290);
        pw.rotation.y = Math.PI / 2;
        far.add(pw);
      }
      // estacionamento em escala real ao leste/norte do campus (alinhado com a alameda frontal)
      if (EMa.estacionamento) {
        const pk = new T.Group();
        EMa.estacionamento(eCtx, pk);
        pk.position.set(1360, 0, -2180);
        far.add(pk);
      }
      // 7 postes LED ao longo das alamedas externas
      if (EMa.posteCampus) {
        [
          [-980, YD.y0 - 300, Math.PI / 2],
          [-260, YD.y0 - 300, Math.PI / 2],
          [420, YD.y0 - 300, Math.PI / 2],
          [1100, YD.y0 - 300, Math.PI / 2],
          [YD.x1 + 310, -280, Math.PI],
          [YD.x1 + 310, 460, Math.PI],
          [YD.x1 + 310, 1180, Math.PI]
        ].forEach(function (q) {
          const pg = new T.Group();
          EMa.posteCampus(eCtx, pg, { bulbMat: lampBulbMat, glowMat: lampGlowMat });
          pg.position.set(q[0], 0, q[1]); pg.rotation.y = q[2]; far.add(pg);
        });
      }
      // lago ornamental em (640, -1680) com banco virado para a água (rotation.y = 0 -> assento voltado a -Z)
      if (EMa.lagoCampus) {
        const lk = new T.Group();
        EMa.lagoCampus(eCtx, lk, { waterMat: pondWaterMat });
        lk.position.set(640, 0, -1680);
        far.add(lk);
      }
      if (EMa.bancoMadeira) {
        const bm = new T.Group();
        EMa.bancoMadeira(eCtx, bm);
        bm.position.set(640, 0, -1345);
        bm.rotation.y = 0;
        far.add(bm);
      }
      if (EMa.posteCampus) {
        const lp = new T.Group();
        EMa.posteCampus(eCtx, lp, { bulbMat: lampBulbMat, glowMat: lampGlowMat });
        lp.position.set(840, 0, -1370); lp.rotation.y = Math.PI * 0.75; far.add(lp);
      }
      if (EMa.arvoreBrasileira) {
        [
          // 3 árvores ao redor do lago
          [240, -1620, 1.18, 0.5, 'ipe_rosa'],
          [1040, -1720, 1.12, 2.1, 'ipe_branco'],
          [610, -2060, 1.24, 3.8, 'juazeiro'],
          // árvores brasileiras de destaque ao longo das alamedas
          [-920, -1080, 1.15, 1.2, 'ipe_amarelo'],
          [-1260, -420, 1.18, 2.7, 'flamboyant'],
          [1660, -560, 1.16, 0.9, 'ipe_rosa'],
          [1760, 260, 1.14, 3.3, 'angico'],
          [1680, 1080, 1.22, 4.4, 'flamboyant'],
          [-780, 1340, 1.14, 1.9, 'cajueiro'],
          [180, 1460, 1.12, 5.1, 'ipe_amarelo'],
          [1220, -1080, 1.08, 0.7, 'juazeiro'],
          [-1180, 480, 1.16, 2.4, 'mangueira']
        ].forEach(function (q) {
          const tg = new T.Group();
          EMa.arvoreBrasileira(eCtx, tg, { species: q[4] });
          tg.scale.setScalar(q[2]); tg.rotation.y = q[3]; tg.position.set(q[0], 0, q[1]);
          far.add(tg);
        });
      }
      // palmeiras carnaúbas em pontos de destaque do campus (lago, entrada e alameda)
      if (EMa.palmeiraCarnauba) {
        [
          [320, -1980, 1.05, 0.4],
          [940, -2020, 0.96, 2.1],
          [-240, -1120, 1.08, 1.3],
          [1480, -760, 1.02, 3.6],
          [1920, -2260, 1.12, 4.7],
          [-1320, 1280, 1.04, 2.8]
        ].forEach(function (q) {
          const pm = new T.Group();
          EMa.palmeiraCarnauba(eCtx, pm, { h: 460 });
          pm.scale.setScalar(q[2]); pm.rotation.y = q[3]; pm.position.set(q[0], 0, q[1]);
          far.add(pm);
        });
      }
      // muro perimetral circundando o recinto do campus (logo após os blocos acadêmicos e estacionamento)
      if (EMa.muroPerimetral) {
        const mw = new T.Group();
        EMa.muroPerimetral(eCtx, mw, {
          x0: CX - 2450,
          x1: CX + 2750,
          z0: CY - 2750,
          z1: CY + 2550,
          h: 265
        });
        far.add(mw);
      }
    }

    // céu (domo com degradê, nuvens e chapada)
    const stex = P.canvasTex(1024, 512, function (gc, w, h) {
      const gr = gc.createLinearGradient(0, 0, 0, h / 2);
      gr.addColorStop(0, '#3a78c8'); gr.addColorStop(0.6, '#79abe0'); gr.addColorStop(0.9, '#b9d4ea'); gr.addColorStop(1, '#d6e5ee');
      gc.fillStyle = gr; gc.fillRect(0, 0, w, h / 2);
      gc.fillStyle = '#d6e5ee'; gc.fillRect(0, h / 2, w, h / 2);
      sd2 = 777;
      for (let i = 0; i < 17; i++) {
        const cx = rnd() * w, cy = 110 + rnd() * 128, sc = 0.6 + rnd() * 1.2;
        for (let k = 0; k < 9; k++) {
          const ox = (rnd() - 0.5) * 120 * sc, oy = (rnd() - 0.5) * 22 * sc, r = (16 + rnd() * 26) * sc;
          for (let dx = -w; dx <= w; dx += w) {
            const rg = gc.createRadialGradient(cx + ox + dx, cy + oy, 0, cx + ox + dx, cy + oy, r);
            rg.addColorStop(0, 'rgba(255,255,255,0.95)'); rg.addColorStop(0.55, 'rgba(248,250,253,0.6)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
            gc.fillStyle = rg; gc.beginPath(); gc.arc(cx + ox + dx, cy + oy, r, 0, 7); gc.fill();
          }
        }
      }
      gc.fillStyle = 'rgba(132,150,170,0.55)'; gc.beginPath(); gc.moveTo(120, h / 2);
      for (let x = 120; x <= 620; x += 10) {
        const e = Math.min(1, (x - 120) / 60, (620 - x) / 60);
        gc.lineTo(x, h / 2 - 14 * e - Math.sin(x * 0.05) * 0.8);
      }
      gc.lineTo(620, h / 2); gc.closePath(); gc.fill();
    });
    const ceu = new T.Mesh(new T.SphereGeometry(4600, 32, 16), new T.MeshBasicMaterial({ map: stex, side: T.BackSide, fog: false, depthWrite: false }));
    ceu.position.set(CX, 0, CY); ceu.renderOrder = -1; far.add(ceu);

    // Lote 3: substitui integralmente as árvores de elipsoides/dodecaedros por modelos detalhados do Cariri
    sd2 = 3131;
    const farSpecies = ['juazeiro', 'mangueira', 'angico', 'cajueiro', 'ipe_rosa', 'juazeiro', 'ipe_amarelo', 'flamboyant', 'angico', 'ipe_branco'];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * 6.283 + (rnd() - 0.5) * 0.06;
      const rr = 2820 + rnd() * 820;
      const s = 1.12 + rnd() * 0.58;
      const x = CX + Math.cos(a) * rr, y = CY + Math.sin(a) * rr;
      const tg = new T.Group();
      if (i % 5 === 0 && EMa && EMa.palmeiraCarnauba) {
        EMa.palmeiraCarnauba(eCtx, tg, { h: 480 + rnd() * 90, lod: 'far' });
      } else if (EMa && EMa.arvoreBrasileira) {
        EMa.arvoreBrasileira(eCtx, tg, { species: farSpecies[i % farSpecies.length], lod: 'far', petals: false });
      }
      tg.scale.setScalar(s);
      tg.rotation.y = rnd() * 6.283;
      tg.position.set(x, 0, y);
      far.add(tg);
    }
    [
      [CX - 1500, CY - 1900, 900, 320, 760, 0],
      [CX + 1900, CY + 600, 1000, 340, 680, Math.PI / 2],
      [CX - 1950, CY + 950, 920, 320, 720, -Math.PI / 2],
      [CX + 450,  CY + 1950, 1050, 320, 740, Math.PI]
    ].forEach(function (b) {
      if (EMa && EMa.blocoAcademico) {
        const pg = new T.Group();
        EMa.blocoAcademico(eCtx, pg, { w: b[2], d: b[3], h: b[4], winMat: blockWinMat });
        pg.position.set(b[0], 0, b[1]); pg.rotation.y = b[5];
        far.add(pg);
      } else {
        P.bx(far, b[0], b[1], 0, b[2], b[3], b[4], lamC('#ddd5c4'), false);
      }
    });

    return {
      GRAMA: GRAMA,
      ceu: ceu,
      nightMats: {
        lampBulbMat: lampBulbMat,
        lampGlowMat: lampGlowMat,
        blockWinMat: blockWinMat,
        pondWaterMat: pondWaterMat,
        waterTex: waterTex
      }
    };
  }

  root.EduSolosModels.labroom.patio = buildPatio;
})(this);
