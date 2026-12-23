// Ensaio 3, regras: a espátula dentro do pote ou da frigideira e o gesto de mexer.
(function (root) {
  'use strict';
  root.EduSolosUmiEspatula = function (x) {
    const { T3, sc, IT, S, an, bal, cb } = x;

    // ================================================= espátula, usada como a mão de gral: vai para dentro do
    // recipiente e fica lá; segurar o clique nela (ou no recipiente) mexe em círculos
    const ESP = { pote: { t: 0.68, y: 1.6, r0: 1.4, r1: 2.7 }, frig: { t: 0.50, y: 1.4, r0: 2.4, r1: 5.4 } };
    // o cabo fica virado para a pessoa (com um leve balanço) e só a ponta anda em círculos no solo
    function handleAng(c) {
      const w = c.g.getWorldPosition(new T3.Vector3()), q = c.g.getWorldQuaternion(new T3.Quaternion()).invert();
      const d = new T3.Vector3(sc.cam.position.x - w.x, 0, sc.cam.position.z - w.z);
      if (d.length() < 12) d.set(0, 0, 1);
      d.normalize().applyQuaternion(q);
      return Math.atan2(-d.z, d.x) + 0.9;   // o cabo sai para a direita da pessoa, sem cobrir o solo
    }
    // ang: para onde o cabo aponta; alvo: para onde vai virando
    // mexer: a velocidade e o raio crescem e caem aos poucos, sem salto ao apertar ou soltar o clique
    const giro = { phi: 0.6, rr: 0, w: 0, indo: false, ang: -Math.PI / 2, alvo: -Math.PI / 2 };
    function tickEsp(dt) {
      const c = IT.esp.inC;
      if (!c || giro.indo) return;
      const on = S.stir === c, E = ESP[c], alvo = on ? E.r0 + (E.r1 - E.r0) * (0.6 + 0.4 * Math.sin(giro.phi * 0.31)) : E.r0;
      const da = Math.atan2(Math.sin(giro.alvo - giro.ang), Math.cos(giro.alvo - giro.ang));
      giro.w += ((on ? 5.2 : 0) - giro.w) * Math.min(1, dt * 5);
      if (!on && giro.w < 0.02 && Math.abs(giro.rr - alvo) < 0.02) return;
      giro.phi += giro.w * dt; giro.rr += (alvo - giro.rr) * Math.min(1, dt * 4); giro.ang += da * Math.min(1, dt * 5);
      espPose(c, giro.phi, giro.rr);
    }
    function espPose(cont, phi, rr) {
      const e = IT.esp, c = ESP[cont], L = 6.3;
      const tipX = rr * Math.cos(phi), tipZ = rr * Math.sin(phi), tipY = c.y + Math.sin(phi * 2) * 0.35;
      const tilt = c.t + Math.sin(phi * 2) * 0.1, ang = giro.ang + Math.sin(phi) * 0.22, twist = Math.cos(phi) * 0.3;
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      e.g.position.set(tipX + L * ct * Math.cos(ang), tipY + L * st - 0.4 * ct, tipZ - L * ct * Math.sin(ang));
      e.g.rotation.set(0, ang, tilt); e.g.rotateX(twist);
    }
    function putEsp(e, cont, done) {
      const c = IT[cont], p = sc.posOf(c), p0 = sc.posOf(e), q0 = e.g.quaternion.clone();
      const y0 = an.yawTo(p0, p) + Math.PI;   // o cabo (+x da peça) aponta para a mão
      giro.indo = true;
      // chega por cima, com a ponta para baixo, e só então desce
      an.seq([[0.42, function (u) { an.carry(e, p0, q0, [p[0] + 5.5 * Math.cos(y0), p[1] - 5.5 * Math.sin(y0), p[2] + c.lip + 7], y0, 0.85, an.sm(u), 6); }]], function () {
        c.g.attach(e.g); e.inC = cont; giro.ang = giro.alvo = handleAng(c); giro.phi = 0.6; giro.w = 0; giro.rr = ESP[cont].r0;
        // desce até o solo sem salto
        const a0 = e.g.position.clone(), b0 = e.g.quaternion.clone();
        espPose(cont, 0.6, ESP[cont].r0);
        const a1 = e.g.position.clone(), b1 = e.g.quaternion.clone();
        e.g.position.copy(a0); e.g.quaternion.copy(b0);
        an.anim(0.36, function (u) { const k = an.sm(u); e.g.position.lerpVectors(a0, a1, k); e.g.quaternion.copy(b0).slerp(b1, k); }, function () {
          giro.indo = false;
          x.paintBal();
          if (x.onBal(c)) bal.start(c.on, c);
          if (cb.sound) cb.sound('put', 'concha');
          if (done) done();
        });
      });
    }

    // ================================================= álcool
    function stir(tg, on) { S.stir = on ? tg : null; }
    // segurar o clique sem nada na mão, na espátula ou no recipiente onde ela está: mexer em círculos
    function contOf(tg) { return tg === 'esp' ? IT.esp.inC : (tg === 'pote' || tg === 'frig') && IT.esp.inC === tg ? tg : null; }
    function holdKind(tg) {
      const c = contOf(tg);
      if (c && x.hasSoil(IT[c])) return { k: 'mexer', c: c, dur: 9999, label: '' };
      return null;
    }
    function holdStep(tg, hk, dt, t) {
      if (hk.k !== 'mexer') return;
      if (S.stir !== hk.c) giro.alvo = handleAng(IT[hk.c]);
      stir(hk.c, true);
    }
    function holdEnd(tg, hk) { if (hk.k === 'mexer') stir(null, false); }

    return { handleAng: handleAng, giro: giro, tickEsp: tickEsp, putEsp: putEsp, stir: stir, holdKind: holdKind, holdStep: holdStep, holdEnd: holdEnd };
  };
})(this);
