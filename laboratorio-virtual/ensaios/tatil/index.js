// Ensaio 2 do EduSolos, Identificação tátil-visual.
// O que é comum a todos os ensaios está em engine/assay-shell.js; aqui, o que se faz com a mão: esfregar o punhado
// (vista ampliada em lupa.js), apertar o torrão e agitar a proveta.
(function (root) {
  'use strict';
  root.EduSolosEnsaioTat = function (o) {
    const T = o.T;
    let sh = null, LUPA = null, rubDx = 0, rubLast = 0, glowOn = null;
    const _o = new T.Vector3(), _q = new T.Quaternion(), _e = new T.Euler(0, 0, 0, 'YXZ'), _up = new T.Vector3();

    // a proveta tampada na frente da câmera: gira em torno do meio até ficar de ponta-cabeça e volta
    function shakePose(it, t) {
      _e.setFromQuaternion(sh.sc.cam.quaternion, 'YXZ');
      _q.setFromEuler(_e.set(0.04, _e.y, Math.PI * (1 - Math.cos(t * 4.5)) / 2, 'YXZ'));
      it.g.quaternion.slerp(_q, 0.5);
      _o.set(-Math.sin(t * 4.5) * 4.2, 2.5 + Math.sin(t * 9) * 3.5, -39).applyMatrix4(sh.sc.cam.matrixWorld);
      _up.set(0, 17, 0).applyQuaternion(it.g.quaternion);   // a base é o pivô: desconta meia altura
      it.g.position.lerp(_o.sub(_up), 0.5);
    }
    // torrão na mira: brilho no próprio material
    function glow(tg) {
      const st = tg && tg.indexOf('tor:') === 0 ? sh.sc.ST[tg] : null, t = st && !sh.held() ? st.tor : null;
      if (glowOn === t) return;
      if (glowOn) glowOn.glow.visible = false;
      glowOn = t;
      if (t && !t.broken) t.glow.visible = true;
    }
    function take(tg) { const it = sh.rules.pickTor(tg); if (it) sh.pickUp(it); return !!it; }

    return root.EduSolosShell.create(o, {
      id: 'tat', short: 'Ensaio 2', title: 'Ensaio 2 · Identificação tátil-visual',
      enterText: 'Preparando a bancada da identificação tátil-visual…',
      keys: [['Segurar', 'Esfregar / apertar / molhar / sacudir']],
      coffee: { gx: 354, gy: 58, px: 372, py: 68 },
      scene: root.EduSolosTatScene, notebook: root.EduSolosTatNotebook,
      rules: function (s, cb) {
        sh = s;
        LUPA = root.EduSolosTatLupa({ doc: document, parent: s.hud.ui, onSlip: function () { if (s.SND) s.SND.hit('torrao'); } });
        return root.EduSolosTatRules(s.sc, s.an, s.hud, cb);
      },
      // o raio bateu na borda do potinho: vale o torrão que está atrás dela
      inside: function (id, held) { return !held && id.indexOf('pot:') === 0 ? { ids: Object.keys(sh.sc.ST).filter(function (k) { return k.indexOf('tor:' + id.slice(4)) === 0; }) } : null; },
      label: function (tg, it, st) {
        if (tg.indexOf('band:') === 0) return 'Amostra ' + st.letter + ' · clique para pegar um punhado';
        if (tg.indexOf('pot:') === 0) return 'Pote ' + st.letter + ' · clique para testar';
        return tg.indexOf('tor:') === 0 ? 'Torrão seco da amostra ' + st.letter + ' · clique para pegar' : null;
      },
      gestures: {
        sacudir: {
          pose: true,
          start: function () { if (sh.SND) sh.SND.rub('suave'); },
          step: function (dt, h) {
            const it = sh.held();
            _e.setFromQuaternion(sh.sc.cam.quaternion, 'YXZ');
            // de frente para a pessoa, indo e voltando de lado: dá para ver a água na superfície
            const w = Math.sin(h.t * 17);
            it.g.quaternion.slerp(_q.setFromEuler(_e.set(0.72, _e.y, w * 0.07, 'YXZ')), 0.35);
            it.g.position.lerp(_o.set(w * 3, -9 + Math.abs(w) * 0.5, -42).applyMatrix4(sh.sc.cam.matrixWorld), 0.4);
            sh.hud.setGauge(sh.rules.sacudir(dt));
          },
          end: function () { sh.hud.setGauge(null); }
        },
        agitar: {
          pose: true,
          start: function () { sh.rules.shakeStart(sh.held()); if (sh.SND) sh.SND.agua(1.2, 'agitar'); },
          step: function (dt, h) { shakePose(sh.held(), h.t); },
          end: function (h) { sh.rules.shakeEnd(sh.held(), h.t - 0.2); }
        },
        apertar: {
          start: function () { if (sh.SND) sh.SND.rub('suave'); },
          step: function (dt, h) {
            const it = sh.held(), r = sh.rules.squeeze(it, dt, h.u, h.t);
            sh.hud.setGauge({ t: h.u < 0.34 ? 'Leve' : h.u < 0.7 ? 'Média' : 'Forte', label: 'Força dos dedos', k: h.u, z: '' });
            if (!r) return;
            sh.hud.setGauge(null); sh.setHeld(null);
            if (sh.SND) { if (r === 'broke') sh.SND.crack('tor'); else sh.SND.hit('torrao'); }
            if (r === 'resist') sh.rules.returnTor(it, function () { sh.sound('put', 'torrao'); });
            return 'fim';
          },
          end: function () { sh.hud.setGauge(null); sh.rules.squeezeEnd(sh.held()); }
        },
        esfregar: {
          move: function (dx) { rubDx += Math.max(-80, Math.min(80, dx)); },
          start: function () {
            const it = sh.held(), id = sh.rules.getState().slots[it.letter], s = sh.soils.filter(function (q) { return q.id === id; })[0];
            LUPA.open(id, s.cor, it.letter); sh.rules.rubOpen(it);
            rubDx = 0; rubLast = sh.cursor()[0]; sh.fps.state.paused = true;
            if (sh.SND) sh.SND.rub(sh.rules.PROPS[id].som);
          },
          step: function (dt, h) {
            if (!sh.fps.state.locked) { const x = sh.cursor()[0]; rubDx = x - rubLast; rubLast = x; }
            LUPA.step(dt, rubDx); rubDx = 0;
            if (h.u >= 1 && !h.done) { h.done = true; sh.rules.rubDone(sh.held()); }
          },
          end: function (h) {
            LUPA.close(); sh.fps.state.paused = false;
            if (!h.done) sh.hud.toast('Esfregue um pouco mais: segure o clique e mova o mouse para os lados.');
          }
        }
      },
      on: {
        press: function (tg) {
          if (!tg) return false;
          if (tg.indexOf('tor:') === 0) { take(tg); return true; }
          if (tg.indexOf('band:') === 0) {
            const k = sh.sc.ST[tg].letter;
            sh.pickUp(sh.rules.pickPun(k)); sh.sound('solo', sh.rules.getState().slots[k]);
            return true;
          }
          if (tg.indexOf('pot:') === 0) {
            const k = sh.sc.ST[tg].letter, pot = sh.sc.POTS.filter(function (q) { return q.k === k; })[0];
            const t = pot && pot.tors.filter(function (q) { return !q.broken && q.m.visible; })[0];
            return !!t && take('tor:' + k + ':' + t.j);
          }
          return false;
        },
        sendHome: function (it, done) { return sh.rules.putBack(it, done); },
        hover: function (tg) { glow(tg); return null; },
        reset: function () {
          LUPA.close(); glow(null);
          Object.keys(sh.sc.IT).forEach(function (k) { const m = sh.sc.IT[k].mesh; if (m) { m.position.set(0, 0, 0); m.scale.setScalar(1); } });
        },
        close: function () { LUPA.close(); }
      }
    });
  };
})(this);
