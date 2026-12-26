// Ensaio 6 do EduSolos, Granulometria por peneiramento.
(function (root) {
  'use strict';
  root.EduSolosEnsaioPen = function (o) {
    let sh = null, forno = null;
    function daPilha(it) { return it && it.com === sh.sc.IT.fundo; }
    return root.EduSolosShell.create(o, {
      id: 'pen', short: 'Ensaio 6', title: 'Ensaio 6 · Granulometria por peneiramento', enterText: 'Preparando as peneiras…',
      keys: [['Segurar', 'Despejar / lavar / peneirar']], coffee: { gx: 52, gy: 556, px: 62, py: 578 }, hand: { kind: ['sieve', 'pan'], max: 3, pode: function (it) { return it.kind !== 'sieve' || sh.rules.varias(); } },
      scene: root.EduSolosPenScene, notebook: root.EduSolosPenNotebook,
      rules: function (s, cb) { sh = s; forno = root.EduSolosOven.hooks(s); return root.EduSolosPenRules(s.sc, s.an, s.hud, cb); },
      inside: function (id, held) { if (!held && id === 'pia') return { ids: ['fundo', 'fundo2', 'p6', 'p12'] }; const e = sh.sc.ST.est; return !held && id === 'est' && e.open && e.slots.some(function (s) { return s.it; }) ? { ids: e.slots.map(function (s) { return s.it && s.it.id; }).filter(Boolean) } : null; },
      // na pilha, a peça de cima se pega sozinha; qualquer outra vale pela pilha toda. No agitador, a pilha parada vale por ele
      redirect: function (tg, held) {
        const it = sh.sc.IT[tg], r = sh.rules, seco = !held;
        // cápsula: só se pega sozinha a que falta pesar, com a bandeja fria e perto da balança
        if (it && it.kind === 'capsula' && it.com && seco && !(r.tem(it) && !it.com.quente && !it.com.slot && sh.sc.posOf(it)[1] < 200 && (it.com.estH > 0 ? it.Md == null : it.Mu == null))) return 'band';
        // peneira encaixada num dos fundos para lavar: com solo, vai o conjunto
        const b = it && it.kind === 'sieve' && r.fundoDe(it); if (b && b.id === 'fundo2') return held && held !== sh.sc.IT.cuba || r.tem(it) ? 'fundo2' : tg; if (b && seco && r.tem(it) && !r.tem(sh.sc.IT.fundo)) return 'fundo';   // com solo no fundo, a peneira sai sozinha
        if (tg === 'cuba' && seco && r.podeZerar()) return 'bal'; if (it && it.kind === 'saco' && it.slot && seco && r.podeZerarG()) return 'balG';
        if (!it) return tg === 'agit' && seco && r.noAgit() && r.falta() <= 0.004 && !r.getState().vib && r.pilha.pecas.length ? 'fundo' : tg; if (held && it.slot) return it.slot[0];   // com algo na mão, a peça guardada vale pelo equipamento
        if (daPilha(it) && (held || it !== r.pilha.topo() || r.falta() > 0.004)) tg = 'fundo';   // com solo por peneirar, vai a pilha toda
        return seco && r.noAgit() && (tg === 'fundo' || daPilha(it)) ? (r.falta() > 0.004 || r.getState().vib ? 'agit' : 'fundo') : tg;
      },
      label: function (tg, it) {
        const r = sh.rules;
        if (tg === 'agit') return r.noAgit() ? 'Ligar o agitador' : 'Agitador de peneiras'; if (tg === 'bal') return r.podeZerar() ? 'Zerar com a cuba (tara)' : 'Balança de precisão'; if (tg === 'balG') return r.podeZerarG() ? 'Zerar com a bacia (tara)' : 'Balança de 5 kg'; if (tg === 'escova') return 'Escova da malha';
        if (it && r.deLavar(it)) return 'Pegar o fundo com a peneira';
        if (tg === 'fundo' && r.pilha.pecas.length) return 'Pegar a pilha'; return forno.label(tg);
      },
      gestures: { peneirar: {
        start: function () { sh.sound('rub', 'peneira'); }, step: function (dt) { sh.sacode(dt); const fim = sh.rules.chacoalha(dt); sh.hud.setGauge(sh.rules.medidor()); if (!fim) return; sh.hud.setGauge(null); sh.hud.toast('Não passa mais solo. Pouse a pilha na bancada.', 'ok'); return 'fim'; }, end: function () { sh.hud.setGauge(null); }
      } },
      on: {
        pickUp: function (it) { sh.rules.lift(it); }, sendHome: function (it, done) { sh.rules.anotaVazia(it); if (it.kind !== 'capsula') return false; sh.rules.guardaCap(it, done); return true; }, press: function (tg, sx, sy) { return forno.press(tg, sx, sy); },
        use: function (tg) { return forno.use(tg); }, useLabel: function (tg) { return forno.useLabel(tg); },
        hover: function (tg, live, nd) { return forno.hover(tg, live, nd); }, release: function () { forno.release(); }, frame: function (dt) { forno.frame(dt); }, focus: function (tg) { return forno.focus(tg); }, reset: function () { forno.reset(); }
      }
    });
  };
})(this);
