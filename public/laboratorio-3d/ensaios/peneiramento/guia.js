// Ensaio 6, regras: a dica, as etapas, as fichas das peças e o relógio.
(function (root) {
  'use strict';
  root.EduSolosPenGuia = function (x) {
    const { sc, S, IT, ST, PEN, LT, NORMA, G, F, BANDS, LEVA, CAPS, num, pilha, tem } = x, fundo = IT.fundo, cuba = IT.cuba, band = IT.band, p2 = PEN[LT.G2], p75 = PEN[12];
    function molhada(p) { return tem(p) && p.lot.agua > 0.5; }
    // o jogo de uma parte: montar, despejar, tampar, peneirar, desmontar e pesar
    function jogo(parte, held) {
      const nome = parte === 'G' ? 'grosso' : 'fino', quer = (parte === 'G' ? G : F).slice().reverse(), band = parte === 'G' ? IT.bandG : IT.bandF, c = x.camadas();
      if (!S.parte) {
        const fora = c.filter(function (p) { return quer.indexOf(p.i) < 0; })[0]; if (fora) return ['Tire a peneira de ' + sc.NOME[fora.i] + ' mm da pilha.', pilha.topo().id, null];
        if (x.temTampa()) return ['Tire a tampa para despejar o solo.', 'tampa', null];
        const troca = c.some(function (p, k) { return p.i !== quer[k]; }); if (troca) return ['A ordem está trocada. Tire a de cima e refaça a pilha.', pilha.topo().id, null];
        if (c.length < quer.length) return ['Monte o peneiramento ' + nome + ' no fundo, da menor abertura para a maior: agora a de ' + sc.NOME[quer[c.length]] + ' mm.', 'p' + quer[c.length], 'fundo'];
        return ['Despeje o solo seco na peneira de cima.', band.id, pilha.topo().id];
      }
      if (x.falta() > 0.004) {
        if (!x.temTampa()) return ['Ponha a tampa na pilha.', 'tampa', 'fundo'];
        return x.noAgit() ? ['Clique no agitador para ligar por ' + NORMA.agita + ' min.', null, 'agit'] : ['Pegue a pilha pelo fundo. Leve ao agitador, ou segure o clique para peneirar na mão.', 'fundo', 'agit'];
      }
      if (x.noAgit()) return ['Pegue a pilha pelo fundo e leve de volta à bancada.', 'fundo', null];
      if (held === fundo && pilha.pecas.length) return ['Pouse a pilha na bancada.', 'fundo', null];
      if (x.temTampa()) return ['Tire a tampa.', 'tampa', null];
      // retidos: cuba zerada no prato e uma peneira por vez, da maior abertura para a menor
      const pc = prontaCuba(); if (pc) return pc;
      const vez = quer.slice().reverse().filter(function (i) { return S.ret[i] == null; })[0]; if (vez == null) return ['Some o que ficou no fundo, para conferir com Mg.', 'fundo', 'bal'];
      if (x.podeAuto() && !(held && held.kind === 'sieve')) return ['Clique na balança para somar os outros retidos.', null, 'bal'];
      return [(PEN[vez].com ? 'Tire a de ' : 'Leve a de ') + sc.NOME[vez] + ' mm e some o retido na cuba.', 'p' + vez, 'bal'];
    }
    function prontaCuba() {
      if (ST.bal.slots[0].it !== cuba) return ['Ponha a cuba vazia na balança de precisão.', 'cuba', 'bal'];
      return S.tara ? null : ['Clique na balança para zerar com a cuba.', null, 'bal'];
    }
    function comConcha(texto, alvo) { return IT.concha.load ? [texto, 'concha', alvo] : ['Com a concha, pegue solo na bacia do que passou em 2,0 mm.', 'concha', 'passou']; }
    // o próximo passo: [dica, peça a pegar, onde usar]
    function next(held) {
      if (S.done) return ['Ensaio concluído. Esc abre o menu para sair ou refazer.', null, null];
      if (x.session.active()) return ['Esc ou botão direito volta.', null, null];
      if (S.vib) return ['Agitando. Espere os ' + NORMA.agita + ' min.', null, null]; if (x.pesandoTudo()) return ['Somando os outros retidos na cuba.', null, null]; if (x.ocupada()) return ['Espere a balança estabilizar.', null, null];
      if (S.Mt == null) return ['Pese a bacia com a amostra na balança de 5 kg.', 'amostra', 'balG'];
      if (!S.p2) {
        if (tem(IT.amostra)) return p2.com ? ['Despeje a amostra na peneira de 2,0 mm.', 'amostra', 'p6'] : ['Encaixe a peneira de 2,0 mm no fundo.', 'p6', 'fundo'];
        if (p2.com && x.falta() > 0.004) return ['Pegue a pilha pelo fundo e segure o clique para peneirar.', 'fundo', null];
        if (p2.com && held === fundo) return ['Pouse a pilha na bancada.', 'fundo', null];
        if (p2.com) return ['Tire a peneira de 2,0 mm e apoie na bancada.', 'p6', null];
        return ['Despeje o que passou na bacia vazia.', 'fundo', 'passou'];
      }
      // umidade higroscópica: três cápsulas; depois, a porção fina na cuba
      const cap = CAPS.filter(function (c) { return tem(c) && c.Mu == null; })[0], vaga = CAPS.filter(function (c) { return !tem(c); })[0], esfriou = band.estOk >= NORMA.estufa;
      if (!esfriou && !x.naEst(band)) {
        if (cap) return ['Pese a cápsula C-' + cap.n + ' com o solo.', cap.id, 'bal'];
        if (vaga) return comConcha('Ponha uns ' + NORMA.cap + ' g na cápsula C-' + vaga.n + ', para a umidade.', vaga.id);
      }
      if (S.Mu == null) return prontaCuba() || comConcha('Ponha uns ' + NORMA.fino + ' g na cuba, para o peneiramento fino.', 'bal');
      if (IT.concha.load) return ['Devolva à bacia o solo que sobrou na concha.', 'concha', 'passou'];
      if (S.lavou.F == null && !tem(p75)) return sc.posOf(p75)[2] > sc.Z + 20 ? ['Traga a peneira de 0,075 mm da prateleira para a bancada.', 'p12', null] : tem(cuba) ? ['Despeje a porção da cuba na peneira de 0,075 mm.', 'cuba', 'p12'] : ['Deixe a peneira na bancada.', 'p12', null];
      const suja = [p2, p75].filter(function (p) { return S.lavou[p === p2 ? 'G' : 'F'] == null; }).filter(function (p) { return tem(p) && !p.lavada && !p.com; }), h = held && suja.indexOf(held) >= 0 ? held : suja[0];
      if (h) return ['Leve as peneiras de 2,0 mm e de 0,075 mm ao tanque e lave até a água sair limpa.', h.id, 'pia'];
      const limpa = [p2, p75].filter(function (p) { return S.lavou[p === p2 ? 'G' : 'F'] == null; }).filter(function (p) { return tem(p) && p.lavada; }), q = held && limpa.indexOf(held) >= 0 ? held : limpa[0]; if (q) return ['Passe o solo lavado para a bandeja do ' + (q === p2 ? 'grosso.' : 'fino.'), q.id, q === p2 ? 'bandG' : 'bandF'];
      // estufa: as três bandejas juntas
      const dentro = LEVA.filter(x.naEst), pronto = function (b) { return b.estOk >= NORMA.estufa; };
      if (LEVA.some(function (b) { return x.cheia(b) && !pronto(b); })) {
        if (!x.forno.naFaixa()) return ['Ajuste a estufa para 105 °C a 110 °C nos botões + e −.', null, 'est'];
        const falta = LEVA.filter(function (b) { return x.cheia(b) && !pronto(b) && !x.naEst(b); }), fora = held && falta.indexOf(held) >= 0 ? held : falta[0]; if (fora) return ST.est.open ? ['Leve a ' + fora.name.toLowerCase() + ' à estufa.', fora.id, 'est'] : ['Clique na estufa para abrir a porta.', null, 'est'];
        return ST.est.open ? ['Feche a porta da estufa.', null, 'porta'] : ['Passe o tempo (R) até completar ' + NORMA.estufa + ' h na estufa.', null, null];
      }
      if (dentro.length) return ST.est.open ? ['Tire as bandejas da estufa. As alças não esquentam.', dentro[0].id, null] : ['Clique na estufa para abrir a porta.', null, 'est'];
      if (LEVA.some(function (b) { return b.quente; })) return ['Passe uns 30 min (R) para as bandejas esfriarem.', null, null];
      const seca = CAPS.filter(function (c) { return c.Md == null; })[0]; if (seca) return ['Pese a cápsula C-' + seca.n + ' seca.', seca.id, 'bal'];
      if (S.Mg == null) return ['Pese a bandeja do grosso, seco, na balança de 5 kg.', 'bandG', 'balG'];
      if (S.descarta) return ['Descarte na lixeira o solo pesado.', 'cuba', 'lixo'];
      if (S.somaG == null) return jogo('G', held);
      if (S.ret[12] == null) return jogo('F', held);
      return ['Confira a curva no caderno (C).', null, 'caderno'];
    }
    function steps() {
      const l = S.lavou, sec = LEVA.filter(function (b) { return b.estOk >= NORMA.estufa; }).length, pes = function (k) { return CAPS.filter(function (c) { return c[k] != null; }).length; };
      return x.SYS.steps([['Pesar a amostra seca ao ar', S.Mt != null ? 1 : 0, 1], ['Passar na peneira de 2,0 mm', S.p2 ? 1 : 0, 1], ['Pesar três cápsulas para a umidade higroscópica', pes('Mu'), 3], ['Pesar uns ' + NORMA.fino + ' g do que passou', S.Mu != null ? 1 : 0, 1], ['Lavar o grosso em 2,0 mm e o fino em 0,075 mm', (l.G != null ? 1 : 0) + (l.F != null ? 1 : 0), 2],
        ['Secar na estufa de ' + NORMA.estufa + ' h a 24 h', sec, 3], ['Pesar as cápsulas e o grosso secos', pes('Md') + (S.Mg != null ? 1 : 0), 4], ['Peneiramento grosso', x.feitas('G') + (S.somaG != null ? 1 : 0), 7], ['Peneiramento fino', x.feitas('F'), 6]]);
    }
    function boardSteps() { const s = steps(), d = function (a, b) { return { done: s[a].done && s[b].done }; }; return [d(0, 1), d(2, 3), d(4, 4), d(5, 5), d(6, 6), d(7, 8)]; }
    function infoText(id) {
      const it = IT[id], st = ST[id]; if (st) return [st.name, st.info || '']; const m = it.lot ? LT.massa(it.lot) : 0, com = m > 0.05;
      switch (it.kind) {
        case 'saco': return [it.name, com ? 'Com solo. A bacia vazia pesa ' + num(it.tare, 1) + ' g.' : 'Vazia: ' + num(it.tare, 1) + ' g.'];
        case 'concha': return ['Concha', it.load ? 'Com uns ' + num(it.load, 0) + ' g.' : 'Leva solo da bacia às cápsulas e à cuba.'];
        case 'capsula': return [it.name, 'Vazia: ' + num(it.tare, 2) + ' g.' + (it.Mu != null ? ' Com solo: ' + num(it.Mu, 2) + ' g.' : '') + (it.Md != null ? ' Seca: ' + num(it.Md, 2) + ' g.' : '')];
        case 'band_cap': return [it.name, (it.quente ? 'Quente; as alças são isoladas. ' : '') + 'Três cápsulas para a umidade higroscópica.'];
        case 'escova_malha': return [it.name, 'Por baixo, solta os grãos presos, que caem na peneira seguinte; por cima, varre o retido para a cuba. Entra sozinha na pesagem.'];
        case 'fundo': return [pilha.pecas.length ? 'Pilha de peneiras' : 'Fundo', pilha.pecas.length ? x.camadas().map(function (p) { return sc.NOME[p.i]; }).join('; ') + ' mm, de baixo para cima' + (x.temTampa() ? ', com tampa.' : '.') : com ? 'Com o que passou pela pilha.' : 'Base da pilha. As peneiras se encaixam nele.'];
        case 'tampa': return ['Tampa', 'Fecha a pilha para o fino não virar poeira.'];
        case 'sieve': return [it.name, com ? (molhada(it) ? 'Com solo molhado.' : 'Com solo retido.') : 'Vazia. Encaixe na pilha, da menor abertura para a maior.'];
        case 'pan': return [it.name, it === cuba ? 'Vazia pesa ' + num(it.tare, 2) + ' g.' + (com ? ' Tem solo.' : ' Zere a balança com ela no prato.') : !com ? 'Vazia. Leva o solo lavado à estufa.' : it.quente ? 'Quente; as alças são isoladas.' : x.seco(it) ? 'Com solo seco.' : 'Com solo molhado.'];
      }
      return [it.name, ''];
    }
    function hm(h) { const t = Math.round(h * 60); return Math.floor(t / 60) + ' h ' + String(t % 60).padStart(2, '0') + ' min'; }
    function clockInfo() { const r = []; if (LEVA.some(x.naEst)) r.push(['Estufa ' + Math.round(S.estSP) + ' °C', hm(S.estOk) + (ST.est.open ? ' (aberta)' : ''), x.forno.naFaixa() ? 'est-ok' : 'est-warn']); if (LEVA.some(function (b) { return b.quente && !x.naEst(b); })) r.push(['Bandejas', 'esfriando']); return { h: S.h, rows: r }; }
    function timeSugs() { const o = []; if (LEVA.some(x.naEst) && !ST.est.open && S.estOk < NORMA.estufa) o.push(['Até ' + NORMA.estufa + ' h na estufa', NORMA.estufa + 0.05 - S.estOk]); if (LEVA.some(function (b) { return b.quente && !x.naEst(b); })) o.push(['Até as bandejas esfriarem', NORMA.esfria]); return o; }
    return { next: next, steps: steps, boardSteps: boardSteps, infoText: infoText, clockInfo: clockInfo, timeSugs: timeSugs };
  };
})(this);
