// Ensaio 6, regras: as balanças. A de 5 kg pesa a amostra e as bandejas secas; a de precisão, as cápsulas de umidade, a porção
// fina e o retido de cada peneira. O que se põe no prato fica lá até a pessoa tirar.
(function (root) {
  'use strict';
  root.EduSolosPenPesagem = function (x) {
    const { sc, an, hud, cb, S, IT, ST, PEN, CAPS, SYS, LT, SOIL, NORMA, G, F, num, pilha, lugar, tem, poe, pos, mostra, falta, issue, nota, regrab, OV } = x;
    const cuba = IT.cuba, fundo = IT.fundo, band = IT.band, lastR = {}, DEC = { bal: 2, balG: 1 };
    let pesando = false, nCap = 0;

    // o visor mostra o que está no prato menos a tara; tirar a peça do prato volta ao zero
    function leitura(k) { const it = ST[k].slots[0].it, m = it ? it.tare + LT.massa(it.lot) : 0; return m - (k === 'bal' ? S.tara : S.taraG); }
    function redonda(k) { const v = leitura(k); return k === 'bal' ? Math.round(v * 100) / 100 : Math.round(v * 2) / 2; }   // 0,01 g e 0,5 g
    const bal = SYS.balance({ read: function (k) { return redonda(k); }, show: function (k) { const m = bal.moving(k), t = num(m && k === 'balG' ? Math.round(bal.disp(k) * 2) / 2 : bal.disp(k), DEC[k]); lastR[k] = t + ' g' + (m ? ' · …' : ST[k].slots[0].it ? ' · ESTÁVEL' : ''); ST[k].tex.userData.paint(t, !m); }, done: function (k, r) { r.fim(redonda(k)); } });
    function noPrato(k, h, fim) { ST[k].slots[0].it = h; h.slot = [k, 0]; an.arcGlide(h, ST[k].pan, [0, 0, 0], 0.4, function () { cb.sound('put', h.snd || h.kind); bal.start(k, { fim: fim }); }); }
    function saiu(k) { if (k === 'bal') S.tara = 0; if (k === 'balG') S.taraG = 0; if (k === 'bal' || k === 'balG') { bal.cancel(k); bal.show(k); } }

    // ---- balança de 5 kg: Mt, com a tara da bacia; Mg e Mf, descontando a bandeja, que já vem pesada
    function anotaMt(v, como) { S.Mt = v; nota('amostra seca ao ar, Mt = ' + num(S.Mt, 1) + ' g (' + como + ').'); }
    function pesaGrande(h) {
      const no = ST.balG.slots[0].it;
      if (no && no.kind === 'saco' && h.kind === 'saco' && tem(h) && S.Mt == null) {
        if (!S.taraG) return { label: 'Zere a balança antes', msg: 'Com a bacia vazia no prato, clique na balança para zerar.' };
        return { label: 'Despejar a amostra na bacia', go: function () { pesando = true; x.passa(h, no, null, function () { regrab(h); bal.start('balG', { fim: function (v) { pesando = false; anotaMt(v, 'bacia zerada na balança'); } }); })(); } };
      }
      if (no) return { label: 'Balança ocupada', msg: 'Tire o que está na balança antes.' };
      if (h.parte && tem(h)) { if (!x.seco(h)) return { label: 'O solo está molhado', msg: 'Seque na estufa antes de pesar.' }; if (h.quente) return { label: 'Ainda está quente', msg: 'Espere uns 30 min fora da estufa: quente, a balança lê errado.' }; }
      return { label: 'Pesar', fit: [ST.balG.pan, [0, 0, 0]], go: function () { noPrato('balG', h, function (v) {
        const k = h.parte === 'G' ? 'Mg' : 'Mf';
        if (h.kind === 'saco') { if (!tem(h)) hud.toast('Bacia vazia: ' + num(v, 1) + ' g. ' + (S.Mt == null ? 'Clique na balança para zerar.' : ''), 'info'); else if (S.Mt == null && h.id === 'passou') anotaMt(v - h.tare, num(v, 1) + ' − ' + num(h.tare, 1) + ' da bacia'); else if (S.Mt == null) hud.toast('Esta bacia não foi pesada vazia. Use a outra, zerada na balança.'); }
        else if (tem(h) && S[k] == null) { S[k] = v - h.tare; nota((k === 'Mg' ? 'grosso' : 'fino') + ' lavado e seco, ' + k + ' = ' + num(S[k], 1) + ' g (' + num(v, 1) + ' − ' + num(h.tare, 1) + ' da bandeja).'); }
      }); } };
    }
    function podeZerarG() { const it = ST.balG.slots[0].it; return !!it && it.kind === 'saco' && !tem(it) && !S.taraG && !bal.moving('balG'); }
    function toqueBalG() {
      if (pesando || bal.moving('balG')) return;
      if (podeZerarG()) { S.taraG = ST.balG.slots[0].it.tare; bal.show('balG'); cb.sound('beep'); hud.toast('Zerada com a bacia. Despeje a amostra nela.', 'ok'); return; }
      hud.toast(S.Mt == null ? 'Ponha a bacia vazia no prato para zerar.' : 'Aqui se pesam a amostra e as bandejas secas.', 'info');
    }

    // ---- cápsulas: um clique para cada uma, com um pouco mais ou um pouco menos de solo
    function encheCap(h, c) {
      return { label: 'Encher a cápsula C-' + c.n, go: function () {
        const pas = x.deSolo(), quer = NORMA.cap + [-1.4, 1.9, 0.3][nCap++ % 3] + (Math.random() - 0.5) * 1.6, t = LT.massa(pas.reserva), q = Math.min(quer, t);
        an.pourTo(h, pos(c), { lot: SOIL.id, dur: 0.5, mid: function () { const l = LT.tira(pas.reserva, q / Math.max(1e-6, t)); l.hig *= 1 + [-0.04, 0.03, 0.015][(c.n - 1) % 3]; poe(c, l);   // cada cápsula dá uma umidade um pouco diferente
          h.load = Math.max(0, h.load - q); h.show(); cb.sound('solo'); }, done: function () { regrab(h); } });
      } };
    }
    // ---- a porção fina: despejar com a concha até a massa pedida, com a cuba no prato
    const pourer = SYS.pourer({ an: an, sc: sc, sound: cb.sound, toast: function (t, k) { hud.toast(t, k); }, onFocus: cb.onFocus, onGauge: cb.onGauge, onEnd: regrab });
    function dosar(h, v) {
      if (pesando) return { label: 'Espere a leitura', msg: 'Espere a balança estabilizar.' };
      const pas = x.deSolo(), bom = NORMA.fino, min = NORMA.finoMin, max = NORMA.finoMax;
      return { label: 'Pôr solo na cuba', go: function () {
        let posta = LT.massa(v.lot); const a = pos(v);
        pourer.open(SYS.scoopPour(an, h, a, SOIL.id, { min: min, max: 145, left: function () { return h.load; }, mais: { de: function () { return LT.massa(pas.lot) > 0.5 ? pos(pas, 4) : null; }, pega: function () { return x.enchida(h); } }, level: function () { return posta; },
          rate: function () { const f = bom - posta; return f > bom * 0.25 ? bom * 0.3 : f > 0 ? bom * (0.04 + f / bom) : bom * 0.05; },
          add: function (q) { const t = LT.massa(pas.reserva), p = LT.tira(pas.reserva, Math.min(1, q / Math.max(1e-6, t))); h.load = Math.max(0, h.load - q); if (h.load < 0.5) h.load = 0; posta += q; poe(v, v.lot ? LT.junta(v.lot, p) : p); h.show(); bal.show('bal'); },
          gauge: function (q) { return SYS.dose(q, min, max, num(q, 0) + ' g', 'A norma pede uns ' + bom + ' g'); },
          ok: function () { pesando = true; bal.start('bal', { fim: function (m) { pesando = false; S.Mu = m; nota('porção para o peneiramento fino, Mu = ' + num(m, 2) + ' g.'); } }); },
          msg: { start: 'Segure o clique para despejar e solte perto de ' + bom + ' g.', below: 'Ainda falta solo. Segure o clique.', over: 'Já tem solo demais.', empty: 'A concha esvaziou. Pegue mais solo.' } })); } };
    }

    // ---- cápsula na balança: úmida e, depois da estufa, seca. Fica no prato até a pessoa tirar
    function pesaCap(c) {
      if (ST.bal.slots[0].it) return { label: 'Balança ocupada', msg: 'Tire o que está na balança antes.' };
      const deEst = band.estH > 0; if (deEst ? c.Md != null : c.Mu != null) return { label: 'Já foi pesada', msg: deEst ? 'A massa seca já está no caderno. Devolva à bandeja.' : 'A massa com solo já está no caderno. Devolva à bandeja.' };
      return { label: 'Pesar', fit: [ST.bal.pan, [0, 0, 0]], go: function () { noPrato('bal', c, function (v) {
        if (deEst) { c.Md = v; if (!OV.pronta(band)) issue('As cápsulas saíram da estufa antes de ' + OV.MIN + ' h entre 105 °C e 110 °C.'); nota('C-' + c.n + ' seca, ' + num(v, 2) + ' g.'); mostraW(); } else { c.Mu = v; nota('C-' + c.n + ' com solo, ' + num(v, 2) + ' g (vazia, ' + num(c.tare, 2) + ' g).'); }
      }); } };
    }
    function wCap(c) { return c.Mu != null && c.Md != null && c.Md - c.tare > 0.01 ? (c.Mu - c.Md) / (c.Md - c.tare) : null; }
    function umidade() { const l = CAPS.map(wCap).filter(function (v) { return v != null; }); return l.length === 3 ? (l[0] + l[1] + l[2]) / 3 : null; }
    function mostraW() { const w = umidade(); if (w != null) { nota('umidade higroscópica, w = ' + num(w * 100, 1) + ' %, média das três.'); x.confere(); } }

    // ---- cuba: no prato, zerada com um clique na balança
    // cheia, ela volta com a mesma tara: só dá para zerar com ela vazia, e quem a tirasse do prato ficaria sem saída
    function poeCuba(h) { return ST.bal.slots[0].it ? { label: 'Balança ocupada' } : { label: 'Pôr na balança', fit: [ST.bal.pan, [0, 0, 0]], go: function () { if (tem(h)) S.tara = h.tare; noPrato('bal', h, function (v) { hud.toast(tem(h) ? 'Cuba de volta, com a tara descontada: ' + num(v, 2) + ' g.' : 'Cuba vazia: ' + num(v, 2) + ' g. Clique na balança para zerar.', 'info'); }); } }; }
    function podeZerar() { return ST.bal.slots[0].it === cuba && !tem(cuba) && !S.tara && !bal.moving('bal'); }
    function toqueBal() {
      if (ocupada() || bal.moving('bal')) return;
      if (podeZerar()) { S.tara = cuba.tare; bal.show('bal'); cb.sound('beep'); hud.toast('Zerada com a cuba.', 'ok'); return; }
      hud.toast(ST.bal.slots[0].it === cuba ? (tem(cuba) ? 'A tara se faz com a cuba vazia.' : 'Já está zerada.') : 'Ponha na balança uma cápsula ou a cuba.', 'info');
    }

    // ---- retidos: uma peneira por vez. Cuba zerada, escova por baixo e por cima, leitura; depois, a cuba se esvazia e zera de novo
    function lista() { return S.parte === 'G' ? G : S.parte === 'F' ? F : []; }
    function feitas(p) { return (p === 'G' ? G : F).filter(function (i) { return S.ret[i] != null; }).length; }
    function retido(h) {
      if (pesando) return { label: 'Espere a leitura' };
      if (falta() > 0.02) return { label: 'Ainda falta peneirar' };
      if (h !== fundo && !tem(h)) return { label: 'Nada retido: anotar zero', go: function () { const a = pos(cuba, 12); an.arcGlide(h, [a[0] + 14, a[1] + 14, a[2]], [0, 0, 0.5], 0.4, function () { anota(h, 0); regrab(h); }); } };
      if (h === fundo && feitas('G') < G.length) return { label: 'Pese as peneiras antes' };
      const curso = S.emCurso === h;
      if (S.descarta || (tem(cuba) && !curso)) return { label: 'Esvazie a cuba antes', msg: 'Descarte o solo da cuba na bacia da amostra e zere de novo.' };
      if (ST.bal.slots[0].it !== cuba) return { label: 'Ponha a cuba na balança', msg: 'Ponha a cuba vazia na balança e zere antes.' };
      if (!S.tara) return { label: 'Zere a balança antes', msg: 'Com a cuba vazia no prato, clique na balança para zerar.' };
      return { label: h === fundo ? 'Despejar o do fundo na cuba' : 'Passar o retido para a cuba', go: function () { if (h === fundo) doFundo(); else escovar(h); } };
    }
    // peneira sem retido, guardada: anota zero
    function anotaVazia(h) { if (h.kind === 'sieve' && S.parte && !tem(h) && !h.com && lista().indexOf(h.i) >= 0 && S.ret[h.i] == null && falta() <= 0.02) anota(h, 0); }
    function le(h) { S.emCurso = null; pesando = true; bal.start('bal', { fim: function (v) { pesando = false; S.descarta = true; anota(h, v); } }); }
    function doFundo() { an.pourTo(fundo, pos(cuba, 3), { lot: SOIL.id, dur: 0.7, mid: function () { const q = fundo.lot; poe(fundo, null); poe(cuba, q); bal.show('bal'); cb.sound('solo'); }, done: function () { regrab(fundo); le(fundo); } }); }
    const esc = SYS.escova({ T: sc.T, an: an, sc: sc, it: IT.escova, sound: cb.sound, lot: SOIL.id, toast: function (t, k) { hud.toast(t, k); }, onFocus: cb.onFocus, onVista: cb.onVista, onGauge: cb.onGauge, onEnd: function (h, fim) { regrab(h); if (fim) le(h); } });
    // primeiro se derrama o retido na cuba, depois se varre a malha. O grão preso, menor que ela, é da peneira seguinte (nota de 4.2.2)
    function escovar(h) {
      const n = seguinte(h), presos = LT.fino(h.lot, h.i); let cima = null;
      esc.open({ h: h, em: pos(cuba, 3), comeca: function () { S.emCurso = h; cima = aosPoucos(h, cuba, null); }, cima: function (f) { cima(f); }, sai: function (fim) { if (!(LT.seca(presos) > 0)) return; const p = fim ? n : h; p.lot = p.lot ? LT.junta(p.lot, presos) : presos; mostra(p); } });
    }
    // a peça logo abaixo na pilha, ou já solta na bancada com solo; se não houver, o fundo
    function seguinte(h) { const l = lista(); for (let k = l.indexOf(h.i) + 1; k < l.length; k++) { const p = PEN[l[k]]; if (p.com === fundo || (tem(p) && sc.posOf(p)[2] < sc.Z + 10)) return p; } return fundo; }
    // passa o solo de uma peça a outra conforme a escova anda; parte já separada (os finos presos) ou, sem ela, tudo o que há na peça
    function aosPoucos(de, para, parte) {
      let foi = 0; const l = parte || de.lot;
      return function (f) { if (f <= foi) return; const q = LT.tira(l, f >= 1 ? 1 : (f - foi) / (1 - foi)); foi = f; para.lot = para.lot ? LT.junta(para.lot, q) : q; mostra(para); if (!parte) { if (f >= 1) poe(de, null); else mostra(de); } if (para === cuba) bal.show('bal'); };
    }
    function anota(h, v) {
      if (h === fundo) { S.fundoG = v; S.somaG = G.reduce(function (a, i) { return a + S.ret[i]; }, v); S.logs.push('fundo do peneiramento grosso, ' + num(v, 2) + ' g. Soma, ' + num(S.somaG, 2) + ' g; Mg era ' + num(S.Mg, 1) + ' g.'); hud.toast('A soma, ' + num(S.somaG, 1) + ' g, confere com Mg.', 'ok'); S.parte = null; cb.onCad(); x.confere(); return; }
      S.ret[h.i] = v; nota('retido em ' + sc.NOME[h.i] + ' mm, ' + num(v, 2) + ' g.');
      if (S.parte === 'F' && feitas('F') === F.length) { x.confere(); if (!S.done) { S.parte = null; cb.onCad(); } }
    }
    // o solo já pesado vai para a bacia da amostra (ou para a lixeira)
    function descarta(h, t) { const a = t ? pos(t) : [ST.lixo.anchor[0], ST.lixo.anchor[1], 56]; return { label: 'Descartar o solo pesado', go: function () { an.pourTo(h, a, { lot: SOIL.id, dur: 0.6, mid: function () { const l = h.lot; poe(h, null); if (t) poe(t, t.lot ? LT.junta(t.lot, l) : l); cb.sound('solo'); }, done: function () { S.descarta = false; regrab(h); } }); } }; }
    function ocupada() { return pesando; }

    // a conta da norma usa o retido acumulado, da maior abertura para a menor
    function acumula(l) { let s = 0; return l.map(function (i) { return S.ret[i] == null || s == null ? s = null : s += S.ret[i]; }); }
    function resultados() {
      const w = umidade(), g = acumula(G), f = acumula(F), nulo = function (v) { return v == null; }; if (S.Mt == null || S.Mg == null || w == null || g.some(nulo)) return null;
      const fina = S.Mu != null && !f.some(nulo); return Object.assign({ fina: fina, w: w }, LT.curva(S.Mt, S.Mg, S.Mu || 1, w, g, fina ? f : []));
    }
    return { lastR: lastR, pourer: pourer, esc: esc, bal: bal, tickPes: bal.tick, resetPes: function () { pesando = false; nCap = 0; bal.cancel(); S.tara = S.taraG = 0; S.somaG = S.fundoG = null; bal.show('bal'); bal.show('balG'); }, saiu: saiu, pesaGrande: pesaGrande, encheCap: encheCap, dosar: dosar, pesaCap: pesaCap, wCap: wCap, umidade: umidade,
      poeCuba: poeCuba, podeZerar: podeZerar, toqueBal: toqueBal, podeZerarG: podeZerarG, toqueBalG: toqueBalG, retido: retido, anotaVazia: anotaVazia, descarta: descarta, feitas: feitas, ocupada: ocupada, acumula: acumula, resultados: resultados };
  };
})(this);
