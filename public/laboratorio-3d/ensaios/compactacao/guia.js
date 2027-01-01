// Ensaio 8, regras: a dica, as etapas, as fichas das peças e o relógio.
(function (root) {
  'use strict';
  root.EduSolosPcGuia = function (x) {
    const { sc, S, IT, ST, SYS, NORMA, num } = x, mol = IT.mol, conc = IT.concha, band = IT.band, O = root.EduSolosOven;
    // o próximo passo: [dica, peça a pegar, onde usar]
    function next(held) {
      const c = x.ultima(), m = S.mol, n = m.cams.length, co = S.corpo, basta = x.basta(), l = x.onde(mol), p = S.pts.length + 1;
      if (S.done) return ['Ensaio concluído. Esc abre o menu para sair ou refazer.', null, null];
      if (x.session.active()) return ['Esc ou botão direito volta.', null, null]; if (x.bal.moving('bal') || x.pesaG.moving('balG')) return ['Espere a balança estabilizar.', null, null];
      if (IT.esp.carga) return band.slot || band.hot ? x.secagem(held) || ['Traga a bandeja de cápsulas de volta à bancada.', 'band', null] : ['Ponha a amostra numa cápsula da bandeja.', 'esp', 'band'];
      if (co && co.onde === 'tray' && co.aberto && co.amostras && co.amostras < NORMA.amostras && !held) return ['Com a espátula, tire a segunda amostra, da outra metade.', 'esp', 'tray']; if (co && co.amostras === 1 && held === IT.esp) return ['Tire a segunda amostra, da outra metade.', 'esp', 'tray'];
      const um = x.umida(held); if (um) return um; if (band.slot || band.hot || x.faltaSeca().length) { const s = x.secagem(held); if (s) return s; }
      if (S.folha === 'usada') return ['Ponha o papel com as folhas usadas.', 'folha', 'papel'];
      if (S.Mm == null) return ['Pese o molde vazio na balança de 20 kg.', 'mol', 'balG'];
      if (co) {
        if (co.onde !== 'tray') return ['Leve o corpo de prova à bandeja.', 'corpo', 'tray']; if (!co.aberto) return ['Com a espátula, abra o corpo de prova ao meio.', 'esp', 'tray']; if (co.amostras < NORMA.amostras) return ['Com a espátula, tire solo do centro do corpo de prova.', 'esp', 'tray'];
        if (!basta && conc.load) return ['Devolva à bandeja o solo que sobrou na concha.', 'concha', 'tray']; if (!basta) return ['Clique na bandeja para desmanchar o corpo de prova com as mãos.', null, 'tray'];
      }
      const devolve = ['Devolva à bandeja o solo que sobrou na concha.', 'concha', 'tray'];
      if (n) {
        if (l === 'ext') return !IT.trava.slot ? ['Ponha o prato de trava em cima do molde.', 'trava', 'ext'] : !S.presa ? ['Clique no extrator para levantar os tirantes e apertar as borboletas.', null, 'ext'] : ['Clique no extrator, segure e leve a alavanca para cima e para baixo.', null, 'ext']; if (m.pt) return ['Ponha o molde no extrator.', 'mol', 'ext'];
        if (m.rasa) return S.papel ? held === mol ? ['Pouse o molde na bancada. Ele pousa de cabeça para baixo.', 'mol', null] : x.virado() ? ['Com a mão vazia, tire o papel-filtro do solo.', null, 'mol'] : ['Vire o molde de cabeça para baixo na bancada.', 'mol', null] : m.rasa < 2 ? held === mol ? ['Pouse o molde na bancada.', 'mol', null] : ['Com a régua, rase também a face de baixo.', 'regua', 'mol'] : ['Pese o molde com o solo.', 'mol', 'balG'];
        if (x.pronto()) {
          if (conc.load) return devolve; if (x.noChao() || held === IT.prato) return ['Leve o conjunto de volta à bancada.', 'prato', null]; if (S.porcas) return ['Clique no conjunto para soltar as porcas.', null, 'prato'];
          return x.comColar() ? ['Clique de novo para girar e tirar o cilindro complementar.', null, 'prato'] : ['Com a régua, rase o solo na borda do molde.', 'regua', 'prato'];
        }
        if (!c.n && c.m < x.faixa().serve) return ['Complete a ' + n + 'ª camada com a concha.', 'concha', 'prato']; if (!x.falta(c)) return ['Ponha a ' + (n + 1) + 'ª camada com a concha.', 'concha', 'prato'];
        return x.noChao() ? ['Dê ' + (c.n ? 'os ' + x.falta(c) + ' golpes que faltam' : NORMA.golpes + ' golpes') + ' na ' + n + 'ª camada, bem espalhados.', 'soq', 'prato'] : ['Leve o conjunto à base de concreto, no chão.', 'prato', 'chao'];
      }
      if (basta) return x.secagem(held) || ['Confira a curva no caderno (C).', null, 'caderno'];
      if (!S.dose) { if (conc.load) return devolve; return !S.regou && S.p250 < x.alvo() - 2 ? ['Meça ' + x.alvo() + ' cm³ de água na proveta para o ' + p + 'º ponto.', 'pisseta', 'p250'] : ['Pingue a água por toda a bandeja.', 'p250', 'tray']; }
      if (S.solo.mist < 1) return conc.load ? devolve : ['Com a mão vazia, clique na bandeja e misture até ficar de uma cor só.', null, 'tray'];
      if (l === 'ext' && S.presa) return ['Clique no extrator para soltar a trava.', null, 'ext'];
      if (!x.naBase()) return !S.papel ? S.folha ? ['Ponha o papel-filtro no prato-base.', 'folha', 'prato'] : ['Pegue uma folha de papel-filtro na pilha.', null, 'papel'] : ['Encaixe o molde no prato-base.', 'mol', 'prato'];
      return !x.comColar() ? ['Encaixe o cilindro complementar sobre o molde.', 'colar', 'prato'] : !S.porcas ? ['Clique no conjunto para apertar as porcas.', null, 'prato'] : ['Ponha a 1ª camada com a concha, ainda na bancada.', 'concha', 'prato'];
    }
    function steps() {
      const N = Math.max(NORMA.pontos, S.pts.length), u = x.usadas(), r = x.resultados();
      return SYS.steps([['Pesar o molde vazio', S.Mm != null ? 1 : 0, 1], ['Juntar a água de cada ponto e misturar com as mãos', Math.min(N, S.pts.length + (S.dose && S.solo.mist >= 1 && !S.corpo && !S.mol.pt ? 1 : 0)), N], ['Compactar em 3 camadas de ' + NORMA.golpes + ' golpes', S.pts.length, N], ['Desmontar, rasar as duas faces e pesar', S.pts.length, N], ['Tirar duas amostras do centro para a umidade', u.length, N * NORMA.amostras],
        ['Deixar as cápsulas 24 h na estufa', u.length >= NORMA.pontos * NORMA.amostras && u.every(function (c) { return O.pronta(c, x.onde(band) === 'est'); }) ? 1 : 0, 1], ['Esfriar e pesar as cápsulas secas', u.filter(function (c) { return c.Md != null; }).length, N * NORMA.amostras], ['Achar a umidade ótima e a densidade máxima', S.done && r.otimo ? 1 : 0, 1]]);
    }
    function boardSteps() { return steps().map(function (q) { return { done: q.done }; }); }
    function infoText(id) {
      const it = IT[id], st = ST[id], m = S.mol, n = m.cams.length; if (st) return [st.name, id === 'tray' ? 'Solo a ' + num(S.solo.wc * 100, 1) + ' % de umidade, pela água que já entrou.' + (S.solo.mist < 1 ? ' Falta misturar.' : '') : st.info || ''];
      switch (it.kind) {
        case 'papel_filtro': return [it.name, S.folha === 'usada' ? 'Ponha com as folhas usadas, ao lado da pilha.' : 'Vai no prato-base, embaixo do molde.'];
        case 'pisseta': return [it.name, 'Água destilada. Meça na proveta antes de juntar ao solo.']; case 'proveta250': return [it.name, S.p250 > 0.5 ? 'Com ' + num(S.p250, 0) + ' cm³ de água. Pingue com a mão na boca, em gotas.' : 'Vazia. Mede a água de cada ponto.'];
        case 'soquete': return [it.name, 'Cai de 30,5 cm dentro do tubo. Todo golpe tem a mesma energia.']; case 'colar': return [it.name, 'Segura o solo da última camada, que passa da borda do molde.'];
        case 'molde': return [it.name, n ? (m.pt ? 'Com o ponto ' + m.pt.n + ', já pesado.' : S.papel ? 'Topo raso. Falta tirar o papel de baixo.' : m.rasa < 2 ? 'Falta rasar a face de baixo.' : 'Duas faces rasas. Falta pesar.') : S.Mm != null ? 'Vazio: ' + num(S.Mm, 0) + ' g. Volume de 1.000 cm³.' : 'Vazio. Pese antes de usar.'];
        case 'concha': return [it.name, it.load ? 'Com uns ' + num(it.load, 0) + ' g de solo.' : 'Leva o solo da bandeja ao molde.']; case 'prato': return [it.name, x.montado() ? 'Conjunto montado, com ' + n + ' de ' + NORMA.camadas + ' camadas.' : 'Leva o molde, o cilindro complementar e as porcas. Monte na bancada.']; case 'regua': return [it.name, 'Corta o excesso de solo na borda do molde.'];
        case 'esp': return [it.name, it.carga ? 'Com a amostra do ponto ' + it.carga.de + '. Ponha numa cápsula.' : 'Abre o corpo de prova e tira a amostra do centro.']; case 'trava': return [it.name, 'Vai em cima do molde, no extrator. Segura o molde enquanto o solo sai pelo furo.']; case 'corpo_prova': return [it.name, 'Leve à bandeja com o solo.'];
        case 'band_cap': return [it.name, (it.hot ? 'Quente: use as luvas térmicas. ' : '') + x.usadas().length + ' de ' + sc.CAPS.length + ' cápsulas com solo.']; case 'capsula': return [it.name, 'Vazia: ' + num(it.tare, 2) + ' g.' + (it.de ? ' Ponto ' + it.de + '.' : '') + (it.Mu != null ? ' Úmida: ' + num(it.Mu, 2) + ' g.' : '')];
      }
      return [it.name, ''];
    }
    function clockInfo() { return { h: S.h, rows: x.relogio() }; }
    return { next: next, steps: steps, boardSteps: boardSteps, infoText: infoText, clockInfo: clockInfo };
  };
})(this);
