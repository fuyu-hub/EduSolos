// Ensaio 2, Identificação tátil-visual: o caderno (matriz de observações e classificação) e o resumo do fim.
(function (root) {
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  const OP = [['arenoso', 'Arenoso'], ['siltoso', 'Siltoso'], ['argiloso', 'Argiloso']];

  // o caderno: cada linha é um teste, cada coluna uma amostra; embaixo, a classificação com botões
  function html(S, sc, rules) {
    let h = '<p class="cad-nt">Amostras cegas: anote o que observar e, no fim, diga qual é cada solo.</p>';
    h += '<table class="tat-mx"><thead><tr><th>Teste</th><th>A</th><th>B</th><th>C</th></tr></thead><tbody>';
    rules.TESTES.forEach(function (t, i) {
      h += '<tr><th>' + (i + 1) + '. ' + esc(t) + '</th>';
      sc.L.forEach(function (k) {
        const v = S.obs[k][i + 1];
        h += v ? '<td>' + esc(v) + '</td>' : '<td class="nd">—</td>';
      });
      h += '</tr>';
    });
    h += '</tbody></table>';
    h += '<div class="tat-cls"><b>Classificação</b>';
    sc.L.forEach(function (k) {
      h += '<div class="tat-row"><span>Amostra ' + k + ' <small>' + rules.nDone(k) + ' de ' + rules.TESTES.length + ' testes</small></span>';
      OP.forEach(function (o) {
        h += '<button type="button" data-tat-cls="' + k + ':' + o[0] + '" aria-pressed="' + (S.cls[k] === o[0]) + '"' + (S.done ? ' disabled' : '') + '>' + o[1] + '</button>';
      });
      h += '</div>';
    });
    h += S.done ? '<p class="tat-ok">Classificação entregue.</p>' : '<button type="button" class="tat-fim" data-tat-fim="1">Concluir a identificação</button>';
    h += '</div>';
    if (S.logs.length) {
      h += '<details class="tat-log"><summary>Anotações (' + S.logs.length + ')</summary><ol>';
      S.logs.slice().reverse().forEach(function (l) { h += '<li>' + esc(l) + '</li>'; });
      h += '</ol></details>';
    }
    return h;
  }

  // resumo do fim: acertos por amostra, quantos testes cada uma teve e por que é aquele solo
  function result(S, sc, rules) {
    const ok = sc.L.filter(function (k) { return S.cls[k] === S.slots[k]; }).length;
    const rows = [], obs = [];
    sc.L.forEach(function (k) {
      const real = S.slots[k], dis = S.cls[k], n = rules.nDone(k);
      rows.push(['Amostra ' + k, dis === real ? rules.NOMES[real] + ' · certo' : 'Você disse ' + rules.NOMES[dis].toLowerCase() + ' · era ' + rules.NOMES[real].toLowerCase()]);
      if (n < 4) obs.push('A amostra ' + k + ' foi classificada com só ' + n + ' de ' + rules.TESTES.length + ' testes. Faça ao menos quatro antes de decidir.');
    });
    sc.L.forEach(function (k) {
      const real = S.slots[k];
      rows.push(['Por que ' + k + ' é ' + rules.NOMES[real].toLowerCase(), rules.PROPS[real].resumo]);
    });
    sc.L.forEach(function (k) {
      if (S.cls[k] !== S.slots[k]) obs.push('Amostra ' + k + ': compare de novo o tato do punhado, a resistência do torrão e a proveta com as outras duas.');
    });
    return {
      title: ok === 3 ? 'Identificação certa' : 'Identificação com ' + (3 - ok) + (3 - ok === 1 ? ' troca' : ' trocas'),
      lead: ok + ' de 3 amostras certas. A ordem das amostras muda a cada vez que o ensaio começa.',
      rows: rows, obs: obs
    };
  }

  root.EduSolosTatNotebook = { html: html, result: result };
})(this);
