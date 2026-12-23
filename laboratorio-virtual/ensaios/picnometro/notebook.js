// Ensaio 4, Massa específica dos sólidos < 2,0 mm (ABNT NBR 17212:2025): caderno e resultado.
// Usa exatamente as mesmas classes CSS de engine/hud.css dos Ensaios 1–3 (cad-nt, umi-h, tat-mx, umi-t, nd, tat-ok).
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

  function statusRep(r) {
    if (r.rhoS != null) return 'Concluído';
    if (r.M2 != null) return 'Falta T (°C)';
    if (r.limpo) return 'Pesar M2';
    if (r.menisco) return 'Secar c/ papel';
    if (r.vac2) return 'Ajustar menisco';
    if (r.agua2) return '2º vácuo';
    if (r.vac1) return 'Completar água';
    if (r.noPic) return '1º vácuo';
    if (r.copoDispersed) return 'Transferir p/ pic.';
    if (r.copoHasSusp) return 'Dispersar (15 min)';
    if (r.beqHasWater) return r.beqImmH >= 12 ? 'Despejar no copo' : 'Imersão (' + fmt(r.beqImmH, 0) + '/12 h)';
    if (r.Ms != null) return 'Transferir ao béquer';
    if (r.Mc != null) return 'Pesar solo (Ms)';
    return 'Pesar cápsula vazia';
  }

  function html(S, sc, rules) {
    const r1 = S.reps[1], r2 = S.reps[2];
    const val = rules.validarEnsaio(r1, r2);
    const soilNome = (sc && sc.SOIL && (sc.SOIL.n || sc.SOIL.nome)) || 'Areia argilosa';
    const cal1 = rules.PIC_CALIB[1], cal2 = rules.PIC_CALIB[2];

    let h = '<p class="cad-nt">Amostra: ' + esc(soilNome.toLowerCase()) + ' (&lt; 2,0 mm) · ' + esc(S.preparo || 'Com secagem prévia ao ar') + '. As leituras entram sozinhas quando você pesa na balança (0,01 g) e mede T (0,1 °C).</p>';

    h += '<h4 class="umi-h">Determinações em duplicata · ABNT NBR 17212:2025</h4>';
    h += '<table class="tat-mx umi-t"><thead><tr><th>Grandeza</th><th>P-1</th><th>P-2</th></tr></thead><tbody>';
    h += row('Situação', '<td>' + esc(statusRep(r1)) + '</td><td>' + esc(statusRep(r2)) + '</td>');
    h += row('Cápsula vazia (tara Mc)', v(r1.Mc, 2, 'g') + v(r2.Mc, 2, 'g'));
    h += row('Cápsula + solo seco', v(r1.Mcs, 2, 'g') + v(r2.Mcs, 2, 'g'));
    h += row('Ms · solo seco (líquido)', v(r1.Ms, 2, 'g') + v(r2.Ms, 2, 'g'));
    h += row('T · temperatura', v(r1.T, 1, '°C') + v(r2.T, 1, '°C'));
    h += row('ρw(T) · Tabela A.1', v(r1.rhoW, 4, 'g/cm³') + v(r2.rhoW, 4, 'g/cm³'));
    h += row('M1(T) · curva calibrada', v(r1.M1, 2, 'g') + v(r2.M1, 2, 'g'));
    h += row('M2 · picnômetro + solo + água', v(r1.M2, 2, 'g') + v(r2.M2, 2, 'g'));
    h += row('ρs = [Ms / (M1 − M2 + Ms)] · ρw', v(r1.rhoS, 3, 'g/cm³') + v(r2.rhoS, 3, 'g/cm³'));
    h += '</tbody></table>';

    h += '<h4 class="umi-h">Curva de calibração M1(T) · Picnômetros 500 cm³ (borossilicato)</h4>';
    h += '<table class="tat-mx umi-t"><thead><tr><th>Temperatura</th><th>ρw(T)</th><th>M1 P-1</th><th>M1 P-2</th></tr></thead><tbody>';
    [20, 25, 30].forEach(function (t) {
      h += row(t + ',0 °C',
        v(rules.getRhoAgua(t), 4, 'g/cm³')
        + v(rules.getM1Calibrado(t, cal1.massaVazio, cal1.vol20), 2, 'g')
        + v(rules.getM1Calibrado(t, cal2.massaVazio, cal2.vol20), 2, 'g'));
    });
    h += '</tbody></table>';

    if (val.diferenca != null) {
      if (val.satisfatorio) {
        h += '<p class="tat-ok">Repetibilidade OK: |ρs1 − ρs2| = ' + esc(fmt(val.diferenca, 4)) + ' g/cm³ (≤ 0,02) · ρs médio = ' + esc(fmt(val.media3Sig, 2)) + ' g/cm³.</p>';
      } else {
        h += '<p class="cad-nt">Diferença fora do limite normativo: |ρs1 − ρs2| = ' + esc(fmt(val.diferenca, 4)) + ' g/cm³ (&gt; 0,02 g/cm³ — repetir ensaio).</p>';
      }
    } else {
      h += '<p class="cad-nt">Critério de aceitação da norma: |ρs1 − ρs2| ≤ 0,02 g/cm³, expresso com 3 algarismos significativos.</p>';
    }

    return h;
  }

  function result(S, sc, rules) {
    const r1 = S.reps[1], r2 = S.reps[2];
    const val = rules.validarEnsaio(r1, r2);
    const soilNome = (sc && sc.SOIL && (sc.SOIL.n || sc.SOIL.nome)) || 'Areia argilosa';
    const ok = val.satisfatorio;
    const rows = [
      ['Amostra e preparo', soilNome + ' · ' + (S.preparo || 'Com secagem prévia ao ar')],
      ['Picnômetro P-1', fmt(r1.Ms, 2) + ' g · M2 ' + fmt(r1.M2, 2) + ' g · ' + fmt(r1.T, 1) + ' °C → ρs = ' + fmt(r1.rhoS, 3) + ' g/cm³'],
      ['Picnômetro P-2', fmt(r2.Ms, 2) + ' g · M2 ' + fmt(r2.M2, 2) + ' g · ' + fmt(r2.T, 1) + ' °C → ρs = ' + fmt(r2.rhoS, 3) + ' g/cm³'],
      ['Repetibilidade |ρs1 − ρs2|', fmt(val.diferenca, 4) + ' g/cm³ (' + (ok ? '≤ 0,02 g/cm³' : 'excede 0,02 g/cm³') + ')'],
      ['Massa específica ρs (3 alg. sig.)', fmt(val.media3Sig, 2) + ' g/cm³']
    ];
    const obs = (S.issues && S.issues.length) ? S.issues.slice() : [];
    if (!ok) {
      obs.push('A diferença entre P-1 e P-2 passou de 0,02 g/cm³. Em laboratório, o ar aprisionado sem vácuo derruba M2 e exige repetir a determinação.');
    }
    return {
      title: ok ? 'Massa específica determinada dentro da norma' : 'Determinações fora do limite de repetibilidade',
      lead: ok
        ? 'As duas repetições fecharam dentro de 0,02 g/cm³ (ABNT NBR 17212:2025). Resultado final: ρs = ' + fmt(val.media3Sig, 2) + ' g/cm³.'
        : 'A diferença entre P-1 e P-2 excedeu 0,02 g/cm³. Confira os dois ciclos de vácuo (88 kPa), o ajuste do menisco e a secagem externa.',
      rows: rows,
      obs: obs
    };
  }

  root.EduSolosPicNotebook = { html: html, result: result };
})(this);
