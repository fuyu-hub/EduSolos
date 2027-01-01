// Motor dos ensaios do EduSolos: as mãos de quem faz o ensaio, iguais em todos (o modelo está em models/mao.js).
//   create({ T }) → {
//     usa(lado, { pai, em: [x, y, z], toca, rot: [x, y, z] (ordem YXZ), pose, ritmo })  mostra a mão 'd' ou 'e' presa a um grupo, em
//        coordenadas dele. toca: 'palma', 'pinca' (entre polegar e dedos), 'dedos' (indicador e médio) ou [x, y, z] na mão: o que fica em em
//     pose(lado, pose, ritmo), move(lado, em, rot), some(lado, já), barro(lado, cor, fn), molha(lado, k), tick(dt), reset(), ativa(lado) }
// Entra e sai deslizando pelo braço. Quem chama: scene cria; rules usa; tickReal chama tick.
(function (root) {
  'use strict';
  function create(o) {
    const T = o.T, H = {}, pontos = {}, v = new T.Vector3(), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ');
    function mao(l) {
      if (!H[l]) { const g = new T.Group(); g.visible = false; H[l] = { g: g, m: root.EduSolosModels.mao.build(T, g, { lado: l === 'e' ? -1 : 1 }), k: 0, vai: 0, p: 'aberta', ritmo: 9, em: [0, 0, 0], toca: [0, 0, 0], q: new T.Quaternion() }; }
      return H[l];
    }
    // ponto de contato de uma pose, nas coordenadas da mão
    function contato(l, toca, pose) {
      if (Array.isArray(toca)) return toca; const nome = typeof pose === 'string' ? pose : 'x', ch = l + toca + nome; if (pontos[ch] && nome !== 'x') return pontos[ch];
      const h = mao(l); if (toca === 'palma') return pontos[ch] = [0, 1.0, -0.35];
      const pai = h.g.parent; if (pai) pai.remove(h.g); h.g.position.set(0, 0, 0); h.g.quaternion.set(0, 0, 0, 1); h.m.pose(pose); h.g.updateMatrixWorld(true);
      const p = [0, 1, 4].map(function (i) { return h.m.ponta(i); }), r = toca === 'pinca' ? p[0].clone().add(p[1]).multiplyScalar(0.25).addScaledVector(p[2], 0.5) : p[0].clone().add(p[1]).multiplyScalar(0.5);
      if (pai) pai.add(h.g); h.m.pose(h.p); return pontos[ch] = r.toArray();
    }
    function por(h) { v.fromArray(h.toca).applyQuaternion(h.q); const s = 1 - h.k * h.k * (3 - 2 * h.k); h.g.position.set(h.em[0] - v.x, h.em[1] - v.y, h.em[2] - v.z); if (s > 0.001) h.g.position.add(v.set(0, 0, 17 * s).applyQuaternion(h.q)); h.g.quaternion.copy(h.q); }
    function rot(h, r) { if (r) h.q.setFromEuler(e.set(r[0], r[1], r[2], 'YXZ')); }
    return {
      mao: mao, pronta: function () { mao('d'); mao('e'); },
      usa: function (l, c) {
        const h = mao(l), novo = h.g.parent !== c.pai; h.toca = contato(l, c.toca || 'palma', c.pose || h.p); if (novo) { c.pai.add(h.g); h.k = 0; }
        if (!h.vai && h.k < 0.05) { h.p = c.pose || h.p; h.m.pose(h.p); }
        h.vai = 1; h.p = c.pose || h.p; h.ritmo = c.ritmo || 9; h.em = c.em.slice(); rot(h, c.rot); h.g.visible = true; por(h); return h.m;
      },
      pose: function (l, p, ritmo) { const h = mao(l); h.p = p; if (ritmo) h.ritmo = ritmo; },
      move: function (l, em, r) { const h = mao(l); if (em) h.em = em.slice(); rot(h, r); por(h); },
      some: function (l, ja) { const h = H[l]; if (!h) return; h.vai = 0; if (ja) { h.k = 0; h.g.visible = false; } },
      barro: function (l, cor, fn) { mao(l).m.barro(cor, fn); }, molha: function (l, k) { mao(l).m.molha(k); },
      ativa: function (l) { return !!(H[l] && H[l].vai); },
      tick: function (dt) { Object.keys(H).forEach(function (l) { const h = H[l]; if (!h.g.visible || !(dt > 0)) return; h.k = Math.max(0, Math.min(1, h.k + (h.vai ? dt : -dt) / 0.28)); h.m.leva(h.p, dt, h.ritmo); por(h); if (!h.vai && h.k <= 0) h.g.visible = false; }); },
      reset: function () { Object.keys(H).forEach(function (l) { const h = H[l]; h.vai = 0; h.k = 0; h.g.visible = false; h.m.barro(null, null); h.m.molha(0); }); }
    };
  }
  root.EduSolosMaos = { create: create };
})(typeof window !== 'undefined' ? window : this);
