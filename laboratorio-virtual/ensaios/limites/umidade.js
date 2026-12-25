// Ensaio 5, regras: a umidade de cada ponto. A bandeja, a estufa e o dessecador vêm de engine/capsulas.js; aqui ficam as contas.
(function (root) {
  'use strict';
  root.EduSolosLimUmidade = function (x) {
    const CAPS = x.sc.CAPS, C = root.EduSolosCapsulas.rules(x, { m: 11, wMax: x.LL * 1.08, solta: function (h, esp) { if (esp) { x.carrega(null); x.regrab(h); } else x.someBola(); }, confere: function () { x.confere(); } }), wCap = C.wCap;
    function resultados() {
      const de = function (l) { return CAPS.filter(function (c) { return c.de === l && wCap(c) != null; }); }, r = { ll: de('LL'), lp: de('LP'), LL: null, LP: null, IP: null, reta: null, bons: [] };
      if (r.ll.length >= 2) {
        const X = r.ll.map(function (c) { return Math.log(c.N); }), Y = r.ll.map(wCap), n = X.length, mx = X.reduce(function (a, b) { return a + b; }) / n, my = Y.reduce(function (a, b) { return a + b; }) / n;
        const sxx = X.reduce(function (a, v) { return a + (v - mx) * (v - mx); }, 0), b = sxx > 1e-6 ? X.reduce(function (a, v, i) { return a + (v - mx) * (Y[i] - my); }, 0) / sxx : 0;
        r.reta = function (N) { return my + b * (Math.log(N) - mx); }; if (n >= 5) r.LL = Math.round(r.reta(25) * 100);
      }
      // LP: o maior grupo de ao menos três valores a até 5 % da média dele
      let g = r.lp.slice();
      while (g.length >= 3) {
        const m = g.reduce(function (a, c) { return a + wCap(c); }, 0) / g.length, pior = g.slice().sort(function (a, c) { return Math.abs(wCap(c) - m) - Math.abs(wCap(a) - m); })[0];
        if (Math.abs(wCap(pior) - m) <= 0.05 * m) { r.bons = g; r.LP = Math.round(m * 100); break; }
        g = g.filter(function (c) { return c !== pior; });
      }
      if (r.LL != null && r.LP != null) r.IP = r.LL - r.LP;
      return r;
    }

    return Object.assign(C, { resultados: resultados });
  };
})(this);
