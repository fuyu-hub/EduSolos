// Ensaio 9 do EduSolos, Índice de Suporte Califórnia.
(function (root) {
  'use strict';
  root.EduSolosEnsaioCbr = function (o) {
    let sh = null, forno = null, caps = null; function lugar(id) { const s = sh.sc.IT[id].slot; return s && s[0]; } function ehCj(tg) { return tg === 'cj' || tg === 'cj4'; }
    return root.EduSolosShell.create(o, {
      id: 'cbr', short: 'Ensaio 9', title: 'Ensaio 9 · Índice de Suporte Califórnia', enterText: 'Preparando a bancada…',
      keys: [['Segurar', 'Despejar / golpear / rasar']], coffee: { gx: 366, gy: 24, px: 372, py: 46 }, scene: root.EduSolosCbrScene, notebook: root.EduSolosCbrNotebook,
      rules: function (s, cb) { sh = s; forno = root.EduSolosOven.hooks(s); caps = root.EduSolosCapsulas.hooks(s); return root.EduSolosCbrRules(s.sc, s.an, s.hud, cb); },
      inside: function (id, held) { return caps.inside(id, held); },
      // peças encaixadas valem pelo conjunto; de mão vazia, vale a que se pode tirar agora
      redirect: function (tg, held) {
        const r = sh.rules, IT = sh.sc.IT; if (held) return held !== IT.prato && r.noMolde(tg) ? 'prato' : held.kind === 'cj_cbr' && ehCj(tg) && lugar(tg) ? lugar(tg) : tg === 'tanque' && held === IT.relogio && lugar('cj') === 'tanque' ? 'cj' : tg;
        if (r.noMolde(tg)) return r.acao() || r.comColar() || !r.naBase() ? (r.comDisco() && tg === 'disco' && !r.naBase() && !r.getState().papel ? 'disco' : 'prato') : 'mol'; if (ehCj(tg) && lugar(tg) === 'prensa') return r.acaoPr() ? 'prensa' : tg; if (tg === 'prensa' && !r.acaoPr() && r.naPrensa()) return r.naPrensa().it.id;
        // a água cobre os corpos de prova: clicar no tanque vale pelo que tem algo a fazer
        if (tg === 'tanque') { const l = ['cj', 'cj4'].filter(function (i) { return lugar(i) === 'tanque'; }), a = l.filter(function (i) { return r.acaoCj(IT[i]); })[0] || l.filter(function (i) { return !r.K[i === 'cj' ? 'A' : 'B'].relogio; })[0]; if (a) return a; } return caps.redirect(tg, held);
      },
      label: function (tg) { const r = sh.rules, S = r.getState(), a = tg === 'prato' ? r.acao() : ehCj(tg) ? r.acaoCj(sh.sc.IT[tg]) : tg === 'prensa' ? r.acaoPr() : tg === 'mol' ? r.acaoMol() : tg === 'sobe' || tg === 'desce' || tg === 'corre' ? r.acaoTecla(tg) : null; return a ? a.label : tg === 'prato' && r.comColar() ? 'Pegar o conjunto montado' : tg === 'papel' ? 'Pegar uma folha de papel-filtro' : tg === 'tray' ? 'Bandeja com o solo' : forno.label(tg); },
      on: {
        press: function (tg, sx, sy) { const r = sh.rules, a = tg === 'prato' ? r.acao() : ehCj(tg) ? r.acaoCj(sh.sc.IT[tg]) : tg === 'mol' ? r.acaoMol() : null; if (a) { a.faz(); return true; } return forno.press(tg, sx, sy); }, use: function (tg) { return forno.use(tg); }, useLabel: function (tg) { return forno.useLabel(tg); },
        sendHome: function (it, done) { if (sh.rules.voltaFolha(it, done)) return true; if (it.kind === 'cj_cbr' && sh.rules.voltaCj(it, done)) return true; return caps.sendHome(it, done); },
        hover: function (tg, live, nd) { return forno.hover(tg, live, nd); }, release: function () { forno.release(); }, frame: function (dt) { forno.frame(dt); }, focus: function (tg) { return forno.focus(tg); }, reset: function () { forno.reset(); }
      }
    });
  };
})(this);
