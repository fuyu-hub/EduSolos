// Motor dos ensaios do EduSolos: animações por tempo, fluxo de grãos e o objeto na mão, na frente da câmera
(function (root) {
  function createAnimEngine(opt) {
    const T = opt.T;
    const reduce = opt.reduce;
    const posOf = opt.posOf;
    const setPos = opt.setPos;
    const grains = opt.grains;
    const paint = opt.paint;
    const grM = opt.grM;

    let tasks = [];
    let busy = 0;

    function sm(k) { return k * k * (3 - 2 * k); }
    function lerp(a, b, k) { return a + (b - a) * k; }

    function anim(dur, fn, done) {
      if (reduce && reduce.matches) dur = 0.001;
      busy++;
      tasks.push({
        t: 0,
        d: Math.max(0.001, dur),
        fn: fn,
        done: function () { busy--; if (done) done(); }
      });
    }

    function seq(list, done) {
      let i = 0;
      (function next() {
        if (i >= list.length) { if (done) done(); return; }
        const s = list[i++];
        anim(s[0], s[1], next);
      })();
    }

    function glide(it, to, rot, dur, done) {
      const p0 = posOf(it);
      const r0 = [it.g.rotation.x, it.g.rotation.y, it.g.rotation.z];
      anim(dur, function (k) {
        const e = sm(k), lift = Math.sin(Math.PI * k) * 6;
        setPos(it, lerp(p0[0], to[0], e), lerp(p0[1], to[1], e), lerp(p0[2], to[2], e) + lift);
        if (rot) {
          it.g.rotation.x = lerp(r0[0], rot[0], e);
          it.g.rotation.y = lerp(r0[1], rot[1] != null ? rot[1] : r0[1], e);
          it.g.rotation.z = lerp(r0[2], rot[2], e);
        }
      }, done);
    }

    function grainsFlow(from, to, l, k) {
      if (l) paint(grM, l);
      grains.forEach(function (g, i) {
        const u = (k * 2.4 + i / grains.length) % 1;
        g.visible = k > 0.02 && k < 0.98;
        g.position.set(
          lerp(from[0], to[0], u) + Math.sin(i * 7.1) * 1.2,
          lerp(from[2], to[2], u * u),
          lerp(from[1], to[1], u) + Math.cos(i * 3.3) * 1.2
        );
      });
    }

    // despejar, como no ensaio 1: a peça vai até a borda do alvo, inclina, o solo cai em grãos e ela volta
    // h.tilt (ângulo), h.lip e h.hw (a boca da peça, no grupo dela) dizem por onde o solo sai
    // o = { lot: o que pinta os grãos, mid: no meio do despejo, done: no fim }
    function pourTo(h, a, o) {
      o = o || {};
      const A = h.tilt || 1.75, lip = h.lip, hw = h.hw || 0;
      const mx = hw * Math.cos(A) + lip * Math.sin(A), mz = -hw * Math.sin(A) + lip * Math.cos(A);
      const bx = a[0] - mx, bz = a[2] + 3 - mz;
      const p0 = posOf(h);
      let mid = o.mid;
      seq([
        [0.32, function (k) { const e = sm(k); setPos(h, lerp(p0[0], bx, e), lerp(p0[1], a[1], e), lerp(p0[2], bz, e)); h.g.rotation.set(0, 0, 0); }],
        [0.38, function (k) { h.g.rotation.z = -A * sm(k); }],
        [o.dur || 0.65, function (k) { if (k > 0.5 && mid) { mid(); mid = null; } grainsFlow(lipW(h), a, o.lot, k); }],
        [0.32, function (k) { h.g.rotation.z = -A * (1 - sm(k)); grains.forEach(function (g) { g.visible = false; }); }]
      ], o.done);
    }
    // pegar com a concha: desce na borda do alvo, mergulha inclinando e sobe com o solo (mid no fundo)
    function scoopFrom(h, top, o) {
      o = o || {};
      const p0 = posOf(h);
      let mid = o.mid;
      seq([
        [0.28, function (k) { const e = sm(k); setPos(h, lerp(p0[0], top[0], e), lerp(p0[1], top[1], e), lerp(p0[2], top[2] + 4, e)); h.g.rotation.set(0, 0, 0); }],
        [0.34, function (k) {
          setPos(h, top[0], top[1], top[2] + 4 - 5 * Math.sin(Math.PI * k));
          h.g.rotation.z = -0.55 * Math.sin(Math.PI * k);
          if (k > 0.5 && mid) { mid(); mid = null; }
        }]
      ], function () { h.g.rotation.set(0, 0, 0); if (o.done) o.done(); });
    }
    // esguichar com a pisseta: ela vai para o lado do alvo, aperta (encolhe um pouco) e as gotas saem do bico
    // h.lip e h.hw marcam o bico; o = { mid, done, dur }
    const drops = opt.drops || [];
    function squirt(h, a, o) {
      o = o || {};
      const p0 = posOf(h), dur = o.dur || 0.9;
      const side = o.side || [-9, 4, 14];
      const base = [a[0] + side[0], a[1] + side[1], a[2] + side[2]];
      let mid = o.mid;
      seq([
        [0.32, function (k) { const e = sm(k); setPos(h, lerp(p0[0], base[0], e), lerp(p0[1], base[1], e), lerp(p0[2], base[2], e)); h.g.rotation.set(0, 0, -0.5 * e); }],
        [dur, function (k) {
          h.g.scale.set(1 - 0.08 * Math.sin(Math.PI * Math.min(1, k * 1.4)), 1, 1 - 0.08 * Math.sin(Math.PI * Math.min(1, k * 1.4)));
          if (k > 0.5 && mid) { mid(); mid = null; }
          const from = lipW(h);
          drops.forEach(function (d, i) {
            const u = (k * 2.2 + i / drops.length) % 1;
            d.visible = k > 0.05 && k < 0.95;
            const x = lerp(from[0], a[0], u), y = lerp(from[1], a[1], u), z = lerp(from[2], a[2], u) + Math.sin(Math.PI * u) * 2.5;
            d.position.set(x, z, y);
          });
        }],
        [0.24, function (k) { h.g.scale.set(1, 1, 1); h.g.rotation.z = -0.5 * (1 - sm(k)); drops.forEach(function (d) { d.visible = false; }); }]
      ], o.done);
    }

    function lipW(it) {
      it.g.updateMatrixWorld(true);
      const v = new T.Vector3(it.hw || 0, it.lip, 0);
      it.g.localToWorld(v);
      return [v.x, v.z, v.y];
    }

    // Posiciona o objeto segurado flutuando suavemente à direita/abaixo da câmera FPS
    const _target = new T.Vector3();
    const _quat = new T.Quaternion();
    const _offset = new T.Vector3();
    const _euler = new T.Euler(0, 0, 0, 'YXZ');

    // cada item diz como fica na mão: holdOffset [direita, baixo, frente] em cm a partir do olho
    // e holdRot [inclinação, giro extra, rolagem]; o ensaio declara isso ao criar o item
    const HOLD_OFF = [14, -14, -36], HOLD_ROT = [0.08, 0, 0];
    function holdOffsetFor(it) { return it.holdOffset || HOLD_OFF; }
    function holdRotFor(it) { return it.holdRot || HOLD_ROT; }

    // idx: a posição na mão quando há várias cápsulas (0 é a de usar; as outras vão em leque à direita)
    function updateHeldSlot(it, cam, dt, bobPhase, bobAmt, idx) {
      const off = holdOffsetFor(it).slice();
      if (idx) { off[0] += idx * 7; off[1] += idx * 0.8; off[2] -= idx * 1.6; }
      const bobX = Math.cos(bobPhase * 0.5) * 0.7 * bobAmt;
      const bobY = Math.abs(Math.sin(bobPhase * 0.5)) * 0.9 * bobAmt;
      _offset.set(off[0] + bobX, off[1] - bobY, off[2]);
      _target.copy(_offset).applyMatrix4(cam.matrixWorld);

      const k = reduce && reduce.matches ? 1 : 1 - Math.exp(-dt * 14);
      it.g.position.lerp(_target, k);

      // Mantém o objeto nivelado com a direção horizontal (yaw) da câmera; cada peça tem a sua pegada
      _euler.setFromQuaternion(cam.quaternion, 'YXZ');
      const r = holdRotFor(it);
      _quat.setFromEuler(_euler.set(r[0], _euler.y + r[1], r[2], 'YXZ'));
      it.g.quaternion.slerp(_quat, k);
    }

    function step(dt) {
      for (let i = 0; i < tasks.length; i++) {
        const t = tasks[i];
        t.t = Math.min(1, t.t + dt / t.d);
        t.fn(t.t);
        if (t.t >= 1) {
          tasks.splice(i, 1);
          i--;
          t.done();
        }
      }
    }

    function reset() {
      tasks = [];
      busy = 0;
      grains.forEach(function (g) { g.visible = false; });
      drops.forEach(function (d) { d.visible = false; });
    }

    return {
      sm: sm,
      lerp: lerp,
      anim: anim,
      seq: seq,
      glide: glide,
      grainsFlow: grainsFlow,
      pourTo: pourTo,
      scoopFrom: scoopFrom,
      squirt: squirt,
      lipW: lipW,
      updateHeldSlot: updateHeldSlot,
      step: step,
      reset: reset,
      isBusy: function () { return busy > 0; }
    };
  }

  root.EduSolosAnim = createAnimEngine;
})(this);
