// Ensaio 5 do EduSolos, Limites de liquidez e de plasticidade.
(function (root) {
  'use strict';
  root.EduSolosEnsaioLim = function (o) {
    let sh = null, forno = null;
    return root.EduSolosShell.create(o, {
      id: 'lim', short: 'Ensaio 5', title: 'Ensaio 5 · Limites de liquidez e de plasticidade', enterText: 'Preparando a bancada de caracterização…',
      keys: [['Segurar', 'Molhar / espalhar / golpear / rolar']], coffee: { gx: 52, gy: 556, px: 62, py: 578 },
      scene: root.EduSolosLimScene, notebook: root.EduSolosLimNotebook,
      rules: function (s, cb) { sh = s; forno = root.EduSolosOven.hooks(s); return root.EduSolosLimRules(s.sc, s.an, s.hud, cb); },
      // a bandeja dentro da estufa aberta ou do dessecador
      inside: function (id, held) {
        const b = sh.sc.IT.band;
        return !held && b.slot && id === b.slot[0] && (id === 'des' || sh.sc.ST.est.open) ? { ids: ['band'] } : null;
      },
      // cápsula que não se pega sozinha agora vale pela bandeja
      redirect: function (tg, held) {
        const it = sh.sc.IT[tg];
        return !held && it && it.kind === 'capsula' && it.com && !sh.rules.pesavel(it) ? 'band' : tg;
      },
      label: function (tg, it) {
        const s = !it && sh.sc.ST[tg] && sh.sc.ST[tg].sol, pronto = s && s.liso && s.passo >= 1 && !s.fim;
        if (tg === 'casM') return pronto ? 'Girar a manivela' : 'Aparelho de Casagrande manual';
        if (tg === 'casE') return pronto ? 'Ligar o aparelho' : 'Aparelho de Casagrande elétrico';
        if (tg === 'porcP') return sh.rules.semPasta() ? 'Cápsula de porcelana do LP' : 'Fazer uma bolinha com a pasta do LP';
        if (tg === 'lixo') return 'Lixeira de solo';
        if (tg === 'bal' && sh.rules.podeAuto()) return 'Pesar as outras cápsulas';
        return forno.label(tg);
      },
      on: {
        press: function (tg, sx, sy) {
          if (forno.press(tg, sx, sy)) return true;
          if (tg === 'porcP') { const b = sh.rules.pegaBola(); if (b) { sh.pickUp(b); sh.sound('solo'); } return true; }
          return false;
        },
        use: function (tg, it) { return forno.use(tg); }, useLabel: function (tg) { return forno.useLabel(tg); },
        sendHome: function (it, done) {
          if (it.kind === 'bola') { sh.rules.devolveBola(done); return true; }
          if (it.kind === 'capsula') { sh.rules.guardaCap(it, done); return true; }
          return false;
        },
        hover: function (tg, live, nd) { return forno.hover(tg, live, nd); }, release: function () { forno.release(); }, frame: function (dt) { forno.frame(dt); }, focus: function (tg) { return forno.focus(tg); }, reset: function () { forno.reset(); }
      }
    });
  };
})(this);
