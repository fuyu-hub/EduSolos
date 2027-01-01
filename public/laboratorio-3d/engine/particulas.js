// Pequenos efeitos do ar, iguais em todo ensaio: poeira onde cai solo seco e respingo onde cai água.
// Quem chama é engine/anim-engine.js, em todo despejo; nenhum ensaio precisa pedir.
//   poeira([x, y, z], cor)   respingo([x, y, z])   tick(dt)   reset()
(function (root) {
  'use strict';
  let tex = null;
  function mancha(T) {
    if (tex) return tex;
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.45, 'rgba(255,255,255,.38)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    tex = new T.CanvasTexture(cv); tex.userData = { shared: true }; return tex;
  }
  root.EduSolosParticulas = function (T, host) {
    const TIPO = {
      poeira: { n: 16, vida: [0.7, 1.3], tam: [1.4, 5.2], op: 0.2, g: -1.2, vz: [1.5, 5], esp: 5 },
      respingo: { n: 14, vida: [0.16, 0.3], tam: [0.34, 0.16], op: 0.7, g: 260, vz: [22, 44], esp: 13 }
    }, grupos = {};
    function rnd(q) { return q[0] + Math.random() * (q[1] - q[0]); }
    function grupo(k) {
      if (grupos[k]) return grupos[k];
      const l = grupos[k] = []; for (let i = 0; i < TIPO[k].n; i++) { const m = new T.Sprite(new T.SpriteMaterial({ map: mancha(T), transparent: true, opacity: 0, depthWrite: false })); m.visible = false; m.userData.ns = true; m.raycast = function () {}; m.renderOrder = 4; host.add(m); l.push({ m: m, t: 1, d: 1, v: [0, 0, 0] }); }
      return l;
    }
    function solta(k, p, cor) {
      if (!p || !isFinite(p[0]) || !isFinite(p[1]) || !isFinite(p[2])) return;
      const q = grupo(k).filter(function (s) { return s.t >= s.d; })[0], c = TIPO[k]; if (!q) return;
      const a = Math.random() * 6.28, e = c.esp * Math.sqrt(Math.random()); q.t = 0; q.d = rnd(c.vida); q.k = c; q.v = [Math.cos(a) * e, rnd(c.vz), Math.sin(a) * e];
      q.m.position.set(p[0] + Math.cos(a) * 0.5, p[2] + 0.3, p[1] + Math.sin(a) * 0.5); q.m.scale.setScalar(c.tam[0]); q.m.material.color.copy(cor); q.m.visible = true;
    }
    const claro = new T.Color(1, 1, 1), po = new T.Color(), gota = new T.Color(0.82, 0.93, 1);
    return {
      // a poeira é o solo mais claro
      poeira: function (p, cor) { po.copy(cor || claro).lerp(claro, 0.35); solta('poeira', p, po); },
      respingo: function (p) { solta('respingo', p, gota); },
      tick: function (dt) {
        dt = Math.min(0.1, Math.max(0, dt || 0));
        if (!dt) return;
        Object.keys(grupos).forEach(function (k) { grupos[k].forEach(function (s) {
          if (s.t >= s.d) return;
          s.t += dt; if (s.t >= s.d) { s.m.visible = false; return; }
          const u = s.t / s.d, c = s.k, f = k === 'poeira' ? Math.exp(-dt * 2.6) : 1; s.v[0] *= f; s.v[2] *= f; s.v[1] = s.v[1] * f - c.g * dt;
          s.m.position.x += s.v[0] * dt; s.m.position.y += s.v[1] * dt; s.m.position.z += s.v[2] * dt; s.m.scale.setScalar(c.tam[0] + (c.tam[1] - c.tam[0]) * Math.sqrt(u)); s.m.material.opacity = c.op * Math.min(1, u * 8) * (1 - u);
        }); });
      },
      vivas: function (k) { return (grupos[k] || []).filter(function (s) { return s.t < s.d; }).length; },
      reset: function () { Object.keys(grupos).forEach(function (k) { grupos[k].forEach(function (s) { s.t = s.d; s.m.visible = false; }); }); },
      destroy: function () {
        Object.keys(grupos).forEach(function (k) {
          grupos[k].forEach(function (s) {
            if (s.m.parent) s.m.parent.remove(s.m);
            if (s.m.material && s.m.material.dispose) s.m.material.dispose();
          });
          delete grupos[k];
        });
      }
    };
  };
})(this);
