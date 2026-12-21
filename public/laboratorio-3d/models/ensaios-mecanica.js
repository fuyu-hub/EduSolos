// Equipamentos de mecânica dos solos, ensaios especiais e campo (com animações).
(function (root) {
  'use strict';
  const C = root.EduSolosCatalog;
  if (!C) return;
  const CAT = 'Mecânica dos Solos & Campo';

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
      name: label, cat: CAT, animated: hasAnim,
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
    name: 'Cronômetro digital de bancada', cat: CAT,
    build: function (ctx) {
      const g = new ctx.T.Group();
      ctx.K.cronometro(g, 0, 0, 0, '01:24');
      return { g: g };
    }
  });
})(this);
