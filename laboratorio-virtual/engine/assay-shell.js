// Motor dos ensaios do EduSolos: a casca que todo ensaio em primeira pessoa usa.
// Mão (com várias peças), mira, rótulos, holograma, gestos de segurar o clique, vistas de perto, teclado, relógio,
// caderno, seta-guia, café, reinício e resultado. O index.js de cada ensaio só diz o que ele tem de próprio.
//
// EduSolosShell.create(o, cfg): o vem do laboratório; cfg:
//   id, short, title, enterText      nomes
//   keys                             teclas a mais na lista de controles: [['Segurar', 'Mexer'], ...]
//   coffee                           { gx, gy, px, py }: lugar do café na bancada
//   scene(ctx), notebook             a cena e o caderno do ensaio
//   rules(sh, cb)                    cria as regras; cb são os avisos que elas dão à casca
//   hand                             { kind, max }: a peça que se leva em grupo
//   label(tg, it, st)                rótulo próprio de mão vazia, ou null para o padrão
//   inside(id, held)                 peças dentro de outra, com prioridade na mira: { ids, near } ou null
//   redirect(tg, held)               troca o alvo da mira, com ou sem algo na mão (a peça já guardada vale pelo equipamento)
//   gestures                         { tipo: { start(h), step(dt, h), end(h), pose } }; step devolve 'fim' para acabar
//   on                               ganchos: press, pickUp, grab, use, sendHome, land, focus, hover, release, frame, reset, close
//   lookPose, freeCad                vista de perto própria; caderno aberto sem soltar a câmera
//
// resolve(h, tg) devolve { label, go, msg, fit }: go faz, msg explica a recusa e fit ([x, y, z], [rx, ry, rz], peça) é onde a
// peça encaixa (a da mão, se não disser outra). O holograma só aparece com fit, e uma estação com vaga (slots) atrai a peça solta perto dela.
// Contrato das regras: reset, getState, resolve(h, tg), next(h, posto), steps, issues, infoText(id), clockInfo, timeSugs,
// advance(h), tickReal(dt) e, se houver: tap(tg), holdKind(tg), heldHoldKind(h), onPick(it) (devolve a recusa),
// onDrop(it, aoLugar), rate(ritmo), readings(), session (EduSolosSystems.sessions), peek(alvo, mão) (mostrador ao olhar uma peça).
(function (root) {
  'use strict';
  const REACH = 240, REACH_FOCUS = 260, HOLD_MIN = 0.2;
  const ART = { concha: 'a', pisseta: 'a', capsula: 'a', placa: 'a', proveta: 'a', proveta1000: 'a', proveta250: 'a', bagueta: 'a', escova_malha: 'a', frig: 'a', esp: 'a', vidro: 'a', bandeja: 'a', saco: 'a', pan: 'a', sieve: 'a', tampa: 'a', mao: 'a', xicara: 'a', fosforo: 'os', bola: 'a', band_cap: 'a', regua: 'a', sobrecarga: 'a' };

  function create(o, cfg) {
    const T = o.T, renderer = o.renderer, stage = o.stage, reduce = o.reduce, cv = renderer.domElement, doc = document;
    const H = cfg.on || {}, GEST = cfg.gestures || {}, AR = root.EduSolosAssayRunner;
    const soils = root.EduSolosSoil.resolve(o.soilConfig, o.soilChoice);
    const sc = cfg.scene({ T: T, kit: o.kit, soils: soils, soil: soils[0], B: o.B, labOpt: o.labOpt });
    const io = root.EduSolosInteraction({ T: T, stage: stage, renderer: renderer, cam: sc.cam, scene: sc.scene });
    const an = root.EduSolosAnim({ T: T, reduce: reduce, posOf: sc.posOf, setPos: sc.setPos, grains: sc.grains, paint: sc.paint, grM: sc.grM, drops: sc.drops, cam: sc.cam, scene: sc.root3 });
    const SND = root.EduSolosSound ? root.EduSolosSound.get() : null;
    const coffee = root.EduSolosCoffee && cfg.coffee ? root.EduSolosCoffee.mount(Object.assign({ T: T, sc: sc, MT: sc.mats }, cfg.coffee)) : null;
    const isCup = function (it) { return !!(coffee && it && it === coffee.xItem); };

    // vidro com o fundo no mesmo plano do tampo tremula quando a câmera anda: sobe meio milímetro
    (function () {
      const b = new T.Box3(), Z = sc.Z; if (Z == null) return; sc.scene.updateMatrixWorld(true);
      [sc.IT, sc.ST].forEach(function (d) { Object.keys(d).forEach(function (k) { if (d[k].g === sc.scene) return; d[k].g.traverse(function (m) { if (!m.isMesh || !m.material.transparent || m.material.opacity === 0 || m.userData.ns) return; b.setFromObject(m); if (Math.abs(b.min.y - Z) < 0.03 && b.max.y - b.min.y > 0.2) m.position.y += 0.05; }); }); });
    })();
    // a porta da sala abre e fecha com um clique
    const porta = sc.LR && sc.LR.porta; if (porta) { const g = porta.alvo(T); g.userData.st = 'portaLab'; sc.root3.add(g); sc.ST.portaLab = { id: 'portaLab', g: g, slots: [], name: 'Porta do laboratório' }; }
    const luvas = root.EduSolosOven ? root.EduSolosOven.luvas(T) : null;
    let open = false, held = null, stack = [], hold = null, capturing = false;
    let focusOn = false, focusT = 0, quiet = false, selfUnlock = false, curX = 0, curY = 0, lastTarget = null, hoverSig = '';
    let timers = [], rubT = 0, peeking = false, fimPend = false, espera = null, esperaT = 0;
    const retFilter = AR.createReticleFilter(0.3), arrow = AR.createGuideArrow(T, sc), contato = AR.createContactShadows(T, sc), ghost = AR.createGhost(T, sc);
    const hands = Object.assign({ kind: null, max: 1 }, cfg.hand);

    // kind pode ser uma lista: cada tipo só se junta com o mesmo tipo
    function junta(a, b) { return !!a && !!b && !!hands.kind && [].concat(hands.kind).indexOf(a.kind) >= 0 && a.kind === b.kind && !a.sozinha && !b.sozinha && (!hands.pode || hands.pode(b)); }
    // ---- sons pedidos pelas regras, com os mesmos nomes em todos os ensaios
    function after(fn, ms) { const id = setTimeout(function () { timers = timers.filter(function (x) { return x !== id; }); if (open) fn(); }, ms); timers.push(id); return id; }
    function stopTimers() { timers.forEach(clearTimeout); timers = []; clearTimeout(rubT); }
    function rubFor(kind, ms) { clearTimeout(rubT); SND.rub(kind); rubT = setTimeout(function () { SND.stopRub(); }, ms); }
    // agua e rub com 'corre' (ou sem tipo) duram até o 'stop'; 'jato' é um trecho curto. liga e desliga: motores e chamas
    const SOUND = {
      put: function (a) { SND.put(a); }, pick: function (a) { SND.pick(a); }, solo: function (a) { SND.solo(0.55, a); }, pasta: function () { SND.toca('pasta_toque'); }, torrao: function () { SND.crack(); }, quebra: function () { SND.toca('torrao_leve'); },
      agua: function (a) { SND.agua(a === 'jato' ? 0.9 : 0, a); }, rub: function (a) { SND.rub(a || 'suave'); }, stop: function () { SND.stopRub(); }, pano: function () { rubFor('pano', 1000); }, agitar: function () { rubFor('agitar', 3500); },
      liga: function (a) { SND.aparelho(a, true); }, desliga: function (a) { SND.aparelho(a, false); }, chave: function () { SND.toca('chave'); }, golpe: function () { SND.toca('golpe'); },
      ceramica: function () { SND.hit('ceramica'); }, vidro: function () { SND.hit('vidro'); }, gota: function () { SND.toca('gota'); }, beep: function () { SND.beep(); }, porta: function () { SND.portaEstufa(); },
      fosforo: function () { SND.fosforo(); }, fogo: function (a) { SND.aparelho('fogo', true, a || 1); }, rosca: function (a) { SND.rosca(a !== 'fechar'); }, esferas: function () { SND.esferas(); }
    };
    function sound(k, a) { if (SND && SOUND[k]) SOUND[k](a); }

    // ---- interface
    const base = [['WASD', 'Andar'], ['Shift / espaço', 'Correr'], ['Clique', 'Pegar / usar']].concat(cfg.keys || [],
      [['Scroll', 'Girar ao pousar'], ['Botão direito', 'Aproximar'], ['Q', 'Devolver']], hands.max > 1 ? [['X', 'Trocar a peça da mão']] : [],
      [['C', 'Caderno'], ['G', 'Seta-guia'], ['E', 'Etapas'], ['R / T', 'Tempo'], ['V', 'Avançar a espera']]);
    function toggleArrow() { const on = arrow.toggle(); hud.setGuide3d(on); hud.toast(on ? 'Seta-guia ligada.' : 'Seta-guia desligada.', 'info'); }
    const hud = root.EduSolosHud({
      stage: stage, reduce: reduce, short: cfg.short, title: cfg.title, controls: base, wideCad: cfg.wideCad !== false,
      onGraficos: function (v) { return io.graficos ? io.graficos(v) : null; }, mobKeys: cfg.keys || [], onPrimeiros: function () { prim.start(true); }, onSkipPrimeiros: function () { prim.skip(); },
      onExit: function () { exit(); }, onCad: function () { hud.toggleCad(renderCad); }, onPula: function () { pulaEspera(); }, onArrasta: function (n, p, solta) { if (rules.cadDrag) { rules.cadDrag(n, p, solta); renderCad(); } }, onCadFechou: function () { if (!fimPend) return; fimPend = false; after(showResult, reduce.matches ? 0 : 250); }, onFull: function () { io.toggleFull(); },
      onTime: function (dh) { clock.queue(dh); }, onTimeWin: function (on) { clock.win(on); }, onFocusBack: function () { leaveFocus(); },
      onResultClose: function () { resume(); }, onPost: function (i) { leaveFocus(); fps.teleport(i); },
      onMenu: function (on) { if (!lc.isOpen()) return; fps.state.paused = on; clock.setHold(false); if (!on) resume(); },
      guide: function () { return { now: '', steps: rules.steps(), issues: rules.issues() }; },
      onGuide3d: toggleArrow, onOrganize: organize, onReset: restart,
      onMove: function (sx, sy, run) { fps.setMove(sx, sy, run); },
      onAction: function (down) {
        if (!open) return;
        if (SND) SND.wake();
        if (down) {
          if (blocked() || an.isBusy()) return;
          if (drop && drop.active()) { capturing = true; drop.hold(true); return; }
          const had = held;
          press(target(0, 0), 0, 0);
          if (cfg.leaveOnPick && focusOn && held && held !== had) leaveFocus();
        } else {
          release();
        }
      },
      onReturn: function () { if (open && !blocked()) KEYS.q(); },
      onActionMove: function (dx, dy) { if (open && hold && hold.t >= HOLD_MIN && GEST[hold.hk.k] && GEST[hold.hk.k].move) GEST[hold.hk.k].move(dx, dy); },
      onTap: function (x, y) { const r = cv.getBoundingClientRect(); toca(x - r.left, y - r.top); },
      onAlt: function () { if (open && held && !blocked() && !an.isBusy()) useHeld(null, 0, 0); },
      onSwap: function () { if (open && !blocked()) swapHeld(); },
      onMobile: function (on) {
        if (on && open) {
          touchPosts();
          try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {}); } catch (e) { /* ignore */ }
        }
      }
    });
    hud.setGuide3d(arrow.isOn());
    // Automático desceu o nível no meio do ensaio: avisa uma vez, com o caminho para trocar
    if (root.EduSolosGraficos) io.on(root.EduSolosGraficos, 'muda', function (d) {
      if (d.porQue === 'auto' && open) hud.toast('Gráficos ajustados para ' + root.EduSolosGraficos.NOMES[d.nivel] + ', para o ensaio rodar sem travar. Dá para trocar em Menu, Gráficos.', 'info');
    });
    function renderCad() { const S = rules.getState(); hud.setNotebook(hud.isCadOpen() ? cfg.notebook.html(S, sc, rules) : '', S.logs.length); }

    // ---- avisos das regras
    const sh = {
      T: T, sc: sc, io: io, an: an, hud: hud, SND: SND, soils: soils, ghost: ghost, sound: sound, after: after,
      held: function () { return held; }, hand: function () { return held ? [held].concat(stack) : []; }, holding: function () { return hold; },
      setHeld: function (it) { held = it; heldCard(); }, nextHeld: nextHeld, pickUp: pickUp, putBack: putBack, useHeld: useHeld,
      enterFocus: enterFocus, leaveFocus: leaveFocus, homeSpot: homeSpot, cursor: function () { return [curX, curY]; }, canStack: canStack
    };
    // peneirar na mão: meia volta no sentido horário e meia volta no contrário, com um leve vaivém
    const _so = new T.Vector3(), _se = new T.Euler(0, 0, 0, 'YXZ'), _sq = new T.Quaternion(); let giroMao = 0;
    sh.sacode = function (dt) {
      if (!held) return; const cam = sc.cam, d = held.holdOffset || [0, -14, -40], dtf = Math.max(0, dt || 1 / 60); giroMao += dtf * 4.6; cam.updateMatrixWorld();
      const kp = 1 - Math.exp(-36 * dtf), kq = 1 - Math.exp(-55 * dtf);
      held.g.position.lerp(_so.set(3 + Math.sin(giroMao) * 2.4, Math.min(-14, d[1]) + Math.abs(Math.cos(giroMao)) * 0.7, Math.min(-40, d[2])).applyMatrix4(cam.matrixWorld), kp);
      const y = _se.setFromQuaternion(cam.quaternion, 'YXZ').y; held.g.quaternion.slerp(_sq.setFromEuler(_se.set(0.12, y - Math.sin(giroMao) * 1.78, Math.cos(giroMao) * 0.05, 'YXZ')), kq);
    };
    // proveta tampada na frente da câmera: gira em torno do meio (alto cm acima da base) até ficar de ponta-cabeça e volta
    const _up = new T.Vector3();
    let embT = 0;
    sh.emborca = function (t, alto, longe, dt) {
      if (!held) return; const cam = sc.cam; cam.updateMatrixWorld(); _se.setFromQuaternion(cam.quaternion, 'YXZ');
      const dtf = dt > 0 ? dt : (t > embT && t - embT < 0.2 ? t - embT : 1 / 60); embT = t;
      const k = 1 - Math.exp(-42 * dtf);
      held.g.quaternion.slerp(_sq.setFromEuler(_se.set(0.04, _se.y, Math.PI * (1 - Math.cos(t * 4.5)) / 2, 'YXZ')), k);
      _so.set(-Math.sin(t * 4.5) * 4.2, 2.5 + Math.sin(t * 9) * 3.5, longe || -39).applyMatrix4(cam.matrixWorld); held.g.position.lerp(_so.sub(_up.set(0, alto, 0).applyQuaternion(held.g.quaternion)), k);
    };
    const cb = {
      onCad: renderCad, sound: sound,
      onGauge: function (g) { hud.setGauge(g); },
      // leitura feita pela pessoa: { title, max, value, step, ok(valor lido) }
      onRead: function (q) { hud.askReading(q); },
      // a peça volta à mão; se outra já ocupa a mão, fica atrás dela, quando cabe, ou vai para o lugar dela
      onRegrab: function (h) { if (held && held !== h) { if (junta(held, h) && stack.length < hands.max - 1) { stack.push(h); heldCard(); } else sendHome(h); } else { held = h; heldCard(); } },
      onReturn: function (it, done) { sendHome(it, done); },
      // vista de perto por id ou pose, com tempo para voltar sozinha; null volta já
      onFocus: function (tg, secs) { if (!tg) { leaveFocus(); return; } enterFocus(tg); focusT = secs || 0; },
      // troca a vista no meio de uma sessão, sem encerrá-la; e o que está na mão
      onVista: function (pose) { if (!focusOn) return; fps.setFocus(pose); hud.setFocus(pose.label || 'De perto'); }, mao: function () { return sh.hand(); },
      onDone: function () {
        if (SND) SND.pronto();
        leaveFocus();
        // primeiro o caderno, com o resultado; ao fechar, a conclusão
        after(function () { if (hud.isCadOpen()) renderCad(); else hud.toggleCad(renderCad); fimPend = true; hud.fimCad(true); if (SND) SND.page(); }, reduce.matches ? 0 : 1600);
      }
    };
    const rules = sh.rules = cfg.rules(sh, cb);
    const drop = rules.session || null;
    function showResult() {
      const nxt = o.openNext ? root.EduSolosAssays.nextOf(cfg.id) : null;
      hud.showResult(cfg.notebook.result(rules.getState(), sc, rules), function () { exit(); }, restart,
        nxt ? { label: nxt.n, fn: function () { exit(function () { o.openNext(nxt.id); }); } } : null);
    }
    // botões do caderno: [data-cad="ação:valor"] chama rules.cadAction(ação, valor); o texto devolvido vira aviso
    hud.ui.addEventListener('click', function (e) {
      const b = e.target && e.target.closest ? e.target.closest('[data-cad]') : null;
      if (!b || b.disabled) return;
      const v = b.getAttribute('data-cad').split(':'), r = rules.cadAction(v[0], v.slice(1));
      if (SND) SND.ui();
      if (r) hud.toast(r); else renderCad();
    });

    const fps = sh.fps = root.EduSolosFps({
      T: T, cam: sc.cam, canvas: cv, reduce: reduce, spots: sc.SPOTS, bounds: sc.BOUNDS, blocked: sc.BLOCKED, roomRect: sc.LR ? sc.LR.roomRect : null,
      onSpot: function (i, s) { hud.setSpot(i, s, fps.spots.length); },
      // o mouse só se solta com Esc ou troca de janela: aí o menu abre
      onLock: function (locked) {
        if (!lc.isOpen() || locked) return;
        if (selfUnlock) { selfUnlock = false; return; }
        clock.setHold(false);
        if (hud.isResultOpen()) return;
        if (hud.isTimeOpen()) hud.closeTime();
        hud.menu(true);
      },
      onMoveInFocus: function () { leaveFocus(); }, size: function () { return io.size(); },
      onCursor: function (on, x, y) { hud.setCursor(on, x, y); if (on) { curX = x; curY = y; hud.arrasta(y); hud.puxa(x); } }
    });
    const clock = AR.createClock({
      hud: hud, rules: rules, onResume: resume,
      // de vez em quando, de mão vazia, a pessoa volta da espera com um café
      onSkipped: function (dh) {
        if (dh < 0.5 || held || !coffee || Math.random() > 0.08 || !coffee.gift()) return;
        pickUp(coffee.xItem);
        hud.toast('Deu tempo de passar um café.', 'info');
      }
    });
    // a dica manda esperar meia hora ou mais: um botão (tecla V) pula direto, com a transição de sempre
    function vigiaEspera(dt, dica) {
      esperaT -= dt; if (esperaT > 0) return; esperaT = 0.25; const s = /^Passe (o tempo|uns)/.test(dica || '') && rules.timeSugs ? rules.timeSugs().filter(function (q) { return q[1] >= 0.45; })[0] : null; espera = s || null;
      const m = s ? Math.round(s[1] * 60) : 0; hud.setPula(s ? { t: 'Avançar ' + (m < 60 ? m + ' min' : m % 60 > 4 && m < 600 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : Math.round(m / 60) + ' h'), s: s[0] } : null);
    }
    function pulaEspera() { if (!espera || blocked() || quiet || an.isBusy() || hud.isCadOpen()) return; const h = espera[1]; espera = null; esperaT = 0.6; hud.setPula(null); if (SND) SND.ui(); clock.queue(h); }
    function resume() { if (lc) lc.resume(); }
    function restart() { hud.curtain('Reiniciando o ensaio…', function () { reset(); resume(); }); }
    function cadCursor() { return hud.isCadOpen() && !cfg.freeCad; }
    function blocked() { return hud.isMenuOpen() || hud.isTimeOpen() || hud.isResultOpen(); }
    function needCursor() { return blocked() || cadCursor() || focusOn; }

    // ---- mira
    function shown(m) { for (let p = m; p; p = p.parent) if (!p.visible) return false; return true; }
    function idOf(m) { while (m && m.userData.it == null && m.userData.st == null) m = m.parent; return m ? (m.userData.it != null ? m.userData.it : m.userData.st) : null; }
    const _v = new T.Vector3();
    // a sala fica fora da mira: nada nela se pega, e testar cada triângulo dela tomava 3/4 do tempo de cada quadro
    const salaG = sc.LR ? sc.LR.g : null;
    const _miraCache = []; let _miraLen = -1;
    function alvosMira() {
      const ch = sc.root3.children;
      if (!salaG) return ch;
      if (ch.length !== _miraLen) {
        _miraLen = ch.length; _miraCache.length = 0;
        for (let i = 0; i < ch.length; i++) if (ch[i] !== salaG) _miraCache.push(ch[i]);
      }
      return _miraCache;
    }
    let _dpSeq = 0, _dpCache = { seq: -1, held: null, sx: 0, sy: 0, val: null, blocked: false, raw: null };
    function dropPointCached(h, sx, sy) {
      if (_dpCache.seq === _dpSeq && _dpCache.held === h && Math.abs(_dpCache.sx - sx) < 1e-5 && Math.abs(_dpCache.sy - sy) < 1e-5) return _dpCache.val;
      const val = dropPoint(h, sx, sy, true);
      _dpCache.seq = _dpSeq; _dpCache.held = h; _dpCache.sx = sx; _dpCache.sy = sy;
      _dpCache.val = val; _dpCache.blocked = io.wasDropBlocked(); _dpCache.raw = io.rawDropPos();
      return val;
    }
    function pick(sx, sy) {
      sc.root3.updateMatrixWorld();
      const hs = io.cast(sx, sy, alvosMira(), focusOn ? REACH_FOCUS : REACH), mine = sh.hand();
      for (let i = 0; i < hs.length; i++) {
        const m = hs[i].object;
        if (!shown(m) || sc.grains.indexOf(m) >= 0) continue;
        let own = false;
        for (let p = m; p; p = p.parent) if (mine.some(function (q) { return q.g === p; })) own = true;
        const id = own ? null : idOf(m);
        if (id == null) continue;
        if (sc.IT[id] && sc.IT[id].com && mine.indexOf(sc.IT[id].com) >= 0) continue;   // vai junto com a peça da mão
        const ins = cfg.inside ? cfg.inside(id, held) : null;
        if (ins) {
          for (let j = i + 1; j < hs.length; j++) { const q = shown(hs[j].object) ? idOf(hs[j].object) : null; if (q !== id && ins.ids.indexOf(q) >= 0) return q; }
          if (ins.near && hs[i].point.distanceTo(sc.IT[ins.ids[0]].g.getWorldPosition(_v)) < ins.near) return ins.ids[0];
        }
        return id;
      }
      return null;
    }

    // peça fina (espátula, termômetro, densímetro) tem folga em volta: vale passar perto dela na tela, se a mira não está em outra peça
    const FINA = 4.6, _a = new T.Vector3(), _b = new T.Vector3(), _bx = new T.Box3(), _q0 = new T.Quaternion(); let finas = null;
    function medeFinas() {
      finas = []; Object.keys(sc.IT).forEach(function (k) {
        const it = sc.IT[k], g = it.g; if (!it.drag) return; _q0.copy(g.quaternion); g.quaternion.set(0, 0, 0, 1); g.updateMatrixWorld(true); _bx.setFromObject(g); g.quaternion.copy(_q0); g.updateMatrixWorld(true); if (_bx.isEmpty()) return;
        const s = _bx.getSize(_a).toArray(), e = s.indexOf(Math.max(s[0], s[1], s[2])), l = s.slice().sort(function (p, q) { return q - p; }); if (l[1] >= FINA) return;
        const c = _bx.getCenter(_b).toArray(), o = g.getWorldPosition(_v).toArray(), p = c.map(function (v, i) { return v - o[i]; }), q = p.slice(); p[e] -= s[e] / 2; q[e] += s[e] / 2; finas.push({ it: it, a: new T.Vector3().fromArray(p), b: new T.Vector3().fromArray(q) });
      });
    }
    function perto(sx, sy, id) {
      if (held || !finas) { if (held) return null; medeFinas(); } const asp = sc.cam.aspect, lim = (id ? 0.034 : 0.056); let best = null, bd = lim;
      finas.forEach(function (f) {
        const g = f.it.g; if (!shown(g) || (f.it.com && !f.it.slot)) return; g.updateMatrixWorld(); _a.copy(f.a).applyMatrix4(g.matrixWorld); _b.copy(f.b).applyMatrix4(g.matrixWorld); if (_a.distanceTo(sc.cam.position) > (focusOn ? REACH_FOCUS : REACH)) return;
        _a.project(sc.cam); _b.project(sc.cam); if (_a.z > 1 || _b.z > 1) return; const ax = _a.x * asp, ay = _a.y, bx = _b.x * asp - ax, by = _b.y - ay, px = sx * asp - ax, py = sy - ay, u = Math.max(0, Math.min(1, (px * bx + py * by) / (bx * bx + by * by || 1))), d = Math.hypot(px - bx * u, py - by * u); if (d < bd) { bd = d; best = f.it.id; }
      });
      return best;
    }
    // o que a peça na mão tem na mira: a estação com vaga ao lado do ponto apontado também vale
    function target(sx, sy) {
      let tg = pick(sx, sy); if (!held && !(tg && sc.IT[tg])) tg = perto(sx, sy, tg) || tg;
      if (tg && cfg.redirect) tg = cfg.redirect(tg, held);
      if (tg || !held || isCup(held)) return tg;
      const livre = dropPointCached(held, sx, sy), dp = (_dpCache.seq === _dpSeq ? _dpCache.raw : io.rawDropPos()) || livre;
      if (!dp) return null;
      let best = null, bd = 13;
      Object.keys(sc.ST).forEach(function (k) {
        (sc.ST[k].slots || []).forEach(function (s) {
          const d = s.it ? 99 : Math.hypot(s.p[0] - dp[0], s.p[1] - dp[1]);
          if (d < bd && Math.abs(s.p[2] - dp[2]) < 22) { const r = rules.resolve(held, k); if (r && r.fit) { bd = d; best = k; } }
        });
      });
      return best;
    }

    // ---- mão
    function canStack(it) { return !!(junta(held, it) && it !== held && stack.indexOf(it) < 0 && stack.length < hands.max - 1); }
    function nextHeld() { held = stack.shift() || null; ghost.hide(); ghost.resetYaw(); heldCard(); }
    function swapHeld() { if (!stack.length) return; stack.push(held); held = stack.shift(); ghost.resetYaw(); heldCard(); if (SND) SND.pick(held.snd || held.kind); }
    function heldCard() {
      if (!held) { hud.setHeldCard(null); return; }
      if (isCup(held)) {
        hud.setHeldCard(['Xícara de café', held.coffeeLevel > 0.05 ? 'Segure o clique para beber. Clique curto pousa no balcão; Q devolve ao pires.' : 'Clique na garrafa de café aberta para servir. Q devolve ao pires.']);
        return;
      }
      const inf = rules.infoText(held.id).slice();
      if (stack.length) { inf[0] += ' (' + (stack.length + 1) + ' na mão)'; inf[1] = 'Também na mão: ' + stack.map(function (c) { return c.name.replace(/^\S+ /, ''); }).join(', ') + ' (X troca). ' + inf[1]; }
      hud.setHeldCard(inf);
    }
    // a primeira que se pega é a primeira que se usa: as outras entram atrás
    function pickUp(it) {
      const cup = isCup(it), extra = canStack(it);
      if (!cup) { const no = rules.onPick ? rules.onPick(it) : null; if (no) { hud.toast(no); if (SND) SND.no(); return false; } }
      if (extra) stack.push(it);
      else held = it;
      it.g.visible = true;
      if (cup) coffee.onPick(it); else if (H.pickUp) H.pickUp(it);
      ghost.resetYaw();
      if (SND) SND.pick(it.snd || it.kind);
      heldCard();
      return true;
    }
    // peça comprida que mora em pé num suporte: solta na bancada, fica deitada (deita: raio, em cm)
    function soltaRot(it, yaw) { return it.deita ? [0, yaw, Math.PI / 2] : layRot(it, yaw); }
    // viraZ: peça que pousa de cabeça para baixo (com restRot de meia volta): a altura da origem acima da bancada
    function layRot(it, yaw) { const r = it.restRot || [0, 0, 0]; return [r[0], yaw == null ? r[1] : yaw, r[2]]; }
    function putSnd(it) { return function () { if (SND) SND.put(it.snd || it.kind); }; }
    // o lugar da peça; só desvia se outra peça tirada do lugar estiver em cima dele
    function homeSpot(it) {
      const quieto = Object.keys(sc.ST).map(function (k) { return sc.ST[k]; });
      Object.keys(sc.IT).forEach(function (k) {
        const q = sc.IT[k], c = sc.posOf(q), h = q.home0;
        if (h && Math.hypot(c[0] - h[0], c[1] - h[1]) < 1) quieto.push(q);
      });
      return io.freeSpotNear(it.home0.slice(0, 3), it, sc, sc.DROPS, { ignore: sh.hand().concat(quieto, [it]), rot: layRot(it) });
    }
    function sendHome(it, done) {
      const end = function () { putSnd(it)(); if (H.land) H.land(it); if (done) done(); };
      if (H.sendHome && H.sendHome(it, end)) return;
      if (rules.onDrop) rules.onDrop(it, true);
      const p = homeSpot(it); an.glide(it, [p[0], p[1], p[2] + (it.viraZ || 0)], layRot(it), 0.3, end);
    }
    function putBack() {
      if (!held || (isCup(held) && coffee.isBusy())) return;
      endHold(true);
      const it = held; nextHeld();
      if (isCup(it)) { coffee.onReturn(it, true); an.glide(it, it.home0.slice(0, 3), [0, 0, 0], 0.3, putSnd(it)); return; }
      sendHome(it);
    }
    function dropYaw(it) { return it.semGiro ? 0 : fps.state.yaw + (it.holdRot ? it.holdRot[1] : 0) + ghost.getYaw(); }
    function dropPoint(it, sx, sy, preview) {
      return io.dropAt(sx || 0, sy || 0, 0, sc.DROPS, { item: it, sc: sc, ignore: sh.hand(), rot: soltaRot(it, dropYaw(it)), maxDist: focusOn ? REACH_FOCUS : REACH, preview: preview });
    }
    function useHeld(tg, sx, sy) {
      const it = held;
      if (tg === 'portaLab') { porta.clica(); return; }
      if (isCup(it)) { if (tg === 'garrafa') { coffee.handleGarrafa(held, hud, SND); return; } if (tg === 'pires') { putBack(); return; } }
      else {
        if (canStack(sc.IT[tg])) { grab(sc.IT[tg]); return; }
        if (H.use && H.use(tg, it)) return;
        const r = rules.resolve(it, tg);
        if (r && r.go) { nextHeld(); if (SND && /^(concha|pisseta|alcool)$/.test(it.kind)) SND.use(it.kind === 'alcool' ? 'pisseta' : it.kind, tg); r.go(); return; }
        if (r) { if (r.msg) { hud.toast(r.msg); if (SND) SND.no(); } return; }
        if (it.noDrop) { hud.toast(rules.next(it, fps.state.spotIndex)[0]); return; }
      }
      const dp = dropPoint(it, sx, sy, false);
      if (!dp) {
        const cheio = io.wasDropBlocked();
        hud.toast(cheio ? 'Esta peça não cabe aqui. Aponte para uma área mais livre ou aperte Q para devolver.' : 'Aponte para a bancada para soltar. Q devolve ao lugar.');
        if (cheio && SND) SND.no();
        return;
      }
      const rot = soltaRot(it, dropYaw(it));
      nextHeld();
      if (isCup(it)) coffee.onReturn(it, false); else if (rules.onDrop) rules.onDrop(it, false);
      an.glide(it, [dp[0], dp[1], dp[2] + (it.deita || it.viraZ || it.restZ || 0)], rot, 0.22, function () { putSnd(it)(); if (H.land) H.land(it); });
    }
    function organize() {
      let n = 0;
      Object.keys(sc.IT).forEach(function (k) {
        const it = sc.IT[k], h = it.home0;
        if (!it.drag || it.noDrop || !h || !it.g.visible || isCup(it) || sh.hand().indexOf(it) >= 0 || it.slot || it.on || it.inC || (rules.isPlaced && rules.isPlaced(it))) return;
        const c = sc.posOf(it);
        if (Math.hypot(c[0] - h[0], c[1] - h[1], c[2] - h[2]) < 2) return;
        an.glide(it, homeSpot(it), layRot(it), 0.28);
        n++;
      });
      if (n && SND) SND.put('rec');
      hud.toast(n ? 'Bancada organizada.' : 'Tudo já está no lugar.', 'info');
    }
    function grab(it) { if (!(H.grab && H.grab(it))) pickUp(it); }

    // ---- vistas de perto
    function enterFocus(tg) {
      if (!tg) return;
      const pose = typeof tg === 'object';
      if (!pose) {
        const it = sc.IT[tg];
        if (it && it.slot && sc.FOC && sc.FOC[it.slot[0]]) tg = it.slot[0];   // em cima da balança: a vista é a da balança
        if (H.focus && H.focus(tg)) return;
        if (!sc.IT[tg] && !sc.ST[tg]) return;
      }
      leaveFocus();
      focusOn = true;
      fps.setFocus(pose ? tg : (sc.FOC && sc.FOC[tg]) || (cfg.lookPose || AR.lookPose)(T, sc, tg));
      hud.setFocus(pose ? tg.label || 'De perto' : (sc.ST[tg] || sc.IT[tg]).name);
    }
    function leaveFocus() {
      if (!focusOn) return;
      focusOn = false; focusT = 0; capturing = false;
      fps.setFocus(null); hud.setFocus(null); hud.hideInfo(); hud.setGauge(null);
      if (H.hover) H.hover(null, false);
      if (drop && drop.active()) drop.close();
    }

    // ---- clique e gestos de segurar
    function press(tg, sx, sy) {
      if (held) {
        if (coffee && coffee.pointerDown(tg, sx, sy, held, useHeld, hud, SND, hud.isMobile())) return;
        const hk = !isCup(held) && rules.heldHoldKind ? rules.heldHoldKind(held, tg) : null;
        if (hk) hold = { tg: tg, hk: hk, t: 0, u: 0, inHand: true, sx: sx, sy: sy }; else useHeld(tg, sx, sy);
        return;
      }
      if (H.press && H.press(tg, sx, sy)) return;
      if (!tg) return;
      const hk = rules.holdKind ? rules.holdKind(tg) : null;
      if (hk) hold = { tg: tg, hk: hk, t: 0, u: 0 }; else shortTap(tg);
    }
    function shortTap(tg) {
      const it = sc.IT[tg];
      if (it && it.drag) { grab(it); return; }
      if (coffee && tg === 'garrafa') { coffee.handleGarrafa(held, hud, SND); return; }
      if (tg === 'portaLab') { porta.clica(); return; }
      if (tg === 'caderno') { hud.toggleCad(renderCad); if (SND) SND.page(); return; }
      if (rules.tap && rules.tap(tg) && SND) SND.tap(tg);
    }
    function endHold(cancel) {
      const h = hold; hold = null;
      if (!h) return;
      if (h.t < HOLD_MIN) { if (cancel) return; if (h.inHand) useHeld(h.tg, h.sx, h.sy); else shortTap(h.tg); return; }
      if (SND) SND.stopRub();
      const g = GEST[h.hk.k]; if (g && g.end) g.end(h);
    }
    function stepHold(dt) {
      const h = hold;
      if (!h) return;
      const t0 = h.t; h.t += dt;
      if (h.t < HOLD_MIN) return;
      const g = GEST[h.hk.k] || {};
      h.u = Math.min(1, (h.t - HOLD_MIN) / (h.hk.dur || 1));
      if (t0 < HOLD_MIN && g.start) g.start(h);
      if (g.step && g.step(dt, h) === 'fim') { hold = null; if (SND) SND.stopRub(); }
    }
    function release() {
      if (capturing) { capturing = false; drop.hold(false); }
      if (coffee) coffee.pointerUp();
      if (H.release) H.release();
      endHold();
    }

    const on = io.on;
    on(cv, 'contextmenu', function (e) { if (open) e.preventDefault(); });
    function touchPosts() { if (!hud.postsShown()) hud.setPosts(fps.spots, fps.state.spotIndex); }
    let touchTap = null;
    // no celular, o toque vale onde o dedo encostou, e não na mira do meio da tela
    function toca(x, y) {
      if (!open || blocked() || an.isBusy() || (drop && drop.active()) || focusOn) return;
      const nd = io.ndc(x, y), tg = target(nd[0], nd[1]); if (tg || held) hud.vibra(10); press(tg, nd[0], nd[1]); release();
    }
    // dedo parado numa peça que se segura (esfregar, agitar): começa o gesto ali mesmo, e a câmera para de seguir
    function seguraToque() {
      if (!touchTap || touchTap.moved || touchTap.seg || performance.now() - touchTap.t < 280 || blocked() || an.isBusy() || focusOn) return;
      const nd = io.ndc(touchTap.x, touchTap.y), tg = target(nd[0], nd[1]), hk = held ? (rules.heldHoldKind ? rules.heldHoldKind(held, tg) : null) : (tg && rules.holdKind ? rules.holdKind(tg) : null);
      touchTap.seg = true; if (!hk) return; fps.largaOlhar(); hud.vibra(10); press(tg, nd[0], nd[1]);
    }
    on(cv, 'pointerdown', function (e) {
      if (!open) return; if (fps.state.locked && hud.arrasta(fps.state.cy, true, fps.state.cx)) return;   // barra da leitura
      // o modo de toque segue o aparelho (celular e tablet); num notebook com tela de toque, tocar só mostra os postos
      if (e.pointerType === 'touch') touchPosts();
      if (SND) SND.wake();
      let px, py;
      if (fps.state.locked && fps.state.cursor) {   // cursor desenhado
        px = fps.state.cx; py = fps.state.cy;
        const el = hud.uiAt(px, py);
        if (el) { if (e.button === 0) hud.uiClick(el, px); return; }
      } else { const r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; }
      if (blocked()) return;
      if (drop && drop.active()) { if (e.button === 0) { curX = px; curY = py; drop.aim(fps.state.cursor || !fps.state.locked ? io.ndc(px, py) : [0, 0], hud.mapaEm(px, py)); capturing = true; drop.hold(true); } else leaveFocus(); return; }
      const free = focusOn || cadCursor(), nd = free ? io.ndc(px, py) : [0, 0];
      if (!free && !fps.state.locked && e.pointerType !== 'touch') { fps.requestLock(); return; }
      if (e.button === 2) { if (focusOn) leaveFocus(); else if (!free) enterFocus(pick(0, 0)); return; }
      if (e.button !== 0 || an.isBusy()) return;
      // no celular fora da vista de perto, aguarda o pointerup sem arrasto para não acionar ao girar a câmera
      if (e.pointerType === 'touch' && !free) {
        touchTap = { id: e.pointerId, x: px, y: py, t: performance.now(), moved: false };
        return;
      }
      const had = held;
      press(target(nd[0], nd[1]), nd[0], nd[1]);
      if (cfg.leaveOnPick && focusOn && held && held !== had) leaveFocus();
    });
    on(doc, 'mousemove', function (e) { if (open && hold && hold.t >= HOLD_MIN && GEST[hold.hk.k] && GEST[hold.hk.k].move) GEST[hold.hk.k].move(e.movementX || 0, e.movementY || 0); });
    let ptrPrevX = null, ptrPrevY = null;
    on(cv, 'pointermove', function (e) {
      if (!open || (fps.state.locked && fps.state.cursor)) return;
      const r = cv.getBoundingClientRect(); curX = e.clientX - r.left; curY = e.clientY - r.top;
      if (e.pointerType !== 'mouse' && hold && hold.t >= HOLD_MIN && GEST[hold.hk.k] && GEST[hold.hk.k].move) {
        const dx = ptrPrevX == null ? 0 : (curX - ptrPrevX), dy = ptrPrevY == null ? 0 : (curY - ptrPrevY);
        GEST[hold.hk.k].move(dx, dy);
      }
      ptrPrevX = curX; ptrPrevY = curY;
      if (touchTap && e.pointerId === touchTap.id && Math.hypot(curX - touchTap.x, curY - touchTap.y) > 10) touchTap.moved = true;
    });
    function onTouchEnd(e) {
      if (touchTap && (!e || e.pointerId === touchTap.id)) {
        const tap = touchTap; touchTap = null;
        if (e && e.type !== 'pointercancel' && !tap.moved && performance.now() - tap.t < 380 && !tap.seg) toca(tap.x, tap.y);
      }
      ptrPrevX = ptrPrevY = null; hud.arrasta(0, false); hud.soltaBarra();
      if (!hud.agindo()) release();   // tirar o outro dedo (câmera, joystick) não larga o que o botão está segurando
    }
    on(doc, 'pointerup', onTouchEnd);
    // no celular, o navegador só libera o som num gesto completo: acorda também ao soltar o dedo
    on(cv, 'pointerup', function () { if (open && SND) SND.wake(); });
    on(doc, 'pointercancel', onTouchEnd);
    on(cv, 'wheel', function (e) { if (!open) return; e.preventDefault(); if (hud.passoLeitura(e.deltaY > 0 ? 1 : -1)) return; if (hud.isCadOpen()) hud.scrollCad(e.deltaY); else if (held && !blocked()) ghost.rotate(e.deltaY > 0 ? 0.28 : -0.28); }, { passive: false });
    const KEYS = {
      v: pulaEspera, g: toggleArrow, r: function () { clock.win(true); }, x: swapHeld,
      q: function () { if (held) putBack(); else if (H.q && H.q(lastTarget)) return; else leaveFocus(); },
      c: function () { hud.toggleCad(renderCad); if (SND) SND.page(); },
      1: function () { clock.queue(1 / 6); }, 2: function () { clock.queue(1); }, 3: function () { clock.queue(6); }, 4: function () { clock.queue(24); },
      e: function () { hud.toggleSteps(); },
      t: function (e) { clock.setHold(true); e.preventDefault(); }
    };
    on(doc, 'keydown', function (e) {
      if (!open || (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) return;
      const k = e.key.toLowerCase(); if ((k === 'arrowup' || k === 'arrowdown') && hud.passoLeitura(k === 'arrowdown' ? 1 : -1)) { e.preventDefault(); return; }
      if (k === 'escape') {
        e.preventDefault();
        if (hud.isTimeOpen()) clock.win(false);
        else if (hud.isMenuOpen()) hud.menu(false);
        else if (hud.isResultOpen()) return;
        else if (hud.isCadOpen()) hud.toggleCad(renderCad);
        else if (focusOn) leaveFocus();
        else hud.menu(true);
        return;
      }
      if (k === 'f') { io.toggleFull(); return; }
      if (!blocked() && KEYS[k]) KEYS[k](e);
    });
    on(doc, 'keyup', function (e) { if (e.key.toLowerCase() === 't') clock.setHold(false); });
    on(root, 'blur', function () { clock.setHold(false); release(); });
    io.observe(function () { return open; });

    // ---- rótulo e holograma
    function labelFor(tg, sx, sy) {
      const cl = coffee ? coffee.labelFor(tg, held) : null;
      if (cl) return cl;
      if (tg === 'portaLab') return { kind: 'ok', text: porta.aberta() ? 'Fechar a porta' : 'Abrir a porta' };
      if (held) {
        if (canStack(sc.IT[tg])) return { kind: 'ok', text: 'Pegar também a ' + low(sc.IT[tg].name) };
        const r = isCup(held) ? null : (H.useLabel && H.useLabel(tg, held)) || rules.resolve(held, tg);
        if (r) return { kind: r.go ? 'ok' : 'no', text: r.label, fit: r.go && r.fit };
        // o gesto que a peça aceita aparece sempre, para não depender da dica
        const hk = !isCup(held) && rules.heldHoldKind ? rules.heldHoldKind(held, tg) : null;
        if (hk && hk.label) return { kind: 'ok', text: 'Segure o clique para ' + hk.label };
        if (held.noDrop) return { kind: '', text: '' };
        const dp = dropPointCached(held, sx, sy);
        if (!dp && _dpCache.blocked) return { kind: 'no', text: 'Não cabe aqui' };
        return { kind: dp ? 'hit' : '', text: dp ? 'Soltar ' + low(held.name) : '' };
      }
      if (!tg) return { kind: '', text: '' };
      const it = sc.IT[tg], st = sc.ST[tg], own = cfg.label ? cfg.label(tg, it, st) : null;
      return { kind: 'hit', text: own || (tg === 'caderno' ? 'Caderno (C)' : it ? 'Pegar ' + (ART[it.kind] || 'o') + ' ' + low(it.name) : st.name) };
    }
    // minúscula só na primeira letra: "cápsula C-2", "picnômetro P-1"
    function low(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
    // lugar com 'sempre': enquanto a dica manda guardar ali, a silhueta fica à vista no lugar exato, com a seta em cima
    function lugarDaDica() {
      if (!held || isCup(held) || blocked() || quiet) return null; const g = rules.guideTarget(held, fps.state.spotIndex), r = g && rules.resolve(held, g); return r && r.sempre && r.go ? r.fit : null;
    }
    function updateGhost(tg, lb, sx, sy) {
      if (!held || hold || an.isBusy() || (isCup(held) && coffee.isBusy())) { ghost.hide(); return; }
      if (tg) {
        const fit = tg === 'pires' && isCup(held) ? [held.home0, [0, 0, 0]] : lb.fit;
        const q = fit && fit[2] || held;   // o pegador mostra a peça que ele segura
        if (fit) ghost.showFit(q, fit[0], fit[1] || layRot(q)); else ghost.hide();
        return;
      }
      const casa = lugarDaDica(); if (casa) { ghost.showFit(held, casa[0], casa[1] || layRot(held)); return; }
      if (held.noDrop) { ghost.hide(); return; }
      const dp = dropPointCached(held, sx, sy), raw = !dp && _dpCache.blocked ? _dpCache.raw : null;
      if (dp || raw) ghost.showBench(held, dp || raw, !!dp, dropYaw(held)); else ghost.hide();
    }
    function updateReticle(dt) {
      _dpSeq++;
      if (needCursor() && !hold) {
        hud.setReticleShown(false);
        const live = (focusOn || cadCursor()) && !blocked() && !(drop && drop.active()) && !hud.uiAt(curX, curY);
        const b = fps.state.blend, sig = [Math.round(curX), Math.round(curY), held ? held.id : '', live, b > 0.01 && b < 0.99 ? b.toFixed(2) : Math.round(b)].join();
        if (sig === hoverSig) return;
        hoverSig = sig;
        if (!live) { ghost.hide(); hud.setReticle('', ''); if (H.hover) H.hover(null, false); return; }
        const nd = io.ndc(curX, curY), tg = target(nd[0], nd[1]), own = H.hover ? H.hover(tg, true, nd) : null, lb = own || labelFor(tg, nd[0], nd[1]);
        updateGhost(tg, lb, nd[0], nd[1]);
        hud.setReticle(lb.kind, tg || own ? lb.text : '', [curX, curY]);
        return;
      }
      hoverSig = '';
      hud.setReticleShown(!needCursor());
      if ((hold && hold.t >= HOLD_MIN) || an.isBusy()) { retFilter.reset(); ghost.hide(); hud.setReticle('', ''); if (H.hover) H.hover(null, false); return; }
      const tg = target(0, 0), own = H.hover ? H.hover(tg, true, [0, 0]) : null, lb = own || labelFor(tg);
      lastTarget = tg;
      if (own) ghost.hide(); else updateGhost(tg, lb);
      // o rótulo espera um instante no mesmo alvo, para não piscar
      const ok = retFilter.push(lb.text, dt);
      const mob = hud.isMobile();
      const hideMobPrompt = mob && (!tg && (/^Soltar/i.test(lb.text || '') || /^Beber/i.test(lb.text || '')));
      hud.setReticle(ok || lb.text ? lb.kind : '', ok && !hideMobPrompt ? lb.text : '');
      if (mob) {
        const txt = lb.text || '';
        const canDrink = !!(held && isCup(held) && coffee && coffee.canDrink(held) && tg !== 'garrafa' && tg !== 'pires');
        const hk = held && !isCup(held) && rules.heldHoldKind ? rules.heldHoldKind(held, tg) : null;
        const canDrop = !!(held && !held.noDrop && dropPointCached(held, 0, 0));
        let act = 'Usar';
        // o verbo do botão vem da regra quando ela diz (lb.act ou hk.act); sem isso, sai do texto do rótulo
        if (canDrink) act = 'Beber';
        else if (lb.act) act = lb.act;
        else if (hk && hk.act) act = hk.act;
        else if (hk && hk.label) {
          const m = hk.label.match(/^(agitar|peneirar|esfregar|apertar|mexer|destorroar)/i);
          act = m ? m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase() : 'Segurar';
        } else if (/^Segure/i.test(txt)) {
          const m = txt.match(/para\s+(agitar|peneirar|esfregar|apertar|mexer|destorroar|lavar|pingar|despejar|beber)/i);
          act = m ? m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase() : 'Segurar';
        } else if (/^Pegar/i.test(txt)) act = 'Pegar';
        else if (/^Soltar/i.test(txt)) act = 'Soltar';
        else if (/^Abrir/i.test(txt)) act = 'Abrir';
        else if (/^Fechar/i.test(txt)) act = 'Fechar';
        else if (/^Apoiar|^Guardar/i.test(txt)) act = 'Guardar';
        else if (/^Servir|^Desenroscar/i.test(txt)) act = 'Servir';
        else if (txt) act = 'Usar';
        else if (held && !held.noDrop) act = 'Soltar';
        const alt = (canDrink || (hk && hk.label)) && canDrop && !tg ? 'Soltar' : '';
        hud.setMobState({ act: act, kind: lb.kind, alt: alt, hasHeld: !!held, canSwap: stack.length > 0 });
      }
    }
    // nenhuma seta no campo de visão: um círculo na borda mostra para onde virar, rumo à mais próxima
    function updateEdge() {
      let melhor = null, dm = Infinity;
      if (!focusOn && !quiet) for (const p of arrow.positions()) {
        _v.copy(p).project(sc.cam);
        if (!isFinite(_v.x) || !isFinite(_v.y) || !isFinite(_v.z)) continue;
        const behind = _v.z > 1, x = behind ? -_v.x : _v.x, y = behind ? -_v.y : _v.y;
        if (!behind && Math.abs(x) < 0.94 && Math.abs(y) < 0.94) { melhor = null; break; }
        // atrás da pessoa, o círculo vai para um dos lados: é para lá que se vira
        const d = sc.cam.position.distanceTo(p) * (behind ? 2 : 1); if (d < dm) { dm = d; melhor = behind ? Math.atan2(y * 0.15, (x < 0 ? -1 : 1) * Math.max(0.6, Math.abs(x))) : Math.atan2(y, x); }
      }
      hud.setEdge(melhor);
    }
    // o alvo da dica e, quando a seta já está no lugar de uso, os outros lugares que também servem
    function alvos(spot) {
      if (blocked()) return null;
      const q = rules.next(held, spot);
      const tg = rules.guideTarget(held, spot); if (!tg) return null;
      const casa = lugarDaDica(); if (casa) return [{ em: casa[0] }];
      return q && q[3] && tg === q[2] ? [tg].concat(q[3]) : [tg];
    }

    // dois minutos sem avançar (nem registro novo, nem dica nova): a dica chama a atenção
    const PARADO = 120; let paradoT = 0, paradoK = '';
    function vigia(dt, dica) {
      const k = rules.getState().logs.length + '|' + dica; if (k !== paradoK || prim.active()) { paradoK = k; paradoT = 0; return; }
      if (quiet || blocked()) return; paradoT += dt; if (paradoT < PARADO) return; paradoT = 0; hud.chama(dica); if (SND) SND.beep();
    }
    function onFrame(dt) {
      if (hud.isMobile()) { seguraToque(); hud.setSessao(drop && drop.active() ? (drop.comoToca ? drop.comoToca() : 'dedo') : null); }
      an.step(dt);
      if (coffee) coffee.step(dt, sc.cam, held);
      const posing = hold && hold.t >= HOLD_MIN && hold.inHand && GEST[hold.hk.k] && GEST[hold.hk.k].pose;
      sh.hand().forEach(function (it, i) {
        if ((i === 0 && posing) || (isCup(it) && (coffee.isPouring() || coffee.isDrinking()))) return;
        an.updateHeldSlot(it, sc.cam, dt, fps.state.bobPhase, fps.state.bobAmt, i);
      });
      const paused = fps.state.paused || blocked(), speed = clock.step(dt, paused);
      if (!blocked()) stepHold(dt);
      fps.setCursor(needCursor() && fps.state.locked);
      if (!paused) rules.tickReal(dt);
      if (focusT > 0) { focusT -= dt; if (focusT <= 0) leaveFocus(); }
      if (drop && drop.active()) drop.aim(fps.state.cursor || !fps.state.locked ? io.ndc(curX, curY) : [0, 0], hud.mapaEm(curX, curY));
      if (H.frame) H.frame(dt);
      // trabalhando com a mão: só a peça e o mostrador na tela
      quiet = !!((drop && drop.active()) || (hold && hold.t >= HOLD_MIN));
      hud.setQuiet(quiet);
      const pk = rules.peek && !blocked() && !focusOn && !(hold && hold.t >= HOLD_MIN) ? rules.peek(lastTarget, held) : null;
      if (pk || peeking) hud.setGauge(pk); peeking = !!pk;
      updateReticle(dt);
      if (rules.readings) hud.updateLupa(sc.ST, rules.readings(), fps.state.spotIndex, lastTarget);
      const spot = fps.state.spotIndex, tgs = quiet || prim.active() ? null : alvos(spot);
      contato.tick(sh.hand());
      const pTxt = blocked() ? null : prim.text(), dica = rules.hintText(held, spot); if (hud.setTutorial) hud.setTutorial(!!pTxt); hud.tick(dt, pTxt || dica); vigia(dt, dica); vigiaEspera(dt, dica);
      if (luvas) luvas.tick(dt, sh.hand(), rules.quente);
      const ck = rules.clockInfo();
      hud.updateClock(ck, speed);
      if (sc.LR && sc.LR.setTime) sc.LR.setTime(ck.h);
      arrow.update(dt, tgs);
      updateEdge();
    }

    function reset() {
      stopTimers();
      if (SND) SND.paraTudo();
      an.reset(); hold = null; capturing = false; quiet = false;
      if (drop) drop.reset();
      leaveFocus(); hud.reset(); hud.setEdge(null);
      if (H.reset) H.reset();
      rules.reset();
      Object.keys(sc.IT).forEach(function (k) {
        const it = sc.IT[k], h = it.home0, r = layRot(it);
        if (h) sc.setPos(it, h[0], h[1], h[2]);
        it.g.rotation.set(r[0], r[1], r[2]); it.g.scale.set(1, 1, 1);
      });
      if (coffee) coffee.reset();
      held = null; stack = []; lastTarget = null; hoverSig = ''; paradoT = 0; fimPend = false; espera = null; esperaT = 0;
      clock.reset(); retFilter.reset(); ghost.hide(); ghost.resetYaw(); arrow.reset(); if (prim && prim.sync) prim.sync();
      if (sc.LR && sc.LR.setTime) sc.LR.setTime(0);
      if (sc.LR && sc.LR.setBoardDone) sc.LR.setBoardDone(0);
      fps.state.paused = false; fps.teleport(0);
      hud.setSpot(0, fps.spots[0], fps.spots.length);
      renderCad();
    }
    function closing(gone) {
      stopTimers();
      if (SND) SND.paraTudo();
      if (H.close) H.close();
      hold = null; hud.setEdge(null); arrow.reset();
      if (gone) { ghost.destroy(); if (arrow.destroy) arrow.destroy(); } else ghost.hide();
      open = false;
    }
    const lc = AR.createLifecycle({
      stage: stage, renderer: renderer, sc: sc, io: io, fps: fps, hud: hud, an: an, SND: SND, enterText: cfg.enterText,
      onReset: function () { open = true; reset(); }, onTouchPosts: touchPosts, onLeaveFocus: leaveFocus,
      onSelfUnlock: function (v) { selfUnlock = v; }, onBeforeExit: function () { closing(false); }, onBeforeDestroy: function () { closing(true); },
      steps: rules.boardSteps || rules.steps, onFrame: onFrame
    });
    const prim = AR.createFirstSteps({ fps: fps, held: function () { return held; }, done: function (skipped) { hud.toast(skipped ? 'Tutorial pulado. Você pode revê-lo em Menu → Primeiros passos.' : 'Pronto! Siga a dica, a seta verde (G) e abra o caderno (C) quando precisar.', skipped ? 'info' : 'ok'); } });
    function exit(after) { lc.exit(after); }

    // ganchos de teste
    const _t = {
      IT: sc.IT, ST: sc.ST, S: rules.getState, sc: sc, fps: fps, hud: hud, rules: rules, reset: reset,
      steps: rules.steps, issues: rules.issues, advance: rules.advance,
      held: function () { return held ? held.id : null; }, hand: function () { return sh.hand().map(function (c) { return c.id; }); },
      look: function (i) { leaveFocus(); fps.teleport(i); }, focusOn: enterFocus, aim: function (p) { AR.aimAt(fps, p); },
      setOrder: function (q) { rules.setOrder(q); reset(); },
      grab: function (id) { while (held) putBack(); for (let i = 0; i < 400 && an.isBusy(); i++) an.step(0.016); pickUp(sc.IT[id]); return held && held.id; },
      step: function (dt) { an.step(dt); rules.tickReal(dt); }
    };
    return { enter: function (b) { lc.enter(b); prim.start(); }, exit: exit, destroy: function () { lc.destroy(); }, isOpen: function () { return lc.isOpen(); },
      _s: rules.getState, _scene: sc.scene, _cam: sc.cam, _ui: hud.ui, _t: _t, _sh: sh };
  }

  root.EduSolosShell = { create: create };
})(this);
