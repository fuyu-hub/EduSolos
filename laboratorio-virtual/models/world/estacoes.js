// Modelos individuais da vista isométrica (world.js) — separados em models/world/.
(function (root) {
  'use strict';
  const C = root.EduSolosCatalog;
  if (!C) return;

  const CAT_PREP = 'World — Preparo & Caracterização';
  const CAT_PECAS = 'Peças Separadas — Caracterização & Compactação';
  const CAT_MEC = 'World — Mecânica dos Solos & Campo';

  function seatFloor(T, g) {
    g.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(g);
    if (isFinite(box.min.y) && Math.abs(box.min.y) > 0.001) {
      g.children.forEach(function (ch) { ch.position.y -= box.min.y; });
    }
    return g;
  }

  // Estações de caracterização / preparo do world.js (com animações ao vivo)
  [
    ['pic', 'Conjunto picnômetro e bomba de vácuo', true, 'bench'],
    ['pen', 'Agitador mecânico de peneiras', true, 'bench'],
    ['sed', 'Banho-maria e dispersor (sedimentação)', true, 'bench'],
    ['lim', 'Aparelho de Casagrande (LL / LP)', true, 'bench'],
    ['pc', 'Molde e soquete de compactação (Proctor)', true, 'floor']
  ].forEach(function (item) {
    const key = item[0], label = item[1], hasAnim = item[2], anc = item[3];
    C.register('world_' + key, {
      name: label, cat: CAT_PREP, animated: hasAnim, anchor: anc,
      build: function (ctx) {
        const obj = ctx.B.eq[key];
        const fn = ctx.B.anim && ctx.B.anim[key];
        return {
          g: obj, live: true,
          animate: (hasAnim && fn) ? function (t) { fn(t, 1); } : null
        };
      }
    });
  });

  // Balança compacta da vista geral (world.js)
  C.register('balanca_compacta', {
    name: 'Balança compacta (vista geral)', cat: CAT_PREP,
    build: function (ctx) {
      const g = new ctx.T.Group();
      ctx.K.balanca(g, 0, 0, 0, '125.4');
      return { g: g };
    }
  });

  // Peças individuais separadas das estações (reutilizáveis em ensaios futuros)
  function kctx(ctx) { return Object.assign({ T: ctx.T }, ctx.K); }
  const PC = root.EduSolosModels && root.EduSolosModels.pecas;
  if (PC) {
    C.register('peca_balao_500', {
      name: 'Balão volumétrico 500 mL (picnômetro)', cat: CAT_PECAS,
      build: function (ctx) {
        const g = new ctx.T.Group();
        PC.balaoVolumetrico(kctx(ctx), g, 0, 0, 0, { cheio: true, comRolha: true });
        return { g: seatFloor(ctx.T, g) };
      }
    });
    C.register('peca_balao_funil', {
      name: 'Balão 500 mL com funil de enchimento', cat: CAT_PECAS,
      build: function (ctx) {
        const g = new ctx.T.Group();
        PC.balaoVolumetrico(kctx(ctx), g, 0, 0, 0, { cheio: false, comFunil: true });
        return { g: seatFloor(ctx.T, g) };
      }
    });
    C.register('peca_densimetro', {
      name: 'Densímetro ASTM 152H', cat: CAT_PECAS,
      build: function (ctx) {
        const g = new ctx.T.Group();
        PC.densimetro(kctx(ctx), g, 0, 0, 0);
        return { g: g };
      }
    });
    C.register('peca_dispersor', {
      name: 'Dispersor elétrico de alta rotação', cat: CAT_PECAS, animated: true,
      build: function (ctx) {
        const g = new ctx.T.Group();
        const r = PC.dispersor(kctx(ctx), g, 0, 0, 0);
        const baseX = r.dsp.position.x;
        return {
          g: g,
          animate: function (t) { r.dsp.position.x = baseX + Math.sin(t * 60) * 0.08; }
        };
      }
    });
    C.register('peca_cinzel_casagrande', {
      name: 'Cinzel de Casagrande (NBR 6459)', cat: CAT_PECAS,
      build: function (ctx) {
        const g = new ctx.T.Group();
        PC.cinzelCasagrande(kctx(ctx), g, 0, 0, 0);
        return { g: g };
      }
    });
    C.register('peca_placa_vidro_lp', {
      name: 'Placa de vidro fosco e gabarito 3 mm (LP)', cat: CAT_PECAS, animated: true,
      build: function (ctx) {
        const g = new ctx.T.Group();
        const r = PC.placaVidroLP(kctx(ctx), g, 0, 0, 0);
        const baseZ = r.roll.position.z;
        return {
          g: g,
          animate: function (t) {
            r.roll.position.z = baseZ + Math.sin(t * 3) * 3;
            r.roll.rotation.x = (-Math.sin(t * 3) * 3) / 1.2;
          }
        };
      }
    });
    C.register('peca_molde_proctor', {
      name: 'Molde Proctor (10 x 12,73 cm) com colarinho', cat: CAT_PECAS,
      build: function (ctx) {
        const g = new ctx.T.Group();
        PC.moldeProctor(kctx(ctx), g, 0, 0, 0, { soil: true });
        return { g: g };
      }
    });
    C.register('peca_soquete_proctor', {
      name: 'Soquete Proctor (2,5 kg) com tubo-guia', cat: CAT_PECAS,
      build: function (ctx) {
        const g = new ctx.T.Group();
        PC.soqueteProctor(kctx(ctx), g, 0, 0, 0);
        return { g: g };
      }
    });
  }

  // Equipamentos de mecânica dos solos e ensaios de campo do world.js
  [
    ['cbr', 'Prensa CBR com anel dinamométrico', true, 'bench'],
    ['per', 'Permeâmetro com bureta graduada', true, 'bench'],
    ['ade', 'Prensa de adensamento edométrico', false, 'bench'],
    ['exp', 'Prensa de expansão livre', false, 'bench'],
    ['cis', 'Máquina de cisalhamento direto', true, 'bench'],
    ['spt', 'Tripé de sondagem SPT com martelo', true, 'terrain_cut'],
    ['fra', 'Frasco de areia (densidade in situ)', true, 'bench'],
    ['ins', 'Nível topográfico e miras', true, 'terrain_cut']
  ].forEach(function (item) {
    const key = item[0], label = item[1], hasAnim = item[2], anc = item[3];
    C.register('world_' + key, {
      name: label, cat: CAT_MEC, animated: hasAnim, anchor: anc,
      build: function (ctx) {
        const obj = ctx.B.eq[key];
        const fn = ctx.B.anim && ctx.B.anim[key];
        return {
          g: obj, live: true,
          animate: (hasAnim && fn) ? function (t) { fn(t, 1); } : null
        };
      }
    });
  });

  C.register('cronometro', {
    name: 'Cronômetro digital de bancada', cat: CAT_MEC,
    build: function (ctx) {
      const REC = root.EduSolosModels && root.EduSolosModels.recipientes;
      const g = new ctx.T.Group();
      if (REC && REC.cronometro) {
        REC.cronometro({ T: ctx.T, M: ctx.M, MT: ctx.MT, bx: ctx.P.bx, cyl: ctx.P.cyl, put: ctx.P.put }, g, { txt: '01:24' });
      } else {
        ctx.K.cronometro(g, 0, 0, 0, '01:24');
      }
      return { g: seatFloor(ctx.T, g) };
    }
  });
})(this);
