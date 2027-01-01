// Ensaio 9: as contas do ISC (ABNT NBR 9895:2025) e o solo de exemplo. Só contas, sem cena.
(function (root) {
  'use strict';
  const CP = root.EduSolosCompactar, AREA = Math.PI * 24.8 * 24.8, H0 = 114.3;   // pistão de 49,6 mm, em mm²; altura inicial em mm
  const LEIT = [0.63, 1.27, 1.90, 2.54, 3.17, 3.81, 4.44, 5.08, 6.35, 7.62, 8.89, 10.16, 11.43, 12.70], TEMPO = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10], PADRAO = [[2.54, 6.90], [5.08, 10.35]];
  function solo(perfil) { return CP.solo({ wot: perfil.comp.wot, rdmax: perfil.comp.rdmax, Gs: perfil.Gs }); }
  function rd(Mu, V, w) { return Mu * 100 / (V * (100 + w * 100)); }
  // os cinco corpos de prova em volta da ótima, de 2 em 2 %. isc (%), exp (%), c: deslocamento do começo da curva (mm), a: curvatura.
  // o 3 é o que a pessoa molda; ela rompe o 3 e o 4
  const CPS = [{ n: 1, dw: -0.04, isc: 10.6, exp: 1.12, c: 0.02, a: 3.9 }, { n: 2, dw: -0.02, isc: 15.3, exp: 0.71, c: 0.02, a: 3.8 }, { n: 3, dw: 0, isc: 13.9, exp: 0.44, c: 0.5, a: 3.5 }, { n: 4, dw: 0.02, isc: 6.2, exp: 0.29, c: 0.36, a: 2.8 }, { n: 5, dw: 0.04, isc: 2.7, exp: 0.21, c: 0.02, a: 2.4 }];
  // a mesma umidade, mais solta, resiste menos. k: massa específica seca obtida sobre a da energia normal
  function comEnergia(q, k) { return Object.assign({}, q, { isc: q.isc * Math.pow(k, 9), exp: q.exp * (1 + (1 - k) * 2) }); }
  // pressão real, em MPa, para a penetração em mm: começa macia, porque o pistão ainda se ajusta à face, e depois segue uma hipérbole
  function pressao(q) { const p1 = q.isc / 100 * 6.90, g = function (s) { return s / (q.a + s); }; return function (x) { if (x <= 0) return 0; const s = q.c > 1e-6 ? x - q.c * (1 - Math.exp(-x / q.c * 1.05)) : x; return p1 * g(Math.max(0, s)) / g(2.54); }; }
  function carga(q) { const f = pressao(q); return function (x) { return f(x) * AREA; }; }   // N
  // curva suave pelas leituras [mm, MPa], sem ondular (Hermite monótona), a partir da origem
  function curva(l) {
    const X = [0], Y = [0], n = l.length; l.forEach(function (p) { X.push(p[0]); Y.push(p[1]); }); const D = [], M = [];
    for (let i = 0; i < n; i++) D.push((Y[i + 1] - Y[i]) / (X[i + 1] - X[i])); for (let i = 0; i <= n; i++) { if (!i) M.push(Math.max(0, 1.5 * D[0] - 0.5 * D[1])); else if (i === n) M.push(D[n - 1]); else M.push(D[i - 1] * D[i] <= 0 ? 0 : 2 * D[i - 1] * D[i] / (D[i - 1] + D[i])); }
    return function (x) { let i = 0; if (x <= 0) return 0; while (i < n - 1 && x > X[i + 1]) i++; const h = X[i + 1] - X[i], t = Math.min(1, (x - X[i]) / h), a = t * t, b = a * t; return (2 * b - 3 * a + 1) * Y[i] + (b - 2 * a + t) * h * M[i] + (3 * a - 2 * b) * Y[i + 1] + (b - a) * h * M[i + 1]; };
  }
  // tangente no ponto mais inclinado: { m (MPa/mm), x, c } — c é onde ela corta o eixo da penetração. Sem inflexão, c = 0
  function tangente(f) { let m = 0, x = 0; for (let v = 0.02; v < 4; v += 0.02) { const s = (f(v + 0.02) - f(v - 0.02)) / 0.04; if (s > m) { m = s; x = v; } } const c = m ? x - f(x) / m : 0; return { m: m, x: x, c: x < 0.12 || c < 0.03 ? 0 : Math.round(c * 100) / 100 }; }
  // ISC = pressão ÷ pressão padrão × 100, em 2,54 e 5,08 mm, com a origem corrigida em c. Vale o maior
  function isc(f, c) { const l = PADRAO.map(function (q) { const p = f(q[0] + (c || 0)); return { x: q[0], p: p, v: p / q[1] * 100 }; }); return { l: l, v: Math.max(l[0].v, l[1].v), em: l[0].v >= l[1].v ? 2.54 : 5.08 }; }
  // expansão, em mm, depois de h horas na água, para uma expansão final de e %
  function incha(e, h) { return e / 100 * H0 * (1 - Math.exp(-h / 24)) / (1 - Math.exp(-4)); }
  function expansao(li, lf) { return (lf - li) / H0 * 100; }
  root.EduSolosCbrContas = { AREA: AREA, H0: H0, LEIT: LEIT, TEMPO: TEMPO, PADRAO: PADRAO, CPS: CPS, solo: solo, rd: rd, comEnergia: comEnergia, pressao: pressao, carga: carga, curva: curva, tangente: tangente, isc: isc, incha: incha, expansao: expansao };
})(this);
