// Ensaio 7, Sedimentação (ABNT NBR 7181:2025, 4.3): estado e o que cada peça faz.
// preparo.js vai da amostra à proveta cheia; leituras.js, da agitação à última leitura; contas.js tem as fórmulas; guia.js, a dica.
(function (root) {
  'use strict';
  // da norma: massa (solo arenoso, 120 g), 125 cm³ de solução, 12 h, 15 min, 1 min e os tempos. As faixas min e max são nossas.
  // copo: volume até 5 cm da borda. banho e sala: temperaturas deste laboratório
  const NORMA = { massa: 120, min: 110, max: 130, sol: 125, repouso: 12, disp: 15, agita: 60, copo: 560, banho: 24, sala: 27.4, tempos: [0.5, 1, 2, 4, 8, 15, 30, 60, 120, 240, 480, 1440] };
  function regras(sc, an, hud, cb) {
    const IT = sc.IT, ST = sc.ST, SYS = root.EduSolosSystems, SOIL = sc.SOIL, S = {}, pro = IT.pro, dn = IT.densi;
    function issue(t) { if (S.issues.indexOf(t) < 0) S.issues.push(t); }
    function nota(t) { S.logs.push(t); hud.toast('Anotado no caderno: ' + t, 'ok'); cb.onCad(); }
    const x = { sc: sc, an: an, hud: hud, cb: cb, S: S, IT: IT, ST: ST, SYS: SYS, SOIL: SOIL, NORMA: NORMA, CT: root.EduSolosSedContas, num: SYS.num, issue: issue, nota: nota, regrab: function (it) { cb.onRegrab(it); } };
    Object.assign(x, root.EduSolosSedLeituras(x)); Object.assign(x, root.EduSolosSedPreparo(x)); x.session = SYS.sessions([x.pourer, x.mexer, x.mergulha]); Object.assign(x, root.EduSolosSedGuia(x));

    function resolve(h, tg) {
      const t = IT[tg], naPro = t === pro || (tg === 'banho' && pro.slot && pro.slot[0] === 'banho' && h !== pro) || (tg === 'mesa' && pro.slot && pro.slot[0] === 'mesa' && h !== pro);
      if (h === pro) return tg === 'banho' || tg === 'mesa' ? (ST[tg].slots[0].it ? { label: 'Lugar ocupado' } : x.poePro(tg)) : tg === 'disp' ? { label: 'O dispersor é para o copo' } : null;
      if (h === dn) return tg === 'limpa' ? { label: 'Guardar na água limpa', go: function () { x.guardaDensi(); } } : naPro ? x.mergulhar(h) : null;
      if (h === IT.termo) return naPro ? x.medirT(h) : tg === 'suporte' ? { label: 'Pôr no suporte', go: function () { cb.onReturn(h); } } : tg === 'limpa' ? { label: 'Meça na suspensão' } : null;
      return x.resolvePrep(h, naPro ? 'pro' : tg);
    }
    function tap(tg) {
      if (tg === 'bal') { x.toqueBal(); return true; } if (tg === 'disp') { x.ligar(); return true; } if (tg === 'bacia') { hud.toast('Use a concha para pegar o solo.', 'info'); return true; }
      if (ST[tg] && ST[tg].info) { hud.toast(ST[tg].info, 'info'); return true; } return false;
    }
    function onPick(it) {
      if (S.gira && it === IT.copo) return 'Espere o dispersor terminar os ' + NORMA.disp + ' min.'; if (x.bal.moving('bal') && it === IT.beq) return 'Espere a balança estabilizar.';
      if (it === pro && dn.slot && dn.slot[0] === 'pro') return 'Tire o densímetro da proveta antes.'; if (it === IT.beq && it.slot) { x.saiu(); return null; }
      if (it === dn) { it.slot = null; return null; } if (it.slot) { ST[it.slot[0]].slots[it.slot[1]].it = null; it.slot = null; } return null;
    }
    function heldHoldKind(h) { return h === pro && x.podeAgitar() ? { k: 'agitar', dur: 60, label: 'agitar por 1 min' } : null; }

    function reset() {
      Object.assign(S, { h: 0, logs: [], issues: [], done: false, Mu: null, tara: 0, sol: 0, p250: 0, rep: 0, grumo: 0, gira: null, mexe: null, beq: { solo: 0, sol: 0, agua: 0, mex: 0, resto: 0 }, copo: { m: 0, vol: 0, agua: 0, resto: 0, disp: false }, pro: { m: 0, vol: 0, T: null, h0: 0, suja: false }, agita: 0, avisoTeto: -1, igual: false, sed: null, leit: [], lendo: false });
      Object.keys(IT).forEach(function (k) { IT[k].slot = null; }); dn.slot = ['limpa', 0]; Object.keys(ST).forEach(function (k) { (ST[k].slots || []).forEach(function (s) { s.it = null; }); }); pro.ref.rolha.visible = false; x.resetPrep(); x.resetLei(); x.mostra();
    }
    function onDrop(it) { if (it === pro) x.pousou(); }
    const G = SYS.guide(IT, x.next); reset();
    return {
      reset: reset, getState: function () { return S; }, resolve: resolve, tap: tap, onPick: onPick, onDrop: onDrop, heldHoldKind: heldHoldKind, advance: x.advance, rate: x.rate, lapse: x.lapse, timeSugs: x.timeSugs, session: x.session,
      tickReal: function (dt) { x.tickPrep(dt); x.tickLei(dt); x.session.tick(dt); }, isPlaced: function (it) { return !!it.slot; }, readings: function () { return x.lastR; },
      next: G.next, hintText: G.hintText, guideTarget: G.guideTarget, steps: x.steps, boardSteps: x.boardSteps, issues: function () { return S.issues.slice(); }, infoText: x.infoText, clockInfo: x.clockInfo,
      podeZerar: x.podeZerar, agitaInicio: x.agitaInicio, agita: x.agita, agitaFim: x.agitaFim, tapPro: x.tapPro, guardaDensi: x.guardaDensi, resultados: x.resultados, hora: x.hora, t: x.t, leituraReal: x.leituraReal, proxima: x.proxima, NORMA: NORMA, termoNoLugar: function () { const p = sc.posOf(IT.termo), c = IT.termo.home0; return Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) < 2; }, naPro: function () { return !!dn.slot && dn.slot[0] === 'pro'; }
    };
  }
  root.EduSolosSedRules = regras;
})(this);
