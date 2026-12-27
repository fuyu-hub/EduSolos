// Peças e equipamentos em repouso que se atravessam, em todos os ensaios. Compara a caixa de cada malha.
'use strict';
const { jogo, T, ok } = require('./base');
// contatos de propósito: o anel do suporte abraça a proveta; a porta é parte da estufa; o pegador apoia nela
// a proveta de água limpa e o densímetro moram dentro do banho; o termômetro passa pelo anel do suporte
const PODE = [/^banho (limpa|densi)$/, /^limpa densi$/, /^suporte termo$/, /^suporte pro:/, /^est porta$/, /^est pegador$/, /^prensa (sobe|desce|corre)$/];   // as teclas são da prensa
['amo', 'tat', 'umi', 'pic', 'lim', 'pen', 'sed', 'pc', 'cbr'].forEach(function (id) {
  const sc = jogo(id).sc, G = {}, achou = []; sc.scene.updateMatrixWorld(true);
  function junta(k, g) {
    G[k] = [];
    g.traverse(function (m) { for (let p = m; p; p = p.parent) if (!p.visible) return; if (m.isMesh && !m.userData.ns && !(m.material.map && m.material.depthWrite === false)) G[k].push(new T.Box3().setFromObject(m)); });
  }
  Object.keys(sc.ST).forEach(function (k) { if (!/^(tor:|dest)/.test(k)) junta(k, sc.ST[k].g); }); Object.keys(sc.IT).forEach(function (k) { junta(k, sc.IT[k].g); });
  function dentro(a, b) { return [[a, b], [b, a]].some(function (q) { const i = sc.IT[q[0]]; return i && ((i.slot && i.slot[0] === q[1]) || (i.com && i.com === sc.IT[q[1]])); }); }
  const K = Object.keys(G);
  for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) {
    const par = K[i] + ' ' + K[j]; if (dentro(K[i], K[j]) || PODE.some(function (e) { return e.test(par); })) continue;
    let pior = 0; G[K[i]].forEach(function (a) { G[K[j]].forEach(function (b) { pior = Math.max(pior, Math.min(Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x), Math.min(a.max.y, b.max.y) - Math.max(a.min.y, b.min.y), Math.min(a.max.z, b.max.z) - Math.max(a.min.z, b.min.z))); }); });
    if (pior > 0.12) achou.push(par + ' (' + pior.toFixed(1) + ' cm)');
  }
  ok(!achou.length, id + ': nada se atravessa ' + achou.join(', '));
});
