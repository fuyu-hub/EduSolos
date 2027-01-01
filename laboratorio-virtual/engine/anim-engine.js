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
    const streamHost = opt.scene || null, part = streamHost && root.EduSolosParticulas && !(reduce && reduce.matches) ? root.EduSolosParticulas(T, streamHost) : null;

    let tasks = [];
    let busy = 0;
    let resetGen = 0;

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

    // Todo gesto parte da mão do jogador: o giro que aponta o bico (+x da peça) da mão para o alvo.
    // Com a mão em cima do alvo, vale a direção da câmera.
    function yawTo(p0, a) {
      let dx = a[0] - p0[0], dy = a[1] - p0[1];
      if (Math.hypot(dx, dy) < 3 && cam) { dx = a[0] - cam.position.x; dy = a[1] - cam.position.z; }
      if (Math.hypot(dx, dy) < 3) { dx = 0; dy = -1; }
      return Math.atan2(-dy, dx);
    }
    const _qa = new T.Quaternion(), _ea = new T.Euler();
    // leva a peça da posição p0 e giro q0 até p1 com o giro (yaw, tilt), sem salto de orientação
    function carry(h, p0, q0, p1, yaw, tilt, e, lift) {
      setPos(h, lerp(p0[0], p1[0], e), lerp(p0[1], p1[1], e), lerp(p0[2], p1[2], e) + (lift || 0) * Math.sin(Math.PI * e));
      h.g.quaternion.copy(q0).slerp(_qa.setFromEuler(_ea.set(0, yaw, tilt || 0)), e);
    }

    // deslocamento em arco suave (sobe arcH no meio do trajeto e pousa macio no alvo com slerp de quaternion)
    function arcGlide(h, to, rot, d, done, arcH) {
      const p0 = posOf(h), q0 = h.g.quaternion.clone();
      const tr = rot || [0, 0, 0], lift = arcH != null ? arcH : 6;
      const q1 = new T.Quaternion().setFromEuler(new T.Euler(tr[0] || 0, tr[1] || 0, tr[2] || 0, 'XYZ'));
      anim(d || 0.34, function (u) {
        const e = sm(u);
        setPos(h, lerp(p0[0], to[0], e), lerp(p0[1], to[1], e), lerp(p0[2], to[2], e) + Math.sin(Math.PI * u) * lift);
        h.g.quaternion.copy(q0).slerp(q1, e);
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
      const p0 = posOf(it), q0 = it.g.quaternion.clone();
      const q1 = rot ? new T.Quaternion().setFromEuler(new T.Euler(rot[0] || 0, rot[1] != null ? rot[1] : it.g.rotation.y, rot[2] || 0, 'XYZ')) : null;
      anim(dur, function (k) {
        const e = sm(k), lift = Math.sin(Math.PI * k) * 6;
        setPos(it, lerp(p0[0], to[0], e), lerp(p0[1], to[1], e), lerp(p0[2], to[2], e) + lift);
        if (q1) it.g.quaternion.copy(q0).slerp(q1, e);
      }, done);
    }

    function grainsFlow(from, to, l, k) {
      if (l) paint(grM, l);
      if (part && k > 0.1 && k < 0.95 && Math.random() < 0.3) part.poeira(to, (grM || (grains[0] && grains[0].material) || {}).color);   // nem toda cena separa o material dos grãos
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
      streamG = new T.Group(); streamG.name = 'jato';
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
      // sai na direção do bico e cai pelo próprio peso; o arco nunca passa de um terço da distância, para o filete não dar volta
      const L = Math.hypot(to[0] - from[0], to[1] - from[1]), arc = from.dir ? 0 : Math.min(o.arc || 0, L * 0.35), q = from.dir ? Math.min(2.2, 0.5 + L * 0.5) : 0, D = from.dir || [0, 0, 0], ponto = function (v, u) {
        if (!q) { v.set(lerp(from[0], to[0], u), lerp(from[2], to[2], u * u) + Math.sin(Math.PI * u) * arc, lerp(from[1], to[1], u)); return; }
        const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; v.set(a * from[0] + b * (from[0] + D[0] * q) + c * to[0], a * from[2] + b * (from[2] + D[2] * q) + c * to[2], a * from[1] + b * (from[1] + D[1] * q) + c * to[1]);
      };
      const fade = Math.min(1, Math.min((k - 0.04) / 0.1, (0.96 - k) / 0.1));
      if (part && !o.solo && Math.random() < 0.4) part.respingo(to);
      streamG.visible = true;
      for (let s = 0; s < STREAM_N; s++) {
        const u0 = s / STREAM_N;
        const u1 = (s + 1) / STREAM_N;
        ponto(_p0, u0); ponto(_p1, u1);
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
      const isScoop = h && h.kind === 'concha';
      const isBowl = h && h.kind === 'saco';
      const A = isScoop ? 0.88 : (isBowl ? 1.95 : (h.tilt || 1.75));
      const lip = h.lip || 4, hw = h.hw || 0;
      const p0 = posOf(h), q0 = h.g.quaternion.clone();
      const yaw = yawTo(p0, a);
      const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
      const reach = isScoop ? (hw + 2.5) : (hw * Math.cos(A) + lip * Math.sin(A));
      const bx = a[0] - reach * cosY;
      const by = a[1] + reach * sinY;
      const bz = isScoop ? (a[2] + 7.5) : (a[2] + (isBowl ? 12.0 : 5.5) - (-hw * Math.sin(A) + lip * Math.cos(A)));
      let mid = o.mid;
      let soilMesh = null, soilY0 = 1;
      if (h && h.g && h.g.traverse) {
        h.g.traverse(function (c) {
          if (!soilMesh && c.visible && (c.name === 'concha_solo' || c.userData.isSoil)) {
            soilMesh = c; soilY0 = c.scale.y || 1;
          }
        });
      }
      const pourDur = o.dur || (isBowl ? 0.95 : (isScoop ? 0.65 : 0.65));
      const startTilt = isScoop ? 0.09 : (isBowl ? -0.26 : 0);
      const steps = [
        [0.2, function (k) {
          carry(h, p0, q0, [bx, by, bz], yaw, startTilt, sm(k), isBowl ? 8 : 6);
        }],
        [0.21, function (k) {
          const e = sm(k);
          h.g.rotation.set(0, yaw, lerp(startTilt, -A, e));
        }],
        [pourDur, function (k) {
          const p = sm(Math.max(0, Math.min(1, (k - 0.08) / 0.80)));
          if (soilMesh && mid) soilMesh.scale.y = Math.max(0.02, soilY0 * (1 - p * (isScoop ? 0.45 : 0.96)));
          if (o.onProgress) o.onProgress(p);
          if (k > 0.84 && mid) {
            if (soilMesh) soilMesh.scale.y = soilY0;
            mid(); mid = null;
          }
          const from = isScoop ? [bx + hw * cosY, by - hw * sinY, bz - 1.5] : lipW(h);
          // liquido: { color, radius, opacity } despeja um filete, sem grãos
          if (o.liquido) pourStream(from, a, k, o.liquido); else grainsFlow(from, a, o.lot, k);
          if (streamHost && o.lot && !o.liquido) {
            const gm = grM || (grains[0] && grains[0].material), scCol = (gm && gm.color) ? gm.color : (isBowl ? '#8e5e46' : '#9c6c52');
            pourStream(from, a, k, { color: scCol, radius: isBowl ? 1.15 : 0.36, opacity: 0.78, arc: 1.4, solo: true });
          }
        }]
      ];
      if (isBowl) {
        // Ficha 3: leve batidinha final de 5 graus para soltar o resto do solo
        steps.push([0.14, function (k) {
          h.g.rotation.set(0, yaw, -A - 0.09 * Math.sin(Math.PI * 2 * k));
          hideStream();
        }]);
      }
      steps.push([0.2, function (k) {
        const e = sm(k);
        h.g.rotation.set(0, yaw, lerp(-A, 0, e));
        grains.forEach(function (g) { g.visible = false; });
        hideStream();
      }]);
      seq(steps, function () {
        if (soilMesh) soilMesh.scale.y = soilY0;
        hideStream();
        grains.forEach(function (g) { g.visible = false; });
        if (o.done) o.done();
      });
    }
    // Ficha 1: encher a concha alinhada pelo eixo longitudinal, mergulho em arco e preenchimento sincronizado
    function scoopFrom(h, top, o) {
      o = o || {};
      const p0 = posOf(h), q0 = h.g.quaternion.clone();
      const yaw = yawTo(p0, top);
      const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
      const startX = top[0] - 8 * cosY, startY = top[1] + 8 * sinY, startZ = top[2] + 10;
      let mid = o.mid;
      let soilMesh = null;
      if (h && h.g && h.g.traverse) {
        h.g.traverse(function (c) { if (c.name === 'concha_solo') soilMesh = c; });
      }
      seq([
        [0.2, function (k) {
          carry(h, p0, q0, [startX, startY, startZ], yaw, -0.44, sm(k), 6); // -25° ponta para baixo
        }],
        [0.32, function (k) {
          const e = sm(k);
          const dip = Math.sin(Math.PI * e);
          const adv = 7.5 * e;
          setPos(h, startX + adv * cosY, startY - adv * sinY, startZ - 6.2 * dip);
          h.g.rotation.set(0, yaw, lerp(-0.44, 0.18, e)); // movimento de pá (-25° -> +10°)
          if (k > 0.35 && mid) { mid(); mid = null; }
          if (soilMesh && soilMesh.visible) {
            const fill = sm(Math.max(0, Math.min(1, (k - 0.30) / 0.60)));
            soilMesh.scale.y = Math.max(0.03, fill);
          }
          if (k > 0.35 && k < 0.90 && o.lot) {
            grainsFlow([startX + adv * cosY, startY - adv * sinY, startZ - 3], [top[0], top[1], top[2] - 2], o.lot, k);
          }
        }],
        [0.2, function (k) {
          const e = sm(k);
          setPos(h, startX + 7.5 * cosY, startY - 7.5 * sinY, startZ + 12 * e);
          h.g.rotation.set(0, yaw, lerp(0.18, 0.09, e));
          grains.forEach(function (g) { g.visible = false; });
        }]
      ], function () {
        if (soilMesh && soilMesh.visible) soilMesh.scale.y = 1;
        grains.forEach(function (g) { g.visible = false; });
        h.g.rotation.set(0, yaw, 0);
        if (o.done) o.done();
      });
    }
    // esguichar com a pisseta: sai da mão, o bico fica logo antes do alvo e o corpo do lado do jogador
    // o = { mid, done, dur, onProgress, color }
    const drops = opt.drops || [];
    const FLOOR = opt.floorZ != null ? opt.floorZ : 90;   // tampo da bancada: o frasco não entra nele
    function squirt(h, a, o) {
      o = o || {};
      const p0 = posOf(h), q0 = h.g.quaternion.clone(), dur = o.dur || 0.9, TILT = 0.5;
      const sock = h.g.getObjectByName && h.g.getObjectByName('socket_bico');
      const sx = sock ? sock.position.x : (h.hw || 0), sy = sock ? sock.position.y : (h.lip || 0);
      const tx = sx * Math.cos(TILT) + sy * Math.sin(TILT), tz = sy * Math.cos(TILT) - sx * Math.sin(TILT);
      const yaw = yawTo(p0, a), reach = tx + 2.5;
      const base = [a[0] - reach * Math.cos(yaw), a[1] + reach * Math.sin(yaw), Math.max(FLOOR + 2.4, a[2] + 5 - tz)];
      let mid = o.mid;
      seq([
        [0.32, function (k) { carry(h, p0, q0, base, yaw, -TILT, sm(k), 3); }],
        [dur, function (k) {
          h.g.scale.set(1 - 0.08 * Math.sin(Math.PI * Math.min(1, k * 1.4)), 1, 1 - 0.08 * Math.sin(Math.PI * Math.min(1, k * 1.4)));
          if (o.onProgress) o.onProgress(k);
          if (k > 0.5 && mid) { mid(); mid = null; }
          const from = lipW(h);
          if (streamHost) {
            pourStream(from, a, k, { color: o.color || '#bce4ff', radius: 0.26, opacity: 0.66, arc: 1.2 });
          } else {
            drops.forEach(function (d, i) {
              const u = (k * 2.2 + i / drops.length) % 1;
              d.visible = k > 0.05 && k < 0.95;
              const x = lerp(from[0], a[0], u), y = lerp(from[1], a[1], u), z = lerp(from[2], a[2], u) + Math.sin(Math.PI * u) * 2.5;
              d.position.set(x, z, y);
            });
          }
        }],
        [0.24, function (k) { h.g.scale.set(1, 1, 1); h.g.rotation.set(0, yaw, -TILT * (1 - sm(k))); hideStream(); drops.forEach(function (d) { d.visible = false; }); }]
      ], o.done);
    }

    const _lipV = new T.Vector3(), _dirV = new T.Vector3();
    function lipW(it) {
      it.g.updateMatrixWorld(true);
      const sock = (it.sockets && (it.sockets.bico || it.sockets.boca)) ||
        (it.g.getObjectByName && (it.g.getObjectByName('socket_bico') || it.g.getObjectByName('socket_boca')));
      if (sock) {
        sock.getWorldPosition(_lipV);
        // o bico diz para onde aponta: a água sai nessa direção
        const p = [_lipV.x, _lipV.z, _lipV.y], d = sock.userData.dir; if (d) { sock.parent.localToWorld(_lipV.copy(sock.position).add(_dirV.set(d[0], d[1], d[2]))); const n = [_lipV.x - p[0], _lipV.z - p[1], _lipV.y - p[2]], m = Math.hypot(n[0], n[1], n[2]) || 1; p.dir = n.map(function (v) { return v / m; }); } return p;
      } else {
        _lipV.set(it.hw || 0, it.lip || 0, 0);
        it.g.localToWorld(_lipV);
      }
      return [_lipV.x, _lipV.z, _lipV.y];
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
      const off = holdOffsetFor(it);
      let ox = off[0], oy = off[1], oz = off[2];
      // leque: [direita, cima, frente] entre uma e outra; peças largas sobem, como numa pilha
      if (idx) { const q = it.leque || [-6.4, 0.35, -0.8]; ox += idx * q[0]; oy += idx * q[1]; oz += idx * q[2]; }
      const bobX = Math.cos(bobPhase * 0.5) * 0.7 * bobAmt;
      const bobY = Math.abs(Math.sin(bobPhase * 0.5)) * 0.9 * bobAmt;
      _offset.set(ox + bobX, oy - bobY, oz);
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
      if (part) part.tick(dt);
      const gen = resetGen;
      for (let i = 0; i < tasks.length; i++) {
        const t = tasks[i];
        t.t = Math.min(1, t.t + dt / t.d);
        let failed = false;
        try { t.fn(t.t); } catch (e) { failed = true; if (root.console) root.console.error('EduSolosAnim:', e); }
        if (gen !== resetGen) return;
        if (t.t >= 1 || failed) {
          tasks.splice(i, 1);
          i--;
          try { t.done(); } catch (e) { if (root.console) root.console.error('EduSolosAnim done:', e); }
          if (gen !== resetGen) return;
        }
      }
    }

    function reset() {
      resetGen++;
      tasks = [];
      busy = 0;
      if (cam && cam.userData) cam.userData.animFov = false;
      hideStream(); if (part) part.reset();
      grains.forEach(function (g) { g.visible = false; });
      drops.forEach(function (d) { d.visible = false; });
    }

    return {
      part: part,
      sm: sm,
      lerp: lerp,
      anim: anim,
      seq: seq,
      yawTo: yawTo,
      carry: carry,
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
        if (part && part.destroy) part.destroy();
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
