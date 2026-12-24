// Ensaio 6, regras: as balanças. A de 5 kg pesa a amostra e o grosso lavado; a de precisão, as cápsulas de umidade, a porção fina
// e os retidos, que se somam na cuba (a norma anota as massas retidas acumuladas).
(function (root) {
  'use strict';
  root.EduSolosPenPesagem = function (x) {
    const { sc, an, hud, cb, S, IT, ST, PEN, CAPS, SYS, LT, SOIL, NORMA, G, F, num, pilha, lugar, tem, poe, pos, mostra, falta, issue, nota, regrab } = x;
    const cuba = IT.cuba, fundo = IT.fundo, band = IT.band, lastR = {}, DEC = { bal: 2, balG: 1 };
    let auto = false, pesando = false;

    // o visor mostra o que está no prato menos a tara; tirar a peça do prato volta ao zero
    function leitura(k) { const it = ST[k].slots[0].it, m = it ? it.tare + LT.massa(it.lot) : 0; return k === 'bal' ? m - S.tara : m; }
    function redonda(k) { const v = leitura(k); return k === 'bal' ? Math.round(v * 100) / 100 : Math.round(v * 2) / 2; }   // 0,01 g e 0,5 g
    const bal = SYS.balance({ read: function (k) { return redonda(k); }, show: function (k) { const m = bal.moving(k), t = num(m && k === 'balG' ? Math.round(bal.disp(k) * 2) / 2 : bal.disp(k), DEC[k]); lastR[k] = t + ' g' + (m ? ' · …' : ST[k].slots[0].it ? ' · ESTÁVEL' : ''); ST[k].tex.userData.paint(t, !m); }, done: function (k, r) { r.fim(redonda(k)); } });
    function noPrato(k, h, fim) { ST[k].slots[0].it = h; h.slot = [k, 0]; an.arcGlide(h, ST[k].pan, [0, 0, 0], 0.4, function () { cb.sound('put', h.snd || h.kind); bal.start(k, { fim: fim }); }); }
    function saiu(k) { if (k === 'bal') S.tara = 0; if (k === 'bal' || k === 'balG') { bal.cancel(k); bal.show(k); } }

    // ---- balança de 5 kg: Mt e Mg
    function pesaGrande(h) {
      if (ST.balG.slots[0].it) return { label: 'Balança ocupada', msg: 'Tire o que está na balança antes.' };
      if (h.parte === 'F') return { label: 'Este não se pesa agora', msg: 'O fino entra na conta pela porção (Mu), já pesada.' };
      if (h.parte === 'G' && tem(h)) { if (!x.seco(h)) return { label: 'O solo está molhado', msg: 'Seque na estufa antes de pesar.' }; if (h.quente) return { label: 'Ainda está quente', msg: 'Espere uns 30 min fora da estufa: quente, a balança lê errado.' }; }
      return { label: 'Pesar', fit: [ST.balG.pan, [0, 0, 0]], go: function () { noPrato('balG', h, function (v) {
        if (h === IT.amostra && S.Mt == null && tem(h)) { S.Mt = v - h.tare; nota('amostra seca ao ar, Mt = ' + num(S.Mt, 1) + ' g (' + num(v, 1) + ' − ' + num(h.tare, 1) + ' da bacia).'); }
        else if (h.parte === 'G' && S.Mg == null && tem(h)) { S.Mg = v - h.tare; nota('grosso lavado e seco, Mg = ' + num(S.Mg, 1) + ' g (' + num(v, 1) + ' − ' + num(h.tare, 1) + ' da bandeja).'); }
      }); } };
    }

    // ---- despejar com a concha até a massa pedida, na cápsula (na bandeja) ou na cuba (no prato)
    const pourer = SYS.pourer({ an: an, sc: sc, sound: cb.sound, toast: function (t, k) { hud.toast(t, k); }, onFocus: cb.onFocus, onGauge: cb.onGauge, onEnd: regrab });
    function dosar(h, v) {
      const pas = IT.passou, naCuba = v === cuba, bom = naCuba ? NORMA.fino : NORMA.cap, min = naCuba ? NORMA.finoMin : NORMA.capMin, max = naCuba ? NORMA.finoMax : NORMA.capMax;
      return { label: naCuba ? 'Pôr solo na cuba' : 'Encher a cápsula C-' + v.n, go: function () {
        let posta = LT.massa(v.lot); const a = pos(v);
        pourer.open(SYS.scoopPour(an, h, a, SOIL.id, { min: min, max: naCuba ? 160 : 48, left: function () { return h.load; }, level: function () { return posta; },
          rate: function () { const f = bom - posta; return f > bom * 0.25 ? bom * 0.3 : f > 0 ? bom * (0.04 + f / bom) : bom * 0.05; },
          add: function (q) { const t = LT.massa(pas.reserva), p = LT.tira(pas.reserva, Math.min(1, q / Math.max(1e-6, t))); h.load = Math.max(0, h.load - q); if (h.load < 0.5) h.load = 0; posta += q; poe(v, v.lot ? LT.junta(v.lot, p) : p); h.show(); if (naCuba) bal.show('bal'); },
          gauge: function (q) { return SYS.dose(q, min, max, (naCuba ? '' : 'uns ') + num(q, 0) + ' g', naCuba ? 'A norma pede uns ' + bom + ' g' : 'Uns ' + bom + ' g em cada cápsula'); },
          ok: function () { if (naCuba) bal.start('bal', { fim: function (m) { S.Mu = m; mostra(PEN[12]); nota('porção para o peneiramento fino, Mu = ' + num(m, 2) + ' g.'); } }); else hud.toast('Pese a cápsula C-' + v.n + '.', 'info'); },
          msg: { start: 'Segure o clique para despejar e solte perto de ' + bom + ' g.', below: 'Ainda falta solo. Segure o clique.', over: 'Já tem solo demais.', empty: 'A concha esvaziou. Pegue mais solo.' } })); } };
    }

    // ---- cápsulas: úmida, e seca depois da estufa. A cápsula volta sozinha para a bandeja
    function pesaCap(c) {
      if (ST.bal.slots[0].it) return { label: 'Balança ocupada', msg: 'Tire a cuba da balança antes.' };
      const deEst = band.estH > 0; if (deEst ? c.Md != null : c.Mu != null) return { label: 'Já foi pesada', msg: deEst ? 'A massa seca já está no caderno.' : 'A massa úmida já está no caderno. Leve à estufa.' };
      return { label: 'Pesar', fit: [ST.bal.pan, [0, 0, 0]], go: function () { pesando = true; noPrato('bal', c, function (v) {
        if (deEst) { c.Md = v; if (band.estOk < NORMA.estufa) issue('As cápsulas saíram da estufa antes de ' + NORMA.estufa + ' h entre 105 °C e 110 °C.'); nota('C-' + c.n + ' seca, ' + num(v, 2) + ' g.'); } else { c.Mu = v; nota('C-' + c.n + ' com solo, ' + num(v, 2) + ' g (vazia, ' + num(c.tare, 2) + ' g).'); }
        an.anim(0.5, function () {}, function () { ST.bal.slots[0].it = null; c.slot = null; saiu('bal'); lugar.guarda(c, function () { pesando = false; if (deEst) mostraW(); }); });
      }); } };
    }
    function wCap(c) { return c.Mu != null && c.Md != null && c.Md - c.tare > 0.01 ? (c.Mu - c.Md) / (c.Md - c.tare) : null; }
    function umidade() { const l = CAPS.map(wCap).filter(function (v) { return v != null; }); return l.length === 3 ? (l[0] + l[1] + l[2]) / 3 : null; }
    function mostraW() { const w = umidade(); if (w != null) nota('umidade higroscópica, w = ' + num(w * 100, 1) + ' %, média das três.'); }

    // ---- cuba: no prato, zerada com um clique na balança
    // cheia, ela volta com a mesma tara: só dá para zerar com ela vazia, e quem a tirasse do prato ficaria sem saída
    function poeCuba(h) { return ST.bal.slots[0].it ? { label: 'Balança ocupada' } : { label: 'Pôr na balança', fit: [ST.bal.pan, [0, 0, 0]], go: function () { if (tem(h)) S.tara = h.tare; noPrato('bal', h, function (v) { hud.toast(tem(h) ? 'Cuba de volta, com a tara descontada: ' + num(v, 2) + ' g.' : 'Cuba vazia: ' + num(v, 2) + ' g. Clique na balança para zerar.', 'info'); }); } }; }
    function podeZerar() { return ST.bal.slots[0].it === cuba && !tem(cuba) && !S.tara && !bal.moving('bal'); }
    function toqueBal() {
      if (ocupada() || bal.moving('bal')) return;
      if (podeAuto()) { proximo(); return; }
      if (podeZerar()) { S.tara = cuba.tare; bal.show('bal'); cb.sound('beep'); hud.toast('Zerada com a cuba.', 'ok'); return; }
      hud.toast(ST.bal.slots[0].it === cuba ? (tem(cuba) ? 'A tara se faz com a cuba vazia.' : 'Já está zerada.') : 'Ponha na balança uma cápsula ou a cuba.', 'info');
    }

    // ---- retidos: cada peneira despeja na mesma cuba, da maior abertura para a menor, e o visor já dá o acumulado
    function lista() { return S.parte === 'G' ? G : S.parte === 'F' ? F : []; }
    function somaRetido(h) {
      const l = lista(), vez = l.filter(function (i) { return S.ret[i] == null; })[0];
      if (pesando) return { label: 'Espere a leitura' };
      if (ST.bal.slots[0].it !== cuba) return { label: 'Ponha a cuba na balança', msg: 'Ponha a cuba vazia na balança e zere antes.' };
      if (!S.tara) return { label: 'Zere a balança antes', msg: 'Com a cuba vazia no prato, clique na balança para zerar.' };
      if (S.descarta) return { label: 'Descarte o solo da cuba antes', msg: 'A cuba ainda tem o solo já pesado. Descarte na lixeira antes.' };
      if (falta() > 0.02) return { label: 'Ainda falta peneirar' };
      if (h !== fundo && h.i !== vez) return { label: 'A vez é da de ' + sc.NOME[vez] + ' mm', msg: 'Os retidos se somam da maior abertura para a menor. Agora é a de ' + sc.NOME[vez] + ' mm.' };
      if (h === fundo && vez != null) return { label: 'Pese as peneiras antes' };
      return { label: h === fundo ? 'Somar o que ficou no fundo' : tem(h) ? 'Somar o retido na cuba' : 'Nada retido: conferir', go: function () { despeja(h); } };
    }
    function despeja(h) {
      pesando = true; const a = pos(cuba, 3), k = auto ? 0.6 : 1, le = function () { volta(h); if (!auto) esc.guarda(); bal.start('bal', { fim: function (v) { anota(h, v); pesando = false; if (auto) proximo(); else esc.guarda(); } }); };
      if (!tem(h)) { an.arcGlide(h, [a[0], a[1], a[2] + 8], [0, 0, 0], auto ? 0.25 : 0.4, le); return; }
      if (h === fundo) { an.pourTo(h, a, { lot: SOIL.id, dur: k * 0.7, mid: function () { const q = h.lot; poe(h, null); poe(cuba, cuba.lot ? LT.junta(cuba.lot, q) : q); cb.sound('solo'); }, done: le }); return; }
      // por baixo da malha sai o grão preso, que é da peneira seguinte; por cima, o retido, que vai para a cuba (nota de 4.2.2)
      const n = seguinte(h), fino = LT.fino(h.lot, h.i); esc.embaixo(h, pos(n, n.lip), k, aosPoucos(h, n, fino), function () { if (!S.avisou && !auto) { S.avisou = true; hud.toast('O que estava preso embaixo da malha foi para ' + (n === fundo ? 'o fundo.' : 'a de ' + sc.NOME[n.i] + ' mm.'), 'info'); } esc.emcima(h, a, k, aosPoucos(h, cuba, null), le); });
    }
    const esc = SYS.escova({ T: sc.T, an: an, sc: sc, it: IT.escova, sound: cb.sound, lot: SOIL.id });
    // a peça logo abaixo na pilha, ou já solta na bancada com solo; se não houver, o fundo
    function seguinte(h) { const l = lista(); for (let k = l.indexOf(h.i) + 1; k < l.length; k++) { const p = PEN[l[k]]; if (p.com || (tem(p) && sc.posOf(p)[2] < sc.Z + 10)) return p; } return fundo; }
    // passa o solo de uma peça a outra conforme a escova anda; parte já separada (os finos presos) ou, sem ela, tudo o que há na peça
    function aosPoucos(de, para, parte) {
      let foi = 0; const l = parte || de.lot;
      return function (f) { if (f <= foi) return; const q = LT.tira(l, f >= 1 ? 1 : (f - foi) / (1 - foi)); foi = f; para.lot = para.lot ? LT.junta(para.lot, q) : q; mostra(para); if (!parte) { if (f >= 1) poe(de, null); else mostra(de); } if (para === cuba) bal.show('bal'); };
    }
    function volta(h) { const c = h === fundo ? sc.MONTA : h.home0; an.glide(h, c, [0, 0, 0], auto ? 0.35 : 0.5, function () { cb.sound('put', h.kind); }); }
    function anota(h, v) {
      if (h === fundo) { S.somaG = v; S.logs.push('soma do peneiramento grosso com o fundo, ' + num(v, 2) + ' g; Mg era ' + num(S.Mg, 1) + ' g.'); hud.toast('A soma, ' + num(v, 1) + ' g, confere com Mg. Descarte o solo da cuba na lixeira.', 'ok'); fimParte(); return; }
      S.ret[h.i] = v; S.logs.push('retido acumulado até ' + sc.NOME[h.i] + ' mm, ' + num(v, 2) + ' g.'); if (!auto) hud.toast('Anotado: ' + num(v, 2) + ' g acumulados até ' + sc.NOME[h.i] + ' mm.', 'ok'); cb.onCad();
      if (S.parte === 'F' && h.i === 12) { fimParte(); x.confere(); }
    }
    function fimParte() { auto = false; esc.guarda(); if (S.parte === 'G') S.parte = null; S.descarta = true; cb.onCad(); }
    function descarta(h) { const a = ST.lixo.anchor; return { label: 'Descartar o solo pesado', go: function () { an.pourTo(h, [a[0], a[1], 56], { lot: SOIL.id, dur: 0.6, mid: function () { poe(h, null); cb.sound('solo'); }, done: function () { S.descarta = false; regrab(h); } }); } }; }
    // depois de dois retidos à mão, um clique na balança soma os outros
    function soltas() { return lista().filter(function (i) { return S.ret[i] == null && !PEN[i].com; }).map(function (i) { return PEN[i]; }); }
    function feitas(p) { return (p === 'G' ? G : F).filter(function (i) { return S.ret[i] != null; }).length; }
    function podeAuto() { return !!S.parte && !S.descarta && !auto && !pesando && !!S.tara && ST.bal.slots[0].it === cuba && !x.temTampa() && !fundo.slot && feitas(S.parte) >= 2 && falta() < 0.02; }
    function proximo() {
      const vez = lista().filter(function (i) { return S.ret[i] == null; })[0], h = vez != null ? PEN[vez] : S.parte === 'G' ? fundo : null; if (!h) { auto = false; return; }
      auto = true; if (h.com) pilha.tira(h); despeja(h);
    }
    function ocupada() { return auto || pesando; }

    function resultados() {
      const w = umidade(), g = G.map(function (i) { return S.ret[i]; }), f = F.map(function (i) { return S.ret[i]; }), nulo = function (v) { return v == null; }; if (S.Mt == null || S.Mg == null || w == null || g.some(nulo)) return null;
      const fina = S.Mu != null && !f.some(nulo); return Object.assign({ fina: fina, w: w }, LT.curva(S.Mt, S.Mg, S.Mu || 1, w, g, fina ? f : []));
    }
    return { lastR: lastR, pourer: pourer, bal: bal, tickPes: bal.tick, resetPes: function () { auto = pesando = false; bal.cancel(); S.tara = 0; S.somaG = null; bal.show('bal'); bal.show('balG'); }, saiu: saiu, pesaGrande: pesaGrande, dosar: dosar, pesaCap: pesaCap, wCap: wCap, umidade: umidade, poeCuba: poeCuba, podeZerar: podeZerar, toqueBal: toqueBal, somaRetido: somaRetido, descarta: descarta, soltas: soltas, feitas: feitas, podeAuto: podeAuto, ocupada: ocupada, pesandoTudo: function () { return auto; }, resultados: resultados };
  };
})(this);
