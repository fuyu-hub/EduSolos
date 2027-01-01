// Ensaio 9, ISC: o caderno, com a expansão, as cargas, as curvas com a reta que se arrasta e os três gráficos por umidade.
(function (root) {
  'use strict';
  const SYS = root.EduSolosSystems, CT = root.EduSolosCbrContas, num = SYS.num, GX = { min: 0, max: 13, ticks: [0, 2, 4, 6, 8, 10, 12], t: 'Penetração (mm)' }, GW = 560, GH = 250;
  function td(v, d) { return v == null || v === false ? '<td class="nd">—</td>' : '<td>' + num(v, d) + '</td>'; }
  function tr(t, v, d) { return '<tr><th>' + t + '</th>' + td(v, d) + '</tr>'; }
  function teto(e) { return Math.ceil(e.l[e.l.length - 1][1] * 1.12 * 2) / 2 || 0.5; }
  // a reta passa por onde a pessoa segura: devolve, em mm, onde ela corta o eixo da penetração
  function origem(e, p) { const q = SYS.doGrafico({ w: GW, h: GH, x: GX, y: { min: 0, max: teto(e) } }, p); return q[0] - Math.max(0, q[1]) / e.t.m; }
  function curva(k, e) {
    const top = teto(e), passo = top > 1.6 ? 0.5 : 0.25, ty = []; for (let v = 0; v <= top + 1e-6; v += passo) ty.push(Math.round(v * 100) / 100); const c = k.tan, m = e.t.m;
    const linhas = [{ f: e.f, x0: 0, x1: 12.7 }]; if (e.t.c != null && m > 0) linhas.push({ f: function (x) { return m * (x - c); }, x0: c, x1: c + top / m, tr: !k.tanOk, cor: '#c0392b' });
    const vert = k.tanOk ? CT.PADRAO.map(function (q) { return [q[0] + e.t.c, e.f(q[0] + e.t.c)]; }) : [], g = SYS.grafico({ w: GW, h: GH, x: GX, y: { min: 0, max: top, ticks: ty, t: 'Pressão (MPa)', d: 2 }, alt: 'Pressão por penetração, corpo de prova ' + k.n, pts: e.l, linhas: linhas, quedas: vert, arrasta: k.tanOk ? null : 'reta' + k.n });
    const diz = k.tanOk ? '<p class="tat-ok">Origem corrigida em ' + num(e.t.c, 2) + ' mm. ISC de ' + num(e.com.v, 1) + ' % (sem corrigir, ' + num(e.sem.v, 1) + ' %).</p><table class="tat-mx umi-t cols"><thead><tr><th></th><th>Lida em (mm)</th><th>Pressão (MPa)</th><th>Padrão (MPa)</th><th>ISC (%)</th></tr></thead><tbody>' + e.com.l.map(function (q, i) { return '<tr><th>' + num(q.x, 2) + ' mm</th>' + td(q.x + e.t.c, 2) + td(q.p, 2) + td(CT.PADRAO[i][1], 2) + td(q.v, 1) + '</tr>'; }).join('') + '</tbody></table>'
      : '<p class="cad-nt">A curva começa deitada porque o pistão ainda se ajustava à face do solo. <b>Arraste a reta vermelha até encostar no trecho mais inclinado da curva.</b> Onde ela corta o eixo é a nova origem.</p><p class="cad-bt"><button type="button" class="tat-fim" data-cad="reta:' + k.n + ':-0.1">← 0,1 mm</button> <button type="button" class="tat-fim" data-cad="reta:' + k.n + ':0.1">0,1 mm →</button></p>';
    return '<h4 class="umi-h">Corpo de prova ' + k.n + (k.equipe ? ', 2 % acima da ótima' : ', na ótima') + '</h4>' + g + diz;
  }
  function por(l, campo, d, t, y0, y1, ticks) { const X = l.map(function (q) { return q.w * 100; }), a = Math.floor(Math.min.apply(null, X)) - 1, b = Math.ceil(Math.max.apply(null, X)) + 1, tx = []; for (let v = Math.ceil(a / 2) * 2; v <= b; v += 2) tx.push(v); return SYS.grafico({ w: GW, h: 170, x: { min: a, max: b, ticks: tx, t: 'Umidade (%)' }, y: { min: y0, max: y1, ticks: ticks, t: t, d: d }, alt: t + ' por umidade', liga: true, pts: l.map(function (q) { return [q.w * 100, campo(q)]; }) }); }
  root.EduSolosCbrNotebook = {
    origem: origem,
    html: function (S, sc, rl) {
      const K = rl.K, A = K.A, B = K.B, r = rl.resultados(), N = rl.NORMA; let h = '<p class="cad-nt">' + sc.SOIL.n + ', a parte que passou em 19 mm, sem reúso. Energia normal: soquete de 4,5 kg, 5 camadas, ' + N.golpes + ' golpes. ABNT NBR 9895:2025. Você molda o corpo de prova 3; os outros quatro já estão na água.</p>';
      h += '<h4 class="umi-h">Corpo de prova 3</h4><table class="tat-mx umi-t"><tbody>' + tr('Molde vazio (g)', S.Mm, 0) + tr('Molde com solo (g)', S.Mt, 0) + tr('Mu (g)', S.Mt == null ? null : S.Mt - S.Mm, 0) + tr('Volume útil do molde (cm³)', sc.CIL.V, 0) + tr('Umidade média (%)', r.w == null ? null : r.w * 100, 1) + tr('ρd (g/cm³)', r.w == null ? null : r.rd, 3) + '</tbody></table>';
      if (rl.usadas().length) h += '<table class="tat-mx umi-t cols"><thead><tr><th></th><th>Vazia (g)</th><th>Úmida (g)</th><th>Seca (g)</th><th>w (%)</th></tr></thead><tbody>' + rl.usadas().map(function (c) { const w = rl.wCap(c); return '<tr><th>C-' + c.n + '</th>' + td(c.tare, 2) + td(c.Mu, 2) + td(c.Md, 2) + td(w == null ? null : w * 100, 1) + '</tr>'; }).join('') + '</tbody></table>';
      const inc = function (k, i) { return typeof k.L[i] === 'number' && typeof k.L[0] === 'number' ? k.L[i] - k.L[0] : null; };
      if (typeof A.L[0] === 'number') h += '<h4 class="umi-h">Expansão, em 114,3 mm de altura</h4><table class="tat-mx umi-t cols"><thead><tr><th></th><th>CP 3 (mm)</th><th>Diferença</th><th>CP 4† (mm)</th><th>Diferença</th></tr></thead><tbody>' + rl.TL.map(function (t, i) { return '<tr><th>' + (i ? t + ' h' : 'Início') + '</th>' + td(A.L[i], 2) + td(inc(A, i), 2) + td(B.L[i], 2) + td(inc(B, i), 2) + '</tr>'; }).join('') + '</tbody></table>' + (r.exp != null ? '<p class="cad-nt">Expansão do corpo de prova 3: ' + num(r.exp, 2) + ' %.</p>' : '');
      if (A.N.length || B.N.length) h += '<h4 class="umi-h">Penetração a 1,27 mm/min</h4><table class="tat-mx umi-t cols"><thead><tr><th>mm</th><th>min</th><th>CP 3 (N)</th><th>MPa</th><th>CP 4 (N)</th><th>MPa</th></tr></thead><tbody>' + CT.LEIT.map(function (m, i) { const f = function (k) { return td(k.N[i], 0) + td(k.N[i] == null ? null : k.N[i] / CT.AREA, 2); }; return '<tr><th>' + num(m, 2) + '</th>' + td(CT.TEMPO[i], 1) + f(A) + f(B) + '</tr>'; }).join('') + '</tbody></table>';
      [A, B].forEach(function (k) { const e = rl.ensaio(k); if (e && k.pronto) h += curva(k, e); });
      const c = r.pts.filter(function (q) { return q.w != null && q.isc && q.exp != null; });
      if (S.done && c.length === 5) {
        const rdVals = c.map(function (q) { return q.rd; }), rdMin = Math.floor(Math.min.apply(null, rdVals) * 20 - 1) / 20, rdMax = Math.ceil(Math.max.apply(null, rdVals) * 20 + 1) / 20;
        const rdTicks = []; for (let v = rdMin; v <= rdMax + 1e-6; v += (rdMax - rdMin) / 4) rdTicks.push(Math.round(v * 100) / 100);
        const iMax = Math.max(20, Math.ceil(Math.max.apply(null, c.map(function (q) { return q.isc.v; })) / 5) * 5);
        const iTicks = [0, iMax * 0.25, iMax * 0.5, iMax * 0.75, iMax].map(Math.round);
        const eMax = Math.max(1.2, Math.ceil(Math.max.apply(null, c.map(function (q) { return q.exp; })) * 2.5) / 2.5);
        const eTicks = [0, eMax / 3, eMax * 2 / 3, eMax].map(function (v) { return Math.round(v * 10) / 10; });
        h += '<h4 class="umi-h">Os cinco corpos de prova</h4><table class="tat-mx umi-t cols"><thead><tr><th></th><th>w (%)</th><th>ρd (g/cm³)</th><th>Expansão (%)</th><th>ISC (%)</th></tr></thead><tbody>' + c.map(function (q) { return '<tr><th>' + q.n + (q.seu ? '' : '†') + '</th>' + td(q.w * 100, 1) + td(q.rd, 3) + td(q.exp, 2) + td(q.isc.v, 1) + '</tr>'; }).join('') + '</tbody></table>' + por(c, function (q) { return q.rd; }, 2, 'ρd (g/cm³)', rdMin, rdMax, rdTicks) + por(c, function (q) { return q.isc.v; }, 0, 'ISC (%)', 0, iMax, iTicks) + por(c, function (q) { return q.exp; }, 1, 'Expansão (%)', 0, eMax, eTicks) + '<p class="tat-ok">Na umidade ótima: ISC de ' + num(r.isc.v, 0) + ' % e expansão de ' + num(r.exp, 2) + ' %. Com 2 % de água a mais, o ISC cai para ' + num(r.pts[3].isc.v, 0) + ' %.</p>';
      }
      return h + '<p class="cad-nt">† Feito pela equipe do laboratório.</p><p class="cad-nt">Pressão = carga ÷ área do pistão (1.932 mm²). ISC = pressão ÷ pressão padrão × 100, com 6,90 MPa em 2,54 mm e 10,35 MPa em 5,08 mm. Vale o maior. Expansão = (leitura final − inicial) ÷ 114,3 × 100.</p>';
    },
    result: function (S, sc, rl) {
      const r = rl.resultados(), obs = S.issues.slice(), i4 = r.pts[3].isc;
      return { title: obs.length ? 'Ensaio concluído, com pontos a rever' : 'Índice de suporte pronto', lead: 'Dois por cento de água a mais levaram o ISC de ' + num(r.isc.v, 0) + ' % para ' + num(i4.v, 0) + ' %.', rows: [['ISC na umidade ótima', num(r.isc.v, 0) + ' % (em ' + num(r.isc.em, 2) + ' mm)'], ['ISC a 2 % acima da ótima', num(i4.v, 0) + ' %'], ['Expansão em 96 h', num(r.exp, 2) + ' %'], ['Massa específica seca', num(r.rd, 3) + ' g/cm³ a ' + num(r.w * 100, 1) + ' %']], obs: obs };
    }
  };
})(this);
