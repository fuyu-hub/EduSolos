// Ensaio 8, Compactação (ABNT NBR 7182:2025, energia normal, cilindro e soquete pequenos, com reúso): estado e o que cada peça faz.
// molde.js vai do molde vazio ao corpo de prova; solo.js cuida da bandeja; guia.js, da dica; os golpes vêm de engine/compactar.js.
(function (root) {
  'use strict';
  function regras(sc, an, hud, cb) {
    // da norma: camadas, golpes, sobra (cm), pontos e o passo de umidade. duas amostras por ponto, cobre e a ótima presumida (14 %) são nossos
    const NORMA = { camadas: sc.EN.camadas, golpes: sc.EN.golpes, sobra: 1, pontos: 5, amostras: 2, passo: 0.02, w1: 0.09, cobre: 0.75, massa: 3000 };
    const IT = sc.IT, ST = sc.ST, SYS = root.EduSolosSystems, SOIL = sc.SOIL, CT = root.EduSolosPcContas, WH = SOIL.WH, S = {};
    function issue(t) { if (S.issues.indexOf(t) < 0) S.issues.push(t); }
    function nota(t) { S.logs.push(t); hud.toast('Anotado no caderno: ' + t, 'ok'); cb.onCad(); }
    const x = { sc: sc, an: an, hud: hud, cb: cb, S: S, IT: IT, ST: ST, SYS: SYS, SOIL: SOIL, WH: WH, NORMA: NORMA, CP: root.EduSolosCompactar, CS: CT.solo(SOIL), num: SYS.num, issue: issue, nota: nota, regrab: function (it) { cb.onRegrab(it); }, basta: basta, resultados: resultados };
    Object.assign(x, root.EduSolosCapsulas.rules(x, { m: 42, wMax: 0.2, solta: function (h) { x.carrega(null); x.regrab(h); }, depos: function (c, d) { x.depositada(c, d); }, confere: confere })); Object.assign(x, root.EduSolosPcSolo(x)); Object.assign(x, root.EduSolosPcMolde(x));
    x.session = SYS.sessions([x.pourer, x.bater, x.trab, x.gotas, x.maos, x.bomba]); Object.assign(x, root.EduSolosPcGuia(x));

    // cinco pontos, com dois depois do pico. Enquanto as cápsulas não secam, vale a umidade calculada pela água
    function wDe(p) { const l = p.caps.map(x.wCap); return l.length < NORMA.amostras || l.some(function (w) { return w == null; }) ? null : l.reduce(function (a, w) { return a + w; }, 0) / l.length; }   // média das duas cápsulas
    function provisorio() { return S.pts.map(function (p) { const w = wDe(p); return { p: p, w: w == null ? p.wc : w, rd: CT.rd(p.Mh, sc.CIL.V, w == null ? p.wc : w), certo: w != null }; }); }
    function basta() { return S.pts.length >= Math.floor(sc.CAPS.length / NORMA.amostras) || (S.pts.length >= NORMA.pontos && CT.lados(provisorio().map(function (q) { return [q.w, q.rd]; })).umido >= 2); }
    function resultados() {
      const l = provisorio(), c = l.filter(function (q) { return q.certo; }).map(function (q) { return [q.w, q.rd]; }), aj = c.length >= NORMA.pontos ? CT.ajuste(c) : null, W = c.map(function (q) { return q[0]; });
      const ok = aj && aj.wot >= Math.min.apply(null, W) && aj.wot <= Math.max.apply(null, W); return { pts: l, bons: c, reta: aj, otimo: ok ? { w: Math.round(aj.wot * 1000) / 1000, rd: Math.round(aj.rdmax * 1000) / 1000 } : null, lados: CT.lados(c) };
    }
    function confere() {
      if (S.done || !basta() || x.usadas().length < S.pts.length * NORMA.amostras || x.usadas().some(function (c) { return c.Md == null; })) return; const r = resultados();
      if (r.lados.seco < 2 || r.lados.umido < 2) issue('A curva ficou com ' + r.lados.seco + ' ponto(s) no ramo seco e ' + r.lados.umido + ' no ramo úmido. A norma pede dois de cada lado.'); if (!r.otimo) issue('Os pontos não fecharam uma curva com máximo.');
      if (x.usadas().some(function (c) { return c.estLow > 0.25 || c.estHigh > 0.5; })) issue('Parte da secagem na estufa foi fora de 105 °C a 110 °C.');
      S.done = true; if (r.otimo) S.logs.push('umidade ótima de ' + x.num(r.otimo.w * 100, 1) + ' % e massa específica seca máxima de ' + x.num(r.otimo.rd, 3) + ' g/cm³.'); cb.onCad(); cb.onDone();
    }

    // ---- depois do primeiro ponto: fazer os outros ou ir direto à estufa. Quem pula recebe os pontos que faltam como feitos pela equipe, já secos
    function entrePontos() { return S.pts.length > 0 && !S.done && !basta() && !IT.band.slot && !IT.esp.carga && !S.mol.cams.length && !S.dose === !S.corpo && (!S.corpo || S.corpo.amostras >= NORMA.amostras) && !S.regou && S.pts.every(function (p) { return p.caps.length >= NORMA.amostras && p.caps.every(function (c) { return c.Mu != null && c.com === IT.band; }); }); }
    function pergunta() {
      S.perguntou = true; hud.pergunta({ t: 'Primeiro ponto pronto', texto: 'A curva precisa de cinco pontos, cada um com mais 2 % de água. Os outros quatro repetem o que você acabou de fazer. Se pular, você volta com as cápsulas dos cinco pontos secas, prontas para sair da estufa.', ops: [{ t: 'Fazer os outros pontos' }, { t: 'Pular para a estufa', fn: pular }] });
    }
    function pular() {
      hud.curtain('A equipe faz os outros pontos, e as cápsulas secam…', function () {
        const w0 = S.pts[S.pts.length - 1].w, n0 = S.pts.length; if (S.corpo) { S.solo.md += S.corpo.md; x.tiraCorpo(); } S.dose = false; S.p250 = 0; IT.p250.ref.volume(0);
        const maxPts = Math.floor(sc.CAPS.length / NORMA.amostras);
        let n = n0;
        while (!basta() && n < maxPts) {
          n++;
          const w = w0 + NORMA.passo * (n - n0), Mh = Math.round(x.CS.rd(w, 1) * (1 + w) * sc.CIL.V + [2, -3, 3, -2, 1][n % 5]), p = { n: n, Mt: Mh + S.Mm, Mh: Mh, wc: w, w: w, golpes: [NORMA.golpes, NORMA.golpes, NORMA.golpes], caps: [], equipe: true };
          for (let a = 0; a < NORMA.amostras; a++) { const c = x.livre(), wa = w * (a ? 1.004 : 0.997), ms = 42 / (1 + wa); Object.assign(c, { de: n, ms: ms, mw: ms * wa, Mu: Math.round((c.tare + 42) * 100) / 100 }); p.caps.push(c); } S.pts.push(p); S.aguas.push(Math.round(S.solo.md * NORMA.passo));
        }
        x.prontaNaEstufa(); S.h += 27; S.solo.wc = S.pts[S.pts.length - 1].w; x.mostraSolo(); if (n > n0) S.logs.push((n === n0 + 1 ? 'ponto ' + n + ' feito' : 'pontos ' + (n0 + 1) + ' a ' + n + ' feitos') + ' pela equipe do laboratório.'); cb.onCad();
      });
    }
    function cadAction(a) { if (a !== 'pular') return ''; if (!entrePontos()) return 'Termine o ponto que está fazendo antes.'; pular(); return ''; }

    function resolve(h, tg) {
      const mol = x.noMolde(tg), tray = tg === 'tray' || (tg === 'corpo' && S.corpo && S.corpo.onde === 'tray');
      switch (h.kind) {
        case 'pisseta': return tg === 'p250' ? x.medir(h) : tray ? { label: 'Meça na proveta antes', msg: 'A água de cada ponto se mede na proveta.' } : null;
        case 'proveta250': return tray ? x.juntar(h) : null;
        case 'concha': return tray ? x.naBandeja(h) : mol ? x.porSolo(h) : null;
        case 'soquete': return mol ? x.golpear(h) : tray ? { label: 'Compacte dentro do molde' } : null;
        case 'regua': return x.rasar(h, tg);
        case 'esp': if (h.carga) return x.naBand(tg) ? x.depositar(h, h.carga) : mol || tray ? { label: 'Ponha numa cápsula da bandeja' } : null; return tray ? x.espatulaCorpo(h) : x.naBand(tg) ? { label: 'A espátula está limpa', msg: 'Tire a amostra do centro do corpo de prova.' } : null;
        case 'papel_filtro': return x.porPapel(tg); case 'prato': return x.pratoPara(tg); case 'molde': return x.moldePara(h, tg); case 'colar': return x.colarPara(tg); case 'trava': return x.travaPara(tg); case 'corpo_prova': return x.corpoPara(h, tg);
        case 'capsula': case 'band_cap': return x.resolveCap(h, tg);
      }
      return null;
    }
    const DIZ = { bal: 'Ponha na balança uma cápsula com solo.', des: 'A bandeja quente esfria aqui em cerca de 30 min.' };
    function tap(tg) { if (tg === 'papel') { x.pegaFolha(); return true; } if (tg === 'tray') { x.tocaTray(); return true; } if (tg === 'ext') { x.tocaExt(); return true; } const t = DIZ[tg] || (ST[tg] && ST[tg].info); if (t) hud.toast(t, 'info'); return !!t; }
    function onPick(it) {
      if (it.kind === 'capsula' || it.kind === 'band_cap') return x.pegou(it); if (it === IT.prato) return x.pegaPrato(); if (it === IT.colar) return x.pegaColar(); if (it === IT.trava) return x.pegaTrava(); if (it === IT.mol) return x.pegaMolde();
      if (it === IT.corpo) { if (!S.corpo) return 'Termine de extrair o corpo de prova.'; if (S.corpo.onde === 'tray') return 'O corpo de prova já está na bandeja.'; S.corpo.onde = 'mao'; } return null;
    }
    function advance(dh) { S.h += dh; x.advanceUmi(dh); }
    function reset() {
      Object.assign(S, { h: 0, logs: [], issues: [], done: false, estSP: 105, estT: 105, estH: 0, estOk: 0, solo: { md: NORMA.massa / (1 + WH), w: WH, w0: WH, wc: WH, mist: 1, torrao: 0 }, p250: 0, dose: false, regou: false, vol: 0, papel: null, folha: null, usados: 0, porcas: false, perguntou: false, Mm: null, mol: x.nova(), ext: 0, presa: false, corpo: null, pts: [], aguas: [], });
      Object.keys(IT).forEach(function (k) { IT[k].slot = null; }); x.resetUmi(); x.resetSolo(); x.resetMolde();
    }
    const G = SYS.guide(IT, x.next); reset();
    return {
      reset: reset, getState: function () { return S; }, resolve: resolve, tap: tap, onPick: onPick, advance: advance, rate: function (r) { return IT.band.slot ? r : 12 / 3600; }, session: x.session, timeSugs: x.timeSugsCap,
      tickReal: function (dt) { x.tickUmi(dt); x.pesaG.tick(dt); x.session.tick(dt); x.conj.tick(); if (!S.perguntou && S.pts.length === 1 && !cb.mao().length && !an.isBusy() && entrePontos()) pergunta(); }, isPlaced: function (it) { return !!(!it.g.visible || it.slot || it.com || it === ST.bal.slots[0].it || (it === IT.mol && x.virado())); }, readings: function () { return x.lastR; },
      next: G.next, hintText: G.hintText, guideTarget: G.guideTarget, steps: x.steps, boardSteps: x.boardSteps, issues: function () { return S.issues.slice(); }, infoText: x.infoText, clockInfo: x.clockInfo,
      quente: x.quente, guardaCap: x.guardaCap, pesavel: x.pesavel, estAdjust: x.forno.adjust, setDoor: x.forno.setDoor, wCap: x.wCap, resultados: resultados, acao: x.acao, acaoMol: x.acaoMol, voltaFolha: x.voltaFolha, acaoExt: x.acaoExt, virado: x.virado, usadas: x.usadas, acaoTray: x.acaoTray, cadAction: cadAction, entrePontos: entrePontos, noChao: x.noChao, fundo: x.fundo, noMolde: x.noMolde, comColar: x.comColar, naBase: x.naBase, voltaCorpo: x.voltaCorpo, alvo: x.alvo, altura: x.altura, NORMA: NORMA
    };
  }
  root.EduSolosPcRules = regras;
})(this);
