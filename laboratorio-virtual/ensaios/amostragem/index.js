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
    const io = root.EduSolosInteraction({ T: T, stage: stage, renderer: renderer, cam: sc.cam, scene: sc.scene });
    const NB = root.EduSolosAmoNotebook;
    const an = root.EduSolosAnim({
      T: T, reduce: reduce, posOf: sc.posOf, setPos: sc.setPos,
      grains: sc.grains, paint: sc.paint, grM: sc.grM, cam: sc.cam, scene: sc.root3
    });

    const SND = root.EduSolosSound ? root.EduSolosSound.get() : null;   // sons gerados no navegador (engine/sound.js)
    const AR = root.EduSolosAssayRunner;
    const coffee = root.EduSolosCoffee ? root.EduSolosCoffee.mount({ T: T, sc: sc, MT: sc.mats, gx: -48, gy: 492, px: -24, py: 476 }) : null;
    let boardAcc = 0;
    const guideArrow = AR.createGuideArrow(T, sc);
    const ghost = AR.createGhost(T, sc);
    let held = null, activeAction = null; // activeAction: 'grind' | 'shakeWait' | 'shake' | null
    let stack = [];                       // cápsulas a mais na mão (até 3 no total), na ordem em que foram pegas
    let holdT = 0;                        // tempo segurando o clique sobre a peneira: curto pega, longo peneira
    let activeItem = null, gestureT = 0;
    let lastTarget = null;
    let focusMode = null;   // null | 'est' (estufa de frente, com cursor livre) | 'look' (olhar de perto)
    let focusTarget = null, estHover = null;
    let selfUnlock = false;           // a própria página soltou o mouse (saída do ensaio): não abre o menu
    let btnHold = null, btnLit = null; // botão da estufa apertado (repete enquanto segura) e botão aceso sob o cursor
    let curX = 0, curY = 0, resT = 0; // posição do cursor em pixels do palco e timer de resultado
    let sndTimers = [];
    function afterSnd(fn, ms) {
      const id = setTimeout(function () {
        const idx = sndTimers.indexOf(id);
        if (idx >= 0) sndTimers.splice(idx, 1);
        if (open) fn();
      }, ms);
      sndTimers.push(id);
    }
    function clearSndTimers() { sndTimers.forEach(clearTimeout); sndTimers = []; }
    const REACH = 240, _mP = new T.Vector3(), _ringBB = new T.Box3(), _lookBB = new T.Box3();
    const retFilter = AR.createReticleFilter(0.35);
    const openState = function () { return lc.isOpen(); };
    let open = false;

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
        if (!openState()) return;
        if (on && inspector.isActive()) inspector.close();
        fps.state.paused = on;
        clock.setHold(false);
        if (!on) resume();
      },
      guide: function () { return { now: rules.hintText(held), steps: rules.steps(), issues: rules.issues() }; },
      onGuide3d: function () { const on = guideArrow.toggle(); hud.setGuide3d(on); hud.toast(on ? 'Guia 3D ligada.' : 'Guia 3D desligada.', 'info'); },
      onOrganize: function () { organizeBench(); },
      onReset: function () { reset(); }
    });
    hud.setGuide3d(guideArrow.isOn());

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
      onSeat: function (h) { detachFundoStack(h); },
      onDone: function () {
        leaveFocus();
        clearTimeout(resT);
        resT = setTimeout(function () {
          if (!open) return;
          const nxt = o.openNext && root.EduSolosAssays && root.EduSolosAssays.nextOf ? root.EduSolosAssays.nextOf('amo') : null;
          const nextOpt = nxt ? { label: nxt.n, fn: function () { exit(function () { o.openNext(nxt.id); }); } } : null;
          hud.showResult(NB.result(rules.getState(), sc, rules), function () { exit(); }, function () { reset(); resume(); }, nextOpt);
        }, reduce.matches ? 0 : 750);
      }
    });

    const fps = root.EduSolosFps({
      T: T, cam: sc.cam, canvas: cv, reduce: reduce, spots: sc.SPOTS, bounds: sc.BOUNDS, blocked: sc.BLOCKED, roomRect: sc.LR ? sc.LR.roomRect : null,
      onSpot: function (idx, spot) {
        hud.setSpot(idx, spot, fps.spots.length);
        hud.updateLupa(sc.ST, rules.lastR, idx, lastTarget);
      },
      // o mouse só se solta quando a pessoa aperta Esc (ou troca de janela): aí o menu abre, no lugar do antigo aviso
      onLock: function (locked) {
        if (!openState()) return;
        if (locked) return;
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
    // cursor: aparece no menu, no relógio, no resumo e nas vistas de perto
    function needCursor() { return hud.isMenuOpen() || hud.isTimeOpen() || hud.isResultOpen() || !!focusMode; }

    // o que está na mira: item, estação, vaga da estufa ou botão (o raio vem de engine/interaction.js)
    function pickRay(sx, sy, skip, objs) {
      sc.root3.updateMatrixWorld();
      const maxD = objs ? Infinity : (focusMode ? 260 : REACH);
      const hs = io.cast(sx, sy, objs || sc.root3.children, maxD);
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
            sc.IT[mId].g.getWorldPosition(_mP);
            if (hs[i].point.distanceTo(_mP) < 8.5) return { it: mId };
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

    function dropYawFor(it) {
      const base = (fps && fps.state ? fps.state.yaw : 0) + (it && it.holdRot ? it.holdRot[1] : 0);
      return base + ghost.getYaw();
    }
    function dropPointCenter(lift, preview) { return dropPointAt(0, 0, lift, null, preview); }
    function dropPointAt(sx, sy, lift, it, preview) {
      const obj = it || held;
      const dyaw = obj ? dropYawFor(obj) : 0;
      const opt = obj ? { item: obj, sc: sc, ignore: handList(), rot: obj.kind === 'mao' ? [0, dyaw, -Math.PI / 2] : [0, dyaw, 0], maxDist: focusMode ? 260 : REACH, preview: !!preview } : { maxDist: focusMode ? 260 : REACH };
      return io.dropAt(sx, sy, lift, sc.DROPS, opt);
    }

    function canDrag(it) {
      if (!it || !it.drag) return false;
      return true;
    }
    function attachFundoStack(f) {
      if (!f || f.kind !== 'fundo' || !f.sieve) return;
      const sv = f.sieve;
      f.g.add(sv.g);
      sv.g.position.set(0, 3.6, 0);
      sv.g.rotation.set(0, 0, 0);
      if (sv.tampa) {
        sv.g.add(sv.tampa.g);
        sv.tampa.g.position.set(0, 5.9, 0);
        sv.tampa.g.rotation.set(0, 0, 0);
      }
    }
    function detachFundoStack(f) {
      if (!f || f.kind !== 'fundo' || !f.sieve) return;
      const sv = f.sieve, p = sc.posOf(f);
      if (sv.g.parent !== sc.root3) sc.root3.add(sv.g);
      sc.setPos(sv, p[0], p[1], p[2] + 3.6);
      sv.g.rotation.set(0, 0, 0);
      if (sv.tampa) {
        if (sv.tampa.g.parent !== sc.root3) sc.root3.add(sv.tampa.g);
        sc.setPos(sv.tampa, p[0], p[1], p[2] + 9.5);
        sv.tampa.g.rotation.set(0, 0, 0);
      }
    }

    function showRing() { if (sc.ring) sc.ring.visible = false; }

    function isSnapTarget(it, tg) {
      if (!it || !tg) return false;
      if (tg === 'pires') return !!(coffee && it === coffee.xItem);
      if (tg === 'balC' || tg === 'balP' || tg === 'balS' || tg === 'est' || tg === 'des' || tg === 'rack') return true;
      if (tg === 'almofariz') return it.kind === 'mao';
      if (tg === 'fundo') return it.kind === 'sieve';
      if (sc.IT[tg] && sc.IT[tg].kind === 'sieve') return it.kind === 'tampa';
      return false;
    }

    function updateGhost(tg, lb, sx, sy) {
      if (!held || activeAction || an.isBusy() || inspector.isActive() || (coffee && held === coffee.xItem && coffee.isBusy())) {
        ghost.hide(); return;
      }
      if (tg) {
        if (lb && lb.ring && lb.kind === 'ok' && isSnapTarget(held, tg)) ghost.showSnapped(held, tg, true);
        else ghost.hide();
        return;
      }
      const dp = sx == null ? dropPointCenter(0, true) : dropPointAt(sx, sy, 0, null, true);
      const dyaw = dropYawFor(held);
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
      const inHand = handList();
      let moved = 0;
      Object.keys(sc.IT).forEach(function (k) {
        const it = sc.IT[k];
        if (!it || !it.drag || !it.home0) return;
        if (coffee && it === coffee.xItem) return;
        if (inHand.indexOf(it) >= 0) return;
        if (it.slot || it.inMor || it.onF || (it.kind === 'fundo' && it.sieve)) return;
        const cur = sc.posOf(it);
        const h = it.home0;
        const rot = it.restRot ? it.restRot.slice(0, 3) : (it.kind === 'mao' ? [0, 0, -Math.PI / 2] : [0, 0, 0]);
        let dest = it.kind === 'mao' ? [h[0], h[1], sc.Z + 3] : h.slice(0, 3);
        if (Math.hypot(cur[0] - dest[0], cur[1] - dest[1], cur[2] - dest[2]) < 2) return;
        if (io.freeSpotNear) dest = io.freeSpotNear(dest, it, sc, sc.DROPS, { ignore: inHand.concat([it]), rot: rot });
        an.glide(it, dest, rot, 0.28);
        moved++;
      });
      if (moved && SND) SND.put('bandeja');
      hud.toast(moved ? 'Bancada organizada.' : 'Tudo já está no lugar.', 'info');
    }

    function guideTarget() {
      const S = rules.getState();
      if (S.done) return null;
      const stage0 = function (c) {
        if (c.M3 == null) return 0; if (rules.empty(c)) return 1; if (c.M1 == null) return 2;
        if (c.slot && c.slot[0] === 'est') return 4; if (c.estH === 0) return 3; if (c.hot) return 5; if (c.M2 == null) return 6; return 7;
      };
      const st = sc.CAPS.map(stage0);
      const inEst = st.some(function (s) { return s >= 4; });
      const busyCap = st.some(function (s) { return s >= 2 && s < 7; });
      if (busyCap || (sc.IT.saco.lot && sc.IT.saco.lot.md > 0.05 && st.every(function (s) { return s < 2; }))) {
        if (!inEst) {
          const i = st.indexOf(Math.min.apply(null, st)), c = sc.CAPS[i], s = st[i];
          if (s === 0) return held === c ? 'balC' : c.id;
          if (s === 1) return held === sc.IT.concha ? (rules.empty(sc.IT.concha) ? 'saco' : c.id) : 'concha';
          if (s === 2) return held === c ? 'balC' : c.id;
          if (s === 3) return (S.estSP < 105 || S.estSP > 110 || (held && held.kind === 'capsula')) ? 'est' : c.id;
        } else {
          const out = sc.CAPS.filter(function (c, i) { return st[i] === 3; });
          if (out.length) return (held && held.kind === 'capsula') ? 'est' : out[0].id;
          const ins = sc.CAPS.filter(function (c, i) { return st[i] === 4; });
          if (ins.length) {
            const mh = Math.min.apply(null, ins.map(function (c) { return c.estOk; }));
            if (S.estSP < 105 || S.estSP > 110 || mh >= 16) return 'est';
            return null;
          }
          const hot = sc.CAPS.filter(function (c, i) { return st[i] === 5; });
          if (hot.length) {
            const fora = hot.filter(function (c) { return !(c.slot && c.slot[0] === 'des'); });
            if (fora.length) return (held && held.kind === 'capsula') ? 'des' : fora[0].id;
            return null;
          }
          const cold = sc.CAPS.filter(function (c, i) { return st[i] === 6; });
          if (cold.length) return (held && held.kind === 'capsula') ? 'balC' : cold[0].id;
        }
      }
      const co = sc.IT.concha.lot;
      if (co && co.md > 0.001 && sc.IT.saco.lot && sc.IT.saco.lot.md > 0.05) return held === sc.IT.concha ? 'saco' : 'concha';
      if (sc.IT.saco.lot && sc.IT.saco.lot.md > 0.05) return held === sc.IT.saco ? 'bandeja' : 'saco';
      const bd = sc.IT.bandeja.lot;
      if (bd && bd.w > 0.045) return held === sc.IT.bandeja ? 'balP' : null;
      if (!S.auto) {
        const mo = sc.IT.almofariz;
        if (rules.empty(mo)) return held === sc.IT.concha ? (rules.empty(sc.IT.concha) ? 'bandeja' : 'almofariz') : 'concha';
        if (mo.lot.br < 1) {
          if (sc.IT.maoB.inMor) return 'maoB';
          if (sc.IT.maoP.inMor) return 'maoP';
          return (held && held.kind === 'mao') ? 'almofariz' : 'maoB';
        }
        return held === sc.IT.almofariz ? 'bandeja' : 'almofariz';
      }
      if (bd && bd.md > 0.05 && !S.nsplit) return held === sc.IT.bandeja ? 'rep' : 'bandeja';
      const sv = sc.SIEVES.filter(function (s) { return s.onF && s.un && s.un.md > 0.001; })[0];
      if (sv) return sv.id;
      const fl = sc.IT.fundo.lot;
      if (fl && fl.md > 0.005) {
        const dk = Object.keys(sc.ST).filter(function (k) { return sc.ST[k].dest && sc.ST[k].dest.s === fl.sv && !S.dest[sc.ST[k].dest.k]; })[0];
        return held === sc.IT.fundo ? (dk || null) : 'fundo';
      }
      const remKey = Object.keys(sc.ST).filter(function (k) { return sc.ST[k].dest && !S.dest[sc.ST[k].dest.k]; })[0];
      if (!remKey) return null;
      return sc.ST[remKey].dest.s ? 'fundo' : 'bandeja';
    }

    // mão: um objeto, ou até três cápsulas de uma vez (a primeira é a que se usa no próximo clique)
    function heldCard() {
      if (!held) { hud.setHeldCard(null); return; }
      if (coffee && held === coffee.xItem) {
        const msg = coffee.xItem.coffeeLevel > 0.05 ? 'Segure o clique para beber. Clique curto pousa no balcão; Q devolve ao pires.' : 'Clique na garrafa de café aberta para servir. Q devolve emborcada ao pires.';
        hud.setHeldCard(['Xícara de café', msg]);
        return;
      }
      const inf = rules.infoText(held.id);
      if (stack.length) {
        inf[0] = inf[0] + ' (' + (stack.length + 1) + 'x na mão)';
        inf[1] = 'Também na mão: ' + stack.map(function (c) { return 'C-' + c.n; }).join(', ') + '. ' + inf[1];
      }
      hud.setHeldCard(inf);
    }
    function canStack(it) {
      return !!(held && held.kind === 'capsula' && it && it.kind === 'capsula' && it !== held && stack.indexOf(it) < 0 && stack.length < 2 && canDrag(it));
    }
    function nextHeld() { held = stack.shift() || null; if (held && held.g) held.g.visible = true; if (!held) { ghost.hide(); inspector.close(); } ghost.resetYaw(); heldCard(); }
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
      if (it.kind === 'tampa' && it.onS) {
        if (it.g.parent !== sc.root3) sc.root3.attach(it.g);
        it.onS.tampa = null; it.onS = null;
      }
      if (it.kind === 'sieve' && it.onF) {
        if (it.tampa) {
          const tp = it.tampa; tp.onS = null; it.tampa = null;
          if (tp.g.parent !== sc.root3) sc.root3.attach(tp.g);
          an.glide(tp, tp.home0.slice(0, 3), [0, 0, 0], 0.25);
        }
        if (it.g.parent !== sc.root3) sc.root3.attach(it.g);
        it.onF = false; sc.IT.fundo.sieve = null;
        it.origin = { p: it.home.slice(0, 3), slot: null, rot: [0, 0, 0] };
        const fs = rules.freeSlot('rack');
        if (fs >= 0) it.origin.slot = ['rack', fs];
      }
      if (it.kind === 'fundo' && it.sieve) {
        attachFundoStack(it);
      }
      if (it.kind === 'almofariz') {
        ['maoB', 'maoP'].forEach(function (k) {
          const p = sc.IT[k];
          if (p.inMor) { p.inMor = false; an.glide(p, [sc.MAO_X, p.rubber ? 74 : 83, sc.Z + 3], [0, 0, -Math.PI / 2], 0.3); }
        });
      }
      if (coffee && it === coffee.xItem) {
        coffee.onPick(it);
      } else {
        rules.unseat(it);
        rules.readouts();
      }
      if (extra) { it.g.visible = true; stack.push(it); }
      ghost.resetYaw();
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
      if (it.slot && it.slot[0] === 'est') {
        const room = 3 - handList().length;
        const list = [it].concat(sc.CAPS.filter(function (c) { return c !== it && c.slot && c.slot[0] === 'est'; })).slice(0, Math.max(1, room));
        list.forEach(pickUp);
        return;
      }
      pickUp(it);
    }

    // devolver leva a peça ao lugar dela na bancada (não à balança onde estava)
    function homeOf(it) {
      const h = it.home0 || it.origin.p;
      const rot = it.restRot ? it.restRot.slice(0, 3) : (it.kind === 'mao' ? [0, 0, -Math.PI / 2] : [0, 0, 0]);
      let p = it.kind === 'mao' ? [h[0], h[1], sc.Z + 3] : h.slice(0, 3);
      const slot = h[3] != null ? [h[3], h[4]] : null;
      if (!slot && io.freeSpotNear) {
        p = io.freeSpotNear(p, it, sc, sc.DROPS, { ignore: handList(), rot: rot });
      }
      return { p: p, slot: slot, rot: rot };
    }
    function putBack() {
      if (!held) return;
      if (coffee && held === coffee.xItem && coffee.isBusy()) return;
      const it = held;
      nextHeld();
      showRing(null);
      if (coffee && it === coffee.xItem) {
        coffee.onReturn(it, true);
        an.glide(it, it.home0.slice(0, 3), [0, 0, 0], 0.3, function () { if (SND) SND.put('xicara'); });
        return;
      }
      rules.returnHome(it, homeOf(it), function () { detachFundoStack(it); });
      if (SND) afterSnd(function () { SND.put(it.kind); }, 280);
    }

    function useHeld(tg, sx, sy) {
      const it = held;
      if (coffee && it === coffee.xItem) {
        if (tg === 'garrafa') { coffee.handleGarrafa(held, hud, SND); return; }
        if (tg === 'pires') { putBack(); return; }
      }
      const ti = sc.IT[tg];
      // outra cápsula na mira com cápsula na mão: vai junto (até três)
      if (ti && canStack(ti)) { grab(ti); return; }
      // várias cápsulas no dessecador: a tampa abre uma vez para todas
      if (tg === 'des' && it.kind === 'capsula' && stack.length) {
        const free = sc.ST.des.slots.filter(function (x) { return !x.it; }).length;
        const list = handList().filter(function (c) { return c.kind === 'capsula'; }).slice(0, free);
        if (!list.length) { hud.toast('O dessecador está cheio.'); return; }
        list.forEach(function (c) { if (c.g) c.g.visible = true; nextHeld(); });
        if (SND) {
          SND.hit('vidro', 0.8);
          list.forEach(function (_, j) { afterSnd(function () { SND.hit('aluminio_fino', 0.7); }, 600 + j * 180); });
          afterSnd(function () { SND.hit('vidro', 0.7); }, 950 + list.length * 180);
        }
        rules.putInDesMany(list);
        return;
      }
      const r = rules.resolve(it, tg);
      if (r && r.go) {
        ghost.hide();
        if (tg === 'est') { r.go(); return; }
        nextHeld();
        if (SND) { const temSolo = !rules.empty(it) || !!(it.un && it.un.md > 1e-5); if (/^(saco|concha|bandeja|almofariz|pan|fundo|sieve)$/.test(it.kind) && !/^bal/.test(tg) && temSolo) SND.solo(0.8); else SND.put(it.kind); }
        r.go();
        return;
      }
      if (r && r.msg) { hud.toast(r.msg); if (SND) SND.no(); return; }
      if (r) return;
      // soltar na bancada ou no chão, onde a mira aponta (preservando orientação da mão conforme o jogador)
      const dp = dropPointAt(sx || 0, sy || 0, 0);
      if (dp) {
        const yaw = dropYawFor(it);
        nextHeld();
        const rot = it.kind === 'mao' ? [0, yaw, -Math.PI / 2] : [0, yaw, 0];
        if (coffee && it === coffee.xItem) coffee.onReturn(it, false);
        an.glide(it, [dp[0], dp[1], dp[2] + (it.kind === 'mao' ? 3 : 0)], rot, 0.22, function () { detachFundoStack(it); rules.readouts(); if (SND) SND.put(it.kind); });
      } else if (io.wasDropBlocked && io.wasDropBlocked()) {
        hud.toast('Sem espaço livre aqui — aponte para uma área vazia ou aperte Q para devolver.');
        if (SND) SND.no();
      } else {
        const DROP_HINT = {
          capsula: 'Aponte para a bancada ou leve a cápsula à balança, estufa ou dessecador. Q devolve ao lugar.',
          concha: 'Aponte para a bancada para soltar a concha. Q devolve ao lugar.',
          saco: 'Aponte para a bancada para soltar a bacia. Q devolve ao lugar.',
          bandeja: 'Aponte para a bancada ou para o chão junto ao repartidor para soltar. Q devolve ao lugar.',
          almofariz: 'Aponte para a bancada para soltar o almofariz. Q devolve ao lugar.',
          mao: 'Aponte para a bancada ou para o almofariz para soltar a mão de gral. Q devolve ao lugar.',
          sieve: 'Aponte para a bancada ou sobre o fundo da peneira para soltar. Q devolve ao lugar.',
          fundo: 'Aponte para a bancada para soltar o fundo. Q devolve ao lugar.'
        };
        hud.toast(DROP_HINT[it.kind] || 'Aponte para uma superfície livre da bancada para soltar. Q devolve ao lugar.');
      }
    }

    function clickStation(k) {
      if (coffee && k === 'garrafa') { coffee.handleGarrafa(held, hud, SND); return; }
      if (k === 'est') { toggleEstDoor(); return; }
      if (k === 'caderno') { hud.toggleCad(renderCad); if (SND) SND.page(); return; }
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
      _lookBB.setFromObject(t.g);
      const c = [(_lookBB.min.x + _lookBB.max.x) / 2, (_lookBB.min.z + _lookBB.max.z) / 2, (_lookBB.min.y + _lookBB.max.y) / 2];
      const size = Math.max(_lookBB.max.x - _lookBB.min.x, _lookBB.max.y - _lookBB.min.y, _lookBB.max.z - _lookBB.min.z);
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
      if (tg === 'est') { toggleEstDoor(); return; }
      if (!sc.IT[tg] && !sc.ST[tg]) return;
      if (focusMode) leaveFocus();
      focusMode = 'look'; focusTarget = tg;
      fps.setFocus(sc.FOC[tg] || lookPose(tg));
      hud.setFocus(focusText());
    }
    function toggleEstDoor(forceOpen) {
      const want = forceOpen !== undefined ? !!forceOpen : !sc.ST_EST.open;
      if (want === sc.ST_EST.open) return;
      rules.setDoor(want);
      if (SND) SND.porta();
    }
    function enterEstFocus() {
      // Sem zoom forçado na estufa: apenas abre a porta e permite colocar/tirar cápsulas em 1ª pessoa
      toggleEstDoor(true);
      if (held && held.kind === 'capsula') {
        const why = rules.estCheck(held);
        if (why) { hud.toast(why); return; }
        let n = 0;
        while (held && held.kind === 'capsula' && !rules.estCheck(held)) { const h = held; if (h.g) h.g.visible = true; nextHeld(); rules.placeEst(h); n++; }
        if (held && n) hud.toast(rules.estCheck(held));
      }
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
    // botões interativos (+ / - da estufa) acessíveis em 1ª pessoa e na vista de perto
    function btnAt(sx, sy) {
      const bs = focusMode ? sc.BTN.filter(function (b) { return b.st === focusTarget; }) : sc.BTN;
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
      while (held && held.kind === 'capsula' && !rules.estCheck(held)) { const h = held; if (h.g) h.g.visible = true; nextHeld(); rules.placeEst(h); n++; }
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

    // ---- tempo (delegado a engine/assay-runner.js)
    function queueTime(dh) { clock.queue(dh); }
    function timeWin(on) { clock.win(on); }
    function stepTime(dt) { return clock.step(dt); }

    // ---- tela cheia (engine/interaction.js)
    const goFull = io.goFull, leaveFull = io.leaveFull, toggleFull = io.toggleFull;

    // ---- ponteiro
    // todos os ouvintes ficam guardados para o destroy() tirar
    const on = io.on;
    on(cv, 'contextmenu', function (e) { if (open) e.preventDefault(); });

    // o clique da mira (ou do cursor, perto de um objeto): pega, usa o que está na mão ou mostra a ficha
    function act(tg, sx, sy) {
      if (held) {
        if (coffee && coffee.pointerDown(tg, sx, sy, held, function (t2, x2, y2) { useHeld(t2, x2, y2); }, hud, SND)) return;
        // Peneiramento na mão: segurar clique segurando o fundo com peneira carregada agita o conjunto inteiro
        if (held.kind === 'fundo' && held.sieve && held.sieve.un && held.sieve.un.md > 1e-5) {
          activeAction = 'handShakeWait'; activeItem = held; holdT = 0; activeItem._dropTg = tg; activeItem._dropSx = sx; activeItem._dropSy = sy; return;
        }
        useHeld(tg, sx, sy); return;
      }
      if (!tg) return;
      const it = sc.IT[tg];
      if (it && it.kind === 'mao' && it.inMor) { activeAction = 'grindWait'; activeItem = it; holdT = 0; return; }
      if (it && it.kind === 'sieve' && it.onF && it.tampa) {
        hud.toast('Retire a tampa primeiro (clique na tampa) ou clique no fundo para pegar o conjunto.', 'info');
        return;
      }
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
      if (inspector.isActive()) { inspector.onPointerDown(e); return; }
      const nd = io.ndc(px, py), sx = nd[0], sy = nd[1];
      if (focusMode) { focusDown(sx, sy, e.button); return; }
      if (!fps.state.locked && e.pointerType !== 'touch') { fps.requestLock(); return; }
      if (e.button === 2) { enterFocus(pickCenter(held)); return; }
      if (e.button !== 0 || an.isBusy()) return;
      const b0 = btnAt(0, 0);
      if (b0) { pressBtn(b0); return; }
      act(pickCenter(held), 0, 0);
    });

    on(doc, 'mousemove', function (e) {
      if (open && inspector.isActive()) inspector.onPointerMove(e);
    });
    on(cv, 'pointermove', function (e) {
      if (!open) return;
      if (inspector.isActive()) { inspector.onPointerMove(e); return; }
      if (fps.state.locked && fps.state.cursor) return;
      const r = cv.getBoundingClientRect();
      curX = e.clientX - r.left; curY = e.clientY - r.top;
    });

    on(doc, 'pointerup', function () {
      inspector.onPointerUp();
      if (coffee) coffee.pointerUp();
      if (SND) SND.stopRub();
      // clique curto segurando o conjunto de peneiramento: pousa/usa normalmente
      if (activeAction === 'handShakeWait' && activeItem) {
        const tg0 = activeItem._dropTg, sx0 = activeItem._dropSx, sy0 = activeItem._dropSy;
        activeAction = null; activeItem = null;
        useHeld(tg0, sx0, sy0); return;
      }
      if ((activeAction === 'shakeWait' || activeAction === 'grindWait') && activeItem && canDrag(activeItem)) { const it = activeItem; activeAction = null; activeItem = null; grab(it); return; }
      if (activeAction === 'shake' && activeItem) {
        const f = sc.posOf(sc.IT.fundo);
        an.glide(activeItem, [f[0], f[1], f[2] + 3.6], [0, 0, 0], 0.14);
      }
      activeAction = null;
      activeItem = null;
      btnHold = null;
    });

    // a roda não faz nada no ensaio (o botão direito é que chega perto), mas também não rola a página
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
      // Esc: fecha o relógio ou a vista de perto; fora disso, abre e fecha o menu
      if (k === 'escape') {
        e.preventDefault();
        if (inspector.isActive()) inspector.close();
        else if (hud.isTimeOpen()) timeWin(false);
        else if (hud.isMenuOpen()) hud.menu(false);
        else if (hud.isResultOpen()) return;
        else if (focusMode) leaveFocus();
        else hud.menu(true);
        return;
      }
      if (k === 'v') {
        if (!hud.isTimeOpen() && !hud.isMenuOpen() && !hud.isResultOpen() && held) {
          inspector.toggle(held);
          if (inspector.isActive()) ghost.hide();
        }
        return;
      }
      if (k === 'f') {
        if (!hud.isTimeOpen() && !hud.isMenuOpen() && !hud.isResultOpen() && held) {
          inspector.toggle(held);
          if (inspector.isActive()) ghost.hide();
          return;
        }
        toggleFull(); return;
      }
      if (hud.isTimeOpen() || hud.isMenuOpen() || hud.isResultOpen()) return;
      if (k === 'g') {
        const on = guideArrow.toggle();
        hud.setGuide3d(on);
        hud.toast(on ? 'Guia 3D ligada.' : 'Guia 3D desligada.', 'info');
        return;
      }
      if (k === 'r') { timeWin(true); return; }
      if (k === 'q') {
        if (held) { putBack(); return; }
        if (lastTarget && sc.IT[lastTarget] && sc.IT[lastTarget].kind === 'mao' && sc.IT[lastTarget].inMor) {
          const pm = sc.IT[lastTarget]; pm.inMor = false;
          an.glide(pm, [sc.MAO_X, pm.rubber ? 74 : 83, sc.Z + 3], [0, 0, -Math.PI / 2], 0.28);
          if (SND) afterSnd(function () { SND.put('mao'); }, 240);
          return;
        }
        if (focusMode) leaveFocus();
        return;
      }
      if (k === 'c') { hud.toggleCad(renderCad); if (SND) SND.page(); return; }
      if (k === '1' || k === '2' || k === '3' || k === '4') { queueTime([0, 1 / 6, 1, 6, 24][parseInt(k, 10)]); return; }
      if (k === 't') {
        clock.setHold(true); e.preventDefault();
      }
    });
    on(doc, 'keyup', function (e) {
      const k = e.key.toLowerCase();
      if (k === 't') clock.setHold(false);
    });
    on(root, 'blur', function () { clock.setHold(false); });

    const resize = io.resize;
    io.observe(function () { return open; });

    // rótulo do que está na mira (ou sob o cursor)
    function labelFor(tg, sx, sy) {
      if (coffee) {
        const clb = coffee.labelFor(tg, held);
        if (clb) return clb;
      }
      if (held && sc.IT[tg] && canStack(sc.IT[tg])) return { kind: 'ok', text: 'Pegar também a ' + sc.IT[tg].name.toLowerCase(), ring: false };
      if (held && tg === 'des' && held.kind === 'capsula' && stack.length) return { kind: 'ok', text: 'Pôr as ' + handList().length + ' cápsulas no dessecador', ring: true };
      if (held) {
        const r = rules.resolve(held, tg);
        if (r) return { kind: r.go ? 'ok' : 'no', text: r.label, ring: true };
        const dp = sx == null ? dropPointCenter(0, true) : dropPointAt(sx, sy, 0, null, true);
        if (!dp && io.wasDropBlocked && io.wasDropBlocked()) return { kind: 'no', text: 'Sem espaço livre aqui' };
        return { kind: dp ? 'hit' : '', text: dp ? 'Soltar ' + held.name.toLowerCase() : '' };
      }
      if (!tg) return { kind: '', text: '' };
      const it = sc.IT[tg], st = sc.ST[tg];
      let text = it ? 'Pegar ' + it.name.toLowerCase() : (st ? st.name : '');
      if (it && it.kind === 'mao' && it.inMor) text = 'Clique: pegar · segure: destorroar';
      else if (it && it.kind === 'tampa' && it.onS) text = 'Retirar tampa da peneira';
      else if (it && it.kind === 'sieve' && it.onF && it.tampa) text = 'Retire a tampa antes ou clique no fundo';
      else if (it && it.kind === 'sieve' && it.onF) text = 'Separar ' + it.name.toLowerCase() + ' do fundo';
      else if (it && it.kind === 'fundo' && it.sieve) text = it.sieve.un ? 'Pegar conjunto (segure o clique para peneirar)' : 'Pegar conjunto de peneiramento';
      else if (it && it.slot && it.slot[0] === 'des') text = 'Tirar a ' + it.name.toLowerCase() + ' do dessecador';
      else if (tg === 'est') text = sc.ST_EST.open ? 'Fechar a estufa' : 'Abrir a estufa';
      else if (tg === 'caderno') text = 'Caderno (C)';
      return { kind: 'hit', text: text };
    }
    function updateReticle(dt) {
      if (needCursor()) { hud.setReticleShown(false); ghost.hide(); hoverAt(curX, curY); return; }
      hud.setReticleShown(!inspector.isActive());
      if (inspector.isActive()) { ghost.hide(); hud.setReticle('', ''); return; }
      // girando a mão de gral, peneirando ou com uma animação em curso, nada de rótulo: só a ação
      if (activeAction || an.isBusy()) { retFilter.reset(); ghost.hide(); hud.setReticle('', ''); return; }
      const b0 = btnAt(0, 0);
      lightBtn(b0);
      if (b0) {
        ghost.hide();
        lastTarget = 'est';
        hud.setReticle('hit', BTN_TXT[b0.k] + ' (' + Math.round(rules.getState().estSP) + ' °C)');
        return;
      }
      const tg = pickCenter(held);
      lastTarget = tg;
      const lb = labelFor(tg);
      updateGhost(tg, lb, null, null);
      hud.updateLupa(sc.ST, rules.lastR, fps.state.spotIndex, tg);
      // o rótulo espera um instante parado no mesmo alvo, para não piscar a cada objeto que passa pela mira
      if (!retFilter.push(lb.text, dt)) hud.setReticle(lb.text ? lb.kind : '', '');
      else hud.setReticle(lb.kind, lb.text);
    }

    function onFrame(dt) {
      an.step(dt);
      if (coffee) coffee.step(dt, sc.cam, held);
      if (inspector.isActive()) {
        if (held) inspector.update(held);
        else inspector.close();
      } else if (held && activeAction !== 'handShake' && !(coffee && held === coffee.xItem && (coffee.isPouring() || coffee.isDrinking()))) {
        an.updateHeldSlot(held, sc.cam, dt, fps.state.bobPhase, fps.state.bobAmt, 0);
        for (let si = 0; si < stack.length; si++) {
          if (stack[si] && stack[si].g) {
            stack[si].g.visible = true;
            an.updateHeldSlot(stack[si], sc.cam, dt, fps.state.bobPhase, fps.state.bobAmt, si + 1);
          }
        }
      }
      const clockPaused = fps.state.paused || hud.isMenuOpen() || hud.isTimeOpen() || hud.isResultOpen();
      const timeSpeed = clock.step(dt, clockPaused);

      if (activeAction === 'grindWait' && activeItem) {
        holdT += dt;
        if (holdT >= 0.18) { activeAction = 'grind'; gestureT = 0; if (SND) SND.rub('grind'); }
      } else if (activeAction === 'grind' && activeItem) {
        gestureT += dt * 7;
        const ox = activeItem.gx || 0, oy = activeItem.gy || 0;
        const nx = Math.cos(gestureT) * 3.4, ny = Math.sin(gestureT) * 3.4;
        rules.pestlePose(activeItem, nx, ny);
        rules.grind(activeItem, Math.hypot(nx - ox, ny - oy));
      } else if (activeAction === 'handShakeWait' && activeItem) {
        holdT += dt;
        if (holdT >= 0.18) { activeAction = 'handShake'; gestureT = 0; if (SND) SND.rub('peneira'); }
      } else if (activeAction === 'handShake' && activeItem && activeItem.sieve) {
        gestureT += dt * 11.5;
        sc.cam.updateMatrixWorld();
        // Movimento circular + lateral de peneiramento na mão (fundo + peneira + tampa juntos)
        const sx = Math.cos(gestureT) * 5.2;
        const sz = Math.sin(gestureT) * 3.2;
        const sy = Math.sin(gestureT * 2) * 1.1;
        const off = new T.Vector3(6 + sx, -14 + sy, -40 + sz).applyMatrix4(sc.cam.matrixWorld);
        activeItem.g.position.lerp(off, 0.45);
        const eu = new T.Euler().setFromQuaternion(sc.cam.quaternion, 'YXZ');
        const q = new T.Quaternion().setFromEuler(new T.Euler(0.12 + Math.sin(gestureT) * 0.08, eu.y + Math.sin(gestureT * 0.5) * 0.15, Math.cos(gestureT) * 0.12, 'YXZ'));
        activeItem.g.quaternion.slerp(q, 0.45);
        rules.shake(activeItem.sieve, dt * 22);
        if (!activeItem.sieve.un) {
          if (SND) SND.stopRub();
          activeAction = null; activeItem = null;
          hud.toast('Peneiramento concluído! Pouse na balança ou despeje na bandeja.', 'ok');
        }
      }

      // cursor desenhado enquanto o mouse está preso e há algo para apontar
      fps.setCursor(needCursor() && fps.state.locked);
      rules.tickReal(dt);
      if (btnHold) {
        btnHold.t += dt;
        if (btnHold.t > 0.45) { btnHold.n += dt; while (btnHold.n > 0.07) { btnHold.n -= 0.07; rules.estAdjust(btnHold.d); if (focusMode === 'est') hud.setFocus(focusText()); } }
      }
      updateReticle(dt);
      hud.tick(dt, rules.hintText());
      const clkInfo = rules.clockInfo();
      hud.updateClock(clkInfo, timeSpeed);
      if (sc.LR && sc.LR.setTime) sc.LR.setTime(clkInfo.h);
      boardAcc += dt;
      if (boardAcc >= 0.25) {
        boardAcc = 0;
        if (sc.LR && sc.LR.setBoardDone) {
          const stp = rules.steps();
          const bDone = (stp[0] && stp[0].done && stp[1] && stp[1].done ? 1 : 0)
            + (stp[2] && stp[2].done && stp[3] && stp[3].done ? 1 : 0)
            + (stp[4] && stp[4].done ? 1 : 0)
            + (stp[5] && stp[5].done ? 1 : 0)
            + (stp[6] && stp[6].done ? 1 : 0)
            + (stp[7] && stp[7].done && stp[8] && stp[8].done ? 1 : 0);
          sc.LR.setBoardDone(bDone);
        }
      }
      const gTg = (hud.isMenuOpen() || hud.isTimeOpen() || hud.isResultOpen()) ? null : guideTarget();
      guideArrow.update(dt, (gTg && lastTarget === gTg) ? null : gTg);
    }

    function reset() {
      clearTimeout(resT); clearSndTimers();
      an.reset();
      if (coffee) coffee.reset();
      leaveFocus();
      rules.reset();
      hud.reset();
      sc.CAPS.forEach(function (c) { if (c.g) c.g.visible = true; });
      held = null; stack = []; activeAction = null; activeItem = null; boardAcc = 0; clock.reset(); btnHold = null; retFilter.reset(); inspector.close(); ghost.hide(); ghost.resetYaw(); guideArrow.reset();
      if (sc.LR && sc.LR.setTime) sc.LR.setTime(0);
      if (sc.LR && sc.LR.setBoardDone) sc.LR.setBoardDone(0);
      fps.state.paused = false;
      fps.teleport(0);
      hud.setSpot(0, fps.spots[0], fps.spots.length);
      hud.updateLupa(sc.ST, rules.lastR, 0, null);
      renderCad();
    }

    const lc = AR.createLifecycle({
      stage: stage, renderer: renderer, sc: sc, io: io, fps: fps, hud: hud, an: an, SND: SND,
      goFull: goFull, leaveFull: leaveFull,
      enterText: 'Preparando a bancada de preparação da amostra…',
      enterToast: 'WASD anda · Shift ou espaço corre · clique pega/usa · botão direito aproxima · Esc abre o menu.',
      onReset: function () { open = true; reset(); },
      onTouchPosts: touchPosts,
      onLeaveFocus: leaveFocus,
      onSelfUnlock: function (v) { selfUnlock = v; },
      onBeforeExit: function () { clearTimeout(resT); clearSndTimers(); if (SND) SND.stopRub(); inspector.close(); ghost.hide(); guideArrow.reset(); open = false; },
      onBeforeDestroy: function () { clearTimeout(resT); clearSndTimers(); if (SND) SND.stopRub(); inspector.close(); ghost.destroy(); guideArrow.reset(); open = false; },
      onFrame: onFrame
    });
    function enter(onBack) { lc.enter(onBack); }
    function exit(after) { lc.exit(after); }
    function destroy() { lc.destroy(); }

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
      aim: function (p) { AR.aimAt(fps, p); },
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

    return { enter: enter, exit: exit, destroy: destroy, isOpen: openState, _s: rules.getState, _scene: sc.scene, _cam: sc.cam, _ui: hud.ui, _t: _t };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = make;
  else {
    root.EduSolosEnsaioAmo = make;
    root.EnsaioAmo = make;   // nome antigo, ainda aceito
  }
})(this);
