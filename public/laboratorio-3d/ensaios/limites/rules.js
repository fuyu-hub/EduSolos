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
    x.session = SYS.sessions([x.pourer, x.mexer, x.mostra, x.surf, x.ritmo, x.rola]);
    Object.assign(x, root.EduSolosLimGuia(x));

    function reset() {
      Object.assign(S, {
        h: 0, logs: [], issues: [], done: false, estSP: 105, estT: 105, estH: 0, estOk: 0, rnd: S.rnd || Math.random,
        porc: { LL: x.nova('LL'), LP: x.nova('LP') }
      });
      x.resetLiq(); x.resetPla(); x.resetUmi();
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

    // a espátula mistura, leva a pasta à concha, espalha, tira o solo da ranhura e limpa
    function comEspatula(h, tg, porc, ap, naBand) {
      const c = h.carga, s = ap && ap.sol;
      if (c) {
        if (tg === 'lixo') return { label: 'Este solo ainda serve', msg: c.de === 'LL' ? 'É o solo da ranhura: ponha numa cápsula da bandeja.' : 'Devolva a pasta à cápsula do LL.' };
        if (c.de === 'LL') return naBand ? x.depositar(h, c) : { label: 'Ponha numa cápsula da bandeja' };
        if (porc) return porc === 'LL' ? x.devolver() : { label: 'Esta é a pasta do LP', msg: 'A pasta da espátula é do LL.' };
        return !ap ? null : s ? { label: 'Esta concha já tem solo', msg: 'Limpe esta concha antes, ou use o outro aparelho.' } : x.espalhar(tg);
      }
      if (porc) {
        const p = S.porc[porc];
        if (x.vazia(porc)) return { label: 'A cápsula está vazia', msg: 'Com a concha, ponha solo seco da bacia antes.' };
        if (p.primeira && p.posta < 1) return { label: 'O solo está seco', msg: 'Junte água com a pisseta antes de misturar.' };
        return porc === 'LP' || !p.mexido ? x.misturar(porc) : x.pegar();
      }
      if (ap) {
        if (!s) return { label: 'A concha está vazia', msg: 'Pegue uma porção de pasta na cápsula do LL.' };
        return s.fim && !s.colhido ? x.colher(tg) : s.colhido || s.n > 0 ? x.limpar(tg) : { label: 'A pasta já está lisa', msg: x.aberta(s) ? 'Golpeie com a mão vazia, clicando no aparelho.' : 'Agora abra a ranhura com o cinzel.' };
      }
      return tg === 'lixo' || naBand ? { label: 'A espátula está limpa' } : null;
    }
    function resolve(h, tg) {
      const t = IT[tg], naBand = tg === 'band' || (t && t.kind === 'capsula' && t.com === IT.band), porc = tg === 'porcL' || tg === 'porcP' ? ST[tg].lim : null, ap = x.APS.indexOf(tg) >= 0 ? ST[tg] : null;
      switch (h.kind) {
        case 'pisseta':
          if (porc) return x.molhar(h, porc);
          return ap ? { label: 'A água vai na cápsula', msg: 'Junte água na cápsula de porcelana, nunca na concha.' } : null;
        case 'concha':
          if (tg === 'bacia') return h.load ? x.devolveSeco(h) : x.pegaSeco(h);
          if (!porc) return null;
          return !h.load ? { label: 'A concha está vazia', msg: 'Pegue solo seco na bacia.' } : x.vazia(porc) ? x.poeSeco(h, porc) : { label: 'Esta cápsula já tem solo', msg: 'O solo seco só entra na cápsula vazia. Devolva à bacia.' };
        case 'esp': return comEspatula(h, tg, porc, ap, naBand);
        case 'cinzel':
          if (!ap) return null;
          if (!ap.sol) return { label: 'A concha está vazia', msg: 'Ponha a pasta na concha com a espátula antes.' };
          return x.aberta(ap.sol) ? { label: 'A ranhura já está aberta' } : x.ranhura(tg);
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
      if (tg === 'porcL') { hud.toast('Pasta do LL: ' + x.estado('LL').t.toLowerCase() + '. Use a pisseta e a espátula.', 'info'); return true; }
      if (tg === 'lixo') { const l = x.passada(); if (IT.esp.carga) hud.toast('Devolva antes o solo que está na espátula.'); else if (l) x.descartar(l); else hud.toast('Se uma pasta passar do ponto, clique aqui para descartar.', 'info'); return true; }
      if (tg === 'bacia') { hud.toast('Solo seco. Use a concha para encher uma cápsula vazia.', 'info'); return true; }
      if (tg === 'bal') { hud.toast('Ponha na balança uma cápsula com solo.', 'info'); return true; }
      if (tg === 'vidro') { hud.toast('Clique na cápsula do LP para fazer uma bolinha e role aqui.', 'info'); return true; }
      if (tg === 'des') { hud.toast('A bandeja quente esfria aqui em cerca de 30 min.', 'info'); return true; }
      return false;
    }
    // olhar para uma das porções mostra quanta água tem e como está
    function peek(tg) { return (tg === 'porcL' || tg === 'porcP') && !an.isBusy() ? x.mostrador(ST[tg].lim) : null; }
    function onPick(it) {
      if (it.kind === 'capsula' || it.kind === 'band_cap') { const no = x.recusaPegar(it); if (no) return no; if (it.kind === 'capsula') { it.com = null; x.tiraDaBalanca(it); } else x.soltaBand(); return null; }
      return null;
    }
    // a pasta exposta perde água devagar; na estufa, quem seca são as cápsulas
    function advance(dh) {
      S.h += dh;
      if (!S.done) ['LL', 'LP'].forEach(function (l) { const p = S.porc[l], m = p.mw - p.ms * 0.004 * dh; if (p.mw > p.ms * WH) { p.mw = Math.max(p.ms * WH, m); p.sup = Math.min(p.sup, p.mw - p.ms * WH); x.mostraPorc(l); } });
      x.advanceUmi(dh);
    }
    function rate(r) { return IT.band.slot ? r : 12 / 3600; }   // com a pasta exposta, o relógio anda devagar
    function tickReal(dt) { x.tickLiq(dt); x.tickPla(dt); x.tickUmi(dt); x.session.tick(dt); }

    const G = SYS.guide(IT, x.next);
    reset();
    return {
      reset: reset, getState: function () { return S; }, resolve: resolve, tap: tap, peek: peek, onPick: onPick, advance: advance, rate: rate, tickReal: tickReal, session: x.session,
      isPlaced: function (it) { return !!(it.slot || it.com || it.inC || it === ST.bal.slots[0].it); }, readings: function () { return x.lastR; },
      next: G.next, hintText: G.hintText, guideTarget: G.guideTarget, steps: x.steps, boardSteps: x.boardSteps, issues: function () { return S.issues.slice(); }, infoText: x.infoText, clockInfo: x.clockInfo, timeSugs: x.timeSugs,
      quente: function (it) { return it === IT.band && !!it.hot; }, pegaBola: x.pegaBola, devolveBola: x.devolveBola, guardaCap: x.guardaCap, pesavel: x.pesavel, estAdjust: x.forno.adjust, setDoor: x.forno.setDoor,
      resultados: x.resultados, wCap: x.wCap, golpes: x.golpes, estado: x.estado, semPasta: x.semPasta, alvo: x.alvo, setRandom: function (f) { S.rnd = f; }
    };
  }
  root.EduSolosLimRules = regras;
})(this);
