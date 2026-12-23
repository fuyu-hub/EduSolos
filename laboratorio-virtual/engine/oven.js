// Motor dos ensaios do EduSolos: a estufa de secagem, igual em todo ensaio que seca solo.
//   scene(L, { x, vagas, accepts, em })   monta a estufa na bancada (canto esquerdo em x) com a porta e os botões;
//                                     em = SYS.lugar(...) põe tudo em outra bancada, virada para onde for
//   rules({ an, sc, S, toast })       porta, temperatura, visor e o que a estufa faz com o que está dentro
//   hooks(sh)                         clique na porta e nos botões, para a casca
// S guarda estSP (temperatura marcada) e estT; a estufa só seca com a porta fechada.
(function (root) {
  'use strict';
  const LABEL = { mais: 'Aumentar a temperatura', menos: 'Diminuir a temperatura' }, ABERTA = -1.45;

  function scene(L, o) {
    const T = L.T, MT = L.MT, P = L.P, Z = L.Z, g = new T.Group(), BTN = [], em = o.em; L.root3.add(g);
    const EX = o.x, EW = 46, ED = 40, EH = 46, EY = 2;
    function button(mesh, st, k, pick) { const b = { m: mesh, st: st, k: k, mat: mesh.material, pick: pick || mesh }; b.pick.userData.btn = b; BTN.push(b); return b; }
    const e = root.EduSolosModels.termicos.estufa({ T: T, M: L.M, MT: MT, Z: Z, K: L.K, bx: P.bx, cyl: P.cyl, plane: P.plane, label: P.label, button: button }, g, { EX: EX, EW: EW, ED: ED, EH: EH, EY: EY });
    if (em) em.poe(g);
    function pt(p) { return em ? em.ponto(p) : p; }
    const est = L.station('est', g, (o.vagas || e.ESL).map(pt), { name: 'Estufa', accepts: o.accepts, open: false, ang: 0,
      info: 'Estufa com controle de temperatura. Para solos comuns, 105 °C a 110 °C, de 16 h a 24 h. Clique nela para abrir; os botões − e + do painel mudam a temperatura.' });
    L.station('porta', e.door, [], { name: 'Porta da estufa', info: 'A estufa só seca com a porta fechada.' });
    return { est: est, door: e.door, estTex: e.estTex, BTN: BTN, topo: Z + EH + 6.2, prateleiras: e.SHELVES,
      btnHi: new T.MeshLambertMaterial({ color: MT.col('#ffc83d'), emissive: MT.col('#5a4300') }),
      foco: { eye: pt([EX + EW / 2, 108, Z + 30]), at: pt([EX + EW / 2, 18, Z + 26]) } };
  }

  function rules(o) {
    const an = o.an, sc = o.sc, S = o.S, E = sc.estufa, est = E.est;
    let mostra = 0, pisca = 0;
    function visor(t) { sc.redraw(E.estTex, t); }
    function naFaixa() { return S.estSP >= 105 && S.estSP <= 110; }
    function avisa() { if (!naFaixa()) o.toast('Estufa a ' + Math.round(S.estSP) + ' °C — ajuste para 105–110 °C (+ / −).'); }
    // o visor mostra a temperatura escolhida, piscando, e depois volta à de dentro
    function adjust(d) { S.estT = S.estSP = Math.max(30, Math.min(250, Math.round(S.estSP + d))); mostra = 1.2; pisca = 0; visor(String(S.estSP)); }
    function setDoor(open, done) {
      if (est.open === open) { if (done) done(); return; }
      const a0 = est.ang, a1 = open ? ABERTA : 0; est.open = open;
      an.anim(0.75, function (k) { est.ang = an.lerp(a0, a1, an.sm(k)); E.door.rotation.y = est.ang; }, done);
    }
    function tick(dt) {
      if (mostra <= 0) return;
      mostra -= dt; pisca += dt;
      visor(mostra <= 0 ? String(Math.round(S.estT)) : pisca % 0.5 < 0.32 ? String(S.estSP) : '   ');
    }
    // dh horas para um lote c: { estH, estOk, estLow, estHigh } e a umidade w, que cai conforme a temperatura
    function seca(c, w, dh) {
      const Tm = S.estT = S.estSP;
      c.estH += dh;
      if (Tm >= 103 && Tm <= 112) c.estOk += dh; else if (Tm < 100) c.estLow += dh; else if (Tm > 115) c.estHigh += dh;
      const tt = Tm >= 100 ? 2.5 : 2.5 * 80 / Math.max(5, Tm - 25), wr = Tm >= 100 ? 0 : 0.02 * (105 - Tm) / 80;   // mais fria, seca devagar e guarda água
      return Math.max(0, wr + (w - wr) * Math.exp(-dh / tt));
    }
    function reset() { est.open = false; est.ang = 0; E.door.rotation.y = 0; mostra = 0; visor(String(Math.round(S.estT))); }
    return { adjust: adjust, setDoor: setDoor, tick: tick, seca: seca, avisa: avisa, naFaixa: naFaixa, reset: reset };
  }

  // sh.rules precisa de estAdjust(d) e setDoor(abre). Cada gancho devolve true (ou o rótulo) quando era com a estufa
  function hooks(sh) {
    const E = sh.sc.estufa;
    let aperta = null, aceso = null;
    function btnAt(nd) {
      const hs = sh.io.cast(nd[0], nd[1], E.BTN.map(function (b) { return b.pick; }), 240);
      let n = hs.length ? hs[0].object : null;
      while (n && !n.userData.btn) n = n.parent;
      return n ? n.userData.btn : null;
    }
    function light(b) { if (aceso === b) return; if (aceso) aceso.m.material = aceso.mat; aceso = b; if (b) b.m.material = E.btnHi; }
    function door() { sh.rules.setDoor(!E.est.open); sh.sound('porta'); return true; }
    function rotulo() { return E.est.open ? 'Fechar a estufa' : 'Abrir a estufa'; }
    // com algo na mão, a porta fechada abre; aberta, só a própria porta fecha
    function comPeca(tg) { return tg === 'porta' || (tg === 'est' && !E.est.open); }
    return {
      press: function (tg, sx, sy) {
        const b = btnAt([sx, sy]);
        if (b) { const d = b.k === 'mais' ? 1 : -1; sh.sound('beep'); sh.rules.estAdjust(d); aperta = { d: d, t: 0, n: 0 }; return true; }
        return tg === 'est' || tg === 'porta' ? door() : false;
      },
      use: function (tg) { return comPeca(tg) ? door() : false; },
      useLabel: function (tg) { return comPeca(tg) ? { label: rotulo(), go: true } : null; },
      label: function (tg) { return tg === 'est' || tg === 'porta' ? rotulo() : null; },
      hover: function (tg, live, nd) { const b = live && !sh.held() ? btnAt(nd) : null; light(b); return b ? { kind: 'hit', text: LABEL[b.k] + ' (' + Math.round(sh.rules.getState().estSP) + ' °C)' } : null; },
      release: function () { aperta = null; },
      frame: function (dt) { if (!aperta) return; aperta.t += dt; if (aperta.t > 0.45) for (aperta.n += dt; aperta.n > 0.07; aperta.n -= 0.07) sh.rules.estAdjust(aperta.d); },
      focus: function (tg) { return tg === 'est' || tg === 'porta' ? door() : false; },
      reset: function () { aperta = null; light(null); }
    };
  }
  root.EduSolosOven = { scene: scene, rules: rules, hooks: hooks };
})(this);
