// Ensaio 8 do EduSolos, Compactação Proctor.
(function (root) {
  'use strict';
  root.EduSolosEnsaioPc = function (o) {
    let sh = null, forno = null, caps = null; function lugar(id) { const s = sh.sc.IT[id].slot; return s && s[0]; }
    return root.EduSolosShell.create(o, {
      id: 'pc', short: 'Ensaio 8', title: 'Ensaio 8 · Compactação Proctor', enterText: 'Preparando a bancada…',
      keys: [['Segurar', 'Despejar / pingar / misturar / golpear / bombear']], coffee: { gx: 238, gy: 20, px: 244, py: 42 }, scene: root.EduSolosPcScene, notebook: root.EduSolosPcNotebook,
      rules: function (s, cb) { sh = s; forno = root.EduSolosOven.hooks(s); caps = root.EduSolosCapsulas.hooks(s); return root.EduSolosPcRules(s.sc, s.an, s.hud, cb); },
      inside: function (id, held) { return caps.inside(id, held); },
      // peças encaixadas valem pelo conjunto; de mão vazia, vale a que se pode tirar agora
      redirect: function (tg, held) {
        const r = sh.rules, S = r.getState(), prato = sh.sc.IT.prato; if (held) return held !== prato && r.noMolde(tg) ? 'prato' : tg === 'corpo' && S.corpo ? S.corpo.onde : (tg === 'mol' || tg === 'trava') && lugar(tg) === 'ext' ? 'ext' : tg;
        if (r.noMolde(tg)) return r.acao() || r.comColar() || !r.naBase() ? 'prato' : 'mol'; const noExt = tg === 'ext' || ((tg === 'mol' || tg === 'trava') && lugar(tg) === 'ext') || (tg === 'corpo' && (!S.corpo || S.corpo.onde === 'ext'));
        if (noExt) return S.corpo && S.corpo.onde === 'ext' ? 'corpo' : lugar('mol') === 'ext' && !S.mol.cams.length && !lugar('trava') ? 'mol' : 'ext'; return tg === 'corpo' ? 'tray' : caps.redirect(tg, held);
      },
      label: function (tg) { const r = sh.rules, S = r.getState(), a = tg === 'prato' ? r.acao() : tg === 'mol' ? r.acaoMol() : null; return a ? a.label : tg === 'prato' && r.comColar() ? 'Pegar o conjunto montado' : tg === 'papel' ? 'Pegar uma folha de papel-filtro' : tg === 'tray' ? r.acaoTray().label : tg === 'ext' && r.acaoExt() ? r.acaoExt().label : forno.label(tg); },
      on: {
        press: function (tg, sx, sy) { const a = tg === 'prato' ? sh.rules.acao() : tg === 'mol' ? sh.rules.acaoMol() : null; if (a) { a.faz(); return true; } return forno.press(tg, sx, sy); }, use: function (tg) { return forno.use(tg); }, useLabel: function (tg) { return forno.useLabel(tg); },
        sendHome: function (it, done) { if (sh.rules.voltaFolha(it, done)) return true; if (it.kind === 'corpo_prova') { sh.rules.voltaCorpo(done); return true; } return caps.sendHome(it, done); },
        hover: function (tg, live, nd) { return forno.hover(tg, live, nd); }, release: function () { forno.release(); }, frame: function (dt) { forno.frame(dt); }, focus: function (tg) { return forno.focus(tg); }, reset: function () { forno.reset(); }
      }
    });
  };
})(this);
