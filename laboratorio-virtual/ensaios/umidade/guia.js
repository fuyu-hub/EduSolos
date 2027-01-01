// Ensaio 3, regras: a dica, as etapas, as fichas das peças, o relógio e a comparação dos métodos.
(function (root) {
  'use strict';
  root.EduSolosUmiGuia = function (x) {
    const { S, FRIG_MIN, IT, ALC, mexer, session, ST, fmt } = x;

    function hm(h) {
      const s = Math.round(h * 3600);
      if (s < 90) return s + ' s';
      const m = Math.round(h * 60);
      if (m < 60) return m + ' min';
      return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min';
    }
    function clockInfo() {
      const rows = [];
      if (S.fog.lit) rows.push(['Fogareiro', 'aceso']);
      if (S.alc.burning) rows.push(['Álcool', 'queimando']);
      return { h: S.h, rows: rows };
    }
    function timeSugs() { return []; }

    // ================================================= passo a passo, dica e problemas
    const STEPS = ['Speedy: pesar a amostra (6 a 20 g) e pôr na garrafa', 'Speedy: pôr esferas e cápsula, fechar, sacudir, ler e limpar',
      'Álcool: pesar o pote vazio e com uns 50 g de solo', 'Álcool: queimar de 2 a 3 vezes, mexendo, e pesar seco',
      'Frigideira: pesar com a espátula e com uns 200 g de solo', 'Frigideira: secar no fogo, mexendo, até a massa constante',
      'Comparar os três métodos no caderno'];
    function steps() {
      const sp = S.spd, a = S.alc, f = S.frig;
      const d = [
        sp.reads.length > 0 || ['amostra', 'carregado', 'pronto', 'agitando', 'lido'].indexOf(sp.st) >= 0,
        !!x.speedyResult() && sp.st !== 'lido',
        a.P1 != null && a.P2 != null,
        a.P3 != null && a.burns >= 1,
        f.mt != null && f.mta != null && f.mta - f.mt >= FRIG_MIN,
        !!f.cte,
        S.done
      ];
      return root.EduSolosSystems.steps(STEPS.map(function (t, i) { return [t, d[i] ? 1 : 0, 1]; }));
    }
    function issues() { return S.issues.slice(); }
    // o próximo passo de cada método: [dica, peça a pegar, onde usar]
    function solo(alvo) { return IT.concha.load ? alvo : 'bacia'; }
    function nextSpd() {
      const sp = S.spd;
      if (sp.st === 'carregado') return ['Clique no speedy para enroscar a tampa.', null, 'speedy'];
      if (sp.st === 'pronto') return ['Clique no speedy para pegar e sacudir.', null, 'speedy'];
      if (sp.st === 'agitando') return [sp.lendo ? 'Leia o ponteiro do manômetro e anote.' : 'Sacudindo o speedy.', null, null];
      if (sp.st === 'amostra') return ['Clique no estojo para pôr as esferas e a cápsula de carbureto.', null, 'amp'];
      if (sp.st === 'lido') return [x.speedyResult() ? 'Clique no speedy para abrir e limpar.' : 'Leitura fora da faixa. Clique no speedy para abrir e limpar, e repita com outra massa.', null, 'speedy'];
      if (sp.tare == null) return ['Speedy: leve o recipiente pequeno vazio à balança de precisão.', 'rec', 'bal'];
      if (sp.m == null || sp.m < 0.5) return IT.rec.on === 'bal' ? ['Com a concha, ponha de 6 a 20 g de solo no recipiente.', 'concha', solo('rec')] : ['Ponha o recipiente na balança de precisão.', 'rec', 'bal'];
      if (sp.st === 'fechado') return ['Clique no speedy para desenroscar a tampa.', null, 'speedy'];
      return ['Leve o recipiente com a amostra até a boca do speedy.', 'rec', 'speedy'];
    }
    function nextAlc() {
      const a = S.alc, p = IT.pote;
      if (a.P1 == null) return ['Álcool: leve o pote vazio à balança de precisão (P1).', 'pote', 'bal'];
      if (a.P2 == null) return p.on === 'bal' ? ['Com a concha, ponha uns 50 g de solo no pote (P2).', 'concha', solo('pote')] : ['Ponha o pote na balança de precisão.', 'pote', 'bal'];
      const umido = p.c.mw / (p.c.mw0 || 1) > 0.04;
      if ((a.burns === 0 || umido) && p.on !== 'supA') return ['Leve o pote ao suporte.', 'pote', 'supA'];
      if ((a.burns === 0 || umido) && !x.espIn(p)) return ['Ponha a espátula no pote: ela mexe o solo enquanto o álcool queima.', 'esp', 'pote'];
      if (a.vol >= ALC.min) return ['Acenda o álcool com o fósforo.', 'fosforo', 'pote'];
      if (a.burns === 0) return ['Ponha álcool no pote até cobrir a amostra.', 'alcool', 'pote'];
      if (umido) return ['Ainda úmido: ponha álcool e queime de novo (2 a 3 vezes ao todo).', 'alcool', 'pote'];
      if (a.P1esp !== x.espIn(p)) return a.P1esp ? ['Ponha a espátula no pote: ele foi pesado com ela.', 'esp', 'pote'] : ['Tire a espátula do pote antes de pesar.', 'esp', null];
      return ['Pese o pote com o solo seco (P3).', 'pote', 'bal'];
    }
    function nextFrig(held) {
      const f = S.frig, fr = IT.frig, esp = IT.esp.inC === 'frig';
      if (f.mt == null) return esp ? ['Frigideira: pese com a espátula na balança de 1,5 kg.', 'frig', 'balG'] : ['Frigideira: ponha a espátula na frigideira para pesar as duas.', 'esp', 'frig'];
      if (f.mta == null || (f.heatT <= 0 && f.mta - f.mt < FRIG_MIN)) return fr.on === 'balG' ? ['Com a concha, ponha uns 200 g de solo na frigideira.', 'concha', solo('frig')] : ['Ponha a frigideira na balança de 1,5 kg.', 'frig', 'balG'];
      const fogo = f.heatT - f.hw;   // segundos de fogo desde a última pesagem
      if (fr.on === 'fog') {
        if (!S.fog.lit) return fogo > 2 && f.glassOk ? ['Pese a frigideira, com a espátula, na balança de 1,5 kg.', 'frig', 'balG'] : ['Acenda o fogareiro com o fósforo.', 'fosforo', 'fog'];
        if (held && held.id === 'vidro') return ['Ponha o vidro sobre a frigideira para ver se ainda sai vapor.', 'vidro', 'frig'];
        if (!esp) return ['Ponha a espátula na frigideira para mexer.', 'esp', 'frig'];
        if (fr.c.mw / (fr.c.mw0 || 1) > 0.015 || fogo < 2.5) return ['Segure o clique na espátula para mexer.', null, 'esp'];
        if (!f.glassOk) return ['Ponha o vidro sobre a frigideira para ver se ainda sai vapor.', 'vidro', 'frig'];
        return ['Clique no fogareiro para apagar o fogo.', null, 'fog'];
      }
      if (fogo > 2 && f.glassOk) return ['Pese a frigideira, com a espátula, na balança de 1,5 kg.', 'frig', 'balG'];
      if (!f.dry.length) return ['Leve a frigideira ao fogareiro.', 'frig', 'fog'];
      return ['Aqueça mais um pouco, mexendo, e pese de novo até a massa ficar constante.', 'frig', 'fog'];
    }
    // a dica segue o último método em que a pessoa mexeu, até ele terminar
    const quais = root.EduSolosSystems.metodos([
      { k: 'spd', pecas: ['rec'], marca: function () { const s = S.spd; return [s.st, s.tare, s.m, s.reads.length, IT.rec.on]; }, feito: function () { return !!x.speedyResult() && S.spd.st !== 'lido'; } },
      { k: 'alc', pecas: ['pote', 'alcool'], marca: function () { const a = S.alc; return [a.P1, a.P2, a.P3, a.burns, a.alcIn, IT.pote.on, IT.pote.c.md]; }, feito: function () { return S.alc.P3 != null; } },
      { k: 'frig', pecas: ['frig', 'vidro'], marca: function () { const f = S.frig; return [f.mt, f.mta, f.dry.length, f.glassOk, S.fog.lit, IT.frig.on, IT.frig.c.md]; }, feito: function () { return !!S.frig.cte; } }
    ]);
    function next(held, spot) {
      if (mexer.active()) return ['Segure o clique para mexer até a chama apagar.', null, null];
      if (session.active()) return ['Segure o clique para despejar e solte no ponto certo.', null, null];
      if (S.done) return ['Comparação concluída. Esc abre o menu para sair ou refazer.', null, null];
      const a = S.alc, qual = quais.qual(held);
      if (a.burning) return IT.esp.inC === 'pote' ? ['Segure o clique na espátula para mexer enquanto o álcool queima.', null, 'esp'] : ['Ponha a espátula no pote para mexer enquanto queima.', 'esp', 'pote'];
      if (qual) return qual === 'spd' ? nextSpd() : qual === 'alc' ? nextAlc() : nextFrig(held);
      return ['Abra o caderno (C) e compare os três métodos com a estufa.', null, 'caderno'];
    }
    function infoText(id) {
      const it = IT[id], st = ST[id];
      if (it && it.kind === 'concha') return ['Concha', it.load ? 'Com uns ' + fmt(it.load, 0) + ' g de solo úmido.' : 'Vazia. Pegue solo na bacia.'];
      if (it && it.id === 'bacia') return [it.name, 'Pegue o solo com a concha. O que não foi usado pode voltar para cá.'];
      if (it && it.id === 'rec') return ['Recipiente do speedy', x.hasSoil(it) ? 'Com uns ' + fmt(it.c.md + it.c.mw, 1) + ' g de solo.' : 'Vazio. Pese vazio e com a amostra.'];
      if (it && it.id === 'pote') return ['Pote do álcool', S.alc.burning ? 'Queimando.' : x.hasSoil(it) ? (S.alc.burns ? S.alc.burns + (S.alc.burns === 1 ? ' queima' : ' queimas') + ' até agora.' : 'Com solo úmido.') : 'Vazio.'];
      if (it && it.id === 'frig') return ['Frigideira', x.hasSoil(it) ? 'Com a amostra.' : 'Vazia.'];
      if (it && it.kind === 'alcool') return ['Álcool etílico', 'Para cobrir a amostra no pote antes de acender.'];
      if (it && it.kind === 'fosforo') return ['Fósforos', 'Acendem o álcool no pote e o fogareiro.'];
      if (it && it.kind === 'esp') return ['Espátula', it.inC ? 'Dentro ' + (it.inC === 'pote' ? 'do pote' : 'da frigideira') + '. Segure o clique para mexer; clique para pegar.' : 'Leve ao pote ou à frigideira para mexer a amostra.'];
      if (it && it.kind === 'vidro') return ['Placa de vidro', 'Sobre a frigideira no fogo, embaça se ainda sai vapor.'];
      if (st) return [st.name, ''];
      return ['', ''];
    }

    // ================================================= comparação
    function results() {
      const sr = x.speedyResult();
      return [
        { k: 'spd', n: 'Speedy', w: sr ? sr.w : null, nota: sr ? fmt(sr.p, 2) + ' kgf/cm² com ' + fmt(sr.m, 2) + ' g' : null },
        { k: 'alc', n: 'Álcool', w: S.alc.w, nota: S.alc.w != null ? S.alc.burns + (S.alc.burns === 1 ? ' queima' : ' queimas') : null },
        { k: 'frig', n: 'Frigideira', w: S.frig.w, nota: S.frig.w != null ? S.frig.dry.length + (S.frig.dry.length === 1 ? ' pesagem seca' : ' pesagens secas') + (S.frig.cte ? ', massa constante' : '') : null }
      ];
    }

    return { resetGuia: quais.reset, hm: hm, clockInfo: clockInfo, timeSugs: timeSugs, steps: steps, issues: issues, next: next, infoText: infoText, results: results };
  };
})(this);
