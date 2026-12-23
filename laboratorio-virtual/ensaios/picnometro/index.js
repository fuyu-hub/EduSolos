// Ensaio 4 do EduSolos, Massa específica dos sólidos < 2,0 mm (ABNT NBR 17212:2025).
// O que é comum a todos os ensaios está em engine/assay-shell.js.
(function (root) {
  'use strict';
  root.EduSolosEnsaioPic = function (o) {
    return root.EduSolosShell.create(o, {
      id: 'pic', short: 'Ensaio 4', title: 'Ensaio 4 · Massa específica dos sólidos',
      enterText: 'Preparando a bancada de massa específica…',
      keys: [['Segurar', 'Pingar com o conta-gotas']],
      coffee: { gx: 392, gy: 56, px: 410, py: 66 },
      scene: root.EduSolosPicScene, notebook: root.EduSolosPicNotebook,
      rules: function (sh, cb) { return root.EduSolosPicRules(sh.sc, sh.an, sh.hud, cb); },
      hand: { kind: 'capsula', max: 2 },
      snap: function (tg, h) { return tg === 'bal' || (/^disp/.test(tg) && h.kind === 'copo_disp') || (/^pic/.test(tg) && h.kind === 'funil'); },
      label: function (tg, it, st) { return /^disp|^bomba/.test(tg) ? st.name + ' · clique para ligar' : null; }
    });
  };
})(this);
