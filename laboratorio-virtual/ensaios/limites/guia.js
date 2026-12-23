// Ensaio 5, regras: a dica, as etapas, as fichas das peças e o relógio.
(function (root) {
  'use strict';
  root.EduSolosLimGuia = function (x) {
    const { sc, S, IT, ST, SYS, LP, num } = x;
    const CAPS = sc.CAPS, band = IT.band, esp = IT.esp, NLL = 5, NLP = 3;
    function n(f) { return CAPS.filter(f).length; }
    function nLP() { const r = x.resultados(); return r.lp.length >= NLP && r.LP == null ? NLP + r.lp.length - 2 : NLP; }   // valores longe da média pedem mais um

    // preparar a pasta de uma cápsula de porcelana: água, depois espátula. null quando está pronta
    function preparo(l) {
      const id = 'porc' + l[1], e = x.estado(l);
      if (e.z === 'alto') return ['A pasta do ' + l + ' passou do ponto. Passe o tempo (R) para ela perder água, ou espatule mais.', null, null];
      if (!e.serve) return [S.porc[l].primeira ? 'Com a pisseta, junte água à cápsula do ' + l + ' até a borda ficar verde.' : 'Junte mais um pouco de água à cápsula do ' + l + '.', 'pisseta', id];
      if (!x.misturada(l)) return ['Espatule a pasta do ' + l + ' por ' + (S.porc[l].primeira ? '15 min a 30 min.' : 'pelo menos 3 min.'), esp.inC === id ? null : 'esp', id];
      return null;
    }
    function passoLL(held) {
      const c = held && held.kind === 'concha_lim' ? held : [IT.conM, IT.conE].filter(function (q) { return q.sol; })[0] || IT.conM, s = c.sol;
      if (!s) return preparo('LL') || ['Pegue a concha do aparelho e encha com a pasta do LL.', c.id, 'porcL'];
      const cas = c.slot ? c.slot[0] : c.casa;
      if (x.aberta(s) < 0.99) return ['Com a concha na mão, clique no cinzel para abrir a ranhura.', c.id, 'cinzel'];
      if (!s.fim) return c.slot ? [ST[cas].motor ? 'Clique no aparelho elétrico para golpear até a ranhura fechar em 13 mm.' : 'Clique no aparelho para girar a manivela até a ranhura fechar em 13 mm.', null, cas] : ['Encaixe a concha num dos aparelhos de Casagrande.', c.id, cas];
      if (!s.colhido) return ['Com a espátula, tire solo de junto da ranhura que fechou.', 'esp', c.id];
      return ['Devolva o resto da pasta à cápsula do LL e limpe a concha.', c.id, 'porcL'];
    }
    function passoLP(held) {
      if (held && held.kind === 'bola') return held.st.quebrou && held.st.cedo ? ['Devolva os pedaços à cápsula do LP e junte água.', 'bola', 'porcP'] : ['Role a bolinha na placa de vidro até quebrar com 3 mm.', 'bola', 'vidro'];
      return preparo('LP') || ['Clique na cápsula do LP para fazer uma bolinha de uns 10 g.', null, 'porcP'];
    }
    // o próximo passo: [dica, peça a pegar, onde usar]
    function next(held, spot) {
      if (S.done) return ['Ensaio concluído. Esc abre o menu para sair ou refazer.', null, null];
      if (x.session.active()) return ['Esc ou botão direito volta.', null, null];
      if (x.pesandoTodas()) return ['A balança está pesando as outras cápsulas secas.', null, null];
      if (esp.carga) return ['Ponha o solo numa cápsula da bandeja.', 'esp', 'band'];
      if (held && held.kind === 'bola' && held.st && held.st.quebrou && !held.st.cedo) return ['Ponha os pedaços numa cápsula da bandeja.', 'bola', 'band'];
      const est = band.slot && band.slot[0], us = x.usadas(), um = held && held.kind === 'capsula' ? held : us.filter(function (c) { return c.Mu == null; })[0];
      if (um && um.Mu == null) return ['Pese a cápsula C-' + um.n + ' com o solo úmido.', um.id, 'bal'];
      const suja = [IT.conM, IT.conE].some(function (c) { return c.sol && c.sol.colhido; });
      const ll = n(function (c) { return c.de === 'LL'; }), lp = n(function (c) { return c.de === 'LP'; }), faltaLP = lp < nLP();
      if (!est && !band.hot && !x.faltaSeca().length) {
        // no trecho da placa, a dica é do LP; no resto, o LL vem primeiro
        if (held && held.kind === 'bola') return passoLP(held);
        if (suja && spot !== 2) return passoLL(held);
        if (faltaLP && (ll >= NLL || (spot === 2 && !(held && held.kind === 'concha_lim')))) return passoLP(held);
        if (ll < NLL || suja) return passoLL(held);
      }
      // estufa, dessecador e pesagem seca
      const secar = us.some(function (c) { return c.estOk < 16 && c.Md == null; });
      if (secar) {
        if (!x.forno.naFaixa()) return ['Ajuste a estufa para 105 °C a 110 °C nos botões + e −.', null, 'est'];
        if (est !== 'est') return ST.est.open ? ['Leve a bandeja de cápsulas à estufa.', 'band', 'est'] : ['Clique na estufa para abrir a porta.', null, 'est'];
        return ST.est.open ? ['Feche a porta da estufa.', null, 'porta'] : ['Passe o tempo (R) até completar 16 h na estufa.', null, null];
      }
      if (est === 'est') return ST.est.open ? ['Leve a bandeja ao dessecador. As alças não esquentam.', 'band', 'des'] : ['Clique na estufa para abrir a porta.', null, 'est'];
      if (band.hot) return est === 'des' ? ['Passe uns 30 min (R) para as cápsulas esfriarem.', null, null] : ['Leve a bandeja ao dessecador para esfriar.', 'band', 'des'];
      if (est === 'des') return ['Traga a bandeja de volta à bancada, perto da balança.', 'band', null];
      const f = held && held.kind === 'capsula' ? held : x.faltaSeca()[0];
      if (f) return x.podeAuto() ? ['Clique na balança para pesar as outras cápsulas secas.', null, 'bal'] : ['Pese a cápsula C-' + f.n + ' seca.', f.id, 'bal'];
      return ['Confira os resultados no caderno (C).', null, 'caderno'];
    }
    function steps() {
      const r = x.resultados();
      return SYS.steps([
        ['Juntar água e espatular a pasta do LL (15 min a 30 min)', !S.porc.LL.primeira || x.misturada('LL') ? 1 : 0, 1],
        ['Fechar a ranhura em cinco umidades, de 35 a 15 golpes', Math.min(NLL, n(function (c) { return c.de === 'LL'; })), NLL],
        ['Juntar água e espatular a pasta do LP', !S.porc.LP.primeira || x.misturada('LP') ? 1 : 0, 1],
        ['Quebrar o cilindro de solo com 3 mm', Math.min(NLP, n(function (c) { return c.de === 'LP'; })), NLP],
        ['Deixar as cápsulas de 16 h a 24 h na estufa', x.usadas().length >= 8 && x.usadas().every(function (c) { return c.estOk >= 16; }) ? 1 : 0, 1],
        ['Esfriar e pesar as cápsulas secas', Math.min(8, n(function (c) { return c.Md != null; })), 8],
        ['Achar LL, LP e IP no caderno', r.IP != null ? 1 : 0, 1]
      ]);
    }
    function boardSteps() { const s = steps(), d = function (a, b) { return { done: s[a].done && s[b == null ? a : b].done }; }; return [d(0), d(1), d(1), d(3), d(4, 5), d(6)]; }
    function infoText(id) {
      const it = IT[id], st = ST[id];
      if (st) return [st.name, id === 'porcL' || id === 'porcP' ? x.estado(st.lim).t + '.' : st.info || ''];
      switch (it.kind) {
        case 'pisseta': return ['Pisseta', 'Água destilada para as duas cápsulas de porcelana.'];
        case 'esp': return ['Espátula', it.carga ? 'Com solo do ponto de ' + it.carga.N + ' golpes. Ponha numa cápsula.' : 'Amassa a pasta e tira solo de junto da ranhura.'];
        case 'cinzel': return ['Cinzel', 'Abre a ranhura. Use com a concha cheia na mão.'];
        case 'concha_lim': return [it.name, !it.sol ? 'Limpa. Encha com a pasta do LL.' : it.sol.fim ? 'Fechou com ' + it.sol.N + ' golpes.' : x.aberta(it.sol) >= 0.99 ? 'Com a ranhura aberta. Encaixe no aparelho.' : 'Com a pasta. Clique no cinzel para abrir a ranhura.'];
        case 'bola': return [it.name, it.st && it.st.quebrou ? (it.st.cedo ? 'Quebrou antes da hora. Devolva à cápsula do LP.' : 'Ponha numa cápsula da bandeja.') : 'Uns 10 g. Role na placa de vidro.'];
        case 'band_cap': return [it.name, (it.hot ? 'Quente; as alças são isoladas. ' : '') + x.usadas().length + ' de 10 cápsulas com solo.'];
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
      if (band.slot && band.slot[0] === 'est' && !ST.est.open && S.estOk < 16) out.push(['Até 16 h na estufa', 16.05 - S.estOk]);
      if (band.slot && band.slot[0] === 'des' && band.hot) out.push(['Até as cápsulas esfriarem', 0.5]);
      ['LL', 'LP'].forEach(function (l) { if (x.estado(l).z === 'alto') out.push(['Deixar a pasta do ' + l + ' perder água', 2]); });
      return out;
    }
    return { next: next, steps: steps, boardSteps: boardSteps, infoText: infoText, clockInfo: clockInfo, timeSugs: timeSugs };
  };
})(this);
