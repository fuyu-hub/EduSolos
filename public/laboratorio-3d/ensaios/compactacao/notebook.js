// Ensaio 8, Compactação: o caderno, com a curva e a saturação crescendo a cada ponto, e o resultado.
(function (root) {
  'use strict';
  const SYS = root.EduSolosSystems, CT = root.EduSolosPcContas, num = SYS.num;
  function td(v, d) { return v == null ? '<td class="nd">—</td>' : '<td>' + num(v, d) + '</td>'; }
  function tr(t, v, d) { return '<tr><th>' + t + '</th>' + td(v, d) + '</tr>'; }
  // provisório é o ponto cuja cápsula ainda não secou: usa a umidade calculada pela água, e aparece vazado
  function grafico(sc, r) {
    const Y = r.pts.map(function (q) { return q.rd; }), X = r.pts.map(function (q) { return q.w * 100; }), lo = Math.floor((Math.min.apply(null, Y) - 0.03) * 20) / 20, hi = Math.max(lo + 0.2, Math.ceil((Math.max.apply(null, Y) + 0.05) * 20) / 20), x0 = Math.min(8, Math.floor(Math.min.apply(null, X))), x1 = Math.max(18, Math.ceil(Math.max.apply(null, X) + 1)), ty = [], tx = [], Gs = sc.SOIL.Gs;
    for (let i = 0; lo + i * 0.05 <= hi + 1e-6; i++) ty.push(Math.round((lo + i * 0.05) * 100) / 100); for (let v = Math.ceil(x0 / 2) * 2; v <= x1; v += 2) tx.push(v); const linhas = [{ f: function (w) { return CT.saturacao(w / 100, 1, Gs); }, t: 'Sr 100 %', tr: true }]; if (r.reta) { const W = r.bons.map(function (q) { return q[0] * 100; }); linhas.push({ f: function (w) { return r.reta.f(w / 100); }, x0: Math.min.apply(null, W), x1: Math.max.apply(null, W) }); }
    const pt = function (c) { return r.pts.filter(function (q) { return q.certo === c; }).map(function (q) { return [q.w * 100, q.rd]; }); };
    return SYS.grafico({ w: 560, h: 260, x: { min: x0, max: x1, ticks: tx, t: 'Umidade (%)' }, y: { min: lo, max: hi, ticks: ty, t: 'Massa específica seca (g/cm³)', d: 2 }, alt: 'Curva de compactação', pts: pt(true), vazios: pt(false), linhas: linhas, marca: r.otimo ? [r.otimo.w * 100, r.otimo.rd, num(r.otimo.w * 100, 1) + ' %; ' + num(r.otimo.rd, 3)] : null });
  }
  function capsulas(S, rl) {
    const l = []; S.pts.forEach(function (p) { p.caps.forEach(function (c) { l.push([p, c]); }); }); if (!l.length) return '';
    return '<h4 class="umi-h">Umidade, duas cápsulas por ponto</h4><table class="tat-mx umi-t cols"><thead><tr><th></th><th>Ponto</th><th>Úmida (g)</th><th>Seca (g)</th><th>w (%)</th></tr></thead><tbody>' + l.map(function (q) { const w = rl.wCap(q[1]); return '<tr><th>C-' + q[1].n + '</th><td>' + q[0].n + '</td>' + td(q[1].Mu, 2) + td(q[1].Md, 2) + td(w == null ? null : w * 100, 1) + '</tr>'; }).join('') + '</tbody></table>';
  }
  root.EduSolosPcNotebook = {
    html: function (S, sc, rl) {
      const r = rl.resultados(), N = rl.NORMA; let h = '<p class="cad-nt">' + sc.SOIL.n + ', a parte que passou em 4,8 mm, com reúso. Energia normal: soquete de 2,5 kg, 3 camadas, ' + N.golpes + ' golpes. ABNT NBR 7182:2025.</p><table class="tat-mx umi-t"><tbody>' + tr('Molde vazio (g)', S.Mm, 0) + tr('Volume do molde (cm³)', sc.CIL.V, 0) + tr('w do solo seco ao ar (%)', sc.SOIL.WH * 100, 1) + tr('Umidade ótima presumida (%)', (N.w1 + 0.05) * 100, 0) + '</tbody></table>';
      if (S.pts.length) h += '<h4 class="umi-h">Pontos</h4><table class="tat-mx umi-t cols"><thead><tr><th></th><th>Água (cm³)</th><th>Molde e solo (g)</th><th>Mu (g)</th><th>w média (%)</th><th>ρd (g/cm³)</th></tr></thead><tbody>' + r.pts.map(function (q, i) { const p = q.p; return '<tr><th>' + p.n + (p.equipe ? '†' : '') + '</th>' + td(S.aguas[i], 0) + td(p.Mt, 0) + td(p.Mh, 0) + (q.certo ? td(q.w * 100, 1) + td(q.rd, 3) : '<td class="nd">' + num(q.w * 100, 1) + '*</td><td class="nd">' + num(q.rd, 3) + '*</td>') + '</tr>'; }).join('') + '</tbody></table>' + capsulas(S, rl) + (r.bons.length < r.pts.length ? '<p class="cad-nt">* Provisório: umidade calculada pela água que entrou, até a cápsula secar.</p>' : '') + (S.pts.some(function (p) { return p.equipe; }) ? '<p class="cad-nt">† Ponto feito pela equipe do laboratório.</p>' : '') + (rl.entrePontos() ? '<button type="button" class="tat-fim" data-cad="pular:1">Pular para a estufa</button>' : '') + '<h4 class="umi-h">Curva de compactação</h4>' + grafico(sc, r); else h += '<p class="cad-nt">Cinco pontos: dois no ramo seco, um perto da ótima e dois no ramo úmido.</p>';
      if (r.otimo && S.done) h += '<p class="tat-ok">Umidade ótima de ' + num(r.otimo.w * 100, 1) + ' %. Massa específica seca máxima de ' + num(r.otimo.rd, 3) + ' g/cm³.</p>';
      return h + '<p class="cad-nt">ρd = Mu × 100 ÷ (V × (100 + w)). Saturação: ρd = Sr ÷ (w ÷ ρw + Sr ÷ ρs), com ρs = ' + num(sc.SOIL.Gs, 2) + ' g/cm³ do ensaio 4. w = (úmida − seca) ÷ (seca − cápsula). Cápsulas vazias: ' + sc.CAPS.map(function (c) { return 'C-' + c.n + ' ' + num(c.tare, 2); }).join('; ') + ' g.</p>';
    },
    result: function (S, sc, rl) {
      const r = rl.resultados(), obs = S.issues.slice(), o = r.otimo, C = sc.SOIL.comp, perto = o && Math.abs(o.w - C.wot) <= 0.007 && Math.abs(o.rd - C.rdmax) <= 0.02;
      return { title: obs.length ? 'Ensaio concluído, com pontos a rever' : 'Curva de compactação pronta', lead: !o ? 'Os pontos não mostraram o máximo da curva.' : perto ? 'A curva bate com a da amostra.' : 'A curva saiu longe da amostra (' + num(C.wot * 100, 1) + ' % e ' + num(C.rdmax, 2) + ' g/cm³).',
        rows: [['Umidade ótima', o ? num(o.w * 100, 1) + ' %' : 'sem máximo'], ['Massa específica seca máxima', o ? num(o.rd, 3) + ' g/cm³' : 'sem máximo'], ['Pontos no ramo seco e no úmido', r.lados.seco + ' e ' + r.lados.umido], ['Energia', 'normal, 3 camadas de ' + rl.NORMA.golpes + ' golpes']], obs: obs };
    }
  };
})(this);
