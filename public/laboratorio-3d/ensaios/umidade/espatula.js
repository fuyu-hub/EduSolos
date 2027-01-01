// Ensaio 3, regras: a espátula dentro do pote ou da frigideira e o gesto de mexer.
(function (root) {
  'use strict';
  root.EduSolosUmiEspatula = function (x) {
    const { T3, sc, IT, S, an, bal, cb, SYS } = x;
    // a espátula vai para dentro do recipiente e fica lá; segurar o clique nela (ou no recipiente) mexe em círculos
    const esp = SYS.spatula({ T: T3, an: an, sc: sc, tool: IT.esp, alvos: { pote: { t: 0.68, y: 1.6, r0: 1.4, r1: 2.7 }, frig: { t: 0.50, y: 1.4, r0: 2.4, r1: 5.4 } },
      onIn: function (c) { x.paintBal(); if (x.onBal(c)) bal.start(c.on, c); if (cb.sound) cb.sound('put', 'concha'); } });
    function stir(tg, on) { S.stir = on ? tg : null; esp.mexe(S.stir); }
    // segurar o clique sem nada na mão, na espátula ou no recipiente onde ela está: mexer em círculos
    function contOf(tg) { return tg === 'esp' ? IT.esp.inC : (tg === 'pote' || tg === 'frig') && IT.esp.inC === tg ? tg : null; }
    function holdKind(tg) {
      const c = contOf(tg);
      if (c && x.hasSoil(IT[c])) return { k: 'mexer', c: c, dur: 9999, label: '' };
      return null;
    }
    function holdStep(tg, hk, dt, t) {
      if (hk.k !== 'mexer') return;

      stir(hk.c, true);
    }
    function holdEnd(tg, hk) { if (hk.k === 'mexer') stir(null, false); }

    return { esp: esp, stir: stir, holdKind: holdKind, holdStep: holdStep, holdEnd: holdEnd };
  };
})(this);
