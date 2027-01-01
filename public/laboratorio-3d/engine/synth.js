// Os sons do EduSolos, sintetizados sem arquivos: cada nome vira uma amostra (Float32Array) pronta para tocar.
// Só contas, sem Web Audio: dá para medir e ouvir fora do navegador (testes/som.js). Quem toca é engine/sound.js.
//   lista()          nomes, com { loop, n variações, db }
//   render(nome, v)  a amostra da variação v, já no volume dela
//   nota(inst, midi) as notas dos instrumentos da música (engine/musica.js)
// Nível: todo som é levado ao mesmo tipo de medida (100 ms mais fortes, com peso de audição), no valor db do catálogo.
(function (raiz) {
  'use strict';
  function fabrica(root) {
  const SR = 32000, TAU = Math.PI * 2;
  function sorte(s) { let x = (s * 7919 + 12345) % 2147483647 || 1; const r = function () { x = (x * 48271) % 2147483647; return x / 2147483647; }; r.e = function (a, b) { return a + r() * (b - a); }; r.exp = function (a, b) { return a * Math.pow(b / a, r()); }; return r; }
  function vazio(s) { return new Float32Array(Math.round(s * SR)); }
  function branco(s, r) { const x = vazio(s); for (let i = 0; i < x.length; i++) x[i] = r() * 2 - 1; return x; }
  function marrom(s, r) { const x = vazio(s); let a = 0; for (let i = 0; i < x.length; i++) { a = (a + 0.03 * (r() * 2 - 1)) / 1.015; x[i] = a * 6; } return x; }
  // filtro de estado: fc em Hz, fixo ou função do tempo (s). tipo: 'lp', 'bp' ou 'hp'
  function filtra(x, tipo, fc, q) {
    const y = new Float32Array(x.length), k = 1 / (q || 0.8), v = typeof fc === 'function'; let a = 0, b = 0, g = Math.tan(Math.PI * Math.min(0.45, (v ? fc(0) : fc) / SR));
    for (let i = 0; i < x.length; i++) {
      if (v && !(i & 15)) g = Math.tan(Math.PI * Math.min(0.45, Math.max(20, fc(i / SR)) / SR));
      const h = (x[i] - (g + k) * a - b) / (1 + g * (g + k)), bp = g * h + a, lp = g * bp + b; a = g * h + bp; b = g * bp + lp;
      y[i] = tipo === 'lp' ? lp : tipo === 'hp' ? h : bp * k;
    }
    return y;
  }
  function vezes(x, f) { for (let i = 0; i < x.length; i++) x[i] *= f(i / SR); return x; }
  function soma(a, b, g, em) { const o = Math.round((em || 0) * SR); for (let i = 0; i < b.length && i + o < a.length; i++) a[i + o] += b[i] * (g == null ? 1 : g); return a; }
  function env(t, at, dec) { return t < 0 ? 0 : t < at ? t / at : Math.exp(-(t - at) / dec); }
  // emenda o fim no começo: x tem f segundos a mais que o laço
  function laco(x, f) { const n = Math.round(f * SR), L = x.length - n, y = x.slice(0, L); for (let i = 0; i < n; i++) { const u = i / n; y[i] = x[i] * Math.sqrt(u) + x[L + i] * Math.sqrt(1 - u); } return y; }

  // ---- corpo que vibra: modos [Hz, decaimento s, força]
  function modos(x, em, lista, r, desv) {
    lista.forEach(function (m) {
      const f = m[0] * (1 + (r() * 2 - 1) * (desv || 0.012)), w = TAU * f / SR, d = Math.exp(-1 / (m[1] * SR)), n = Math.min(x.length, Math.round((em + m[1] * 7) * SR)); if (f > SR * 0.45) return;
      let a = m[2] * r.e(0.75, 1.15), ph = 0; for (let i = Math.round(em * SR); i < n; i++) { x[i] += Math.sin(ph) * a; ph += w; a *= d; }
    });
    return x;
  }
  function estalo(x, em, f, dec, g, r) { const n = filtra(vezes(branco(dec * 7, r), function (t) { return Math.exp(-t / dec); }), 'bp', f, 0.7); return soma(x, n, g, em); }
  function baque(x, em, f, dec, g) { const n = Math.round(dec * 7 * SR), o = Math.round(em * SR); let ph = 0; for (let i = 0; i < n && i + o < x.length; i++) { const t = i / SR; ph += TAU * f * (1 + 0.8 * Math.exp(-t / 0.012)) / SR; x[i + o] += Math.sin(ph) * g * Math.min(1, t / 0.0015) * Math.exp(-t / dec); } return x; }
  // f fundamental, razões dos modos, decaimento do grave ao agudo, brilho do toque
  const MAT = {
    porcelana:        { f: 1650, m: [1, 1.52, 2.37, 3.21, 4.4, 5.6], d: 0.075, a: 0.75, tq: 5200, tg: 0.5, corpo: 210 },
    porcelana_pesada: { f: 640, m: [1, 1.63, 2.61, 3.7, 5.2, 7.1], d: 0.06, a: 0.72, tq: 3300, tg: 0.6, corpo: 120 },
    vidro:            { f: 2050, m: [1, 1.79, 2.76, 4.1, 5.3], d: 0.16, a: 0.62, tq: 7200, tg: 0.35, corpo: 240 },
    vidro_grosso:     { f: 980, m: [1, 1.71, 2.9, 4.6, 6.3], d: 0.07, a: 0.65, tq: 5000, tg: 0.5, corpo: 150 },
    aluminio_leve:    { f: 2350, m: [1, 1.36, 1.93, 2.62, 3.4, 4.3], d: 0.05, a: 0.85, tq: 6400, tg: 0.45, corpo: 260, pulos: 3 },
    aluminio_pesado:  { f: 410, m: [1, 1.58, 2.27, 3.16, 4.3, 5.9, 7.7, 10.4], d: 0.17, a: 0.86, tq: 3600, tg: 0.5, corpo: 105, pulos: 2 },
    latao:            { f: 760, m: [1, 1.47, 2.09, 2.86, 3.9, 5.4, 7.2], d: 0.2, a: 0.8, tq: 4600, tg: 0.4, corpo: 130 },
    aco:              { f: 1420, m: [1, 2.02, 2.76, 4.1, 5.4], d: 0.11, a: 0.75, tq: 6000, tg: 0.5, corpo: 190 },
    plastico:         { f: 430, m: [1, 1.9, 3.1], d: 0.022, a: 0.6, tq: 1900, tg: 0.8, corpo: 170 },
    madeira:          { f: 520, m: [1, 2.3, 3.9], d: 0.024, a: 0.55, tq: 2300, tg: 0.6, corpo: 200 },
    equipamento:      { f: 190, m: [1, 2.4, 4.7], d: 0.035, a: 0.5, tq: 1500, tg: 0.6, corpo: 80 }
  };
  // a peça pousa: o material canta, a bancada de granito responde embaixo, e as leves dão uns pulinhos
  function pousa(nome, r) {
    const M = MAT[nome], x = vazio(0.12 + M.d * 5), f = M.f * r.e(0.96, 1.04), n = M.pulos || 1; let em = 0.002, g = 1;
    for (let k = 0; k < n; k++) {
      modos(x, em, M.m.map(function (q, i) { return [f * q, M.d / (1 + i * 0.35), g * 0.5 * Math.pow(M.a, i)]; }), r);
      estalo(x, em, M.tq, 0.004, g * M.tg, r); baque(x, em, M.corpo, 0.028, g * 0.55);
      em += r.e(0.035, 0.06) / (k + 1); g *= r.e(0.22, 0.38);
    }
    return x;
  }
  // a peça sai da bancada: um toque mais curto e um roçar
  function pega(nome, r) {
    const M = MAT[nome], x = vazio(0.2), f = M.f * r.e(1.0, 1.08);
    modos(x, 0.03, M.m.slice(0, 4).map(function (q, i) { return [f * q, M.d * 0.35, 0.3 * Math.pow(M.a, i)]; }), r); estalo(x, 0.03, M.tq * 0.8, 0.003, 0.3, r);
    return soma(x, vezes(filtra(branco(0.14, r), 'bp', M.tq * 0.55, 1), function (t) { return Math.sin(Math.min(1, t / 0.14) * Math.PI); }), 0.12);
  }

  // ---- grãos secos: cada um é um estalinho de ruído, curtíssimo e sem nota (com nota, soa a bolha). dens(t) por segundo;
  // f0 a f1 em Hz é a faixa: grão grosso fica embaixo, fino em cima. Poucos fortes no meio de muitos fracos
  function graos(s, dens, f0, f1, r, dec) {
    const x = vazio(s), D = dec || 0.0005; let t = 0;
    while (t < s) {
      t += -Math.log(1 - r() * 0.999) / Math.max(4, dens(t)); const k = Math.exp(-1 / (D * r.e(0.4, 1.7) * SR)); let a = Math.pow(r(), 3.2) + 0.03;
      for (let i = Math.round(t * SR), n = 0; n < 90 && i < x.length; i++, n++) { x[i] += (r() * 2 - 1) * a; a *= k; }
    }
    return filtra(filtra(x, 'hp', f0 * 0.75, 0.6), 'lp', Math.min(14000, f1 * 1.2), 0.6);
  }
  // força da mão numa esfregada: sobe depressa, segura e para seco na virada; nunca duas iguais
  function mao(v, r) { const g = []; for (let i = 0; i < 64; i++) g.push(r.e(0.65, 1)); return function (t) { const u = v * t, k = Math.floor(u), q = u - k; return g[k % 64] * Math.pow(Math.sin(Math.PI * q), 0.45) * (q < 0.05 || q > 0.95 ? 0.4 : 1); }; }
  const GRAO = { arenoso: [1300, 7500, 2600], siltoso: [2400, 11000, 4200], argiloso: [600, 3600, 1300], normal: [1400, 8000, 3000] };
  function solo(tipo, r) {
    const G = GRAO[tipo] || GRAO.normal, D = 0.6, e = function (t) { return Math.min(1, t / 0.03) * Math.exp(-t / 0.17); }, x = graos(D, function (t) { return G[2] * 1.7 * e(t); }, G[0], G[1], r);
    const n = tipo === 'argiloso' ? 9 : 4; for (let i = 0; i < n; i++) estalo(x, r.e(0.01, 0.28), r.e(420, 1300), 0.0035, r.e(0.2, 0.6), r);   // torrõezinhos
    return x;
  }
  // ---- água: bolhas de vários tamanhos, cada uma sobe um pouco de tom ao fechar
  function bolha(x, em, f, g, r) { const dec = 0.9 / Math.pow(f, 0.62), n = Math.round(dec * 6 * SR); let ph = 0; for (let i = Math.round(em * SR), k = 0; k < n && i < x.length; i++, k++) { const t = k / SR; ph += TAU * f * (1 + 2.2 * t / (dec * 6)) / SR; x[i] += Math.sin(ph) * g * Math.min(1, t / 0.0012) * Math.exp(-t / dec); } }
  function agua(s, dens, f0, f1, chiado, r, e) {
    const x = vazio(s); let t = 0; e = e || function () { return 1; };
    while (t < s) { t += -Math.log(1 - r() * 0.999) / dens; bolha(x, t, r.exp(f0, f1), Math.pow(r(), 1.8) * e(t), r); }
    return soma(x, vezes(filtra(filtra(branco(s, r), 'hp', 1300, 0.7), 'lp', 5200, 0.7), function (q) { return chiado * e(q); }));
  }
  // atrito liso em idas e voltas (só para o que não é solo): v por segundo, ruído na faixa f
  function atrito(s, v, f, q, r, piso) { const p = piso || 0.12; return vezes(filtra(branco(s, r), 'bp', function (t) { return f * (0.85 + 0.3 * Math.abs(Math.sin(Math.PI * v * t))); }, q), function (t) { return p + (1 - p) * Math.pow(Math.abs(Math.sin(Math.PI * v * t)), 1.3); }); }
  // motor: f Hz de rotação, harmônicos [vez, força]; o laço tem de caber um número inteiro de voltas
  function motor(s, f, harm, r) { const x = vazio(s), fa = harm.map(function () { return r() * 6; }); for (let i = 0; i < x.length; i++) { const t = i / SR; let v = 0; for (let k = 0; k < harm.length; k++) v += Math.sin(TAU * f * harm[k][0] * t + fa[k]) * harm[k][1]; x[i] = v; } return x; }
  function tom(x, em, f, dur, g, forma) { let ph = 0; for (let i = Math.round(em * SR), k = 0; k < dur * SR && i < x.length; i++, k++) { const t = k / SR; ph += TAU * f / SR; x[i] += (Math.sin(ph) + (forma || 0) * Math.sin(ph * 3)) * g * Math.min(1, t / 0.004) * Math.min(1, (dur - t) / 0.02); } return x; }
  function sininho(x, em, f, g, dec) { const r = sorte(3); return modos(x, em, [[f, dec, g], [f * 2.01, dec * 0.6, g * 0.25], [f * 3.02, dec * 0.35, g * 0.08]], r, 0); }

  // ================================================= catálogo. db: nível; n: variações; loop: contínuo
  const CAT = {};
  function reg(nome, db, n, fn, loop) { CAT[nome] = { db: db, n: n, fn: fn, loop: !!loop }; }
  const FORCA = { porcelana: -21, porcelana_pesada: -18, vidro: -22, vidro_grosso: -20, aluminio_leve: -23, aluminio_pesado: -18, latao: -19, aco: -21, plastico: -21, madeira: -22, equipamento: -19 };
  Object.keys(MAT).forEach(function (m) { reg('pousa_' + m, FORCA[m], 3, function (r) { return pousa(m, r); }); reg('pega_' + m, FORCA[m] - 5, 2, function (r) { return pega(m, r); }); });
  reg('pousa_pano', -28, 2, function (r) { return vezes(filtra(branco(0.22, r), 'lp', 900, 0.7), function (t) { return env(t, 0.02, 0.05); }); });
  reg('pousa_solo', -23, 3, function (r) { const x = graos(0.28, function (t) { return 2600 * Math.exp(-t / 0.04); }, 700, 5200, r, 0.0009); estalo(x, 0.002, 330, 0.009, 0.9, r); return estalo(x, 0.004, 1100, 0.004, 0.5, r); });
  // solo
  Object.keys(GRAO).forEach(function (g) { reg('solo_' + g, -23, 3, function (r) { return solo(g, r); }); });
  reg('graos_cai', -24, 1, function (r) { const S = 3.6, w = [r() * 6, r() * 6], x = graos(S, function (t) { return 3000 * (0.75 + 0.18 * Math.sin(t * 9.1 + w[0]) + 0.12 * Math.sin(t * 23.7 + w[1])); }, 1300, 8500, r); for (let k = 0; k < 22; k++) estalo(x, r.e(0, S - 0.1), r.e(500, 1500), 0.003, r.e(0.1, 0.4), r); return laco(x, 0.4); }, true);
  reg('peneira', -22, 1, function (r) {   // sete idas e voltas em 3 s: os grãos correm na malha, batem no aro e a rede de latão responde de leve
    const v = 7 / 3, S = 3.3, p = mao(v, r), x = graos(S, function (t) { return 260 + 6200 * Math.pow(p(t), 1.4); }, 1900, 11000, r, 0.00035);
    for (let k = 0; k < S * v - 0.2; k++) { const t = (k + r.e(0.93, 1.0)) / v; if (t > S - 0.12) break; soma(x, graos(0.07, function (q) { return 5200 * Math.exp(-q / 0.02); }, 700, 4200, r, 0.0009), 1.1, t); modos(x, t, [[760, 0.03, 0.07], [1118, 0.022, 0.05], [2870, 0.014, 0.04]], r, 0.04); }
    return laco(x, 0.3);
  }, true);
  reg('destorroa', -22, 1, function (r) {   // mão de gral: torrões cedendo aos estalos e grãos moídos contra a porcelana
    const S = 3.3, p = mao(1.5, r), x = graos(S, function (t) { return 200 + 3600 * p(t); }, 480, 3400, r, 0.0011); soma(x, graos(S, function (t) { return 1500 * p(t); }, 2200, 9000, r, 0.0003), 0.6);
    let t = 0; while (t < S - 0.1) { t += r.e(0.03, 0.16); if (p(t) > 0.45) { estalo(x, t, r.e(380, 1300), r.e(0.002, 0.006), r.e(0.35, 1), r); if (r() < 0.25) modos(x, t, [[r.e(630, 670), 0.018, 0.12], [1060, 0.012, 0.07]], r); } }
    return laco(x, 0.3);
  }, true);
  reg('esfrega_aspero', -24, 1, function (r) { const S = 3.3, p = mao(1.67, r), x = graos(S, function (t) { return 120 + 3200 * p(t); }, 1200, 7500, r, 0.0006); let t = 0; while (t < S - 0.05) { t += r.e(0.012, 0.045); estalo(x, t, r.e(900, 3200), 0.0018, r.e(0.1, 0.55) * p(t), r); } return laco(x, 0.3); }, true);
  reg('esfrega_suave', -28, 1, function (r) { const S = 3.3, p = mao(1.67, r); return laco(graos(S, function (t) { return 150 + 9000 * p(t); }, 700, 4200, r, 0.0004), 0.3); }, true);
  reg('pano', -26, 1, function (r) { const S = 3.3, p = mao(2.33, r); return laco(graos(S, function (t) { return 150 + 9000 * p(t); }, 350, 2600, r, 0.0008), 0.3); }, true);
  reg('pasta', -26, 1, function (r) {   // espátula na pasta: arrasto grosso e úmido, com um toque ou outro no pote
    const S = 3.4, p = mao(1.33, r), x = graos(S, function (t) { return 200 + 5200 * p(t); }, 260, 1700, r, 0.0016); soma(x, graos(S, function (t) { return 700 * p(t); }, 1500, 5200, r, 0.0005), 0.45);
    for (let k = 0; k < 5; k++) bolha(x, r.e(0, S - 0.1), r.exp(260, 620), r.e(0.08, 0.2), r); for (let k = 0; k < 4; k++) modos(x, r.e(0.1, S - 0.3), [[1500, 0.025, 0.1], [2400, 0.015, 0.06]], r); return laco(x, 0.4);
  }, true);
  reg('pasta_toque', -25, 3, function (r) { const x = graos(0.3, function (t) { return 5200 * env(t, 0.03, 0.05); }, 240, 1900, r, 0.0016); bolha(x, r.e(0.03, 0.1), r.exp(260, 520), 0.16, r); return x; });
  reg('rolinho', -28, 1, function (r) { const S = 3.3, p = mao(2, r); return laco(graos(S, function (t) { return 150 + 6500 * p(t); }, 220, 1900, r, 0.0009), 0.3); }, true);
  reg('torrao', -20, 3, function (r) { const x = graos(0.4, function (t) { return 4200 * Math.exp(-t / 0.06); }, 700, 5600, r, 0.0009); [0.002, 0.028, 0.07].forEach(function (t, i) { estalo(x, t + r.e(0, 0.012), r.e(420, 1500), 0.006, 1.3 / (i + 1), r); }); return x; });
  reg('torrao_leve', -25, 3, function (r) { const x = graos(0.14, function (t) { return 3200 * Math.exp(-t / 0.03); }, 1000, 6000, r, 0.0006); return estalo(x, 0.001, r.e(800, 1900), 0.0035, 0.8, r); });
  // água
  reg('agua_jato', -24, 1, function (r) { return laco(agua(4.5, 120, 480, 3400, 0.1, r), 0.5); }, true);
  reg('agua_torneira', -22, 2, function (r) { const e = function (t) { return Math.min(1, t / 0.08) * Math.min(1, Math.max(0, 1.6 - t) / 0.35); }; return agua(1.6, 170, 380, 2600, 0.22, r, e); });
  reg('agua_agita', -22, 2, function (r) { const e = function (t) { return Math.pow(Math.abs(Math.sin(Math.PI * t / 0.42)), 1.4) * Math.max(0, 1 - t / 1.5); }, x = agua(1.5, 130, 240, 1500, 0.08, r, e); return soma(x, vezes(filtra(branco(1.5, r), 'bp', 620, 0.8), function (t) { return 0.35 * e(t); })); });
  reg('gota', -25, 4, function (r) { const x = vazio(0.22), f = r.e(900, 1500); bolha(x, 0.004, f, 1, r); bolha(x, r.e(0.04, 0.07), f * 1.5, 0.35, r); return x; });
  // café
  reg('cafe_serve', -23, 2, function (r) {   // o tom sobe conforme a xícara enche
    const S = 1.45, e = function (t) { return Math.min(1, t / 0.07) * Math.min(1, Math.max(0, S - 0.1 - t) / 0.2); }, x = vazio(S); let t = 0; while (t < S) { t += -Math.log(1 - r() * 0.99) / 130; const u = t / S; bolha(x, t, r.exp(330 + 420 * u, 1100 + 1500 * u), Math.pow(r(), 1.7) * e(t), r); }
    return soma(x, vezes(filtra(branco(S, r), 'bp', function (q) { return 650 + 900 * q / S; }, 2.2), function (q) { return 0.3 * e(q); }));
  });
  reg('cafe_bebe', -24, 3, function (r) {   // sorvo com ar e líquido tremendo, o gole e um suspiro
    const x = vazio(1.15), s = vezes(filtra(branco(0.46, r), 'bp', function (t) { return 1300 + 2300 * t; }, 2.4), function (t) { return Math.min(1, t / 0.09) * Math.min(1, (0.46 - t) / 0.06) * (0.55 + 0.45 * Math.sin(TAU * (19 + 16 * t) * t)); });
    soma(x, s, 0.8); for (let k = 0; k < 9; k++) bolha(x, r.e(0.08, 0.42), r.exp(700, 1900), 0.22, r);
    [[0.6, 300, 0.75], [0.7, 215, 0.55]].forEach(function (g) { bolha(x, g[0], g[1] * r.e(0.93, 1.07), g[2], r); }); estalo(x, 0.59, 700, 0.01, 0.25, r);
    return soma(x, vezes(filtra(branco(0.3, r), 'bp', 950, 1.1), function (t) { return Math.sin(Math.PI * Math.min(1, t / 0.3)); }), 0.13, 0.84);
  });
  reg('rolha_abre', -22, 2, function (r) { const x = vazio(0.2); let ph = 0; for (let i = 0; i < x.length; i++) { const t = i / SR; ph += TAU * (260 + 900 * Math.min(1, t / 0.045)) / SR; x[i] = Math.sin(ph) * env(t, 0.004, 0.022); } return estalo(x, 0.012, 1700, 0.008, 0.5, r); });
  reg('rolha_fecha', -23, 2, function (r) { const x = vazio(0.18); baque(x, 0.002, 240, 0.022, 0.9); return estalo(x, 0, 1200, 0.006, 0.5, r); });
  function rosca(r, sobe) { const x = vazio(0.75); for (let k = 0; k < 4; k++) { const t = 0.02 + k * 0.17; soma(x, vezes(filtra(branco(0.13, r), 'bp', 1500 + (sobe ? 160 : -160) * k, 1.6), function (q) { return Math.sin(Math.PI * Math.min(1, q / 0.13)); }), 0.6, t); estalo(x, t + 0.13, 2400, 0.003, 0.4, r); } return x; }
  reg('rosca_abre', -25, 2, function (r) { return rosca(r, true); }); reg('rosca_fecha', -25, 2, function (r) { return rosca(r, false); });
  // fogo
  reg('fosforo', -21, 2, function (r) { const x = vazio(1.0); soma(x, vezes(filtra(branco(0.2, r), 'bp', 4200, 0.8), function (t) { return Math.min(1, t / 0.02) * (t < 0.17 ? 1 : 0.3) * (0.6 + 0.4 * r()); }), 0.6); soma(x, vezes(filtra(branco(0.8, r), 'bp', function (t) { return 2600 * Math.exp(-t / 0.16) + 420; }, 0.6), function (t) { return env(t, 0.05, 0.17); }), 1.5, 0.17); return soma(x, graos(0.7, function (t) { return 90 * Math.exp(-t / 0.3); }, 1800, 6000, r, 0.002), 0.5, 0.2); });
  reg('fogo', -27, 1, function (r) { const S = 4.5, x = filtra(marrom(S, r), 'hp', 60, 0.7); vezes(x, function (t) { return 0.6 + 0.25 * Math.sin(TAU * 2.25 * t) + 0.15 * Math.sin(TAU * 5.75 * t + 1); }); soma(x, filtra(branco(S, r), 'bp', 900, 0.5), 0.05); soma(x, graos(S, function () { return 11; }, 1400, 5200, r, 0.0025), 0.8); return laco(x, 0.5); }, true);
  reg('chiado_frigideira', -27, 1, function (r) { const S = 3.4, x = graos(S, function () { return 2600; }, 3200, 11000, r, 0.0007); soma(x, filtra(branco(S, r), 'hp', 4200, 0.7), 0.05); soma(x, graos(S, function () { return 22; }, 1500, 4000, r, 0.003), 0.8); return laco(x, 0.4); }, true);
  // aparelhos
  reg('bomba_vacuo', -21, 1, function (r) {   // 28,5 voltas por segundo, duas palhetas batendo, ar puxado
    const S = 4, x = motor(S, 28.5, [[1, 0.5], [2, 0.9], [3, 0.3], [4, 0.55], [6, 0.35], [8, 0.2], [10, 0.22], [13, 0.12], [20, 0.06]], r), bate = laco(filtra(branco(S + 0.4, r), 'bp', 820, 0.7), 0.4), ar = laco(filtra(branco(S + 0.4, r), 'bp', 2400, 0.6), 0.4);
    vezes(bate, function (t) { return Math.pow(Math.abs(Math.sin(TAU * 28.5 * t)), 5); }); return soma(soma(filtra(x, 'lp', 900, 0.7), bate, 2.2), ar, 0.35);
  }, true);
  reg('dispersor', -20, 1, function (r) {   // uns 9000 rpm: zumbido, escovas e a hélice revolvendo a água
    const S = 4, x = motor(S, 150, [[1, 0.55], [2, 0.7], [3, 0.35], [4, 0.4], [6, 0.2], [8, 0.13], [11, 0.12], [22, 0.045]], r); vezes(x, function (t) { return 1 + 0.06 * Math.sin(TAU * 3 * t); });
    soma(x, laco(filtra(branco(S + 0.4, r), 'bp', 3200, 0.7), 0.4), 0.45); return soma(x, laco(agua(S + 0.4, 150, 260, 1300, 0.12, r), 0.4), 0.55);
  }, true);
  reg('motor_pequeno', -26, 1, function (r) { const S = 3, x = motor(S, 60, [[1, 0.3], [2, 0.8], [4, 0.35], [6, 0.18], [9, 0.1], [14, 0.05]], r); soma(x, laco(filtra(branco(S + 0.3, r), 'bp', 1500, 0.8), 0.3), 0.22); return vezes(x, function (t) { return 1 + 0.12 * Math.sin(TAU * 2 * t); }); }, true);
  reg('agitador', -21, 1, function (r) {   // agitador de peneiras: motor, a pilha de latão batendo dez vezes por segundo e os grãos correndo
    const S = 4, x = motor(S, 60, [[1, 0.35], [2, 0.7], [3, 0.2], [4, 0.3], [6, 0.12]], r), g = vazio(S + 0.3), p = function (t) { return Math.pow(Math.abs(Math.sin(Math.PI * 10 * t)), 3); };
    soma(g, graos(S + 0.3, function (t) { return 900 + 5200 * p(t); }, 1700, 9500, r, 0.0004), 1.5); for (let k = 0; k < 42; k++) { modos(g, k / 10 + r.e(0, 0.012), [[760, 0.025, 0.16], [1118, 0.02, 0.1], [2090, 0.012, 0.07]], r, 0.05); estalo(g, k / 10, 420, 0.006, 0.22, r); }
    return soma(filtra(x, 'lp', 700, 0.7), laco(g, 0.3), 1);
  }, true);
  reg('manivela', -31, 1, function (r) { const x = atrito(3.3, 2, 1100, 1.2, r, 0.2); for (let k = 0; k < 6; k++) modos(x, k * 0.5 + 0.1, [[1900, 0.02, 0.1], [2900, 0.015, 0.06]], r); return laco(x, 0.3); }, true);
  reg('chave', -24, 2, function (r) { const x = vazio(0.12); estalo(x, 0.002, 2600, 0.003, 0.9, r); baque(x, 0.002, 320, 0.012, 0.5); return estalo(x, 0.03, 1900, 0.003, 0.5, r); });
  reg('golpe', -20, 4, function (r) { const x = vazio(0.4), f = r.e(0.98, 1.02); baque(x, 0.002, 128 * f, 0.03, 0.95); estalo(x, 0.002, 1900, 0.004, 0.6, r); return modos(x, 0.002, [[690 * f, 0.055, 0.3], [1130 * f, 0.04, 0.18], [1870 * f, 0.03, 0.1], [3100 * f, 0.02, 0.05]], r); });
  reg('esferas', -21, 2, function (r) { const x = vazio(0.8); let t = 0.01; for (let k = 0; k < 9; k++) { modos(x, t, [[r.e(2300, 2700), 0.05, 0.5 / (1 + k * 0.3)], [r.e(3900, 4500), 0.035, 0.25 / (1 + k * 0.3)], [980, 0.06, 0.2 / (1 + k * 0.3)]], r); t += r.e(0.03, 0.09); } return x; });
  reg('agitar', -20, 1, function (r) { const S = 3.3, v = 8 / 3, x = vazio(S); for (let k = 0; k < S * v; k++) for (let j = 0; j < 3; j++) modos(x, k / v + r.e(0, 0.09), [[r.e(2200, 2800), 0.035, 0.35], [r.e(900, 1000), 0.045, 0.3]], r); soma(x, graos(S, function (t) { return 1500 * Math.abs(Math.sin(Math.PI * v * t)); }, 1500, 5000, r), 0.7); return laco(x, 0.3); }, true);
  // portas
  reg('porta', -20, 2, function (r) { const x = vazio(0.75); baque(x, 0.01, 84, 0.06, 1); baque(x, 0.05, 150, 0.03, 0.5); estalo(x, 0.012, 1100, 0.012, 0.6, r); modos(x, 0.05, [[620, 0.05, 0.2], [1480, 0.03, 0.12]], r); return soma(x, vezes(filtra(branco(0.5, r), 'bp', 500, 0.8), function (t) { return env(t, 0.1, 0.12); }), 0.25, 0.1); });
  reg('porta_estufa', -20, 2, function (r) { const x = vazio(0.7); estalo(x, 0.004, 2300, 0.004, 0.8, r); modos(x, 0.06, [[310, 0.09, 0.4], [497, 0.07, 0.28], [890, 0.05, 0.18], [1710, 0.035, 0.1]], r); baque(x, 0.06, 98, 0.045, 0.9); return soma(x, vezes(filtra(branco(0.3, r), 'bp', 1300, 1.5), function (t) { return Math.sin(Math.PI * Math.min(1, t / 0.3)); }), 0.1, 0.12); });
  // interface e avisos
  reg('bip', -26, 1, function () { return tom(vazio(0.11), 0.002, 2050, 0.09, 1, 0.12); });
  reg('bip_estavel', -26, 1, function () { const x = vazio(0.34); tom(x, 0.002, 1760, 0.08, 1, 0.1); return tom(x, 0.13, 2349, 0.13, 1, 0.1); });
  reg('ui', -28, 2, function (r) { const x = vazio(0.08); estalo(x, 0.001, 2100, 0.003, 0.5, r); return modos(x, 0.001, [[1250, 0.012, 0.6]], r); });
  reg('nav_vai', -27, 1, function () { const x = vazio(0.7); sininho(x, 0.002, 587.3, 0.7, 0.13); return sininho(x, 0.09, 880, 0.6, 0.15); });
  reg('nav_volta', -27, 1, function () { const x = vazio(0.7); sininho(x, 0.002, 880, 0.6, 0.12); return sininho(x, 0.09, 587.3, 0.7, 0.15); });
  reg('pronto', -25, 1, function () { const x = vazio(1.5); [587.3, 740, 880, 1174.7].forEach(function (f, i) { sininho(x, 0.002 + i * 0.1, f, 0.6, 0.26); }); return x; });
  reg('nao', -26, 1, function () { const x = vazio(0.4); sininho(x, 0.002, 233, 0.8, 0.06); return sininho(x, 0.11, 196, 0.8, 0.08); });
  reg('pagina', -26, 3, function (r) { const x = vezes(filtra(branco(0.34, r), 'bp', function (t) { return 2300 + 4200 * t; }, 0.7), function (t) { return Math.pow(Math.sin(Math.PI * Math.min(1, t / 0.34)), 1.5) * (0.6 + 0.4 * Math.sin(TAU * 31 * t)); }); return estalo(x, 0.27, 1500, 0.008, 0.35, r); });
  reg('tique', -33, 2, function (r, v) { const x = vazio(0.06); estalo(x, 0.001, v ? 2300 : 2900, 0.002, 0.6, r); return modos(x, 0.001, [[v ? 1500 : 1850, 0.007, 0.4]], r); });
  reg('passo', -30, 5, function (r) { const x = vazio(0.24); baque(x, 0.002, r.e(92, 118), 0.022, 0.9); estalo(x, 0.003, r.e(1500, 2300), 0.004, 0.45, r); return soma(x, vezes(filtra(branco(0.1, r), 'bp', 2700, 0.7), function (t) { return env(t, 0.02, 0.02); }), 0.16, r.e(0.05, 0.08)); });
  reg('passo_terra', -28, 5, function (r) { const x = graos(0.26, function (t) { return 1500 * env(t, 0.03, 0.05); }, 700, 5200, r, 0.0009); return baque(x, 0.002, r.e(80, 100), 0.03, 0.5); });
  // ambiente
  reg('sala', -41, 1, function (r) { const S = 10, x = laco(filtra(filtra(marrom(S + 1, r), 'hp', 70, 0.7), 'lp', 700, 0.6), 1); soma(x, laco(filtra(branco(S + 1, r), 'bp', 1100, 0.4), 1), 0.05); return soma(x, motor(S, 60, [[1, 0.1], [2, 0.16], [3, 0.03]], r), 0.5); }, true);
  reg('fora', -34, 1, function (r) { const S = 14, x = vezes(filtra(branco(S + 1.5, r), 'bp', function (t) { return 420 + 260 * Math.sin(TAU * t / 7) + 90 * Math.sin(TAU * t / 2.6); }, 0.5), function (t) { return 0.55 + 0.3 * Math.sin(TAU * t / 7 - 0.6) + 0.15 * Math.sin(TAU * t / 3.1); }); soma(x, vezes(filtra(branco(S + 1.5, r), 'bp', 4300, 0.6), function (t) { return 0.1 * Math.pow(0.5 + 0.5 * Math.sin(TAU * t / 7 - 0.9), 2); })); return laco(x, 1.5); }, true);
  reg('passaro', -33, 6, function (r, v) {   // três cantos diferentes, em duas alturas
    const x = vazio(1.7), alt = v > 2 ? 0.86 : 1.06, nota = function (em, f0, f1, d, g) { let ph = 0; for (let i = Math.round(em * SR), k = 0; k < d * SR && i < x.length; i++, k++) { const u = k / (d * SR), f = (f0 + (f1 - f0) * u) * alt * (1 + 0.012 * Math.sin(TAU * 34 * k / SR)); ph += TAU * f / SR; x[i] += Math.sin(ph) * g * Math.sin(Math.PI * u); } };
    if (v % 3 === 0) { nota(0.02, 2500, 3300, 0.12, 0.8); nota(0.2, 3400, 2900, 0.1, 0.7); nota(0.34, 2700, 2350, 0.26, 1); } else if (v % 3 === 1) for (let k = 0; k < 7; k++) nota(0.02 + k * 0.11, 4100, 3300, 0.06, 0.5 + 0.07 * k); else { nota(0.02, 2050, 2250, 0.24, 0.9); nota(0.36, 2750, 2650, 0.18, 0.8); nota(0.6, 2300, 1900, 0.34, 1); nota(1.05, 2750, 2650, 0.16, 0.5); }
    return x;
  });

  // ================================================= nível e saída
  function peso(x) { return filtra(x, 'hp', 90, 0.6); }
  // dB do trecho de 100 ms mais forte, com o agudo pesando mais, como o ouvido
  function nivel(x) {
    const a = peso(x), b = filtra(x, 'hp', 1500, 0.7), n = Math.round(0.1 * SR), h = n >> 2; let m = 1e-12;
    for (let i = 0; i < Math.max(1, x.length - n + h); i += h) { let s = 0; for (let k = i; k < i + n && k < x.length; k++) { const v = a[k] + 0.55 * b[k]; s += v * v; } m = Math.max(m, s / n); }
    return 10 * Math.log10(m);
  }
  function ajusta(x, db) { const g = Math.pow(10, (db - nivel(x)) / 20); for (let i = 0; i < x.length; i++) { const v = x[i] * g, a = Math.abs(v); x[i] = a > 0.7 ? Math.sign(v) * (0.7 + 0.25 * Math.tanh((a - 0.7) / 0.25)) : v; } return x; }
  function pontas(x) { const n = Math.min(x.length >> 2, Math.round(0.012 * SR)); for (let i = 0; i < n; i++) x[x.length - 1 - i] *= i / n; for (let i = 0; i < 24; i++) x[i] *= i / 24; return x; }
  function semente(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003; return h; }
  function render(nome, v) { const c = CAT[nome]; if (!c) return null; const x = c.fn(sorte(semente(nome) + (v || 0) * 101 + 1), v || 0); if (!c.loop) pontas(x); return ajusta(x, c.db); }

  // ================================================= instrumentos da música
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  const INST = {
    // corda de náilon (Karplus-Strong) tocada com a polpa do dedo: ataque redondo, pouco brilho, corpo do violão embaixo
    violao: function (m, r) {
      const f = hz(m), D = 3.2, x = vazio(D), P = SR / f - 1.38, n = Math.floor(P), fr = P - n, buf = new Float32Array(n + 2), ex = filtra(branco((n + 2) / SR + 0.001, r), 'lp', Math.min(2300, 500 + f * 2.4), 0.6), pos = Math.max(1, Math.floor(n * 0.36));
      for (let i = 0; i < n + 2; i++) buf[i] = ex[i] - (i >= pos ? ex[i - pos] : 0);
      const am = Math.pow(0.001, 1 / (f * (m < 52 ? 4.6 : m < 64 ? 3.4 : 2.4))); let ix = 0, ant = 0; const N = n + 2;
      for (let i = 0; i < x.length; i++) { const a = buf[ix], b = buf[(ix + 1) % N], v = a * fr + b * (1 - fr), y = (v * 0.62 + ant * 0.38) * am; ant = v; x[i] = v; buf[ix] = y; ix = (ix + 1) % N; }
      const c = filtra(x, 'bp', 118, 1.2), c2 = filtra(x, 'bp', 225, 1.1); for (let i = 0; i < x.length; i++) x[i] = x[i] + c[i] * 0.55 + c2[i] * 0.4; return vezes(filtra(x, 'lp', 2100, 0.6), function (t) { return Math.min(1, t / 0.012); });
    },
    // piano de feltro: ataque macio, poucos harmônicos
    piano: function (m, r) {
      const f = hz(m), x = vazio(3.4), L = []; for (let k = 1; k <= 7; k++) L.push([f * k * Math.sqrt(1 + 0.0004 * k * k), (m > 76 ? 0.55 : 0.85) / Math.pow(k, 0.8), Math.pow(0.42, k - 1)]);
      modos(x, 0, L, r, 0.0006); modos(x, 0, L.slice(0, 2).map(function (q) { return [q[0] * 1.0011, q[1] * 1.5, q[2] * 0.6]; }), r, 0); vezes(x, function (t) { return Math.min(1, t / 0.007); }); return soma(x, vezes(filtra(branco(0.06, r), 'lp', 650, 0.7), function (t) { return Math.exp(-t / 0.012); }), 0.35);
    },
    kalimba: function (m, r) { const f = hz(m), x = vazio(1.8); modos(x, 0, [[f, 0.42, 1], [f * 5.4, 0.05, 0.22], [f * 2.98, 0.11, 0.1]], r, 0.001); return estalo(x, 0, 1500, 0.004, 0.16, r); },
    baixo: function (m, r) { const f = hz(m), x = vazio(2.2); modos(x, 0, [[f, 0.62, 1], [f * 2, 0.4, 0.42], [f * 3, 0.24, 0.16], [f * 4, 0.14, 0.06]], r, 0.0005); return vezes(x, function (t) { return Math.min(1, t / 0.009); }); },
    // colchão de cordas: ondas levemente desafinadas, com entrada e saída lentas
    colchao: function (m, r) { const f = hz(m), D = 6.4, x = vazio(D); [-0.0032, 0.0004, 0.0036].forEach(function (d) { let ph = r(); const w = f * (1 + d) / SR; for (let i = 0; i < x.length; i++) { ph += w; ph -= Math.floor(ph); x[i] += (ph * 2 - 1) * 0.33; } }); return vezes(filtra(filtra(x, 'lp', 900, 0.6), 'lp', 1400, 0.6), function (t) { return Math.min(1, t / 1.5) * Math.min(1, (D - t) / 2.2); }); },
    chocalho: function (m, r) { return vezes(filtra(branco(0.13, r), 'bp', 6200, 0.8), function (t) { return env(t, 0.028, 0.026); }); },
    zabumba: function () { return baque(vazio(0.5), 0, 62, 0.085, 1); }
  };
  const NIVEL = { violao: -28, piano: -20, kalimba: -25, baixo: -23, colchao: -26, chocalho: -40, zabumba: -29 };
  function nota(inst, m) { return ajusta(pontas(INST[inst](m, sorte(semente(inst) + m))), NIVEL[inst]); }

  root.EduSolosSynth = { SR: SR, CAT: CAT, MAT: Object.keys(MAT), lista: function () { return Object.keys(CAT); }, render: render, nota: nota, nivel: nivel, sorte: sorte };
  }
  fabrica(raiz);
  // o mesmo código roda num processo à parte (Worker), para não travar a tela enquanto gera
  raiz.EduSolosSynth.codigo = '(' + fabrica.toString() + ')(self);';
})(this);
