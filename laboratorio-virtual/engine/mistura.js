// Motor dos ensaios do EduSolos: juntar água a um solo numa bandeja, em gotas, e misturar com as mãos até ficar de uma cor só.
//   campo({ W, D, NX, NZ })   a umidade de cada ponto da bandeja (cm, com o centro em 0, 0) e o relevo que as mãos deixam:
//        enche(w), rega(x, z, dw médio da bandeja), mexe(x, z, vx, vz, dt), assenta(dt), em(x, z), alt(x, z), media(), desvio(), seco(w)
//   gotas(o)    sessão: a boca do frasco tampada com a mão; segurar pinga, e o mouse leva as gotas pela bandeja
//        o = { T, an, sc, onFocus, onGauge, onEnd(peça), toast, sound }; open({ tool, centro [x, y, z], W, D, focus, cor, vazao (cm³/s), resta(), caiu(q, x, z), gauge(), msg })
//   maos(o)     sessão sem ferramenta: segurar e passar o mouse revolve o solo; fecha quando fica por igual
//        open({ centro, W, D, focus, campo, anda(progresso), fim(ok), msg })
(function (root) {
  'use strict';
  const IGUAL = 0.0024;   // desvio de umidade que já não se vê
  function campo(o) {
    const NX = o.NX || 30, NZ = o.NZ || 21, W = o.W, D = o.D, N = NX * NZ, w = new Float32Array(N), r = new Float32Array(N), dx = W / NX, dz = D / NZ;
    function X(i) { return (i + 0.5) * dx - W / 2; } function Z(j) { return (j + 0.5) * dz - D / 2; }
    function perto(x, z, R, fn) { const i0 = Math.max(0, Math.floor((x - R + W / 2) / dx)), i1 = Math.min(NX - 1, Math.floor((x + R + W / 2) / dx)), j0 = Math.max(0, Math.floor((z - R + D / 2) / dz)), j1 = Math.min(NZ - 1, Math.floor((z + R + D / 2) / dz)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = Math.hypot(X(i) - x, Z(j) - z) / R; if (q < 1) fn(j * NX + i, 1 - q * q, X(i), Z(j)); } }
    function le(a, x, z) { const u = Math.max(0, Math.min(NX - 1.001, (x + W / 2) / dx - 0.5)), v = Math.max(0, Math.min(NZ - 1.001, (z + D / 2) / dz - 0.5)), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, k = j * NX + i; return (a[k] * (1 - f) + a[k + 1] * f) * (1 - g) + (a[k + NX] * (1 - f) + a[k + NX + 1] * f) * g; }
    function media() { let s = 0; for (let k = 0; k < N; k++) s += w[k]; return s / N; }
    return {
      enche: function (v) { w.fill(v); r.fill(0); }, em: function (x, z) { return le(w, x, z); }, alt: function (x, z) { return le(r, x, z); }, media: media,
      desvio: function () { const m = media(); let s = 0; for (let k = 0; k < N; k++) s += (w[k] - m) * (w[k] - m); return Math.sqrt(s / N); },
      seco: function (lim) { let n = 0; for (let k = 0; k < N; k++) if (w[k] < lim) n++; return n / N; },
      rega: function (x, z, dw) { let s = 0; perto(x, z, 3.4, function (k, p) { s += p; }); if (s > 0) perto(x, z, 3.4, function (k, p) { w[k] += dw * N * p / s; }); },
      // junta cada ponto à média do que está perto da mão, e um pouco à da bandeja toda; abre um sulco e empurra o solo para a frente
      mexe: function (x, z, vx, vz, dt) {
        const v = Math.min(1, Math.hypot(vx, vz) / 34), R = 9.5; let s = 0, m = 0; if (v < 0.03) return; perto(x, z, R, function (k, p) { s += p; m += p * w[k]; }); if (!s) return; m /= s; const a = Math.min(0.9, dt * 9 * v);
        perto(x, z, R, function (k, p, px, pz) { w[k] += (m - w[k]) * a * p; const f = ((px - x) * vx + (pz - z) * vz) / (Math.hypot(vx, vz) * R); r[k] += ((f > 0.25 ? 1.1 : -1.3) * p - r[k] * 0.5) * Math.min(1, dt * 7 * v); }); const g = media(), b = dt * 0.4 * v; for (let k = 0; k < N; k++) w[k] += (g - w[k]) * b;
      },
      assenta: function (dt) { const e = Math.exp(-dt * 0.5); for (let k = 0; k < N; k++) r[k] *= e; }
    };
  }

  function mira(T, sc) { const ray = new T.Raycaster(), pl = new T.Plane(new T.Vector3(0, 1, 0), 0), hp = new T.Vector3(), v2 = new T.Vector2(); return function (d, nd) { pl.constant = -d.centro[2]; ray.setFromCamera(v2.set(nd[0], nd[1]), sc.cam); if (!ray.ray.intersectPlane(pl, hp)) return; const a = d.W / 2 - 3, b = d.D / 2 - 3; d.tx = Math.max(-a, Math.min(a, hp.x - d.centro[0])); d.tz = Math.max(-b, Math.min(b, hp.z - d.centro[1])); }; }

  function gotas(o) {
    const T = o.T, an = o.an, sc = o.sc, aim = mira(T, sc), N = 36, G = []; let d = null, soa = false;
    function monta(cor) { if (!G.length) { const geo = new T.SphereGeometry(0.24, 10, 8), m = new T.MeshPhongMaterial({ transparent: true, opacity: 0.75, shininess: 120 }); for (let i = 0; i < N; i++) { const q = new T.Mesh(geo, m); q.visible = false; q.raycast = function () {}; q.userData.ns = true; q.scale.y = 1.5; sc.root3.add(q); G.push({ m: q, v: 0, q: 0 }); } } G[0].m.material.color.set(cor); }
    // a boca fica sobre o ponto, com o frasco vindo da direita
    function pose(p, dt) { const a = p.on ? 1.78 : 1.3; p.a += (a - p.a) * (1 - Math.exp(-12 * (dt > 0 ? dt : 1 / 60))); const L = p.tool.lip, h = p.centro[2] + 9; sc.setPos(p.tool, p.centro[0] + p.x + Math.sin(p.a) * L, p.centro[1] + p.z, h - Math.cos(p.a) * L); p.tool.g.rotation.set(0, Math.PI, -p.a); }
    function som(on) { if (on === soa) return; soa = on; if (o.sound) o.sound(on ? 'agua' : 'stop', on ? 'corre' : null); }
    function pousa(g, p) { g.m.visible = false; p.caiu(g.q, g.x, g.z); if (an.part) an.part.respingo([p.centro[0] + g.x, p.centro[1] + g.z, p.centro[2]]); }
    function fim() { som(false); const p = d; d = null; G.forEach(function (g) { if (g.m.visible) pousa(g, p); }); o.onGauge(null); o.onFocus(null); o.onEnd(p.tool); if (p.fim) p.fim(); }
    return {
      open: function (c) { monta(c.cor || '#9fd4ee'); o.onFocus(c.focus); d = Object.assign({ x: 0, z: 0, tx: 0, tz: 0, a: 1.3, on: false, ready: false, t: 0, vivo: 0 }, c); const me = d, L = c.tool.lip; an.arcGlide(c.tool, [c.centro[0] + Math.sin(1.3) * L, c.centro[1], c.centro[2] + 9 - Math.cos(1.3) * L], [0, Math.PI, -1.3], 0.5, function () { if (d !== me) return; me.ready = true; if (me.sair) fim(); else o.toast(me.msg.start, 'info'); }, 8); },
      hold: function (on) { if (d) d.on = on; if (!on) som(false); }, aim: function (nd) { if (d && d.ready) aim(d, nd); }, active: function () { return !!d; }, close: function () { if (!d) return; if (!d.ready) d.sair = true; else fim(); }, reset: function () { d = null; soa = false; G.forEach(function (g) { g.m.visible = false; }); },
      tick: function (dt) {
        if (!d || !d.ready || !(dt > 0)) return; const p = d, e = Math.min(1, dt * 9); p.x += (p.tx - p.x) * e; p.z += (p.tz - p.z) * e; pose(p, dt); const noAr = G.reduce(function (s, g) { return s + (g.m.visible ? g.q : 0); }, 0); let resta = p.resta() - noAr;
        if (p.on && p.a > 1.6 && resta > 0.01) { som(true); p.t += dt; const cada = 1 / 30; while (p.t > cada && resta > 1e-4) { p.t -= cada; const g = G.filter(function (k) { return !k.m.visible; })[0]; if (!g) break; g.q = Math.min(resta, p.vazao * cada); resta -= g.q; g.v = 40; g.x = p.x + (Math.random() - 0.5) * 7; g.z = p.z + (Math.random() - 0.5) * 7; g.m.visible = true; g.m.position.set(p.centro[0] + p.x + (g.x - p.x) * 0.25, p.centro[2] + 8.4, p.centro[1] + p.z + (g.z - p.z) * 0.25); g.x0 = g.m.position.x; g.z0 = g.m.position.z; } } else som(false);
        G.forEach(function (g) { if (!g.m.visible) return; g.v += 500 * dt; g.m.position.y -= g.v * dt; const u = Math.min(1, (p.centro[2] + 8.4 - g.m.position.y) / 8.4); g.m.position.x = g.x0 + (p.centro[0] + g.x - g.x0) * u; g.m.position.z = g.z0 + (p.centro[1] + g.z - g.z0) * u; if (u >= 1) pousa(g, p); });
        if (p.resta() <= 0.01) { fim(); return; } o.onGauge(p.gauge());
      }
    };
  }

  function maos(o) {
    const aim = mira(o.T, o.sc); let d = null, soa = false;
    function som(on) { if (on === soa) return; soa = on; if (o.sound) o.sound(on ? 'rub' : 'stop', on ? 'grind' : null); }
    function fim(ok) { som(false); const c = d; d = null; o.onGauge(null); o.onFocus(null); c.fim(ok); }
    function falta() { const s = d.campo.desvio(); return s <= IGUAL ? 1 : Math.max(0, Math.min(0.99, Math.log(d.s0 / s) / Math.log(d.s0 / IGUAL))); }
    return {
      open: function (c) { o.onFocus(c.focus); d = Object.assign({ x: 0, z: 0, tx: 0, tz: 0, on: false, u: 0 }, c); d.s0 = Math.max(0.03, c.campo.desvio()); o.toast(c.msg.start, 'info'); },
      hold: function (on) { if (d) { d.on = on; if (on) { d.x = d.tx; d.z = d.tz; } } if (!on) som(false); }, aim: function (nd) { if (d) aim(d, nd); }, active: function () { return !!d; }, close: function () { if (d) fim(false); }, reset: function () { d = null; soa = false; },
      tick: function (dt) {
        if (!d || !(dt > 0)) return; const c = d, x0 = c.x, z0 = c.z, e = Math.min(1, dt * 12); c.x += (c.tx - c.x) * e; c.z += (c.tz - c.z) * e; const vx = (c.x - x0) / dt, vz = (c.z - z0) / dt, v = Math.hypot(vx, vz); c.campo.assenta(dt);
        if (c.on && v > 1) { som(true); c.campo.mexe(c.x, c.z, vx, vz, dt); c.u = falta(); if (o.an.part && Math.random() < 0.12) o.an.part.poeira([c.centro[0] + c.x, c.centro[1] + c.z, c.centro[2] + 1], (o.sc.grM || {}).color); } else som(false); c.anda(c.u);
        if (c.u >= 1) { fim(true); return; } o.onGauge({ t: c.u < 0.45 ? 'Ainda há solo seco' : c.u < 0.85 ? 'Ainda há manchas' : 'Quase de uma cor só', label: 'Segure e revolva a bandeja toda', k: c.u });
      }
    };
  }
  root.EduSolosMistura = { campo: campo, gotas: gotas, maos: maos, IGUAL: IGUAL };
})(this);
