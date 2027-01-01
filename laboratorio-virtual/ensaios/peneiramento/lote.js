// Ensaio 6: o solo como tamanhos de grão, em gramas de solo seco. Só contas, sem cena.
//   m[i] é o que fica retido na peneira i (aberturas em scene.js, da maior para a menor); m[13] passa em todas
//   barro: finos grudados nos grãos grossos, que só saem lavando. agua: água livre, da lavagem. hig: umidade higroscópica
(function (root) {
  'use strict';
  const N = 14, G2 = 6;   // G2: a peneira de 2,0 mm divide o grosso do fino
  function vazio(hig) { return { m: new Float64Array(N), barro: 0, agua: 0, hig: hig || 0 }; }
  // solo inteiro, com a curva do perfil: massa seca total em g
  function cria(seca, curva, ab, hig) { const l = vazio(hig); let p = 1; for (let i = 0; i < N - 1; i++) { const q = curva[ab[i]]; l.m[i] = seca * (p - q); p = q; } l.m[N - 1] = seca * p; return l; }
  function soma(l, a, b) { let s = 0; for (let i = a; i < b; i++) s += l.m[i]; return s; }
  function seca(l) { return l ? soma(l, 0, N) + l.barro : 0; }
  // o que a balança mostra: a umidade higroscópica está no fino e no barro (a norma não corrige o grosso)
  function massa(l) { return l ? soma(l, 0, G2 + 1) + (soma(l, G2 + 1, N) + l.barro) * (1 + l.hig) + l.agua : 0; }
  // tira a fração f do lote, igual em todos os tamanhos
  function tira(l, f) { const r = vazio(l.hig); for (let i = 0; i < N; i++) { r.m[i] = l.m[i] * f; l.m[i] -= r.m[i]; } ['barro', 'agua'].forEach(function (k) { r[k] = l[k] * f; l[k] -= r[k]; }); return r; }
  // a parte que guarda umidade: o fino e o barro. Quem recebe solo fica com a umidade média dos dois
  function umido(l) { return soma(l, G2 + 1, N) + l.barro; }
  function mistura(l, antes, hig, mais) { if (mais > 1e-9) l.hig = (l.hig * antes + hig * mais) / (antes + mais); }
  function junta(a, b) { mistura(a, umido(a), b.hig, umido(b)); for (let i = 0; i < N; i++) a.m[i] += b.m[i]; a.barro += b.barro; a.agua += b.agua; return a; }
  // tamanho que domina o lote, para desenhar os grãos
  function tamanho(l, ab) { let k = 0; for (let i = 1; i < N; i++) if (l.m[i] > l.m[k]) k = i; return ab[Math.min(k, N - 2)]; }
  // uma sacudida: pilha é [{ i: peneira, lot }], de baixo para cima; fundo, o lote de baixo. Grão quase do tamanho da malha demora mais
  function sacode(pilha, fundo, k) {
    for (let j = 0; j < pilha.length; j++) { const de = pilha[j], para = j ? pilha[j - 1].lot : fundo, u0 = umido(para); let desce = 0; for (let c = de.i + 1; c < N; c++) { const v = de.lot.m[c] * (1 - Math.exp(-k * (c === de.i + 1 ? 0.55 : 1))); de.lot.m[c] -= v; para.m[c] += v; if (c > G2) desce += v; } mistura(para, u0, de.lot.hig, desce); }
  }
  // fração do solo que ainda pode descer
  function falta(pilha, fundo) { let a = 0, t = seca(fundo); pilha.forEach(function (p) { a += soma(p.lot, p.i + 1, N); t += seca(p.lot); }); return t > 0 ? a / t : 0; }
  // tira do lote o que passa na malha i e ficou preso nela
  function fino(l, i) { const q = vazio(l.hig); for (let c = i + 1; c < N; c++) { q.m[c] = l.m[c]; l.m[c] = 0; } return q; }
  // lavar na peneira i: leva o barro e tudo o que passa na malha; devolve o quanto a água sai suja (0 a 1)
  function lava(l, i, dt) { const f = 1 - Math.exp(-dt * 0.85); l.barro -= l.barro * f; for (let c = i + 1; c < N; c++) l.m[c] -= l.m[c] * f; l.agua = Math.min(seca(l) * 0.24, l.agua + dt * 14); }
  // lavado, o barro que sobrou já não está grudado: seco, é pó que passa em todas
  function solta(l) { l.m[N - 1] += l.barro; l.barro = 0; }
  function sujeira(l, i) { return l.barro + soma(l, i + 1, N); }

  // ---- contas da NBR 7181:2025 (5.1, 5.2 e 5.5)
  // Mt: amostra seca ao ar; Mg: retido em 2,0 mm, lavado e seco; Mu: porção fina; w: umidade higroscópica;
  // ag e af: massas retidas ACUMULADAS nas peneiras de 50 a 4,8 mm e de 1,2 a 0,075 mm
  function curva(Mt, Mg, Mu, w, ag, af) {
    const Ms = (Mt - Mg) / (1 + w) + Mg, P = ag.concat([Mg]).map(function (r) { return (Ms - r) / Ms * 100; }), n = P[P.length - 1]; af.forEach(function (r) { P.push((Mu - r * (1 + w)) / Mu * n); });
    return { Ms: Ms, n: n, P: P };
  }
  // diâmetro por onde passa p %, na reta entre dois pontos da curva em log; null se a curva não chega lá
  function diametro(ab, P, p) { for (let i = 0; i < P.length - 1; i++) if (P[i] >= p && P[i + 1] <= p && P[i] > P[i + 1]) { const u = (P[i] - p) / (P[i] - P[i + 1]); return Math.exp(Math.log(ab[i]) + u * (Math.log(ab[i + 1]) - Math.log(ab[i]))); } return null; }
  root.EduSolosPenLote = { N: N, G2: G2, vazio: vazio, cria: cria, soma: soma, seca: seca, massa: massa, tira: tira, junta: junta, fino: fino, tamanho: tamanho, sacode: sacode, falta: falta, lava: lava, solta: solta, sujeira: sujeira, curva: curva, diametro: diametro };
})(this);
