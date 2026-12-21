// Elementos individuais de ambiente, mobiliário e fachada separados da sala completa.
(function (root) {
  'use strict';
  const C = root.EduSolosCatalog;
  if (!C) return;
  const CAT = 'Ambiente, Móveis & Prédio';

  C.register('caderno_campo', {
    name: 'Caderno espiral com lápis', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      ctx.K.caderno(g, 0, 0, 0);
      return { g: g };
    }
  });

  C.register('pia_torneira', {
    name: 'Pia inox e torneira (com jato)', cat: CAT, animated: true,
    build: function (ctx) {
      const g = ctx.safeClone(ctx.getTat().ST.pia.g);
      const jet = g.children.find(function (ch) { return ch.isMesh && ch.material && ch.material.transparent; });
      return {
        g: g,
        animate: jet ? function (t) {
          const on = Math.sin(t * 1.4) > -0.2;
          jet.visible = on;
          if (on) jet.scale.set(0.92 + 0.12 * Math.sin(t * 18), 1, 0.92 + 0.12 * Math.cos(t * 18));
        } : null
      };
    }
  });

  C.register('bancada_lab', {
    name: 'Bancada de granito (módulo 220 cm)', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      if (ctx.P && ctx.P.bench) {
        ctx.P.bench(g, 220, 90);
      } else {
        ctx.K.box(g, 0, 0, 86, 220, 86, 4, ctx.M.granite || '#8d8b85');
        ctx.K.box(g, 4, 4, 0, 212, 78, 86, ctx.M.cabinet || '#dce0e3');
      }
      return { g: g };
    }
  });

  C.register('tanque_lavagem', {
    name: 'Tanque de lavagem (alvenaria e azulejo)', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const B = ctx.K.box, M = ctx.M;
      const AZ = M.azulejo || M.masonry || '#eef0ee';
      const W = 96, D = 96, H = 82, e = 10;
      B(g, 0, 0, 0, W, e, H, AZ);
      B(g, 0, D - e, 0, W, e, H, AZ);
      B(g, 0, e, 0, e, D - 2 * e, H, AZ);
      B(g, W - e, e, 0, e, D - 2 * e, H, AZ);
      B(g, e, e, 0, W - 2 * e, D - 2 * e, 12, AZ);
      ctx.K.cyl(g, W / 2, D / 2, 12, 3, 0.3, M.steelDark || '#7e878c', 16);
      B(g, -0.5, -0.5, H, W + 1, e + 1, 1.5, M.granite || '#8d8b85');
      B(g, -0.5, D - e - 0.5, H, W + 1, e + 1, 1.5, M.granite || '#8d8b85');
      B(g, -0.5, e + 0.5, H, e + 1, D - 2 * e - 1, 1.5, M.granite || '#8d8b85');
      B(g, W - e - 0.5, e + 0.5, H, e + 1, D - 2 * e - 1, 1.5, M.granite || '#8d8b85');
      return { g: g };
    }
  });

  C.register('ar_condicionado_split', {
    name: 'Evaporadora Split (parede)', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const MT = ctx.MT, B = ctx.K.box;
      B(g, 0, 0, 0, 96, 22, 28, MT.lam('#f4f5f2'));
      B(g, 6, 22.1, 4, 84, 0.6, 5, MT.lam('#2d3338'), false);
      B(g, 82, 22.1, 20, 4, 0.5, 2, MT.lam('#38bdf8'), false);
      return { g: g };
    }
  });

  C.register('condensadora_ac', {
    name: 'Condensadora de ar-condicionado', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const T = ctx.T, MT = ctx.MT, B = ctx.K.box;
      B(g, 1, 4, 0, 30, 8, 3, ctx.M.foot, false);
      B(g, 1, 72, 0, 30, 8, 3, ctx.M.foot, false);
      B(g, 0, 0, 3, 34, 84, 60, MT.lam('#e8e9e6'));
      const gr = new T.Mesh(new T.CircleGeometry(23, 24), MT.lam('#3d4246'));
      gr.rotation.y = Math.PI / 2; gr.position.set(34.4, 35, 34); g.add(gr);
      const louvM = MT.lam('#c9cbc8');
      for (let k = 0; k < 6; k++) B(g, 34.6, 12, 14 + k * 8, 0.5, 46, 1.2, louvM, false);
      ctx.K.rod(g, [6, 80, 62], [-2, 80, 110], 1.2, MT.lam('#d8d8d2'));
      return { g: g };
    }
  });

  C.register('arvore_patio', {
    name: 'Árvore do pátio', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const T = ctx.T, MT = ctx.MT;
      const trunkM = MT.lam('#6b4d38'), leaf1 = MT.lam('#4d7a42'), leaf2 = MT.lam('#5f8f4e');
      ctx.K.cyl(g, 0, 0, 0, 12, 110, trunkM, 12, 8);
      [[0, 0, 130, 52, leaf1], [-28, 18, 112, 36, leaf2], [26, -16, 118, 38, leaf2], [10, 26, 146, 32, leaf1]].forEach(function (q) {
        const m = new T.Mesh(new T.DodecahedronGeometry(q[3], 1), q[4]);
        m.position.set(q[0], q[2], q[1]); m.scale.set(1, 0.78, 1); m.castShadow = true; g.add(m);
      });
      return { g: g };
    }
  });

  C.register('luminaria_led', {
    name: 'Luminária LED de teto', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const B = ctx.K.box, MT = ctx.MT;
      B(g, -60, -15, 0, 120, 30, 3.2, MT.lam('#dce1e5'));
      B(g, -56, -11, -0.3, 112, 22, 0.4, new ctx.T.MeshBasicMaterial({ color: '#fffdf7' }), false);
      return { g: g };
    }
  });

  C.register('porta_dupla', {
    name: 'Porta dupla do laboratório', cat: CAT, animated: true,
    build: function (ctx) {
      const g = new ctx.T.Group();
      const T = ctx.T, B = ctx.K.box, M = ctx.M, MT = ctx.MT;
      const W = 140, H = 215, fw = W / 2 - 1;
      B(g, -W / 2 - 8, -9, 0, 8, 18, H + 8, M.frame);
      B(g, W / 2, -9, 0, 8, 18, H + 8, M.frame);
      B(g, -W / 2, -9, H, W, 18, 8, M.frame);
      const leafM = MT.lam('#d7dde2'), glassM = MT.pho('#dfeef3', 90, '#ffffff', { transparent: true, opacity: 0.28, depthWrite: false });
      const pL = new T.Group(); pL.position.set(-W / 2, 0, 0); g.add(pL);
      B(pL, 0, -2.2, 0, fw, 4.4, 96, leafM);
      B(pL, 0, -2.2, 96, 10, 4.4, H - 96, leafM);
      B(pL, fw - 10, -2.2, 96, 10, 4.4, H - 96, leafM);
      B(pL, 10, -2.2, H - 14, fw - 20, 4.4, 14, leafM);
      B(pL, 10, -0.5, 96, fw - 20, 1.0, H - 110, glassM, false);
      B(pL, fw - 8, 2.2, 96, 1.4, 3.2, 18, M.chrome);

      const pR = new T.Group(); pR.position.set(W / 2, 0, 0); g.add(pR);
      B(pR, -fw, -2.2, 0, fw, 4.4, 96, leafM);
      B(pR, -fw, -2.2, 96, 10, 4.4, H - 96, leafM);
      B(pR, -10, -2.2, 96, 10, 4.4, H - 96, leafM);
      B(pR, -fw + 10, -2.2, H - 14, fw - 20, 4.4, 14, leafM);
      B(pR, -fw + 10, -0.5, 96, fw - 20, 1.0, H - 110, glassM, false);
      B(pR, -fw + 6.6, 2.2, 96, 1.4, 3.2, 18, M.chrome);

      return {
        g: g,
        animate: function (t) {
          const ang = (0.5 - 0.5 * Math.cos(t * 1.1)) * 1.35;
          pL.rotation.y = ang;
          pR.rotation.y = -ang;
        }
      };
    }
  });
})(this);
