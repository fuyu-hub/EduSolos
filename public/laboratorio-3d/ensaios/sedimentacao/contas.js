// Ensaio 7: as contas da sedimentação (ABNT NBR 7181:2025, 5.3, 5.4 e Anexo A). Só contas, sem cena.
// A simulação usa as mesmas fórmulas ao contrário: da curva do solo sai a densidade na altura do bulbo, e dela, a leitura.
(function (root) {
  'use strict';
  const DIM = root.EduSolosModels.sedimentacao.DIM, queda = root.EduSolosModels.sedimentacao.queda;
  // Tabela 2 (ABNT NBR 7181:2025 / DNIT 459/2025-ME): viscosidade da água de 10 °C a 39 °C, em 10⁻⁶ g·s/cm².
  // Nota (A-29 verificada): 35 °C = 7.45 reproduz literalmente o valor publicado na norma (valor físico ≈ 7.35).
  const VISC = [13.36, 12.99, 12.63, 12.30, 11.98, 11.68, 11.38, 11.09, 10.81, 10.54, 10.29, 10.03, 9.80, 9.56, 9.34, 9.13, 8.92, 8.72, 8.52, 8.34, 8.16, 7.98, 7.82, 7.66, 7.50, 7.45, 7.20, 7.06, 6.92, 6.79];
  function visc(T) { const u = Math.max(0, Math.min(28.999, T - 10)), i = Math.floor(u); return (VISC[i] + (VISC[i + 1] - VISC[i]) * (u - i)) * 1e-6; }
  // leitura no meio dispersor: curva de calibração do densímetro deste laboratório (exemplo, na forma da Figura A.1)
  function meio(T) { return 1.0031 - 0.00028 * (T - 20); }
  // altura de queda: a nas três primeiras leituras, com o densímetro dentro; a' nas outras, em que ele entra e sai
  const A = 1000 / DIM.H1;
  function altura(L, dentro) { return queda(L) - (dentro ? 0 : DIM.VA / (2 * A)); }
  // lei de Stokes: diâmetro em mm; z em cm, t em min
  function stokes(T, z, t, Gs) { return Math.sqrt(1800 * visc(T) / (Gs - 1) * z / (t * 60)); }

  function curva(soil) {
    const C = Object.assign({}, soil.curva, soil.fina), D = Object.keys(C).map(Number).sort(function (a, b) { return a - b; }), N = soil.curva[2], Gs = soil.Gs;
    // fração do solo todo menor que d (mm), na reta em log entre os pontos do perfil
    function passa(d) {
      if (d >= D[D.length - 1]) return 1; if (d <= D[0]) return C[D[0]] * Math.max(0.35, 1 + 0.18 * Math.log10(d / D[0]));
      let i = 1; while (D[i] < d) i++; const u = Math.log(d / D[i - 1]) / Math.log(D[i] / D[i - 1]); return C[D[i - 1]] + (C[D[i]] - C[D[i - 1]]) * u;
    }
    // em suspensão, do que foi para a proveta. grumo de 0 a 1: finos mal dispersos descem juntos, como grão maior
    function suspenso(d, grumo) { const k = Math.max(0, Math.min(1, Math.log(0.06 / Math.max(d, 1e-5)) / Math.log(60))); return Math.min(1, passa(d) / N) * (1 - (grumo || 0) * 0.6 * k); }
    // leitura do densímetro: a densidade depende da altura do bulbo, que depende da leitura
    function leitura(o) {   // { M seca em suspensão, V cm³, T, t min, dentro, grumo }
      let L = 1.02; for (let i = 0; i < 9; i++) L = meio(o.T) + suspenso(stokes(o.T, altura(L, o.dentro), Math.max(1e-3, o.t), Gs), o.grumo) * o.M / o.V * (Gs - 1) / Gs; return L;
    }
    // da leitura para o ponto da curva: { d em mm, P em % do solo todo, z, Lmd }
    function ponto(o) {   // { L, T, t, dentro, Ms }
      const z = altura(o.L, o.dentro), Lmd = meio(o.T); return { z: z, Lmd: Lmd, d: stokes(o.T, z, o.t, Gs), P: Math.max(0, 1 / o.Ms * Gs / (Gs - 1) * (o.L - Lmd) * 1000 * N * 100) };
    }
    return { N: N, Gs: Gs, passa: passa, suspenso: suspenso, leitura: leitura, ponto: ponto };
  }
  // porcentagem que passa num diâmetro, na curva medida (pontos [d, P] em qualquer ordem)
  function interpola(pts, d) {
    const l = pts.slice().sort(function (a, b) { return a[0] - b[0]; }); if (!l.length || d < l[0][0] || d > l[l.length - 1][0]) return null;
    for (let i = 1; i < l.length; i++) if (l[i][0] >= d) { const den = Math.log(l[i][0] / l[i - 1][0]); return den ? l[i - 1][1] + (l[i][1] - l[i - 1][1]) * Math.log(d / l[i - 1][0]) / den : l[i][1]; } return l[0][1];
  }
  root.EduSolosSedContas = { visc: visc, meio: meio, altura: altura, stokes: stokes, curva: curva, interpola: interpola, A: A };
})(this);
