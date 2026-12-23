// Casca arquitetônica do laboratório (paredes com vãos reais, rodapé, barra externa,
// laje, platibanda, rufo, marco da porta, soleira, marquise e janelas basculantes).
// Extraída de engine/labroom.js para manter o motor da sala desacoplado da geometria.
(function (root) {
  'use strict';

  root.EduSolosModels = root.EduSolosModels || {};
  root.EduSolosModels.labroom = root.EduSolosModels.labroom || {};

  function buildCasca(ctx, room, cfg) {
    const T = ctx.T, P = ctx.P, M = ctx.M, MT = ctx.MT, K = ctx.K;
    const R = cfg.R, C = cfg.C;
    const d0 = cfg.d0, d1 = cfg.d1, DH = cfg.DH;
    const WIN = cfg.WIN, WZ0 = cfg.WZ0, WZ1 = cfg.WZ1, WW = cfg.WW;

    const FACH = MT.stdShared && MT.tex && MT.tex.rebocoBump
      ? MT.stdShared({ color: '#ece2cc', map: MT.tex.reboco, bumpMap: MT.tex.rebocoBump, bumpScale: 0.55, metalness: 0.0, roughness: 0.92, envMapIntensity: 0.2 })
      : MT.lamShared('#ece2cc', MT.tex.reboco);
    const BARRA = MT.stdShared && MT.tex && MT.tex.rebocoBump
      ? MT.stdShared({ color: '#8f8473', map: MT.tex.reboco, bumpMap: MT.tex.rebocoBump, bumpScale: 0.50, metalness: 0.0, roughness: 0.92, envMapIntensity: 0.2 })
      : MT.lamShared('#8f8473', MT.tex.reboco);

    function pieces(a0, a1, h, holes) {
      const out = []; let cur = a0;
      holes.slice().sort(function (p, q) { return p[0] - q[0]; }).forEach(function (o) {
        if (o[0] > cur) out.push([cur, o[0], 0, h]);
        if (o[2] > 0) out.push([o[0], o[1], 0, o[2]]);
        if (o[3] < h) out.push([o[0], o[1], o[3], h]);
        cur = o[1];
      });
      if (a1 > cur) out.push([cur, a1, 0, h]);
      return out;
    }

    function bxm(p, x, y, z, w, d, h, mats) {
      const ge = new T.BoxGeometry(w, h, d), uv = ge.attributes.uv;
      const fs = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
      for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
        const i = f * 4 + k;
        uv.setXY(i, uv.getX(i) * fs[f][0] / 200 + (x + y) / 200, uv.getY(i) * fs[f][1] / 200 + z / 200);
      }
      const m = new T.Mesh(ge, mats);
      m.position.set(x + w / 2, z + h / 2, y + d / 2);
      p.add(m);
      return m;
    }

    function wallX(y, outNeg, mIn, holes) {
      pieces(R.x0 - 16, R.x1 + 16, R.h, holes).forEach(function (q) {
        const f = [mIn, mIn, mIn, mIn, outNeg ? mIn : FACH, outNeg ? FACH : mIn];
        bxm(room, q[0], y, q[2], q[1] - q[0], 16, q[3] - q[2], f);
      });
    }

    function wallY(x, outNeg, mIn, holes) {
      pieces(R.y0 + 16, R.y1 - 16, R.h, holes).forEach(function (q) {
        const f = [outNeg ? mIn : FACH, outNeg ? FACH : mIn, mIn, mIn, mIn, mIn];
        bxm(room, x, q[0], q[2], 16, q[1] - q[0], q[3] - q[2], f);
      });
    }

    wallX(R.y0, true, M.wall, [[d0, d1, 0, DH]]);
    wallX(R.y1 - 16, false, M.wall, []);
    wallY(R.x0 - 16, true, M.wallSide, []);
    wallY(R.x1, false, M.wallSide, WIN.map(function (wx) { return [wx, wx + WW, WZ0, WZ1]; }));

    // rodapé interno de granito e barra externa saliente
    P.bx(room, R.x0, 0.1, 0, d0 - 8 - R.x0, 1.3, 8, M.graniteEdge, false);
    P.bx(room, d1 + 8, 0.1, 0, R.x1 - d1 - 8, 1.3, 8, M.graniteEdge, false);
    P.bx(room, R.x0, R.y1 - 17.4, 0, R.x1 - R.x0, 1.3, 8, M.graniteEdge, false);
    P.bx(room, R.x0 + 0.1, 1.5, 0, 1.3, R.y1 - 19.0, 8, M.graniteEdge, false);
    P.bx(room, R.x1 - 1.4, 1.5, 0, 1.3, R.y1 - 19.0, 8, M.graniteEdge, false);

    const BX0 = R.x0 - 16, BX1 = R.x1 + 16, BY0 = R.y0, BY1 = R.y1;
    const bt = 1.8, bg = 0.2;
    P.bx(room, BX0 - bt - bg, BY0 - bt - bg, 0, (d0 - 8) - (BX0 - bt - bg), bt, 60, BARRA, false);
    P.bx(room, d1 + 8, BY0 - bt - bg, 0, (BX1 + bt + bg) - (d1 + 8), bt, 60, BARRA, false);
    P.bx(room, BX0 - bt - bg, BY1 + bg, 0, (BX1 - BX0) + 2 * (bt + bg), bt, 60, BARRA, false);
    P.bx(room, BX0 - bt - bg, BY0 - bg, 0, bt, (BY1 - BY0) + 2 * bg, 60, BARRA, false);
    P.bx(room, BX1 + bg, BY0 - bg, 0, bt, (BY1 - BY0) + 2 * bg, 60, BARRA, false);

    // laje, platibanda e rufo metálico
    const PX0 = BX0 - 7, PX1 = BX1 + 7, PY0 = BY0 - 7, PY1 = BY1 + 7;
    const RUFO = MT.lamShared('#7d858c');
    P.bx(room, PX0, PY0, R.h + 3, PX1 - PX0, PY1 - PY0, 14, MT.lamShared('#d6d0c4'), false);
    [[PX0, PY0, PX1 - PX0, 14], [PX0, PY1 - 14, PX1 - PX0, 14], [PX0, PY0 + 14, 14, PY1 - PY0 - 28], [PX1 - 14, PY0 + 14, 14, PY1 - PY0 - 28]].forEach(function (q) {
      P.bx(room, q[0], q[1], R.h + 17, q[2], q[3], 36, FACH, false);
      P.bx(room, q[0] - 1, q[1] - 1, R.h + 53, q[2] + 2, q[3] + 2, 3.5, RUFO, false);
    });

    // marco da porta, soleira e marquise/placa
    P.bx(room, d0 - 8, -17.6, 0, 9.5, 19.2, DH + 8, M.frame, false);
    P.bx(room, d1 - 1.5, -17.6, 0, 9.5, 19.2, DH + 8, M.frame, false);
    P.bx(room, d0 + 1.5, -17.6, DH - 1.5, d1 - d0 - 3, 19.2, 9.5, M.frame, false);
    P.bx(room, d0 - 8, -40, 0.05, d1 - d0 + 16, 22.3, 0.8, M.graniteEdge, false);

    const LM0 = root.EduSolosModels.labroom;
    if (LM0 && LM0.marquisePlaca) {
      const mq = new T.Group();
      LM0.marquisePlaca({ T: T, K: K, M: M, MT: MT }, mq);
      mq.rotation.y = Math.PI;
      mq.position.set((d0 + d1) / 2, DH + 10, -16.2);
      room.add(mq);
    }

    // janelas basculantes via sala.js
    WIN.forEach(function (wx) {
      if (LM0 && LM0.janelaBasculante) {
        const jg = new T.Group();
        LM0.janelaBasculante({ T: T, K: K, M: M, MT: MT }, jg, { w: WW, h: WZ1 - WZ0, wallT: 16 });
        jg.rotation.y = -Math.PI / 2;
        jg.position.set(C + 8, WZ0 - 4, wx + WW / 2);
        room.add(jg);
      } else {
        P.bx(room, C - 1.6, wx - 4, WZ0 - 4, 19.2, WW + 8, 4, M.frame, false);
      }
    });

    return { BX0: BX0, BX1: BX1, BY0: BY0, BY1: BY1 };
  }

  root.EduSolosModels.labroom.casca = buildCasca;
})(this);
