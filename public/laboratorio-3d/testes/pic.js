// Ensaio 4: cápsulas, bacia, conta-gotas e termômetro.
'use strict';
const t = require('./tela')('pic'), ok = t.ok, S = t.S(), I = t.IT, r = t.r;
t.mira('cap1'); t.clica(); t.mira('cap2'); t.clica(); t.mira('bal'); t.clica(1.6); t.mira('cap1'); t.clica(); ok(S.reps[1].Mc > 0 && t.naMao() === 'cap2', 'C-1 pesada e de volta; a vez é da C-2'); t.mira('bal'); t.clica(1.6); ok(S.reps[2].Mc > 0, 'C-2 pesada'); t.mira('cap2'); t.clica(); t.tecla('q'); t.tecla('q');
t.pega('solo'); ok(t.naMao() === 'solo', 'a bacia se pega'); t.tecla('q'); I.concha.load = 250; I.concha.show(); t.usa('concha', 'cap1', 1); t.aperta(); for (let n = 0; !t.noPonto() && n < 400; n++) t.corre(0.016); ok(t.noPonto(), 'no ponto: ' + t.mostrador()); t.solta(); t.corre(1); ok(I.concha.load > 150, 'sobra solo na concha');
t.pega('cap1'); t.mira('bal'); ok(!!t.holograma(), 'holograma na balança'); t.mira('solo'); t.clica(2); ok(I.cap1.massG === 0 && t.naMao() === 'cap1', 'a cápsula devolve à bacia'); t.tecla('q');
const q = S.reps[1]; Object.assign(q, { Ms: 60, Mu: 61.9, noPic: true, vac1: true, agua2: true, vac2: true, agua3: true, rep: 1, nivel: 19.2 });
t.usa('contagotas', 'pic1', 1); ok(r.session.active(), 'conta-gotas em posição'); t.aperta(); for (let n = 0; q.nivel < 20.17 && n < 900; n++) t.corre(0.016); t.solta(); t.corre(0.5); ok(q.menisco && !r.session.active() && t.naMao() === 'contagotas', 'soltar no traço acerta o menisco');
q.M2 = 709; t.pega('termometro'); t.mira('pic1'); t.clica(0); let n = 0; for (let i = 0; i < 360; i++) { t.corre(0.016); if (t.mostrador()) n++; } ok(q.T > 20 && n > 120, 'termômetro lê ' + q.T + ' °C');
