// Ensaio 5 do EduSolos, Limites de liquidez e de plasticidade.
(function (root) {
  'use strict';
  root.EduSolosEnsaioLim = function (o) {
    let sh = null, forno = null;
    return root.EduSolosShell.create(o, {
      id: 'lim', short: 'Ensaio 5', title: 'Ensaio 5 · Limites de liquidez e de plasticidade', enterText: 'Preparando a bancada de caracterização…',
      keys: [['Segurar', 'Molhar / espatular / golpear / rolar']], coffee: { gx: 492, gy: 908, px: 476, py: 884 },
      scene: root.EduSolosLimScene, notebook: root.EduSolosLimNotebook,
      rules: function (s, cb) { sh = s; forno = root.EduSolosOven.hooks(s); return root.EduSolosLimRules(s.sc, s.an, s.hud, cb); },
      // a espátula que ficou na cápsula de porcelana; a bandeja dentro da estufa aberta ou do dessecador
      inside: function (id, held) {
        const b = sh.sc.IT.band;
        if (!held && b.slot && id === b.slot[0] && (id === 'des' || sh.sc.ST.est.open)) return { ids: ['band'] };
        return !held && (id === 'porcL' || id === 'porcP') && sh.sc.IT.esp.inC === id ? { ids: ['esp'], near: 4 } : null;
      },
      // cápsula que não se pega sozinha agora vale pela bandeja; concha pronta para golpear vale pelo aparelho
      redirect: function (tg, held) {
        const it = sh.sc.IT[tg]; if (held || !it) return tg;
        return it.kind === 'capsula' && it.com && !sh.rules.pesavel(it) ? 'band' : sh.rules.prontaNoAparelho(it) ? it.slot[0] : tg;
      },
      label: function (tg, it) {
        const c = !it && sh.sc.ST[tg] && sh.sc.ST[tg].slots && sh.sc.ST[tg].slots[0] ? sh.sc.ST[tg].slots[0].it : null;
        if (tg === 'casM') return c && c.sol ? 'Girar a manivela' : 'Aparelho de Casagrande manual';
        if (tg === 'casE') return c && c.sol ? 'Ligar o aparelho' : 'Aparelho de Casagrande elétrico';
        if (tg === 'porcP') return sh.rules.mexeLP() ? 'Espatular a pasta' : 'Fazer uma bolinha com a pasta do LP';
        if (tg === 'bal' && sh.rules.podeAuto()) return 'Pesar as outras cápsulas';
        if (it && it.kind === 'esp' && it.inC) return 'Espátula · segure para espatular · clique para pegar';
        return forno.label(tg);
      },
      gestures: { espatular: { start: function (h) { sh.rules.espatular(h.hk.l); }, step: function () { return 'fim'; } } },
      on: {
        press: function (tg, sx, sy) {
          if (forno.press(tg, sx, sy)) return true;
          if (tg === 'porcP' && sh.rules.mexeLP()) { sh.rules.espatular('LP'); return true; }
          if (tg === 'porcP') { const b = sh.rules.pegaBola(); if (b) { sh.pickUp(b); sh.sound('solo'); } return true; }
          return false;
        },
        use: function (tg, it) { return forno.use(tg); }, useLabel: function (tg) { return forno.useLabel(tg); },
        sendHome: function (it, done) {
          if (it.kind === 'bola') { sh.rules.devolveBola(done); return true; }
          if (it.kind === 'capsula') { sh.rules.guardaCap(it, done); return true; }
          if (it.kind !== 'concha_lim') return false;
          // a concha volta ao aparelho dela
          const r = sh.rules.resolve(it, it.casa); if (!r || !r.go) return false;
          r.go(); if (done) sh.after(done, 420); return true;
        },
        hover: function (tg, live, nd) { return forno.hover(tg, live, nd); }, release: function () { forno.release(); }, frame: function (dt) { forno.frame(dt); }, focus: function (tg) { return forno.focus(tg); }, reset: function () { forno.reset(); }
      }
    });
  };
})(this);
