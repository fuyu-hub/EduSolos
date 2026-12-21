// Motor dos ensaios do EduSolos: animações por tempo, fluxo de grãos, filete líquido, zoom suave e o objeto na mão
(function (root) {
  function createAnimEngine(opt) {
    const T = opt.T;
    const reduce = opt.reduce;
    const posOf = opt.posOf;
    const setPos = opt.setPos;
    const grains = opt.grains;
    const paint = opt.paint;
    const grM = opt.grM;
    const cam = opt.cam || null;
    const streamHost = opt.scene || null;

    let tasks = [];
    let busy = 0;
    let zoomTask = null;
    let baseFov = cam ? cam.fov : 55;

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

    // zoom suave de mini-cutscene: aproxima o FOV durante ações-chave e devolve suavemente ao normal
    function camZoom(dur, zoomFov) {
      if (!cam || (reduce && reduce.matches)) return;
      if (!zoomTask) baseFov = cam.fov;
      const target = zoomFov != null ? zoomFov : Math.max(36, baseFov - 10);
      zoomTask = { t: 0, d: Math.max(0.25, dur || 1.2), from: baseFov, to: target };
      cam.userData = cam.userData || {};
      cam.userData.animFov = true;
    }

    // deslocamento em arco suave (sobe arcH no meio do trajeto e pousa macio no alvo)
    function arcGlide(h, to, rot, d, done, arcH) {
      const p0 = posOf(h), r0 = [h.g.rotation.x, h.g.rotation.y, h.g.rotation.z];
      const tr = rot || [0, 0, 0], lift = arcH != null ? arcH : 6;
      anim(d || 0.34, function (u) {
        const e = sm(u);
        setPos(h, lerp(p0[0], to[0], e), lerp(p0[1], to[1], e), lerp(p0[2], to[2], e) + Math.sin(Math.PI * u) * lift);
        h.g.rotation.set(lerp(r0[0], tr[0], e), lerp(r0[1], tr[1], e), lerp(r0[2], tr[2], e));
      }, done);
    }

    // anima um grupo de partículas de vapor/fumaça com subida em espiral suave e fade-out orgânico
    function vaporPlume(grp, t, o) {
      if (!grp || !grp.children || !grp.children.length) return;
      o = o || {};
      const n = grp.children.length;
      const spd = o.speed || 0.48, hMax = o.height || 11, rad = o.radius || 3.4, maxOp = o.maxOp || 0.28;
      for (let i = 0; i < n; i++) {
        const v = grp.children[i];
        const idx = (v.userData && v.userData.i != null) ? v.userData.i : i;
        const ph = ((t * spd) + idx / n) % 1;
        const ang = idx * 1.35 + ph * 2.4;
        const r = rad * (0.45 + 0.65 * ph);
        v.position.set(Math.cos(ang) * r, 1.8 + ph * hMax, Math.sin(ang) * r);
        const sc = 0.55 + 1.15 * ph;
        v.scale.set(sc * 1.1, sc * 0.85, sc * 1.1);
        if (v.material) v.material.opacity = maxOp * Math.sin(Math.PI * ph) * (1 - 0.25 * ph);
      }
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

    // filete contínuo translúcido (álcool, pisseta): 8 segmentos ao longo de uma parábola suave, sem alocar por quadro
    let streamG = null, streamMat = null, streamSegs = [];
    const STREAM_N = 8;
    const _up = new T.Vector3(0, 1, 0);
    const _p0 = new T.Vector3();
    const _p1 = new T.Vector3();
    const _mid = new T.Vector3();
    const _dir = new T.Vector3();

    function ensureStream() {
      if (streamG || !streamHost) return;
      streamG = new T.Group();
      streamG.visible = false;
      streamMat = new T.MeshPhongMaterial({
        color: 0xd8eeff,
        transparent: true,
        opacity: 0.56,
        shininess: 95,
        specular: 0xffffff,
        depthWrite: false
      });
      const geo = new T.CylinderGeometry(0.86, 1.0, 1, 8);
      for (let i = 0; i < STREAM_N; i++) {
        const m = new T.Mesh(geo, streamMat);
        m.castShadow = false;
        streamG.add(m);
        streamSegs.push(m);
      }
      streamHost.add(streamG);
    }

    function hideStream() {
      if (streamG) streamG.visible = false;
    }

    function pourStream(from, to, k, o) {
      if (!streamHost) return;
      ensureStream();
      if (!streamG) return;
      if (k <= 0.04 || k >= 0.96) {
        streamG.visible = false;
        return;
      }
      o = o || {};
      if (o.color != null) streamMat.color.set(o.color);
      if (o.opacity != null) streamMat.opacity = o.opacity;
      const rBase = o.radius || 0.24;
      const arc = o.arc || 0;
      const fade = Math.min(1, Math.min((k - 0.04) / 0.1, (0.96 - k) / 0.1));
      streamG.visible = true;
      for (let s = 0; s < STREAM_N; s++) {
        const u0 = s / STREAM_N;
        const u1 = (s + 1) / STREAM_N;
        _p0.set(
          lerp(from[0], to[0], u0),
          lerp(from[2], to[2], u0 * u0) + Math.sin(Math.PI * u0) * arc,
          lerp(from[1], to[1], u0)
        );
        _p1.set(
          lerp(from[0], to[0], u1),
          lerp(from[2], to[2], u1 * u1) + Math.sin(Math.PI * u1) * arc,
          lerp(from[1], to[1], u1)
        );
        _mid.addVectors(_p0, _p1).multiplyScalar(0.5);
        _dir.subVectors(_p1, _p0);
        const len = _dir.length();
        const seg = streamSegs[s];
        if (len < 1e-4) { seg.visible = false; continue; }
        seg.visible = true;
        seg.position.copy(_mid);
        seg.quaternion.setFromUnitVectors(_up, _dir.divideScalar(len));
        const pulse = 0.88 + 0.14 * Math.sin(k * 26 + s * 1.15);
        const r = rBase * fade * pulse * (1 - 0.16 * u0);
        seg.scale.set(r, len * 1.04, r);
      }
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
    // esguichar com a pisseta: ela vai para o lado do alvo, aperta (encolhe um pouco) e sai um filete contínuo do bico
    // h.lip e h.hw marcam o bico; o = { mid, done, dur, side, zoom }
    const drops = opt.drops || [];
    function squirt(h, a, o) {
      o = o || {};
      const p0 = posOf(h), dur = o.dur || 0.9;
      const side = o.side || [-9, 4, 14];
      const base = [a[0] + side[0], a[1] + side[1], a[2] + side[2]];
      let mid = o.mid;
      if (o.zoom !== false) camZoom(dur + 0.65, o.zoomFov);
      seq([
        [0.32, function (k) { const e = sm(k); setPos(h, lerp(p0[0], base[0], e), lerp(p0[1], base[1], e), lerp(p0[2], base[2], e)); h.g.rotation.set(0, 0, -0.5 * e); }],
        [dur, function (k) {
          h.g.scale.set(1 - 0.08 * Math.sin(Math.PI * Math.min(1, k * 1.4)), 1, 1 - 0.08 * Math.sin(Math.PI * Math.min(1, k * 1.4)));
          if (k > 0.5 && mid) { mid(); mid = null; }
          const from = lipW(h);
          if (streamHost) {
            pourStream(from, a, k, { color: o.color || '#bce4ff', radius: 0.22, opacity: 0.62, arc: 2.4 });
          } else {
            drops.forEach(function (d, i) {
              const u = (k * 2.2 + i / drops.length) % 1;
              d.visible = k > 0.05 && k < 0.95;
              const x = lerp(from[0], a[0], u), y = lerp(from[1], a[1], u), z = lerp(from[2], a[2], u) + Math.sin(Math.PI * u) * 2.5;
              d.position.set(x, z, y);
            });
          }
        }],
        [0.24, function (k) { h.g.scale.set(1, 1, 1); h.g.rotation.z = -0.5 * (1 - sm(k)); hideStream(); drops.forEach(function (d) { d.visible = false; }); }]
      ], o.done);
    }

    function lipW(it) {
      it.g.updateMatrixWorld(true);
      const sock = (it.sockets && (it.sockets.bico || it.sockets.boca)) ||
        (it.g.getObjectByName && (it.g.getObjectByName('socket_bico') || it.g.getObjectByName('socket_boca')));
      const v = new T.Vector3();
      if (sock) {
        sock.getWorldPosition(v);
      } else {
        v.set(it.hw || 0, it.lip || 0, 0);
        it.g.localToWorld(v);
      }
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
      if (zoomTask && cam) {
        zoomTask.t = Math.min(1, zoomTask.t + dt / zoomTask.d);
        const u = zoomTask.t;
        const w = u < 0.22 ? sm(u / 0.22) : u > 0.78 ? sm((1 - u) / 0.22) : 1;
        cam.fov = lerp(zoomTask.from, zoomTask.to, w);
        cam.updateProjectionMatrix();
        if (u >= 1) {
          cam.fov = zoomTask.from;
          cam.updateProjectionMatrix();
          if (cam.userData) cam.userData.animFov = false;
          zoomTask = null;
        }
      }
    }

    function reset() {
      tasks = [];
      busy = 0;
      if (zoomTask && cam) {
        cam.fov = zoomTask.from;
        cam.updateProjectionMatrix();
      }
      if (cam && cam.userData) cam.userData.animFov = false;
      zoomTask = null;
      hideStream();
      grains.forEach(function (g) { g.visible = false; });
      drops.forEach(function (d) { d.visible = false; });
    }

    return {
      sm: sm,
      lerp: lerp,
      anim: anim,
      seq: seq,
      camZoom: camZoom,
      glide: glide,
      arcGlide: arcGlide,
      vaporPlume: vaporPlume,
      grainsFlow: grainsFlow,
      pourStream: pourStream,
      hideStream: hideStream,
      pourTo: pourTo,
      scoopFrom: scoopFrom,
      squirt: squirt,
      lipW: lipW,
      updateHeldSlot: updateHeldSlot,
      step: step,
      reset: reset,
      destroy: function () {
        reset();
        if (streamG) {
          if (streamG.parent) streamG.parent.remove(streamG);
          if (streamSegs.length && streamSegs[0].geometry) streamSegs[0].geometry.dispose();
          streamSegs.length = 0;
          streamG = null;
        }
        if (streamMat) { streamMat.dispose(); streamMat = null; }
      },
      isBusy: function () { return busy > 0; }
    };
  }

  root.EduSolosAnim = createAnimEngine;
})(this);
