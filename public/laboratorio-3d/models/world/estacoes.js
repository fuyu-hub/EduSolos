// Modelos individuais da vista isométrica (world.js) — separados em models/world/.
(function (root) {
  'use strict';
  const C = root.EduSolosCatalog;
  if (!C) return;

  const CAT_PREP = 'World — Preparo & Caracterização';
  const CAT_MEC = 'World — Mecânica dos Solos & Campo';

  // Estações de caracterização / preparo do world.js (com animações ao vivo)
  [
    ['pic', 'Conjunto picnômetro e bomba de vácuo', true],
    ['pen', 'Agitador mecânico de peneiras', true],
    ['sed', 'Banho-maria e dispersor (sedimentação)', true],
    ['lim', 'Aparelho de Casagrande (LL / LP)', true],
    ['pc', 'Molde e soquete de compactação (Proctor)', true]
  ].forEach(function (item) {
    const key = item[0], label = item[1], hasAnim = item[2];
    C.register('world_' + key, {
      name: label, cat: CAT_PREP, animated: hasAnim,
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
    ['cbr', 'Prensa CBR com anel dinamométrico', true],
    ['per', 'Permeâmetro com bureta graduada', true],
    ['ade', 'Prensa de adensamento edométrico', false],
    ['exp', 'Prensa de expansão livre', false],
    ['cis', 'Máquina de cisalhamento direto', true],
    ['spt', 'Tripé de sondagem SPT com martelo', true],
    ['fra', 'Frasco de areia (densidade in situ)', true],
    ['ins', 'Nível topográfico e miras', true]
  ].forEach(function (item) {
    const key = item[0], label = item[1], hasAnim = item[2];
    C.register('world_' + key, {
      name: label, cat: CAT_MEC, animated: hasAnim,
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
      const g = new ctx.T.Group();
      ctx.K.cronometro(g, 0, 0, 0, '01:24');
      return { g: g };
    }
  });
})(this);
