// Ensaio 3: speedy, álcool com espátula e fósforo, frigideira.
'use strict';
const t = require('./tela')('umi'), T = t.T, ok = t.ok, S = t.S(), I = t.IT, ST = t.ST, r = t.r, V = function () { return new T.Vector3(); };
t.mira('speedy'); t.clica(2); ok(S.spd.st === 'aberto', 'o clique abre o speedy');
t.pega('bacia'); ok(t.naMao() === 'bacia', 'a bacia se pega'); t.tecla('q');
I.concha.load = 250; I.concha.show(); t.usa('concha', 'rec', 1); t.segura(2.6); t.corre(1); ok(I.concha.load > 200, 'sobra solo na concha: ' + I.concha.load.toFixed(0) + ' g');
t.usa('rec', 'bacia'); ok(I.rec.c.md === 0, 'o recipiente devolve à bacia'); t.usa('rec', 'bal', 1.6); ok(S.spd.tare > 0, 'pesa o recipiente vazio');

// álcool
I.pote.c = { md: 41, mw: 9, mw0: 9, ex: 0 }; S.alc.P1 = 62; S.alc.P2 = 112; t.usa('alcool', 'pote'); ok(r.session.active(), 'frasco sobre o pote');
t.segura(0.7); t.corre(0.6); ok(r.session.active() && S.alc.vol < 12, 'pouco álcool não conclui'); t.aperta(); for (let n = 0; S.alc.vol < 18 && n < 400; n++) t.corre(0.016); t.solta(); t.corre(2.5); ok(!r.session.active() && S.alc.vol < 21, 'solta e conclui em ' + S.alc.vol.toFixed(0) + ' mL');
t.pega('fosforo'); t.mira('pote'); ok(/espátula antes/.test(t.rotulo()), 'pede a espátula antes de acender'); t.tecla('q'); t.usa('esp', 'pote', 1.5); ok(I.esp.inC === 'pote', 'espátula no pote');
// risca o fósforo e acompanha a chama e o caminho do palito
function acende(alvo, sobre) {
  const pal = I.fosforo.palito, p = V(), up = V(), q = new T.Quaternion(); let acesa = 0, tomba = 0, porCima = 0;
  t.pega('fosforo'); t.mira(alvo); ok(!t.holograma(), alvo + ': a caixa não mostra holograma'); t.aperta(); t.solta();
  for (let i = 0; i < 330; i++) {
    t.corre(0.016); if (!pal.visible) continue;
    pal.updateMatrixWorld(true); pal.getWorldPosition(p);
    if (I.fosforo.fl.visible) { acesa++; up.set(0, 1, 0).applyQuaternion(I.fosforo.fl.getWorldQuaternion(q)); tomba = Math.max(tomba, Math.acos(Math.min(1, up.y))); }
    if (sobre) { const c = t.pos(sobre); if (Math.hypot(p.x - c[0], p.z - c[1]) < 11 && p.y > c[2] + 0.2 && p.y < c[2] + 30) porCima++; }
  }
  ok(acesa > 40 && tomba < 0.01, alvo + ': chama sempre em pé'); if (sobre) ok(!porCima, 'o palito não passa por cima da ' + I[sobre].name.toLowerCase());
}
acende('pote'); ok(S.alc.burning && r.session.active(), 'acende e já abre para mexer');
let salto = 0, ant = null; t.segura(3, function () { const g = I.esp.g.position; if (ant) salto = Math.max(salto, ant.distanceTo(g)); ant = g.clone(); }); ok(salto < 0.6, 'a espátula mexe sem salto (' + salto.toFixed(2) + ' cm por quadro)');
t.segura(14); t.corre(1); ok(!S.alc.burning && !r.session.active(), 'a chama apaga e a vista fecha'); t.mira('esp'); t.clica(); t.tecla('q');

// frigideira
I.frig.c = { md: 154, mw: 34, mw0: 34, ex: 0 }; S.frig.mt = 412; S.frig.mta = 600; r.onPick(I.frig); t.pega('frig'); t.mira('fog'); ok(!!t.holograma(), 'holograma da frigideira no fogareiro'); t.clica(); acende('fog', 'frig'); ok(S.fog.lit, 'fogareiro aceso');
t.usa('esp', 'frig'); t.mira('frig'); ok(/Solo/.test(t.mostrador()), 'olhar a frigideira mostra: ' + t.mostrador()); t.mira('esp'); t.aperta(); t.corre(2); ok(/Mexendo/.test(t.mostrador()), 'mexendo: ' + t.mostrador()); t.corre(28); ok(/seco/.test(t.mostrador()), 'no fim: ' + t.mostrador()); t.solta(); t.corre(0.5);

// leitura do manômetro feita pela pessoa
Object.assign(S.spd, { st: 'pronto', m: 12, mw: 2.16, md: 9.84 }); S.fog.lit = false; t.mira('speedy'); t.clica(5.5); ok(t.hud.isReading(), 'pede a leitura do ponteiro'); t.tecla('r', 0.1); ok(!t.hud.isTimeOpen(), 'as teclas esperam a leitura');
t.q('.ens-read .ok').dispara('click'); t.corre(0.5); ok(S.issues.some(function (x) { return /manômetro/.test(x); }), 'leitura errada vai para os pontos a rever');
