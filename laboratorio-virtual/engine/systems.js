// Motor dos ensaios do EduSolos: sistemas que qualquer ensaio usa nas regras e na cena.
//   sceneKit   itens (IT), estações (ST), posições, material e monte de solo
//   balance    balança que oscila 0,85 s, estabiliza e só então anota
//   dropper    pingar segurando o clique e soltar no ponto certo (menisco, umedecer aos poucos etc.)
//   pourer     despejar segurando o clique (líquido ou solo), vendo o quanto já foi
//   surface    trabalhar sobre uma superfície com uma ferramenta: o cursor diz onde, segurar faz
//   sessions   junta os três acima: a casca só conversa com o que estiver aberto
//   column     decantação numa coluna de água, por faixas de tamanho de grão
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
      o.onGauge({ dy: dy, tol: d.tol });
      paintMark(Math.abs(dy) <= d.tol ? COR_OK : COR_TRACO);
      d.fall = Math.min(1, d.fall + dt / 0.13);
      dr.visible = d.fall < 1; dr.scale.setScalar(0.6);
      dr.position.set(d.drip[0], an.lerp(d.drip[2], d.surface(), d.fall * d.fall), d.drip[1]);
      bulb(d.on ? 0.10 * Math.abs(Math.sin(d.acc / T_GOTA * Math.PI)) : 0);
    }
    return { open: open, close: close, hold: hold, tick: tick, active: function () { return !!d; }, reset: function () { if (d) { bulb(0); paintMark(COR_TRACO); } d = null; } };
  }

  // ---- despejar aos poucos. o = { an, sc, onFocus, onGauge, onEnd(peça), toast, sound }
  // open({ tool, at: [x, y, z], tilt, reach, lift, rate, min, max, level(), add(dv), gauge(v) -> { t, label },
  //        flow(from, at, fase), before(fim), after(fim), ok(v), msg: { start, below, over } })
  // Segurar inclina e despeja; soltar endireita. Com pelo menos min, soltar conclui; em max, para sozinho.
  function pourer(o) {
    const an = o.an, sc = o.sc;
    let d = null;
    function pose() { d.tool.g.rotation.set(0, d.yaw, -d.a); }
    function stopFlow() { an.hideStream(); sc.grains.forEach(function (g) { g.visible = false; }); if (o.sound) o.sound('stop'); }
    function open(c) {
      const h = c.tool, p0 = sc.posOf(h), q0 = h.g.quaternion.clone(), yaw = an.yawTo(p0, c.at);
      const base = [c.at[0] - c.reach * Math.cos(yaw), c.at[1] + c.reach * Math.sin(yaw), c.at[2] + c.lift];
      const vx = -Math.cos(yaw), vy = Math.sin(yaw);   // do alvo para a pessoa
      o.onFocus({ label: 'Segure o clique para despejar', eye: [c.at[0] + vx * 30 - vy * 12, c.at[1] + vy * 30 + vx * 12, c.at[2] + 26], at: [c.at[0], c.at[1], c.at[2] + 3] });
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
        d.add(Math.min(d.rate * dt, d.max - d.level()));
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

  root.EduSolosSystems = { num: num, sceneKit: sceneKit, balance: balance, dropper: dropper, pourer: pourer, scoopPour: scoopPour, surface: surface, sessions: sessions, column: column, guide: guide, steps: steps };
})(this);
