// Modelos individuais da vista isométrica (world.js) — separados em models/world/.
(function (root) {
  'use strict';
  const C = root.EduSolosCatalog;
  if (!C) return;

  const CAT_PREP = 'World — Preparo & Caracterização';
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

  // Equipamentos de mecânica dos solos e ensaios de campo do world.js
  [
    ['cbr', 'Prensa CBR automática e tanque de imersão', true, 'bench'],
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
