// Ensaio 1, regras: a dica, as etapas, os pontos a rever, as fichas das peças e o relógio.
(function (root) {
  'use strict';
  root.EduSolosAmoGuia = function (x) {
    const { CAPS, S, ST_EST, IT, WH, empty, W0, SIEVES, ST, DEST, PASS, SYS, fmtG, mass, num } = x;

    // resumo do relógio: tempo do ensaio e o que está correndo
    function clockInfo() {
      const rows = [];
      const ins = CAPS.filter(function (c) { return c.slot && c.slot[0] === 'est'; });
      const estOkT = S.estSP >= 105 && S.estSP <= 110;
      if (ins.length) {
        const tm = hm(Math.min.apply(null, ins.map(function (c) { return c.estOk; })));
        if (!estOkT) rows.push(['Estufa ' + Math.round(S.estT) + ' °C', 'ajuste 105–110 °C!', 'est-warn']);
        else rows.push(['Estufa ' + Math.round(S.estT) + ' °C', tm + (ST_EST.open ? ' (aberta)' : ''), 'est-ok']);
      } else if (!estOkT && CAPS.some(function (c) { return c.M1 != null && c.M2 == null; })) {
        rows.push(['Estufa ' + Math.round(S.estT) + ' °C', 'ajuste 105–110 °C!', 'est-warn']);
      }
      const hot = CAPS.filter(function (c) { return c.hot && c.slot && c.slot[0] === 'des'; });
      if (hot.length) rows.push(['Dessecador', hm(Math.min.apply(null, hot.map(function (c) { return c.coolH || 0; }))) + ' de 30 min']);
      if (S.sacoH != null && IT.bandeja.lot && IT.bandeja.lot.w > WH + 0.006) rows.push(['Secagem ao ar', hm(S.h - S.sacoH)]);
      return { h: S.h, rows: rows };
    }
    // sugestões para a janela do relógio, conforme o que está correndo
    function timeSugs() {
      const out = [];
      const ins = CAPS.filter(function (c) { return c.slot && c.slot[0] === 'est'; });
      if (ins.length && !ST_EST.open) {
        const mh = Math.min.apply(null, ins.map(function (c) { return c.estOk; }));
        if (mh < 24) out.push(['Até 24 h na estufa', 24 - mh]);
      }
      const hot = CAPS.filter(function (c) { return c.hot && c.slot && c.slot[0] === 'des'; });
      if (hot.length) out.push(['Até as cápsulas esfriarem', Math.max(0.05, 0.5 - Math.min.apply(null, hot.map(function (c) { return c.coolH || 0; })) + 0.01)]);
      const bd = IT.bandeja.lot;
      if (S.sacoH != null && bd && bd.w > WH + 0.006) out.push(['Até o solo secar ao ar', Math.ceil(14 * Math.log((bd.w - WH) / 0.005))]);
      return out;
    }
    function hm(h) { const t = Math.round(h * 60); return Math.floor(t / 60) + ' h ' + String(t % 60).padStart(2, '0') + ' min'; }
    // o próximo passo: [dica, peça a pegar, onde usar]
    function next(held) {
      if (S.done) return ['A amostra está pronta para os ensaios.', null, null];
      const fase = function (c) {
        if (c.M3 == null) return 0; if (empty(c)) return 1; if (c.M1 == null) return 2; if (c.M2 != null) return 7;
        if (c.slot && c.slot[0] === 'est') return 4;
        return !root.EduSolosOven.pronta(c) ? 3 : c.hot ? 5 : 6;   // menos de 16 h ainda pede estufa
      };
      const st = CAPS.map(fase), peg = IT.pegador, hc = held && held.kind === 'capsula' ? held : peg.cap;
      // com uma cápsula na mão, a vez é dela; senão, a da primeira que está nessa fase
      const vez = function (k) { return hc && fase(hc) === k ? hc : CAPS.filter(function (c, i) { return st[i] === k; })[0]; };
      // a cápsula quente vai no pegador; a fria, na mão
      const leva = function (c, msg, alvo) {
        if (peg.cap === c) return [msg, 'pegador', alvo];
        return x.quente(c) ? ['A cápsula C-' + c.n + ' está quente. Pegue com o pegador, em cima da estufa.', 'pegador', c.id] : [msg, c.id, alvo];
      };
      const abra = ['Clique na estufa para abrir a porta.', null, 'est'];
      const foraT = S.estSP < 105 || S.estSP > 110, inEst = st.some(function (s) { return s >= 4; });
      if (st.some(function (s) { return s >= 2 && s < 7; }) || (S.sacoH == null && IT.saco.lot && IT.saco.lot.md > 0.05 && st.every(function (s) { return s < 2; }))) {
        if (!inEst) {
          const s = Math.min.apply(null, st), c = vez(s);
          if (s === 0) return ['Leve a cápsula C-' + c.n + ' vazia à balança de precisão.', c.id, 'balC'];
          if (s === 1) return empty(IT.concha) ? ['Pegue a concha e encha na bacia.', 'concha', 'saco'] : ['Ponha o solo na cápsula C-' + c.n + '.', 'concha', c.id];
          if (s === 2) return ['Leve a cápsula C-' + c.n + ' com solo à balança de precisão.', c.id, 'balC'];
          if (foraT) return ['Ajuste a estufa para 105 °C a 110 °C nos botões + e −.', null, 'est'];
          return ST_EST.open ? leva(c, 'Ponha a cápsula C-' + c.n + ' na estufa.', 'est') : abra;
        }
        const fora = vez(3);
        if (fora) return ST_EST.open ? leva(fora, fora.estH > 0 ? 'A cápsula C-' + fora.n + ' ficou menos de 16 h entre 105 °C e 110 °C. Ponha de volta na estufa.' : 'Ponha também a cápsula C-' + fora.n + ' na estufa.', 'est') : fora.estH > 0 ? ['A cápsula C-' + fora.n + ' ainda precisa de estufa: menos de 16 h entre 105 °C e 110 °C. Abra a porta.', null, 'est'] : abra;
        if (hc && fase(hc) === 5) return leva(hc, 'Ponha a cápsula C-' + hc.n + ' no dessecador para esfriar.', 'des');
        const hot = CAPS.filter(function (c, i) { return st[i] === 5; });
        const solta = hot.filter(function (c) { return !(c.slot && c.slot[0] === 'des'); })[0];
        if (solta) return leva(solta, 'Ponha a cápsula C-' + solta.n + ' no dessecador para esfriar.', 'des');
        const ins = CAPS.filter(function (c, i) { return st[i] === 4; });
        if (ins.length) {
          if (foraT) return ['Ajuste a estufa para 105 °C a 110 °C nos botões + e −.', null, 'est'];
          if (ins.some(function (c) { return !root.EduSolosOven.pronta(c, true); })) return ST_EST.open ? ['Feche a porta da estufa.', null, 'porta'] : ['Passe o tempo (R) até completar 24 h na estufa.', null, null];
          return ST_EST.open ? leva(ins[0], '', 'des') : abra;
        }
        if (hot.length) return ['Passe uns 30 min (R) para as cápsulas esfriarem.', null, null];
        const fria = vez(6);
        if (fria) return ['Leve a cápsula C-' + fria.n + ' fria à balança de precisão.', fria.id, 'balC'];
      }
      const co = IT.concha.lot, sacoCheio = S.sacoH == null && IT.saco.lot && IT.saco.lot.md > 0.05;
      if (co && co.md > 0.001 && co.w > W0 - 0.005 && sacoCheio) return ['Devolva à bacia o solo que sobrou na concha.', 'concha', 'saco'];
      if (sacoCheio) return ['Despeje a bacia na bandeja grande para secar ao ar.', 'saco', 'bandeja'];
      if (x.umido(IT.bandeja.lot)) return ['Passe o tempo (R) até o solo secar ao ar.', null, null];
      if (!S.auto) {
        const mo = IT.almofariz, mao = IT.maoB.inMor ? 'maoB' : IT.maoP.inMor ? 'maoP' : null;
        if (empty(mo)) return ['Com a concha, passe uma porção da bandeja para o almofariz.', 'concha', empty(IT.concha) ? 'bandeja' : 'almofariz'];
        if (mo.lot.br < 1) return mao ? ['Segure o clique na mão de gral para destorroar.', null, mao] : ['Ponha a mão de gral com borracha no almofariz.', 'maoB', 'almofariz'];
        return ['Torrões desfeitos. Devolva o solo do almofariz para a bandeja.', 'almofariz', 'bandeja'];
      }
      const bd = IT.bandeja.lot;
      if (bd && bd.md > 0.05 && !S.nsplit) return ['Leve a bandeja grande ao repartidor.', 'bandeja', 'rep'];
      const cheia = SIEVES.filter(function (s) { return s.onF && s.un && s.un.md > 0.001; })[0];
      if (cheia && !cheia.tampa && !(held && held.kind === 'fundo')) return ['Ponha a tampa na peneira: sem ela, o fino vira poeira.', 'tampa', cheia.id];
      if (cheia) return ['Pegue o conjunto pelo fundo e segure o clique para peneirar.', 'fundo', null];
      const tampada = SIEVES.filter(function (s) { return s.tampa; })[0]; if (tampada && !(held && held.kind === 'fundo')) return ['Tire a tampa da peneira.', 'tampa', null];
      const pans = ['pan1', 'pan2', 'pan3', 'pan4'].map(function (k) { return IT[k]; });
      // repartir pede uma bandeja vazia em cada saída
      const repartir = function (msg, id) {
        const sl = ST.rep.slots, cheiaRep = sl.filter(function (s) { return s.it && !empty(s.it); })[0];
        if (cheiaRep) return ['Tire do repartidor a bandeja com solo e apoie na mesa.', cheiaRep.it.id, null];
        const vazia = pans.filter(function (q) { return empty(q) && !q.slot; })[0];
        if (sl.some(function (s) { return !s.it; }) && vazia) return ['Encaixe uma bandeja pequena vazia no repartidor.', vazia.id, 'rep'];
        return [msg, id, 'rep'];
      };
      const fl = IT.fundo.lot;
      if (fl && fl.md > 0.005) {
        const d = DEST.filter(function (q) { return q.s === fl.sv && !fl.ret && !S.dest[q.k]; })[0];
        if (d && fl.md > d.need * 2.2) return repartir('Há solo demais no fundo para ' + d.n.toLowerCase() + '. Leve ao repartidor para dividir.', 'fundo');
        const vazia = pans.filter(empty)[0];
        return d ? ['Despeje o fundo na bandeja de ' + d.n.toLowerCase() + ', na prateleira.', 'fundo', 'dest:' + d.k] : ['Despeje o fundo numa bandeja pequena vazia.', 'fundo', vazia ? vazia.id : null];
      }
      const d = DEST.filter(function (q) { return !S.dest[q.k]; })[0];
      if (!d) return ['', null, null];
      // porção já peneirada, numa bandeja pequena, para uma das bandejas que faltam
      for (let i = 0; i < DEST.length; i++) {
        const q = DEST[i], b = q.s && !S.dest[q.k] ? pans.filter(function (x) { return !empty(x) && !x.lot.ret && x.lot.sv === q.s && x.lot.md >= q.need * 0.995; })[0] : null;
        if (b && b.lot.md > q.need * 2.2) return repartir('Há solo demais para ' + q.n.toLowerCase() + '. Reparta de novo.', b.id);
        if (b) return ['Despeje a porção na bandeja de ' + q.n.toLowerCase() + ', na prateleira.', b.id, 'dest:' + q.k];
      }
      const p = pans.filter(function (q) { 
        if (empty(q) || q.lot.ret) return false;
        if (!d.s) return !q.lot.sv && !q.lot.moido && q.lot.md >= d.need * 0.995;
        const antes = q.lot.sv ? PASS[q.lot.sv] || 0 : 1;   // já passou numa mais grossa: rende mais na fina
        return PASS[d.s] < antes && q.lot.md * PASS[d.s] / antes >= d.need * 0.995;
      }).sort(function (a, b) { return a.lot.md - b.lot.md; })[0];
      if (!d.s) {
        if (p && p.lot.md > d.need * 2.2) return repartir('A granulometria pede cerca de 1 kg. Reparta esta porção de novo.', p.id);
        return ['Despeje uma porção sem peneirar na bandeja de granulometria.', p ? p.id : null, 'dest:gra'];
      }
      const pen = SIEVES.filter(function (s) { return s.size === d.s; })[0], outra = SIEVES.filter(function (s) { return s.onF && s !== pen; })[0];
      const comRet = held && held.kind === 'sieve' && x.sieveAll(held) ? held : SIEVES.filter(function (s) { return s !== pen && x.sieveAll(s); })[0];
      if (comRet) {
        const bacia = !x.naoMistura(x.sieveAll(comRet), IT.saco);
        return ['Devolva o que ficou na ' + comRet.name.toLowerCase() + (bacia ? ' à bacia.' : ' à bandeja grande.'), comRet.id, bacia ? 'saco' : 'bandeja'];
      }
      if (held && held.kind === 'sieve' && held !== pen) return ['Guarde a ' + held.name.toLowerCase() + ' no suporte.', held.id, 'rack'];
      if (outra) return ['Tire a ' + outra.name.toLowerCase() + ' do fundo e guarde no suporte.', outra.id, 'rack'];
      if (!pen.onF) return [d.n + ' pede o que passa em ' + d.s + ': ponha essa peneira sobre o fundo.', pen.id, 'fundo'];
      return ['Despeje uma porção na peneira de ' + d.s + '.', p ? p.id : null, pen.id];
    }

    // o que pode ter saído errado: aparece no menu durante o ensaio e no resumo no fim
    function issues() {
      const out = [];
      const u = x.umid();
      if (S.done && !u) out.push('A umidade natural não foi determinada.');
      else if (S.done && u && u.n < 3) out.push('A umidade natural saiu de ' + u.n + ' cápsula(s); a norma pede ao menos três.');
      if (CAPS.some(function (c) { return c.M2 != null && c.estAt < 16; })) out.push('Alguma cápsula saiu da estufa antes de 16 h entre 105 °C e 110 °C.');
      if (CAPS.some(function (c) { return c.estLow > 0.25; })) out.push('Parte da secagem na estufa foi abaixo de 100 °C. Para este solo a norma pede de 105 °C a 110 °C (60 °C a 65 °C só para solos orgânicos).');
      if (CAPS.some(function (c) { return c.estHigh > 0.5; })) out.push('A estufa passou de 115 °C com cápsulas dentro.');
      if (CAPS.some(function (c) { return c.hM1 != null && S.sacoH != null && c.hM1 > S.sacoH; })) out.push('Parte das cápsulas foi enchida depois de começar a secagem ao ar.');
      if (S.porc) out.push('A mão de gral de porcelana quebrou grãos. A norma pede mão revestida de borracha.');
      if (S.warnMass && !S.done) out.push('Sobrou menos solo do que as bandejas que faltam pedem. Reinicie o ensaio pelo menu.');
      return out;
    }
    // passo a passo do ensaio, com o que já foi feito
    function steps() {
      const n = function (f) { return CAPS.filter(f).length; };
      const bd = IT.bandeja.lot;
      return SYS.steps([
        ['Pesar as três cápsulas vazias na balança de precisão', n(function (c) { return c.M3 != null; }), 3],
        ['Encher cada cápsula com a concha e pesar com o solo úmido', n(function (c) { return c.M1 != null; }), 3],
        ['Ajustar a estufa para 105 °C a 110 °C', S.estSP >= 105 && S.estSP <= 110 ? 1 : 0, 1],
        ['Deixar as cápsulas 24 h na estufa', n(function (c) { return root.EduSolosOven.pronta(c, c.slot && c.slot[0] === 'est'); }), 3],
        ['Esfriar no dessecador e pesar as cápsulas secas', n(function (c) { return c.M2 != null; }), 3],
        ['Despejar a bacia na bandeja grande e secar ao ar', S.sacoH != null && !(bd && !bd.ret && bd.w > WH + 0.006) ? 1 : 0, 1],
        ['Destorroar no almofariz com a mão de gral de borracha', S.auto ? 1 : 0, 1],
        ['Repartir a amostra no repartidor', S.nsplit ? 1 : 0, 1],
        ['Peneirar e encher as quatro bandejas da prateleira', DEST.filter(function (d) { return S.dest[d.k]; }).length, 4]
      ]);
    }

    function infoText(k) {
      const it = IT[k], s = ST[k];
      if (s) {
        if (s.dest) { const l = S.dest[s.dest.k]; return [s.name, s.dest.use + (l ? ' Pronta: ' + fmtG(l.md) + ' seco.' : '')]; }
        if (k === 'est') return [s.name, 'Está a ' + Math.round(S.estT) + ' °C. ' + s.info];
        if (k === 'des') return [s.name, s.info];
        return [s.name, s.info];
      }
      if (!it) return null;
      const m = mass(it.lot);
      switch (it.kind) {
        case 'saco': return ['Bacia com a amostra SP-01', S.sacoH != null ? (m > 0.005 ? 'Com ' + fmtG(m) + (it.lot.ret ? ' de grãos retidos na peneira de ' + it.lot.ret + '. Pode ficar aqui para descarte, ir ao almofariz ou a uma peneira mais grossa.' : ' de solo.') : 'Vazia.') : 'Amostra A3 (1,00 a 1,45 m). ' + (m > 0.05 ? 'Cerca de ' + num(m, 1) + ' kg com torrões.' : 'Vazia.')];
        case 'concha': return ['Concha', 'Leva cerca de 600 g. ' + (m > 0.0005 ? 'Agora tem ' + fmtG(m) + '.' : 'Vazia.')];
        case 'capsula': {
          let t = it.M3 == null ? 'Ainda não foi pesada vazia.' : 'Vazia: ' + num(it.M3, 2) + ' g.';
          if (it.M1 != null) t += ' Com solo úmido: ' + num(it.M1, 2) + ' g.';
          if (it.slot && it.slot[0] === 'est') t += ' Na estufa há ' + Math.floor(it.estH) + ' h (' + Math.floor(it.estOk) + ' h entre 105 °C e 110 °C).';
          else if (it.hot) t += ' Quente.';
          return [it.name, t];
        }
        case 'bandeja': return ['Bandeja grande', (m > 0.05 ? num(m, 1) + ' kg de solo. ' : 'Sem solo. ') + 'Vazia pesa ' + num(it.tare, 2) + ' kg.'];
        case 'almofariz': return ['Almofariz', m > 0.01 ? (it.lot.br < 1 ? 'Com torrões.' : 'Solo destorroado.') : 'Vazio.'];
        case 'pegador': return [it.name, it.cap ? 'Com a cápsula C-' + it.cap.n + '. Q deixa na bancada.' : 'Tira da estufa uma cápsula quente por vez.'];
        case 'mao': return [it.name, it.rubber ? 'Ponta revestida de borracha.' : 'Ponta de porcelana.'];
        case 'pan': return ['Bandeja pequena', m > 0.005 ? fmtG(it.lot.md) + ' seco' + (it.lot.sv && it.lot.sv !== 'mist' ? ', < ' + it.lot.sv : '') + '.' : 'Vazia.'];
        case 'sieve': return [it.name, it.ret > 1e-5 ? 'Com ' + fmtG(it.ret) + ' de grãos retidos. Devolva à bacia antes de guardar.' : it.onF ? 'Sobre o fundo.' : 'Ponha sobre o fundo para peneirar.'];
        case 'fundo': return ['Fundo', m > 0.005 ? fmtG(it.lot.md) + ' seco.' : 'Vazio.'];
      }
      return [it.name, ''];
    }
    // o quadro branco tem 6 linhas para as 9 etapas
    function boardSteps() {
      const s = steps(), d = function (a, b) { return { done: s[a].done && s[b == null ? a : b].done }; };
      return [d(0, 1), d(2, 3), d(4), d(5), d(6), d(7, 8)];
    }

    return { clockInfo: clockInfo, timeSugs: timeSugs, hm: hm, next: next, issues: issues, steps: steps, infoText: infoText, boardSteps: boardSteps };
  };
})(this);
