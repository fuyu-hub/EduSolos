// Ensaio 4, Massa específica dos sólidos < 2,0 mm (ABNT NBR 17212:2025): caderno e resultado.
(function (root) {
  'use strict';

  function esc(t) {
    return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function fmt(x, d) {
    return (Math.round(x * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d).replace('.', ',');
  }
  function v(x, d, u) {
    return x == null || isNaN(x) ? '<td class="nd">—</td>' : '<td>' + esc(fmt(x, d)) + (u ? ' ' + u : '') + '</td>';
  }
  function row(label, cells) {
    return '<tr><th>' + esc(label) + '</th>' + cells + '</tr>';
  }

  function html(S, sc, rules) {
    const r1 = S.reps[1], r2 = S.reps[2], val = rules.validarEnsaio(r1, r2);
    const lin = function (n, k, d, u) { return row(n, v(r1[k], d, u) + v(r2[k], d, u)); };
    let h = '<p class="cad-nt">Amostra: ' + esc(sc.SOIL.n.toLowerCase()) + ', seca ao ar e passada na peneira de 2,0 mm. As leituras entram sozinhas quando você pesa e mede.</p>';
    h += '<h4 class="umi-h">Determinações · ABNT NBR 17212:2025</h4>';
    h += '<table class="tat-mx umi-t cols"><thead><tr><th></th><th>P-1</th><th>P-2</th></tr></thead><tbody>';
    h += lin('Cápsula vazia', 'Mc', 2, 'g') + lin('Cápsula com solo', 'Mcs', 2, 'g') + lin('Solo seco ao ar', 'Mu', 2, 'g');
    h += lin('Ms, solo seco', 'Ms', 2, 'g') + lin('M2, com solo e água', 'M2', 2, 'g') + lin('Temperatura', 'T', 1, '°C');
    h += lin('M1, só com água', 'M1', 2, 'g') + lin('ρw, da água', 'rhoW', 4, 'g/cm³') + lin('ρs', 'rhoS', 3, 'g/cm³');
    h += '</tbody></table>';
    h += '<p class="cad-nt">Ms = solo seco ao ar ÷ (1 + w), com w = ' + esc(fmt(rules.WH * 100, 1)) + ' % (umidade do restante da amostra, em estufa, NBR 6457).</p>';
    h += '<p class="cad-nt">ρs = Ms ÷ (M1 − M2 + Ms) × ρw</p>';
    h += '<h4 class="umi-h">Curva de calibração (M1)</h4>';
    h += '<table class="tat-mx umi-t cols"><thead><tr><th>Temperatura</th><th>P-1</th><th>P-2</th></tr></thead><tbody>';
    [20, 22, 24, 26].forEach(function (t) {
      h += row(t + ' °C', [1, 2].map(function (n) { const c = rules.PIC_CALIB[n]; return v(rules.getM1Calibrado(t, c.massaVazio, c.vol20), 2, 'g'); }).join(''));
    });
    h += '</tbody></table>';
    if (val.pronto) h += '<p class="' + (val.satisfatorio ? 'tat-ok' : 'cad-nt') + '">Diferença de ' + esc(fmt(val.diferenca, 3)) + ' g/cm³ (a norma aceita até 0,02). Média: ' + esc(fmt(val.media, 2)) + ' g/cm³.</p>';
    return h;
  }

  function result(S, sc, rules) {
    const val = rules.validarEnsaio(S.reps[1], S.reps[2]), ok = val.satisfatorio, obs = S.issues.slice();
    const rows = [1, 2].map(function (n) { const r = S.reps[n]; return ['Picnômetro P-' + n, fmt(r.rhoS, 3) + ' g/cm³ (Ms ' + fmt(r.Ms, 2) + ' g, a ' + fmt(r.T, 1) + ' °C)']; });
    rows.push(['Diferença', fmt(val.diferenca, 3) + ' g/cm³ (até 0,02)']);
    rows.push(['Massa específica dos sólidos', fmt(val.media, 2) + ' g/cm³']);
    rows.push(['Preparo da amostra', 'Com secagem prévia ao ar']);
    return {
      title: !ok ? 'As duas determinações não batem' : obs.length ? 'Ensaio concluído, com pontos a rever' : 'Massa específica determinada',
      lead: !ok ? 'A diferença passou de 0,02 g/cm³. A norma manda repetir o ensaio.'
        : obs.length ? 'As duas determinações batem, mas o procedimento saiu da norma e o valor pode estar errado.'
          : 'As duas determinações batem e o resultado é a média delas.',
      rows: rows, obs: obs
    };
  }

  root.EduSolosPicNotebook = { html: html, result: result };
})(this);
