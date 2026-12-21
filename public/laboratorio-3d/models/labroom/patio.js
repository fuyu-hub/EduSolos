// Pátio externo, céu, gradil perimetral, vegetação e entorno do laboratório.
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

    // gramado procedural
    const gtex = P.canvasTex(256, 256, function (gc, w, h) {
      gc.fillStyle = '#7b994d'; gc.fillRect(0, 0, w, h);
      for (let i = 0; i < 420; i++) {
        gc.fillStyle = rnd() < 0.5 ? 'rgba(92,122,52,0.3)' : 'rgba(164,180,104,0.28)';
        gc.beginPath(); gc.arc(rnd() * w, rnd() * h, 4 + rnd() * 16, 0, 7); gc.fill();
      }
      gc.globalAlpha = 0.55;
      for (let i = 0; i < 1600; i++) {
        const x = rnd() * w, y = rnd() * h, l = 2 + rnd() * 5;
        gc.strokeStyle = rnd() < 0.5 ? '#5d7a35' : (rnd() < 0.6 ? '#a3b46a' : '#b8ad74');
        gc.lineWidth = 1; gc.beginPath(); gc.moveTo(x, y); gc.lineTo(x + (rnd() - 0.5) * 2, y - l); gc.stroke();
      }
      gc.globalAlpha = 1;
    });
    gtex.wrapS = gtex.wrapT = T.RepeatWrapping; gtex.repeat.set(44, 44);
    const GRAMA = new T.MeshLambertMaterial({ map: gtex });
    const CX = (R.x0 + R.x1) / 2, CY = 220;
    const chao = new T.Mesh(new T.CircleGeometry(4200, 48), GRAMA);
    chao.rotation.x = -Math.PI / 2; chao.position.set(CX, -0.8, CY); far.add(chao);

    // calçada de concreto, terra do SPT e placas de caminho
    const CALC = new T.MeshLambertMaterial({
      map: (MT.tex && MT.tex.concrete) ? (function () {
        const t = MT.tex.concrete.clone();
        t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(10, 10); t.needsUpdate = true;
        return t;
      })() : null,
      color: MT.col('#cfcbc2')
    });
    P.bx(ext, BX0 - 100, BY0 - 100, -2.1, BX1 - BX0 + 200, BY1 - BY0 + 200, 2, CALC, false);

    const SPX = cfg.SPX != null ? cfg.SPX : 300;
    const SPY = cfg.SPY != null ? cfg.SPY : -390;
    const terra = new T.Mesh(new T.CircleGeometry(240, 40), lamC('#9b6b45'));
    terra.rotation.x = -Math.PI / 2; terra.position.set(SPX, -0.5, SPY); terra.scale.set(1, 0.78, 1); ext.add(terra);
    for (let i = 0; i < 7; i++) {
      const t = i / 6, x = 640 + (SPX + 150 - 640) * t, y = -150 - t * 200;
      P.bx(ext, x - 30, y - 18, -0.6, 60, 36, 1.0, i % 2 ? lamC('#bdb8ac') : lamC('#b2ad9f'), false);
    }

    // árvores, arbustos e condensadoras do pátio
    const LMa = root.EduSolosModels && root.EduSolosModels.labroom;
    const EMa = root.EduSolosModels && root.EduSolosModels.externo;
    [[1060, -430, 1.45, 0.4], [-250, 120, 0.92, 1.7], [1120, 640, 1.32, 2.9], [-255, 880, 0.88, 4.1]].forEach(function (q) {
      if (LMa && LMa.arvorePatio) {
        const ag = new T.Group();
        LMa.arvorePatio({ T: T, K: K, M: M, MT: MT }, ag);
        ag.scale.setScalar(q[2]); ag.rotation.y = q[3]; ag.position.set(q[0], 0, q[1]);
        ext.add(ag);
      }
    });
    [[-280, -560], [-140, -590], [880, -590], [1200, -100], [1200, 300], [-290, 480], [500, 1090], [800, 1090]].forEach(function (q, i) {
      if (EMa && EMa.arbustoPatio) {
        const ab = new T.Group();
        EMa.arbustoPatio({ T: T, K: K, M: M, MT: MT }, ab);
        ab.rotation.y = i * 1.3; ab.position.set(q[0], 0, q[1]);
        ext.add(ab);
      }
    });
    const acPipeM = lamC('#d8d8d2');
    [300, 560].forEach(function (yy) {
      if (LMa && LMa.condensadoraAC) {
        const cg = new T.Group();
        LMa.condensadoraAC({ T: T, K: K, M: M, MT: MT }, cg);
        cg.rotation.y = Math.PI / 2; cg.position.set(BX1 + 5, 0, yy + 84);
        ext.add(cg);
        if (footEns) footEns(cg);
      }
      K.rod(ext, [BX1 + 12, yy + 80, 62], [BX1 + 2.5, yy + 80, 150], 1.2, acPipeM);
    });

    // gradil perimetral delegando ao módulo externo.gradilPatio (sem castShadow para não pesar nos shadow maps 1024x1024)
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
          EMa.gradilPatio({ T: T, K: K, M: M, MT: MT }, seg);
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

    // fileira de árvores distantes + dois blocos acadêmicos
    sd2 = 3131;
    for (let i = 0; i < 80; i++) {
      const a = (i / 80) * 6.283 + rnd() * 0.05, rr = 1700 + rnd() * 1100, s = 0.9 + rnd() * 1.1;
      const x = CX + Math.cos(a) * rr, y = CY + Math.sin(a) * rr;
      K.cyl(far, x, y, 0, 10 * s, 160 * s, lamC('#6a5038'), 6);
      const ge = new T.IcosahedronGeometry(110 * s, 0);
      const m = new T.Mesh(ge, lamC(['#4c7333', '#5b8338', '#557a35'][i % 3]));
      m.scale.set(1, 0.8, 1); m.position.set(x, 220 * s, y); far.add(m);
    }
    [[CX - 1500, CY - 1900, 900, 320, 760, 0], [CX + 1900, CY + 600, 1000, 340, 680, Math.PI / 2]].forEach(function (b) {
      if (EMa && EMa.blocoAcademico) {
        const pg = new T.Group();
        EMa.blocoAcademico({ T: T, K: K, M: M, MT: MT }, pg, { w: b[2], d: b[3], h: b[4] });
        pg.position.set(b[0], 0, b[1]); pg.rotation.y = b[5];
        far.add(pg);
      } else {
        P.bx(far, b[0], b[1], 0, b[2], b[3], b[4], lamC('#ddd5c4'), false);
      }
    });

    return { GRAMA: GRAMA, ceu: ceu };
  }

  root.EduSolosModels.labroom.patio = buildPatio;
})(this);
