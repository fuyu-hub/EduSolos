// Ensaio 2 do EduSolos, Identificação tátil-visual: o orquestrador em primeira pessoa (WASD + mira).
// Usa o motor (engine/) e os arquivos deste ensaio (scene.js, rules.js, notebook.js), como o ensaio 1.
// Clique curto: pega, usa ou observa (na bacia, pega um punhado; no torrão, leva o torrão à mão). Segurar o
// clique com algo na mão: esfrega o punhado (vista ampliada, lupa.js), aperta o torrão ou agita a proveta.
// Segurar o clique na bacia de areia procura torrão.
// O caderno (C) abre com o cursor para marcar a classificação.
(function (root) {
  function make(o) {
    const T = o.T, K = o.kit, renderer = o.renderer, stage = o.stage, reduce = o.reduce;
    const cv = renderer.domElement;
    const doc = document;

    const soils = root.EduSolosSoil.resolve(o.soilConfig, o.soilChoice);
    const sc = root.EduSolosTatScene({ T: T, kit: K, soils: soils, B: o.B, labOpt: o.labOpt });
    const io = root.EduSolosInteraction({ T: T, stage: stage, renderer: renderer, cam: sc.cam });
    const NB = root.EduSolosTatNotebook;
    const an = root.EduSolosAnim({ T: T, reduce: reduce, posOf: sc.posOf, setPos: sc.setPos, grains: sc.grains, paint: sc.paint, grM: sc.grM, drops: sc.drops, cam: sc.cam, scene: sc.root3 });
    const SND = root.EduSolosSound ? root.EduSolosSound.get() : null;

    let stepN = 0, rubDx = 0, rubLast = 0;
    let back = null, open = false, raf = 0, lastT = 0;
    let held = null, hold = null;   // hold: { tg, hk, t, u, inHand } enquanto o clique fica apertado
    let holdClockKey = false, holdClockT = 0, timeQueue = 0, timeSpeed = 0;
    let focusMode = null, focusTarget = null, selfUnlock = false;
    let curX = 0, curY = 0, pendLabel = '', pendT = 0, lastTarget = null;
    const HOLD_MIN = 0.22;

    function renderCad() { const S = rules.getState(); hud.setNotebook(NB.html(S, sc, rules), S.logs.length); }

    const hud = root.EduSolosHud({
      stage: stage, reduce: reduce, short: 'Ensaio 2', wideCad: true,
      title: 'Ensaio 2 · Identificação tátil-visual',
      controls: [['WASD', 'Andar'], ['Shift / espaço', 'Correr'], ['Clique', 'Pegar / usar'], ['Segurar', 'Esfregar / apertar / agitar'], ['Botão direito', 'Aproximar'],
        ['Q', 'Devolver'], ['C', 'Caderno'], ['R / T', 'Tempo']],
      onExit: function () { exit(); },
      onCad: function () { hud.toggleCad(renderCad); },
      onFull: function () { io.toggleFull(); },
      onTime: function (dh) { timeQueue += dh; },
      onTimeWin: function (on) { timeWin(on); },
      onFocusBack: function () { leaveFocus(); },
      onResultClose: function () { resume(); },
      onPost: function (i) { leaveFocus(); fps.teleport(i); },
      onMenu: function (on) { if (!open) return; fps.state.paused = on; holdClockKey = false; if (!on) resume(); },
      guide: function () { return { now: rules.hintText(held), steps: rules.steps(), issues: rules.issues() }; },
      onReset: function () { reset(); }
    });

    const rules = root.EduSolosTatRules(sc, an, hud, {
      onCad: function () { renderCad(); },
      sound: function (k, a) {
        if (!SND) return;
        if (k === 'rub') SND.rub(a); else if (k === 'stop') SND.stopRub(); else if (k === 'agua') SND.agua(1.4, a || 'torneira'); else if (k === 'solo') SND.solo(0.55, a);
        else if (k === 'pano') { SND.rub('suave'); setTimeout(function () { SND.stopRub(); }, 1000); } else if (k === 'ceramica') SND.hit('ceramica'); else if (k === 'vidro') SND.hit('vidro');
      },
      onRegrab: function (h) { held = h; heldCard(); },
      onReturn: function (it, done) {
        const hp0 = io.freeSpotNear ? io.freeSpotNear(it.home0, it, sc, sc.DROPS) : it.home0;
        an.glide(it, hp0, [0, 0, 0], 0.34, function () { if (SND) SND.put(it.kind); if (done) done(); });
      },
      onDone: function () {
        leaveFocus();
        if (hud.isCadOpen()) hud.toggleCad();
        setTimeout(function () { hud.showResult(NB.result(rules.getState(), sc, rules), function () { exit(); }, function () { reset(); resume(); }); }, reduce.matches ? 0 : 600);
      }
    });

    const LUPA = root.EduSolosTatLupa({ doc: doc, parent: hud.ui, onSlip: function () { if (SND) SND.hit('torrao'); } });
    function corDe(id) { const s = soils.filter(function (q) { return q.id === id; })[0]; return s ? s.cor : '#a07050'; }

    // classificação no caderno: os botões chegam pelo clique do cursor desenhado (uiClick) ou do mouse solto
    hud.ui.addEventListener('click', function (e) {
      const b = e.target && e.target.closest ? e.target.closest('[data-tat-cls],[data-tat-fim]') : null;
      if (!b || b.disabled) return;
      if (b.getAttribute('data-tat-fim')) { const r = rules.conclude(); if (r !== 'ok') hud.toast(r); else renderCad(); return; }
      const v = b.getAttribute('data-tat-cls').split(':');
      rules.setCls(v[0], v[1]);
      if (SND) SND.ui();
    });

    const fps = root.EduSolosFps({
      T: T, cam: sc.cam, canvas: cv, reduce: reduce, spots: sc.SPOTS, bounds: sc.BOUNDS, blocked: sc.BLOCKED,
      onSpot: function (idx, spot) { hud.setSpot(idx, spot, fps.spots.length); },
      onLock: function (locked) {
        if (!open || locked) return;
        if (selfUnlock) { selfUnlock = false; return; }
        holdClockKey = false;
        if (hud.isResultOpen()) return;
        if (hud.isTimeOpen()) hud.closeTime();
        hud.menu(true);
      },
      onMoveInFocus: function () { if (focusMode) leaveFocus(); },
      size: function () { return io.size(); },
      onCursor: function (on, x, y) { hud.setCursor(on, x, y); if (on) { curX = x; curY = y; } }
    });
    function resume() {
      if (!open) return;
      if (!fps.state.locked) { fps.requestLock(); if (!fps.state.locked) hud.toast('Clique na tela para voltar a olhar em volta.', 'info'); }
    }
    // ao esfregar, o mouse move a pele na vista ampliada (com o cursor desenhado) em vez de girar a câmera
    function rubbing() { return !!(hold && hold.hk && hold.hk.k === 'esfregar'); }
    function needCursor() { return hud.isMenuOpen() || hud.isTimeOpen() || hud.isResultOpen() || hud.isCadOpen() || !!focusMode || rubbing(); }

    function pickRay(sx, sy, skip) {
      sc.scene.updateMatrixWorld();
      const hs = io.cast(sx, sy, sc.root3.children);
      for (let i = 0; i < hs.length; i++) {
        let n = hs[i].object, vis = true, sk = false;
        for (let p = n; p; p = p.parent) { if (!p.visible) vis = false; if (skip && p === skip.g) sk = true; }
        if (!vis || sk) continue;
        if (sc.grains.indexOf(n) >= 0 || n === sc.ring) continue;
        while (n && n.userData.it == null && n.userData.st == null) n = n.parent;
        if (!n) continue;
        if (n.userData.it != null) return n.userData.it;
        const sid = n.userData.st;
        // se o raio bateu na borda do potinho, prioriza um torrão intacto atrás dela
        if (!skip && sid && sid.indexOf('pot:') === 0) {
          for (let j = i + 1; j < hs.length; j++) {
            let m = hs[j].object, mVis = true;
            for (let p = m; p; p = p.parent) { if (!p.visible) mVis = false; }
            if (!mVis) continue;
            while (m && m.userData.st == null) m = m.parent;
            if (m && m.userData.st && m.userData.st.indexOf('tor:') === 0) return m.userData.st;
          }
        }
        return sid;
      }
      return null;
    }
    function pickCenter(skip) { return pickRay(0, 0, skip); }

    let ringFor = null;
    function showRing(tg, ok) {
      if (!tg) { sc.ring.visible = false; ringFor = null; return; }
      if (ringFor !== tg) {
        ringFor = tg;
        const t = sc.IT[tg] || sc.ST[tg];
        const bb = new T.Box3().setFromObject(t.g);
        const rr = Math.max(5, Math.min(30, Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2 + 2));
        const a = t.anchor;
        sc.ring.position.set(a ? a[0] : (bb.min.x + bb.max.x) / 2, (a ? Math.min(a[2], bb.min.y + 1) : bb.min.y) + 0.4, a ? a[1] : (bb.min.z + bb.max.z) / 2);
        sc.ring.scale.set(rr, rr, rr);
      }
      sc.ringM.color.set(ok ? '#3ecf6e' : '#9aa5ab');
      sc.ring.visible = true;
    }

    function heldCard() { if (!held) { hud.setHeldCard(null); return; } hud.setHeldCard(rules.infoText(held.id)); }
    function pickUp(it) {
      held = it;
      it.origin = { p: sc.posOf(it), rot: [it.g.rotation.x, it.g.rotation.y, it.g.rotation.z] };
      if (SND) SND.pick(it.kind);
      heldCard();
    }
    function putBack() {
      if (!held) return;
      if (hold && hold.inHand) endHold();
      const it = held; held = null; heldCard(); showRing(null);
      if (rules.putBack(it, function () { if (SND) SND.put(it.kind); })) return;
      const hp0 = io.freeSpotNear ? io.freeSpotNear(it.home0, it, sc, sc.DROPS) : it.home0;
      an.glide(it, hp0, [0, 0, 0], 0.3, function () { if (SND) SND.put(it.kind); });
    }
    function useHeld(tg, sx, sy) {
      const it = held;
      const r = rules.resolve(it, tg);
      if (r && r.go) {
        // a peça sai da mão durante a animação e volta no fim (onRegrab), como no ensaio 1
        held = null; heldCard(); showRing(null);
        if (SND) SND.use(it.kind, tg);
        r.go();
        return;
      }
      if (r && r.msg) { hud.toast(r.msg); if (SND) SND.no(); return; }
      if (it.noDrop) { hud.toast(rules.hintText(it)); return; }
      const dp = io.dropAt(sx || 0, sy || 0, 0, sc.DROPS, { item: it, sc: sc });
      if (dp) { held = null; heldCard(); an.glide(it, [dp[0], dp[1], dp[2]], [0, 0, 0], 0.22, function () { if (SND) SND.put(it.kind); }); }
      else if (io.wasDropBlocked && io.wasDropBlocked()) { hud.toast('Sem espaço livre aqui — aponte para uma área vazia ou aperte Q para devolver.'); if (SND) SND.no(); }
      else hud.toast('Aponte para a bancada para soltar. Q devolve ao lugar.');
    }

    // ---- vistas de perto
    function lookPose(tg) {
      const t = sc.IT[tg] || sc.ST[tg];
      const bb = new T.Box3().setFromObject(t.g);
      const c = [(bb.min.x + bb.max.x) / 2, (bb.min.z + bb.max.z) / 2, (bb.min.y + bb.max.y) / 2];
      const size = Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z);
      const dist = Math.max(28, Math.min(80, size * 2.4));
      return { eye: [c[0], c[1] + dist * 0.8, c[2] + dist * 0.6], at: c };
    }
    function canFocus(tg) {
      if (!tg) return false;
      if (tg === 'placa' || tg === 'pia' || tg === 'suporte') return true;
      return tg.indexOf('band:') === 0 || tg.indexOf('pot:') === 0 || tg.indexOf('tor:') === 0 || tg.indexOf('pro:') === 0;
    }
    function enterFocus(tg) {
      if (!canFocus(tg) || (!sc.IT[tg] && !sc.ST[tg])) return;
      if (focusMode) leaveFocus();
      focusMode = 'look'; focusTarget = tg;
      fps.setFocus(sc.FOC[tg] || lookPose(tg));
      hud.showInfo(rules.infoText(tg), 6);
      const st = sc.ST[tg] || sc.IT[tg];
      hud.setFocus((st ? st.name : 'De perto') + ' · Esc ou botão direito para sair');
    }
    function leaveFocus() {
      if (!focusMode) return;
      focusMode = null; focusTarget = null;
      fps.setFocus(null); hud.setFocus(null); hud.hideInfo(); showRing(null);
      cv.style.cursor = '';
    }

    // ---- tempo
    function timeWin(on) {
      if (on) { if (hud.isTimeOpen()) return; holdClockKey = false; hud.openTime(rules.hm(rules.clockInfo().h + timeQueue), rules.timeSugs()); }
      else { if (!hud.isTimeOpen()) return; hud.closeTime(); resume(); }
    }
    function stepTime(dt) {
      timeSpeed = 0;
      if (holdClockKey) { holdClockT += dt; timeSpeed = 0.5 * Math.pow(24, Math.min(1, holdClockT / 2.5)); rules.advance(dt * timeSpeed); } else holdClockT = 0;
      if (timeQueue > 1e-6) {
        const step = Math.min(timeQueue, Math.max(timeQueue * dt * 5, dt * 3));
        timeQueue -= step; timeSpeed = Math.max(timeSpeed, step / dt); rules.advance(step);
      }
    }

    // ---- ponteiro
    const on = io.on;
    on(cv, 'contextmenu', function (e) { if (open) e.preventDefault(); });
    // clique (curto): pega, usa o que está na mão, ou observa; segurar começa um gesto
    function press(tg, sx, sy) {
      if (held) {
        const hk = rules.heldHoldKind(held);
        if (hk) { hold = { tg: tg, hk: hk, t: 0, u: 0, inHand: true, sx: sx, sy: sy }; return; }
        useHeld(tg, sx, sy);
        return;
      }
      if (!tg) return;
      // torrão: o clique leva à mão (segurar depois aperta)
      if (tg.indexOf('tor:') === 0) { const ti = rules.pickTor(tg); if (ti) pickUp(ti); return; }
      // potinho na frente da amostra: se tiver torrões intactos, pega o primeiro; se for areia, registra os grãos soltos
      if (tg.indexOf('pot:') === 0) {
        const k = sc.ST[tg].letter;
        const pot = sc.POTS && sc.POTS.filter(function (q) { return q.k === k; })[0];
        const freeT = pot && pot.tors.filter(function (t) { return !t.broken && t.m.visible; })[0];
        if (freeT) { const ti = rules.pickTor('tor:' + k + ':' + freeT.j); if (ti) { pickUp(ti); return; } }
        if (rules.tap(tg) && SND) SND.tap(tg);
        return;
      }
      // bacia: clique pega um punhado diretamente (sem barra "Procurando torrão...")
      if (tg.indexOf('band:') === 0) { shortTap(tg); return; }
      const hk = rules.holdKind(tg);
      if (hk) { hold = { tg: tg, hk: hk, t: 0, u: 0 }; return; }
      const it = sc.IT[tg];
      // a placa é uma superfície de trabalho: na vista de perto não se pega, só se usa o que está na mão nela
      if (it && it.drag && focusMode && it.kind === 'placa') { hud.showInfo(rules.infoText(tg), 5); return; }
      if (it && it.drag) { pickUp(it); return; }
      if (tg === 'caderno') { hud.toggleCad(renderCad); return; }
      if (!rules.tap(tg)) hud.showInfo(rules.infoText(tg), 5);
      else if (SND) SND.tap(tg);
    }
    // clique curto na bacia: pega um punhado da amostra (segurar o clique depois esfrega)
    function shortTap(tg) {
      if (tg.indexOf('band:') === 0) { const lt = sc.ST[tg].letter; pickUp(rules.pickPun(lt)); if (SND) SND.solo(0.6, rules.getState().slots[lt]); return; }
      if (rules.tap(tg) && SND) SND.tap(tg);
    }
    function endHold() {
      const h = hold; hold = null;
      if (!h) return;
      if (SND) SND.stopRub();
      if (h.inHand) {
        if (h.t < HOLD_MIN) { useHeld(h.tg, h.sx, h.sy); return; }
        if (h.hk.k === 'agitar' && held) rules.shakeEnd(held, h.t - HOLD_MIN);
        else if (h.hk.k === 'apertar' && held) rules.squeezeEnd(held);
        else if (h.hk.k === 'esfregar') { LUPA.close(); if (!h.done) hud.toast('Esfregue um pouco mais: segure o clique e mova o mouse para os lados.'); }
        return;
      }
      if (h.t < HOLD_MIN || !h.hk) { shortTap(h.tg); return; }
      rules.holdEnd(h.tg, h.hk, h.u);
    }
    function release() { endHold(); }
    // um passo do gesto segurado (o laço de quadros e o gancho de teste usam o mesmo)
    function holdStep(dt) {
      if (!hold) return;
      hold.t += dt;
      if (!hold.hk || hold.t < HOLD_MIN) return;
      const first = hold.t - dt < HOLD_MIN;
      hold.u = Math.min(1, (hold.t - HOLD_MIN) / hold.hk.dur);
      if (hold.hk.k === 'agitar') {
        if (first) { rules.shakeStart(held); if (SND) SND.agua(1.2, 'agitar'); }
        shakePose(held, hold.t - HOLD_MIN);
        return;
      }
      if (hold.hk.k === 'apertar') {
        if (first && SND) SND.rub('suave');
        const res = rules.squeeze(held, dt, hold.u, hold.t);
        if (res === 'broke') {
          if (SND) { SND.stopRub(); SND.crack('tor'); }
          hold = null; held = null; heldCard();
        } else if (res === 'resist') {
          if (SND) { SND.stopRub(); SND.hit('torrao'); }
          const it = held; hold = null; held = null; heldCard();
          rules.returnTor(it, function () { if (SND) SND.put('torrao'); });
        }
        return;
      }
      if (hold.hk.k === 'esfregar') {
        const cx = fps.state.locked ? fps.state.cx : curX;
        if (first) {
          const id = rules.getState().slots[held.letter];
          LUPA.open(id, corDe(id), held.letter); rules.rubOpen(held); rubLast = cx; rubDx = 0;
          if (SND) SND.rub(rules.PROPS[id].som);
        }
        rubDx += cx - rubLast; rubLast = cx;
        LUPA.step(dt, rubDx); rubDx = 0;
        if (hold.u >= 1 && !hold.done) { hold.done = true; rules.rubDone(held); }
        return;
      }
      if (first && SND) { const rk = rules.rubKind(hold.tg, hold.hk); if (rk) SND.rub(rk); }
      if (hold.u >= 1) { const h = hold; hold = null; rules.holdEnd(h.tg, h.hk, 1); if (SND) SND.stopRub(); }
    }
    // a proveta tampada na frente da câmera: gira para a esquerda até ficar de ponta-cabeça e volta, subindo e descendo
    const _o = new T.Vector3(), _q = new T.Quaternion(), _e = new T.Euler(0, 0, 0, 'YXZ');
    const _up = new T.Vector3();
    function shakePose(it, t) {
      // gira em torno do meio da proveta (a base é o pivô da peça, por isso desconta meia altura)
      _e.setFromQuaternion(sc.cam.quaternion, 'YXZ');
      const flip = Math.PI * (1 - Math.cos(t * 4.5)) / 2;
      _q.setFromEuler(_e.set(0.04, _e.y, flip, 'YXZ'));
      it.g.quaternion.slerp(_q, 0.5);
      _o.set(-Math.sin(t * 4.5) * 4.2, 2.5 + Math.sin(t * 9) * 3.5, -39).applyMatrix4(sc.cam.matrixWorld);
      _up.set(0, 17, 0).applyQuaternion(it.g.quaternion);
      it.g.position.lerp(_o.sub(_up), 0.5);
    }
    function touchPosts() { if (!hud.postsShown()) hud.setPosts(fps.spots, fps.state.spotIndex); }
    on(cv, 'pointerdown', function (e) {
      if (!open) return;
      if (e.pointerType === 'touch') touchPosts();
      if (SND) SND.wake();
      const vc = fps.state.locked && fps.state.cursor;
      let px, py;
      if (vc) {
        px = fps.state.cx; py = fps.state.cy;
        const el = hud.uiAt(px, py);
        if (el) { if (e.button === 0) hud.uiClick(el); return; }
      } else { const r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; }
      if (hud.isMenuOpen() || hud.isResultOpen() || hud.isTimeOpen()) return;
      const nd = io.ndc(px, py), sx = nd[0], sy = nd[1];
      if (focusMode || hud.isCadOpen()) {
        if (e.button === 2) { if (focusMode) leaveFocus(); return; }
        if (e.button !== 0 || an.isBusy()) return;
        press(pickRay(sx, sy, held), sx, sy);
        return;
      }
      if (!fps.state.locked && e.pointerType !== 'touch') { fps.requestLock(); return; }
      if (e.button === 2) { enterFocus(pickCenter(held)); return; }
      if (e.button !== 0 || an.isBusy()) return;
      press(pickCenter(held), 0, 0);
    });
    on(cv, 'pointermove', function (e) {
      if (!open || (fps.state.locked && fps.state.cursor)) return;
      const r = cv.getBoundingClientRect(); curX = e.clientX - r.left; curY = e.clientY - r.top;
    });
    on(doc, 'pointerup', function () { release(); });
    on(cv, 'wheel', function (e) { if (open) e.preventDefault(); }, { passive: false });
    on(doc, 'keydown', function (e) {
      if (!open) return;
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (k === 'escape') {
        e.preventDefault();
        if (hud.isTimeOpen()) timeWin(false);
        else if (hud.isMenuOpen()) hud.menu(false);
        else if (hud.isResultOpen()) return;
        else if (hud.isCadOpen()) hud.toggleCad(renderCad);
        else if (focusMode) leaveFocus();
        else hud.menu(true);
        return;
      }
      if (k === 'f') { io.toggleFull(); return; }
      if (hud.isTimeOpen() || hud.isMenuOpen() || hud.isResultOpen()) return;
      if (k === 'r') { timeWin(true); return; }
      if (k === 'q') { if (held) putBack(); else if (focusMode) leaveFocus(); return; }
      if (k === 'c') { hud.toggleCad(renderCad); if (SND) SND.page(); return; }
      if (k === '1' || k === '2' || k === '3' || k === '4') { timeQueue += [0, 1 / 6, 1, 6, 24][parseInt(k, 10)]; return; }
      if (k === 't') { holdClockKey = true; e.preventDefault(); }
    });
    on(doc, 'keyup', function (e) { const k = e.key.toLowerCase(); if (k === 't') holdClockKey = false; });
    on(root, 'blur', function () { holdClockKey = false; release(); });
    io.observe(function () { return open; });

    // rótulo do que está na mira
    function labelFor(tg, sx, sy) {
      if (held) {
        const r = rules.resolve(held, tg);
        if (r) return { kind: r.go ? 'ok' : 'no', text: r.label, ring: true };
        if (held.noDrop) return { kind: '', text: '' };
        const dp = io.dropAt(sx == null ? 0 : sx, sy == null ? 0 : sy, 0, sc.DROPS, { item: held, sc: sc });
        if (!dp && io.wasDropBlocked && io.wasDropBlocked()) return { kind: 'no', text: 'Sem espaço livre aqui' };
        return { kind: dp ? 'hit' : '', text: dp ? 'Soltar ' + held.name.toLowerCase() : '' };
      }
      if (!tg) return { kind: '', text: '' };
      const it = sc.IT[tg], st = sc.ST[tg];
      let text = it ? 'Pegar ' + (it.kind === 'placa' ? 'a placa' : it.kind === 'proveta' ? 'a proveta ' + it.letter : 'a ' + it.name.toLowerCase()) : (st ? st.name : '');
      if (tg.indexOf('band:') === 0) text = 'Amostra ' + st.letter + ' · clique: pegar punhado';
      else if (tg.indexOf('pot:') === 0) text = 'Pote de torrões / grãos ' + st.letter + ' · clique para testar';
      else if (tg.indexOf('tor:') === 0) text = 'Torrão seco da amostra ' + st.letter + ' · clique para pegar';
      else if (it && it.kind === 'pano') text = 'Pegar o pano';
      else if (tg === 'caderno') text = 'Caderno (C)';
      return { kind: 'hit', text: text };
    }
    let glowOn = null;
    function glow(tg) {
      const st = tg && tg.indexOf('tor:') === 0 ? sc.ST[tg] : null;
      const t = st && !held ? st.tor : null;
      if (glowOn === t) return;
      if (glowOn) glowOn.glow.visible = false;
      glowOn = t;
      if (t && !t.broken) t.glow.visible = true;
    }
    function updateReticle(dt) {
      if (needCursor() && !hold) {
        hud.setReticleShown(false);
        const nd = io.ndc(curX, curY);
        const tg = (focusMode || hud.isCadOpen()) && !hud.uiAt(curX, curY) ? pickRay(nd[0], nd[1], held) : null;
        const lb = labelFor(tg, nd[0], nd[1]);
        showRing(lb.ring ? tg : null, lb.kind === 'ok');
        hud.setReticle(lb.kind, tg ? lb.text : '', [curX, curY]);
        return;
      }
      hud.setReticleShown(!needCursor());
      if (hold && hold.hk && hold.t >= HOLD_MIN) {
        // nada escrito por cima do que está sendo apertado, esfregado ou agitado
        glow(null);
        hud.setReticle(hold.hk.label ? 'ok' : '', hold.hk.label || '', null); showRing(null); return;
      }
      if (an.isBusy()) { pendLabel = ''; pendT = 0; showRing(null); hud.setReticle('', ''); return; }
      const tg = pickCenter(held);
      lastTarget = tg;
      const lb = labelFor(tg);
      glow(tg);
      showRing(held && lb.ring && !(tg && tg.indexOf('tor:') === 0) ? tg : null, lb.kind === 'ok');
      if (lb.text !== pendLabel) { pendLabel = lb.text; pendT = 0; }
      pendT += dt;
      if (!lb.text || pendT < 0.3) hud.setReticle(lb.text ? lb.kind : '', '');
      else hud.setReticle(lb.kind, lb.text);
    }

    function frame(now) {
      raf = 0;
      if (!open) return;
      const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 1 / 60;
      lastT = now;
      fps.update(dt);
      if (sc.LR && sc.LR.update) sc.LR.update(dt, fps.state.x, fps.state.y);
      // passos: um som baixo a cada meio ciclo do balanço da câmera enquanto a pessoa anda
      if (SND && fps.state.bobAmt > 0.35) { const sn = Math.floor(fps.state.bobPhase / Math.PI); if (sn !== stepN) { stepN = sn; SND.passo(); } }
      an.step(dt);
      if (held && !(hold && hold.inHand && hold.hk && hold.hk.k === 'agitar' && hold.t >= HOLD_MIN)) an.updateHeldSlot(held, sc.cam, dt, fps.state.bobPhase, fps.state.bobAmt, 0);
      stepTime(dt);
      holdStep(dt);
      fps.setCursor(needCursor() && fps.state.locked);
      if (!fps.state.paused && !hud.isMenuOpen() && !hud.isTimeOpen() && !hud.isResultOpen()) rules.tickReal(dt);
      updateReticle(dt);
      hud.tick(dt, rules.hintText(held));
      hud.updateClock(rules.clockInfo(), timeSpeed);
      renderer.render(sc.scene, sc.cam);
      raf = requestAnimationFrame(frame);
    }

    function reset() {
      an.reset(); leaveFocus(); LUPA.close(); rules.reset(); hud.reset();
      Object.keys(sc.IT).forEach(function (k) { const it = sc.IT[k]; sc.setPos(it, it.home0[0], it.home0[1], it.home0[2]); it.g.rotation.set(0, 0, 0); it.g.scale.set(1, 1, 1); });
      Object.keys(sc.IT).forEach(function (k) { const m = sc.IT[k].mesh; if (m) { m.position.set(0, 0, 0); m.scale.setScalar(1); } });
      held = null; hold = null; holdClockKey = false; timeQueue = 0; pendLabel = '';
      fps.state.paused = false; fps.teleport(0);
      hud.setSpot(0, fps.spots[0], fps.spots.length);
      renderCad();
    }

    function enter(onBack) {
      back = onBack;
      io.goFull();
      fps.enable(true);
      fps.requestLock();
      hud.curtain('Preparando a bancada da identificação tátil-visual…', function () {
        stage.classList.add('ens-on');
        hud.ui.hidden = false;
        open = true; lastT = 0;
        io.resize(); io.setRender(true); fps.enable(true);
        reset();
        if (SND) SND.enter();
        if (root.matchMedia && root.matchMedia('(pointer: coarse)').matches) touchPosts();
        else if (!fps.state.locked) hud.menu(true);
        hud.toast('Três amostras cegas: A, B e C. Faça os testes e diga no caderno (C) qual é cada solo.', 'info');
        if (!raf) raf = requestAnimationFrame(frame);
      });
    }
    function exit() {
      hud.curtain('Voltando ao laboratório…', function () {
        open = false;
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        leaveFocus();
        selfUnlock = fps.state.locked;
        fps.enable(false); io.leaveFull(); io.setRender(false);
        hud.ui.hidden = true; stage.classList.remove('ens-on');
        if (SND) SND.leave();
        if (back) back();
      });
    }

    const _t = {
      IT: sc.IT, ST: sc.ST, S: rules.getState, sc: sc, fps: fps, hud: hud, rules: rules,
      hint: rules.hintText, advance: rules.advance, steps: rules.steps, look: function (i) { leaveFocus(); fps.teleport(i); },
      focusOn: function (tg) { enterFocus(tg); }, held: function () { return held ? held.id : null; },
      setOrder: function (o) { rules.setOrder(o); reset(); },
      aim: function (p) { const s = fps.state, dx = p[0] - s.x, dy = p[1] - s.y, dz = p[2] - s.z; s.yaw = Math.atan2(-dx, -dy); s.pitch = Math.atan2(dz, Math.hypot(dx, dy)); fps.applyCamera(); },
      // os gestos sem o ponteiro: pegar, usar num alvo, clique curto e segurar por um tempo
      lupa: LUPA,
      grab: function (id) { const h0 = held; if (held) putBack(); for (let i = 0; i < 400 && an.isBusy(); i++) an.step(0.016); an.reset(); if (h0) { sc.setPos(h0, h0.home0[0], h0.home0[1], h0.home0[2]); h0.g.rotation.set(0, 0, 0); } const it = sc.IT[id]; sc.setPos(it, it.home0[0], it.home0[1], it.home0[2]); pickUp(it); return held && held.id; },
      use: function (tg) {
        if (!held) return 'mão vazia';
        const r = rules.resolve(held, tg);
        if (r && r.go) { held = null; r.go(); for (let i = 0; i < 900 && an.isBusy(); i++) an.step(0.016); return 'ok'; }
        return r ? (r.msg || r.label) : 'nada';
      },
      tap: function (tg) { const r = rules.tap(tg); for (let i = 0; i < 400 && an.isBusy(); i++) an.step(0.016); return r; },
      // segura o clique por secs segundos, com quadros de 16 ms (o mesmo passo do laço); depois solta
      holdFor: function (tg, secs) {
        if (held) { const hk = rules.heldHoldKind(held); if (!hk) return 'não segura'; hold = { tg: tg, hk: hk, t: 0, u: 0, inHand: true }; }
        else { const hk = rules.holdKind(tg); if (!hk) return 'não segura'; hold = { tg: tg, hk: hk, t: 0, u: 0 }; }
        const n = Math.ceil(secs / 0.016);
        for (let i = 0; i < n && hold; i++) { sc.cam.updateMatrixWorld(); holdStep(0.016); an.step(0.016); }
        if (!hold) return 'terminou';
        const u = hold.u; endHold(); for (let i = 0; i < 100 && an.isBusy(); i++) an.step(0.016);
        return 'soltou em ' + Math.round(u * 100) + ' %';
      },
      holdStart: function (tg) { if (held && !tg) { const hk = rules.heldHoldKind(held); hold = { tg: null, hk: hk, t: 0, u: 0, inHand: true }; return !!hk; } const hk = rules.holdKind(tg); hold = { tg: tg, hk: hk, t: 0, u: 0 }; return !!hk; },
      holdRelease: function () { endHold(); },
      press: function (tg) { press(tg, 0, 0); endHold(); for (let i = 0; i < 400 && an.isBusy(); i++) an.step(0.016); return held ? held.id : null; },
      step: function (dt) { an.step(dt); rules.tickReal(dt); }
    };

    let gone = false;
    function destroy() {
      if (gone) return;
      gone = true;
      if (open) { open = false; leaveFocus(); selfUnlock = fps.state.locked; io.leaveFull(); io.setRender(false); stage.classList.remove('ens-on'); if (SND) SND.leave(); }
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      io.destroy(); fps.enable(false);
      if (fps.destroy) fps.destroy();
      if (hud.destroy) hud.destroy();
      sc.scene.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        if (o.material) [].concat(o.material).forEach(function (m) { if (m.map && !(m.map.userData && m.map.userData.shared)) m.map.dispose(); m.dispose(); });
      });
    }

    return { enter: enter, exit: exit, destroy: destroy, isOpen: function () { return open; }, _s: rules.getState, _scene: sc.scene, _cam: sc.cam, _ui: hud.ui, _t: _t };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = make;
  else root.EduSolosEnsaioTat = make;
})(this);
