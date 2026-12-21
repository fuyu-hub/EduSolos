// Ensaio 1 do EduSolos, Amostragem e preparação: o orquestrador em primeira pessoa (WASD + mira circular).
// Usa o motor (engine/: fps-controller, anim-engine, mats, models, interaction, hud, soil) e os arquivos
// deste ensaio (scene.js, rules.js, notebook.js). O laboratório o cria pelo registro (ensaios/registry.js).
(function (root) {
  function make(o) {
    const T = o.T, K = o.kit, renderer = o.renderer, stage = o.stage, reduce = o.reduce;
    const cv = renderer.domElement;
    const doc = document;

    const soils = root.EduSolosSoil.resolve(o.soilConfig, o.soilChoice);
    const sc = root.EduSolosAmoScene({ T: T, kit: K, soil: soils[0], B: o.B, labOpt: o.labOpt });
    const io = root.EduSolosInteraction({ T: T, stage: stage, renderer: renderer, cam: sc.cam });
    const NB = root.EduSolosAmoNotebook;
    const an = root.EduSolosAnim({
      T: T, reduce: reduce, posOf: sc.posOf, setPos: sc.setPos,
      grains: sc.grains, paint: sc.paint, grM: sc.grM, cam: sc.cam, scene: sc.root3
    });

    const SND = root.EduSolosSound ? root.EduSolosSound.get() : null;   // sons gerados no navegador (engine/sound.js)
    let stepN = 0, realAcc = 0;
    let back = null;
    let open = false, raf = 0, lastT = 0;
    let held = null, activeAction = null; // activeAction: 'grind' | 'shakeWait' | 'shake' | null
    let stack = [];                       // cápsulas a mais na mão (até 3 no total), na ordem em que foram pegas
    let holdT = 0;                        // tempo segurando o clique sobre a peneira: curto pega, longo peneira
    let activeItem = null, gestureT = 0;
    let holdClockKey = false, holdClockT = 0, timeQueue = 0, timeSpeed = 0;
    let lastTarget = null;
    let focusMode = null;   // null | 'est' (estufa de frente, com cursor livre) | 'look' (olhar de perto)
    let focusTarget = null, estHover = null;
    let selfUnlock = false;           // a própria página soltou o mouse (saída do ensaio): não abre o menu
    let btnHold = null, btnLit = null; // botão da estufa apertado (repete enquanto segura) e botão aceso sob o cursor
    let curX = 0, curY = 0;           // posição do cursor (o desenhado ou o de verdade) em pixels do palco
    let pendLabel = '', pendT = 0;    // o rótulo da mira só aparece depois de um instante no mesmo alvo

    function renderCad() {
      const S = rules.getState();
      hud.setNotebook(NB.html(S, sc, rules), S.logs.length);
    }

    const hud = root.EduSolosHud({
      stage: stage,
      title: 'Ensaio 1 · Amostragem e preparação',
      reduce: reduce,
      onExit: function () { exit(); },
      onCad: function () { hud.toggleCad(renderCad); },
      onFull: function () { toggleFull(); },
      onTime: function (dh) { queueTime(dh); },
      onTimeWin: function (on) { timeWin(on); },
      onFocusBack: function () { leaveFocus(); },
      onResultClose: function () { resume(); },
      onPost: function (i) { leaveFocus(); fps.teleport(i); },
      // o menu para o ensaio: a pessoa não anda e o tempo não corre; o mouse continua preso, com um cursor desenhado
      onMenu: function (on) {
        if (!open) return;
        fps.state.paused = on;
        holdClockKey = false;
        if (!on) resume();
      },
      guide: function () { return { now: rules.hintText(held), steps: rules.steps(), issues: rules.issues() }; },
      onReset: function () { reset(); }
    });

    const rules = root.EduSolosAmoRules(sc, an, hud, {
      onCad: function () { renderCad(); },
      onReadouts: function (lastR) {
        hud.updateLupa(sc.ST, lastR, fps.state.spotIndex, lastTarget);
      },
      onRegrab: function (h, origin) {
        held = h;
        h.origin = origin || h.origin;
        heldCard();
      },
      onEst: function () { enterEstFocus(); },
      onDone: function () {
        leaveFocus();
        setTimeout(function () {
          hud.showResult(NB.result(rules.getState(), sc, rules), function () { exit(); }, function () { reset(); resume(); });
        }, reduce.matches ? 0 : 750);
      }
    });

    const fps = root.EduSolosFps({
      T: T, cam: sc.cam, canvas: cv, reduce: reduce, spots: sc.SPOTS, bounds: sc.BOUNDS, blocked: sc.BLOCKED,
      onSpot: function (idx, spot) {
        hud.setSpot(idx, spot, fps.spots.length);
        hud.updateLupa(sc.ST, rules.lastR, idx, lastTarget);
      },
      // o mouse só se solta quando a pessoa aperta Esc (ou troca de janela): aí o menu abre, no lugar do antigo aviso
      onLock: function (locked) {
        if (!open) return;
        if (locked) return;
        if (selfUnlock) { selfUnlock = false; return; }
        holdClockKey = false;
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
    // volta a jogar depois do menu, do resumo ou da janela do relógio
    function resume() {
      if (!open) return;
      if (!fps.state.locked) {
        fps.requestLock();
        if (!fps.state.locked) hud.toast('Clique na tela para voltar a olhar em volta.', 'info');
      }
    }
    // cursor: aparece no menu, no relógio, no resumo e nas vistas de perto
    function needCursor() { return hud.isMenuOpen() || hud.isTimeOpen() || hud.isResultOpen() || !!focusMode; }

    // o que está na mira: item, estação, vaga da estufa ou botão (o raio vem de engine/interaction.js)
    function pickRay(sx, sy, skip, objs) {
      sc.scene.updateMatrixWorld();
      const hs = io.cast(sx, sy, objs || sc.root3.children);
      for (let i = 0; i < hs.length; i++) {
        let n = hs[i].object, vis = true, sk = false;
        for (let p = n; p; p = p.parent) {
          if (!p.visible && !(p === sc.estPick && objs)) vis = false;
          if (skip && p === skip.g) sk = true;
        }
        if (!vis || sk) continue;
        if (sc.grains.indexOf(n) >= 0 || n === sc.ring) continue;
        if (n.userData.estSlot != null) return { slot: n.userData.estSlot };
        if (n.userData.btn) { if (objs) return { btn: n.userData.btn }; continue; }
        while (n && n.userData.it == null && n.userData.st == null) n = n.parent;
        if (!n) continue;
        if (n.userData.it != null) {
          const hitId = n.userData.it;
          // prioridade para a mão de gral quando está dentro do almofariz (com mão vazia)
          if (!skip && hitId === 'almofariz' && (sc.IT.maoB.inMor || sc.IT.maoP.inMor)) {
            const mId = sc.IT.maoB.inMor ? 'maoB' : 'maoP';
            for (let j = i + 1; j < hs.length; j++) {
              let m = hs[j].object, mVis = true;
              for (let p = m; p; p = p.parent) { if (!p.visible) mVis = false; }
              if (!mVis) continue;
              while (m && m.userData.it == null) m = m.parent;
              if (m && m.userData.it === mId) return { it: mId };
            }
            const mP = new T.Vector3(); sc.IT[mId].g.getWorldPosition(mP);
            if (hs[i].point.distanceTo(mP) < 8.5) return { it: mId };
          }
          return { it: hitId };
        }
        const sid = n.userData.st;
        // dentro do dessecador o vidro deixa ver e pegar a cápsula
        if (sid === 'des' || (sid === 'est' && sc.ST_EST.open)) {
          for (let j = i + 1; j < hs.length; j++) {
            let m = hs[j].object;
            while (m && m.userData.it == null) m = m.parent;
            if (m && (!skip || m !== skip.g)) {
              const it = sc.IT[m.userData.it];
              if (it && it.slot && it.slot[0] === sid) return { it: it.id };
            }
          }
        }
        return { st: sid };
      }
      return null;
    }
    function pickCenter(skip) {
      const r = pickRay(0, 0, skip);
      return r ? (r.it || r.st || null) : null;
    }

    function dropPointCenter(lift) { return dropPointAt(0, 0, lift); }
    function dropPointAt(sx, sy, lift, it) {
      const obj = it || held;
      const opt = obj ? { item: obj, sc: sc, ignore: handList(), rot: obj.kind === 'mao' ? [0, 0, -Math.PI / 2] : [0, 0, 0] } : null;
      return io.dropAt(sx, sy, lift, sc.DROPS, opt);
    }

    function canDrag(it) {
      if (!it || !it.drag) return false;
      if (it.kind === 'fundo' && it.sieve) return false;
      return true;
    }

    let ringFor = null;
    function showRing(tg, ok, pos, r) {
      if (!tg) { sc.ring.visible = false; ringFor = null; return; }
      if (ringFor !== tg) {
        ringFor = tg;
        if (pos) {
          sc.ring.position.set(pos[0], pos[2] + 0.3, pos[1]);
          sc.ring.scale.set(r, r, r);
        } else {
          const t = sc.IT[tg] || sc.ST[tg];
          const bb = new T.Box3().setFromObject(t.g);
          const rr = Math.max(6, Math.min(40, Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2 + 2));
          const a = t.anchor;
          sc.ring.position.set(a ? a[0] : (bb.min.x + bb.max.x) / 2, (a ? a[2] - 4 : bb.max.y) + 0.4, a ? a[1] : (bb.min.z + bb.max.z) / 2);
          sc.ring.scale.set(rr, rr, rr);
        }
      }
      sc.ringM.color.set(ok ? '#3ecf6e' : '#9aa5ab');
      sc.ring.visible = true;
    }

    // mão: um objeto, ou até três cápsulas de uma vez (a primeira é a que se usa no próximo clique)
    function heldCard() {
      if (!held) { hud.setHeldCard(null); return; }
      const inf = rules.infoText(held.id);
      if (stack.length) inf[1] = 'Mais na mão: ' + stack.map(function (c) { return 'cápsula ' + c.n; }).join(' e ') + '. ' + inf[1];
      hud.setHeldCard(inf);
    }
    function canStack(it) {
      return !!(held && held.kind === 'capsula' && it && it.kind === 'capsula' && it !== held && stack.indexOf(it) < 0 && stack.length < 2 && canDrag(it));
    }
    function nextHeld() { held = stack.shift() || null; if (!held) showRing(null); heldCard(); }
    function handList() { return held ? [held].concat(stack) : []; }
    function clearHand() { while (held) putBack(); }
    function pickUp(it) {
      const extra = canStack(it);
      if (!extra) held = it;
      it.origin = {
        p: sc.posOf(it),
        slot: it.slot,
        rot: [it.g.rotation.x, it.g.rotation.y, it.g.rotation.z]
      };
      if (it.origin.slot && (it.origin.slot[0] === 'est' || it.origin.slot[0] === 'des')) {
        it.origin = { p: it.home0.slice(0, 3), slot: null, rot: [0, 0, 0] };
      }
      if (it.kind === 'mao') {
        it.inMor = false;
        it.origin.rot = [0, 0, -Math.PI / 2];
        if (it.origin.p[2] > sc.Z + 3.5) it.origin = { p: [sc.MAO_X, it.rubber ? 74 : 83, sc.Z + 3], rot: [0, 0, -Math.PI / 2] };
      }
      if (it.kind === 'sieve' && it.onF) {
        it.onF = false; sc.IT.fundo.sieve = null;
        it.origin = { p: it.home.slice(0, 3), slot: null, rot: [0, 0, 0] };
        const fs = rules.freeSlot('rack');
        if (fs >= 0) it.origin.slot = ['rack', fs];
      }
      if (it.kind === 'almofariz') {
        ['maoB', 'maoP'].forEach(function (k) {
          const p = sc.IT[k];
          if (p.inMor) { p.inMor = false; an.glide(p, [sc.MAO_X, p.rubber ? 74 : 83, sc.Z + 3], [0, 0, -Math.PI / 2], 0.3); }
        });
      }
      rules.unseat(it);
      rules.readouts();
      if (extra) stack.push(it);
      if (SND) SND.pick(it.kind);
      heldCard();
    }
    // pegar, com a animação do dessecador quando a cápsula está nele: a tampa abre uma vez
    // e vêm todas as cápsulas que cabem na mão, a clicada primeiro
    function grab(it) {
      if (it.slot && it.slot[0] === 'des') {
        const room = 3 - handList().length;
        const list = [it].concat(sc.CAPS.filter(function (c) { return c !== it && c.slot && c.slot[0] === 'des'; })).slice(0, Math.max(1, room));
        rules.takeManyFromDes(list, function () { list.forEach(pickUp); });
        return;
      }
      pickUp(it);
    }

    // devolver leva a peça ao lugar dela na bancada (não à balança onde estava)
    function homeOf(it) {
      const h = it.home0 || it.origin.p;
      const rot = it.kind === 'mao' ? [0, 0, -Math.PI / 2] : [0, 0, 0];
      let p = it.kind === 'mao' ? [h[0], h[1], sc.Z + 3] : h.slice(0, 3);
      const slot = h[3] != null ? [h[3], h[4]] : null;
      if (!slot && io.freeSpotNear) {
        p = io.freeSpotNear(p, it, sc, sc.DROPS, { ignore: handList(), rot: rot });
      }
      return { p: p, slot: slot, rot: rot };
    }
    function putBack() {
      if (!held) return;
      const it = held;
      nextHeld();
      showRing(null);
      rules.returnHome(it, homeOf(it));
      if (SND) setTimeout(function () { SND.put(it.kind); }, 280);
    }

    function useHeld(tg, sx, sy) {
      const it = held;
      const ti = sc.IT[tg];
      // outra cápsula na mira com cápsula na mão: vai junto (até três)
      if (ti && canStack(ti)) { grab(ti); return; }
      // várias cápsulas no dessecador: a tampa abre uma vez para todas
      if (tg === 'des' && it.kind === 'capsula' && stack.length) {
        const free = sc.ST.des.slots.filter(function (x) { return !x.it; }).length;
        const list = handList().filter(function (c) { return c.kind === 'capsula'; }).slice(0, free);
        if (!list.length) { hud.toast('O dessecador está cheio.'); return; }
        list.forEach(function () { nextHeld(); });
        if (SND) {
          SND.hit('vidro', 0.8);
          list.forEach(function (_, j) { setTimeout(function () { SND.hit('aluminio_fino', 0.7); }, 600 + j * 180); });
          setTimeout(function () { SND.hit('vidro', 0.7); }, 950 + list.length * 180);
        }
        rules.putInDesMany(list);
        return;
      }
      const r = rules.resolve(it, tg);
      if (r && r.go) {
        if (tg === 'est') { r.go(); return; }
        nextHeld();
        if (SND) { const temSolo = !rules.empty(it) || !!(it.un && it.un.md > 1e-5); if (/^(saco|concha|bandeja|almofariz|pan|fundo|sieve)$/.test(it.kind) && !/^bal/.test(tg) && temSolo) SND.solo(0.8); else SND.put(it.kind); }
        r.go();
        return;
      }
      if (r && r.msg) { hud.toast(r.msg); if (SND) SND.no(); return; }
      if (r) return;
      // soltar na bancada ou no chão, onde a mira aponta
      const dp = dropPointAt(sx || 0, sy || 0, 0);
      if (dp) {
        nextHeld();
        const rot = it.kind === 'mao' ? [0, 0, -Math.PI / 2] : [0, 0, 0];
        an.glide(it, [dp[0], dp[1], dp[2] + (it.kind === 'mao' ? 3 : 0)], rot, 0.22, function () { rules.readouts(); if (SND) SND.put(it.kind); });
      } else if (io.wasDropBlocked && io.wasDropBlocked()) {
        hud.toast('Sem espaço livre aqui — aponte para uma área vazia ou aperte Q para devolver.');
        if (SND) SND.no();
      } else {
        hud.toast('Aponte para a bancada ou para o chão perto do repartidor para soltar. Q devolve ao lugar.');
      }
    }

    function clickStation(k) {
      if (k === 'est') { enterEstFocus(); return; }
      if (k === 'caderno') { hud.toggleCad(renderCad); return; }
      hud.showInfo(rules.infoText(k));
    }

    // ---- vistas de perto (botão direito ou clique na estufa): a câmera chega na frente do objeto e
    // aparece um cursor; dá para apertar os botões (tara, temperatura) e usar o que está à vista
    function focusText() {
      if (focusMode === 'est') {
        const free = sc.ST.est.slots.filter(function (s) { return !s.it; }).length;
        const sp = Math.round(rules.getState().estSP);
        const tag = sp >= 105 && sp <= 110 ? sp + ' °C · ok' : sp + ' °C · ajuste para 105–110 °C';
        let t;
        if (held && held.kind === 'capsula') t = 'clique para pôr a cápsula ' + held.n;
        else if (held) t = 'só cápsulas vão na estufa';
        else t = free < 6 ? 'clique na cápsula para tirar' : 'use − e +';
        return 'Estufa (' + tag + ') · ' + t;
      }
      const st = sc.ST[focusTarget] || sc.IT[focusTarget];
      return (st ? st.name : 'De perto') + ' · Esc ou botão direito para sair';
    }
    function lookPose(tg) {
      const t = sc.IT[tg] || sc.ST[tg];
      const bb = new T.Box3().setFromObject(t.g);
      const c = [(bb.min.x + bb.max.x) / 2, (bb.min.z + bb.max.z) / 2, (bb.min.y + bb.max.y) / 2];
      const size = Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z);
      const dist = Math.max(36, Math.min(95, size * 2.3));
      // de frente para a bancada (a pessoa fica do lado de +y), um pouco de cima
      const fy = c[1] < 140 ? 1 : -1;
      return { eye: [c[0], c[1] + fy * dist * 0.8, c[2] + dist * 0.6], at: c };
    }
    function enterFocus(tg) {
      if (!tg) return;
      // um objeto em cima de uma balança (ou no dessecador): a vista é a da balança, de frente para o visor
      const it0 = sc.IT[tg];
      if (it0 && it0.slot && sc.FOC[it0.slot[0]]) tg = it0.slot[0];
      if (tg === 'est') { enterEstFocus(); return; }
      if (!sc.IT[tg] && !sc.ST[tg]) return;
      if (focusMode) leaveFocus();
      focusMode = 'look'; focusTarget = tg;
      fps.setFocus(sc.FOC[tg] || lookPose(tg));
      hud.showInfo(rules.infoText(tg), 6);
      hud.setFocus(focusText());
    }
    function enterEstFocus() {
      if (focusMode === 'est') return;
      if (focusMode) leaveFocus();
      focusMode = 'est'; focusTarget = 'est';
      fps.setFocus({ eye: sc.estFocus.eye, at: sc.estFocus.at });
      rules.setDoor(true);
      if (SND) SND.porta();
      hud.setFocus(focusText());
    }
    function leaveFocus() {
      if (!focusMode) return;
      const was = focusMode;
      focusMode = null; focusTarget = null; estHover = null; btnHold = null;
      lightBtn(null);
      fps.setFocus(null);
      hud.setFocus(null); hud.hideInfo();
      showRing(null);
      cv.style.cursor = '';
      if (was === 'est') { rules.setDoor(false); if (SND) SND.porta(); }
    }
    // botões da vista de perto: só os do objeto em foco
    function btnAt(sx, sy) {
      if (!focusMode) return null;
      const bs = sc.BTN.filter(function (b) { return b.st === focusTarget; });
      if (!bs.length) return null;
      const r = pickRay(sx, sy, null, bs.map(function (b) { return b.pick; }));
      return r && r.btn ? r.btn : null;
    }
    function lightBtn(b) {
      if (btnLit === b) return;
      if (btnLit) btnLit.m.material = btnLit.mat;
      btnLit = b;
      if (b) b.m.material = sc.btnHi;
    }
    const BTN_TXT = { mais: 'Aumentar a temperatura', menos: 'Diminuir a temperatura' };
    function pressBtn(b) {
      const d = b.k === 'mais' ? 1 : -1;
      if (SND) SND.beep();
      rules.estAdjust(d);
      if (focusMode === 'est') hud.setFocus(focusText());
      btnHold = { d: d, t: 0, n: 0 };
    }
    function estCaps() { return sc.CAPS.filter(function (c) { return c.slot && c.slot[0] === 'est'; }).map(function (c) { return c.g; }); }
    function estCapAt(sx, sy) {
      const r = pickRay(sx, sy, held, estCaps());
      return r && r.it ? sc.IT[r.it] : null;
    }
    // na estufa de frente, a cápsula vai sozinha para a primeira vaga livre, onde quer que se clique
    function estClick(sx, sy) {
      const cap = estCapAt(sx, sy);
      // tirar: cada clique numa cápsula junta mais uma na mão, até três
      if (cap && (!held || canStack(cap))) { grab(cap); hud.setFocus(focusText()); return; }
      if (!held) { hud.toast(sc.ST.est.slots.some(function (s) { return s.it; }) ? 'Clique numa cápsula para tirar da estufa.' : 'A estufa está vazia. Traga uma cápsula pesada com o solo úmido.'); return; }
      const why = rules.estCheck(held);
      if (why) { hud.toast(why); return; }
      // pôr: todas as cápsulas da mão que podem ir vão para as vagas livres, uma atrás da outra
      let n = 0;
      while (held && held.kind === 'capsula' && !rules.estCheck(held)) { const h = held; nextHeld(); rules.placeEst(h); n++; }
      if (held && n) hud.toast(rules.estCheck(held));
      showRing(null);
      hud.setFocus(focusText());
    }
    // o que fica sob o cursor nas vistas de perto: botão aceso, anel e um rótulo curto ao lado do cursor
    function hoverAt(x, y) {
      const nd = io.ndc(x, y), sx = nd[0], sy = nd[1], at = [x, y];
      if (!focusMode || hud.isMenuOpen() || hud.isTimeOpen() || hud.isResultOpen()) { lightBtn(null); hud.setReticle('', ''); showRing(null); return; }
      if (fps.state.blend < 0.9) { hud.setReticle('', ''); return; }
      const b = btnAt(sx, sy);
      lightBtn(b);
      if (b) { showRing(null); hud.setReticle('hit', BTN_TXT[b.k], at); cv.style.cursor = 'pointer'; return; }
      if (focusMode === 'est') {
        const cap = estCapAt(sx, sy);
        if (cap && !held) { showRing(cap.id, true); hud.setReticle('hit', 'Tirar a ' + cap.name.toLowerCase(), at); cv.style.cursor = 'pointer'; return; }
        const free = rules.freeSlot('est');
        if (held && held.kind === 'capsula' && free >= 0 && !rules.estCheck(held)) {
          showRing('est:' + free, true, sc.ST.est.slots[free].p, 5.4);
          hud.setReticle('ok', 'Pôr na vaga livre', at);
        } else { showRing(null); hud.setReticle('', ''); }
        cv.style.cursor = '';
        return;
      }
      const r = pickRay(sx, sy, held);
      const tg = r ? (r.it || r.st || null) : null;
      const lb = labelFor(tg, sx, sy);
      showRing(lb.ring ? tg : null, lb.kind === 'ok');
      hud.setReticle(lb.kind, lb.text, at);
      cv.style.cursor = tg ? 'pointer' : '';
    }
    function focusDown(sx, sy, button) {
      if (button === 2) { leaveFocus(); return; }
      if (button !== 0 || an.isBusy()) return;
      const b = btnAt(sx, sy);
      if (b) { pressBtn(b); return; }
      if (focusMode === 'est') { estClick(sx, sy); return; }
      // perto de um objeto, o clique faz o mesmo que a mira faria, no ponto do cursor
      const r = pickRay(sx, sy, held);
      const had = held;
      act(r ? (r.it || r.st || null) : null, sx, sy);
      if (held && held !== had) leaveFocus();
    }

    // ---- tempo
    function queueTime(dh) { timeQueue += dh; }
    // janela do relógio: o mouse continua preso, com o cursor desenhado
    function timeWin(on) {
      if (on) {
        if (hud.isTimeOpen()) return;
        holdClockKey = false;
        hud.openTime(rules.hm(rules.clockInfo().h + timeQueue), rules.timeSugs());
      } else {
        if (!hud.isTimeOpen()) return;
        hud.closeTime();
        resume();
      }
    }
    function stepTime(dt) {
      timeSpeed = 0;
      if (holdClockKey) {
        holdClockT += dt;
        timeSpeed = 0.5 * Math.pow(24, Math.min(1, holdClockT / 2.5));
        rules.advance(dt * timeSpeed);
      } else holdClockT = 0;
      if (timeQueue > 1e-6) {
        const step = Math.min(timeQueue, Math.max(timeQueue * dt * 5, dt * 3));
        timeQueue -= step;
        timeSpeed = Math.max(timeSpeed, step / dt);
        rules.advance(step);
      }
    }

    // ---- tela cheia (engine/interaction.js)
    const goFull = io.goFull, leaveFull = io.leaveFull, toggleFull = io.toggleFull;

    // ---- ponteiro
    // todos os ouvintes ficam guardados para o destroy() tirar
    const on = io.on;
    on(cv, 'contextmenu', function (e) { if (open) e.preventDefault(); });

    // o clique da mira (ou do cursor, perto de um objeto): pega, usa o que está na mão ou mostra a ficha
    function act(tg, sx, sy) {
      if (held) { useHeld(tg, sx, sy); return; }
      if (!tg) return;
      const it = sc.IT[tg];
      if (it && it.kind === 'mao' && it.inMor) { activeAction = 'grind'; activeItem = it; if (SND) SND.rub('grind'); return; }
      if (it && it.kind === 'sieve' && it.onF && it.un) { activeAction = 'shakeWait'; activeItem = it; holdT = 0; return; }
      if (it && canDrag(it)) { grab(it); return; }
      clickStation(tg);
    }

    // toque: mostra a barra dos trechos da bancada na primeira vez que alguém toca a tela
    function touchPosts() { if (!hud.postsShown()) hud.setPosts(fps.spots, fps.state.spotIndex); }
    on(cv, 'pointerdown', function (e) {
      if (!open) return;
      if (SND) SND.wake();
      if (e.pointerType === 'touch') touchPosts();
      // com o mouse preso, o cursor desenhado decide o alvo; sem ele, vale a posição do clique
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
      const nd = io.ndc(px, py), sx = nd[0], sy = nd[1];
      if (focusMode) { focusDown(sx, sy, e.button); return; }
      if (!fps.state.locked && e.pointerType !== 'touch') { fps.requestLock(); return; }
      if (e.button === 2) { enterFocus(pickCenter(held)); return; }
      if (e.button !== 0 || an.isBusy()) return;
      act(pickCenter(held), 0, 0);
    });

    on(cv, 'pointermove', function (e) {
      if (!open || (fps.state.locked && fps.state.cursor)) return;
      const r = cv.getBoundingClientRect();
      curX = e.clientX - r.left; curY = e.clientY - r.top;
    });

    on(doc, 'pointerup', function () {
      if (SND) SND.stopRub();
      // clique curto na peneira: pega, mesmo sem terminar de peneirar
      if (activeAction === 'shakeWait' && activeItem && canDrag(activeItem)) { const it = activeItem; activeAction = null; activeItem = null; grab(it); return; }
      if (activeAction === 'shake' && activeItem) {
        const f = sc.posOf(sc.IT.fundo);
        an.glide(activeItem, [f[0], f[1], f[2] + 3.6], [0, 0, 0], 0.14);
      }
      activeAction = null;
      activeItem = null;
      btnHold = null;
    });

    // a roda não faz nada no ensaio (o botão direito é que chega perto), mas também não rola a página
    on(cv, 'wheel', function (e) { if (open) e.preventDefault(); }, { passive: false });

    on(doc, 'keydown', function (e) {
      if (!open) return;
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      // Esc: fecha o relógio ou a vista de perto; fora disso, abre e fecha o menu
      if (k === 'escape') {
        e.preventDefault();
        if (hud.isTimeOpen()) timeWin(false);
        else if (hud.isMenuOpen()) hud.menu(false);
        else if (hud.isResultOpen()) return;
        else if (focusMode) leaveFocus();
        else hud.menu(true);
        return;
      }
      if (k === 'f') { toggleFull(); return; }
      if (hud.isTimeOpen() || hud.isMenuOpen() || hud.isResultOpen()) return;
      if (k === 'r') { timeWin(true); return; }
      if (k === 'q') { if (held) putBack(); else if (focusMode) leaveFocus(); return; }
      if (k === 'c') { hud.toggleCad(renderCad); if (SND) SND.page(); return; }
      if (k === '1' || k === '2' || k === '3' || k === '4') { queueTime([0, 1 / 6, 1, 6, 24][parseInt(k, 10)]); return; }
      if (k === 't') {
        holdClockKey = true; e.preventDefault();
      }
    });
    on(doc, 'keyup', function (e) {
      const k = e.key.toLowerCase();
      if (k === 't') holdClockKey = false;
    });
    on(root, 'blur', function () { holdClockKey = false; });

    const resize = io.resize;
    io.observe(function () { return open; });

    // rótulo do que está na mira (ou sob o cursor)
    function labelFor(tg, sx, sy) {
      if (held && sc.IT[tg] && canStack(sc.IT[tg])) return { kind: 'ok', text: 'Pegar também a ' + sc.IT[tg].name.toLowerCase(), ring: true };
      if (held && tg === 'des' && held.kind === 'capsula' && stack.length) return { kind: 'ok', text: 'Pôr as ' + handList().length + ' cápsulas no dessecador', ring: true };
      if (held) {
        const r = rules.resolve(held, tg);
        if (r) return { kind: r.go ? 'ok' : 'no', text: r.label, ring: true };
        const dp = sx == null ? dropPointCenter(0) : dropPointAt(sx, sy, 0);
        if (!dp && io.wasDropBlocked && io.wasDropBlocked()) return { kind: 'no', text: 'Sem espaço livre aqui' };
        return { kind: dp ? 'hit' : '', text: dp ? 'Soltar ' + held.name.toLowerCase() : '' };
      }
      if (!tg) return { kind: '', text: '' };
      const it = sc.IT[tg], st = sc.ST[tg];
      let text = it ? 'Pegar ' + it.name.toLowerCase() : (st ? st.name : '');
      if (it && it.kind === 'mao' && it.inMor) text = 'Segure o clique: destorroar';
      else if (it && it.kind === 'sieve' && it.onF && it.un) text = 'Clique: pegar · segure: peneirar';
      else if (it && it.slot && it.slot[0] === 'des') text = 'Tirar a ' + it.name.toLowerCase() + ' do dessecador';
      else if (tg === 'est') text = 'Abrir a estufa';
      else if (tg === 'caderno') text = 'Caderno (C)';
      return { kind: 'hit', text: text };
    }
    function updateReticle(dt) {
      if (needCursor()) { hud.setReticleShown(false); hoverAt(curX, curY); return; }
      hud.setReticleShown(true);
      // girando a mão de gral, peneirando ou com uma animação em curso, nada de rótulo: só a ação
      if (activeAction || an.isBusy()) { pendLabel = ''; pendT = 0; showRing(null); hud.setReticle('', ''); return; }
      const tg = pickCenter(held);
      lastTarget = tg;
      const lb = labelFor(tg);
      if (held) {
        showRing(lb.ring ? tg : null, lb.kind === 'ok');
        hud.updateLupa(sc.ST, rules.lastR, fps.state.spotIndex, tg);
      } else showRing(null);
      if (lb.text !== pendLabel) { pendLabel = lb.text; pendT = 0; }
      pendT += dt;
      // o rótulo espera um instante parado no mesmo alvo, para não piscar a cada objeto que passa pela mira
      if (!lb.text || pendT < 0.35) hud.setReticle(lb.text ? lb.kind : '', '');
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
      if (held) an.updateHeldSlot(held, sc.cam, dt, fps.state.bobPhase, fps.state.bobAmt, 0);
      stack.forEach(function (c, i) { an.updateHeldSlot(c, sc.cam, dt, fps.state.bobPhase, fps.state.bobAmt, i + 1); });
      stepTime(dt);

      if (activeAction === 'grind' && activeItem) {
        gestureT += dt * 7;
        const ox = activeItem.gx || 0, oy = activeItem.gy || 0;
        const nx = Math.cos(gestureT) * 3.4, ny = Math.sin(gestureT) * 3.4;
        rules.pestlePose(activeItem, nx, ny);
        rules.grind(activeItem, Math.hypot(nx - ox, ny - oy));
      } else if (activeAction === 'shakeWait' && activeItem) {
        holdT += dt;
        if (holdT >= 0.18) { activeAction = 'shake'; gestureT = 0; if (SND) SND.rub('peneira'); }
      } else if (activeAction === 'shake' && activeItem) {
        gestureT += dt * 16;
        const f = sc.posOf(sc.IT.fundo);
        const nx = Math.sin(gestureT) * 3.2;
        const prev = sc.posOf(activeItem)[0] - f[0];
        sc.setPos(activeItem, f[0] + nx, f[1], f[2] + 3.6);
        rules.shake(activeItem, Math.abs(nx - prev));
      }

      // cursor desenhado enquanto o mouse está preso e há algo para apontar
      fps.setCursor(needCursor() && fps.state.locked);
      rules.tickReal(dt);
      // o tempo do ensaio também corre sozinho, no ritmo do relógio de verdade (fora do menu e das janelas)
      if (!fps.state.paused && !hud.isMenuOpen() && !hud.isTimeOpen() && !hud.isResultOpen()) {
        realAcc += dt;
        if (realAcc >= 0.5) { rules.advance(realAcc / 3600); realAcc = 0; }
      }
      if (btnHold) {
        btnHold.t += dt;
        if (btnHold.t > 0.45) { btnHold.n += dt; while (btnHold.n > 0.07) { btnHold.n -= 0.07; rules.estAdjust(btnHold.d); if (focusMode === 'est') hud.setFocus(focusText()); } }
      }
      updateReticle(dt);
      hud.tick(dt, rules.hintText());
      hud.updateClock(rules.clockInfo(), timeSpeed);

      renderer.render(sc.scene, sc.cam);
      raf = requestAnimationFrame(frame);
    }

    function reset() {
      an.reset();
      leaveFocus();
      rules.reset();
      hud.reset();
      held = null; stack = []; activeAction = null; activeItem = null; holdClockKey = false; timeQueue = 0; btnHold = null; pendLabel = '';
      fps.state.paused = false;
      fps.teleport(0);
      hud.setSpot(0, fps.spots[0], fps.spots.length);
      hud.updateLupa(sc.ST, rules.lastR, 0, null);
      renderCad();
    }

    const setRender = io.setRender;

    function enter(onBack) {
      back = onBack;
      // tela cheia e mouse preso no mesmo clique de "Fazer o ensaio": o aviso do navegador aparece uma vez só
      goFull();
      fps.enable(true);
      fps.requestLock();
      hud.curtain('Preparando a bancada de preparação da amostra…', function () {
        stage.classList.add('ens-on');
        hud.ui.hidden = false;
        open = true; lastT = 0;
        resize();
        setRender(true);
        fps.enable(true);
        reset();
        if (SND) SND.enter();
        if (root.matchMedia && root.matchMedia('(pointer: coarse)').matches) touchPosts();
        else if (!fps.state.locked) hud.menu(true);
        hud.toast('WASD anda · Shift ou espaço corre · clique pega/usa · botão direito aproxima · Esc abre o menu.', 'info');
        if (!raf) raf = requestAnimationFrame(frame);
      });
    }

    function exit() {
      hud.curtain('Voltando ao laboratório…', function () {
        open = false;
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        leaveFocus();
        selfUnlock = fps.state.locked;
        fps.enable(false);
        leaveFull();
        setRender(false);
        hud.ui.hidden = true;
        stage.classList.remove('ens-on');
        if (SND) SND.leave();
        if (back) back();
      });
    }

    const _t = {
      IT: sc.IT, ST: sc.ST, S: rules.getState, sc: sc, fps: fps, hud: hud,
      posOf: sc.posOf, hint: rules.hintText, umid: rules.umid, clock: rules.clockInfo,
      advance: rules.advance, grind: function (id, ds) { rules.grind(sc.IT[id], ds); },
      shake: function (id, ds) { rules.shake(sc.IT[id], ds); },
      click: clickStation,
      look: function (i) { leaveFocus(); fps.teleport(i); },
      focusOn: function (tg) { enterFocus(tg); },
      btn: function (st, k) { const b = sc.BTN.filter(function (x) { return x.st === st && x.k === k; })[0]; if (b) { pressBtn(b); btnHold = null; } return !!b; },
      reading: rules.reading,
      steps: rules.steps, issues: rules.issues,
      view: function () { return [fps.state.spotIndex, [fps.state.x, fps.state.y, fps.state.z], focusMode]; },
      held: function () { return held ? held.id : null; },
      hand: function () { return handList().map(function (c) { return c.id; }); },
      focus: function () { return focusMode; },
      // aponta a mira para um ponto do mundo
      aim: function (p) {
        const s = fps.state, dx = p[0] - s.x, dy = p[1] - s.y, dz = p[2] - s.z;
        s.yaw = Math.atan2(-dx, -dy);
        s.pitch = Math.atan2(dz, Math.hypot(dx, dy));
        fps.applyCamera();
      },
      screenOf: function (p) {
        const v = new T.Vector3(p[0], p[2], p[1]).project(sc.cam);
        const sz = io.size();
        return [(v.x + 1) / 2 * sz[0], (1 - v.y) / 2 * sz[1]];
      },
      put: function (h, x, y, z) {
        const it = sc.IT[h]; if (!canDrag(it)) return 'não pega';
        if (held && held !== it) clearHand();
        if (it.slot && it.slot[0] === 'des') rules.unseat(it);
        pickUp(it); held = null; hud.setHeldCard(null);
        an.glide(it, [x, y, z == null ? sc.Z : z], it.kind === 'mao' ? [0, 0, -Math.PI / 2] : [0, 0, 0], 0.22, function () { rules.readouts(); });
        return 'ok';
      },
      est: function (h, i) {
        const it = sc.IT[h]; if (!canDrag(it)) return 'não pega';
        if (held && held !== it) clearHand();
        pickUp(it); const why = rules.estCheck(it);
        if (why) { held = null; hud.setHeldCard(null); rules.returnHome(it, it.origin); return why; }
        held = null; hud.setHeldCard(null);
        rules.placeEst(it, i); return 'ok';
      },
      drop: function (h, tg) {
        const it = sc.IT[h]; if (!canDrag(it)) return 'não pega';
        if (held && held !== it) clearHand();
        if (it.slot && it.slot[0] === 'des') { rules.unseat(it); }
        pickUp(it);
        const r = rules.resolve(it, tg);
        held = null; hud.setHeldCard(null);
        if (r && r.go && tg !== 'est') { r.go(); return 'ok'; }
        if (r && r.msg) hud.toast(r.msg);
        rules.returnHome(it, tg == null ? homeOf(it) : it.origin);
        return r ? (r.msg || r.label) : 'bancada';
      }
    };

    // desmonta tudo: laço, ouvintes, câmera, interface e a cena do ensaio (o renderizador é do laboratório)
    let gone = false;
    function destroy() {
      if (gone) return;
      gone = true;
      if (open) {
        open = false;
        leaveFocus();
        selfUnlock = fps.state.locked;
        leaveFull();
        setRender(false);
        stage.classList.remove('ens-on');
        if (SND) SND.leave();
      }
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      io.destroy();
      fps.enable(false);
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
  else {
    root.EduSolosEnsaioAmo = make;
    root.EnsaioAmo = make;   // nome antigo, ainda aceito
  }
})(this);
