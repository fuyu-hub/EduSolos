// Ensaio 3, Umidade por métodos rápidos: o caderno (uma tabela por método e a referência da estufa) e o resumo.
(function (root) {
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function v(x, d, u) { return x == null ? '<td class="nd">—</td>' : '<td>' + esc(fmt(x, d)) + (u ? ' ' + u : '') + '</td>'; }
  function fmt(x, d) { return (Math.round(x * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d).replace('.', ','); }
  function row(n, cells) { return '<tr><th>' + esc(n) + '</th>' + cells + '</tr>'; }

  function html(S, sc, rules) {
    const sp = S.spd, a = S.alc, f = S.frig, sr = rules.speedyResult();
    let h = '<p class="cad-nt">A mesma amostra úmida (' + esc(sc.SOIL.n.toLowerCase()) + ') por três métodos rápidos. As massas entram sozinhas quando você pesa.</p>';
    h += '<h4 class="umi-h">Speedy · DNIT 456/2025-ME</h4><table class="tat-mx umi-t"><tbody>';
    h += row('Recipiente vazio', v(sp.tare, 2, 'g'));
    h += row('Massa da amostra', v(sp.m != null ? sp.m : sp.reads.length ? sp.reads[sp.reads.length - 1].m : null, 2, 'g'));
    if (!sp.reads.length) h += row('Leitura do manômetro', '<td class="nd">—</td>');
    sp.reads.forEach(function (r, i) {
      h += row('Leitura ' + (i + 1) + (r.ok ? '' : ' (fora da faixa)'), '<td>' + esc(fmt(r.m, 2)) + ' g · ' + esc(fmt(r.p, 2)) + ' kgf/cm²</td>');
    });
    h += row('Umidade (curva do aparelho)', v(sr && sr.w != null ? sr.w * 100 : null, 1, '%'));
    h += '</tbody></table>';
    h += '<h4 class="umi-h">Álcool · DNER-ME 088/94 (cancelada, usada como base)</h4><table class="tat-mx umi-t"><tbody>';
    h += row('P1, pote vazio', v(a.P1, 2, 'g'));
    h += row('P2, pote com solo úmido', v(a.P2, 2, 'g'));
    h += row('Queimas', '<td>' + a.burns + '</td>');
    h += row('P3, pote com solo seco', v(a.P3, 2, 'g'));
    h += row('w = (P2 − P3) / (P3 − P1)', v(a.w != null ? a.w * 100 : null, 1, '%'));
    h += '</tbody></table>';
    h += '<h4 class="umi-h">Frigideira · DNIT 456/2025-ME</h4><table class="tat-mx umi-t"><tbody>';
    h += row('Frigideira e espátula (tara)', v(f.mt, 1, 'g'));
    h += row('Com a amostra úmida', v(f.mta, 1, 'g'));
    if (!f.dry.length) h += row('Depois do fogo', '<td class="nd">—</td>');
    f.dry.forEach(function (g, i) { h += row('Pesagem ' + (i + 1) + ' depois do fogo', v(g, 1, 'g')); });
    h += row('Umidade', v(f.w != null ? f.w * 100 : null, 1, '%'));
    h += '</tbody></table>';
    h += '<p class="cad-nt">Referência: umidade em estufa do mesmo solo, ' + esc(fmt(rules.W0 * 100, 1)) + ' %.</p>';
    h += S.done ? '<p class="tat-ok">Comparação concluída.</p>' : '<button type="button" class="tat-fim" data-cad="fim">Comparar com a estufa</button>';
    // sem a lista de anotações (pedido do Samuel, 20/12): o caderno mostra só as tabelas
    return h;
  }

  function result(S, sc, rules) {
    const W0 = rules.W0 * 100;
    const rs = rules.results();
    const rows = rs.map(function (r) {
      const d = r.w * 100 - W0;
      return [r.n, fmt(r.w * 100, 1) + ' % (' + (d >= 0 ? '+' : '−') + fmt(Math.abs(d), 1) + ' ponto' + (Math.abs(d) >= 1.95 ? 's' : '') + ' da estufa) · ' + r.nota];
    });
    rows.push(['Estufa (referência)', fmt(W0, 1) + ' %']);
    const obs = S.issues.slice();
    const big = rs.filter(function (r) { return Math.abs(r.w * 100 - W0) > 2; });
    big.forEach(function (r) {
      if (r.k === 'spd') obs.push('O speedy ficou longe da estufa. Confira a massa da amostra e se o ponteiro tinha parado antes de ler.');
      if (r.k === 'alc') obs.push('O álcool ficou longe da estufa. Com poucas queimas ou sem mexer, sobra água; queime até a amostra ficar clara.');
      if (r.k === 'frig') obs.push('A frigideira ficou longe da estufa. Mexa sempre, apague o fogo quando secar e pese até a massa ficar constante.');
    });
    return {
      title: big.length ? 'Comparação com ' + big.length + (big.length === 1 ? ' método longe' : ' métodos longe') + ' da estufa' : 'Os três métodos perto da estufa',
      lead: 'Métodos rápidos servem para o campo, onde não há estufa. A estufa continua sendo a referência.',
      rows: rows, obs: obs
    };
  }

  root.EduSolosUmiNotebook = { html: html, result: result };
})(this);
