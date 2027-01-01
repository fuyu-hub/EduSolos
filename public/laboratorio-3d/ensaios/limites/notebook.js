// Ensaio 5, Limites: o caderno, com o gráfico umidade por golpes, e o resultado.
(function (root) {
  'use strict';
  const SYS = root.EduSolosSystems, num = SYS.num;
  function td(v, d) { return v == null ? '<td class="nd">—</td>' : '<td>' + num(v, d) + '</td>'; }
  function tabela(caps, r, cab, col) {
    let h = '<table class="tat-mx umi-t cols"><thead><tr><th></th><th>' + cab + '</th><th>Úmida (g)</th><th>Seca (g)</th><th>w (%)</th></tr></thead><tbody>';
    caps.forEach(function (c) { const w = r.wCap(c); h += '<tr><th>C-' + c.n + '</th>' + col(c) + td(c.Mu, 2) + td(c.Md, 2) + td(w == null ? null : w * 100, 1) + '</tr>'; });
    return h + '</tbody></table>';
  }
  function grafico(q, r) {
    const w = q.ll.map(function (c) { return r.wCap(c) * 100; }), lo = Math.floor(Math.min.apply(null, w) - 1), hi = Math.ceil(Math.max.apply(null, w) + 1), passo = hi - lo > 8 ? 2 : 1, ty = [];
    for (let v = lo; v <= hi; v += passo) ty.push(v);
    return SYS.grafico({ x: { min: 10, max: 60, log: true, ticks: [10, 15, 20, 25, 35, 50], t: 'Número de golpes (escala logarítmica)' }, y: { min: lo, max: hi, ticks: ty, t: 'Umidade (%)' }, alt: 'Umidade por número de golpes',
      pts: q.ll.map(function (c, i) { return [c.N, w[i]]; }), linha: q.reta ? function (N) { return q.reta(N) * 100; } : null, marca: q.LL != null ? [25, q.reta(25) * 100, 'LL = ' + q.LL + ' %'] : null });
  }
  root.EduSolosLimNotebook = {
    html: function (S, sc, r) {
      const q = r.resultados(), ll = sc.CAPS.filter(function (c) { return c.de === 'LL'; }), lp = sc.CAPS.filter(function (c) { return c.de === 'LP'; });
      let h = '<p class="cad-nt">Amostra: ' + sc.SOIL.n.toLowerCase() + ', seca ao ar e passada em 0,42 mm.</p><h4 class="umi-h">Limite de liquidez · ABNT NBR 6459:2025</h4>';
      h += ll.length ? tabela(ll, r, 'Golpes', function (c) { return '<td>' + c.N + '</td>'; }) : '<p class="cad-nt">Cinco pontos, entre 35 e 15 golpes.</p>';
      if (q.ll.length >= 2) h += grafico(q, r);
      h += '<h4 class="umi-h">Limite de plasticidade · ABNT NBR 7180:2025</h4>';
      h += lp.length ? tabela(lp, r, 'Na média', function (c) { return q.LP == null ? '<td class="nd">—</td>' : '<td>' + (q.bons.indexOf(c) >= 0 ? 'sim' : 'não') + '</td>'; }) : '<p class="cad-nt">Três cilindros que quebram com 3 mm, a até 5 % da média.</p>';
      if (q.IP != null) h += '<p class="tat-ok">LL = ' + q.LL + ' %, LP = ' + q.LP + ' %. IP = LL − LP = ' + q.IP + ' %.</p>';
      return h + '<p class="cad-nt">w = (úmida − seca) ÷ (seca − cápsula). Cápsulas vazias: ' + sc.CAPS.map(function (c) { return 'C-' + c.n + ' ' + num(c.tare, 2); }).join('; ') + ' g.</p>';
    },
    result: function (S, sc, r) {
      const q = r.resultados(), obs = S.issues.slice(), ip = q.IP, d = Math.max(Math.abs(q.LL - sc.SOIL.LL), Math.abs(q.LP - sc.SOIL.LP));
      return { title: obs.length ? 'Ensaio concluído, com pontos a rever' : 'Limites determinados', lead: d <= 2 ? 'Os valores batem com os da amostra.' : 'Os valores saíram longe dos da amostra (LL ' + sc.SOIL.LL + ' %, LP ' + sc.SOIL.LP + ' %).',
        rows: [['Limite de liquidez', q.LL + ' %, com ' + q.ll.length + ' pontos'], ['Limite de plasticidade', q.LP + ' %, média de ' + q.bons.length], ['Índice de plasticidade', ip + ' %'], ['Preparo da amostra', 'Com secagem prévia ao ar']], obs: obs };
    }
  };
})(this);
