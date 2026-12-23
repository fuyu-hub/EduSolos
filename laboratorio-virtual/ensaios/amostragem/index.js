// Ensaio 1 do EduSolos, Amostragem e preparação.
// O que é comum a todos os ensaios está em engine/assay-shell.js; aqui, a estufa (porta e botões), o dessecador,
// destorroar no almofariz e peneirar na mão.
(function (root) {
  'use strict';
  const BTN_TXT = { mais: 'Aumentar a temperatura', menos: 'Diminuir a temperatura' };

  root.EduSolosEnsaioAmo = function (o) {
    const T = o.T;
    let sh = null, btnHold = null, btnLit = null, giro = 0;
    const _off = new T.Vector3(), _q = new T.Quaternion(), _e = new T.Euler(0, 0, 0, 'YXZ');
    function inSlot(sid) { return sh.sc.CAPS.filter(function (c) { return c.slot && c.slot[0] === sid; }); }

    // ---- estufa: a porta abre e fecha no clique; os botões + e − mudam a temperatura
    function door(open) {
      const want = open == null ? !sh.sc.ST_EST.open : open;
      if (want === sh.sc.ST_EST.open) return;
      sh.rules.setDoor(want); sh.sound('porta');
    }
    function btnAt(nd) {
      const hs = sh.io.cast(nd[0], nd[1], sh.sc.BTN.map(function (b) { return b.pick; }), 240);
      let n = hs.length ? hs[0].object : null;
      while (n && !n.userData.btn) n = n.parent;
      return n ? n.userData.btn : null;
    }
    function light(b) {
      if (btnLit === b) return;
      if (btnLit) btnLit.m.material = btnLit.mat;
      btnLit = b;
      if (b) b.m.material = sh.sc.btnHi;
    }
    // quantos por cento do solo já foi: a leitura ao lado da mira enquanto se segura o clique
    function progresso(k, label) { sh.hud.setGauge(root.EduSolosSystems.dose(k, 0.995, 2, Math.round(k * 100) + ' %', label)); }

    return root.EduSolosShell.create(o, {
      id: 'amo', short: 'Ensaio 1', title: 'Ensaio 1 · Amostragem e preparação',
      enterText: 'Preparando a bancada de preparação da amostra…',
      keys: [['Segurar', 'Destorroar / peneirar']],
      coffee: { gx: -48, gy: 492, px: -24, py: 476 },
      wideCad: false, freeCad: true, leaveOnPick: true,
      scene: root.EduSolosAmoScene, notebook: root.EduSolosAmoNotebook,
      rules: function (s, cb) { sh = s; return root.EduSolosAmoRules(s.sc, s.an, s.hud, cb); },
      hand: { kind: 'capsula', max: 3 },
      // a mão de gral dentro do almofariz; a cápsula atrás do vidro do dessecador ou dentro da estufa aberta
      inside: function (id, held) {
        const IT = sh.sc.IT;
        if (id === 'almofariz' && !held && (IT.maoB.inMor || IT.maoP.inMor)) return { ids: [IT.maoB.inMor ? 'maoB' : 'maoP'], near: 8.5 };
        if (held && (held.kind === 'capsula' || held.cap)) return null;   // com uma cápsula na mão, vale o equipamento
        if (id === 'des' || (id === 'est' && sh.sc.ST_EST.open)) return { ids: inSlot(id).map(function (c) { return c.id; }) };
        return null;
      },
      // mirar numa cápsula que já está na estufa (ou no dessecador, com o pegador) é mirar no equipamento
      redirect: function (tg, held) {
        const t = sh.sc.IT[tg], sid = t && t.kind === 'capsula' && t.slot && t.slot[0];
        return (sid === 'des' && held.cap) || (sid === 'est' && held.kind === 'capsula') ? sid : tg;
      },
      label: function (tg, it, st) {
        if (tg === 'est' || tg === 'porta') return sh.sc.ST_EST.open ? 'Fechar a estufa' : 'Abrir a estufa';
        if (!it) return null;
        if (it.kind === 'mao' && it.inMor) return 'Mão de gral · segure para destorroar · clique para pegar';
        if (it.kind === 'tampa' && it.onS) return 'Retirar a tampa da peneira';
        if (it.kind === 'sieve' && it.onF) return it.tampa ? 'Retire a tampa antes, ou pegue o conjunto pelo fundo' : 'Separar a peneira do fundo';
        if (it.kind === 'fundo' && it.sieve) return it.sieve.un ? 'Pegar o conjunto (segure o clique para peneirar)' : 'Pegar o conjunto de peneiramento';
        return it.slot && it.slot[0] === 'des' ? 'Tirar as cápsulas do dessecador' : null;
      },
      gestures: {
        destorroar: {
          start: function () { giro = 0; sh.sound('rub', 'grind'); },
          step: function (dt, h) {
            const m = sh.sc.IT[h.tg], ox = m.gx || 0, oy = m.gy || 0, lt = sh.sc.IT.almofariz.lot;
            giro += dt * 7;
            const nx = Math.cos(giro) * 3.4, ny = Math.sin(giro) * 3.4;
            sh.rules.pestlePose(m, nx, ny); sh.rules.grind(m, Math.hypot(nx - ox, ny - oy));
            if (lt) progresso(lt.br, 'Solo destorroado');
          },
          end: function () { sh.hud.setGauge(null); }
        },
        peneirar: {
          pose: true,
          start: function (h) { giro = 0; h.m0 = sh.held().sieve.un.md; sh.sound('rub', 'peneira'); },
          step: function (dt, h) {
            const f = sh.held(), cam = sh.sc.cam;
            giro += dt * 11.5;
            cam.updateMatrixWorld();
            // fundo, peneira e tampa juntos, em círculos na frente da câmera
            f.g.position.lerp(_off.set(6 + Math.cos(giro) * 5.2, -14 + Math.sin(giro * 2) * 1.1, -40 + Math.sin(giro) * 3.2).applyMatrix4(cam.matrixWorld), 0.45);
            const yaw = _e.setFromQuaternion(cam.quaternion, 'YXZ').y;
            f.g.quaternion.slerp(_q.setFromEuler(_e.set(0.12 + Math.sin(giro) * 0.08, yaw + Math.sin(giro * 0.5) * 0.15, Math.cos(giro) * 0.12, 'YXZ')), 0.45);
            sh.rules.shake(f.sieve, dt * 22);
            const un = f.sieve.un;
            if (un) { progresso(1 - un.md / h.m0, 'Solo peneirado'); return; }
            sh.hud.setGauge(null);
            sh.hud.toast('Peneiramento concluído. Pouse o conjunto na bancada e separe a peneira.', 'ok');
            return 'fim';
          },
          end: function () { sh.hud.setGauge(null); }
        }
      },
      on: {
        pickUp: function (it) { sh.rules.lift(it); },
        land: function (it) { sh.rules.land(it); },
        // do dessecador vêm todas as já frias que cabem na mão, a clicada primeiro; da estufa, uma por vez
        grab: function (it) {
          if (!it.slot || it.slot[0] !== 'des' || sh.rules.quente(it)) return false;
          const list = [it].concat(inSlot('des').filter(function (c) { return c !== it && !sh.rules.quente(c); })).slice(0, Math.max(1, 3 - sh.hand().length));
          sh.rules.takeManyFromDes(list, function () { list.forEach(sh.pickUp); });
          return true;
        },
        // a porta abre e fecha também com algo na mão
        use: function (tg, it) {
          const op = sh.sc.ST_EST.open;
          if (tg === 'porta' || (tg === 'est' && !op)) { door(); return true; }
          const n = sh.hand().length;
          if (it.kind !== 'capsula' || tg !== 'des' || n < 2) return false;
          const vagas = sh.sc.ST.des.slots.filter(function (s) { return !s.it; }).length;
          const list = sh.hand().filter(function (c) { return c.M1 != null && c.estH > 0.1; }).slice(0, vagas);
          if (!list.length) return false;
          sh.hand().forEach(function () { sh.nextHeld(); });
          sh.rules.putInDesMany(list); sh.sound('vidro');
          return true;
        },
        useLabel: function (tg) { const op = sh.sc.ST_EST.open; return tg === 'porta' || (tg === 'est' && !op) ? { label: op ? 'Fechar a estufa' : 'Abrir a estufa', go: true } : null; },
        sendHome: function (it, done) {
          if (it.kind === 'pegador') {
            if (it.cap) sh.rules.guardaPeg(it, sh.homeSpot(it.cap), done); else sh.an.glide(it, it.home0.slice(0, 3), it.restRot, 0.4, done);
            return true;
          }
          const h = it.home0, slot = h[3] != null && !sh.sc.ST[h[3]].slots[h[4]].it ? [h[3], h[4]] : null, rot = it.restRot || [0, 0, 0];
          const p = slot ? h.slice(0, 3) : sh.homeSpot(it);
          sh.rules.returnHome(it, { p: p, slot: slot, rot: rot }, done);
          return true;
        },
        press: function (tg, sx, sy) {
          const b = btnAt([sx, sy]);
          if (b) { const d = b.k === 'mais' ? 1 : -1; sh.sound('beep'); sh.rules.estAdjust(d); btnHold = { d: d, t: 0, n: 0 }; return true; }
          if (tg === 'est' || tg === 'porta') { door(); return true; }
          const it = sh.sc.IT[tg];
          if (it && it.kind === 'sieve' && it.onF && it.tampa) { sh.hud.toast('Retire a tampa antes, ou clique no fundo para pegar o conjunto.', 'info'); return true; }
          return false;
        },
        hover: function (tg, live, nd) {
          const b = live && !sh.held() ? btnAt(nd) : null;
          light(b);
          return b ? { kind: 'hit', text: BTN_TXT[b.k] + ' (' + Math.round(sh.rules.getState().estSP) + ' °C)' } : null;
        },
        release: function () { btnHold = null; },
        frame: function (dt) {
          if (!btnHold) return;
          btnHold.t += dt;
          if (btnHold.t > 0.45) for (btnHold.n += dt; btnHold.n > 0.07; btnHold.n -= 0.07) sh.rules.estAdjust(btnHold.d);
        },
        focus: function (tg) { if (tg !== 'est' && tg !== 'porta') return false; door(); return true; },
        q: function (tg) {
          const m = sh.sc.IT[tg];
          if (!m || m.kind !== 'mao' || !m.inMor) return false;
          sh.pickUp(m); sh.putBack();
          return true;
        },
        reset: function () { btnHold = null; light(null); sh.sc.CAPS.forEach(function (c) { c.g.visible = true; }); }
      }
    });
  };
})(this);
