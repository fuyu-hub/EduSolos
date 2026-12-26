// Ensaio 1: estufa com porta e pegador, repartidor, balanças, peneira e grãos retidos.
'use strict';
const t = require('./tela')('amo'), T = t.T, ok = t.ok, S = t.S(), I = t.IT, ST = t.ST, r = t.r, caps = [I.cap1, I.cap2, I.cap3];
function solo(x) { return Object.assign({ md: 0.4, w: 0.03, br: 1, cr: false, sv: null }, x); }

// mão com três cápsulas
t.mira('cap1'); t.clica(); t.mira('cap2'); t.clica(); ok(t.mao().join() === 'cap1,cap2', 'a primeira que se pega é a primeira que se usa');
t.mira('balC'); t.clica(1.6); t.mira('cap1'); t.clica(); ok(t.mao().join() === 'cap2,cap1', 'da balança, volta para o fim'); t.reset(); t.corre(0.3);
// concha aos poucos
I.cap1.M3 = 14.32; I.concha.lot = solo({ md: 0.49, w: 0.22, br: 0 }); I.concha.show(); t.usa('concha', 'cap1', 1);
t.aperta(); for (let n = 0; r.mass(I.cap1.lot) < 0.045 && n < 600; n++) t.corre(0.016); ok(t.noPonto(), 'o mostrador diz que está no ponto: ' + t.mostrador()); t.solta(); t.corre(1);
ok(t.naMao() === 'concha' && I.concha.lot, 'o que sobra fica na concha');
t.usa('cap1', 'saco'); ok(!I.cap1.lot, 'a cápsula devolve o solo à bacia'); t.tecla('q');

// estufa
caps.forEach(function (c) { c.M3 = 14; c.M1 = 48; c.lot = solo({ md: 0.028, w: 0.22, br: 0 }); c.show(); }); S.estSP = 107;
t.pega('cap1'); [I.cap2, I.cap3].forEach(function (c) { t.olha(c.g.position.x, c.g.position.z, 92); t.clica(0.6); });
t.olha(107, 42, 110); ok(/Abrir/.test(t.rotulo()), t.rotulo()); t.clica(1.5); ok(ST.est.open && !caps.some(function (c) { return c.slot; }), 'a porta abre e nenhuma cápsula entra sozinha');
for (let i = 1; i <= 3; i++) { t.olha(107, 24, 107); t.clica(1); ok(caps.filter(function (c) { return c.slot; }).length === i, 'clique ' + i + ' põe uma'); }
let h = I.cap1.estH; t.corre(4); ok(I.cap1.estH === h, 'com a porta aberta não seca'); ok(/Feche/.test(r.hintText(null, 0)), r.hintText(null, 0));
t.mira('porta'); t.clica(1.2); r.advance(20); t.mira('porta'); t.clica(1.2); t.mira('cap1'); t.clica(); ok(!t.naMao(), 'quente, a mão não pega: ' + t.dica());
t.mira('pegador'); t.clica(); t.mira('cap1'); t.clica(2); ok(I.pegador.cap === I.cap1, 'o pegador tira uma'); t.mira('cap2'); ok(/Uma por vez/.test(t.rotulo()), t.rotulo());
// o pegador passa por cima da borda do dessecador, sem tocar no vidro
let folga = 9e9; const v = new T.Vector3(); t.mira('des'); t.clica(0);
for (let i = 0; i < 230; i++) {
  t.corre(0.016); t.sc.scene.updateMatrixWorld(true);
  I.pegador.g.traverse(function (m) {
    const p = m.isMesh && m.geometry.attributes.position;
    for (let k = 0; p && k < p.count; k += 3) { v.fromBufferAttribute(p, k).applyMatrix4(m.matrixWorld); const d = Math.hypot(v.x - 150, v.z - 46); if (d > 10.1 && d < 12.8) folga = Math.min(folga, v.y - 102.3); }
  });
}
ok(folga > 0, 'pegador passa a ' + folga.toFixed(1) + ' cm da borda do dessecador'); ok(I.cap1.slot && I.cap1.slot[0] === 'des' && t.naMao() === 'pegador', 'cápsula no dessecador, pegador na mão');
t.mira('cap2'); t.clica(2); t.tecla('q', 2.5); ok(!I.pegador.cap && Math.abs(t.pos('cap2')[2] - 90) < 0.1, 'Q deixa a cápsula na bancada'); t.reset(); t.corre(0.3);

// balanças e repartidor
t.usa('bandeja', 'balP', 1.5); ok(/1,850/.test(r.lastR.p), 'a bandeja vazia pesa ' + r.lastR.p);
t.pega('pan1'); const vaga = ST.rep.slots[0].p; t.olha(vaga[0], 120, 76); const f = t.holograma(); ok(f && Math.abs(f[1] - vaga[1]) < 0.1, 'holograma na vaga do repartidor'); t.clica(); ok(I.pan1.slot && I.pan1.slot[0] === 'rep', 'a bandeja encaixa de volta');
r.unseat(I.pan2); t.sc.setPos(I.pan2, 330, 70, 90); t.pega('pan4'); t.olha(498, 136, 50); t.clica(); ok(I.pan4.slot && I.pan4.slot[0] === 'rep', 'a bandeja extra também');

// peneira: o solo baixa aos poucos e o retido não some
const p = I.pen1, graos = function (it) { return it.g.children.filter(function (o) { return o.isInstancedMesh; })[0]; };
t.usa('pen1', 'fundo', 1); ok(p.onF, 'peneira no fundo'); p.un = solo({ md: 0.5 }); p.show();
let ant = 9, salto = 0, sobe = 0, n = 0; while (p.un && n++ < 900) { r.shake(p, 0.35); const a = p.soilMesh.visible ? p.soilMesh.scale.y : 0; if (ant < 9) { salto = Math.max(salto, ant - a); sobe = Math.max(sobe, a - ant); } ant = a; }
ok(salto < 0.06 && sobe < 1e-9, 'a camada baixa sem salto (maior: ' + salto.toFixed(3) + ' cm)'); ok(graos(p).count > 20, 'grãos retidos à vista: ' + graos(p).count);
const ret = p.ret; t.usa('pen1', 'rack', 1); ok(t.naMao() === 'pen1' && p.ret === ret, 'o suporte recusa peneira com solo');
I.saco.lot = null; I.saco.show(); S.sacoH = 1; t.mira('saco'); t.clica(3); ok(p.ret === 0 && graos(I.saco).count > 20, 'os grãos caem e ficam na bacia');
t.usa('concha', 'saco'); t.mira('almofariz'); t.clica(2); ok(I.almofariz.lot && I.almofariz.lot.br === 0, 'vão ao almofariz'); r.grind(I.maoB, 300); ok(I.almofariz.lot.moido && !I.almofariz.lot.ret, 'e voltam a passar depois de destorroados');
t.reset(); t.corre(0.3); I.fundo.lot = solo({ sv: '4,8 mm' }); I.fundo.show(); t.usa('concha', 'fundo'); t.mira('fundo'); t.clica(2); ok(!I.concha.lot && I.fundo.lot, 'a concha devolve ao fundo');
t.mira('fundo'); t.clica(2); r.resolve(I.concha, 'dest:com').go(); t.corre(2); ok(S.parc.com || t.S().parc.com, 'a bandeja do ensaio enche em partes');
