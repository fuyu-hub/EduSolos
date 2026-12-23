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
    let held = null, stack = [], dropping = false;   // stack: a outra cápsula na mão; a do índice 0 é a próxima
    let focusMode = null, focusTarget = null, selfUnlock = false;
    let curX = 0, curY = 0, lastTarget = null;
    const retFilter = AR.createReticleFilter(0.3);
    const ringCtrl = AR.createRing(T, sc);
    const guideArrow = AR.createGuideArrow(T, sc);
    const ghost = AR.createGhost(T, sc);

    function renderCad() {
      const S = rules.getState();
      hud.setNotebook(hud.isCadOpen() ? NB.html(S, sc, rules) : '', S.logs.length);
    }

    const hud = root.EduSolosHud({
      stage: stage, reduce: reduce, short: 'Ensaio 4', wideCad: true,
      title: 'Ensaio 4 · Massa específica dos sólidos',
      controls: [
        ['WASD', 'Andar'], ['Shift / espaço', 'Correr'], ['Clique', 'Pegar / usar'],
        ['Segurar', 'Pingar com o conta-gotas'], ['Scroll', 'Girar ao pousar'], ['G', 'Seta-guia'], ['X', 'Trocar a cápsula da mão'], ['Botão direito', 'Aproximar'],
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
        hud.toast(on ? 'Seta-guia ligada.' : 'Seta-guia desligada.', 'info');
      },
      onOrganize: function () { organizeBench(); },
      onReset: function () { restart(); }
    });
    hud.setGuide3d(guideArrow.isOn());

    const rules = root.EduSolosPicRules(sc, an, hud, {
      onCad: function () { renderCad(); },
      onReadouts: function (r) { if (hud.setReadouts) hud.setReadouts(r); },
      // a mão pode ter outra cápsula: a peça usada volta então ao lugar dela
      onRegrab: function (h) { if (held && held !== h) sendHome(h); else { held = h; heldCard(); } },
      onFocus: function (pose) { if (pose) enterFocus(pose); else leaveFocus(); },
      onGauge: function (g) { hud.setGauge(g); },
      onDrop: function (pose) { dropping = false; if (pose) enterFocus(pose); else leaveFocus(); },
      sound: function (k, a) {
        if (!SND) return;
        if (k === 'put') SND.put(a);
        else if (k === 'agua') SND.agua(0.85, a || 'jato');
        else if (k === 'balancaEstavel') { if (SND.balancaEstavel) SND.balancaEstavel(); else SND.beep(); }
        else if (k === 'gota') SND.hit('vidro', 0.18);
        else if (k === 'rub') SND.rub(a || 'suave');
        else if (k === 'stopRub') SND.stopRub();
        else if (k === 'bombaVacuo') { if (SND.bombaVacuo) SND.bombaVacuo(a !== false); }
        else if (k === 'stopBombaVacuo') { if (SND.stopBombaVacuo) SND.stopBombaVacuo(); }
        else if (k === 'beep') SND.beep();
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
            function () { restart(); },
            nextOpt
          );
        }, reduce.matches ? 0 : 2400);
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
    const clock = AR.createClock({
      hud: hud, rules: rules, onResume: resume,
      // de vez em quando, de mão vazia, a pessoa volta da espera com um café
      onSkipped: function (dh) {
        if (dh < 0.5 || held || !coffee || Math.random() > 0.08 || !coffee.gift()) return;
        pickUp(coffee.xItem);
        hud.toast('Deu tempo de passar um café.', 'info');
      }
    });
    function resume() { if (lc) lc.resume(); }
    // a troca de estado acontece com a tela coberta
    function restart() { hud.curtain('Reiniciando o ensaio…', function () { reset(); resume(); }); }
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
        if (it === held || stack.indexOf(it) >= 0 || (coffee && it === coffee.xItem)) return;
        if (S.balItem === it.id || (it.kind === 'copo_disp' && S.reps[it.num].copoOnDisp) || (it.id === 'funil' && S.funilOn) || S.funilOn === it.id || rules.dropActive()) return;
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

    function heldCard() {
      if (!held) { hud.setHeldCard(null); return; }
      if (coffee && held === coffee.xItem) {
        const msg = coffee.xItem.coffeeLevel > 0.05
          ? 'Segure o clique para beber. Clique curto pousa no balcão; Q devolve ao pires.'
          : 'Clique na garrafa de café aberta para servir. Q devolve emborcada ao pires.';
        hud.setHeldCard(['Xícara de café', msg]);
        return;
      }
      const inf = rules.infoText(held.id);
      if (stack.length) { inf[0] += ' (2 na mão)'; inf[1] = 'Também na mão: C-' + stack[0].num + ' (X troca). ' + inf[1]; }
      hud.setHeldCard(inf);
    }
    function canStack(it) { return !!(held && it && held.kind === 'capsula' && it.kind === 'capsula' && it !== held && stack.indexOf(it) < 0); }
    function nextHeld() { held = stack.shift() || null; ghost.hide(); ghost.resetYaw(); heldCard(); }
    function swapHeld() { if (!stack.length) return; stack.push(held); held = stack.shift(); ghost.resetYaw(); heldCard(); if (SND) SND.pick('capsula'); }
    function sendHome(it) {
      rules.returnHome(it, { freeSpotNear: function (h, q) { return io.freeSpotNear(h, q, sc, sc.DROPS); } }, function () { if (SND) SND.put(it.snd || it.kind); });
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
      const daBalanca = rules.getState().balItem === it.id;
      const no = rules.onPick(it);
      if (no) { hud.toast(no); if (SND) SND.no(); return; }
      // do balcão, a nova vai para a frente; de volta da balança, para o fim: a vez é da que falta
      const extra = canStack(it);
      if (extra && daBalanca) stack.push(it);
      else { if (extra) stack.unshift(held); held = it; }
      it.origin = { p: sc.posOf(it), rot: [it.g.rotation.x, it.g.rotation.y, it.g.rotation.z] };
      ghost.resetYaw();
      if (SND) SND.pick(it.snd || it.kind);
      heldCard();
    }

    function putBack() {
      if (!held) return;
      if (coffee && held === coffee.xItem && coffee.isBusy()) return;
      const it = held;
      nextHeld();
      if (coffee && it === coffee.xItem) {
        coffee.onReturn(it, true);
        an.glide(it, it.home0.slice(0, 3), [0, 0, 0], 0.3, function () { if (SND) SND.put('xicara'); });
        return;
      }
      sendHome(it);
    }

    function useHeld(tg, sx, sy) {
      const it = held;
      if (coffee && it === coffee.xItem) {
        if (tg === 'garrafa') { coffee.handleGarrafa(held, hud, SND); return; }
        if (tg === 'pires') { putBack(); return; }
      }
      if (canStack(sc.IT[tg])) { pickUp(sc.IT[tg]); return; }
      const r = rules.resolve(it, tg);
      if (r && r.go) {
        nextHeld();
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
        nextHeld();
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
      const label = isPose ? tg.label : (st ? st.name : 'De perto');
      hud.setFocus(label + ' · Esc ou botão direito para sair');
    }
    function leaveFocus() {
      if (!focusMode) return;
      if (rules.dropActive()) { rules.closeDrop(); return; }   // volta aqui pelo onDrop
      focusMode = null; focusTarget = null;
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
      if (rules.dropActive()) { if (e.button === 0) { dropping = true; rules.dropHold(true); } else leaveFocus(); return; }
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
    function dropEnd() { if (dropping) { dropping = false; rules.dropHold(false); } }
    on(doc, 'pointerup', function () { dropEnd(); inspector.onPointerUp(); if (coffee) coffee.pointerUp(); });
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
        hud.toast(onG ? 'Seta-guia ligada.' : 'Seta-guia desligada.', 'info');
        return;
      }
      if (k === 'x') { swapHeld(); return; }
      if (k === 'r') { timeWin(true); return; }
      if (k === 'q') {
        if (inspector.isActive()) inspector.close();
        else if (held) putBack();
        else if (focusMode) leaveFocus();
        return;
      }
      if (k === 'c') { hud.toggleCad(renderCad); if (SND) SND.page(); return; }
      if (k === '1' || k === '2' || k === '3' || k === '4') {
        clock.queue([0, 1 / 6, 1, 6, 24][parseInt(k, 10)]);
        return;
      }
      if (k === 't') { clock.setHold(true); e.preventDefault(); }
    });
    on(doc, 'keyup', function (e) { if (e.key.toLowerCase() === 't') clock.setHold(false); });
    on(root, 'blur', function () { clock.setHold(false); dropEnd(); if (coffee) coffee.pointerUp(); });
    io.observe(function () { return open; });

    function labelFor(tg, sx, sy) {
      if (coffee) {
        const clb = coffee.labelFor(tg, held);
        if (clb) return clb;
      }
      if (held && canStack(sc.IT[tg])) return { kind: 'ok', text: 'Pegar também a ' + sc.IT[tg].name.toLowerCase(), ring: false };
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
        termometro: 'o '
      };
      let text = it ? 'Pegar ' + (art[it.kind] || '') + it.name.toLowerCase() : (st ? st.name : '');
      if (tg === 'disp1' || tg === 'disp2') text = st.name + ' · clique para ligar';
      else if (tg === 'bomba') text = 'Bomba de vácuo · clique para ligar';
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
        if (stack[0]) an.updateHeldSlot(stack[0], sc.cam, dt, fps.state.bobPhase, fps.state.bobAmt, 1);
      }
      const clockPaused = fps.state.paused || hud.isMenuOpen() || hud.isTimeOpen() || hud.isResultOpen();
      const timeSpeed = clock.step(dt, clockPaused);
      fps.setCursor(needCursor() && fps.state.locked);
      if (!clockPaused) rules.tickReal(dt);
      updateReticle(dt);
      if (hud.updateLupa) hud.updateLupa(sc.ST, rules.lastReadouts(), fps.state.spotIndex, lastTarget);
      hud.tick(dt, rules.hintText(held));
      const clkInfo = rules.clockInfo();
      hud.updateClock(clkInfo, timeSpeed);
      if (sc.LR) {
        if (sc.LR.setTime) sc.LR.setTime(clkInfo.h);
      }
      guideArrow.update(
        dt,
        (hud.isMenuOpen() || hud.isTimeOpen() || hud.isResultOpen() || inspector.isActive()) ? null : rules.guideTarget(held)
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
      held = null; stack = []; dropping = false; clock.reset(); retFilter.reset(); inspector.close();
      ghost.hide(); ghost.resetYaw(); guideArrow.reset();
      if (sc.LR && sc.LR.setTime) sc.LR.setTime(0);
      fps.state.paused = false; fps.teleport(0);
      hud.setSpot(0, fps.spots[0], fps.spots.length);
      renderCad();
    }

    const lc = AR.createLifecycle({
      stage: stage, renderer: renderer, sc: sc, io: io, fps: fps, hud: hud, an: an, SND: SND,
      enterText: 'Preparando a bancada de massa específica…',
      onReset: function () { open = true; reset(); },
      onTouchPosts: touchPosts,
      onLeaveFocus: leaveFocus,
      onSelfUnlock: function (v) { selfUnlock = v; },
      onBeforeExit: function () { clearTimeout(resT); if (SND) { SND.stopRub(); if (SND.stopBombaVacuo) SND.stopBombaVacuo(); } inspector.close(); ghost.hide(); guideArrow.reset(); open = false; },
      onBeforeDestroy: function () { clearTimeout(resT); if (SND) { SND.stopRub(); if (SND.stopBombaVacuo) SND.stopBombaVacuo(); } inspector.close(); ghost.destroy(); guideArrow.reset(); open = false; },
      steps: rules.steps, onFrame: onFrame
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
        while (held) putBack();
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
