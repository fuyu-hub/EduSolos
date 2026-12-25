// Ensaio 7, regras: a dica, as etapas, as fichas das peças e o relógio.
(function (root) {
  'use strict';
  root.EduSolosSedGuia = function (x) {
    const { sc, S, IT, ST, SYS, NORMA, num } = x, beq = IT.beq, copo = IT.copo, pro = IT.pro, dn = IT.densi, TL = NORMA.tempos;
    function onde(it) { return it.slot && it.slot[0]; }
    // o próximo passo: [dica, peça a pegar, onde usar]
    function next(held) {
      const b = S.beq, c = S.copo, p = S.pro;
      if (S.done) return ['Ensaio concluído. Esc abre o menu para sair ou refazer.', null, null];
      if (x.session.active()) return ['Esc ou botão direito volta.', null, null];
      if (S.gira) return ['Espere o dispersor terminar os ' + NORMA.disp + ' min.', null, null]; if (x.bal.moving('bal')) return ['Espere a balança estabilizar.', null, null];
      // amostra
      if (S.Mu == null) {
        if (onde(beq) !== 'bal') return ['Ponha o béquer vazio na balança de precisão.', 'beq', 'bal']; if (!S.tara) return ['Clique na balança para zerar com o béquer.', null, 'bal'];
        return IT.concha.load ? ['Ponha uns ' + NORMA.massa + ' g de solo no béquer.', 'concha', 'bal'] : ['Com a concha, pegue solo na bacia.', 'concha', 'bacia'];
      }
      if (IT.concha.load && !S.sed) return ['Devolva à bacia o solo que sobrou na concha.', 'concha', 'bacia'];
      if (!S.sol) {
        if (S.p250 > NORMA.sol + 3) return ['Passou do traço. Devolva a solução ao frasco.', 'p250', 'frasco'];
        return S.p250 < NORMA.sol - 3 ? ['Meça ' + NORMA.sol + ' cm³ de defloculante na proveta de 250 cm³.', 'frasco', 'p250'] : ['Junte o defloculante ao solo do béquer.', 'p250', 'beq'];
      }
      if (b.solo) {
        if (b.mex < 1) return onde(beq) === 'bal' ? ['Tire o béquer da balança e pouse na bancada.', 'beq', null] : ['Com a bagueta, misture até todo o solo ficar molhado.', 'bagueta', 'beq'];
        return S.rep < NORMA.repouso ? ['Passe o tempo (R) até completar ' + NORMA.repouso + ' h de repouso.', null, null] : ['Despeje o béquer no copo de dispersão.', 'beq', 'copo'];
      }
      // dispersão
      if (!c.disp && c.vol > 1) {
        if (b.resto) return b.agua ? ['Despeje a água de lavagem no copo.', 'beq', 'copo'] : ['Lave o béquer com a pisseta: ficou solo grudado.', 'pisseta', 'beq'];
        if (x.nivelCopo(c.vol) < 11.4) return ['Complete o copo com água até 5 cm da borda.', 'pisseta', 'copo'];
        return onde(copo) === 'disp' ? ['Clique no dispersor para ligar por ' + NORMA.disp + ' min.', null, 'disp'] : ['Encaixe o copo no dispersor.', 'copo', 'disp'];
      }
      if (c.disp && c.vol > 1) return ['Despeje o copo na proveta de 1.000 cm³.', 'copo', 'pro'];
      if (c.resto) return c.agua ? ['Despeje a água de lavagem na proveta.', 'copo', 'pro'] : ['Lave o copo com a pisseta: ficou solo grudado.', 'pisseta', 'copo'];
      if (p.vol < 997) return ['Complete a proveta com água até o traço de 1.000 cm³.', 'pisseta', 'pro'];
      // temperatura e agitação
      if (!S.sed) {
        if (held === pro && (x.igualou() || onde(pro) === 'banho')) return ['Segure o clique para agitar a proveta por 1 min.', 'pro', null];
        if (!x.igualou()) return onde(pro) === 'banho' ? ['Passe o tempo (R) até a suspensão chegar à temperatura do banho.', null, null] : ['Ponha a proveta no banho, para a temperatura igualar.', 'pro', 'banho'];
        return ['Tire a proveta do banho e segure o clique para agitar por 1 min.', 'pro', null];
      }
      // leituras
      if (!S.sed.corre && !held) return ['Pouse a proveta no lugar das leituras, na bancada.', 'pro', 'mesa'];
      const i = x.proxima(), falta = i < 0 ? 0 : TL[i] - x.t(), dentro = onde(dn) === 'pro';
      if (held === pro) return S.leit.length < 3 ? ['Pouse a proveta no lugar das leituras, na bancada.', 'pro', 'mesa'] : ['Ponha a proveta no banho, sem sacudir.', 'pro', 'banho'];
      if (dentro) return i >= 0 && falta <= 1.01 ? ['Clique na proveta para voltar à leitura.', null, 'pro'] : ['Tire o densímetro devagar e guarde na água limpa.', 'densi', 'limpa'];
      if (held === dn && (i < 0 || falta > 1.01)) return ['Guarde o densímetro na água limpa.', 'densi', 'limpa'];
      const ft = x.faltaT(); if (ft >= 0 && falta > 0.3) return ['Meça a temperatura da suspensão.', 'termo', 'pro'];
      if (S.leit.length >= 3 && onde(pro) !== 'banho' && falta > 0.6) return ['Leve a proveta ao banho, sem sacudir.', 'pro', 'banho'];
      if (i < 0) return ft >= 0 ? ['Meça a temperatura da suspensão.', 'termo', 'pro'] : ['Confira a curva no caderno (C).', null, 'caderno'];
      if (falta > 1.01) return ['Passe o tempo (R) até perto da leitura de ' + x.hora(TL[i]) + '.', null, null];
      return ['Mergulhe o densímetro para a leitura de ' + x.hora(TL[i]) + '.', 'densi', 'pro'];
    }
    function steps() {
      const b = S.beq, c = S.copo, p = S.pro, pas = c.vol > 1 || c.disp;
      return SYS.steps([['Pesar uns ' + NORMA.massa + ' g no béquer', S.Mu != null ? 1 : 0, 1], ['Juntar ' + NORMA.sol + ' cm³ de defloculante e misturar', (S.sol ? 1 : 0) + (b.mex >= 1 ? 1 : 0), 2], ['Deixar ' + NORMA.repouso + ' h em repouso', S.rep >= NORMA.repouso - 0.01 || pas ? 1 : 0, 1], ['Dispersar por ' + NORMA.disp + ' min', c.disp ? 1 : 0, 1],
        ['Passar à proveta e completar 1.000 cm³', p.vol >= 997 ? 1 : 0, 1], ['Igualar a temperatura e agitar por 1 min', S.sed ? 1 : 0, 1], ['Ler aos 30 s, 1 min e 2 min', [0, 1, 2].filter(function (i) { return S.leit[i]; }).length, 3], ['Ler de 4 min a 24 h, com a temperatura', S.leit.slice(3).filter(function (r) { return r && r.T != null; }).length, 9]]);
    }
    function boardSteps() { const s = steps(); return [s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[7]].map(function (q) { return { done: q.done }; }); }
    function infoText(id) {
      const it = IT[id], st = ST[id], b = S.beq, c = S.copo; if (st) return [st.name, st.info || ''];
      switch (id) {
        case 'concha': return [it.name, it.load ? 'Com uns ' + num(it.load, 0) + ' g.' : 'Leva solo da bacia ao béquer.'];
        case 'beq': return [it.name, b.solo && b.sol ? (b.mex < 1 ? 'Solo e defloculante. Falta misturar.' : num(Math.min(NORMA.repouso, S.rep), 1) + ' de ' + NORMA.repouso + ' h em repouso.') : b.solo ? 'Com ' + num(b.solo, 0) + ' g de solo.' : b.agua ? 'Com a água de lavagem.' : b.resto ? 'Ficou solo grudado. Lave com a pisseta.' : 'Vazio.'];
        case 'frasco': return [it.name, 'Hexametafosfato de sódio, 45,7 g em 1.000 cm³. Separa os grãos finos, que sozinhos se grudam.'];
        case 'p250': return [it.name, S.p250 > 0.5 ? 'Com ' + num(S.p250, 0) + ' cm³ de defloculante.' : 'Vazia. Mede o defloculante.'];
        case 'bagueta': return [it.name, 'Mistura o solo com o defloculante.']; case 'pisseta': return [it.name, 'Água destilada: lava os recipientes e completa os níveis.'];
        case 'copo': return [it.name, c.vol > 1 ? (c.disp ? 'Amostra dispersa.' : 'Com a amostra.') : c.agua ? 'Com a água de lavagem.' : c.resto ? 'Ficou solo grudado. Lave com a pisseta.' : 'Vazio.'];
        case 'pro': return [it.name, S.pro.vol < 1 ? 'Vazia.' : S.sed ? 'Sedimentando há ' + tempo(x.t()) + '.' : 'Com ' + num(S.pro.vol, 0) + ' cm³ de suspensão.']; case 'densi': return [it.name, 'Quanto mais solo em suspensão, mais ele flutua.']; case 'termo': return [it.name, 'Mede a temperatura da suspensão depois de cada leitura.'];
      }
      return [it.name, ''];
    }
    function tempo(m) { const s = Math.round(m * 60); return s < 60 ? s + ' s' : s < 3600 ? Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0') + ' s' : Math.floor(s / 3600) + ' h ' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ' min'; }
    function clockInfo() {
      const r = []; if (S.beq.solo && S.beq.mex >= 1) r.push(['Repouso', num(Math.min(NORMA.repouso, S.rep), 1) + ' de ' + NORMA.repouso + ' h']); if (S.sed) { r.push(['Sedimentação', tempo(x.t())]); const i = x.proxima(); if (i >= 0) r.push(['Próxima leitura', x.hora(TL[i])]); } return { h: S.h, rows: r };
    }
    return { next: next, steps: steps, boardSteps: boardSteps, infoText: infoText, clockInfo: clockInfo, tempo: tempo };
  };
})(this);
