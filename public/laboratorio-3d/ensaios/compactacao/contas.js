// Ensaio 8: as contas da compactação (ABNT NBR 7182:2025). Só contas, sem cena.
(function (root) {
  'use strict';
  const CP = root.EduSolosCompactar;
  // o solo de exemplo na energia normal; perfil.comp guarda a ótima e a máxima da simulação
  function solo(perfil) { return CP.solo({ wot: perfil.comp.wot, rdmax: perfil.comp.rdmax, Gs: perfil.Gs }); }
  // ρd = Mu × 100 ÷ (V × (100 + w)); Mu em g, V em cm³, w em fração
  function rd(Mu, V, w) { return Mu * 100 / (V * (100 + w * 100)); }
  // curva de saturação: ρd = Sr ÷ (w ÷ ρw + Sr ÷ ρs)
  function saturacao(w, Sr, Gs) { return Sr / (w + Sr / Gs); }
  // pontos [w, ρd] em ordem de umidade: quantos ficam de cada lado do maior. O maior vale como o ponto próximo à ótima
  function lados(pts) { const l = pts.slice().sort(function (a, b) { return a[0] - b[0]; }); let k = 0; l.forEach(function (p, i) { if (p[1] > l[k][1]) k = i; }); return { seco: l.length ? k : 0, umido: l.length ? l.length - 1 - k : 0 }; }
  root.EduSolosPcContas = { solo: solo, rd: rd, saturacao: saturacao, lados: lados, ajuste: CP.ajuste };
})(this);
