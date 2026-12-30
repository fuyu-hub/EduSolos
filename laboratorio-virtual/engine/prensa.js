// Prensa com motor, igual em todo ensaio que carrega um corpo de prova com velocidade constante (ISC, e depois os outros).
//   motor(o)   sessão. o = { onFocus, onVista(pose), onGauge, sound, toast }
//   open({ focus, de, ate, vel (por segundo), paradas: [valores], anda(p, parado), leu(i), pausa(i): { t (segundos), zoom: pose }, gauge(p, parado), fim(ok) })
// O motor vai de um valor ao outro sozinho, começa e termina macio e para em cada leitura. Sair no meio só pausa: quem chama guarda onde parou.
(function (root) {
  'use strict';
  function motor(o) {
    let d = null;
    function fim(ok) { const c = d; d = null; if (o.sound) o.sound('desliga', 'motor'); o.onGauge(null); o.onFocus(null); c.fim(ok); }
    return {
      open: function (c) { o.onFocus(c.focus); d = Object.assign({ p: c.de, v: 0, pausado: 0, espera: 0.7, i: 0, paradas: [] }, c); while (d.i < d.paradas.length && d.paradas[d.i] <= c.de + 1e-6) d.i++; if (o.sound) o.sound('liga', 'motor'); if (c.start) o.toast(c.start, 'info'); },
      sozinho: true, active: function () { return !!d; }, hold: function () {}, close: function () { if (d) fim(false); }, reset: function () { d = null; },
      tick: function (dt) {
        if (!d || !(dt > 0)) return; const c = d;
        if (c.espera > 0) { c.espera -= dt; o.onGauge(c.gauge(c.p, false)); return; }
        if (c.pausado > 0) { c.pausado -= dt; if (c.pausado <= 0) { c.v = 0; if (c.zoom) { c.zoom = null; o.onVista(c.focus); c.espera = 0.35; } if (c.p >= c.ate - 1e-6) { fim(true); return; } } else { c.anda(c.p, true); o.onGauge(c.gauge(c.p, true)); return; } }
        const alvo = c.i < c.paradas.length ? c.paradas[c.i] : c.ate; c.v = Math.min(c.vel, c.v + c.vel * dt * 4); const v = c.macio ? Math.min(c.v, Math.max(c.vel * 0.07, (c.ate - c.p) * 1.8)) : c.v; c.p = Math.min(alvo, c.p + v * dt); const chegou = c.p >= alvo - 1e-9; c.anda(c.p, chegou && c.i < c.paradas.length);
        if (chegou && c.i < c.paradas.length) { const q = c.pausa(c.i); c.leu(c.i); c.i++; c.pausado = q.t; if (q.zoom) { c.zoom = q.zoom; o.onVista(q.zoom); } if (o.sound) o.sound('beep'); } else if (chegou) { fim(true); return; }
        o.onGauge(c.gauge(c.p, c.pausado > 0));
      }
    };
  }
  root.EduSolosPrensa = { motor: motor };
})(this);
