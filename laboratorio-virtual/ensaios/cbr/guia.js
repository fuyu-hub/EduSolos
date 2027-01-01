// Ensaio 9, regras: a dica, as etapas, as fichas das peças e o relógio.
(function (root) {
  'use strict';
  root.EduSolosCbrGuia = function (x) {
    const { sc, S, IT, ST, SYS, NORMA, num } = x, mol = IT.mol, conc = IT.concha, band = IT.band, O = root.EduSolosOven, K = x.K, ORD = ['', '1ª', '2ª', '3ª', '4ª', '5ª'];
    // moldar: do molde vazio ao conjunto pronto para a água; null quando acabou
    function moldar(held) {
      const c = x.ultima(), m = S.mol, n = m.cams.length, A = K.A, devolve = ['Devolva à bandeja o solo que sobrou na concha.', 'concha', 'tray'];
      if (S.folha === 'usada') return ['Ponha o papel com as folhas usadas.', 'folha', 'papel']; if (A.imH > 0) return null; if (A.molde) {
        if (!A.porcas) return ['Clique no conjunto para apertar as porcas.', null, 'cj']; if (!A.haste) return ['Ponha o prato com haste em cima do solo.', 'haste', 'cj']; if (!A.sobre) return ['Ponha a sobrecarga de 4.540 g, em volta da haste.', 'sobre', 'cj']; return null;
      }
      if (S.Mm == null) return ['Pese o molde vazio na balança de 20 kg.', 'mol', 'balG'];
      if (n) {
        if (S.Mt != null) return !S.papel2 ? held === mol ? ['Pouse o molde na bancada e pegue outra folha de papel-filtro.', 'mol', null] : S.folha ? ['Ponha o papel-filtro no prato perfurado.', 'folha', 'cj'] : ['Pegue outra folha de papel-filtro na pilha.', null, 'papel'] : ['Encaixe o molde, invertido, no prato perfurado.', 'mol', 'cj'];
        if (m.rasa && S.papel === 'molde') return x.virado() ? ['Com a mão vazia, tire o papel-filtro do solo.', null, 'mol'] : ['Pouse o molde na bancada. Ele fica de cabeça para baixo.', 'mol', null]; if (m.rasa && x.naBase()) return [held === mol ? 'Pouse o molde na bancada.' : 'Tire o molde do prato-base e pouse na bancada.', 'mol', null]; if (m.rasa) return ['Pese o molde com o solo.', 'mol', 'balG'];
        if (x.horaDaUmidade() && x.faltaAmostra() > 0) return ['Com a espátula, tire a ' + ORD[x.usadas().length + 1] + ' amostra da bandeja, para a umidade.', 'esp', 'tray'];
        if (x.pronto()) { if (conc.load) return devolve; if (x.noChao() || held === IT.prato) return ['Leve o conjunto de volta à bancada.', 'prato', null]; if (S.porcas) return ['Clique no conjunto para soltar as porcas.', null, 'prato']; return x.comColar() ? ['Clique de novo para girar e tirar o cilindro complementar.', null, 'prato'] : ['Com a régua, rase o solo na borda do molde.', 'regua', 'prato']; }
        if (!c.n && c.m < x.faixa().serve) return ['Complete a ' + ORD[n] + ' camada com a concha.', 'concha', 'prato']; if (!x.falta(c)) return ['Ponha a ' + ORD[n + 1] + ' camada com a concha.', 'concha', 'prato'];
        return x.noChao() ? ['Dê ' + (c.n ? 'os ' + x.falta(c) + ' golpes que faltam' : NORMA.golpes + ' golpes') + ' na ' + ORD[n] + ' camada, bem espalhados.', 'soq', 'prato'] : ['Leve o conjunto à base de concreto, no chão.', 'prato', 'chao'];
      }
      if (!x.comDisco()) return ['Ponha o disco espaçador no prato-base.', 'disco', 'prato']; if (!S.papel) return S.folha ? ['Ponha o papel-filtro sobre o disco espaçador.', 'folha', 'prato'] : ['Pegue uma folha de papel-filtro na pilha.', null, 'papel']; if (!x.naBase()) return ['Encaixe o molde no prato-base.', 'mol', 'prato'];
      return !x.comColar() ? ['Encaixe o cilindro complementar sobre o molde.', 'colar', 'prato'] : !S.porcas ? ['Clique no conjunto para apertar as porcas.', null, 'prato'] : ['Ponha a 1ª camada com a concha, ainda na bancada.', 'concha', 'prato'];
    }
    // do tanque à prensa, para um corpo de prova
    function escorrer(k, held) {
      const o = x.onde(k.it), id = k.it.id, nome = 'o corpo de prova ' + k.n; if (o === 'tanque') return k.relogio ? ['Clique ' + 'no corpo de prova ' + k.n + ' para tirar o relógio comparador.', null, id] : ['Leve ' + nome + ' à grelha de escorrer.', id, 'escorre'];
      return !o && (k.esc < x.GOTA || (k.haste && held === k.it)) ? ['Ponha ' + nome + ' na grelha de escorrer.', id, 'escorre'] : null;
    }
    function romper(k) {
      const o = x.onde(k.it), id = k.it.id; if (k.haste) return ['Clique no corpo de prova ' + k.n + ' para tirar o prato com a haste.', null, id]; if (o !== 'prensa') return ['Leve o corpo de prova ' + k.n + ' ao prato da prensa.', id, 'prensa'];
      return !k.zerado ? ['Clique na prensa para subir o prato e assentar o pistão.', null, 'prensa'] : ['Clique na prensa para ' + (k.d ? 'continuar a' : 'começar a') + ' penetração.', null, 'prensa'];
    }
    function espera(l) { return l && /^Passe o tempo/.test(l[0]); }
    // o próximo passo: [dica, peça a pegar, onde usar]
    function next(held) {
      const A = K.A, B = K.B; if (S.done) return ['Ensaio concluído. Esc abre o menu para sair ou refazer.', null, null];
      if (x.session.active()) return ['Esc ou botão direito volta.', null, null]; if (x.bal.moving('bal') || x.pesaG.moving('balG')) return ['Espere a balança estabilizar.', null, null];
      if (IT.esp.carga) return ['Ponha a amostra numa cápsula da bandeja.', 'esp', 'band']; const um = x.umida(held); if (um) return um;
      const mo = moldar(held); if (mo) return mo;
      // na água primeiro; as cápsulas vão para a estufa logo depois da leitura inicial e secam enquanto ele incha
      if (!A.imH && x.onde(A.it) !== 'tanque') return ['Leve o conjunto ao tanque de imersão, no chão.', 'cj', 'tanque']; if (!A.relogio && !A.imH) return ['Apoie o relógio comparador na borda do molde, dentro do tanque.', 'relogio', 'cj']; if (A.L[0] == null) return ['Clique no relógio e anote a leitura inicial.', null, 'cj'];
      const temCap = x.usadas().length > 0 && x.usadas().some(function (c) { return c.Md == null; }), se = temCap || band.slot || band.hot ? x.secagem(held) : null; if (!x.usadas().length) return ['Com a espátula, tire a 1ª amostra da bandeja, para a umidade.', 'esp', 'tray']; if (se && !espera(se)) return se;
      if (!x.imersa(A)) { if (x.onde(A.it) !== 'tanque') return ['Devolva o conjunto ao tanque de imersão.', 'cj', 'tanque']; return x.devida(A) != null ? ['Clique no corpo de prova 3 para ler o relógio de ' + x.TL[x.devida(A)] + ' h.', null, 'cj'] : ['Passe o tempo (R) até a leitura de ' + x.proxima(A) + ' h.', null, null]; }
      if (x.devida(A) != null) return ['Clique no corpo de prova 3 para ler o relógio de 96 h.', null, 'cj'];
      const pr = x.naPrensa(); if (pr && pr.pronto && S.pr.h > 0) return ['Baixe o prato na tecla ▼ do indicador.', null, 'desce'];
      if (!A.pronto || !B.pronto) {
        if (pr && !pr.pronto) return romper(pr); const l = [A, B].filter(function (k) { return !k.pronto; }).sort(function (a) { return a.it === held ? -1 : 0; });
        for (let i = 0; i < l.length; i++) { const e = escorrer(l[i], held); if (e) return e; } if (l.some(function (k) { return k.esc < x.GOTA; })) return ['Passe uns 15 min (R) para a água escorrer.', null, null];
        if (pr) return ['Tire da prensa o corpo de prova ' + pr.n + ' e ponha na grelha de escorrer.', pr.it.id, 'escorre']; return romper(l[0]);
      }
      if (se) return se; return ['Abra o caderno (C) e arraste a reta até encostar na curva.', null, 'caderno'];
    }
    function steps() {
      const u = x.usadas(), A = K.A, B = K.B, r = [A, B].filter(function (k) { return k.pronto; }).length, le = A.L.filter(function (v) { return v != null; }).length;
      return SYS.steps([['Pesar o molde vazio', S.Mm != null ? 1 : 0, 1], ['Compactar em 5 camadas de ' + NORMA.golpes + ' golpes', S.mol.cams.filter(function (c) { return !x.falta(c); }).length, NORMA.camadas], ['Tirar duas amostras para a umidade', u.length, NORMA.amostras], ['Rasar e pesar o molde com o solo', S.Mt != null ? 1 : 0, 1], ['Inverter e montar a haste e a sobrecarga', A.sobre ? 1 : 0, 1],
        ['Ler a expansão, do início às 96 h', le, 5], ['Secar e pesar as cápsulas', u.filter(function (c) { return c.Md != null; }).length, NORMA.amostras], ['Escorrer 15 min e tirar a haste', [A, B].filter(function (k) { return k.semHaste; }).length, 2], ['Penetrar os corpos de prova 3 e 4', r, 2], ['Corrigir as curvas e achar o ISC', (A.tanOk ? 1 : 0) + (B.tanOk ? 1 : 0), 2]]);
    }
    function boardSteps() { return steps().map(function (q) { return { done: q.done }; }); }
    function infoText(id) {
      const it = IT[id], st = ST[id], n = S.mol.cams.length; if (st) return [st.name, id === 'tray' ? 'Solo que passou em 19 mm, já na umidade ótima e descansado.' : st.info || ''];
      switch (it.kind) {
        case 'soquete': return [it.name, 'Cai de 45,7 cm dentro do tubo. Todo golpe tem a mesma energia.']; case 'colar': return [it.name, 'Segura o solo da última camada, que passa da borda do molde.']; case 'disco_esp': return [it.name, 'Tem 63,5 mm de altura. Guarda no molde o lugar da sobrecarga.'];
        case 'molde': return [it.name, n ? (S.Mt != null ? 'Com o solo, já pesado. Falta inverter.' : S.mol.rasa ? 'Topo raso. Falta pesar.' : n + ' de ' + NORMA.camadas + ' camadas.') : S.Mm != null ? 'Vazio: ' + num(S.Mm, 0) + ' g. Volume útil de 2.085 cm³.' : 'Vazio. Pese antes de usar.'];
        case 'concha': return [it.name, it.load ? 'Com uns ' + num(it.load, 0) + ' g de solo.' : 'Leva o solo da bandeja ao molde.']; case 'prato': return [it.name, x.montado() ? 'Conjunto montado, com ' + n + ' de ' + NORMA.camadas + ' camadas.' : 'Leva o disco espaçador, o molde e o cilindro complementar. Monte na bancada.']; case 'regua': return [it.name, 'Corta o excesso de solo na borda do molde.'];
        case 'esp': return [it.name, it.carga ? 'Com solo para a umidade. Ponha numa cápsula.' : 'Tira da bandeja a amostra da umidade.']; case 'haste_cbr': return [it.name, 'Vai em cima do solo. A ponta da haste empurra o relógio quando o solo incha.']; case 'papel_filtro': return [it.name, S.folha === 'usada' ? 'Ponha com as folhas usadas, ao lado da pilha.' : 'Vai entre o solo e o metal.']; case 'sobrecarga': return [it.name, 'Um anel em duas metades de 2.270 g. Fazem o papel do pavimento em cima do solo.']; case 'relogio_cbr': return [it.name, 'Cada divisão vale 0,01 mm, e cada volta, 1 mm.'];
        case 'cj_cbr': { const k = x.de(it), l = k.L.filter(function (v) { return v != null; }).pop(); return [it.name, !k.molde ? 'Recebe o molde invertido. A água entra pelos furos.' : k.pronto ? 'Já rompido na prensa.' : k === K.B ? 'Moldado pela equipe a 2 % acima da ótima, com 96 h de imersão.' : k.imH ? num(k.imH, 0) + ' h na água. Última leitura: ' + (l != null ? num(l, 2) + ' mm.' : 'nenhuma.') : 'Moldado por você, na umidade ótima.']; }
        case 'band_cap': return [it.name, (it.hot ? 'Quente: use as luvas térmicas. ' : '') + x.usadas().length + ' de ' + sc.CAPS.length + ' cápsulas com solo.']; case 'capsula': return [it.name, 'Vazia: ' + num(it.tare, 2) + ' g.' + (it.Mu != null ? ' Úmida: ' + num(it.Mu, 2) + ' g.' : '')];
      }
      return [it.name, ''];
    }
    function clockInfo() { return { h: S.h, rows: x.relogioExp().concat(x.relogio()) }; }
    return { next: next, steps: steps, boardSteps: boardSteps, infoText: infoText, clockInfo: clockInfo };
  };
})(this);
