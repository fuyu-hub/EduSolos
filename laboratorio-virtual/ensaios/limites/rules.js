// Ensaio 5, Limites de liquidez e de plasticidade (ABNT NBR 6459:2025 e NBR 7180:2025): estado e o que cada peça faz.
// As partes ficam em liquidez.js, plasticidade.js, umidade.js e guia.js.
(function (root) {
  'use strict';
  const EXPO = 0.156;   // da curva umidade por golpes, no método de um ponto do DNER-ME 122/94; só para simular o solo
  function regras(sc, an, hud, cb) {
    const IT = sc.IT, ST = sc.ST, SYS = root.EduSolosSystems, SOIL = sc.SOIL, num = SYS.num, S = {};
    const LL = SOIL.LL / 100, LP = SOIL.LP / 100, WH = SOIL.WH;
    function issue(t) { if (S.issues.indexOf(t) < 0) S.issues.push(t); }
    function nota(t) { S.logs.push(t); hud.toast('Anotado no caderno: ' + t, 'ok'); cb.onCad(); }
    function regrab(it) { cb.onRegrab(it); }
    function aviso(t, k) { hud.toast(t, k); }
    const x = { sc: sc, an: an, hud: hud, cb: cb, S: S, IT: IT, ST: ST, SYS: SYS, SOIL: SOIL, LL: LL, LP: LP, WH: WH, EXPO: EXPO, num: num, issue: issue, nota: nota, regrab: regrab, aviso: aviso, confere: confere };
    Object.assign(x, root.EduSolosLimLiquidez(x));
    Object.assign(x, root.EduSolosLimPlasticidade(x));
    Object.assign(x, root.EduSolosLimUmidade(x));
    x.session = SYS.sessions([x.pourer, x.mexer, x.ajuste, x.surf, x.ritmo, x.rola]);
    Object.assign(x, root.EduSolosLimGuia(x));

    function reset() {
      Object.assign(S, {
        h: 0, logs: [], issues: [], done: false, secas: 0, estSP: 60, estT: 60, estH: 0, estOk: 0, rnd: S.rnd || Math.random,
        // ms, mw: solo seco e água (g); mist: minutos de espátula desde a última água; primeira: ainda não foi usada
        porc: { LL: { ms: 100, mw: 100 * WH, mist: 0, primeira: true }, LP: { ms: 60, mw: 60 * WH, mist: 0, primeira: true } }
      });
      x.resetLiq(); x.resetPla(); x.resetUmi();
      [IT.conM, IT.conE].forEach(function (c) { Object.keys(sc.APAR).forEach(function (k) { if (k === c.casa) { ST[k].slots[0].it = c; c.slot = [k, 0]; } }); });
    }
    // acabou quando toda cápsula usada foi pesada seca e os dois limites saíram
    function confere() {
      if (S.done || x.usadas().some(function (c) { return c.Md == null; })) return;
      const r = x.resultados();
      if (r.LL == null || r.ll.length < 5) return;
      if (r.LP == null) { if (r.lp.length >= 3) hud.toast('Os valores do LP estão a mais de 5 % da média. Faça mais um cilindro.'); return; }
      const N = r.ll.map(function (c) { return c.N; });
      if (Math.max.apply(null, N) < 30 || Math.min.apply(null, N) > 20) issue('Os cinco pontos não cobriram o intervalo de 35 a 15 golpes: a reta saiu menos segura.');
      if (r.ll.some(function (c) { return c.estLow > 0.25 || c.estHigh > 0.5; })) issue('Parte da secagem na estufa foi fora de 105 °C a 110 °C.');
      S.done = true; S.logs.push('LL = ' + r.LL + ' %, LP = ' + r.LP + ' %, IP = ' + r.IP + ' %.'); cb.onCad(); cb.onDone();
    }

    function resolve(h, tg) {
      const t = IT[tg], naBand = tg === 'band' || (t && t.kind === 'capsula' && t.com === IT.band), porc = tg === 'porcL' || tg === 'porcP' ? ST[tg].lim : null;
      switch (h.kind) {
        case 'pisseta':
          if (porc) return x.molhar(h, porc);
          return t && t.kind === 'concha_lim' ? { label: 'A água vai na cápsula', msg: 'Junte água na cápsula de porcelana, nunca na concha.' } : null;
        case 'esp':
          if (h.carga) return naBand ? x.depositar(h, h.carga) : porc ? { label: 'Este solo é da cápsula', msg: 'Ponha o solo da espátula numa cápsula da bandeja.' } : null;
          if (porc) return x.poeEsp(porc);
          if (t && t.kind === 'concha_lim') return !t.sol ? { label: 'A concha está vazia' } : t.sol.colhido ? { label: 'O solo já foi tirado' } : !t.sol.fim ? { label: 'Feche a ranhura antes', msg: 'Tire o solo só depois de a ranhura fechar em 13 mm.' } : x.colher(h, t);
          return naBand ? { label: 'A espátula está limpa', msg: 'Tire solo de junto da ranhura que fechou.' } : null;
        case 'concha_lim':
          if (porc === 'LP') return { label: 'Esta é a pasta do LP', msg: 'A concha usa a pasta da cápsula do LL.' };
          if (porc) return h.sol ? x.devolver(h) : x.encher(h);
          if (tg === 'cinzel') return !h.sol ? { label: 'Encha a concha antes', msg: 'Encha a concha com a pasta do LL antes de abrir a ranhura.' } : h.sol.n ? { label: 'Já foi golpeada' } : x.aberta(h.sol) >= 0.99 ? { label: 'A ranhura já está aberta' } : x.ranhura(h);
          if (tg === 'casM' || tg === 'casE' || (t && t.kind === 'concha_lim' && t.slot)) {
            const id = t ? t.slot[0] : tg, L = sc.APAR[id].lugar(0);
            if (ST[id].slots[0].it) return { label: 'Este aparelho já tem concha', msg: 'Tire a outra concha antes, ou use o outro aparelho.' };
            return { label: 'Encaixar a concha', fit: [L.p, [0, 0, 0]], go: function () { ST[id].slots[0].it = h; h.slot = [id, 0]; sc.APAR[id].conta(h.sol ? h.sol.n : 0); an.arcGlide(h, L.p, [0, 0, 0], 0.4, function () { cb.sound('put', 'capsula'); }); } };
          }
          return null;
        case 'cinzel': return t && t.kind === 'concha_lim' ? { label: 'Pegue a concha', msg: 'A ranhura se abre com a concha na mão: pegue a concha e clique no cinzel.' } : null;
        case 'capsula':
          if (tg === 'bal') return ST.bal.slots[0].it ? { label: 'Balança ocupada' } : x.pesar(h);
          return naBand ? { label: 'Devolver à bandeja', go: function () { x.guardaCap(h); } } : null;
        case 'band_cap': return tg === 'est' || tg === 'des' ? x.levar(tg) : null;
        case 'bola':
          if (porc === 'LP') return { label: 'Devolver à cápsula do LP', go: function () { x.devolveBola(); } };
          if (porc) return { label: 'Esta é a cápsula do LL', msg: 'Devolva à cápsula do LP.' };
          if (tg === 'vidro') return h.st.quebrou ? { label: 'Já quebrou', msg: h.st.cedo ? 'Devolva os pedaços à cápsula do LP.' : 'Ponha os pedaços numa cápsula da bandeja.' } : x.rolar();
          if (naBand) return h.st.quebrou && !h.st.cedo ? x.depositar(h, { de: 'LP', w: h.st.w }) : { label: 'Role até quebrar com 3 mm', msg: 'A cápsula recebe o cilindro que quebrou com 3 mm.' };
          return { label: 'Role na placa de vidro' };
      }
      return null;
    }
    // clique de mão vazia nos equipamentos (a bolinha do LP sai no index, porque vem para a mão)
    function tap(tg) {
      if (tg === 'casM' || tg === 'casE') { x.golpear(tg); return true; }
      if (tg === 'porcL') { if (IT.esp.inC === 'porcL') x.espatular('LL'); else hud.toast('Pasta do LL. Use a pisseta e a espátula.', 'info'); return true; }
      if (tg === 'bal') { if (x.podeAuto()) x.proxima(); else hud.toast('Ponha na balança uma cápsula com solo.', 'info'); return true; }
      if (tg === 'vidro') { hud.toast('Clique na cápsula do LP para fazer uma bolinha e role aqui.', 'info'); return true; }
      if (tg === 'des') { hud.toast('A bandeja quente esfria aqui em cerca de 30 min.', 'info'); return true; }
      return false;
    }
    // espátula já dentro da cápsula: segurar o clique volta a espatular
    function holdKind(tg) { const id = IT.esp.inC; return id && (tg === 'esp' || tg === id) ? { k: 'espatular', l: ST[id].lim, dur: 9999 } : null; }
    // concha com a ranhura aberta, encaixada e ainda por fechar: clicar nela é clicar no aparelho
    function prontaNoAparelho(it) { return !!(it && it.kind === 'concha_lim' && it.slot && it.sol && x.aberta(it.sol) >= 0.99 && !it.sol.fim); }
    function onPick(it) {
      if (it.kind === 'capsula' || it.kind === 'band_cap') { const no = x.recusaPegar(it); if (no) return no; if (it.kind === 'capsula') it.com = null; else x.soltaBand(); return null; }
      if (it.kind === 'concha_lim' && it.slot) { ST[it.slot[0]].slots[0].it = null; it.slot = null; }
      if (it.kind === 'esp' && it.inC) x.esp.tira();
      return null;
    }
    // a pasta exposta perde água devagar; na estufa, quem seca são as cápsulas
    function advance(dh) {
      S.h += dh;
      if (!S.done) ['LL', 'LP'].forEach(function (l) { const p = S.porc[l], m = p.mw - p.ms * 0.004 * dh; if (p.mw > p.ms * WH) { p.mw = Math.max(p.ms * WH, m); x.mostraPorc(l); } });
      x.advanceUmi(dh);
    }
    function rate(r) { return IT.band.slot ? r : 12 / 3600; }   // com a pasta exposta, o relógio anda devagar
    function tickReal(dt) { x.tickLiq(dt); x.tickPla(dt); x.tickUmi(dt); x.session.tick(dt); }

    const G = SYS.guide(IT, x.next);
    reset();
    return {
      reset: reset, getState: function () { return S; }, resolve: resolve, tap: tap, holdKind: holdKind, prontaNoAparelho: prontaNoAparelho, onPick: onPick, advance: advance, rate: rate, tickReal: tickReal, session: x.session,
      isPlaced: function (it) { return !!(it.slot || it.com || it.inC || it === ST.bal.slots[0].it); }, readings: function () { return x.lastR; },
      next: G.next, hintText: G.hintText, guideTarget: G.guideTarget, steps: x.steps, boardSteps: x.boardSteps, issues: function () { return S.issues.slice(); }, infoText: x.infoText, clockInfo: x.clockInfo, timeSugs: x.timeSugs,
      pegaBola: x.pegaBola, devolveBola: x.devolveBola, guardaCap: x.guardaCap, podeAuto: x.podeAuto, pesavel: x.pesavel, mexeLP: function () { return IT.esp.inC === 'porcP' && !x.misturada('LP'); }, espatular: x.espatular, estAdjust: x.forno.adjust, setDoor: x.forno.setDoor,
      resultados: x.resultados, wCap: x.wCap, golpes: x.golpes, estado: x.estado, alvo: x.alvo, setRandom: function (f) { S.rnd = f; }
    };
  }
  root.EduSolosLimRules = regras;
})(this);
