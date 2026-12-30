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
      if (!e.serve) return [p.primeira ? 'Com a pisseta, junte água ao solo seco do ' + l + '.' : l === 'LL' ? 'Com a pisseta, junte mais água à pasta do LL: o próximo ponto pede uns ' + x.alvo() + ' golpes.' : 'Com a pisseta, junte mais um pouco de água à pasta do LP.', 'pisseta', id];
      return p.mexido ? null : ['Com a espátula, misture a pasta do ' + l + '.', 'esp', id];
    }
    function passoLL(held) {
      const c = esp.carga, id = x.APS.filter(function (k) { return ST[k].sol; })[0], s = id && ST[id].sol;
      if (c && c.de === 'pasta') { const v = x.APS.filter(function (k) { return !ST[k].sol; }); return v.length ? ['Leve a pasta à concha de um dos aparelhos.', 'esp', v[0], v.slice(1)] : ['Devolva a pasta à cápsula do LL.', 'esp', 'porcL']; }
      if (!s) return preparo('LL') || ['Com a espátula, pegue uma porção da pasta do LL.', 'esp', 'porcL'];
      if (!x.aberta(s)) return ['Com o cinzel, clique no aparelho e puxe para baixo, uma vez.', 'cinzel', id];
      if (!s.fim && (s.estourou || s.n >= 60)) return [s.estourou === 'excesso' ? 'Os golpes passaram demais. Limpe a concha com a espátula e repita.' : 'A pasta está seca demais. Limpe a concha com a espátula.', 'esp', id];
      if (!s.fim) return [ST[id].motor ? 'Com a mão vazia, clique no aparelho elétrico e desligue quando fechar 13 mm.' : 'Com a mão vazia, clique no aparelho e golpeie até fechar 13 mm.', null, id];
      return s.colhido ? ['Devolva o resto da pasta à cápsula do LL e limpe a concha.', 'esp', id] : ['Com a espátula, tire solo de junto da ranhura que fechou.', 'esp', id];
    }
    function passoLP(held) {
      if (held && held.kind === 'bola') return held.st.quebrou && held.st.cedo ? ['Devolva os pedaços à cápsula do LP e junte água.', 'bola', 'porcP'] : ['Role a bolinha na placa de vidro até quebrar com 3 mm.', 'bola', 'vidro'];
      return preparo('LP') || (x.semPasta() ? ['Junte um pouco de água à pasta do LP.', 'pisseta', 'porcP'] : ['Com a mão vazia, clique na cápsula do LP para fazer uma bolinha de uns 10 g.', null, 'porcP']);
    }
    const quais = SYS.metodos([
      { k: 'LL', pecas: ['cinzel'], marca: function () { const p = S.porc.LL; return [p.posta > 0, p.mexido, p.primeira, !!esp.carga, x.APS.map(function (k) { const s = ST[k].sol; return s ? [s.passo, s.fim, s.colhido] : 0; }), n(function (c) { return c.de === 'LL'; })]; }, feito: function () { return n(function (c) { return c.de === 'LL'; }) >= NLL && !suja(); } },
      { k: 'LP', pecas: ['bola'], marca: function () { const p = S.porc.LP; return [p.posta > 0, p.mexido, p.primeira, !!IT.bola.st, n(function (c) { return c.de === 'LP'; })]; }, feito: function () { return n(function (c) { return c.de === 'LP'; }) >= nLP(); } }
    ]);
    function suja() { return !!esp.carga || x.APS.some(function (k) { return ST[k].sol && ST[k].sol.colhido; }); }
    // o próximo passo: [dica, peça a pegar, onde usar]
    function next(held, spot) {
      if (S.done) return ['Ensaio concluído. Esc abre o menu para sair ou refazer.', null, null];
      if (x.session.active()) return ['Esc ou botão direito volta.', null, null];
      if (x.bal.moving('bal')) return ['Espere a balança estabilizar.', null, null];
      if (esp.carga && esp.carga.de === 'LL') return ['Ponha o solo numa cápsula da bandeja.', 'esp', 'band'];
      if (held && held.kind === 'bola' && held.st && held.st.quebrou && !held.st.cedo) return ['Ponha os pedaços numa cápsula da bandeja.', 'bola', 'band'];
      const est = band.slot && band.slot[0], um = x.umida(held); if (um) return um;
      if (!est && !band.hot && !x.faltaSeca().length) {
        // LL e LP podem andar juntos: a dica segue o último em que se mexeu
        const qual = quais.qual(held); if (qual) return qual === 'LL' ? passoLL(held) : passoLP(held);
      }
      const s = x.secagem(held); if (s) return s;
      return ['Confira os resultados no caderno (C).', null, 'caderno'];
    }
    function steps() {
      const r = x.resultados();
      return SYS.steps([
        ['Juntar água e misturar a pasta do LL (15 min a 30 min)', S.porc.LL.primeira && !x.pontos() ? 0 : 1, 1],
        ['Fechar a ranhura em cinco umidades, de 35 a 15 golpes', Math.min(NLL, n(function (c) { return c.de === 'LL'; })), NLL],
        ['Juntar água e misturar a pasta do LP', S.porc.LP.primeira && !n(function (c) { return c.de === 'LP'; }) ? 0 : 1, 1],
        ['Quebrar o cilindro de solo com 3 mm', Math.min(NLP, n(function (c) { return c.de === 'LP'; })), NLP],
        ['Deixar as cápsulas 24 h na estufa', x.usadas().length >= NLL + NLP && x.usadas().every(function (c) { return root.EduSolosOven.pronta(c, band.slot && band.slot[0] === 'est'); }) ? 1 : 0, 1],
        ['Esfriar e pesar as cápsulas secas', Math.min(NLL + NLP, n(function (c) { return c.Md != null; })), NLL + NLP],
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
    function clockInfo() { return { h: S.h, rows: x.relogio() }; }
    return { resetGuia: quais.reset, next: next, steps: steps, boardSteps: boardSteps, infoText: infoText, clockInfo: clockInfo, timeSugs: x.timeSugsCap };
  };
})(this);
