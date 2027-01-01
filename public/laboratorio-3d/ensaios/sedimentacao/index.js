// Ensaio 7 do EduSolos, Sedimentação.
(function (root) {
  'use strict';
  root.EduSolosEnsaioSed = function (o) {
    let sh = null;
    return root.EduSolosShell.create(o, {
      id: 'sed', short: 'Ensaio 7', title: 'Ensaio 7 · Sedimentação', enterText: 'Preparando as provetas…',
      keys: [['Segurar', 'Despejar / mexer / agitar / mergulhar']], coffee: { gx: 52, gy: 556, px: 62, py: 578 },
      scene: root.EduSolosSedScene, notebook: root.EduSolosSedNotebook,
      rules: function (s, cb) { sh = s; return root.EduSolosSedRules(s.sc, s.an, s.hud, cb); },
      // o vidro do banho e o da proveta não escondem o que está dentro
      inside: function (id, held) {
        const I = sh.sc.IT, noBanho = !!I.pro.slot && I.pro.slot[0] === 'banho'; if (held === I.pro || ['banho', 'limpa', 'pro'].indexOf(id) < 0) return null;
        if (held) return id === 'banho' ? { ids: (held === I.densi ? ['limpa'] : []).concat(noBanho ? ['pro'] : []) } : null;
        return { ids: id === 'banho' ? Object.keys(I).filter(function (k) { return k !== 'pro' || !sh.rules.naPro(); }) : ['densi'] };   // pelo vidro do banho se pega até o que ficou atrás dele
      },
      redirect: function (tg, held) {
        const I = sh.sc.IT, r = sh.rules, d = I.densi; if (tg === 'densi' && d.slot && held) return d.slot[0];
        if (!held && (tg === 'densi' || tg === 'pro') && r.naPro() && r.proxima() >= 0 && r.NORMA.tempos[r.proxima()] - r.t() <= 1.01) return 'pro';   // ainda falta leitura: um clique volta a ela
        // de mão vazia, o que guarda uma peça fina vale por ela
        if (!held && ((tg === 'limpa' && d.slot && d.slot[0] === 'limpa') || (tg === 'pro' && r.naPro()))) return 'densi'; if (!held && tg === 'suporte' && r.termoNoLugar()) return 'termo';
        if (!held && tg === 'beq' && r.podeZerar()) return 'bal'; if (!held && tg === 'copo' && I.copo.slot && !r.getState().copo.disp) return 'disp'; return tg;
      },
      label: function (tg) { const r = sh.rules, S = r.getState(); if (tg === 'bal') return r.podeZerar() ? 'Zerar com o béquer (tara)' : 'Balança de precisão'; if (tg === 'disp') return S.gira ? 'Dispersor ligado' : sh.sc.ST.disp.slots[0].it && !S.copo.disp ? 'Ligar o dispersor' : 'Dispersor'; if (tg === 'pro' && r.naPro() && r.proxima() >= 0) return 'Voltar à leitura'; return null; },
      gestures: { agitar: {
        start: function () { sh.rules.agitaInicio(); if (sh.SND) sh.SND.agua(1.2, 'agitar'); }, step: function (dt, h) { sh.emborca(h.t, 22, -52); if (sh.rules.agita(dt)) { sh.rules.agitaFim(); return 'fim'; } }, end: function () { if (sh.rules.getState().agita > 0) sh.rules.agitaFim(); }
      } },
      on: {
        press: function (tg) { if (tg === 'pro' && sh.rules.naPro() && sh.rules.proxima() >= 0 && sh.rules.NORMA.tempos[sh.rules.proxima()] - sh.rules.t() <= 1.01) { sh.rules.tapPro(); return true; } return false; },
        sendHome: function (it, done) { if (it.kind !== 'densimetro') return false; sh.rules.guardaDensi(done); return true; }
      }
    });
  };
})(this);
