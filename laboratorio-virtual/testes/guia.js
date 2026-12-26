// Joga um ensaio inteiro obedecendo só à dica e à seta-guia. Se o guia travar em algum ponto, o teste para ali.
//   node testes/guia.js amo|tat|umi|pic [todas]     com "todas", mostra cada dica
'use strict';
const { jogo, ok, T } = require('./base');
const id = process.argv[2] || 'amo', mostra = process.argv[3];
const g = jogo(id, { ordem: id === 'tat' ? ['siltoso', 'argiloso', 'arenoso'] : null });
const r = g.r, I = g.sc.IT, S = r.getState(), vistas = [];
function casa(it) { if (r.onDrop) r.onDrop(it, true); g.sc.setPos(it, it.home0[0], it.home0[1], it.home0[2]); }
function adianta() { const s = r.timeSugs()[0]; r.advance(s ? s[1] : 4); }

// o que não é "leve a peça ao alvo": devolve true se resolveu
const ESPECIAL = {
  amo: function (dica, alvo) {
    if (/porta/.test(dica)) { r.setDoor(!g.sc.ST_EST.open); g.assenta(); return true; }
    if (/Ajuste a estufa/.test(dica)) { r.estAdjust(107 - r.getState().estSP); return true; }
    if (/Passe/.test(dica)) { adianta(); return true; }
    if (/mão de gral para/.test(dica)) { r.grind(I[alvo], 200); return true; }
    if (/peneirar\./.test(dica)) { const p = I.fundo.sieve; for (let i = 0; i < 80; i++) r.shake(p, 22); return true; }
    return false;
  },
  tat: function (dica, alvo) {
    if (/caderno/.test(dica)) { r.setCls('A', 'siltoso'); r.setCls('B', 'argiloso'); r.setCls('C', 'arenoso'); r.conclude(); return true; }
    if (/Passe o tempo/.test(dica)) { r.advance(4); return true; }
    if (/^Pegue um punhado/.test(dica)) { const p = r.pickPun(alvo.slice(5)); r.rubOpen(p); r.rubDone(p); r.putBack(p); g.assenta(); return true; }
    if (/^pot/.test(alvo || '')) {
      const k = alvo.slice(4), t = k === 'C' ? r.pickGraos(k) : r.pickTor('tor:' + k + ':0');
      for (let u = 0; u < 1.02; u += 0.02) { const x = r.squeeze(t, 0.05, u, u); if (x === 'resist') r.returnTor(t); if (x) break; }
      g.assenta(); return true;
    }
    if (/agitar/.test(dica)) { r.shakeStart(I[alvo]); r.shakeEnd(I[alvo], 1.5); return true; }
    if (/Passe a espátula/.test(dica)) {
      const k = I.esp.carga, s = r.session, V = new T.Vector3(), p = g.sc.posOf(I.placa), x = p[0] + { A: -7.2, B: 0, C: 7.2 }[k]; r.resolve(I.esp, 'placa').go(); g.assenta();
      const mira = function (z) { const c = g.sc.cam; c.position.set(x, 125, p[1] + 34); c.lookAt(x, 91, p[1] + 1); c.updateMatrixWorld(true); V.set(x, 90 + g.sc.PZ, p[1] + 1 + z).project(c); s.aim([V.x, V.y]); };
      mira(-8.4); g.corre(0.6); s.hold(true); for (let z = -8.4; z < 8.4; z += 0.15) { mira(z); g.passo(0.016); } g.corre(0.4); s.hold(false); s.close(); g.assenta(); return true;
    }
    if (/Leve a placa ao tanque/.test(dica)) { r.resolve(I.placa, 'pia').go(); g.assenta(); g.corre(1); r.session.hold(true); g.corre(4); r.session.hold(false); r.session.close(); g.corre(1); casa(I.placa); return true; }
    return false;
  },
  umi: function (dica) {
    if (/caderno/.test(dica)) { r.conclude(); return true; }
    if (!/Segure o clique na esp/.test(dica)) return false;
    const hk = r.holdKind('esp');
    for (let t = 0; t < 3; t += 0.016) { r.holdStep('esp', hk, 0.016, t); g.passo(0.016); }
    r.holdEnd('esp', hk); return true;
  },
  pic: function (dica, alvo) {
    if (/Passe|12 h/.test(dica) && !alvo) { adianta(); return true; }
    if (/^disp|bomba/.test(alvo || '')) { r.tap(alvo); g.corre(5); return true; }
    return false;
  }
};
// conta-gotas: pinga até o traço
function menisco(alvo) {
  const q = S.reps[I[alvo].num];
  r.session.hold(true);
  for (let n = 0; Math.abs(q.nivel - 20.2) > 0.04 && n < 900; n++) g.passo(0.016);
  r.session.hold(false); g.assenta();
}
let passos = 0, erro = null;
while (!S.done && !erro && passos++ < 200) {
  const dica = r.hintText(null, 0), alvo = r.guideTarget(null, 0);
  if (dica !== vistas[vistas.length - 1]) vistas.push(dica);
  if (ESPECIAL[id](dica, alvo)) continue;
  if (!alvo) { g.corre(0.5); continue; }
  const it = I[alvo];
  if (!it || !it.drag) { if (r.tap) r.tap(alvo); g.assenta(); continue; }
  const nao = r.onPick ? r.onPick(it) : null;
  if (nao) { erro = 'pegar ' + alvo + ': ' + nao; break; }
  if (r.lift) r.lift(it);
  const q = r.next(it, 0);   // com a peça na mão, a dica pode mudar
  if (q[1] !== alvo || q[2] == null) { casa(it); g.corre(0.3); continue; }
  const a = r.resolve(it, q[2]);
  if (!a || !a.go) { erro = alvo + ' em ' + q[2] + ': ' + (a ? a.msg || a.label : 'sem uso'); break; }
  a.go(); g.assenta();
  if (alvo === 'contagotas') menisco(q[2]); else g.despeja();
  g.corre(1);
  // o que ficou na balança volta à bancada, como faria a pessoa
  if (/^(cap|pic)\d/.test(alvo) && (it.slot ? /^bal/.test(it.slot[0]) : S.balItem === it.id)) { if (r.onPick) r.onPick(it); if (r.lift) r.lift(it); casa(it); }
  if (r.land && it.kind !== 'sieve' && it.kind !== 'mao' && !it.slot) r.land(it);
}
if (mostra || !S.done) console.log(vistas.map(function (d, i) { return '  ' + (i + 1) + '. ' + d; }).join('\n'));
ok(S.done, id + ': a dica leva ao fim, em ' + passos + ' passos' + (erro ? ' | parou em ' + erro : ''));
ok(!g.ruins.size, id + ': nenhuma peça com posição inválida ' + [...g.ruins].join());
ok(r.steps().every(function (e) { return e.done; }), id + ': todas as etapas marcadas');
