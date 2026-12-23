// Motor dos ensaios do EduSolos: sistemas que qualquer ensaio usa nas regras e na cena.
//   labScene   o começo de toda cena: materiais, luz, câmera, a sala em volta e o sceneKit
//   soilGrains grãos que caem ao despejar
//   sceneKit   itens (IT), estações (ST), posições, material e monte de solo
//   soilView   solo dentro de um recipiente: camada pela massa e grãos soltos quando é pouco ou ficou na peneira
//   balance    balança que oscila 0,85 s, estabiliza e só então anota
//   dropper    pingar segurando o clique e soltar no ponto certo (menisco, umedecer aos poucos etc.)
//   pourer     despejar segurando o clique (líquido ou solo), vendo o quanto já foi
//   surface    trabalhar sobre uma superfície com uma ferramenta: o cursor diz onde, segurar faz
//   stirrer    mexer dentro de um recipiente: segurar mexe, e a vista fecha sozinha quando acaba
//   sessions   junta os quatro acima: a casca só conversa com o que estiver aberto
//   dose       mostrador comum: valor, rótulo e o quanto falta (borda verde da tela)
//   scoopLoad  quanto solo aparece na concha
//   column     decantação numa coluna de água, por faixas de tamanho de grão
//   match      riscar o fósforo perto da vista e levar o palito aceso até o alvo
//   gripper    pegador: segura uma peça quente por vez, leva e solta no lugar
//   guide      dica e seta-guia tiradas da mesma função next(na mão) -> [texto, peça a pegar, onde usar]
//   steps      etapas no formato do painel, com a atual marcada
//   num        número com vírgula
(function (root) {
  'use strict';

  function num(v, d) { return v == null || isNaN(v) ? '—' : (Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d).replace('.', ','); }

  // ---- cena: o que todo scene.js declarava do mesmo jeito
  function sceneKit(o) {
    const T = o.T, K = o.K, MT = o.MT, IT = {}, ST = {};
    function item(id, kind, g, x) {
      const hd = root.EduSolosPoses.get(kind);
      const it = Object.assign({ id: id, kind: kind, g: g, slot: null, drag: true, lip: 4, show: function () {}, holdOffset: hd[0], holdRot: hd[1] }, x || {});
      g.userData.it = id; IT[id] = it;
      return it;
    }
    function station(id, g, slots, x) {
      const s = Object.assign({ id: id, g: g, slots: (slots || []).map(function (p) { return { p: p, it: null }; }) }, x || {});
      g.userData.st = id; ST[id] = s;
      return s;
    }
    return {
      IT: IT, ST: ST, item: item, station: station,
      grp: function (p, x, y, z) { return K.pivot(p, x, y, z); },
      posOf: function (it) { const p = it.g.position; return [p.x, p.z, p.y]; },
      setPos: function (it, x, y, z) { it.g.position.set(x, z, y); },
      // solo granulado; x muda cor, textura ou rugosidade
      soilMat: function (color, x) {
        return new T.MeshStandardMaterial(Object.assign({ color: color, map: MT.tex.soil || null, bumpMap: MT.tex.soilBump, bumpScale: 1.05, roughness: 0.94, metalness: 0.02 }, x || {}));
      }
    };
  }

  // ---- mostrador comum: v de min a max está bom. k (0 a 1) acende a borda da tela; z diz se está no ponto ou passou
  function dose(v, min, max, t, label) { return { t: t, label: label || '', k: Math.max(0, Math.min(1, v / min)), z: v < min ? '' : v <= max ? 'ok' : 'alto' }; }

  // ---- concha: CONCHA é o que ela leva cheia nos ensaios de porção pequena (g); r é a fração cheia
  const CONCHA = 250;
  function scoopLoad(mesh, r) {
    mesh.visible = r > 0.001;
    if (!mesh.visible) return;
    const q = Math.min(1, r), sy = 0.42 + 0.58 * q;
    mesh.scale.set(0.80 + 0.20 * q, sy, 0.72 + 0.28 * q);
    mesh.position.y = (1 - sy) * 2.15;
  }

  // ---- o começo de toda cena de bancada. opt é o que a casca passa; o = { active, BL, staticOven, mark: [[x0, y0, x1, y1], ...],
  // fundo (cor sem a sala), target e shadow (luz), fov, room: { box, windows, xs }, pillars }
  function labScene(opt, o) {
    const T = opt.T, K = opt.kit, MT = root.EduSolosMats(T), M = MT.M, P = root.EduSolosModels(T, K, M), Z = 90, BL = o.BL;
    const scene = new T.Scene(), root3 = new T.Group(), cam = new T.PerspectiveCamera(o.fov || 58, 1.6, 2, 3000);
    scene.background = MT.col(o.fundo || '#cfc5b3'); scene.add(root3);
    P.lights(scene, MT, { target: o.target || [170, 60, 60], shadow: o.shadow });
    // o laboratório inteiro em volta do balcão; sem ele (testes de cena, estúdio), uma sala simples
    const LR = opt.B && opt.labOpt && root.EduSolosLabRoom ? root.EduSolosLabRoom({ T: T, P: P, M: M, MT: MT, kit: K, B: opt.B, labOpt: opt.labOpt, active: o.active, staticOven: o.staticOven, c: 860, front: 940 }) : null;
    if (LR) {
      root3.add(LR.g); LR.env(scene, cam);
      [[-2, 0, BL + 2, 94]].concat(o.mark || []).forEach(function (q) { LR.walk.mark(q[0], q[1], q[2], q[3]); });
    } else {
      const r = o.room || {}, box = r.box || { x0: -70, x1: BL + 80, y0: -16, y1: 260, h: 290 };
      P.room(root3, box, { windows: r.windows || [[0, 128, 154, 236], [190, 318, 154, 236]], lamps: { xs: r.xs || [60, 200, 330], ys: [60, 170] } })
        .traverse(function (m) { if (m.isMesh) m.castShadow = false; });
      P.bench(root3, BL, Z, { pillars: o.pillars });
    }
    const kit = sceneKit({ T: T, K: K, MT: MT });
    return Object.assign({ T: T, K: K, MT: MT, M: M, P: P, Z: Z, BL: BL, scene: scene, root3: root3, cam: cam, LR: LR,
      BOUNDS: LR ? LR.bounds : { x0: -40, x1: BL + 50, y0: 108, y1: 240 }, BLOCKED: LR ? LR.walk.blocked : null }, kit);
  }
  function soilGrains(L, n, r, mat) {
    const l = [];
    for (let i = 0; i < n; i++) { const g = L.P.rock(L.root3, 0, 0, r, mat); g.visible = false; l.push(g); }
    return l;
  }

  // ---- solo num recipiente. o = { g, layer (malha de altura 1), mat, r (raio dos grãos), y (fundo), n, lvl(malha, h) }
  // devolve show(lote, altura da camada, massa em kg): camada fina demais vira grãos; o retido na peneira, sempre
  const GRAO = { '4,8 mm': 0.46, '2,0 mm': 0.27, '0,42 mm': 0.16 };
  function soilView(T, o) {
    const gr = root.EduSolosModels.recipientes.graos({ T: T }, o.g, { soilMat: o.mat, r: o.r, y: o.y, n: o.n || 130 });
    return function (l, h, m) {
      if (h < 0.12) h = 0;
      o.lvl(o.layer, h);
      const solto = l && m > 1e-4 && (l.ret || !h);
      gr.mesh.position.y = h * 0.92;
      gr.set(solto ? Math.min(1, 0.22 + m / 0.3) : 0, l && GRAO[l.ret] || 0.2);
    };
  }

  // ---- balança: o = { read(st) massa, over(st)?, show(st, valor, oscilando), done(st, item) }
  function balance(o) {
    const cur = {};
    function show(st) { const b = cur[st]; o.show(st, b ? b.disp : o.read(st), !!b); }
    return {
      start: function (st, item) {
        const g = o.read(st);
        if (o.over && o.over(st)) { delete cur[st]; show(st); return; }
        cur[st] = { t: 0, target: g, disp: g * 0.88, item: item };
        show(st);
      },
      cancel: function (st) { if (st == null) Object.keys(cur).forEach(function (k) { delete cur[k]; }); else delete cur[st]; },
      moving: function (st) { return !!cur[st]; },
      disp: function (st) { return cur[st] ? cur[st].disp : o.read(st); },
      show: show,
      tick: function (dt) {
        Object.keys(cur).forEach(function (st) {
          const b = cur[st];
          b.t += dt;
          const u = Math.min(1, b.t / 0.85);
          if (u < 1) { b.disp = Math.max(0, b.target * (1 - 0.14 * Math.exp(-u * 4.5) * Math.cos(u * 16))); show(st); return; }
          delete cur[st];
          show(st);
          if (root.EduSolosSound) root.EduSolosSound.get().balancaEstavel();
          o.done(st, b.item);
        });
      }
    };
  }

  // ---- pingar à mão. o = { T, an, sc, onFocus(pose|null), onGauge(g|null), onEnd(peça), toast, sound }
  // open({ tool, level(), set(nível), target, tol, min, max, step, over: ponto da peça, drip: [x, y, z de onde cai],
  //        focus, mark (malha do traço), ok(), msg: { start, below, above, ok } })
  // Abaixo do alvo, segurar pinga; acima, retira. Soltar dentro da tolerância conclui.
  const COR_TRACO = '#2f7bff', COR_OK = '#22c55e', T_GOTA = 0.15;
  function dropper(o) {
    const T = o.T, an = o.an, sc = o.sc;
    const QV = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), Math.PI / 2);
    let d = null;
    function bulb(k) { const b = d.tool.ref && d.tool.ref.parts.bulbo; if (b) b.scale.set(1 - k, 1, 1 - k); }
    function paintMark(c) { if (d.mark) d.mark.material.color.set(c); }
    function open(c) {
      const h = c.tool, p0 = sc.posOf(h), q0 = h.g.quaternion.clone();
      o.onFocus(Object.assign({ label: 'Segure o clique para pingar' }, c.focus));
      d = Object.assign({ on: false, dir: 1, acc: 0, fall: 1, ready: false }, c);
      an.anim(0.5, function (u) { an.carry(h, p0, q0, c.over, 0, 0, an.sm(u), 3); h.g.quaternion.copy(q0).slerp(QV, an.sm(u)); },
        function () { if (d) { d.ready = true; o.toast(d.msg.start, 'info'); } });
    }
    function close() {
      if (!d) return;
      const h = d.tool;
      bulb(0); paintMark(COR_TRACO); d = null;
      sc.drops.forEach(function (q) { q.visible = false; });
      o.onGauge(null); o.onFocus(null); o.onEnd(h);
    }
    function hold(on) {
      if (!d || !d.ready) return;
      const dy = d.level() - d.target;
      if (on) { d.on = true; d.acc = T_GOTA * 0.6; d.dir = dy > d.tol ? -1 : 1; return; }
      if (!d.on) return;
      d.on = false;
      if (Math.abs(dy) > d.tol) { if (dy > 0) o.toast(d.msg.above); else o.toast(d.msg.below, 'info'); return; }
      const c = d;
      c.set(c.target); close(); c.ok(); o.toast(c.msg.ok, 'ok');
    }
    function tick(dt) {
      if (!d || !d.ready) return;
      if (d.on) {
        for (d.acc += dt; d.acc >= T_GOTA; d.acc -= T_GOTA) {
          d.set(Math.max(d.min, Math.min(d.max, d.level() + d.dir * d.step)));
          if (d.dir > 0) { d.fall = 0; if (o.sound) o.sound('gota'); }
        }
      }
      const dy = d.level() - d.target, dr = sc.drops[0];
      o.onGauge({ dy: dy, tol: d.tol, k: Math.max(0, 1 - Math.abs(dy)), z: Math.abs(dy) <= d.tol ? 'ok' : dy > 0 ? 'alto' : '' });
      paintMark(Math.abs(dy) <= d.tol ? COR_OK : COR_TRACO);
      d.fall = Math.min(1, d.fall + dt / 0.13);
      dr.visible = d.fall < 1; dr.scale.setScalar(0.6);
      dr.position.set(d.drip[0], an.lerp(d.drip[2], d.surface(), d.fall * d.fall), d.drip[1]);
      bulb(d.on ? 0.10 * Math.abs(Math.sin(d.acc / T_GOTA * Math.PI)) : 0);
    }
    return { open: open, close: close, hold: hold, tick: tick, active: function () { return !!d; }, reset: function () { if (d) { bulb(0); paintMark(COR_TRACO); } d = null; } };
  }

  // ---- despejar aos poucos. o = { an, sc, onFocus, onGauge, onEnd(peça), toast, sound }
  // open({ tool, at: [x, y, z], tilt, reach, lift, rate, min, max, level(), left() (o que resta na ferramenta), add(dv),
  //        gauge(v) (veja dose), view: [atrás, de lado, acima], flow(from, at, fase), before(fim), after(fim), ok(v),
  //        msg: { start, below, over, empty } })
  // Segurar inclina e despeja; soltar endireita. Com pelo menos min, soltar conclui; em max ou vazia, para sozinho.
  function pourer(o) {
    const an = o.an, sc = o.sc;
    let d = null;
    function pose() { d.tool.g.rotation.set(0, d.yaw, -d.a); }
    function stopFlow() { an.hideStream(); sc.grains.forEach(function (g) { g.visible = false; }); if (o.sound) o.sound('stop'); }
    function open(c) {
      const h = c.tool, p0 = sc.posOf(h), q0 = h.g.quaternion.clone(), yaw = an.yawTo(p0, c.at), vw = c.view || [30, 12, 26];
      const base = [c.at[0] - c.reach * Math.cos(yaw), c.at[1] + c.reach * Math.sin(yaw), c.at[2] + c.lift];
      const vx = -Math.cos(yaw), vy = Math.sin(yaw);   // do alvo para a pessoa
      o.onFocus({ label: 'Segure o clique para despejar', eye: [c.at[0] + vx * vw[0] - vy * vw[1], c.at[1] + vy * vw[0] + vx * vw[1], c.at[2] + vw[2]], at: [c.at[0], c.at[1], c.at[2] + 3] });
      d = Object.assign({ yaw: yaw, base: base, a: 0, on: false, ready: false, t: 0, closing: false }, c);
      const me = d;
      an.anim(0.4, function (u) { an.carry(h, p0, q0, base, yaw, 0, an.sm(u), 3); }, function () {
        const go = function () { if (d === me) { me.ready = true; o.toast(me.msg.start, 'info'); } };
        if (me.before) me.before(go); else go();
      });
    }
    function finish(done) {
      if (!d || d.closing) return;
      const me = d, a0 = d.a;
      d.closing = true; d.on = false; stopFlow();
      o.onGauge(null);
      an.anim(0.3, function (u) { me.a = a0 * (1 - an.sm(u)); me.tool.g.rotation.set(0, me.yaw, -me.a); }, function () {
        const end = function () { d = null; o.onFocus(null); if (done) me.ok(me.level()); o.onEnd(me.tool, me); };
        if (me.after) me.after(end); else end();
      });
    }
    function hold(on) {
      if (!d || !d.ready || d.closing) return;
      if (on) { d.on = true; return; }
      if (!d.on) return;
      d.on = false; stopFlow();
      if (d.level() >= d.min) finish(true); else o.toast(d.msg.below, 'info');
    }
    function tick(dt) {
      if (!d || !d.ready || d.closing) return;
      const alvo = d.on ? d.tilt : d.tilt * 0.45;
      d.a += (alvo - d.a) * Math.min(1, dt * 7); pose();
      if (d.on && d.a > d.tilt * 0.85) {
        if (!d.t && o.sound) o.sound(d.snd || 'agua', 'jato');
        d.t += dt;
        const resta = d.left ? d.left() : Infinity;
        if (resta <= 1e-6) { const ok = d.level() >= d.min; if (!ok) o.toast(d.msg.empty); finish(ok); return; }
        d.add(Math.min(d.rate * dt, d.max - d.level(), resta));
        d.flow(an.lipW(d.tool), d.at, d.t);
        if (d.level() >= d.max - 1e-6) { o.toast(d.msg.over); finish(true); return; }
      } else d.t = 0;
      o.onGauge(d.gauge(d.level()));
    }
    return { open: open, close: function () { finish(d && d.level() >= d.min); }, hold: hold, tick: tick, active: function () { return !!d; }, reset: function () { if (d) stopFlow(); d = null; } };
  }

  // o que muda pouco ao despejar com a concha; x completa (rate, min, max, level, add, gauge, ok, msg)
  function scoopPour(an, h, at, lot, x) {
    return Object.assign({ tool: h, at: at, tilt: 0.88, reach: (h.hw || 0) + 2.5, lift: 7.5, snd: 'rub', flow: function (from, to, t) { an.grainsFlow(from, to, lot, 0.05 + (t * 0.9) % 0.9); } }, x);
  }

  // ---- ferramenta sobre uma superfície. o = { T, an, sc, onFocus, onGauge, onEnd, toast, sound }
  // open({ tool, center: [x, y, z], R, focus, height(x, z), pose(ferramenta, ponto, apertando, dt), act(x, z, vx, vz, dt),
  //        gauge(), snd, msg: { start }, onHold(liga) })
  function surface(o) {
    const T = o.T, an = o.an, sc = o.sc;
    const ray = new T.Raycaster(), pl = new T.Plane(new T.Vector3(0, 1, 0), 0), hp = new T.Vector3(), v2 = new T.Vector2();
    let d = null;
    function open(c) {
      const h = c.tool, p0 = sc.posOf(h), q0 = h.g.quaternion.clone();
      o.onFocus(c.focus);
      d = Object.assign({ x: 0, z: 0, tx: 0, tz: 0, on: false, ready: false }, c);
      const me = d, pos = new T.Vector3(), q1 = new T.Quaternion();
      c.pose(h, c.center, false, 0); pos.copy(h.g.position); q1.copy(h.g.quaternion);
      an.anim(0.45, function (u) { const e = an.sm(u); h.g.position.set(an.lerp(p0[0], pos.x, e), an.lerp(p0[2], pos.y, e) + 3 * Math.sin(Math.PI * e), an.lerp(p0[1], pos.z, e)); h.g.quaternion.copy(q0).slerp(q1, e); },
        function () { if (d === me) { me.ready = true; o.toast(me.msg.start, 'info'); } });
    }
    function close() {
      if (!d) return;
      const h = d.tool; hold(false); d = null;
      o.onGauge(null); o.onFocus(null); o.onEnd(h);
    }
    function hold(on) {
      if (!d || !d.ready || d.on === on) return;
      d.on = on;
      if (o.sound && d.snd) o.sound(on ? d.snd : 'stop', d.sndA);
      if (d.onHold) d.onHold(on);
      if (!on) an.hideStream();
    }
    // nd: cursor na tela; vira um ponto da superfície
    function aim(nd) {
      if (!d) return;
      pl.constant = -d.center[2];
      ray.setFromCamera(v2.set(nd[0], nd[1]), sc.cam);
      if (!ray.ray.intersectPlane(pl, hp)) return;
      const x = hp.x - d.center[0], z = hp.z - d.center[1], r = Math.hypot(x, z), k = r > d.R ? d.R / r : 1;
      d.tx = x * k; d.tz = z * k;
    }
    function tick(dt) {
      if (!d || !d.ready || !(dt > 0)) return;
      const e = Math.min(1, dt * 12), x0 = d.x, z0 = d.z;
      d.x += (d.tx - d.x) * e; d.z += (d.tz - d.z) * e;
      d.pose(d.tool, [d.center[0] + d.x, d.center[1] + d.z, d.center[2] + d.height(d.x, d.z)], d.on, dt);
      if (d.on) d.act(d.x, d.z, (d.x - x0) / dt, (d.z - z0) / dt, dt);
      o.onGauge(d.gauge());
    }
    return { open: open, close: close, hold: hold, aim: aim, tick: tick, active: function () { return !!d; }, reset: function () { d = null; an.hideStream(); } };
  }

  // ---- mexer com a ferramenta que já está dentro do recipiente. o = { onFocus, onGauge, toast }
  // open({ focus, stir(liga), gauge(), done() -> true quando acabou, msg: { start } })
  function stirrer(o) {
    let d = null, fim = 0;
    function open(c) { o.onFocus(c.focus); d = c; fim = 0; if (c.msg) o.toast(c.msg.start, 'info'); }
    function close() { if (!d) return; const c = d; d = null; c.stir(false); o.onGauge(null); o.onFocus(null); }
    return {
      open: open, close: close, active: function () { return !!d; },
      hold: function (on) { if (d) d.stir(on); },
      tick: function (dt) {
        if (!d) return;
        if (d.done()) { d.stir(false); fim += dt; if (fim > 0.7) close(); return; }
        o.onGauge(d.gauge());
      },
      reset: function () { d = null; }
    };
  }

  // ---- fósforo. o = { T, an, sc, sound, onReturn(peça) }; strike(caixa, alvo, fogo): alvo = { p: onde a cabeça do palito
  // encosta, yaw, tilt: para onde o palito aponta }. Ele entra e sai no próprio eixo, então nunca passa por cima da peça.
  function match(o) {
    const T = o.T, an = o.an, sc = o.sc, _q = new T.Quaternion();
    return function strike(it, alvo, fogo) {
      const pal = it.palito, gav = it.gaveta, fl = it.fl, p0 = sc.posOf(it), r0 = it.g.quaternion.clone(), cam = sc.cam;
      cam.updateMatrixWorld();
      const B = new T.Vector3(4.5, -7.5, -27).applyMatrix4(cam.matrixWorld);
      const qB = new T.Quaternion().setFromEuler(new T.Euler(0.42, new T.Euler().setFromQuaternion(cam.quaternion, 'YXZ').y - 0.15, 0, 'YXZ'));
      const ct = Math.cos(alvo.tilt), eixo = new T.Vector3(ct * Math.cos(alvo.yaw), Math.sin(alvo.tilt), -ct * Math.sin(alvo.yaw));
      const fim = new T.Vector3(alvo.p[0], alvo.p[2], alvo.p[1]), fora = fim.clone().addScaledVector(eixo, -13); fora.y += 0.8;
      const qF = new T.Quaternion().setFromEuler(new T.Euler(0, alvo.yaw, alvo.tilt));
      let w = null, q = null, t = 0, acesa = false;
      // a chama fica sempre em pé, em qualquer giro do palito
      function chama(k) { t += 0.4; pal.updateMatrixWorld(true); pal.getWorldQuaternion(_q); fl.quaternion.copy(_q).invert(); fl.scale.set(k * (0.94 + 0.08 * Math.cos(t * 1.7)), k * (0.94 + 0.12 * Math.sin(t)), k); }
      function solta() { sc.root3.attach(pal); w = pal.position.clone(); q = pal.quaternion.clone(); }
      an.seq([
        [0.34, function (u) { const e = an.sm(u); sc.setPos(it, an.lerp(p0[0], B.x, e), an.lerp(p0[1], B.z, e), an.lerp(p0[2], B.y, e)); it.g.quaternion.copy(r0).slerp(qB, e); }],
        [0.24, function (u) { gav.position.x = 2.8 * an.sm(u); }],
        [0.30, function (u) { const e = an.sm(u); pal.visible = true; pal.position.set(2.2 + 3 * e, 0.6 + 2.6 * Math.sin(e * 1.8), 0.5 * e); pal.rotation.set(0, 0, 0.3 * e); }],
        [0.30, function (u) { const e = an.sm(u); gav.position.x = 2.8 * (1 - e); pal.position.set(an.lerp(5.2, -1.5, e), an.lerp(3.1, 0.85, e), an.lerp(0.5, 2.75, e)); pal.rotation.set(0, 0.55 * e, an.lerp(0.3, -0.1, e)); }],
        // encosta na lixa e recua um pouco antes do golpe
        [0.16, function (u) { const e = an.sm(u); pal.position.set(-1.5 - 0.7 * e, 0.85, 2.75 - 0.5 * e); }],
        // risca rápido, de uma vez; a caixa cede com o golpe
        [0.17, function (u) {
          const e = u * u;
          pal.position.set(-2.2 + 5 * e, 0.85 + 0.2 * e, 2.25); it.g.position.x = B.x + 0.35 * Math.sin(Math.PI * u);
          if (u > 0.55) { if (!acesa) { acesa = true; fl.visible = true; if (o.sound) o.sound('fosforo'); } chama(0.3 + 1.2 * (u - 0.55)); }
        }],
        // a cabeça estoura e a chama assenta
        [0.42, function (u) {
          const e = an.sm(u);
          pal.position.set(2.8 + 1.4 * e, 1.05 + 1.9 * e, 2.25 + 0.9 * e); pal.rotation.set(0, 0.55, -0.1 + 0.35 * e);
          chama(u < 0.3 ? an.lerp(0.85, 2.1, u / 0.3) : an.lerp(2.1, 1, an.sm((u - 0.3) / 0.7)));
        }],
        [0.55, function (u) { if (!w) solta(); const e = an.sm(u); pal.position.lerpVectors(w, fora, e); pal.quaternion.copy(q).slerp(qF, e); chama(1 - 0.18 * Math.sin(Math.PI * u)); }],
        [0.34, function (u) { pal.position.lerpVectors(fora, fim, an.sm(u)); chama(0.85); }],
        [0.24, function (u) { chama(0.85 + 0.2 * u); if (u > 0.6 && fogo) { const f = fogo; fogo = null; f(); } }],
        [0.30, function (u) { pal.position.lerpVectors(fim, fora, an.sm(u)); chama(0.9); }],
        // duas sacudidas apagam o palito
        [0.42, function (u) {
          const s = Math.sin(u * Math.PI * 4) * (1 - u);
          pal.position.set(fora.x + s * 1.8, fora.y + 1.5 * u, fora.z); pal.quaternion.copy(qF).multiply(_q.setFromAxisAngle(new T.Vector3(0, 1, 0), s * 0.35));
          if (u < 0.4) chama(0.9 - u); else fl.visible = false;
        }]
      ], function () {
        if (fogo) fogo();
        fl.visible = false; fl.scale.setScalar(1); fl.quaternion.identity(); pal.visible = false; gav.position.x = 0;
        it.g.attach(pal); pal.position.set(0, 0.6, 0); pal.rotation.set(0, 0, 0);
        o.onReturn(it);
      });
    };
  }

  // ---- pegador. o = { T, an, sc, onRegrab(pegador), onGrip(peça) }; a peça pega fica em h.cap e anda junto, sempre em pé.
  // via: 'frente' entra na horizontal (estufa, prateleira) e 'cima' desce sobre a peça (dessecador, balança, bancada)
  function gripper(o) {
    const T = o.T, an = o.an, sc = o.sc, TIP = root.EduSolosModels.recipientes.PEGA, ALT = 2.3;   // altura da garra na peça
    const _q = new T.Quaternion(), _y = new T.Quaternion(), _e = new T.Euler(0, 0, 0, 'YXZ'), _v = new T.Vector3();
    function pose(h, p, via) {
      const frente = via === 'frente', yaw = frente ? Math.PI / 2 : an.yawTo(sc.posOf(h), p);
      const q = new T.Quaternion().setFromEuler(new T.Euler(0, yaw, frente ? -0.28 : -0.95));
      const g = new T.Vector3(p[0], p[2] + ALT, p[1]).sub(_v.set(TIP, 0.6, 0).applyQuaternion(q));
      const fora = g.clone(); if (frente) { fora.z += 22; fora.y += 1; } else fora.y += 11;
      return { q: q, g: g, fora: fora };
    }
    function vai(h, a, b, qa, qb) { return function (u) { const e = an.sm(u); h.g.position.lerpVectors(a, b, e); h.g.quaternion.copy(qa).slerp(qb, e); emPe(h); }; }
    // a peça pega acompanha a garra sem tombar
    function emPe(h) {
      const c = h.cap;
      if (!c) return;
      _q.copy(h.g.quaternion).invert();
      _e.setFromQuaternion(h.g.quaternion, 'YXZ');
      c.g.position.set(0, -ALT, 0).applyQuaternion(_q).add(_v.set(TIP, 0.6, 0));
      c.g.quaternion.copy(_q).multiply(_y.setFromEuler(_e.set(0, _e.y - Math.PI / 2, 0, 'YXZ')));
    }
    function pegar(h, it, via, done) {
      const P = pose(h, sc.posOf(it), via), a = h.g.position.clone(), q = h.g.quaternion.clone();
      an.seq([
        [0.40, function (u) { h.abre(0.45 * u); vai(h, a, P.fora, q, P.q)(u); }],
        [0.30, vai(h, P.fora, P.g, P.q, P.q)],
        [0.16, function (u) { h.abre(0.45 * (1 - u)); }]
      ], function () {
        h.g.attach(it.g); h.cap = it; h.noDrop = true;
        if (o.onGrip) o.onGrip(it);
        an.anim(0.34, vai(h, P.g, P.fora, P.q, P.q), function () { if (done) done(); o.onRegrab(h); });
      });
    }
    // fim: 'mao' devolve o pegador à mão; done roda assim que a peça fica no lugar
    function soltar(h, p, via, done, depois) {
      const P = pose(h, p, via), a = h.g.position.clone(), q = h.g.quaternion.clone(), it = h.cap;
      an.seq([[0.42, vai(h, a, P.fora, q, P.q)], [0.32, vai(h, P.fora, P.g, P.q, P.q)]], function () {
        largar(h); sc.setPos(it, p[0], p[1], p[2]); it.g.rotation.set(0, 0, 0);
        if (done) done(it);
        an.seq([[0.14, function (u) { h.abre(0.45 * u); }], [0.30, vai(h, P.g, P.fora, P.q, P.q)]], function () { h.abre(0.3); if (depois) depois(); else o.onRegrab(h); });
      });
    }
    function largar(h) { if (!h.cap) return; sc.root3.attach(h.cap.g); h.cap = null; h.noDrop = false; }
    return { pegar: pegar, soltar: soltar, largar: largar, tick: function (h) { emPe(h); } };
  }

  function sessions(list) {
    function cur() { return list.filter(function (s) { return s.active(); })[0]; }
    function call(fn) { return function (a) { const s = cur(); if (s && s[fn]) s[fn](a); }; }
    return { active: function () { return !!cur(); }, hold: call('hold'), close: call('close'), aim: call('aim'),
      tick: function (dt) { list.forEach(function (s) { s.tick(dt); }); }, reset: function () { list.forEach(function (s) { s.reset(); }); } };
  }

  // ---- decantação: classes [[fração, velocidade em cm/h], ...] numa coluna de H cm, agitada em t = 0 (Stokes: cada
  // tamanho cai com a sua velocidade, então a água clareia de cima para baixo, em faixas)
  function column(classes, H) {
    return {
      at: function (depth, t) { return classes.reduce(function (a, c) { return a + (c[1] * t < depth ? c[0] : 0); }, 0); },
      mean: function (t) { return classes.reduce(function (a, c) { return a + c[0] * Math.max(0, 1 - c[1] * t / H); }, 0); },
      settled: function (t) { return classes.map(function (c) { return c[0] * Math.min(1, c[1] * t / H); }); },
      clearTime: function (lim) { let a = 0, b = 1e4; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (this.mean(m) > lim) a = m; else b = m; } return b; }
    };
  }

  function guide(IT, next) {
    return {
      next: next,
      // com outra peça na mão, a dica lembra de devolver
      hintText: function (held, spot) {
        const q = next(held, spot);
        return q[0] + (held && q[1] && IT[q[1]] && held !== IT[q[1]] && held.kind !== IT[q[1]].kind ? ' Q devolve o que está na mão.' : '');
      },
      guideTarget: function (held, spot) { const q = next(held, spot); return q[1] ? (held && held === IT[q[1]] ? q[2] : q[1]) : q[2]; }
    };
  }
  // linhas [texto, feitas, total]
  function steps(rows) {
    let cur = false;
    return rows.map(function (l) {
      const done = l[1] >= l[2], r = { t: l[0], n: l[1], of: l[2], done: done, cur: !done && !cur };
      if (r.cur) cur = true;
      return r;
    });
  }

  root.EduSolosSystems = { num: num, sceneKit: sceneKit, labScene: labScene, soilGrains: soilGrains, soilView: soilView, GRAO: GRAO, balance: balance, dropper: dropper, pourer: pourer, scoopPour: scoopPour, surface: surface, stirrer: stirrer, match: match, gripper: gripper, dose: dose, CONCHA: CONCHA, scoopLoad: scoopLoad, sessions: sessions, column: column, guide: guide, steps: steps };
})(this);
