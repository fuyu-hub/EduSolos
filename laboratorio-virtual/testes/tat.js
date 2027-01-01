// Ensaio 2: punhado, torrões, plasticidade (cápsula, espátula, placa e tanque) e provetas. node testes/tat.js [placa|resto]; sem nada, tudo
'use strict';
const t = require('./tela')('tat'), T = t.T, ok = t.ok, I = t.IT, r = t.r, sc = t.sc, parte = process.argv[2];
function aponta(x, y, z) { const v = new T.Vector3(x, z, y).project(sc.cam); t.cursor((v.x + 1) * 640, (1 - v.y) * 360); }
t.setOrder(['siltoso', 'argiloso', 'arenoso']); t.corre(0.3); const S = t.S();
if (!parte || parte === 'placa') {
  const cor0 = sc.CAPS.map(function (c) { return c.m.color.r; });
  ['A', 'B', 'C'].forEach(function (k, i) {
    const cap = 'cap:' + k, c = S.cap[k], p = t.pos('placa'), q = sc.RASTRO[i];
    t.usa('esp', cap, 1); ok(!r.session.active() && t.naMao() === 'esp', k + ': seco, a espátula não mexe'); t.tecla('q', 1);
    t.usa('pisseta', cap, 2.6); ok(c.agua === 1 && !r.session.active() && t.naMao() === 'pisseta', k + ': um clique molha'); t.tecla('q', 1);
    t.usa('esp', cap, 1.4); t.aperta(); for (let n = 0; r.session.active() && n < 600; n++) t.corre(0.016); t.solta(); t.corre(0.8); ok(c.mex === 1 && I.esp.carga === k && t.naMao() === 'esp', k + ': mexido, a espátula sai com uma porção'); ok(sc.CAPS[i].m.color.r < cor0[i] * 0.6, k + ': molhado, o solo fica mais escuro: ' + sc.CAPS[i].m.color.r.toFixed(2));
    t.mira('placa'); t.clica(1); ok(r.session.active(), k + ': ' + (t.mostrador() || 'vista da placa')); aponta(p[0] + q.x, p[1] - 7.4, p[2] + 1.1); t.corre(0.7); t.aperta(); t.corre(0.4); for (let z = -7.4; z < 9.4; z += 0.12) { aponta(p[0] + q.x, p[1] + z, p[2] + 1.1); t.corre(0.016); } t.corre(0.4); ok(t.noPonto(), k + ': rastro de ponta a ponta'); t.solta(); t.direito(); t.corre(1);
    ok(c.feito && S.obs[k][4] && q.mesh.visible && !I.esp.carga, k + ': ' + S.obs[k][4]); t.tecla('q', 1);
  });
  t.usa('placa', 'pia', 1.5); ok(r.session.active(), 'a placa vai ao tanque'); t.aperta(); t.corre(0.6); ok(S.cap.C.k < S.cap.A.k && S.cap.A.k < 1, 'a areia sai antes do silte'); t.corre(4); ok(t.noPonto(), 'lavada'); t.solta(); t.direito(); t.corre(1);
  ok(!sc.RASTRO[0].mesh.visible && sc.RASTRO[1].mesh.visible && !sc.RASTRO[2].mesh.visible, 'só a argila fica na placa'); ok(/filme/.test(S.obs.B[4]) && /saiu toda/.test(S.obs.C[4]), 'lavagem anotada: ' + S.obs.B[4]); ok(t.naMao() === 'placa', 'a placa volta para a mão');
}
if (!parte || parte === 'resto') {
t.mira('band:A'); t.clica(0.5); ok(t.naMao() === 'punhado', 'a bacia dá um punhado'); t.segura(0.4); t.corre(0.3); ok(S.obs.A[1] && S.obs.A[2], 'esfregar, mesmo pouco, já vale'); ok(I.punhado.monte.visible, 'depois da vista ampliada, o punhado volta à vista'); t.tecla('q', 1);
t.mira('pot:A'); t.clica(0.5); t.segura(3); t.corre(1.5); ok(S.obs.A[3] && !t.naMao() && !I.torrao.g.visible, 'silte: o torrão quebra'); t.mira('pot:B'); t.clica(0.5); t.segura(3.2); t.corre(1); ok(S.obs.B[3] && !t.naMao(), 'argila: o torrão resiste e volta ao pote');
t.mira('pot:C'); t.clica(0.5); ok(t.naMao() === 'torrao', 'areia: uma pitada de grãos'); t.segura(2); t.corre(1.4); ok(/grãos escorrem/.test(S.obs.C[3]) && !t.naMao(), 'areia: escorre entre os dedos');
S.pro.A.soil = S.pro.B.soil = true; t.mira('pro:A'); t.clica(); t.mira('suporte'); const f = t.holograma(), h0 = I['pro:A'].home0; ok(f && Math.hypot(f[0] - h0[0], f[1] - h0[1]) < 0.2, 'holograma no furo da proveta');
t.olha(180, 140); t.segura(2); ok(S.pro.A.shaken, 'segurar agita'); t.tecla('q'); let h = S.h; t.corre(5); ok((S.h - h) * 3600 < 80, 'o relógio anda devagar enquanto decanta');
ok(r.timeSugs().length === 1 && /resultado/.test(r.timeSugs()[0][0]), 'avançar oferece ir até o resultado: ' + r.timeSugs()[0][0]); r.advance(r.timeSugs()[0][1]); t.corre(0.2); ok(S.obs.A[5] && !/resultado/.test((r.timeSugs()[0] || [''])[0]), 'anotado: ' + S.obs.A[5]);
t.mira('pro:A'); ok(!t.q('.ens-gauge').hidden, 'olhar a proveta mostra a coluna ampliada');
}
