// Ensaio 7, Sedimentação: o caderno, com a curva completa crescendo a cada leitura, e o resultado.
(function (root) {
  'use strict';
  const SYS = root.EduSolosSystems, CT = root.EduSolosSedContas, num = SYS.num;
  function td(v, d) { return v == null ? '<td class="nd">—</td>' : '<td>' + num(v, d) + '</td>'; }
  function tr(t, v, d) { return '<tr><th>' + t + '</th>' + td(v, d) + '</tr>'; }
  // a parte grossa vem do ensaio 6; daqui sai tudo o que é menor que 0,075 mm
  function pontos(sc, r) { const C = sc.SOIL.curva, l = Object.keys(C).map(function (d) { return [+d, C[d] * 100]; }); r.pts.forEach(function (p) { if (p.d < 0.0745) l.push([p.d, p.P]); }); return l; }
  function grafico(sc, r) { return SYS.grafico({ w: 560, h: 250, x: { min: 0.001, max: 100, log: true, ticks: [0.002, 0.006, 0.02, 0.06, 0.2, 0.6, 2, 6, 20, 60], t: 'Diâmetro dos grãos (mm, escala logarítmica)' }, y: { min: 0, max: 100, ticks: [0, 20, 40, 60, 80, 100], t: 'Passa (%)' }, alt: 'Curva granulométrica completa', pts: pontos(sc, r), liga: true }); }
  function fracoes(sc, r) { const l = pontos(sc, r), p = function (d) { return CT.interpola(l, d); }, a = p(0.002), s = p(0.06), g = sc.SOIL.curva[2] * 100; return [['Pedregulho (2 a 60 mm)', 100 - g], ['Areia (0,06 a 2 mm)', s == null ? null : g - s], ['Silte (0,002 a 0,06 mm)', a == null || s == null ? null : s - a], ['Argila (menor que 0,002 mm)', a]]; }
  root.EduSolosSedNotebook = {
    html: function (S, sc, rl) {
      const r = rl.resultados(), T = rl.NORMA.tempos; let h = '<p class="cad-nt">' + sc.SOIL.n + ', a parte que passou em 2,0 mm. ABNT NBR 7181:2025.</p><table class="tat-mx umi-t"><tbody>' + tr('Mu, amostra (g)', S.Mu, 2) + tr('w, umidade higroscópica, do ensaio 6 (%)', sc.SOIL.WH * 100, 1) + tr('Ms, amostra seca (g)', r.Ms, 2) + tr('ρs, do ensaio 4 (g/cm³)', sc.SOIL.Gs, 2) + tr('N, passa em 2,0 mm, do ensaio 6 (%)', sc.SOIL.curva[2] * 100, 1) + '</tbody></table>';
      h += '<h4 class="umi-h">Leituras do densímetro</h4><table class="tat-mx umi-t cols"><thead><tr><th>Tempo</th><th>L</th><th>T (°C)</th><th>L meio</th><th>z (cm)</th><th>d (mm)</th><th>P (%)</th></tr></thead><tbody>' + T.map(function (t, i) { const p = r.pts.filter(function (q) { return q.i === i; })[0]; return '<tr><th>' + rl.hora(t) + '</th>' + (p ? td(p.L, 4) + td(p.medida ? p.T : null, 1) + td(p.Lmd, 4) + td(p.z, 1) + td(p.d, p.d < 0.01 ? 4 : 3) + td(p.P, 1) : td() + td() + td() + td() + td() + td()) + '</tr>'; }).join('') + '</tbody></table>';
      if (r.pts.length) h += '<h4 class="umi-h">Curva granulométrica completa</h4>' + grafico(sc, r) + '<table class="tat-mx umi-t"><tbody>' + fracoes(sc, r).map(function (f) { return tr(f[0], f[1], 1); }).join('') + '</tbody></table><p class="cad-nt">Acima de 0,075 mm, os pontos são do peneiramento, no ensaio 6.</p>';
      return h + '<p class="cad-nt">d = √(1800 μ ÷ (ρs − 1) × z ÷ t). P = (1 ÷ Ms) × ρs ÷ (ρs − 1) × (L − L meio) × 1000 × N. L meio é a leitura do densímetro na água com defloculante, à mesma temperatura; z, a altura de queda.</p>';
    },
    result: function (S, sc, rl) {
      const r = rl.resultados(), obs = S.issues.slice(); let e = 0; r.pts.forEach(function (p) { e = Math.max(e, Math.abs(p.P - r.C.passa(p.d) * 100)); });
      return { title: obs.length ? 'Ensaio concluído, com pontos a rever' : 'Curva completa pronta', lead: e <= 2 ? 'A curva bate com a da amostra.' : 'A curva saiu até ' + num(e, 1) + ' pontos longe da amostra.', rows: fracoes(sc, r).map(function (q) { return [q[0], q[1] == null ? 'sem leitura' : num(q[1], 1) + ' %']; }).concat([['Leituras', r.pts.length + ' de ' + rl.NORMA.tempos.length]]), obs: obs };
    }
  };
})(this);
