// A música do EduSolos, em partitura, no espírito dos jogos calmos de simulação: piano de feltro na frente, cordas longas
// atrás, violão quase só de fundo e muito silêncio. Em ré, com um dó natural de vez em quando. Só contas: EduSolosMusica.peca(nome) devolve
//   { dur, notas: [[tempo s, instrumento, nota MIDI, força 0 a 1, lado -1 a 1], ...], pausa }
// 'casa' toca no menu, completa. 'bancada' e 'quieta' se revezam nos ensaios: mais ralas, com um
// silêncio longo entre uma e outra.
(function (root) {
  'use strict';
  // acorde: baixos [no 1, no "e"], vozes do violão do grave ao agudo
  const A = {
    D: [[50, 45], [57, 61, 64, 66]], G6: [[43, 50], [59, 62, 64, 69]], Bm: [[47, 54], [57, 62, 66, 69]], Em9: [[40, 47], [55, 59, 62, 66]],
    As: [[45, 52], [55, 59, 62, 64]], A7: [[45, 52], [55, 61, 64, 69]], G7M: [[43, 50], [59, 62, 66, 69]], Fsm: [[42, 49], [57, 61, 64, 69]],
    Em: [[40, 47], [55, 59, 62, 67]], DF: [[42, 50], [57, 62, 66, 69]], C9: [[48, 43], [55, 60, 62, 64]], Am9: [[45, 52], [60, 64, 67, 71]], D9: [[50, 45], [57, 60, 64, 66]], G9: [[43, 50], [59, 62, 66, 69]]
  };
  // melodia: [compasso, tempo, nota, duração em tempos, força]
  const TEMA = [[0, 0, 78, 1], [0, 1.5, 76, 0.5], [0, 2, 74, 1.5], [1, 0, 71, 1], [1, 1, 74, 1], [1, 2, 76, 2], [2, 0, 78, 1], [2, 1.5, 81, 0.5], [2, 2, 78, 1.5], [3, 0, 76, 3], [4, 0, 74, 1], [4, 1, 78, 1], [4, 2, 76, 1], [4, 3, 74, 1], [5, 0, 71, 1.5], [5, 1.5, 74, 0.5], [5, 2, 76, 2]];
  const FIM1 = [[6, 0, 74, 1], [6, 1, 76, 1], [6, 2, 71, 2], [7, 0, 69, 3]], FIM2 = [[6, 0, 76, 1], [6, 1, 78, 1], [6, 2, 76, 1.5], [7, 0, 74, 4]];
  const PONTE = [[0, 0, 83, 1.5], [0, 1.5, 81, 0.5], [0, 2, 79, 2], [1, 0, 81, 1], [1, 1, 78, 1], [1, 2, 73, 2], [2, 0, 79, 1.5], [2, 1.5, 78, 0.5], [2, 2, 76, 2], [3, 0, 78, 3], [4, 0, 83, 1], [4, 1, 81, 1], [4, 2, 79, 1], [4, 3, 78, 1], [5, 0, 79, 1.5], [5, 1.5, 76, 0.5], [5, 2, 74, 2], [6, 0, 76, 1], [6, 1, 78, 1], [6, 2, 76, 2], [7, 0, 73, 1], [7, 1, 76, 1], [7, 2, 69, 2]];
  const RALA = [[0, 1, 74, 3], [1, 2, 78, 2], [2, 1, 76, 1.5], [2, 2.5, 74, 1.5], [4, 1, 76, 3], [5, 2, 79, 2], [6, 0.5, 78, 1.5], [6, 2, 76, 2]], RALA2 = [[0, 1, 71, 1.5], [0, 2.5, 74, 1.5], [2, 1, 74, 1], [2, 2, 78, 2], [4, 0.5, 79, 1.5], [4, 2, 78, 2], [6, 1, 76, 1], [6, 2, 74, 2]];

  // poucas notas, cada uma com tempo de sumir
  const SO1 = [[0, 0.5, 78, 3], [1, 1, 74, 2], [2, 0.5, 69, 3], [3, 1, 71, 1], [3, 2.5, 74, 1.5], [4, 0.5, 78, 2], [4, 3, 81, 1], [5, 1, 79, 3], [6, 1, 76, 2], [7, 1, 74, 3]], SO2 = [[0, 0.5, 74, 1.5], [0, 2.5, 78, 1.5], [1, 1.5, 76, 2.5], [2, 1, 71, 3], [4, 0.5, 79, 2], [4, 3, 76, 1], [5, 1, 74, 3], [6, 1, 71, 1], [6, 2, 73, 2], [7, 0, 74, 4]], SO3 = [[0, 0.5, 66, 3], [1, 1, 71, 2], [2, 1, 69, 3], [4, 0.5, 74, 2], [5, 0.5, 76, 2], [6, 0, 74, 4]];

  function monta(o) {
    const T = 60 / o.bpm, notas = [], r = root.EduSolosSynth.sorte(o.semente); let c0 = 0;
    // toque de gente: um pouco antes ou depois, um pouco mais forte ou mais fraco
    function poe(comp, tempo, inst, m, f, lado) { notas.push([Math.max(0, (comp * 4 + tempo) * T + r.e(-0.009, 0.012)), inst, m, Math.max(0.05, f * r.e(0.86, 1.08)), lado || 0]); }
    o.partes.forEach(function (p) {
      p.acordes.forEach(function (nome, i) {
        const a = A[nome], c = c0 + i, b = a[0], v = a[1], ralo = p.ralo;
        // 3-3-2: o baixo pisa no 1, no "e" do 2 e no 4; os dedos preenchem o resto
        (ralo ? [[0, b[0], 0.7], [1.5, v[1], 0.36], [2.5, v[2], 0.32]]
          : [[0, b[0], 0.85], [0.5, v[2], 0.42], [1, v[1], 0.4], [1.5, b[1], 0.62], [2, v[3], 0.5], [2.5, v[2], 0.4], [3, b[0] + (b[0] < 45 ? 12 : 0), 0.52], [3.5, v[1], 0.36]]).forEach(function (n) { poe(c, n[0], 'violao', n[1], n[2], -0.28); });
        if (p.baixo) { poe(c, 0, 'baixo', b[0] - (b[0] >= 47 ? 12 : 0), 0.62); poe(c, 1.5, 'baixo', b[1] - (b[1] >= 47 ? 12 : 0), 0.4); if (!ralo) poe(c, 3, 'baixo', b[0] - (b[0] >= 47 ? 12 : 0), 0.45); }
        if (p.colchao && i % 2 === 0) [v[0], v[2], v[3]].forEach(function (m, k) { poe(c, 0, 'colchao', m, 0.5, [-0.5, 0.5, 0][k]); });
        if (p.ritmo) { [0.5, 1, 2, 2.5, 3.5].forEach(function (t) { poe(c, t, 'chocalho', 60, t % 1 ? 0.55 : 0.8, 0.4); }); [0, 1.5, 3].forEach(function (t, k) { poe(c, t, 'zabumba', 36, [0.42, 0.26, 0.3][k]); }); }
      });
      (p.melodia || []).forEach(function (n) { const inst = p.voz || 'piano'; poe(c0 + n[0], n[1], inst, n[2] + (p.oitava || 0), (n[4] || 0.62) + 0.06 * Math.sin(n[0]), 0.2); if (p.dobra) poe(c0 + n[0], n[1] + 0.02, 'kalimba', n[2], 0.26, 0.45); });
      c0 += p.acordes.length;
    });
    notas.sort(function (a, b) { return a[0] - b[0]; });
    return { dur: c0 * 4 * T + 3, notas: notas, pausa: o.pausa };
  }
  const VERSO = ['D', 'G6', 'D', 'G6', 'Bm', 'Em9', 'As', 'As'], VERSO2 = ['D', 'G6', 'D', 'G6', 'Bm', 'Em9', 'As', 'D'], MEIO = ['G7M', 'Fsm', 'Em', 'DF', 'G7M', 'C9', 'As', 'A7'], CALMO = ['G9', 'G9', 'Em9', 'Em9', 'C9', 'C9', 'As', 'D'], CALMO2 = ['Bm', 'Bm', 'G6', 'G6', 'Em9', 'C9', 'As', 'D'];
  const PECAS = {
    casa: { bpm: 74, semente: 11, pausa: 8, partes: [
      { acordes: ['D', 'G6', 'D', 'As'] }, { acordes: VERSO, melodia: TEMA.concat(FIM1), baixo: true, colchao: true }, { acordes: VERSO2, melodia: TEMA.concat(FIM2), baixo: true, colchao: true, ritmo: true, dobra: true },
      { acordes: MEIO, melodia: PONTE, baixo: true, colchao: true, ritmo: true }, { acordes: VERSO2, melodia: TEMA.concat(FIM2), voz: 'kalimba', baixo: true, ritmo: true }, { acordes: ['D', 'G6', 'D', 'D'], ralo: true, colchao: true }] },
    bancada: { bpm: 62, semente: 23, pausa: 40, partes: [
      { acordes: ['G9', 'G9', 'D', 'D'], ralo: true }, { acordes: CALMO, ralo: true, melodia: RALA, colchao: true }, { acordes: CALMO2, ralo: true, melodia: RALA2, colchao: true, baixo: true },
      { acordes: CALMO, ralo: true, melodia: RALA, voz: 'kalimba', baixo: true, colchao: true }, { acordes: ['G9', 'G9', 'D', 'D'], ralo: true, colchao: true }] },
    quieta: { bpm: 58, semente: 37, pausa: 45, partes: [
      { acordes: ['Bm', 'G9'], ralo: true, colchao: true }, { acordes: ['Bm', 'G9', 'D', 'As', 'Bm', 'G9', 'Em9', 'As'], ralo: true, melodia: SO1, colchao: true }, { acordes: ['G9', 'D', 'Em9', 'Bm', 'C9', 'G9', 'As', 'D'], ralo: true, melodia: SO2, colchao: true, baixo: true },
      { acordes: ['Bm', 'G9', 'D', 'As', 'G9', 'As', 'D', 'D'], ralo: true, melodia: SO3, colchao: true }] }
  };
  const feitas = {};
  root.EduSolosMusica = {
    peca: function (n) { return feitas[n] || (feitas[n] = monta(PECAS[n])); }, nomes: Object.keys(PECAS),
    // tudo o que é preciso gerar antes: [instrumento, nota]
    sons: function (n) { const v = {}; this.peca(n).notas.forEach(function (q) { v[q[1] + ':' + q[2]] = [q[1], q[2]]; }); return Object.keys(v).map(function (k) { return v[k]; }); }
  };
})(this);
