// Ensaio 5: joga tudo com o mouse, obedecendo à dica, com os dois aparelhos, e confere LL e LP.
'use strict';
const t = require('./tela')('lim'), T = t.T, ok = t.ok, S = t.S(), I = t.IT, ST = t.ST, r = t.r, sc = t.sc;
let sorte = 7; r.setRandom(function () { sorte = (sorte * 16807) % 2147483647; return sorte / 2147483647; });

// ponto da bancada para o cursor na tela
function aponta(x, y, z) { const v = new T.Vector3(x, z, y).project(sc.cam); t.cursor((v.x + 1) * 640, (1 - v.y) * 360); }
function ate(cond, s) { t.aperta(); for (let k = 0; k < s && !cond(); k += 0.016) t.corre(0.016); t.solta(); t.corre(0.6); }
// o que fazer em cada vista de trabalho, pelo texto da barra
function trabalha() {
  const barra = t.q('.ens-focus p').textContent; t.corre(1);
  if (/despejar/.test(barra)) { ate(function () { return !r.session.active(); }, 40); ok(!r.session.active(), 'a água do ponto é medida: no total, a vista fecha'); return 'água: ' + t.S().porc.LL.mw.toFixed(1); }
  if (/Misturando/.test(barra)) { t.corre(5); return 'mistura'; }
  if (/Espalhando/.test(barra)) { t.corre(6); return 'espalhou'; }
  if (/puxe o cinzel/.test(barra)) {
    const id = ['casM', 'casE'].filter(function (k) { return ST[k].sol && ST[k].sol.passo < 1; })[0], C = ST[id].centro;
    aponta(C[0], C[1] - 5, C[2]); t.corre(0.4); t.aperta(); for (let u = 0; u < 1.6 && r.session.active(); u += 0.03) { aponta(C[0], C[1] - 5 + 11 * Math.min(1, u), C[2]); t.corre(0.03); } t.solta(); t.corre(0.8); return 'ranhura';
  }
  if (/manivela/.test(barra)) {
    let n = 0, liga = false; while (r.session.active() && n++ < 3000) { const v = parseFloat(((t.mostrador() || '').match(/([\d,]+) voltas/) || [0, '0'])[1].replace(',', '.')); if (v < 2.0 !== liga) { liga = !liga; if (liga) t.aperta(); else t.solta(); } t.corre(0.016); if (/13 mm\. Pare/.test(t.q('.ens-focus p').textContent)) break; }
    t.solta(); t.direito(); t.corre(0.5); return 'manivela';
  }
  if (/ligar/.test(barra)) { t.aperta(); t.solta(); for (let n = 0; n < 3000 && !/Desligue/.test(t.q('.ens-focus p').textContent); n++) t.corre(0.016); t.aperta(); t.solta(); t.corre(0.2); t.direito(); t.corre(0.5); return 'motor'; }
  if (/frente e para trás/.test(barra)) {
    const C = ST.vidro.anchor; let n = 0;
    while (r.session.active() && I.bola.st && !I.bola.st.quebrou && n++ < 12) { aponta(C[0], C[1], 91); t.corre(0.3); t.aperta(); for (let k = 0; k < 9 && r.session.active() && !I.bola.st.quebrou && !/Não quebrou/.test(t.mostrador() || ''); k += 0.03) { aponta(C[0], C[1] + 7 * Math.sin(k * 7), 91); t.corre(0.03); } t.solta(); t.corre(0.8); }
    t.corre(1.2); return 'rolinho ' + n + ' vez(es)';
  }
  return '?? ' + barra;
}
// ---- partes que não dependem uma da outra: node testes/lim.js [ll1|ll2|lp|fim|erros]; sem nada, roda todas
const parte = process.argv[2] || 'tudo', mostra = process.argv[3] === 'v', w0 = { LL: [30.1, 31, 32, 33.2, 34.4], N: [37, 31, 25, 20, 16], LP: [19, 18.7, 19.2] };
function enche(l, n) {   // cápsulas prontas e já pesadas, para começar do meio
  for (let i = 0; i < n; i++) { const c = sc.CAPS.filter(function (q) { return !q.de; })[0], w = w0[l][i] / 100; Object.assign(c, { de: l, N: l === 'LL' ? w0.N[i] : null, ms: 9, mw: 9 * w }); c.Mu = Math.round((c.tare + 9 + 9 * w) * 100) / 100; }
}
let ultima = '', passos = 0, parado = 0, marca = '';
function joga(fim) {
  while (!fim() && passos++ < 260) {
    const h = t.naMao() ? I[t.naMao()] : null, q = r.next(h, 0).slice(), dica = q[0], agora = JSON.stringify([S.logs.length, S.porc, I.esp.carga, Math.round(S.h * 100), t.naMao()]);
    if (mostra && dica !== ultima) console.log('   ' + passos + '. ' + dica); ultima = dica;
    parado = agora === marca ? parado + 1 : 0; marca = agora; if (parado > 12) { ok(false, 'parado em: ' + dica + ' | mira: ' + t.rotulo()); return; }
    if (r.session.active()) { const f = trabalha(); if (/\?\?/.test(f)) { ok(false, f); return; } if (mostra) console.log('        ' + f); continue; }
    if (/^Passe o tempo|^Passe uns/.test(dica)) { const s = r.timeSugs()[0]; for (let k = 0, dh = s ? s[1] : 1; k < 40; k++) r.advance(dh / 40); t.corre(0.1); continue; }
    if (/Ajuste a estufa/.test(dica)) { r.estAdjust(107 - r.getState().estSP); r.advance(1); t.corre(0.1); continue; }
    if (/Traga a bandeja/.test(dica)) { if (t.naMao() !== 'band') { t.mira('band'); t.clica(1.6); } t.tecla('q', 1.2); continue; }
    // um ponto em cada aparelho
    if (/^Leve a pasta/.test(dica) && sc.CAPS.filter(function (c) { return c.de === 'LL'; }).length % 2) q[2] = 'casE';
    if (q[1] && t.naMao() !== q[1]) { if (t.naMao()) t.tecla('q', 1.4); for (let k = 0; k < 2 && t.naMao() !== q[1]; k++) { t.mira(q[1]); t.clica(1.2); } if (t.naMao() !== q[1]) { ok(false, 'não pegou ' + q[1] + ': ' + t.dica() + ' | mira: ' + t.rotulo()); return; } continue; }
    if (!q[1] && t.naMao()) { t.tecla('q', 1.4); continue; }
    if (q[2] === 'caderno') { ok(false, 'chegou ao caderno sem concluir'); return; }
    if (!q[2]) { t.corre(0.8); continue; }
    t.mira(q[2]); t.clica(1.6);
  }
}
function tem(l) { return sc.CAPS.filter(function (c) { return c.de === l && c.Mu != null; }); }
if (parte === 'tudo') {
  const cp = require('child_process'), qs = ['ll1', 'll2', 'lp', 'fim', 'erros']; let faltam = qs.length;
  qs.forEach(function (p) { cp.execFile(process.execPath, [__filename, p], function (e, out, err) { process.stdout.write(out + err); if (e) process.exitCode = 1; faltam--; }); });
} else if (/^ll/.test(parte)) {
  // dos cinco pontos, os três primeiros aqui e os dois últimos na outra parte
  const ate_ = parte === 'll1' ? 3 : 5; if (ate_ === 5) { enche('LL', 3); Object.assign(S.porc.LL, { ms: 130, mw: 130 * 0.32, primeira: false, mexido: true }); }
  joga(function () { return tem('LL').length >= ate_ && !ST.casM.sol && !ST.casE.sol && !I.esp.carga; });
  const c = tem('LL'), N = c.map(function (q) { return q.N; });
  ok(c.length === ate_, ate_ + ' pontos pela dica, em ' + passos + ' passos: ' + c.map(function (q) { return q.N + ' golpes/' + (q.mw / q.ms * 100).toFixed(1) + '%'; }).join(', '));
  if (ate_ === 5) ok(Math.max.apply(null, N) >= 30 && Math.min.apply(null, N) <= 20, 'os pontos cobrem o intervalo de 35 a 15 golpes');
  ok(/elétrico/.test(S.logs.join()) && /manual/.test(S.logs.join()), 'os dois aparelhos foram usados');
  ok(!r.issues().length, 'no caminho certo, nada a rever ' + r.issues().join(' | '));
} else if (parte === 'lp') {
  enche('LL', 5); joga(function () { return tem('LP').length >= 3; });
  const c = tem('LP'); ok(c.length === 3, 'três cilindros quebrados com 3 mm, em ' + passos + ' passos: ' + c.map(function (q) { return (q.mw / q.ms * 100).toFixed(1) + '%'; }).join(', '));
  ok(c.every(function (q) { return Math.abs(q.mw / q.ms * 100 - sc.SOIL.LP) < 1.2; }), 'as umidades ficam perto do LP da amostra');
  ok(!r.issues().length, 'nada a rever ' + r.issues().join(' | '));
} else if (parte === 'erros') {
  const p2 = function () { return S.porc.LL; }, p = S.porc.LL, cheia = new Float32Array(24).fill(1);
  const pronta = function (id, w) { const st = ST[id]; st.sol = { w: w, corte: cheia.slice(), passo: 1, n: 0, p: 0, real: r.golpes(w), fim: false, colhido: false, vs: [] }; st.con.set({ t: 1, corte: st.sol.corte, p: 0 }); };
  // o que não tapa a vista: raio da câmera ao ponto olhado, com o aparelho e a placa em foco
  const livre = function (nome, pode) {
    const R = new T.Raycaster(), d = new T.Vector3(0, 0, -1).transformDirection(sc.cam.matrixWorld), donos = Object.assign({}, I, ST); sc.scene.updateMatrixWorld(true); R.set(sc.cam.position, d); R.camera = sc.cam;
    const hit = R.intersectObject(sc.scene, true).filter(function (q) { for (let o = q.object; o; o = o.parent) if (!o.visible) return false; return q.object.isMesh && !(q.object.material.transparent && q.object.material.opacity < 0.5); })[0];
    let dono = 'nada'; Object.keys(donos).forEach(function (k) { for (let o = hit && hit.object; o; o = o.parent) if (o === donos[k].g) dono = k; });
    ok(pode.indexOf(dono) >= 0, 'vista livre: ' + nome + ' (no centro: ' + dono + ')');
  };
  t.mira('casM'); t.clica(1); ok(!r.session.active() && !t.naMao(), 'concha vazia não se golpeia, e não sai do aparelho');
  t.usa('esp', 'porcL', 1); ok(!r.session.active() && /pisseta/.test(t.dica()), 'solo seco não se mistura: ' + t.dica()); t.tecla('q', 1.2);
  // a água fica por cima e entra aos poucos; o solo escurece junto
  const lum = function () { const c = ST.porcL.mat.color; return c.r + c.g + c.b; }, cor0 = lum(), poca = function () { return ST.porcL.g.getObjectByName('agua'); };
  t.usa('pisseta', 'porcL', 1.2); t.segura(3); const cor1 = lum(), sup1 = p.sup; ok(poca().visible && p.sup > 3 && cor1 < cor0 - 0.01, 'água acumula por cima (' + p.sup.toFixed(1) + ' mL) e o solo escurece');
  t.corre(4); ok(p.sup < sup1 && lum() < cor1 - 0.005 && r.session.active(), 'ela entra aos poucos, e a vista não fecha antes do ponto'); 
  // corre no começo e fica bem lenta perto da pasta de 35 golpes
  const vazao = function (w) { p.mw = p.ms * w; t.aperta(); t.corre(0.7); const a = p.mw; t.corre(0.1); t.solta(); return (p.mw - a) / 0.1; }, rapida = vazao(0.1), lenta = vazao(0.299);
  ok(rapida > 7 && lenta < 1.2, 'a água corre (' + rapida.toFixed(1) + ' mL/s) e perto do ponto pinga (' + lenta.toFixed(1) + ' mL/s)'); ok(r.session.active(), 'soltar o clique não tira da vista');
  // depois de um ponto, a mesma umidade não serve de novo
  t.direito(); t.tecla('q', 1.2); p.mw = p.ms * 0.303; const c1 = sc.CAPS[0]; Object.assign(c1, { de: 'LL', N: 34, ms: 9, mw: 2.7, Mu: 24 }); Object.assign(p, { usada: true, mexido: true, primeira: false });
  ok(r.next(null, 0)[1] === 'pisseta' && /próximo ponto/.test(r.next(null, 0)[0]), 'depois de um ponto, a dica pede água: ' + r.next(null, 0)[0]);
  t.usa('esp', 'porcL', 1.2); ok(!I.esp.carga && /Junte água/.test(t.dica()), 'e a espátula não pega a mesma pasta'); t.tecla('q', 1.2);
  Object.assign(c1, { de: null, N: null, ms: 0, mw: 0, Mu: null }); Object.assign(p, { usada: false, mexido: false, primeira: true }); t.usa('pisseta', 'porcL', 1.2);
  // passou do ponto: a lixeira troca por solo seco
  p.mw = p.ms * 0.33; t.segura(1); t.corre(1); if (r.session.active()) t.direito(); if (t.naMao()) t.tecla('q', 1.2);
  ok(r.estado('LL').z === 'alto' && r.next(null, 0)[2] === 'lixo', 'pasta mole demais: a dica manda à lixeira');
  t.mira('lixo'); t.clica(4); ok(S.porc.LL.ms === 0 && r.next(null, 0)[1] === 'concha', 'a lixeira esvazia a cápsula: ' + r.next(null, 0)[0]);
  t.usa('concha', 'bacia', 2); t.mira('porcL'); t.clica(2); ok(S.porc.LL.ms === 200 && r.estado('LL').t === 'Solo seco' && !I.concha.load, 'a concha leva solo seco da bacia à cápsula'); t.tecla('q', 1.2);
  // manivela sempre apertada: duas voltas por segundo
  Object.assign(S.porc.LL, { mw: 64, mexido: true, primeira: false });
  pronta('casM', 0.32); t.mira('casM'); t.clica(1.2); ok(r.session.active(), 'concha pronta: o clique abre a manivela'); livre('manivela', ['casM']);
  t.aperta(); for (let k = 0; k < 1500 && !(ST.casM.con.comprimento(ST.casM.sol.p) >= 1.3); k++) t.corre(0.016); t.solta(); t.direito(); t.corre(0.5);
  ok(ST.casM.sol.fim && !r.issues().some(function (q) { return /voltas por segundo/.test(q); }) && Math.abs(ST.casM.sol.N - 25) <= 2, 'segurar a manivela dá duas voltas por segundo: ' + ST.casM.sol.N + ' golpes');
  // motor esquecido ligado
  pronta('casE', 0.32); t.mira('casE'); t.clica(1.2); livre('motor', ['casE']); t.aperta(); t.solta(); t.corre(17); t.direito(); t.corre(0.5);
  ok(ST.casE.sol.N >= 30 && r.issues().some(function (q) { return /depois de a ranhura fechar/.test(q); }), 'motor esquecido ligado: ' + ST.casE.sol.N + ' golpes, e o aviso');
  // a animação leva a pasta à concha; a sobra e, depois, o resto voltam à cápsula
  ST.casM.sol = null; ST.casM.con.set({ t: 0, p: 0 }); const m0 = p2().ms; t.usa('esp', 'porcL', 1.6); t.mira('casM'); t.clica(1.8); livre('espalhar', ['casM', 'esp']); t.corre(7);
  const con = ST.casM.con; ok(!r.session.active() && t.naMao() === 'esp' && !I.esp.carga && Math.abs(con.volume() - 16.7) < 1.2, 'a concha fica cheia e lisa: ' + con.volume().toFixed(1) + ' cm³');
  const g = con.solo.geometry, pos = g.attributes.position; let fora = 0; for (let i = 0; i < g.drawRange.count; i++) fora = Math.max(fora, Math.hypot(pos.getX(g.index.getX(i)), pos.getZ(g.index.getX(i)))); ok(fora < 3.5, 'nenhum solo fora da pasta (raio ' + fora.toFixed(1) + ' cm)');
  ST.casM.sol.n = 30; ST.casM.sol.fim = ST.casM.sol.colhido = true; ST.casM.sol.N = 30; t.mira('casM'); t.clica(3.5); ok(!ST.casM.sol && !I.esp.carga && p2().ms > m0 - 11 && p2().ms < m0, 'o resto volta à cápsula: faltam só ' + (m0 - p2().ms).toFixed(1) + ' g, os da umidade'); t.tecla('q', 1.2);
  // duas setas quando os dois aparelhos servem; uma quando só resta um
  const setas = function () { let n = 0; sc.scene.traverse(function (o) { if (o.isMesh && o.visible && o.parent.visible && o.geometry.type === 'ConeGeometry' && o.material.color.getHex() === 0x22c55e) n++; }); return n; };
  ['casM', 'casE'].forEach(function (k) { ST[k].sol = null; ST[k].con.set({ t: 0, p: 0 }); }); t.usa('esp', 'porcL', 1.8); ok(setas() === 2, 'com a pasta na espátula, uma seta em cada aparelho');
  ST.casM.sol = { passo: 1, n: 0, p: 0 }; t.corre(0.2); ok(setas() === 1, 'um ocupado: só a do outro'); ST.casM.sol = null; t.tecla('q', 1.2);
  // LP: pasta seca não vira bolinha; bolinha seca quebra antes e volta à cápsula
  const lp = S.porc.LP; Object.assign(lp, { mexido: true, primeira: false }); lp.mw = lp.ms * 0.27; t.mira('porcP'); t.clica(1); ok(t.naMao() !== 'bola' && /gruda/.test(t.dica()), 'pasta mole gruda na mão');
  lp.mw = lp.ms * 0.15; t.mira('porcP'); t.clica(1); ok(t.naMao() !== 'bola' && /desfaz/.test(t.dica()), 'pasta seca não vira bolinha');
  lp.mw = lp.ms * 0.2; t.mira('porcP'); t.clica(1); I.bola.st.w = 0.165; t.mira('vidro'); t.clica(1); livre('placa', ['vidro', 'bola']);
  const C = ST.vidro.anchor; t.aperta(); for (let k = 0; k < 6 && !I.bola.st.quebrou; k += 0.03) { aponta(C[0], C[1] + 7 * Math.sin(k * 7), 91); t.corre(0.03); } t.solta(); t.corre(1.5);
  ok(I.bola.st.cedo && /Devolva os pedaços/.test(r.next(I.bola, 0)[0]), 'quebrou antes de 3 mm: a dica manda devolver');
  t.mira('band'); t.clica(1); ok(t.naMao() === 'bola', 'esses pedaços não entram na cápsula'); t.mira('porcP'); t.clica(1.4); ok(!t.naMao() && !I.bola.st, 'voltam à pasta');
} else {
  enche('LL', 5); enche('LP', 3); joga(function () { return S.done; });
  const R = r.resultados(), so = sc.SOIL;
  ok(S.done, 'estufa, dessecador e pesagem levam ao fim, em ' + passos + ' passos');
  ok(Math.abs(R.LL - so.LL) <= 1 && Math.abs(R.LP - so.LP) <= 1 && R.IP === R.LL - R.LP, 'LL ' + R.LL + ' (amostra ' + so.LL + '), LP ' + R.LP + ' (amostra ' + so.LP + '), IP ' + R.IP);
  ok(!r.issues().length, 'nada a rever ' + r.issues().join(' | '));
  const cad = t.sb.EduSolosLimNotebook.html(S, sc, r); ok(/cad-gr/.test(cad) && /LL = 32 %/.test(cad) && !/NaN|undefined/.test(cad), 'caderno com gráfico e resultado');
  t.fim(); ok(t.resultado && t.resultado.rows.length === 4, 'resumo: ' + (t.resultado && t.resultado.lead));
  r.reset(); ok(!S.done && sc.CAPS.every(function (c) { return !c.de && c.com === I.band; }), 'recomeçar esvazia as cápsulas');
}
