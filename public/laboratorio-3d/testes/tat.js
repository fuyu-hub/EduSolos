// Ensaio 2: punhado, torrões, placa simulada e provetas.
'use strict';
const t = require('./tela')('tat'), ok = t.ok, I = t.IT, r = t.r, PR = t.sc.placa.prato;
function volta(i, rx, ry) { const a = i * 9, k = Math.abs(Math.sin(i * 1.1)); t.cursor(640 + rx * Math.cos(a) * k, 360 + ry * Math.sin(a) * k); }
[['siltoso', 'argiloso', 'arenoso'], ['argiloso', 'arenoso', 'siltoso'], ['arenoso', 'siltoso', 'argiloso']].forEach(function (ordem) {
  t.setOrder(ordem); t.corre(0.3); const S = t.S(), nome = ordem[0] + ': ';
  I.concha.load = 'A'; I.concha.show(); t.usa('concha', 'placa', 2.5); ok(PR.stats().solo > 50, nome + 'a concha põe solo na placa');
  t.usa('pisseta', 'placa', 1); t.cursor(640, 360); t.aperta(); t.corre(5); ok(t.noPonto() && t.q('.ens-focus button').textContent === 'Continuar', nome + 'água bastante: ' + t.mostrador());
  ok(t.hud.ui.classList.contains('quieto'), nome + 'tela limpa enquanto trabalha'); t.solta(); const q = PR.stats(), agua = q.poros + q.livre; t.corre(0.5); const q1 = PR.stats(); ok(Math.abs(q1.poros + q1.livre - agua) < 0.8, nome + 'soltar para a água');
  t.direito(); ok(!r.session.active() && t.naMao() === 'pisseta', nome + 'botão direito sai, com a pisseta na mão');
  t.usa('esp', 'placa', 1); t.aperta(); for (let i = 0; i < 15; i += 0.1) { volta(i, 90, 60); t.corre(0.1); } ok(t.noPonto(), nome + 'amassado: ' + t.mostrador()); t.solta(); t.direito(); t.tecla('q');
  t.pega('placa'); t.olha(140, 20); ok(/sacudir/.test(t.rotulo()), nome + t.rotulo());
  const xs = []; t.segura(3.2, function () { xs.push(I.placa.g.position.x); }); ok(Math.max.apply(null, xs.slice(60)) - Math.min.apply(null, xs.slice(60)) > 3, nome + 'a placa balança à vista'); ok(S.placa.st === 'pronta', nome + 'observação anotada: ' + S.obs.A[3]);
  t.mira('pia'); t.clica(4); ok(PR.stats().solo < 0.1, nome + 'a pia limpa a placa');
});
t.setOrder(['siltoso', 'argiloso', 'arenoso']); t.corre(0.3); const S = t.S();
t.mira('band:A'); t.clica(0.5); ok(t.naMao() === 'punhado', 'a bacia dá um punhado'); t.segura(0.4); t.corre(0.3); ok(S.obs.A[1] && S.obs.A[2], 'esfregar, mesmo pouco, já vale'); t.tecla('q');
t.mira('pot:A'); t.clica(0.5); t.segura(3); t.corre(1.5); ok(S.obs.A[4] && !t.naMao(), 'silte: o torrão quebra'); t.mira('pot:B'); t.clica(0.5); t.segura(3.2); t.corre(1); ok(S.obs.B[4] && !t.naMao(), 'argila: o torrão resiste e volta');
// provetas
S.pro.A.soil = S.pro.B.soil = true; t.mira('pro:A'); t.clica(); t.mira('suporte'); const f = t.holograma(), h0 = I['pro:A'].home0; ok(f && Math.hypot(f[0] - h0[0], f[1] - h0[1]) < 0.2, 'holograma no furo da proveta A');
t.mira('pia'); t.segura(2); ok(S.pro.A.shaken, 'segurar agita'); t.tecla('q'); let h = S.h; t.corre(5); ok((S.h - h) * 3600 < 80, 'o relógio anda devagar enquanto decanta');
h = S.h; t.tecla('1', 4); const meio = (S.h - h) * 60; t.corre(7); ok(!t.hud.isCovered() && meio > 0.3 && meio < 5 && (S.h - h) * 60 > 10, '10 min passam à vista');
t.mira('pro:A'); ok(!t.q('.ens-gauge').hidden, 'olhar a proveta mostra a coluna ampliada');
