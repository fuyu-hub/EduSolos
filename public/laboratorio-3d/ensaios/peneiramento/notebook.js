// Ensaio 6, Granulometria por peneiramento: o caderno, com a curva que cresce a cada pesagem, e o resultado.
(function (root) {
  'use strict';
  const SYS = root.EduSolosSystems, LT = root.EduSolosPenLote, num = SYS.num;
  function td(v, d) { return v == null ? '<td class="nd">—</td>' : '<td>' + num(v, d) + '</td>'; }
  function tr(t, v, d) { return '<tr><th>' + t + '</th>' + td(v, d) + '</tr>'; }
function tabela(sc, S, idx, ac, P, mais) { let h = '<table class="tat-mx umi-t cols"><thead><tr><th>Peneira (mm)</th><th>Retido (g)</th><th>Acumulado (g)</th><th>Passa (%)</th></tr></thead><tbody>'; idx.forEach(function (i, k) { h += '<tr><th>' + sc.NOME[i] + '</th>' + td(S.ret[i], 2) + td(ac[k], 2) + td(P ? P[k] : null, 1) + '</tr>'; }); return h + (mais || '') + '</tbody></table>'; }
  function abert(sc, r) { return sc.AB.slice(0, r.P.length); }
  function grafico(sc, r) { const ab = abert(sc, r); return SYS.grafico({ x: { min: 0.05, max: 100, log: true, ticks: [0.06, 0.2, 0.6, 2, 6, 20, 60], t: 'Diâmetro dos grãos (mm, escala logarítmica)' }, y: { min: 0, max: 100, ticks: [0, 20, 40, 60, 80, 100], t: 'Passa (%)' }, alt: 'Curva granulométrica', pts: ab.map(function (d, i) { return [d, r.P[i]]; }), liga: true }); }
  function fracoes(r) { const p2 = r.n, p75 = r.fina ? r.P[r.P.length - 1] : null; return [['Pedregulho (2 a 60 mm)', 100 - p2], ['Areia (0,075 a 2 mm)', p75 == null ? null : p2 - p75], ['Silte e argila (menor que 0,075 mm)', p75]]; }
  root.EduSolosPenNotebook = {
    html: function (S, sc, rl) {
      const r = rl.resultados(), w = sc.CAPS.map(rl.wCap), tw = w.every(function (v) { return v != null; }) ? (w[0] + w[1] + w[2]) / 3 : null;
      let h = '<p class="cad-nt">Amostra: ' + sc.SOIL.n.toLowerCase() + ', seca ao ar. ABNT NBR 7181:2025.</p><table class="tat-mx umi-t"><tbody>' + tr('Mt, amostra seca ao ar', S.Mt, 1) + tr('Mg, grosso lavado e seco', S.Mg, 1) + tr('Mf, fino lavado e seco', S.Mf, 1) + tr('Mu, porção para o fino', S.Mu, 2) + tr('Ms, amostra total seca', r ? r.Ms : null, 1) + '</tbody></table>';
      h += '<h4 class="umi-h">Umidade higroscópica</h4><table class="tat-mx umi-t cols"><thead><tr><th></th><th>Vazia (g)</th><th>Com solo (g)</th><th>Seca (g)</th><th>w (%)</th></tr></thead><tbody>' + sc.CAPS.map(function (c, i) { return '<tr><th>C-' + c.n + '</th>' + td(c.tare, 2) + td(c.Mu, 2) + td(c.Md, 2) + td(w[i] == null ? null : w[i] * 100, 1) + '</tr>'; }).join('') + '</tbody></table>' + (tw == null ? '' : '<p class="tat-ok">Média: w = ' + num(tw * 100, 1) + ' %.</p>');
      h += '<h4 class="umi-h">Peneiramento grosso</h4>' + tabela(sc, S, [0, 1, 2, 3, 4, 5], rl.acumula([0, 1, 2, 3, 4, 5]), r && r.P, '<tr><th>2,0 (Mg)</th>' + td(S.fundoG, 2) + td(S.Mg, 1) + td(r ? r.n : null, 1) + '</tr>') + (S.somaG == null ? '' : '<p class="cad-nt">Soma com o fundo: ' + num(S.somaG, 2) + ' g, contra Mg = ' + num(S.Mg, 1) + ' g.</p>');
      h += '<h4 class="umi-h">Peneiramento fino</h4>' + tabela(sc, S, [7, 8, 9, 10, 11, 12], rl.acumula([7, 8, 9, 10, 11, 12]), r && r.fina ? r.P.slice(7) : null);
      if (r) h += '<h4 class="umi-h">Curva granulométrica</h4>' + grafico(sc, r) + '<table class="tat-mx umi-t"><tbody>' + fracoes(r).map(function (f) { return tr(f[0], f[1], 1); }).join('') + '</tbody></table>';
      return h + '<p class="cad-nt">Ms = (Mt − Mg) ÷ (1 + w) + Mg. Grosso: passa = (Ms − Mr) ÷ Ms. Fino: passa = (Mu − Mr (1 + w)) ÷ Mu × N, com N = o que passa em 2,0 mm e Mr = retido acumulado.</p>';
    },
    result: function (S, sc, rl) {
      const r = rl.resultados(), obs = S.issues.slice(), f = fracoes(r), C = sc.SOIL.curva; let d = 0; abert(sc, r).forEach(function (a, i) { d = Math.max(d, Math.abs(r.P[i] - C[a] * 100)); }); const d60 = LT.diametro(sc.AB, r.P, 60);
      return { title: obs.length ? 'Ensaio concluído, com pontos a rever' : 'Curva granulométrica pronta', lead: d <= 2 ? 'A curva bate com a da amostra.' : 'A curva saiu até ' + num(d, 1) + ' pontos longe da amostra.',
        rows: f.map(function (q) { return [q[0], num(q[1], 1) + ' %']; }).concat([['Umidade higroscópica', num(r.w * 100, 1) + ' %'], ['D60', d60 == null ? 'fora da curva' : num(d60, 2) + ' mm'], ['Agitação', 'Grosso ' + (S.modo.G || '—') + '; fino ' + (S.modo.F || '—')]]), obs: obs };
    }
  };
})(this);
