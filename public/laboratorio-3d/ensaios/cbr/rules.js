// Ensaio 9, Índice de Suporte Califórnia (ABNT NBR 9895:2025, energia normal, sem reúso): estado e o que cada peça faz.
// A pessoa molda o corpo de prova 3, na ótima; a equipe moldou os outros quatro, que já estão na água. Rompem-se o 3 e o 4 (2 % acima).
(function (root) {
  'use strict';
  function regras(sc, an, hud, cb) {
    // da norma: camadas, golpes, sobra (cm) e a camada depois da qual se tira a umidade. duas cápsulas e cobre são nossos
    const NORMA = { camadas: sc.EN.camadas, golpes: sc.EN.golpes, sobra: 1, umidade: 2, amostras: 2, cobre: 0.7, massa: 5600 };
    const IT = sc.IT, ST = sc.ST, SYS = root.EduSolosSystems, SOIL = sc.SOIL, CT = root.EduSolosCbrContas, S = {}, WOT = SOIL.comp.wot;
    function issue(t) { if (S.issues.indexOf(t) < 0) S.issues.push(t); }
    function nota(t) { S.logs.push(t); hud.toast('Anotado no caderno: ' + t, 'ok'); cb.onCad(); }
    const x = { sc: sc, an: an, hud: hud, cb: cb, S: S, IT: IT, ST: ST, SYS: SYS, SOIL: SOIL, WH: SOIL.WH, NORMA: NORMA, CP: root.EduSolosCompactar, CS: CT.solo(SOIL), CT: CT, CB: sc.CB, tom: sc.tom, num: SYS.num, issue: issue, nota: nota, regrab: function (it) { cb.onRegrab(it); }, K: { A: {}, B: {} }, densidade: densidade, confere: confere, advance: advance };
    Object.assign(x, root.EduSolosCapsulas.rules(x, { m: 42, wMax: 0.2, solta: function (h) { x.carrega(null); x.regrab(h); }, confere: confere })); Object.assign(x, root.EduSolosCbrMolde(x)); Object.assign(x, root.EduSolosCbrExpansao(x)); Object.assign(x, root.EduSolosCbrPenetracao(x));
    x.session = SYS.sessions([x.pourer, x.bater, x.trab, x.motor]); Object.assign(x, root.EduSolosCbrGuia(x)); const K = x.K;

    // média das cápsulas; enquanto não secam, vale a umidade da bandeja
    function umidade() { const l = x.usadas().map(x.wCap); return l.length < NORMA.amostras || l.some(function (w) { return w == null; }) ? null : l.reduce(function (a, w) { return a + w; }, 0) / l.length; }
    function densidade() { const w = umidade(); return S.Mt == null ? null : CT.rd(S.Mt - S.Mm, sc.CIL.V, w == null ? S.solo.w : w); }
    // os cinco corpos de prova: o da pessoa entra quando pesado; os outros vêm da equipe. isc só depois da correção
    function resultados() {
      const A = K.A, B = K.B, l = CT.CPS.map(function (q) {
        if (q.n === 3) { const e = x.ensaio(A); return { n: 3, w: umidade(), rd: umidade() == null ? null : densidade(), exp: x.expansao(A), isc: A.tanOk ? e.com : null, seu: true }; }
        const w = Math.round((WOT + q.dw) * 1000) / 1000, k = q.n === 4 ? B : null, e = k ? x.ensaio(B) : null, com = k ? (B.tanOk ? e.com : null) : equipe(q); return { n: q.n, w: w, rd: Math.round(x.CS.rd(w, 1) * 1000) / 1000 + [0, -0.002, 0, 0.002, -0.001][q.n - 1], exp: q.exp, isc: com };
      }); return { pts: l, w: umidade(), rd: densidade(), isc: l[2].isc, exp: l[2].exp };
    }
    const pronta = {}; function equipe(q) { if (!pronta[q.n]) { const F = CT.carga(q), f = CT.curva(CT.LEIT.map(function (m) { return [m, Math.round(F(m)) / CT.AREA]; })); pronta[q.n] = CT.isc(f, CT.tangente(f).c); } return pronta[q.n]; }
    function confere() {
      const u = x.usadas(); if (S.done || !K.A.tanOk || !K.B.tanOk || u.length < NORMA.amostras || u.some(function (c) { return c.Md == null; })) return; const r = resultados();
      if (u.some(function (c) { return c.estLow > 0.25 || c.estHigh > 0.5; })) issue('Parte da secagem na estufa foi fora de 105 °C a 110 °C.'); if (r.rd < x.CS.rd(S.solo.w, 1) * 0.985) issue('O corpo de prova ficou menos compacto do que a energia normal dá, e isso baixa o ISC.');
      S.done = true; S.logs.push('ISC de ' + x.num(r.isc.v, 0) + ' % e expansão de ' + x.num(r.exp, 2) + ' % na umidade ótima.'); cb.onCad(); cb.onDone();
    }
    // botões do caderno: mover a reta um pouco. cadDrag: arrastar no gráfico
    function cadAction(a, v) { if (a !== 'reta') return ''; const k = v[0] === '3' ? K.A : K.B; x.arrasta(k.n, k.tan + parseFloat(v[1]), false); return ''; }
    function cadDrag(nome, p, solta) { const k = nome === 'reta3' ? K.A : K.B, e = x.ensaio(k); if (e) x.arrasta(k.n, root.EduSolosCbrNotebook.origem(e, p), solta); }

    function resolve(h, tg) {
      const mol = x.noMolde(tg), tray = tg === 'tray';
      switch (h.kind) {
        case 'concha': return tray ? x.naBandeja(h) : mol ? x.porSolo(h) : null; case 'soquete': return mol ? x.golpear(h) : tray ? { label: 'Compacte dentro do molde' } : null; case 'regua': return x.rasar(h, tg);
        case 'esp': if (h.carga) return x.naBand(tg) ? x.depositar(h, h.carga) : mol || tray ? { label: 'Ponha numa cápsula da bandeja' } : null; return tray ? x.amostra(h) : x.naBand(tg) ? { label: 'A espátula está limpa', msg: 'Tire a amostra da bandeja com o solo.' } : null;
        case 'papel_filtro': return x.porPapel(tg); case 'disco_esp': return x.discoPara(tg); case 'prato': return x.pratoPara(tg); case 'molde': return x.moldePara(h, tg); case 'colar': return x.colarPara(tg);
        case 'haste_cbr': case 'sobrecarga': case 'relogio_cbr': return x.poe(h, tg); case 'cj_cbr': return x.cjPara(h, tg); case 'capsula': case 'band_cap': return x.resolveCap(h, tg);
      }
      return null;
    }
    const DIZ = { bal: 'Ponha na balança uma cápsula com solo.', des: 'A bandeja quente esfria aqui em cerca de 30 min.', tray: 'Solo na umidade ótima, pronto para compactar. Use a concha.' };
    function tap(tg) { if (tg === 'papel') { x.pegaFolha(); return true; } if (tg === 'sobe' || tg === 'desce' || tg === 'corre') { x.tocaTecla(tg); return true; } if (tg === 'prensa') { x.tocaPr(); return true; } const t = DIZ[tg] || (ST[tg] && ST[tg].info); if (t) hud.toast(t, 'info'); return !!t; }
    function onPick(it) {
      if (it.kind === 'capsula' || it.kind === 'band_cap') return x.pegou(it); if (it === IT.prato) return x.pegaPrato(); if (it === IT.colar) return x.pegaColar(); if (it === IT.disco) return x.pegaDisco(); if (it === IT.mol) return x.pegaMolde(); if (it.kind === 'cj_cbr') return x.pegaCj(it);
      return null;
    }
    function advance(dh) { S.h += dh; x.advanceUmi(dh); x.advanceExp(dh); }
    function reset() {
      Object.assign(S, { h: 0, logs: [], issues: [], done: false, lendo: false, folha: null, usados: 0, estSP: 105, estT: 105, estH: 0, estOk: 0, solo: { md: NORMA.massa / (1 + WOT), w: WOT, cava: 0.12 }, papel: null, papel2: false, porcas: false, Mm: null, Mt: null, mol: x.nova(), pr: { h: 0 } });
      Object.keys(IT).forEach(function (k) { IT[k].slot = null; }); x.resetUmi(); x.resetExp(); x.resetMolde(); x.resetPr();
    }
    const G = SYS.guide(IT, x.next); reset();
    return {
      reset: reset, getState: function () { return S; }, resolve: resolve, tap: tap, onPick: onPick, advance: advance, rate: function (r) { return IT.band.slot || (x.onde(IT.cj) === 'tanque' && x.K.A.L[0] != null) ? r : 12 / 3600; }, session: x.session, timeSugs: function () { const a = x.sugsExp(), b = x.timeSugsCap(); return x.secagem && b.length && IT.band.slot && IT.band.slot[0] === 'des' ? b.concat(a) : a.concat(b); },
      tickReal: function (dt) { x.tickUmi(dt); x.pesaG.tick(dt); x.session.tick(dt); x.conj.tick(); x.tickExp(dt); x.tickPr(); }, isPlaced: function (it) { return !!(it.slot || it.com || it === ST.bal.slots[0].it || !it.g.visible || (it === IT.mol && x.virado())); }, readings: function () { return x.lastR; },
      next: G.next, hintText: G.hintText, guideTarget: G.guideTarget, steps: x.steps, boardSteps: x.boardSteps, issues: function () { return S.issues.slice(); }, infoText: x.infoText, clockInfo: x.clockInfo, cadAction: cadAction, cadDrag: cadDrag,
      quente: x.quente, guardaCap: x.guardaCap, pesavel: x.pesavel, estAdjust: x.forno.adjust, setDoor: x.forno.setDoor, wCap: x.wCap, usadas: x.usadas, resultados: resultados, ensaio: x.ensaio, K: K, TL: x.TL, acao: x.acao, acaoMol: x.acaoMol, virado: x.virado, voltaFolha: x.voltaFolha, acaoTecla: x.acaoTecla, acaoCj: x.acaoCj, acaoPr: x.acaoPr, tocaPr: x.tocaPr, voltaCj: x.voltaCj, devida: x.devida, noChao: x.noChao, fundo: x.fundo, noMolde: x.noMolde, comColar: x.comColar, naBase: x.naBase, comDisco: x.comDisco, altura: x.altura, onde: x.onde, naPrensa: x.naPrensa, expansao: x.expansao, NORMA: NORMA
    };
  }
  root.EduSolosCbrRules = regras;
})(this);
