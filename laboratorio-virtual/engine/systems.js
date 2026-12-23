// Motor dos ensaios do EduSolos: sistemas que qualquer ensaio usa nas regras e na cena.
//   sceneKit   itens (IT), estações (ST), posições, material e monte de solo
//   balance    balança que oscila 0,85 s, estabiliza e só então anota
//   dropper    pingar segurando o clique e soltar no ponto certo (menisco, umedecer aos poucos etc.)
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

  root.EduSolosSystems = { num: num, sceneKit: sceneKit, balance: balance, dropper: dropper, guide: guide, steps: steps };
})(this);
