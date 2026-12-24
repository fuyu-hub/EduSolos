// Ensaio 5, regras: a dica, as etapas, as fichas das peças e o relógio.
(function (root) {
  'use strict';
  root.EduSolosLimGuia = function (x) {
    const { sc, S, IT, ST, SYS, LP, num } = x;
    const CAPS = sc.CAPS, band = IT.band, esp = IT.esp, NLL = 5, NLP = 3;
    function n(f) { return CAPS.filter(f).length; }
    function nLP() { const r = x.resultados(); return r.lp.length >= NLP && r.LP == null ? NLP + r.lp.length - 2 : NLP; }   // valores longe da média pedem mais um

    // preparar uma das porções: água, depois mistura. null quando está pronta
    function preparo(l) {
      const id = 'porc' + l[1], e = x.estado(l), p = S.porc[l];
      if (e.z === 'alto') return ['A pasta do ' + l + ' passou do ponto. Clique na lixeira para descartar.', null, 'lixo'];
      if (x.vazia(l)) return IT.concha.load ? ['Ponha o solo seco na cápsula do ' + l + '.', 'concha', id] : ['Com a concha, pegue solo seco na bacia.', 'concha', 'bacia'];
      if (!e.serve) return [p.primeira ? 'Com a pisseta, junte água ao solo seco do ' + l + ' até a borda ficar verde.' : l === 'LL' ? 'Com a pisseta, junte mais água à pasta do LL: o próximo ponto pede uns ' + x.alvo() + ' golpes.' : 'Com a pisseta, junte mais um pouco de água à pasta do LP.', 'pisseta', id];
      return p.mexido ? null : ['Com a espátula, misture a pasta do ' + l + '.', 'esp', id];
    }
    function passoLL(held) {
      const c = esp.carga, id = x.APS.filter(function (k) { return ST[k].sol; })[0], s = id && ST[id].sol;
      if (c && c.de === 'pasta') { const v = x.APS.filter(function (k) { return !ST[k].sol; }); return v.length ? ['Leve a pasta à concha de um dos aparelhos.', 'esp', v[0], v.slice(1)] : ['Devolva a pasta à cápsula do LL.', 'esp', 'porcL']; }
      if (!s) return preparo('LL') || ['Com a espátula, pegue uma porção da pasta do LL.', 'esp', 'porcL'];
      if (!x.aberta(s)) return ['Com o cinzel, clique no aparelho e puxe para baixo, uma vez.', 'cinzel', id];
      if (!s.fim && s.n > 60) return ['A pasta está seca demais. Limpe a concha com a espátula.', 'esp', id];
      if (!s.fim) return [ST[id].motor ? 'Com a mão vazia, clique no aparelho elétrico e desligue quando fechar 13 mm.' : 'Com a mão vazia, clique no aparelho e golpeie até fechar 13 mm.', null, id];
      return s.colhido ? ['Devolva o resto da pasta à cápsula do LL e limpe a concha.', 'esp', id] : ['Com a espátula, tire solo de junto da ranhura que fechou.', 'esp', id];
    }
    function passoLP(held) {
      if (held && held.kind === 'bola') return held.st.quebrou && held.st.cedo ? ['Devolva os pedaços à cápsula do LP e junte água.', 'bola', 'porcP'] : ['Role a bolinha na placa de vidro até quebrar com 3 mm.', 'bola', 'vidro'];
      return preparo('LP') || (x.semPasta() ? ['Junte um pouco de água à pasta do LP.', 'pisseta', 'porcP'] : ['Com a mão vazia, clique na cápsula do LP para fazer uma bolinha de uns 10 g.', null, 'porcP']);
    }
    // o próximo passo: [dica, peça a pegar, onde usar]
    function next(held, spot) {
      if (S.done) return ['Ensaio concluído. Esc abre o menu para sair ou refazer.', null, null];
      if (x.session.active()) return ['Esc ou botão direito volta.', null, null];
      if (x.bal.moving('bal')) return ['Espere a balança estabilizar.', null, null];
      if (esp.carga && esp.carga.de === 'LL') return ['Ponha o solo numa cápsula da bandeja.', 'esp', 'band'];
      if (held && held.kind === 'bola' && held.st && held.st.quebrou && !held.st.cedo) return ['Ponha os pedaços numa cápsula da bandeja.', 'bola', 'band'];
      const volta = x.solta(); if (volta) return ['Devolva a cápsula C-' + volta.n + ' à bandeja.', volta.id, 'band'];
      const est = band.slot && band.slot[0], us = x.usadas(), um = held && held.kind === 'capsula' ? held : us.filter(function (c) { return c.Mu == null; })[0];
      if (um && um.Mu == null) return ['Pese a cápsula C-' + um.n + ' com o solo úmido.', um.id, 'bal'];
      const suja = !!esp.carga || x.APS.some(function (k) { return ST[k].sol && ST[k].sol.colhido; });
      const ll = n(function (c) { return c.de === 'LL'; }), lp = n(function (c) { return c.de === 'LP'; }), faltaLP = lp < nLP();
      if (!est && !band.hot && !x.faltaSeca().length) {
        // no trecho da placa, a dica é do LP; no resto, o LL vem primeiro
        if (held && held.kind === 'bola') return passoLP(held);
        if (suja && spot !== 2) return passoLL(held);
        if (faltaLP && (ll >= NLL || spot === 2)) return passoLP(held);
        if (ll < NLL || suja) return passoLL(held);
      }
      // estufa, dessecador e pesagem seca
      const secar = us.some(function (c) { return !root.EduSolosOven.pronta(c, est === 'est') && c.Md == null; });
      if (secar) {
        if (!x.forno.naFaixa()) return ['Ajuste a estufa para 105 °C a 110 °C nos botões + e −.', null, 'est'];
        if (est !== 'est') return ST.est.open ? ['Leve a bandeja de cápsulas à estufa.', 'band', 'est'] : ['Clique na estufa para abrir a porta.', null, 'est'];
        return ST.est.open ? ['Feche a porta da estufa.', null, 'porta'] : ['Passe o tempo (R) até completar 24 h na estufa.', null, null];
      }
      if (est === 'est') return ST.est.open ? ['Com as luvas, leve a bandeja ao dessecador.', 'band', 'des'] : ['Clique na estufa para abrir a porta.', null, 'est'];
      if (band.hot) return est === 'des' ? ['Passe uns 30 min (R) para as cápsulas esfriarem.', null, null] : ['Leve a bandeja ao dessecador para esfriar.', 'band', 'des'];
      if (est === 'des') return ['Traga a bandeja de volta à bancada, perto da balança.', 'band', null];
      const f = held && held.kind === 'capsula' ? held : x.faltaSeca()[0];
      if (f) return ['Pese a cápsula C-' + f.n + ' seca.', f.id, 'bal'];
      return ['Confira os resultados no caderno (C).', null, 'caderno'];
    }
    function steps() {
      const r = x.resultados();
      return SYS.steps([
        ['Juntar água e misturar a pasta do LL (15 min a 30 min)', S.porc.LL.primeira && !x.pontos() ? 0 : 1, 1],
        ['Fechar a ranhura em cinco umidades, de 35 a 15 golpes', Math.min(NLL, n(function (c) { return c.de === 'LL'; })), NLL],
        ['Juntar água e misturar a pasta do LP', S.porc.LP.primeira && !n(function (c) { return c.de === 'LP'; }) ? 0 : 1, 1],
        ['Quebrar o cilindro de solo com 3 mm', Math.min(NLP, n(function (c) { return c.de === 'LP'; })), NLP],
        ['Deixar as cápsulas 24 h na estufa', x.usadas().length >= 8 && x.usadas().every(function (c) { return root.EduSolosOven.pronta(c, band.slot && band.slot[0] === 'est'); }) ? 1 : 0, 1],
        ['Esfriar e pesar as cápsulas secas', Math.min(8, n(function (c) { return c.Md != null; })), 8],
        ['Achar LL, LP e IP no caderno', r.IP != null ? 1 : 0, 1]
      ]);
    }
    function boardSteps() { const s = steps(), d = function (a, b) { return { done: s[a].done && s[b == null ? a : b].done }; }; return [d(0), d(1), d(1), d(3), d(4, 5), d(6)]; }
    function conchaTxt(st) { const s = st.sol; return !s ? 'Concha vazia. Leve a pasta com a espátula.' : s.fim ? 'A ranhura fechou com ' + s.N + ' golpes.' : x.aberta(s) ? 'Ranhura aberta. Golpeie com a mão vazia.' : 'Pasta lisa. Abra a ranhura com o cinzel.'; }
    function infoText(id) {
      const it = IT[id], st = ST[id];
      if (st) return [st.name, id === 'porcL' || id === 'porcP' ? x.estado(st.lim).t + '.' : x.APS.indexOf(id) >= 0 ? conchaTxt(st) : st.info || ''];
      switch (it.kind) {
        case 'pisseta': return ['Pisseta', 'Água destilada para as duas cápsulas de porcelana.'];
        case 'esp': return ['Espátula', !it.carga ? 'Mistura a pasta, leva à concha e espalha.' : it.carga.de === 'LL' ? 'Com solo do ponto de ' + it.carga.N + ' golpes. Ponha numa cápsula.' : 'Com uma porção de pasta. Leve à concha.'];
        case 'concha': return ['Concha', it.load ? 'Com solo seco. Ponha numa cápsula vazia ou devolva à bacia.' : 'Leva solo seco da bacia a uma cápsula vazia.'];
        case 'cinzel': return ['Cinzel', 'Abre a ranhura. Clique no aparelho com a pasta já lisa.'];
        case 'bola': return [it.name, it.st && it.st.quebrou ? (it.st.cedo ? 'Quebrou antes da hora. Devolva à cápsula do LP.' : 'Ponha numa cápsula da bandeja.') : 'Uns 10 g. Role na placa de vidro.'];
        case 'band_cap': return [it.name, (it.hot ? 'Quente: use as luvas térmicas. ' : '') + x.usadas().length + ' de 10 cápsulas com solo.'];
        case 'capsula': return [it.name, 'Vazia: ' + num(it.tare, 2) + ' g.' + (it.de ? (it.de === 'LL' ? ' Ponto de ' + it.N + ' golpes.' : ' Limite de plasticidade.') : '') + (it.Mu != null ? ' Úmida: ' + num(it.Mu, 2) + ' g.' : '')];
      }
      return [it.name, ''];
    }
    function hm(h) { const t = Math.round(h * 60); return Math.floor(t / 60) + ' h ' + String(t % 60).padStart(2, '0') + ' min'; }
    function clockInfo() {
      const rows = [];
      if (band.slot && band.slot[0] === 'est') rows.push(['Estufa ' + Math.round(S.estSP) + ' °C', hm(S.estOk) + (ST.est.open ? ' (aberta)' : ''), x.forno.naFaixa() ? 'est-ok' : 'est-warn']);
      if (band.slot && band.slot[0] === 'des' && band.hot) rows.push(['Dessecador', hm(band.coolH || 0) + ' de 30 min']);
      return { h: S.h, rows: rows };
    }
    function timeSugs() {
      const out = [];
      if (band.slot && band.slot[0] === 'est' && !ST.est.open && S.estOk < 24) out.push(['Até 24 h na estufa', 24.05 - S.estOk]);
      if (band.slot && band.slot[0] === 'des' && band.hot) out.push(['Até as cápsulas esfriarem', 0.5]);
      return out;
    }
    return { next: next, steps: steps, boardSteps: boardSteps, infoText: infoText, clockInfo: clockInfo, timeSugs: timeSugs };
  };
})(this);
