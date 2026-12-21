// Recipientes, vidrarias e utensílios individuais do EduSolos.
(function (root) {
  'use strict';
  const C = root.EduSolosCatalog;
  const MROOT = root.EduSolosModels = root.EduSolosModels || {};
  const REC = MROOT.recipientes = MROOT.recipientes || {};

  // ---- Bacia de alumínio compartilhada (amo, tat, umi)
  const BACIA_PTS = [
    [0.01, 0], [8.8, 0], [11.4, 0.45], [13.5, 1.55], [15.0, 3.3], [15.8, 5.2],
    [16.3, 6.4], [17.6, 7.05], [19.0, 7.35], [19.35, 7.65], [19.1, 7.95], [18.6, 7.75],
    [17.3, 7.42], [15.85, 6.65], [15.2, 5.2], [14.4, 3.4], [12.9, 1.8], [10.9, 0.85], [8.4, 0.48], [0.01, 0.48]
  ];
  REC.bacia = function (ctx, g, opt) {
    const o = opt || {};
    const sc = o.scale || 1;
    const pts = sc === 1 ? BACIA_PTS : BACIA_PTS.map(function (q) { return [q[0] * sc, q[1] * sc]; });
    const mat = o.mat || ctx.M.aluD || ctx.M.steel;
    return ctx.lathe(g, pts, mat, 0, 0, 0, o.segs || 52);
  };

  // ---- Concha metálica curva em aço inox compartilhada (amo, tat, umi)
  REC.concha = function (ctx, g, opt) {
    const T = ctx.T, M = ctx.M, K = ctx.K, put = ctx.put;
    const o = opt || {};
    const sc = o.scale || 1;
    const wrap = sc === 1 ? g : new T.Group();
    if (sc !== 1) { wrap.scale.setScalar(sc); g.add(wrap); }
    const SC = { x0: -5.2, x1: 8.2, r: 3.7, w: 7.4 };
    const scM = M.inoxD || M.steel;
    const scGeo = new T.CylinderGeometry(SC.r, SC.r, SC.x1 - SC.x0, 26, 1, true, -Math.PI * 0.08, Math.PI * 1.16);
    scGeo.rotateZ(-Math.PI / 2);
    const spPos = scGeo.attributes.position;
    for (let i = 0; i < spPos.count; i++) {
      const vx = spPos.getX(i), vy = spPos.getY(i);
      if (vx > 0 && vy > -SC.r * 0.65) {
        const k = Math.max(0, (vy + SC.r * 0.65) / (SC.r * 1.5));
        spPos.setX(i, vx - k * 5.2);
      }
    }
    scGeo.computeVertexNormals();
    const scBody = new T.Mesh(scGeo, scM);
    scBody.position.set((SC.x0 + SC.x1) / 2, SC.r, 0);
    if (put) put(wrap, scBody); else wrap.add(scBody);
    const backCap = new T.Mesh(new T.CircleGeometry(SC.r, 24, -Math.PI * 1.08, Math.PI * 1.16), scM);
    backCap.rotation.y = -Math.PI / 2; backCap.position.set(SC.x0 - 0.04, SC.r, 0);
    if (put) put(wrap, backCap); else wrap.add(backCap);
    K.rod(wrap, [SC.x0 - 0.06, 0, 3.0], [SC.x0 - 1.5, 0, 3.25], 1.15, M.steelDark, 16);
    K.rod(wrap, [SC.x0 - 1.3, 0, 3.2], [SC.x0 - 10.8, 0, 4.5], 0.72, M.chrome, 18);
    K.sphere(wrap, SC.x0 - 10.9, 0, 4.52, 0.73, M.chrome);
    const hangR = new T.Mesh(new T.TorusGeometry(0.85, 0.16, 8, 18), M.chrome);
    hangR.position.set(SC.x0 - 11.9, 4.65, 0);
    if (put) put(wrap, hangR, false); else wrap.add(hangR);

    const coM = o.soilMat || new T.MeshLambertMaterial({ color: 0x8b5a3c });
    const coSoilGeo = new T.SphereGeometry(1, 22, 14);
    const csPos = coSoilGeo.attributes.position;
    const rIn = SC.r - 0.22;
    for (let i = 0; i < csPos.count; i++) {
      const ux = csPos.getX(i), uy = csPos.getY(i), uz = csPos.getZ(i);
      const x = -0.85 + ux * 3.95;
      const zScale = rIn * (0.90 - 0.14 * Math.max(0, ux));
      const z = uz * zScale;
      const yFloor = SC.r - Math.sqrt(Math.max(0.01, rIn * rIn - z * z)) + 0.14;
      let y;
      if (uy < 0) {
        y = yFloor + (1 + uy) * 0.06;
      } else {
        const archX = Math.sqrt(Math.max(0.02, 1 - 0.76 * ux * ux));
        const archZ = Math.max(0.05, 1 - 0.55 * (z / rIn) * (z / rIn));
        const lump = 0.12 * Math.sin(ux * 7.5 + uz * 5.2) * Math.cos(ux * 4.1 - uz * 6.3);
        y = yFloor + Math.max(0.04, uy * 3.15 * archX * archZ + lump * uy);
      }
      csPos.setXYZ(i, x, y, z);
    }
    coSoilGeo.computeVertexNormals();
    const coSoil = new T.Mesh(coSoilGeo, coM);
    coSoil.name = 'concha_solo';
    coSoil.visible = !!o.filled;
    wrap.add(coSoil);
    return { soil: coSoil, soilMat: coM };
  };

  if (!C) return;
  const CAT = 'Recipientes & Utensílios';

  function fromObj(ctx, obj) { return { g: ctx.safeClone(obj) }; }
  function first(map, pref) {
    const k = Object.keys(map).find(function (x) { return x.indexOf(pref) === 0; });
    return k ? map[k] : null;
  }

  C.register('bacia_aluminio', {
    name: 'Bacia de alumínio', cat: CAT,
    build: function (ctx) { return fromObj(ctx, ctx.getAmo().IT.saco.g); }
  });

  C.register('concha_metalica', {
    name: 'Concha metálica (vazia)', cat: CAT,
    build: function (ctx) {
      const r = fromObj(ctx, ctx.getAmo().IT.concha.g);
      r.g.traverse(function (o) { if (o.name === 'concha_solo') o.visible = false; });
      return r;
    }
  });

  C.register('concha_cheia', {
    name: 'Concha metálica (cheia)', cat: CAT,
    build: function (ctx) {
      const r = fromObj(ctx, ctx.getAmo().IT.concha.g);
      r.g.traverse(function (o) { if (o.name === 'concha_solo') o.visible = true; });
      return r;
    }
  });

  C.register('capsula_aluminio', {
    name: 'Cápsula de alumínio', cat: CAT,
    build: function (ctx) { return fromObj(ctx, first(ctx.getAmo().IT, 'cap').g); }
  });

  C.register('dessecador', {
    name: 'Dessecador de vidro', cat: CAT,
    build: function (ctx) { return fromObj(ctx, ctx.getAmo().ST.des.g); }
  });

  C.register('bandeja_aco', {
    name: 'Bandeja de aço', cat: CAT,
    build: function (ctx) { return fromObj(ctx, ctx.getAmo().IT.bandeja.g); }
  });

  C.register('almofariz', {
    name: 'Almofariz e mão de gral', cat: CAT,
    build: function (ctx) {
      const amo = ctx.getAmo();
      const g = new ctx.T.Group();
      const mor = ctx.safeClone(amo.IT.almofariz.g);
      mor.position.set(0, 0, 0);
      g.add(mor);
      const mao = amo.IT.maoP || amo.IT.maoB;
      if (mao && mao.g) {
        const p = ctx.safeClone(mao.g);
        p.position.set(1.8, 8.2, 0.6);
        p.rotation.set(0.15, 0.3, -0.58);
        g.add(p);
      }
      return { g: g };
    }
  });

  C.register('cacamba_jones', {
    name: 'Caçamba do repartidor', cat: CAT,
    build: function (ctx) { return fromObj(ctx, first(ctx.getAmo().IT, 'pan').g); }
  });

  C.register('fundo_peneira', {
    name: 'Fundo de peneira', cat: CAT,
    build: function (ctx) { return fromObj(ctx, ctx.getAmo().IT.fundo.g); }
  });

  C.register('bacia_solo', {
    name: 'Bacia de solo úmido', cat: CAT,
    build: function (ctx) { return fromObj(ctx, ctx.getUmi().ST.bacia.g); }
  });

  C.register('bandeja_areia', {
    name: 'Bandeja A (Solo arenoso)', cat: CAT,
    build: function (ctx) { return fromObj(ctx, ctx.getTat().ST['band:A'].g); }
  });

  C.register('bandeja_silte', {
    name: 'Bandeja B (Solo siltoso)', cat: CAT,
    build: function (ctx) { return fromObj(ctx, ctx.getTat().ST['band:B'].g); }
  });

  C.register('bandeja_argila', {
    name: 'Bandeja C (Solo argiloso)', cat: CAT,
    build: function (ctx) { return fromObj(ctx, ctx.getTat().ST['band:C'].g); }
  });

  C.register('torrao_solo', {
    name: 'Torrão de solo seco', cat: CAT,
    build: function (ctx) { return fromObj(ctx, ctx.getTat().ST['tor:C:0'].g); }
  });

  C.register('punhado_solo', {
    name: 'Punhado de solo', cat: CAT,
    build: function (ctx) { return fromObj(ctx, ctx.getTat().IT.punhado.g); }
  });

  C.register('placa_ceramica', {
    name: 'Placa cerâmica esmaltada', cat: CAT,
    build: function (ctx) { return fromObj(ctx, ctx.getTat().IT.placa.g); }
  });

  C.register('pano_dobrado', {
    name: 'Pano dobrado (microfibra)', cat: CAT,
    build: function (ctx) { return fromObj(ctx, ctx.getTat().IT.pano.g); }
  });

  C.register('pisseta', {
    name: 'Pisseta de água destilada', cat: CAT,
    build: function (ctx) { return fromObj(ctx, ctx.getTat().IT.pisseta.g); }
  });

  C.register('proveta_grad', {
    name: 'Proveta graduada', cat: CAT,
    build: function (ctx) { return fromObj(ctx, ctx.getTat().IT['pro:A'].g); }
  });

  C.register('recipiente_speedy', {
    name: 'Recipiente do Speedy', cat: CAT,
    build: function (ctx) { return fromObj(ctx, ctx.getUmi().IT.rec.g); }
  });

  C.register('frasco_alcool', {
    name: 'Frasco de álcool etílico', cat: CAT,
    build: function (ctx) { return fromObj(ctx, ctx.getUmi().IT.alcool.g); }
  });

  C.register('espatula', {
    name: 'Espátula (cabo de madeira)', cat: CAT,
    build: function (ctx) { return fromObj(ctx, ctx.getUmi().IT.esp.g); }
  });

  C.register('vidro_vapor', {
    name: 'Placa de vidro (teste de vapor)', cat: CAT,
    build: function (ctx) { return fromObj(ctx, ctx.getUmi().IT.vidro.g); }
  });

  C.register('termometro', {
    name: 'Termômetro de vidro', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      ctx.K.termometro(g, 0, 0, 0);
      return { g: g };
    }
  });
})(this);
