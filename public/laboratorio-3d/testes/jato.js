// A água sai da ponta do bico da pisseta, na direção dele, e não sobe acima dela; o traço da proveta é o alvo pedido.
//   node testes/jato.js tat|pic|lim|sed|pc
'use strict';
const id = process.argv[2] || 'pc', t = require('./tela')(id), ok = t.ok, S = t.S(), I = t.IT, T = t.T, sc = t.sc;
if (id === 'pc') S.Mm = 2386; if (id === 'sed') Object.assign(S, { Mu: 120, sol: 125 }), Object.assign(S.pro, { m: 1, vol: 700, T: 24 }), S.copo.disp = true;
const alvo = { tat: 'placa', pic: 'beq1', lim: 'porcL', sed: 'pro', pc: 'p250' }[id]; let n = 0, longe = 0, sobe = -9;
if (id === 'pic') { const k = Object.keys(I).filter(function (q) { return I[q].kind === 'bequer'; })[0]; Object.keys(S).forEach(function (q) { const l = S[q]; if (l && typeof l === 'object') Object.keys(l).forEach(function (j) { if (l[j] && l[j].beqHasSoil === false) l[j].beqHasSoil = true; }); }); t.pega('pisseta'); t.mira(k); } else { t.pega('pisseta'); t.mira(alvo); }
const p = I.pisseta, bico = p.g.getObjectByName('socket_bico'), v = new T.Vector3(), q = new T.Vector3(); let jato = null;
t.aperta(); for (let k = 0; k < 260; k++) {
  t.corre(0.016); if (k === 90 && t.r.session && t.r.session.active()) { t.solta(); t.corre(0.05); t.aperta(); }
  jato = jato || sc.root3.getObjectByName('jato'); if (!jato || !jato.visible) continue; p.g.updateMatrixWorld(true); jato.updateMatrixWorld(true); bico.getWorldPosition(v); const s = jato.children.filter(function (m) { return m.visible; }); if (!s.length) continue; n++;
  s[0].getWorldPosition(q); longe = Math.max(longe, q.distanceTo(v)); s.forEach(function (m) { m.getWorldPosition(q); sobe = Math.max(sobe, q.y - v.y); });
}
t.solta(); if (!n) console.log('   sem jato: ' + t.rotulo() + ' | ' + t.dica()); ok(n > 10, 'a pisseta esguicha: ' + n + ' quadros'); ok(longe < 1.2, 'nasce na ponta do bico, a ' + longe.toFixed(2) + ' cm'); ok(sobe < 0.35, 'e cai, sem dar volta: sobe ' + sobe.toFixed(2) + ' cm');
if (id === 'pc') { let m = null; I.p250.g.traverse(function (o) { if (o.isMesh && o.material.color.getHex() === 0xd5332a) m = o; }); ok(m && m.visible && Math.abs((m.position.y - 1) * 11.4 - t.r.alvo()) < 0.5, 'traço em ' + ((m.position.y - 1) * 11.4).toFixed(0) + ' cm³, o alvo do ponto'); }
