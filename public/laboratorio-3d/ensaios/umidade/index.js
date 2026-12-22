// Ensaio 3 do EduSolos, Umidade por métodos rápidos: o orquestrador em primeira pessoa (WASD + mira).
// Usa o motor (engine/) e os arquivos deste ensaio (scene.js, rules.js, notebook.js), como os ensaios 1 e 2.
// Clique curto: pega, usa o que está na mão ou observa. Segurar o clique, de mão vazia: agita o speedy;
// mexe com a espátula o pote do álcool ou a frigideira no fogo. O caderno (C) mostra as três tabelas.
(function (root) {
  function make(o) {
    const T = o.T, K = o.kit, renderer = o.renderer, stage = o.stage, reduce = o.reduce;
    const cv = renderer.domElement;
    const doc = document;

    const soils = root.EduSolosSoil.resolve(o.soilConfig, o.soilChoice);
    const sc = root.EduSolosUmiScene({ T: T, kit: K, soils: soils, B: o.B, labOpt: o.labOpt });
    const io = root.EduSolosInteraction({ T: T, stage: stage, renderer: renderer, cam: sc.cam, scene: sc.scene });
    const NB = root.EduSolosUmiNotebook;
    const an = root.EduSolosAnim({ T: T, reduce: reduce, posOf: sc.posOf, setPos: sc.setPos, grains: sc.grains, paint: sc.paint, grM: sc.grM, drops: sc.drops, cam: sc.cam, scene: sc.root3 });
    const SND = root.EduSolosSound ? root.EduSolosSound.get() : null;
    const AR = root.EduSolosAssayRunner;
    const coffee = root.EduSolosCoffee ? root.EduSolosCoffee.mount({ T: T, sc: sc, MT: sc.mats, gx: 354, gy: 58, px: 372, py: 68 }) : null;

    let rubDx = 0, rubLast = 0, resT = 0;
    let open = false;
    const REACH = 155, _espP = new T.Vector3();
    // um só relógio para o som de atrito que acaba sozinho: um novo cancela o anterior, e sair do ensaio cancela
    let rubT = 0;
    function rubFor(kind, ms) { clearTimeout(rubT); SND.rub(kind); rubT = setTimeout(function () { SND.stopRub(); }, ms); }
    let held = null, hold = null;   // hold: { tg, hk, t, u, inHand } enquanto o clique fica apertado
    let focusMode = null, focusTarget = null, selfUnlock = false, focusT = 0;
    let curX = 0, curY = 0, lastTarget = null;
    const retFilter = AR.createReticleFilter(0.3);
    const ringCtrl = AR.createRing(T, sc);
    const HOLD_MIN = 0.22;

    function renderCad() { const S = rules.getState(); hud.setNotebook(NB.html(S, sc, rules), S.logs.length); }

    const hud = root.EduSolosHud({
      stage: stage, reduce: reduce, short: 'Ensaio 3', wideCad: true,
      title: 'Ensaio 3 · Umidade por métodos rápidos',
      controls: [['WASD', 'Andar'], ['Shift / espaço', 'Correr'], ['Clique', 'Pegar / usar'], ['Segurar', 'Mexer com a espátula'], ['Botão direito', 'Aproximar'],
        ['Q', 'Devolver'], ['C', 'Caderno'], ['R / T', 'Tempo']],
      onExit: function () { exit(); },
      onCad: function () { hud.toggleCad(renderCad); },
      onFull: function () { io.toggleFull(); },
      onTime: function (dh) { clock.queue(dh); },
      onTimeWin: function (on) { timeWin(on); },
      onFocusBack: function () { leaveFocus(); },
      onResultClose: function () { resume(); },
      onPost: function (i) { leaveFocus(); fps.teleport(i); },
      onMenu: function (on) { if (!lc.isOpen()) return; fps.state.paused = on; clock.setHold(false); if (!on) resume(); },
      guide: function () { return { now: rules.hintText(held, fps ? fps.state.spotIndex : 0), steps: rules.steps(), issues: rules.issues() }; },
      onReset: function () { reset(); }
    });

    const rules = root.EduSolosUmiRules(sc, an, hud, {
      onCad: function () { renderCad(); },
      sound: function (k, a) {
        if (!SND) return;
        if (k === 'put') SND.put(a); else if (k === 'agua') SND.agua(0.9, a || 'jato');
        else if (k === 'fosforo') { if (SND.fosforo) SND.fosforo(); else SND.hit('madeira', 0.7); }
        else if (k === 'fogo') { if (SND.fogo) SND.fogo(1.0); else rubFor('suave', 900); }
        else if (k === 'frigideira') { if (SND.frigideira) SND.frigideira(1.05); else rubFor('suave', 900); }
        else if (k === 'rosca') { if (SND.rosca) SND.rosca(a !== 'fechar'); else rubFor('suave', 850); }
        else if (k === 'agitar') rubFor('peneira', 3500);
        else if (k === 'esferas') { if (SND.esferas) SND.esferas(); else SND.hit('aluminio_fino', 0.8); }
        else if (k === 'tara') { if (SND.tara) SND.tara(); else SND.beep(); }
      },
      // a vista desce um instante sobre uma estação (o manômetro do speedy depois de sacudir) e volta sozinha
      onFocus: function (tg, secs) { enterFocus(tg); focusT = secs; },
      onRegrab: function (h) { held = h; heldCard(); },
      onReturn: function (it, done) {
        const hp0 = io.freeSpotNear ? io.freeSpotNear(it.home0, it, sc, sc.DROPS) : it.home0;
        an.glide(it, hp0, [0, 0, 0], 0.34, function () { if (SND) SND.put(it.snd || it.kind); if (done) done(); });
      },
      onDone: function () {
        leaveFocus();
        if (hud.isCadOpen()) hud.toggleCad();
        clearTimeout(resT);
        resT = setTimeout(function () { if (!open) return; hud.showResult(NB.result(rules.getState(), sc, rules), function () { exit(); }, function () { reset(); resume(); }); }, reduce.matches ? 0 : 600);
      }
    });


    // botão do caderno: chega pelo clique do cursor desenhado (uiClick) ou do mouse solto
    hud.ui.addEventListener('click', function (e) {
      const b = e.target && e.target.closest ? e.target.closest('[data-umi-fim]') : null;
      if (!b || b.disabled) return;
      const r = rules.conclude(); if (r !== 'ok') hud.toast(r); else renderCad();
    });

    const fps = root.EduSolosFps({
      T: T, cam: sc.cam, canvas: cv, reduce: reduce, spots: sc.SPOTS, bounds: sc.BOUNDS, blocked: sc.BLOCKED,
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
      onCursor: function (on, x, y) { hud.setCursor(on, x, y); if (on) { curX = x; curY = y; } }
    });
    const clock = AR.createClock({ hud: hud, rules: rules, onResume: resume });
    function resume() { if (lc) lc.resume(); }
    function needCursor() { return hud.isMenuOpen() || hud.isTimeOpen() || hud.isResultOpen() || hud.isCadOpen() || !!focusMode; }

    function pickRay(sx, sy, skip) {
      sc.scene.updateMatrixWorld();
      const hs = io.cast(sx, sy, sc.root3.children, focusMode ? 260 : REACH);
      for (let i = 0; i < hs.length; i++) {
        let n = hs[i].object, vis = true, sk = false;
        for (let p = n; p; p = p.parent) { if (!p.visible) vis = false; if (skip && p === skip.g) sk = true; }
        if (!vis || sk) continue;
        if (sc.grains.indexOf(n) >= 0 || n === sc.ring) continue;
        while (n && n.userData.it == null && n.userData.st == null) n = n.parent;
        if (!n) continue;
        if (n.userData.it != null) {
          const hitId = n.userData.it;
          // prioridade para a espátula quando ela está dentro do pote ou da frigideira (com mão vazia)
          if (!skip && (hitId === 'pote' || hitId === 'frig') && sc.IT.esp.inC === hitId) {
            for (let j = i + 1; j < hs.length; j++) {
              let m = hs[j].object, mVis = true;
              for (let p = m; p; p = p.parent) { if (!p.visible) mVis = false; }
              if (!mVis) continue;
              while (m && m.userData.it == null) m = m.parent;
              if (m && m.userData.it === 'esp') return 'esp';
            }
            // se o pote está em chamas (não pode ser pego) ou o raio caiu bem perto da espátula, seleciona a espátula
            sc.IT.esp.g.getWorldPosition(_espP);
            if ((hitId === 'pote' && rules.getState().alc.burning) || hs[i].point.distanceTo(_espP) < 7.5) return 'esp';
          }
          return hitId;
        }
        return n.userData.st;
      }
      return null;
    }
    function pickCenter(skip) { return pickRay(0, 0, skip); }

    function showRing(tg, ok) { ringCtrl.show(tg, ok); }

    function heldCard() {
      if (!held) { hud.setHeldCard(null); return; }
      if (coffee && held === coffee.xItem) {
        const msg = coffee.xItem.coffeeLevel > 0.05 ? 'Segure o clique para beber. Clique curto pousa no balcão; Q devolve ao pires.' : 'Clique na garrafa de café aberta para servir. Q devolve emborcada ao pires.';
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
        if (SND) SND.pick('xicara');
        heldCard();
        return;
      }
      const no = rules.onPick(it);
      if (no) { hud.toast(no); if (SND) SND.no(); return; }
      held = it;
      it.origin = { p: sc.posOf(it), rot: [it.g.rotation.x, it.g.rotation.y, it.g.rotation.z] };
      if (SND) SND.pick(it.snd || it.kind);
      heldCard();
    }
    function putBack() {
      if (!held) return;
      if (coffee && held === coffee.xItem && coffee.isBusy()) return;
      const it = held; held = null; heldCard(); showRing(null);
      if (coffee && it === coffee.xItem) {
        coffee.onReturn(it, true);
        an.glide(it, it.home0.slice(0, 3), [0, 0, 0], 0.3, function () { if (SND) SND.put('xicara'); });
        return;
      }
      rules.onDrop(it, true);
      const hp0 = io.freeSpotNear ? io.freeSpotNear(it.home0, it, sc, sc.DROPS) : it.home0;
      an.glide(it, hp0, [0, 0, 0], 0.3, function () { if (SND) SND.put(it.snd || it.kind); });
    }
    function useHeld(tg, sx, sy) {
      const it = held;
      if (coffee && it === coffee.xItem) {
        if (tg === 'garrafa') { coffee.handleGarrafa(held, hud, SND); return; }
        if (tg === 'pires') { putBack(); return; }
      }
      const r = rules.resolve(it, tg);
      if (r && r.go) {
        // a peça sai da mão durante a animação e volta no fim (onRegrab), como no ensaio 1
        held = null; heldCard(); showRing(null);
        if (SND && (it.kind === 'concha' || it.kind === 'alcool')) SND.use(it.kind === 'alcool' ? 'pisseta' : 'concha', tg);
        r.go();
        return;
      }
      if (r && r.msg) { hud.toast(r.msg); if (SND) SND.no(); return; }
      const dp = io.dropAt(sx || 0, sy || 0, 0, sc.DROPS, { item: it, sc: sc, maxDist: focusMode ? 260 : REACH });
      if (dp) {
        held = null; heldCard();
        if (coffee && it === coffee.xItem) coffee.onReturn(it, false);
        else rules.onDrop(it);
        an.glide(it, [dp[0], dp[1], dp[2]], [0, 0, 0], 0.22, function () { if (SND) SND.put(it.snd || it.kind); });
      }
      else if (io.wasDropBlocked && io.wasDropBlocked()) { hud.toast('Sem espaço livre aqui — aponte para uma área vazia ou aperte Q para devolver.'); if (SND) SND.no(); }
      else hud.toast('Aponte para a bancada para soltar. Q devolve ao lugar.');
    }

    // ---- vistas de perto e tempo (helpers em engine/assay-runner.js)
    function lookPose(tg) { return AR.lookPose(T, sc, tg); }
    function enterFocus(tg) {
      if (!tg || (!sc.IT[tg] && !sc.ST[tg])) return;
      if (focusMode) leaveFocus();
      focusMode = 'look'; focusTarget = tg;
      fps.setFocus(sc.FOC[tg] || lookPose(tg));
      hud.showInfo(rules.infoText(tg), 6);
      const st = sc.ST[tg] || sc.IT[tg];
      hud.setFocus((st ? st.name : 'De perto') + ' · Esc ou botão direito para sair');
    }
    function leaveFocus() {
      if (!focusMode) return;
      focusMode = null; focusTarget = null; focusT = 0;
      fps.setFocus(null); hud.setFocus(null); hud.hideInfo(); showRing(null);
      cv.style.cursor = '';
    }

    function timeWin(on) { clock.win(on); }
    function stepTime(dt) { return clock.step(dt); }

    // ---- ponteiro
    const on = io.on;
    on(cv, 'contextmenu', function (e) { if (open) e.preventDefault(); });
    // clique (curto): pega, usa o que está na mão, ou observa; segurar começa um gesto
    function press(tg, sx, sy) {
      if (held) {
        if (coffee && coffee.pointerDown(tg, sx, sy, held, function (t2, x2, y2) { useHeld(t2, x2, y2); }, hud, SND)) return;
        useHeld(tg, sx, sy); return;
      }
      if (!tg) return;
      const hk = rules.holdKind(tg);
      if (hk) { hold = { tg: tg, hk: hk, t: 0, u: 0 }; return; }
      const it = sc.IT[tg];
      if (it && it.drag) { pickUp(it); return; }
      if (coffee && tg === 'garrafa') { coffee.handleGarrafa(held, hud, SND); return; }
      if (tg === 'caderno') { hud.toggleCad(renderCad); if (SND) SND.page(); return; }
      if (!rules.tap(tg)) hud.showInfo(rules.infoText(tg), 5);
      else if (SND) SND.tap(tg);
    }
    // clique curto no que também se segura: o pote e a frigideira vão para a mão; o speedy responde ao toque
    function shortTap(tg) {
      const it = sc.IT[tg];
      if (it && it.drag) { pickUp(it); return; }
      if (rules.tap(tg) && SND) SND.tap(tg);
    }
    function endHold() {
      const h = hold; hold = null;
      if (!h) return;
      if (h.t < HOLD_MIN) { shortTap(h.tg); return; }
      rules.holdEnd(h.tg, h.hk);
      if (SND) SND.stopRub();
    }
    function release() { if (coffee) coffee.pointerUp(); endHold(); }
    // um passo do gesto segurado (o laço de quadros e o gancho de teste usam o mesmo)
    function holdStep(dt) {
      if (!hold) return;
      hold.t += dt;
      if (hold.t < HOLD_MIN) return;
      const first = hold.t - dt < HOLD_MIN;
      hold.u = Math.min(1, (hold.t - HOLD_MIN) / hold.hk.dur);
      if (first && SND) { if (hold.hk.k === 'agitarSpeedy') SND.rub('forte'); else if (hold.tg === 'frig' && SND.frigideira) { SND.frigideira(1.3); SND.rub('suave'); } else SND.rub('suave'); }
      rules.holdStep(hold.tg, hold.hk, dt, hold.t);
      if (hold.u >= 1 && hold.hk.k === 'agitarSpeedy') { const h = hold; hold = null; rules.holdEnd(h.tg, h.hk); if (SND) SND.stopRub(); }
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
      if (k === '1' || k === '2' || k === '3' || k === '4') { clock.queue([0, 1 / 6, 1, 6, 24][parseInt(k, 10)]); return; }
      if (k === 't') { clock.setHold(true); e.preventDefault(); }
    });
    on(doc, 'keyup', function (e) { const k = e.key.toLowerCase(); if (k === 't') clock.setHold(false); });
    on(root, 'blur', function () { clock.setHold(false); release(); });
    io.observe(function () { return open; });

    // rótulo do que está na mira
    function labelFor(tg, sx, sy) {
      if (coffee) {
        const clb = coffee.labelFor(tg, held);
        if (clb) return clb;
      }
      if (held) {
        const r = rules.resolve(held, tg);
        if (r) return { kind: r.go ? 'ok' : 'no', text: r.label, ring: true };
        if (held.noDrop) return { kind: '', text: '' };
        const dp = io.dropAt(sx == null ? 0 : sx, sy == null ? 0 : sy, 0, sc.DROPS, { item: held, sc: sc, maxDist: focusMode ? 260 : REACH, preview: true });
        if (!dp && io.wasDropBlocked && io.wasDropBlocked()) return { kind: 'no', text: 'Sem espaço livre aqui' };
        return { kind: dp ? 'hit' : '', text: dp ? 'Soltar ' + held.name.toLowerCase() : '' };
      }
      if (!tg) return { kind: '', text: '' };
      const it = sc.IT[tg], st = sc.ST[tg];
      const art = { concha: 'a ', rec: 'o ', pote: 'o ', frig: 'a ', alcool: 'o ', fosforo: 'os ', vidro: 'a ', esp: 'a ' };
      let text = it ? 'Pegar ' + (art[it.kind] || '') + it.name.toLowerCase() : (st ? st.name : '');
      const hk = rules.holdKind(tg), spst = rules.getState().spd.st;
      if (hk && hk.k === 'mexer') text = (tg === 'esp' ? 'Espátula' : it.name) + ' · segure para mexer · clique para pegar';
      else if (tg === 'fog' && rules.getState().fog.lit) text = 'Fogareiro aceso · clique para apagar';
      else if (tg === 'speedy') text = 'Speedy · ' + ({ fechado: 'clique para abrir a tampa', aberto: 'aberto, ponha a amostra', amostra: 'ponha as esferas e a cápsula', carregado: 'clique para fechar a tampa', pronto: 'clique para pegar e sacudir', agitando: 'sacudindo', lido: 'clique para abrir e limpar' })[spst];
      else if (tg === 'amp') text = 'Esferas e cápsula de carbureto · clique para pôr no speedy';
      else if (tg === 'caderno') text = 'Caderno (C)';
      return { kind: 'hit', text: text };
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
        hud.setReticle(hold.hk.label ? 'ok' : '', hold.hk.label || '', null); showRing(null); return;
      }
      if (an.isBusy()) { retFilter.reset(); showRing(null); hud.setReticle('', ''); return; }
      const tg = pickCenter(held);
      lastTarget = tg;
      const lb = labelFor(tg);
      showRing(held && lb.ring ? tg : null, lb.kind === 'ok');
      if (!retFilter.push(lb.text, dt)) hud.setReticle(lb.text ? lb.kind : '', '');
      else hud.setReticle(lb.kind, lb.text);
    }

    function onFrame(dt) {
      an.step(dt);
      if (coffee) coffee.step(dt, sc.cam, held);
      if (held && !(coffee && held === coffee.xItem && (coffee.isPouring() || coffee.isDrinking()))) an.updateHeldSlot(held, sc.cam, dt, fps.state.bobPhase, fps.state.bobAmt, 0);
      const timeSpeed = stepTime(dt);
      holdStep(dt);
      fps.setCursor(needCursor() && fps.state.locked);
      if (!fps.state.paused && !hud.isMenuOpen() && !hud.isTimeOpen() && !hud.isResultOpen()) rules.tickReal(dt);
      if (focusT > 0) { focusT -= dt; if (focusT <= 0 && focusMode) leaveFocus(); }
      updateReticle(dt);
      hud.tick(dt, rules.hintText(held, fps.state.spotIndex));
      hud.updateClock(rules.clockInfo(), timeSpeed);
    }

    function reset() {
      clearTimeout(rubT); clearTimeout(resT);
      an.reset(); leaveFocus(); hud.reset(); ringCtrl.reset();
      rules.reset();
      Object.keys(sc.IT).forEach(function (k) { const it = sc.IT[k]; sc.setPos(it, it.home0[0], it.home0[1], it.home0[2]); it.g.rotation.set(0, 0, 0); it.g.scale.set(1, 1, 1); });
      if (coffee) coffee.reset();
      held = null; hold = null; clock.reset(); retFilter.reset();
      fps.state.paused = false; fps.teleport(0);
      hud.setSpot(0, fps.spots[0], fps.spots.length);
      renderCad();
    }

    const lc = AR.createLifecycle({
      stage: stage, renderer: renderer, sc: sc, io: io, fps: fps, hud: hud, an: an, SND: SND,
      enterText: 'Preparando a bancada de umidade…',
      enterToast: 'A mesma amostra úmida por três métodos rápidos: speedy, álcool e frigideira. O caderno (C) compara com a estufa.',
      onReset: function () { open = true; reset(); },
      onTouchPosts: touchPosts,
      onLeaveFocus: leaveFocus,
      onSelfUnlock: function (v) { selfUnlock = v; },
      onBeforeExit: function () { clearTimeout(rubT); clearTimeout(resT); open = false; },
      onBeforeDestroy: function () { clearTimeout(rubT); clearTimeout(resT); open = false; },
      onFrame: onFrame
    });
    function enter(onBack) { lc.enter(onBack); }
    function exit() { lc.exit(); }
    function destroy() { lc.destroy(); }

    const _t = {
      IT: sc.IT, ST: sc.ST, S: rules.getState, sc: sc, fps: fps, hud: hud, rules: rules,
      hint: rules.hintText, advance: rules.advance, steps: rules.steps, look: function (i) { leaveFocus(); fps.teleport(i); },
      focusOn: function (tg) { enterFocus(tg); }, held: function () { return held ? held.id : null; },
      aim: function (p) { AR.aimAt(fps, p); },
      // pega a peça de onde ela estiver (devolve o que está na mão antes)
      grab: function (id) { if (held) putBack(); for (let i = 0; i < 400 && an.isBusy(); i++) an.step(0.016); pickUp(sc.IT[id]); for (let i = 0; i < 30; i++) { sc.cam.updateMatrixWorld(); an.updateHeldSlot(held || sc.IT[id], sc.cam, 0.016, 0, 0, 0); } return held && held.id; },
      use: function (tg) {
        if (!held) return 'mão vazia';
        const r = rules.resolve(held, tg);
        if (r && r.go) { held = null; r.go(); for (let i = 0; i < 900 && an.isBusy(); i++) { an.step(0.016); rules.tickReal(0.016); } return 'ok'; }
        return r ? (r.msg || r.label) : 'nada';
      },
      // usa o que está na mão no alvo sem esperar a animação acabar (para fotografar no meio)
      useStart: function (tg) { const r = rules.resolve(held, tg); if (r && r.go) { held = null; heldCard(); r.go(); return 'ok'; } return r ? (r.msg || r.label) : 'nada'; },
      tap: function (tg) { const r = rules.tap(tg); for (let i = 0; i < 400 && an.isBusy(); i++) an.step(0.016); return r; },
      // segura o clique por secs segundos, com quadros de 16 ms (o mesmo passo do laço); depois solta
      holdFor: function (tg, secs) {
        const hk = rules.holdKind(tg); if (!hk) return 'não segura'; hold = { tg: tg, hk: hk, t: 0, u: 0 };
        const n = Math.ceil(secs / 0.016);
        for (let i = 0; i < n && hold; i++) { sc.cam.updateMatrixWorld(); holdStep(0.016); an.step(0.016); rules.tickReal(0.016); }
        if (!hold) return 'terminou';
        const u = hold.u; endHold(); for (let i = 0; i < 100 && an.isBusy(); i++) an.step(0.016);
        return 'soltou em ' + Math.round(u * 100) + ' %';
      },
      holdStart: function (tg) { const hk = rules.holdKind(tg); if (!hk) return false; hold = { tg: tg, hk: hk, t: 0, u: 0 }; return true; },
      holdRelease: function () { endHold(); },
      press: function (tg) { press(tg, 0, 0); endHold(); for (let i = 0; i < 400 && an.isBusy(); i++) an.step(0.016); return held ? held.id : null; },
      step: function (dt) { an.step(dt); rules.tickReal(dt); }
    };

    return { enter: enter, exit: exit, destroy: destroy, isOpen: function () { return lc.isOpen(); }, _s: rules.getState, _scene: sc.scene, _cam: sc.cam, _ui: hud.ui, _t: _t };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = make;
  else root.EduSolosEnsaioUmi = make;
})(this);
