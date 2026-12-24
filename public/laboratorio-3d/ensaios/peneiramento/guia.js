// Ensaio 6, regras: a dica, as etapas, as fichas das peças e o relógio.
(function (root) {
  'use strict';
  root.EduSolosPenGuia = function (x) {
    const { sc, S, IT, ST, PEN, LT, NORMA, G, F, BANDS, LEVA, CAPS, num, pilha, tem, cb, OV } = x, fundo = IT.fundo, cuba = IT.cuba, band = IT.band, p2 = PEN[LT.G2], p75 = PEN[12];
    function molhada(p) { return tem(p) && p.lot.agua > 0.5; }
    function mao() { return cb.mao ? cb.mao() : []; }
    // montar: até três peneiras na mão, na ordem em que vão entrar. Depois de pôr a primeira, a dica fica na pilha
    function monta(nome, faltam, held) {
      const vez = faltam[0], m = mao(), prox = faltam.filter(function (i) { return m.indexOf(PEN[i]) < 0; })[0], id = 'p' + vez;
      if (held === PEN[vez] && !S.pondo && m.length < 3 && prox != null) return ['Pegue também a de ' + sc.NOME[prox] + ' mm: cabem três na mão.', id, 'p' + prox, ['fundo']];
      if (held && held.kind === 'sieve' && faltam.indexOf(held.i) < 0) return ['Guarde a peneira de ' + sc.NOME[held.i] + ' mm na prateleira.', held.id, 'prat'];
      return [(held === PEN[vez] ? 'Encaixe no fundo a de ' : 'Peneiramento ' + nome + ': pegue a de ') + sc.NOME[vez] + ' mm' + (held === PEN[vez] ? '.' : '. A de menor abertura fica embaixo.'), id, 'fundo'];
    }
    // um peneiramento: montar, despejar, tampar, peneirar, desmontar e pesar
    function jogo(parte, held) {
      const nome = parte === 'G' ? 'grosso' : 'fino', quer = (parte === 'G' ? G : F).slice().reverse(), bj = parte === 'G' ? IT.bandG : IT.bandF, c = x.camadas();
      if (!S.parte) {
        const fora = c.filter(function (p) { return quer.indexOf(p.i) < 0; })[0]; if (fora) return ['Tire a peneira de ' + sc.NOME[fora.i] + ' mm da pilha.', pilha.topo().id, null];
        if (tem(fundo)) return ['Esvazie o fundo na bacia da amostra.', 'fundo', x.descarte().id];
        if (x.temTampa()) return ['Tire a tampa para despejar o solo.', 'tampa', null];
        const troca = c.some(function (p, k) { return p.i !== quer[k]; }); if (troca) return ['A ordem está trocada. Tire a de cima e refaça a pilha.', pilha.topo().id, null];
        if (c.length < quer.length) return monta(nome, quer.slice(c.length), held);
        return ['Despeje o solo seco na peneira de cima.', bj.id, pilha.topo().id];
      }
      const p = peneira(held); if (p) return p;
      // uma peneira por vez, da maior abertura para a menor: cuba vazia e zerada, retido, leitura e descarte
      const vez = quer.slice().reverse().filter(function (i) { return S.ret[i] == null; })[0], id = vez == null ? 'fundo' : 'p' + vez;
      if (held && held.kind === 'sieve' && S.ret[held.i] != null) return ['Guarde a peneira de ' + sc.NOME[held.i] + ' mm na prateleira.', held.id, 'prat'];
      if (vez != null && !tem(PEN[vez])) return ['Nada ficou na de ' + sc.NOME[vez] + ' mm. Guarde na prateleira: o caderno anota zero.', id, 'prat'];
      if (S.descarta) return ['Descarte o solo pesado na bacia da amostra.', 'cuba', x.descarte().id];
      const pc = prontaCuba(); if (pc) return pc;
      return vez == null ? ['Pese o que ficou no fundo, para conferir com Mg.', 'fundo', 'bal'] : ['Leve a de ' + sc.NOME[vez] + ' mm à cuba e escove a malha.', id, 'bal'];
    }
    // com solo na pilha: tampa, agitador ou mão, até não passar mais, e a tampa de volta
    function peneira(held) {
      if (x.falta() > 0.004) {
        if (!x.temTampa()) return ['Ponha a tampa: sem ela, o fino vira poeira.', 'tampa', 'fundo'];
        return x.noAgit() ? ['Clique no agitador para ligar por ' + NORMA.agita + ' min.', null, 'agit'] : ['Pegue a pilha. Segure o clique para peneirar na mão, ou leve ao agitador.', 'fundo', 'agit'];
      }
      if (x.noAgit()) return ['Pegue a pilha e leve de volta à bancada.', 'fundo', null];
      if (held === fundo && pilha.pecas.length) return ['Pouse a pilha na bancada.', 'fundo', null];
      if (x.temTampa()) return ['Tire a tampa.', 'tampa', null];
      return null;
    }
    function prontaCuba() {
      const no = ST.bal.slots[0].it; if (no && no !== cuba) return ['Devolva a cápsula C-' + no.n + ' à bandeja.', no.id, 'band'];
      if (no !== cuba) return ['Ponha a cuba vazia na balança de precisão.', 'cuba', 'bal'];
      return S.tara ? null : ['Clique na balança para zerar com a cuba.', null, 'bal'];
    }
    // cápsulas com solo: pesar uma, tirar do prato, devolver à bandeja
    function pesarCaps(k, texto) {
      const solta = CAPS.filter(function (c) { return c[k] != null && c.com !== band; })[0]; if (solta) return ['Devolva a cápsula C-' + solta.n + ' à bandeja.', solta.id, 'band'];
      const c = CAPS.filter(function (q) { return tem(q) && q[k] == null; })[0]; if (!c) return null;
      if (ST.bal.slots[0].it === cuba) return ['Tire a cuba da balança.', 'cuba', null];
      return ['Pese a cápsula C-' + c.n + texto, c.id, 'bal'];
    }
    function comConcha(texto, alvo) { return IT.concha.load > NORMA.cap ? [texto, 'concha', alvo] : ['Com a concha, pegue solo na bacia do que passou em 2,0 mm.', 'concha', S.bp]; }
    function longe(it) { return sc.posOf(it)[1] > 200; }
    // o próximo passo: [dica, peça a pegar, onde usar]
    function next(held) {
      if (S.done) return ['Ensaio concluído. Esc abre o menu para sair ou refazer.', null, null];
      if (x.session.active()) return ['Esc ou botão direito volta.', null, null];
      if (S.vib) return ['Agitando. Espere os ' + NORMA.agita + ' min.', null, null]; if (x.ocupada()) return ['Espere a balança estabilizar.', null, null]; if (S.passando) return ['Lavando a peneira.', null, null];
      if (S.Mt == null) {
        const no = ST.balG.slots[0].it; if (tem(IT.passou)) return ['Pese a bacia com a amostra na balança de 5 kg.', 'passou', 'balG'];
        if (no !== IT.passou) return ['Ponha a bacia vazia na balança de 5 kg.', 'passou', 'balG'];
        return S.taraG ? ['Despeje a amostra na bacia zerada.', 'amostra', 'balG'] : ['Clique na balança para zerar com a bacia.', null, 'balG'];
      }
      if (!S.p2) {
        const cheia = x.BAC.filter(tem)[0];
        if (cheia) return p2.com === fundo ? ['Despeje a amostra na peneira de 2,0 mm.', cheia.id, 'p6'] : ['Encaixe a peneira de 2,0 mm no fundo.', 'p6', 'fundo'];
        if (p2.com === fundo) return peneira(held) || ['Encaixe a peneira de 2,0 mm no segundo fundo.', 'p6', 'fundo2'];
        if (tem(p2) && !p2.com) return ['Encaixe a peneira de 2,0 mm no segundo fundo.', 'p6', 'fundo2'];
        const livre = x.BAC.filter(function (b) { return !b.slot; }); return ['Despeje o que passou numa das bacias vazias.', 'fundo', livre[0].id, livre.slice(1).map(function (b) { return b.id; })];
      }
      // umidade higroscópica: encher as três cápsulas e só depois pesar; depois, a porção fina na cuba
      const vaga = CAPS.filter(function (c) { return !tem(c); })[0], foi = OV.pronta(band) || x.naEst(band);
      if (!foi) {
        if (vaga) return comConcha('Encha a cápsula C-' + vaga.n + ': um clique, uns ' + NORMA.cap + ' g.', vaga.id);
        const pc = pesarCaps('Mu', ' com o solo.'); if (pc) return pc;
      }
      if (S.Mu == null) return prontaCuba() || comConcha('Ponha uns ' + NORMA.fino + ' g na cuba, para o peneiramento fino.', 'bal');
      if (IT.concha.load) return ['Devolva à bacia o solo que sobrou na concha.', 'concha', S.bp];
      // lavar: cada peneira viaja encaixada num fundo, uma por vez
      const fd = x.fundoDe, livre = !IT.fundo2.pen && p75.com !== fundo ? 'fundo2' : 'fundo';
      if (!S.lavou.F && !tem(p75)) return fd(p75) ? ['Despeje a porção da cuba na peneira de 0,075 mm.', 'cuba', 'p12'] : pilha.pecas.length && livre === 'fundo' ? ['Tire a ' + (pilha.topo() === IT.tampa ? 'tampa' : 'peneira') + ' do fundo.', pilha.topo().id, null] : ['Encaixe a peneira de 0,075 mm no fundo livre.', 'p12', livre];
      const lav = [p2, p75].filter(function (p) { return !S.lavou[p === p2 ? 'G' : 'F']; });
      if (lav.length) {
        // primeiro a que já está na mão ou já foi lavada
        const p = lav.filter(function (q) { return held && (held === q || held === fd(q)); })[0] || lav.filter(function (q) { return q.lavada; })[0] || lav[0], b = fd(p), n = sc.NOME[p.i];
        if (p.lavada) return ['Passe o solo lavado, da de ' + n + ' mm, para a bandeja do ' + (p === p2 ? 'grosso.' : 'fino.'), (b || p).id, p === p2 ? 'bandG' : 'bandF'];
        return b ? ['Leve a de ' + n + ' mm, no fundo, ao tanque e lave até a água sair limpa.', b.id, 'pia'] : ['Encaixe a peneira de ' + n + ' mm num fundo.', p.id, livre];
      }
      if (held && x.deLavar(held)) return ['Pouse o fundo na bancada.', held.id, null];
      // estufa: as três bandejas juntas
      const dentro = LEVA.filter(x.naEst), pronto = function (b) { return OV.pronta(b, x.naEst(b)); };
      if (LEVA.some(function (b) { return x.cheia(b) && !pronto(b); })) {
        if (!x.forno.naFaixa()) return ['Ajuste a estufa para 105 °C a 110 °C nos botões + e −.', null, 'est'];
        const falta = LEVA.filter(function (b) { return x.cheia(b) && !pronto(b) && !x.naEst(b); }), fora = held && falta.indexOf(held) >= 0 ? held : falta[0]; if (fora) return ST.est.open ? ['Leve a ' + fora.name.toLowerCase() + ' à estufa.', fora.id, 'est'] : ['Clique na estufa para abrir a porta.', null, 'est'];
        return ST.est.open ? ['Feche a porta da estufa.', null, 'porta'] : ['Passe o tempo (R) até completar ' + NORMA.estufa + ' h na estufa.', null, null];
      }
      if (dentro.length) return ST.est.open ? ['Com as luvas, tire as bandejas da estufa.', dentro[0].id, null] : ['Clique na estufa para abrir a porta.', null, 'est'];
      if (LEVA.some(function (b) { return b.quente; })) return ['Passe uns 30 min (R) para as bandejas esfriarem.', null, null];
      if (CAPS.some(function (c) { return c.Md == null || c.com !== band; })) { if (longe(band) || held === band) return ['Leve a bandeja das cápsulas à bancada das balanças.', 'band', null]; const pc = pesarCaps('Md', ' seca.'); if (pc) return pc; }
      const seca = BANDS.filter(function (b) { return tem(b) && S[b.parte === 'G' ? 'Mg' : 'Mf'] == null; }), b = held && seca.indexOf(held) >= 0 ? held : seca[0];
      if (b) { const no = ST.balG.slots[0].it; return no && no !== b ? ['Tire ' + (no.kind === 'saco' ? 'a bacia' : 'a bandeja') + ' da balança de 5 kg.', no.id, null] : ['Pese a ' + b.name.toLowerCase() + ', seco, na balança de 5 kg.', b.id, 'balG']; }
      if (S.somaG == null) return jogo('G', held);
      if (S.descarta && !S.parte) return held && held.kind === 'sieve' ? ['Guarde a peneira de ' + sc.NOME[held.i] + ' mm na prateleira.', held.id, 'prat'] : ['Descarte o solo pesado na bacia da amostra.', 'cuba', x.descarte().id];
      if (x.feitas('F') < F.length) return jogo('F', held);
      return ['Confira a curva no caderno (C).', null, 'caderno'];
    }
    function steps() {
      const l = S.lavou, sec = LEVA.filter(function (b) { return OV.pronta(b, x.naEst(b)); }).length, pes = function (k) { return CAPS.filter(function (c) { return c[k] != null; }).length; };
      return x.SYS.steps([['Pesar a amostra seca ao ar', S.Mt != null ? 1 : 0, 1], ['Passar na peneira de 2,0 mm', S.p2 ? 1 : 0, 1], ['Encher e pesar três cápsulas, para a umidade', pes('Mu'), 3], ['Pesar uns ' + NORMA.fino + ' g do que passou', S.Mu != null ? 1 : 0, 1], ['Lavar o grosso em 2,0 mm e o fino em 0,075 mm', (l.G != null ? 1 : 0) + (l.F != null ? 1 : 0), 2],
        ['Secar na estufa por ' + NORMA.estufa + ' h', sec, 3], ['Pesar as cápsulas e as bandejas secas', pes('Md') + (S.Mg != null ? 1 : 0) + (S.Mf != null ? 1 : 0), 5], ['Peneiramento grosso', x.feitas('G') + (S.somaG != null ? 1 : 0), 7], ['Peneiramento fino', x.feitas('F'), 6]]);
    }
    function boardSteps() { const s = steps(), d = function (a, b) { return { done: s[a].done && s[b].done }; }; return [d(0, 1), d(2, 3), d(4, 4), d(5, 5), d(6, 6), d(7, 8)]; }
    function infoText(id) {
      const it = IT[id], st = ST[id]; if (st) return [st.name, st.info || '']; const m = it.lot ? LT.massa(it.lot) : 0, com = m > 0.05;
      switch (it.kind) {
        case 'saco': return [it.name, !com ? 'Vazia.' : it.id === S.bp ? 'Com o solo que passou em 2,0 mm.' : S.bp ? 'Com o solo já pesado, para descarte.' : 'Com a amostra seca ao ar.'];
        case 'concha': return ['Concha', it.load ? 'Com uns ' + num(it.load, 0) + ' g.' : 'Leva solo da bacia às cápsulas e à cuba.'];
        case 'capsula': return [it.name, 'Vazia: ' + num(it.tare, 2) + ' g.' + (it.Mu != null ? ' Com solo: ' + num(it.Mu, 2) + ' g.' : '') + (it.Md != null ? ' Seca: ' + num(it.Md, 2) + ' g.' : '')];
        case 'band_cap': return [it.name, (it.quente ? 'Quente: use as luvas térmicas. ' : '') + 'Três cápsulas para a umidade higroscópica.'];
        case 'escova_malha': return [it.name, 'Por baixo, solta os grãos presos, que caem na peneira seguinte; por cima, varre o retido para a cuba. Vem à mão quando você leva a peneira à cuba.'];
        case 'fundo': return [pilha.pecas.length ? 'Pilha de peneiras' : 'Fundo', pilha.pecas.length ? x.camadas().map(function (p) { return sc.NOME[p.i]; }).join('; ') + ' mm, de baixo para cima' + (x.temTampa() ? ', com tampa.' : '.') : com ? 'Com o que passou pela pilha.' : 'Base da pilha. As peneiras se encaixam nele.'];
        case 'fundo2': return [it.name, it.pen ? 'Com a peneira de ' + sc.NOME[it.pen.i] + ' mm. ' + (it.pen.lavada ? 'Solo lavado.' : 'Apara o que cair no caminho.') : 'Leva uma peneira com solo até o tanque.'];
        case 'tampa': return ['Tampa', 'Fecha a pilha para o fino não virar poeira.'];
        case 'sieve': return [it.name, com ? (molhada(it) ? 'Com solo molhado.' : 'Com solo retido.') : 'Vazia. Encaixe na pilha, da menor abertura para a maior.'];
        case 'pan': return [it.name, it === cuba ? 'Vazia pesa ' + num(it.tare, 2) + ' g.' + (com ? ' Tem solo.' : ' Zere a balança com ela no prato.') : !com ? 'Vazia. Leva o solo lavado à estufa.' : it.quente ? 'Quente: use as luvas térmicas.' : x.seco(it) ? 'Com solo seco.' : 'Com solo molhado.'];
      }
      return [it.name, ''];
    }
    function hm(h) { const t = Math.round(h * 60); return Math.floor(t / 60) + ' h ' + String(t % 60).padStart(2, '0') + ' min'; }
    function clockInfo() { const r = []; if (LEVA.some(x.naEst)) r.push(['Estufa ' + Math.round(S.estSP) + ' °C', hm(S.estOk) + (ST.est.open ? ' (aberta)' : ''), x.forno.naFaixa() ? 'est-ok' : 'est-warn']); if (LEVA.some(function (b) { return b.quente && !x.naEst(b); })) r.push(['Bandejas', 'esfriando']); return { h: S.h, rows: r }; }
    function timeSugs() { const o = []; if (LEVA.some(x.naEst) && !ST.est.open && S.estOk < NORMA.estufa) o.push(['Até ' + NORMA.estufa + ' h na estufa', NORMA.estufa + 0.05 - S.estOk]); if (LEVA.some(function (b) { return b.quente && !x.naEst(b); })) o.push(['Até as bandejas esfriarem', NORMA.esfria]); return o; }
    return { next: next, steps: steps, boardSteps: boardSteps, infoText: infoText, clockInfo: clockInfo, timeSugs: timeSugs };
  };
})(this);
