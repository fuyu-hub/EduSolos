// O que a casca promete em qualquer ensaio: relógio, menu, caderno, café, reinício, saída.
//   node testes/comum.js amo|tat|umi|pic|lim
'use strict';
const id = process.argv[2] || 'amo', t = require('./tela')(id), ok = t.ok, sb = t.sb;
const PECA = { amo: ['concha', 'saco'], tat: ['concha', 'band:A'], umi: ['concha', 'bacia'], pic: ['concha', 'solo'], lim: ['pisseta', 'porcL'], pen: ['amostra', 'balG'] }[id];
if (id === 'tat') t.setOrder(['siltoso', 'argiloso', 'arenoso']);
t.corre(0.1);

// retrato da cena e do estado, para comparar depois de reiniciar
function retrato() {
  const o = new Set();
  [t.IT, t.ST].forEach(function (d) {
    Object.keys(d).forEach(function (k) {
      d[k].g.updateMatrixWorld(true);
      d[k].g.traverse(function (m) {
        for (let p = m; p; p = p.parent) if (!p.visible) return;
        o.add(k + '|' + (m.name || m.type) + '|' + m.matrixWorld.elements.map(function (x) { return x.toFixed(2); }).join().replace(/-0\.00/g, '0.00'));
      });
    });
  });
  return o;
}
function estado() { return JSON.stringify(t.S(), function (k, v) { return k === 'h' || k === 'it' || k === 'slot' || (v && (v.isObject3D || v.g)) ? 0 : v; }); }
const cena0 = retrato(), S0 = estado();

t.tecla('r', 0.1); ok(t.hud.isTimeOpen(), 'R abre o relógio'); t.tecla('Escape', 0.1); ok(!t.hud.isTimeOpen(), 'Esc fecha');
let h = t.S().h; t.doc.dispara('keydown', { key: 't' }); t.corre(1); t.doc.dispara('keyup', { key: 't' }); ok(t.S().h - h > 0.3, 'T acelera o tempo');
h = t.S().h; t.tecla('2', 0.3); ok(t.S().h - h < 0.05 && t.hud.isCovered(), 'o salto só anda com a tela coberta'); t.corre(2.6); ok(Math.abs(t.S().h - h - 1) < 0.1, '1 h passou');
t.tecla('c', 0.2); ok(t.hud.isCadOpen(), 'caderno abre'); t.tecla('Escape', 0.1); ok(!t.hud.isCadOpen(), 'Esc fecha o caderno');
t.fps.state.x = 60; t.fps.state.y = 150; t.fps.state.pitch = -0.4; t.fps.state.yaw = Math.PI; t.corre(0.3);
ok(t.q('.ens-edge').classList.contains('on') || !t.r.guideTarget(null, 0), 'de costas para o alvo, o círculo aparece na borda');
// o pátio aparece pela porta e some de quem olha para a parede sem abertura
{
  const L = t.sc.LR, lab = L.frame === 'lab', D = (L.DOOR[0] + L.DOOR[1]) / 2;
  const ve = function (x, y, yaw) { Object.assign(t.fps.state, { x: x, y: y, yaw: yaw, pitch: 0 }); t.corre(2.5); t.sc.cam.updateMatrixWorld(true); t.sc.cam.matrixWorldInverse.copy(t.sc.cam.matrixWorld).invert(); t.corre(0.05); return L.patio.visible; };
  ok(lab ? ve(150, D, Math.PI / 2) : ve(D, 150, 0), 'o pátio aparece pela porta'); ok(!(lab ? ve(700, 700, Math.PI) : ve(160, 700, Math.PI / 2)), 'e não é desenhado à toa');
}
sb.Math.random = function () { return 0; }; t.tecla('3', 3); ok(t.naMao() === 'xicara', 'às vezes a pessoa volta com um café'); sb.Math.random = function () { return 0.5; };

// bagunça tudo e reinicia no meio de uma animação
t.tecla('q'); t.mira(PECA[0]); t.clica(0.8); t.mira(PECA[1]); t.clica(0.2);
t.q('.ens-m-reset').dispara('click'); t.q('.ens-m-reset').dispara('click'); t.corre(0.1); ok(t.hud.isCovered(), 'reiniciar cobre a tela'); t.corre(2);
const cena1 = retrato(), dif = [...cena0].filter(function (x) { return !cena1.has(x); });
ok(!dif.length && cena0.size === cena1.size, 'reiniciar devolve a cena ao começo' + (dif.length ? ': ' + dif.slice(0, 4).map(function (x) { return x.split('|').slice(0, 2).join(' '); }).join(', ') : ''));
ok(estado() === S0, 'e zera o estado'); ok(!t.naMao(), 'com a mão vazia');
t.e.exit(); t.corre(2); ok(t.saiu === 1, 'sai uma vez'); t.e.destroy();
ok(t.ouvintes().every(function (k) { return k === 'visibilitychange'; }), 'não deixa ouvintes para trás: ' + t.ouvintes());   // visibilitychange é do som, que é um só na página
