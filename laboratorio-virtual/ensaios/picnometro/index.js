// Ensaio 4 do EduSolos, Massa específica dos sólidos < 2,0 mm (ABNT NBR 17212:2025).
// Orquestrador em primeira pessoa (WASD + mira) na bancada principal, 100% alinhado aos Ensaios 1–3
// (EduSolosAssayRunner, EduSolosCoffee, áudio completo, hologramas apenas em encaixes, colisão unificada e zoom de menisco).
(function (root) {
  'use strict';

  function make(o) {
    const T = o.T, K = o.kit, renderer = o.renderer, stage = o.stage, reduce = o.reduce;
    const cv = renderer.domElement;
    const doc = document;

    const soils = root.EduSolosSoil.resolve(o.soilConfig, o.soilChoice);
    const sc = root.EduSolosPicScene({ T: T, kit: K, soils: soils, B: o.B, labOpt: o.labOpt });
    const io = root.EduSolosInteraction({ T: T, stage: stage, renderer: renderer, cam: sc.cam, scene: sc.scene });
    const NB = root.EduSolosPicNotebook;
    const an = root.EduSolosAnim({
      T: T, reduce: reduce, posOf: sc.posOf, setPos: sc.setPos,
      grains: sc.grains, paint: sc.paint, grM: sc.grM, drops: sc.drops, cam: sc.cam, scene: sc.root3
    });
    const SND = root.EduSolosSound ? root.EduSolosSound.get() : null;
    const AR = root.EduSolosAssayRunner;
    const coffee = root.EduSolosCoffee ? root.EduSolosCoffee.mount({ T: T, sc: sc, MT: sc.mats, gx: 392, gy: 56, px: 410, py: 66 }) : null;

    let resT = 0;
    let open = false;
    const REACH = 240;
    let held = null;
    let focusMode = null, focusTarget = null, selfUnlock = false, focusT = 0;
    let curX = 0, curY = 0, lastTarget = null;
    const retFilter = AR.createReticleFilter(0.3);
    const ringCtrl = AR.createRing(T, sc);
    const guideArrow = AR.createGuideArrow(T, sc);
    const ghost = AR.createGhost(T, sc);

    function renderCad() {
      const S = rules.getState();
      const cnt = (S.reps[1].rhoS != null ? 1 : 0) + (S.reps[2].rhoS != null ? 1 : 0);
      hud.setNotebook(NB.html(S, sc, rules), cnt);
    }

    const hud = root.EduSolosHud({
      stage: stage, reduce: reduce, short: 'Ensaio 4', wideCad: true,
      title: 'Ensaio 4 · Massa específica dos sólidos',
      controls: [
        ['WASD', 'Andar'], ['Shift / espaço', 'Correr'], ['Clique', 'Pegar / usar'],
        ['Scroll', 'Girar ao pousar'], ['G', 'Guia 3D'], ['Botão direito', 'Aproximar'],
        ['Q', 'Devolver'], ['C', 'Caderno'], ['R / T', 'Tempo']
      ],
      onExit: function () { exit(); },
      onCad: function () { hud.toggleCad(renderCad); },
      onFull: function () { io.toggleFull(); },
      onTime: function (dh) { clock.queue(dh); },
      onTimeWin: function (on) { timeWin(on); },
      onFocusBack: function () { leaveFocus(); },
      onResultClose: function () { resume(); },
      onPost: function (i) { leaveFocus(); fps.teleport(i); },
      onMenu: function (on) {
        if (!lc.isOpen()) return;
        if (on && inspector.isActive()) inspector.close();
        fps.state.paused = on;
        clock.setHold(false);
        if (!on) resume();
      },
      guide: function () {
        return {
          now: rules.hintText(held),
          steps: rules.steps(),
          issues: rules.issues()
        };
      },
      onGuide3d: function () {
        const on = guideArrow.toggle();
        hud.setGuide3d(on);
        hud.toast(on ? 'Guia 3D ligada.' : 'Guia 3D desligada.', 'info');
      },
      onOrganize: function () { organizeBench(); },
      onReset: function () { reset(); }
    });
    hud.setGuide3d(guideArrow.isOn());

    const rules = root.EduSolosPicRules(sc, an, hud, {
      onCad: function () { renderCad(); },
      onReadouts: function (r) { if (hud.setReadouts) hud.setReadouts(r); },
      onRegrab: function (h) { held = h; heldCard(); },
      sound: function (k, a) {
        if (!SND) return;
        if (k === 'put') SND.put(a);
        else if (k === 'agua') SND.agua(0.85, a || 'jato');
        else if (k === 'balancaEstavel') { if (SND.balancaEstavel) SND.balancaEstavel(); else SND.beep(); }
        else if (k === 'pano') SND.rub('suave');
        else if (k === 'rub') SND.rub(a || 'suave');
        else if (k === 'stopRub') SND.stopRub();
        else if (k === 'bombaVacuo') { if (SND.bombaVacuo) SND.bombaVacuo(a !== false); }
        else if (k === 'stopBombaVacuo') { if (SND.stopBombaVacuo) SND.stopBombaVacuo(); }
        else if (k === 'beep') SND.beep();
        if (k === 'pano') setTimeout(function () { if (SND) { SND.stopRub(); if (SND.stopBombaVacuo) SND.stopBombaVacuo(); } }, 780);
      },
      onFocus: function (poseOrId, secs) {
        enterFocus(poseOrId);
        if (secs) focusT = secs;
      },
      onDone: function () {
        leaveFocus();
        if (hud.isCadOpen()) hud.toggleCad();
        clearTimeout(resT);
        resT = setTimeout(function () {
          if (!open) return;
          const nxt = o.openNext && root.EduSolosAssays && root.EduSolosAssays.nextOf
            ? root.EduSolosAssays.nextOf('pic') : null;
          const nextOpt = nxt ? { label: nxt.n, fn: function () { exit(function () { o.openNext(nxt.id); }); } } : null;
          hud.showResult(
            NB.result(rules.getState(), sc, rules),
            function () { exit(); },
            function () { reset(); resume(); },
            nextOpt
          );
        }, reduce.matches ? 0 : 700);
      }
    });

    const fps = root.EduSolosFps({
      T: T, cam: sc.cam, canvas: cv, reduce: reduce,
      spots: sc.SPOTS, bounds: sc.BOUNDS, blocked: sc.BLOCKED,
      roomRect: sc.LR ? sc.LR.roomRect : null,
      onSpot: function (idx, spot) { hud.setSpot(idx, spot, fps.spots.length); },
      onLock: function (locked) {
        if (!lc.isOpen() || locked) return;
        if (selfUnlock) { selfUnlock = false; return; }
        clock.setHold(false);
        if (hud.isResultOpen()) return;
        if (hud.isTimeOpen()) hud.closeTime();
        hud.menu(true);
      },
      onMoveInFocus: function () { if (focusMode) leaveFocus(); },
      size: function () { return io.size(); },
      onCursor: function (on, x, y) {
        hud.setCursor(on, x, y);
        if (on) { curX = x; curY = y; }
      }
    });
    const inspector = AR.createInspector(T, sc.cam, fps, hud);
    const clock = AR.createClock({ hud: hud, rules: rules, onResume: resume });
    function resume() { if (lc) lc.resume(); }
    function needCursor() {
      return hud.isMenuOpen() || hud.isTimeOpen() || hud.isResultOpen() || hud.isCadOpen() || !!focusMode;
    }

    function pickRay(sx, sy, skip) {
      sc.root3.updateMatrixWorld();
      const hs = io.cast(sx, sy, sc.root3.children, focusMode ? 260 : REACH);
      for (let i = 0; i < hs.length; i++) {
        let n = hs[i].object, vis = true, sk = false;
        for (let p = n; p; p = p.parent) {
          if (!p.visible) vis = false;
          if (skip && p === skip.g) sk = true;
        }
        if (!vis || sk) continue;
        if (sc.grains.indexOf(n) >= 0 || n === sc.ring) continue;
        while (n && n.userData.it == null && n.userData.st == null) n = n.parent;
        if (!n) continue;
        if (n.userData.it != null) return n.userData.it;
        return n.userData.st;
      }
      return null;
    }
    function pickCenter(skip) { return pickRay(0, 0, skip); }

    function showRing(tg, ok) { ringCtrl.show(tg, ok); }

    function isSnapTarget(tg, h) {
      if (!tg || !h) return false;
      if (tg === 'pires' && coffee && h === coffee.xItem) return true;
      if (tg === 'bal') return true;
      if ((tg === 'disp1' || tg === 'disp2') && h.kind === 'copo_disp') return true;
      if ((tg === 'pic1' || tg === 'pic2') && h.kind === 'funil') return true;
      return false;
    }

    function updateGhost(tg, lb, sx, sy) {
      if (!held || an.isBusy() || inspector.isActive() || (coffee && held === coffee.xItem && coffee.isBusy())) {
        ghost.hide(); return;
      }
      const dyaw = (fps && fps.state ? fps.state.yaw : 0) + (held && held.holdRot ? held.holdRot[1] : 0) + ghost.getYaw();
      if (tg) {
        if (lb && lb.ring && lb.kind === 'ok' && isSnapTarget(tg, held)) {
          ghost.showSnapped(held, tg, true);
        } else {
          ghost.hide();
        }
        return;
      }
      if (held.noDrop) { ghost.hide(); return; }
      const dp = io.dropAt(sx == null ? 0 : sx, sy == null ? 0 : sy, 0, sc.DROPS, {
        item: held, sc: sc, rot: [0, dyaw, 0], maxDist: focusMode ? 260 : REACH, preview: true
      });
      if (dp) {
        ghost.showBench(held, dp, true, dyaw);
      } else if (io.wasDropBlocked && io.wasDropBlocked()) {
        const raw = io.rawDropPos && io.rawDropPos();
        if (raw) ghost.showBench(held, raw, false, dyaw);
        else ghost.hide();
      } else {
        ghost.hide();
      }
    }

    function organizeBench() {
      let moved = 0;
      const S = rules.getState();
      Object.keys(sc.IT).forEach(function (k) {
        const it = sc.IT[k];
        if (!it || !it.drag || !it.home0 || !it.g || !it.g.visible) return;
        if (it === held || (coffee && it === coffee.xItem)) return;
        if (S.balItem === it.id || (it.kind === 'copo_disp' && S.reps[it.num].copoOnDisp) || (it.id === 'funil' && S.funilOn)) return;
        const cur = sc.posOf(it);
        const h = it.home0;
        if (Math.hypot(cur[0] - h[0], cur[1] - h[1], cur[2] - h[2]) < 2) return;
        const dest = io.freeSpotNear ? io.freeSpotNear(h, it, sc, sc.DROPS) : h;
        const rr = it.restRot || [0, 0, 0];
        an.glide(it, dest, rr, 0.28);
        moved++;
      });
      if (moved && SND) SND.put('rec');
      hud.toast(moved ? 'Bancada organizada.' : 'Tudo já está no lugar.', 'info');
    }

    function guideTarget() {
      const S = rules.getState();
      if (S.done) return 'caderno';
      const r1 = S.reps[1], r2 = S.reps[2];
      for (let n = 1; n <= 2; n++) {
        const r = S.reps[n];
        const capId = 'cap' + n, beqId = 'beq' + n;
        if (r.Mc == null) return held === sc.IT[capId] ? 'bal' : capId;
        if (r.Ms == null) {
          if ((sc.IT[capId].massG || 0) < 0.5) return held === sc.IT.concha ? (held.load ? capId : 'solo') : 'concha';
          return held === sc.IT[capId] ? 'bal' : capId;
        }
        if (!r.beqHasSoil && !r.copoHasSusp && !r.noPic) return held === sc.IT[capId] ? beqId : capId;
        if (r.beqHasSoil && !r.beqHasWater) return held === sc.IT.pisseta ? beqId : 'pisseta';
      }
      if ((r1.beqHasSoil && r1.beqHasWater && r1.beqImmH < 12) || (r2.beqHasSoil && r2.beqHasWater && r2.beqImmH < 12)) {
        return r1.beqImmH < 12 ? 'beq1' : 'beq2';
      }
      for (let n = 1; n <= 2; n++) {
        const r = S.reps[n];
        const beqId = 'beq' + n, copoId = 'copo' + n, dispId = 'disp' + n, picId = 'pic' + n;
        if (r.beqHasSoil && r.beqHasWater) return held === sc.IT[beqId] ? copoId : beqId;
        if (r.copoHasSusp && !r.copoDispersed) {
          if (!r.copoOnDisp) return held === sc.IT[copoId] ? dispId : copoId;
          return 'disp' + r.copoOnDisp;
        }
        if (r.copoHasSusp && r.copoDispersed) {
          if (S.funilOn !== picId) return held === sc.IT.funil ? picId : 'funil';
          return held === sc.IT[copoId] ? picId : copoId;
        }
      }
      if (!r1.vac1 || !r2.vac1) return 'bomba';
      if (!r1.agua2) return held === sc.IT.pisseta ? 'pic1' : 'pisseta';
      if (!r2.agua2) return held === sc.IT.pisseta ? 'pic2' : 'pisseta';
      if (!r1.vac2 || !r2.vac2) return 'bomba';
      if (!r1.menisco) return held === sc.IT.contagotas ? 'pic1' : 'contagotas';
      if (!r2.menisco) return held === sc.IT.contagotas ? 'pic2' : 'contagotas';
      if (!r1.limpo) return held === sc.IT.papel ? 'pic1' : 'papel';
      if (!r2.limpo) return held === sc.IT.papel ? 'pic2' : 'papel';
      if (r1.M2 == null) return held === sc.IT.pic1 ? 'bal' : 'pic1';
      if (r2.M2 == null) return held === sc.IT.pic2 ? 'bal' : 'pic2';
      if (r1.T == null) return held === sc.IT.termometro ? 'pic1' : 'termometro';
      if (r2.T == null) return held === sc.IT.termometro ? 'pic2' : 'termometro';
      return 'caderno';
    }

    function heldCard() {
      if (!held) { hud.setHeldCard(null); return; }
      if (coffee && held === coffee.xItem) {
        const msg = coffee.xItem.coffeeLevel > 0.05
          ? 'Segure o clique para beber. Clique curto pousa no balcão; Q devolve ao pires.'
          : 'Clique na garrafa de café aberta para servir. Q devolve emborcada ao pires.';
        hud.setHeldCard(['Xícara de café', msg]);
        return;
      }
      hud.setHeldCard(rules.infoText(held.id));
    }

    function pickUp(it) {
      if (coffee && it === coffee.xItem) {
        held = it;
        it.origin = { p: sc.posOf(it), rot: [it.g.rotation.x, it.g.rotation.y, it.g.rotation.z] };
        coffee.onPick(it);
        ghost.resetYaw();
        if (SND) SND.pick('xicara');
        heldCard();
        return;
      }
      const no = rules.onPick(it);
      if (no) { hud.toast(no); if (SND) SND.no(); return; }
      held = it;
      it.origin = { p: sc.posOf(it), rot: [it.g.rotation.x, it.g.rotation.y, it.g.rotation.z] };
      ghost.resetYaw();
      if (SND) SND.pick(it.snd || it.kind);
      heldCard();
    }

    function putBack() {
      if (!held) return;
      if (coffee && held === coffee.xItem && coffee.isBusy()) return;
      const it = held;
      held = null; heldCard(); ghost.hide(); ghost.resetYaw(); inspector.close();
      if (coffee && it === coffee.xItem) {
        coffee.onReturn(it, true);
        an.glide(it, it.home0.slice(0, 3), [0, 0, 0], 0.3, function () { if (SND) SND.put('xicara'); });
        return;
      }
      rules.returnHome(it, {
        freeSpotNear: function (h, item) {
          return io.freeSpotNear ? io.freeSpotNear(h, item, sc, sc.DROPS) : h;
        }
      }, function () {
        if (SND) SND.put(it.snd || it.kind);
      });
    }

    function useHeld(tg, sx, sy) {
      const it = held;
      if (coffee && it === coffee.xItem) {
        if (tg === 'garrafa') { coffee.handleGarrafa(held, hud, SND); return; }
        if (tg === 'pires') { putBack(); return; }
      }
      const r = rules.resolve(it, tg);
      if (r && r.go) {
        held = null; heldCard(); ghost.hide(); ghost.resetYaw(); inspector.close();
        if (SND && it.kind === 'concha') SND.use('concha', tg);
        r.go();
        return;
      }
      if (r && r.msg) { hud.toast(r.msg); if (SND) SND.no(); return; }
      const dyaw = (fps && fps.state ? fps.state.yaw : 0) + (it && it.holdRot ? it.holdRot[1] : 0) + ghost.getYaw();
      const dp = io.dropAt(sx || 0, sy || 0, 0, sc.DROPS, {
        item: it, sc: sc, rot: [0, dyaw, 0], maxDist: focusMode ? 260 : REACH
      });
      if (dp) {
        held = null; heldCard(); ghost.hide(); ghost.resetYaw(); inspector.close();
        if (coffee && it === coffee.xItem) coffee.onReturn(it, false);
        else rules.onDrop(it);
        const rr = it.restRot ? [it.restRot[0], dyaw, it.restRot[2]] : [0, dyaw, 0];
        an.glide(it, [dp[0], dp[1], dp[2]], rr, 0.22, function () {
          if (SND) SND.put(it.snd || it.kind);
        });
      } else if (io.wasDropBlocked && io.wasDropBlocked()) {
        hud.toast('Sem espaço livre aqui — aponte para uma área vazia ou aperte Q para devolver.');
        if (SND) SND.no();
      } else {
        hud.toast('Aponte para a bancada para soltar. Q devolve ao lugar.');
      }
    }

    // ---- vistas de perto (suporta tanto ID de estação/item quanto pose { eye, at } do menisco)
    function lookPose(tg) { return AR.lookPose(T, sc, tg); }
    function enterFocus(tg) {
      if (!tg) return;
      const isPose = typeof tg === 'object' && tg.eye && tg.at;
      if (!isPose && !sc.IT[tg] && !sc.ST[tg]) return;
      if (focusMode) leaveFocus();
      focusMode = 'look';
      focusTarget = isPose ? null : tg;
      fps.setFocus(isPose ? tg : (sc.FOC[tg] || lookPose(tg)));
      const st = !isPose ? (sc.ST[tg] || sc.IT[tg]) : null;
      const label = isPose ? 'Menisco no traço (500 mL)' : (st ? st.name : 'De perto');
      hud.setFocus(label + ' · Esc ou botão direito para sair');
    }
    function leaveFocus() {
      if (!focusMode) return;
      focusMode = null; focusTarget = null; focusT = 0;
      fps.setFocus(null); hud.setFocus(null); hud.hideInfo(); showRing(null);
      cv.style.cursor = '';
    }

    function timeWin(on) { clock.win(on); }

    // ---- ponteiro e teclado
    const on = io.on;
    on(cv, 'contextmenu', function (e) { if (open) e.preventDefault(); });

    function press(tg, sx, sy) {
      if (held) {
        if (coffee && coffee.pointerDown(tg, sx, sy, held, function (t2, x2, y2) { useHeld(t2, x2, y2); }, hud, SND)) return;
        useHeld(tg, sx, sy); return;
      }
      if (!tg) return;
      const it = sc.IT[tg];
      if (it && it.drag) { pickUp(it); return; }
      if (coffee && tg === 'garrafa') { coffee.handleGarrafa(held, hud, SND); return; }
      if (tg === 'caderno') { hud.toggleCad(renderCad); if (SND) SND.page(); return; }
      if (rules.tap(tg) && SND) SND.tap(tg);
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
      } else {
        const r = cv.getBoundingClientRect();
        px = e.clientX - r.left; py = e.clientY - r.top;
      }
      if (hud.isMenuOpen() || hud.isResultOpen() || hud.isTimeOpen()) return;
      if (inspector.isActive()) { inspector.onPointerDown(e); return; }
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
    on(doc, 'mousemove', function (e) { if (open && inspector.isActive()) inspector.onPointerMove(e); });
    on(cv, 'pointermove', function (e) {
      if (!open) return;
      if (inspector.isActive()) { inspector.onPointerMove(e); return; }
      if (fps.state.locked && fps.state.cursor) return;
      const r = cv.getBoundingClientRect();
      curX = e.clientX - r.left; curY = e.clientY - r.top;
    });
    on(doc, 'pointerup', function () { inspector.onPointerUp(); if (coffee) coffee.pointerUp(); });
    on(cv, 'wheel', function (e) {
      if (!open) return;
      e.preventDefault();
      if (held && !inspector.isActive() && !hud.isMenuOpen() && !hud.isTimeOpen() && !hud.isResultOpen()) {
        ghost.rotate(e.deltaY > 0 ? 0.28 : -0.28);
      }
    }, { passive: false });
    on(doc, 'keydown', function (e) {
      if (!open) return;
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (k === 'escape') {
        e.preventDefault();
        if (inspector.isActive()) inspector.close();
        else if (hud.isTimeOpen()) timeWin(false);
        else if (hud.isMenuOpen()) hud.menu(false);
        else if (hud.isResultOpen()) return;
        else if (hud.isCadOpen()) hud.toggleCad(renderCad);
        else if (focusMode) leaveFocus();
        else hud.menu(true);
        return;
      }
      if (k === 'f') { io.toggleFull(); return; }
      if (hud.isTimeOpen() || hud.isMenuOpen() || hud.isResultOpen()) return;
      if (k === 'g') {
        const onG = guideArrow.toggle();
        hud.setGuide3d(onG);
        hud.toast(onG ? 'Guia 3D ligada.' : 'Guia 3D desligada.', 'info');
        return;
      }
      if (k === 'r') { timeWin(true); return; }
      if (k === 'q') {
        if (inspector.isActive()) inspector.close();
        else if (held) putBack();
        else if (focusMode) leaveFocus();
        return;
      }
      if (k === 'c') { hud.toggleCad(renderCad); if (SND) SND.page(); return; }
      if (k === '1' || k === '2' || k === '3' || k === '4') {
        clock.queue([0, 0.25, 1, 6, 12][parseInt(k, 10)]);
        return;
      }
      if (k === 't') { clock.setHold(true); e.preventDefault(); }
    });
    on(doc, 'keyup', function (e) { if (e.key.toLowerCase() === 't') clock.setHold(false); });
    on(root, 'blur', function () { clock.setHold(false); if (coffee) coffee.pointerUp(); });
    io.observe(function () { return open; });

    function labelFor(tg, sx, sy) {
      if (coffee) {
        const clb = coffee.labelFor(tg, held);
        if (clb) return clb;
      }
      if (held) {
        const r = rules.resolve(held, tg);
        if (r) return { kind: r.go ? 'ok' : 'no', text: r.label, ring: true };
        if (held.noDrop) return { kind: '', text: '' };
        const dp = io.dropAt(sx == null ? 0 : sx, sy == null ? 0 : sy, 0, sc.DROPS, {
          item: held, sc: sc, maxDist: focusMode ? 260 : REACH, preview: true
        });
        if (!dp && io.wasDropBlocked && io.wasDropBlocked()) return { kind: 'no', text: 'Sem espaço livre aqui' };
        return { kind: dp ? 'hit' : '', text: dp ? 'Soltar ' + held.name.toLowerCase() : '' };
      }
      if (!tg) return { kind: '', text: '' };
      const it = sc.IT[tg], st = sc.ST[tg];
      const art = {
        concha: 'a ', pisseta: 'a ', capsula: 'a ', bequer: 'o ',
        copo_disp: 'o ', funil: 'o ', picnometro: 'o ', contagotas: 'o ',
        papel: 'o ', termometro: 'o '
      };
      let text = it ? 'Pegar ' + (art[it.kind] || '') + it.name.toLowerCase() : (st ? st.name : '');
      if (tg === 'disp1' || tg === 'disp2') text = 'Dispersor ' + (tg === 'disp1' ? '1' : '2') + ' · clique para ligar (15 min)';
      else if (tg === 'bomba') text = 'Bomba de vácuo (88 kPa) · clique para acionar ciclo';
      else if (tg === 'caderno') text = 'Caderno (C)';
      return { kind: 'hit', text: text };
    }

    let curHoverSig = '';
    function updateReticle(dt) {
      if (needCursor()) {
        hud.setReticleShown(false);
        const sig = Math.round(curX) + ',' + Math.round(curY) + '|' + (held ? held.id : '') + '|' + (focusMode || '') + '|' + (hud.isCadOpen() ? 1 : 0);
        if (sig === curHoverSig) return;
        curHoverSig = sig;
        const nd = io.ndc(curX, curY);
        const tg = (focusMode || hud.isCadOpen()) && !hud.uiAt(curX, curY) ? pickRay(nd[0], nd[1], held) : null;
        const lb = labelFor(tg, nd[0], nd[1]);
        updateGhost(tg, lb, nd[0], nd[1]);
        hud.setReticle(lb.kind, tg ? lb.text : '', [curX, curY]);
        return;
      }
      curHoverSig = '';
      hud.setReticleShown(!needCursor() && !inspector.isActive());
      if (inspector.isActive()) { ghost.hide(); hud.setReticle('', ''); return; }
      if (an.isBusy()) { retFilter.reset(); ghost.hide(); hud.setReticle('', ''); return; }
      const tg = pickCenter(held);
      lastTarget = tg;
      const lb = labelFor(tg);
      updateGhost(tg, lb, null, null);
      if (!retFilter.push(lb.text, dt)) hud.setReticle(lb.text ? lb.kind : '', '');
      else hud.setReticle(lb.kind, lb.text);
    }

    function onFrame(dt) {
      an.step(dt);
      if (coffee) coffee.step(dt, sc.cam, held);
      if (inspector.isActive()) {
        if (held) inspector.update(held);
        else inspector.close();
      } else if (held && !(coffee && held === coffee.xItem && (coffee.isPouring() || coffee.isDrinking()))) {
        an.updateHeldSlot(held, sc.cam, dt, fps.state.bobPhase, fps.state.bobAmt, 0);
      }
      const clockPaused = fps.state.paused || hud.isMenuOpen() || hud.isTimeOpen() || hud.isResultOpen();
      const timeSpeed = clock.step(dt, clockPaused);
      fps.setCursor(needCursor() && fps.state.locked);
      if (!clockPaused) rules.tickReal(dt);
      if (focusT > 0) { focusT -= dt; if (focusT <= 0 && focusMode) leaveFocus(); }
      updateReticle(dt);
      if (hud.updateLupa) hud.updateLupa(sc.ST, rules.lastReadouts(), fps.state.spotIndex, lastTarget);
      hud.tick(dt, rules.hintText(held));
      const clkInfo = rules.clockInfo();
      hud.updateClock(clkInfo, timeSpeed);
      if (sc.LR) {
        if (sc.LR.setTime) sc.LR.setTime(clkInfo.h);
        if (sc.LR.update) sc.LR.update(dt, fps.state.x, fps.state.y);
      }
      guideArrow.update(
        dt,
        (hud.isMenuOpen() || hud.isTimeOpen() || hud.isResultOpen() || inspector.isActive()) ? null : guideTarget()
      );
    }

    function reset() {
      clearTimeout(resT);
      if (SND) { SND.stopRub(); if (SND.stopBombaVacuo) SND.stopBombaVacuo(); }
      an.reset(); leaveFocus(); hud.reset(); ringCtrl.reset();
      rules.reset();
      Object.keys(sc.IT).forEach(function (k) {
        const it = sc.IT[k];
        sc.setPos(it, it.home0[0], it.home0[1], it.home0[2]);
        const rr = it.restRot || [0, 0, 0];
        it.g.rotation.set(rr[0], rr[1], rr[2]);
        it.g.scale.set(1, 1, 1);
      });
      if (coffee) coffee.reset();
      held = null; clock.reset(); retFilter.reset(); inspector.close();
      ghost.hide(); ghost.resetYaw(); guideArrow.reset();
      if (sc.LR && sc.LR.setTime) sc.LR.setTime(0);
      fps.state.paused = false; fps.teleport(0);
      hud.setSpot(0, fps.spots[0], fps.spots.length);
      renderCad();
    }

    const lc = AR.createLifecycle({
      stage: stage, renderer: renderer, sc: sc, io: io, fps: fps, hud: hud, an: an, SND: SND,
      enterText: 'Preparando a bancada de massa específica…',
      enterToast: 'Determine a massa específica dos sólidos em duplicata (P-1 e P-2) pela NBR 17212:2025. O caderno (C) acompanha os cálculos e a curva M1(T).',
      onReset: function () { open = true; reset(); },
      onTouchPosts: touchPosts,
      onLeaveFocus: leaveFocus,
      onSelfUnlock: function (v) { selfUnlock = v; },
      onBeforeExit: function () { clearTimeout(resT); if (SND) { SND.stopRub(); if (SND.stopBombaVacuo) SND.stopBombaVacuo(); } inspector.close(); ghost.hide(); guideArrow.reset(); open = false; },
      onBeforeDestroy: function () { clearTimeout(resT); if (SND) { SND.stopRub(); if (SND.stopBombaVacuo) SND.stopBombaVacuo(); } inspector.close(); ghost.destroy(); guideArrow.reset(); open = false; },
      onFrame: onFrame
    });
    function enter(onBack) { lc.enter(onBack); }
    function exit(after) { lc.exit(after); }
    function destroy() { lc.destroy(); }

    const _t = {
      IT: sc.IT, ST: sc.ST, S: rules.getState, sc: sc, fps: fps, hud: hud, rules: rules,
      hint: rules.hintText, advance: rules.advance, steps: rules.steps,
      look: function (i) { leaveFocus(); fps.teleport(i); },
      focusOn: function (tg) { enterFocus(tg); },
      held: function () { return held ? held.id : null; },
      aim: function (p) { AR.aimAt(fps, p); },
      grab: function (id) {
        if (held) putBack();
        for (let i = 0; i < 400 && an.isBusy(); i++) an.step(0.016);
        pickUp(sc.IT[id]);
        return held && held.id;
      },
      use: function (tg) {
        if (!held) return 'mão vazia';
        const r = rules.resolve(held, tg);
        if (r && r.go) {
          held = null; r.go();
          for (let i = 0; i < 900 && an.isBusy(); i++) { an.step(0.016); rules.tickReal(0.016); }
          return 'ok';
        }
        return r ? (r.msg || r.label) : 'nada';
      },
      tap: function (tg) {
        const r = rules.tap(tg);
        for (let i = 0; i < 400 && an.isBusy(); i++) an.step(0.016);
        return r;
      },
      step: function (dt) { an.step(dt); rules.tickReal(dt); }
    };

    return {
      enter: enter, exit: exit, destroy: destroy,
      isOpen: function () { return lc.isOpen(); },
      _s: rules.getState, _scene: sc.scene, _cam: sc.cam, _ui: hud.ui, _t: _t
    };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = make;
  else root.EduSolosEnsaioPic = make;
})(this);
