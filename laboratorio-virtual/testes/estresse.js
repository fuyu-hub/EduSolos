// Teste de "usuário distraído" / estresse + integridade do guia nos 9 ensaios:
// troca rápida de menus, ações fora de ordem, toque cancelado, FPS variável real e validação de guia/seta.
//   node testes/estresse.js [amo|tat|umi|pic|lim|pen|sed|pc|cbr]
'use strict';
const id = process.argv[2] || 'amo', t = require('./tela')(id), ok = t.ok;
const PECA = { amo: 'concha', tat: 'concha', umi: 'concha', pic: 'concha', lim: 'pisseta', pen: 'amostra', sed: 'beq', pc: 'mol', cbr: 'mol' }[id];
if (id === 'tat') t.setOrder(['siltoso', 'argiloso', 'arenoso']);
t.corre(0.1);

function posicoesValidas() {
  const ruins = [];
  Object.keys(t.IT).forEach(function (k) {
    const g = t.IT[k] && t.IT[k].g;
    if (!g) return;
    const p = g.position, r = g.rotation;
    if (!isFinite(p.x) || !isFinite(p.y) || !isFinite(p.z) || !isFinite(r.x) || !isFinite(r.y) || !isFinite(r.z)) ruins.push(k);
  });
  return ruins;
}

function alvoValido(alvo) {
  if (alvo == null) return true;
  if (typeof alvo === 'object') return Array.isArray(alvo.em) && alvo.em.length === 3 && alvo.em.every(isFinite);
  if (typeof alvo === 'string') return !!(t.IT[alvo] || t.ST[alvo] || alvo === 'caderno');
  return false;
}

// 1. Abertura e fechamento rápido de caderno, relógio e pausa (sem travar estado)
for (let i = 0; i < 4; i++) {
  t.tecla('c', 0.05);
  t.tecla('Escape', 0.05);
  t.tecla('r', 0.05);
  t.tecla('Escape', 0.05);
}
ok(!t.hud.isCadOpen() && !t.hud.isTimeOpen(), id + ': caderno e relógio fecham limpos após alternância rápida');

// 2. Alternar seta-guia (G) e dica (H) e conferir integridade do guia (alvo existente + texto válido)
for (let i = 0; i < 3; i++) { t.tecla('g', 0.05); t.tecla('h', 0.05); }
const dica0 = t.r.hintText(null, 0), alvo0 = t.r.guideTarget(null, 0);
ok(typeof dica0 === 'string' && dica0.length > 0, id + ': dica permanece válida após alternar G/H');
ok(alvoValido(alvo0), id + ': guideTarget inicial existe na cena (' + String(alvo0) + ')');

// 3. Ação fora de ordem: pegar peça, abrir caderno/relógio com ela na mão, testar guia segurando peça e devolver com Q
if (PECA && t.IT[PECA]) {
  t.mira(PECA);
  t.clica(0.8);
  const seg = t.naMao() ? t.IT[t.naMao()] : null;
  const dica1 = t.r.hintText(seg, 0), alvo1 = t.r.guideTarget(seg, 0);
  ok(typeof dica1 === 'string' && dica1.length > 0 && alvoValido(alvo1),
    id + ': guia permanece íntegro segurando peça (' + (seg ? seg.id : 'vazia') + ' -> ' + String(alvo1) + ')');
  t.tecla('c', 0.06); t.tecla('Escape', 0.06);
  t.tecla('r', 0.06); t.tecla('Escape', 0.06);
  if (t.naMao()) t.tecla('q', 1.4);
  ok(!t.hud.isCadOpen() && !t.hud.isTimeOpen(), id + ': abrir/fechar caderno e relógio com peça na mão não trava');
} else {
  ok(true, id + ': sem peça inicial configurada');
  ok(true, id + ': ok');
}

// 4. Simulação de toque múltiplo + pointercancel na câmera
const evBase = { pointerType: 'touch', clientX: 200, clientY: 200, movementX: 20, movementY: -10, preventDefault: function () {} };
t.doc.dispara('pointermove', Object.assign({ pointerId: 1 }, evBase));
t.doc.dispara('pointermove', Object.assign({ pointerId: 2, clientX: 400, movementX: 90 }, evBase));
t.doc.dispara('pointercancel', Object.assign({ pointerId: 1 }, evBase));
t.corre(0.1);
ok(isFinite(t.fps.state.yaw) && isFinite(t.fps.state.pitch) && isFinite(t.fps.state.x) && isFinite(t.fps.state.y),
  id + ': câmera permanece finita após pointercancel e multi-toque');

// 5. Variação real de taxa de quadros (125 / 62 / 30 / 15 fps) sem NaN/Infinity nas peças
[8, 16, 33, 66, 16, 33].forEach(function (ms) {
  t.corre((ms * 4) / 1000, ms);
});
const ruins = posicoesValidas();
ok(!ruins.length, id + ': todas as peças com posição/rotação finita em FPS variável' + (ruins.length ? ' (' + ruins.join(', ') + ')' : ''));

// 6. Reinício limpo e saída sem ouvintes pendentes
t.q('.ens-m-reset').dispara('click');
t.corre(2.2);
ok(!t.naMao() && !t.hud.isCovered(), id + ': reinício após estresse termina limpo');
t.e.exit();
t.corre(2);
t.e.destroy();
ok(!t.ouvintes().length, id + ': sem ouvintes vazados após estresse (' + t.ouvintes().join(',') + ')');
