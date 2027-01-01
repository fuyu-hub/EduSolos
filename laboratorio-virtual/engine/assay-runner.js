// Motor híbrido de execução dos ensaios jogáveis (engine/assay-runner.js).
// Extrai o ciclo comum (enter/exit/destroy, laço rAF com clamp de dt, tempo acelerado,
// passos, anel de destaque, mira com anti-pisca, atalhos padrão, lookPose e dispose seguro),
// mantendo física, gestos, pesagem, tara e cálculos específicos nos arquivos de cada ensaio.
// 100% compatível com file:// (sem ES modules / sem bundler).
(function (root) {
  'use strict';

  const TEX_SLOTS = ['map', 'roughnessMap', 'metalnessMap', 'normalMap', 'bumpMap', 'emissiveMap', 'alphaMap'];
  function disposeScene(scene) {
    if (!scene || !scene.traverse) return;
    scene.traverse(function (o) {
      if (o.geometry && !(o.geometry.userData && o.geometry.userData.shared) && o.geometry.dispose) o.geometry.dispose();
      if (o.material) {
        [].concat(o.material).forEach(function (m) {
          if (!m || (m.userData && m.userData.shared)) return;
          for (let i = 0; i < TEX_SLOTS.length; i++) {
            const tx = m[TEX_SLOTS[i]];
            if (tx && !(tx.userData && tx.userData.shared) && tx.dispose) tx.dispose();
          }
          if (m.dispose) m.dispose();
        });
      }
    });
  }

  function invalidateRoomShadow(sc) {
    if (!sc) return;
    if (sc.LR && sc.LR.invalidateShadow) { sc.LR.invalidateShadow(); return; }
    if (sc.scene && sc.scene.traverse) {
      sc.scene.traverse(function (o) { if (o.isLight && o.shadow) o.shadow.needsUpdate = true; });
    }
  }

  function lookPose(T, sc, tg) {
    const t = (sc.IT && sc.IT[tg]) || (sc.ST && sc.ST[tg]);
    if (!t || !t.g) return null;
    const bb = new T.Box3().setFromObject(t.g);
    const c = [(bb.min.x + bb.max.x) / 2, (bb.min.z + bb.max.z) / 2, (bb.min.y + bb.max.y) / 2];
    const size = Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z);
    const dist = Math.max(36, Math.min(95, size * 2.3));
    // de frente para a bancada (a pessoa fica do lado de +y), um pouco de cima
    return { eye: [c[0], c[1] + (c[1] < 140 ? 1 : -1) * dist * 0.8, c[2] + dist * 0.6], at: c };
  }

  function aimAt(fps, p) {
    const s = fps.state;
    const dx = p[0] - s.x, dy = p[1] - s.y, dz = p[2] - s.z;
    s.yaw = Math.atan2(-dx, -dy);
    s.pitch = Math.atan2(dz, Math.hypot(dx, dy));
    fps.applyCamera();
  }

  // Formata hora real do laboratório a partir das 08:00 em degraus de 10 em 10 minutos in-game
  function fmtRealClock(elapsedH) {
    const totalH = Math.max(0, 8 + (elapsedH || 0));
    const totalMin = Math.floor(totalH * 6) * 10;
    const day = Math.floor(totalMin / 1440) + 1;
    const dayMin = totalMin % 1440;
    const hh = String(Math.floor(dayMin / 60)).padStart(2, '0');
    const mm = String(dayMin % 60).padStart(2, '0');
    return (day > 1 ? 'Dia ' + day + ' · ' : '') + hh + ':' + mm;
  }

  function spanText(dh) {
    const m = Math.round(dh * 60), h = Math.floor(m / 60), r = m % 60;
    if (!h) return 'Passaram ' + r + ' minutos';
    if (!r) return h === 1 ? 'Passou 1 hora' : 'Passaram ' + h + ' horas';
    return (h === 1 ? 'Passou ' : 'Passaram ') + h + ' h ' + r + ' min';
  }

  // Cria gerenciador compartilhado de tempo (dia virtual = 20 min reais + tecla T exponencial + fila de saltos)
  const AMBIENT_RATE = 24 / 1200; // 24 h in-game em 20 min reais (10 min in-game a cada ~8,33 s reais)
  function createClock(opts) {
    const hud = opts.hud, rules = opts.rules, onResume = opts.onResume;
    let holdKey = false, holdT = 0, queue = 0, speed = 0, tickAcc = 0, skipping = false;

    return {
      win: function (on) {
        if (on) {
          if (hud.isTimeOpen()) return;
          holdKey = false;
          hud.openTime(fmtRealClock(rules.clockInfo().h + queue), rules.timeSugs());
        } else {
          if (!hud.isTimeOpen()) return;
          hud.closeTime();
          if (onResume) onResume();
        }
      },
      // avançar o tempo é sempre um salto: a tela escurece, o tempo passa e a cena volta já mudada
      queue: function (dh) {
        if (skipping) return;
        if (dh < 0.01 || !hud.timeFade) { queue += dh; return; }
        skipping = true;
        hud.timeFade(spanText(dh), function () {
          for (let i = 0; i < 24; i++) rules.advance(dh / 24);
          if (opts.onSkipped) opts.onSkipped(dh);
          return fmtRealClock(rules.clockInfo().h);
        }, function () { skipping = false; });
      },
      setHold: function (v) { holdKey = !!v; },
      isHold: function () { return holdKey; },
      speed: function () { return speed; },
      reset: function () { holdKey = false; holdT = 0; queue = 0; speed = 0; skipping = false; },
      step: function (dt, paused) {
        speed = 0;
        if (!paused && !holdKey && dt > 0) {
          rules.advance(dt * (rules.rate ? rules.rate(AMBIENT_RATE) : AMBIENT_RATE));
        }
        if (holdKey) {
          holdT += dt;
          speed = 0.5 * Math.pow(24, Math.min(1, holdT / 2.5));
          rules.advance(dt * speed);
        } else {
          holdT = 0;
        }
        if (queue > 1e-6) {
          const st = Math.min(queue, Math.max(queue * dt * 5, dt * 3));
          queue -= st;
          speed = Math.max(speed, st / dt);
          rules.advance(st);
        }
        if (speed > 0.1 && root.EduSolosSound) {
          tickAcc += dt;
          if (tickAcc >= 0.17) {
            tickAcc = 0;
            const snd = root.EduSolosSound.get();
            if (snd && snd.tempo) snd.tempo();
          }
        } else {
          tickAcc = 0.17;
        }
        return speed;
      }
    };
  }

  // Seta guia 3D verde translúcida flutuando e girando sobre o alvo do passo atual (tecla G)
  function createGuideArrow(T, sc) {
    const STORAGE_KEY = 'edusolos_guide3d';
    let on = true;
    try {
      const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
      if (saved === '0' || saved === 'false') on = false;
    } catch (e) { /* file:// ou privado */ }

    const mat = new T.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.84,
      depthWrite: false
    });
    const cone = new T.ConeGeometry(4.2, 8.5, 14), haste = new T.CylinderGeometry(1.5, 1.5, 7.5, 12), setas = [];
    // uma seta por alvo: quando mais de um lugar serve, cada um tem a sua
    function nova() {
      const g = new T.Group(), head = new T.Mesh(cone, mat), stem = new T.Mesh(haste, mat);
      g.visible = false; g.scale.setScalar(0.5); g.userData.ns = true;
      head.rotation.x = Math.PI; head.position.y = 4.25; stem.position.y = 12.2;
      [head, stem].forEach(function (m) { m.castShadow = false; m.receiveShadow = false; m.userData.ns = true; m.raycast = function () {}; g.add(m); });
      if (sc && sc.scene) sc.scene.add(g);
      setas.push(g); return g;
    }

    const bb = new T.Box3(), mb = new T.Box3(), _posOut = [], _tCache = {};
    let phase = 0, _cacheClock = 0;
    function visChain(o, root) {
      let c = o;
      while (c) { if (!c.visible) return false; if (c === root) return true; c = c.parent; }
      return false;
    }
    function visibleBounds(rootObj) {
      bb.makeEmpty();
      if (rootObj.traverse) {
        rootObj.traverse(function (o) {
          if (!o.isMesh || !o.geometry || (o.userData && o.userData.ns)) return;
          if (!visChain(o, rootObj)) return;
          if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
          if (!o.geometry.boundingBox || o.geometry.boundingBox.isEmpty()) return;
          mb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
          bb.union(mb);
        });
      }
      if (bb.isEmpty()) bb.setFromObject(rootObj);
      return bb;
    }
    function targetKey(tg) {
      return tg && tg.em ? 'em:' + tg.em[0].toFixed(1) + ',' + tg.em[1].toFixed(1) + ',' + tg.em[2].toFixed(1) : String(tg || '');
    }
    function resolveTarget(tg) {
      if (tg && tg.em) {
        const px = tg.em[0], py = tg.em[2] + 17, pz = tg.em[1];
        return isFinite(px) && isFinite(py) && isFinite(pz) ? [px, py, pz] : null;
      }
      const t = tg && sc && ((sc.IT && sc.IT[tg]) || (sc.ST && sc.ST[tg]));
      if (!t || !t.g || !t.g.visible) return null;
      const gp = t.g.position, gr = t.g.rotation, sig = gp.x.toFixed(1) + ',' + gp.y.toFixed(1) + ',' + gp.z.toFixed(1) + ',' + gr.x.toFixed(2) + ',' + gr.y.toFixed(2) + ',' + gr.z.toFixed(2);
      const cached = _tCache[tg];
      if (cached && cached.sig === sig && (_cacheClock - cached.t) < 0.25) return cached.p;
      t.g.updateMatrixWorld(true);
      visibleBounds(t.g);
      if (bb.isEmpty() || bb.min.y < -40) { _tCache[tg] = { sig: sig, t: _cacheClock, p: null }; return null; }
      const px = (bb.min.x + bb.max.x) / 2, py = bb.max.y + 15, pz = (bb.min.z + bb.max.z) / 2;
      const res = isFinite(px) && isFinite(py) && isFinite(pz) ? [px, py, pz] : null;
      _tCache[tg] = { sig: sig, t: _cacheClock, p: res };
      return res;
    }
    function hide() { setas.forEach(function (g) { g.visible = false; g.userData.alvoKey = ''; }); }

    function setOn(v) {
      on = !!v;
      try { if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, on ? '1' : '0'); } catch (e) {}
      if (!on) hide();
    }

    return {
      isOn: function () { return on; },
      // onde estão as setas à vista
      positions: function () {
        _posOut.length = 0;
        for (let i = 0; i < setas.length; i++) if (setas[i].visible) _posOut.push(setas[i].position);
        return _posOut;
      },
      setOn: setOn,
      toggle: function () { setOn(!on); return on; },
      reset: function () { hide(); Object.keys(_tCache).forEach(function (k) { delete _tCache[k]; }); },
      // alvos: lista de peças ou estações, ou null
      update: function (dt, alvos) {
        const step = Math.min(0.1, Math.max(0, dt || 0.016));
        _cacheClock += step;
        const l = on && alvos ? alvos : [];
        phase = (phase + step * 3.2) % (Math.PI * 20);
        const bob = Math.sin(phase) * 3.2, k = 1 - Math.exp(-14 * step);
        for (let i = 0; i < Math.max(l.length, setas.length); i++) {
          const g = setas[i] || nova(), tg = i < l.length ? l[i] : null, p = tg ? resolveTarget(tg) : null;
          g.visible = !!p;
          if (!p) { g.userData.alvoKey = ''; continue; }
          const key = targetKey(tg), ty = p[1] + bob;
          if (g.userData.alvoKey !== key) {
            g.userData.alvoKey = key;
            g.position.set(p[0], ty, p[2]);
          } else {
            g.position.x += (p[0] - g.position.x) * k;
            g.position.y += (ty - g.position.y) * k;
            g.position.z += (p[2] - g.position.z) * k;
          }
          g.rotation.y = phase * 0.7;
        }
      },
      destroy: function () {
        setas.forEach(function (g) { if (g.parent) g.parent.remove(g); });
        setas.length = 0;
        cone.dispose();
        haste.dispose();
        mat.dispose();
      }
    };
  }

  // Sombra de contato: uma mancha escura sob cada peça apoiada na bancada, para ela não parecer flutuar.
  // Todas num desenho só; some quando a peça sai da bancada ou está dentro de outra
  function createContactShadows(T, sc) {
    const tex = sc.mats && sc.mats.tex && sc.mats.tex.aoContact, Z = sc.Z; if (!tex || Z == null || !T.InstancedMesh) return { tick: function () {} };
    const L = [], b = new T.Box3(), v = new T.Vector3(), q = new T.Quaternion(), e = new T.Vector3(), M = new T.Matrix4(), UP = new T.Vector3(0, 1, 0), q0 = new T.Quaternion();
    // o tamanho é medido uma vez, com a peça sem giro
    function mede(o, fixa) {
      const g = o.g; q0.copy(g.quaternion); g.quaternion.set(0, 0, 0, 1); g.updateMatrixWorld(true); b.setFromObject(g); g.quaternion.copy(q0); g.updateMatrixWorld(true); if (b.isEmpty()) return;
      g.getWorldPosition(v); const w = b.max.x - b.min.x, d = b.max.z - b.min.z; if (w > 62 || d > 62 || (fixa && Math.abs(b.min.y - Z) > 0.8)) return;
      L.push({ o: o, fixa: fixa, w: w + 2.6, d: d + 2.6, dx: (b.min.x + b.max.x) / 2 - v.x, dz: (b.min.z + b.max.z) / 2 - v.z, y: b.min.y - v.y });
    }
    Object.keys(sc.IT).forEach(function (k) { mede(sc.IT[k], false); }); Object.keys(sc.ST).forEach(function (k) { if (sc.ST[k].g !== sc.scene) mede(sc.ST[k], true); });
    if (!L.length) return { tick: function () {} };
    const geo = new T.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
    const m = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), Math.max(1, L.length));
    m.frustumCulled = false; m.castShadow = m.receiveShadow = false; m.userData.ns = true; m.raycast = function () {}; m.renderOrder = 1; sc.scene.add(m);
    const nada = new T.Matrix4().makeScale(0, 0, 0), frente = new T.Vector3();
    return { mesh: m, n: L.length, tick: function (mao) {
      let dirty = false;
      for (let i = 0; i < L.length; i++) {
        const s = L[i], g = s.o.g; let h = 9;
        if (g.visible && mao.indexOf(s.o) < 0 && !s.o.com && !s.o.inC) { g.getWorldPosition(v); h = v.y + s.y - Z; }
        if (h < -0.6 || h > 3) {
          if (s._vis !== false) { m.setMatrixAt(i, nada); s._vis = false; dirty = true; }
          continue;
        }
        // só o giro em torno da vertical; a sombra encolhe conforme a peça sobe
        frente.set(1, 0, 0).applyQuaternion(g.getWorldQuaternion(q));
        const a = Math.atan2(-frente.z, frente.x);
        if (s._vis === true && Math.abs(s._x - v.x) < 0.01 && Math.abs(s._y - v.y) < 0.01 && Math.abs(s._z - v.z) < 0.01 && Math.abs(s._a - a) < 0.005) continue;
        s._vis = true; s._x = v.x; s._y = v.y; s._z = v.z; s._a = a; dirty = true;
        const c = Math.cos(a), n = Math.sin(a), k = 1 - Math.max(0, h) / 3;
        e.set(v.x + s.dx * c + s.dz * n, Z + 0.05, v.z - s.dx * n + s.dz * c); q.setFromAxisAngle(UP, a); M.compose(e, q, v.set(s.w * k, 1, s.d * k)); m.setMatrixAt(i, M);
      }
      if (dirty) m.instanceMatrix.needsUpdate = true;
    } };
  }

  // Primeiros passos (tutorial de primeiro acesso): permite pular e salva no localStorage
  function createFirstSteps(o) {
    const KEY = 'edusolos_primeiros';
    const P = [
      'Mova o mouse para olhar em volta.',
      'Ande com W, A, S e D.',
      'Mire numa peça da bancada e clique para pegar.',
      'Clique na bancada para soltar, ou aperte Q para devolver ao lugar.'
    ];
    let i = P.length, giro = 0, passo = 0, ant = null;
    function visto() { try { return typeof localStorage === 'undefined' || localStorage.getItem(KEY) === '1'; } catch (e) { return true; } }
    function guarda() { try { localStorage.setItem(KEY, '1'); } catch (e) { /* sem localStorage */ } }
    function comeca() { i = 0; giro = passo = 0; ant = null; }
    return {
      start: function (denovo) { if (denovo || !visto()) comeca(); },
      active: function () { return i < P.length; },
      sync: function () { ant = null; },
      skip: function () {
        if (i >= P.length) return;
        i = P.length; ant = null; guarda();
        if (o.done) o.done(true);
      },
      // devolve o texto do passo, ou null quando acabou
      text: function () {
        if (i >= P.length) return null;
        const s = o.fps.state, h = o.held();
        if (ant) {
          giro += Math.min(0.8, Math.abs(s.yaw - ant[0]) + Math.abs(s.pitch - ant[1]));
          passo += Math.min(40, Math.hypot(s.x - ant[2], s.y - ant[3]));
        }
        ant = [s.yaw, s.pitch, s.x, s.y];
        if ((i === 0 && giro > 1.1) || (i === 1 && passo > 70) || (i === 2 && h) || (i === 3 && !h)) {
          i++; if (i === 1) passo = 0;
          if (i >= P.length) { guarda(); if (o.done) o.done(false); return null; }
        }
        return 'Primeiros passos, ' + (i + 1) + ' de ' + P.length + ': ' + P[i];
      }
    };
  }

  // Ghost translúcido (verde = livre, vermelho = bloqueado) girável com scroll ao pousar ou encaixar
  function createGhost(T, sc) {
    const matOk = new T.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.36, depthWrite: false, side: T.DoubleSide });
    const matBad = new T.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.38, depthWrite: false, side: T.DoubleSide });
    const host = new T.Group();
    host.visible = false;
    host.userData.ns = true;
    if (sc && sc.scene) sc.scene.add(host);

    const bb = new T.Box3();
    let curItem = null, cloneG = null, yawOffset = 0, lastOk = null;

    function clearClone() {
      if (cloneG) { host.remove(cloneG); cloneG = null; }
      curItem = null;
      lastOk = null;
    }

    function ensureClone(item, ok) {
      if (!item || !item.g) { clearClone(); return false; }
      if (curItem !== item) {
        clearClone();
        curItem = item;
        cloneG = item.g.clone(true);
        cloneG.visible = true;
        cloneG.position.set(0, 0, 0);
        cloneG.rotation.set(0, 0, 0);
        cloneG.scale.set(1, 1, 1);
        const strip = [];
        cloneG.traverse(function (o) {
          if (o === cloneG) return;
          if (!o.visible || (o.userData && (o.userData.ns || o.userData.semGhost))) {
            strip.push(o);
            return;
          }
          if (o.isMesh) {
            o.castShadow = false;
            o.receiveShadow = false;
            o.userData = Object.assign({}, o.userData || {}, { ns: true });
            o.raycast = function () {};
            o.material = ok ? matOk : matBad;
          }
        });
        strip.forEach(function (o) { if (o.parent) o.parent.remove(o); });
        host.add(cloneG);
        lastOk = !!ok;
      } else if (lastOk !== !!ok) {
        const m = ok ? matOk : matBad;
        cloneG.traverse(function (o) { if (o.isMesh) o.material = m; });
        lastOk = !!ok;
      }
      return true;
    }

    let _lastMinYKey = '', _lastMinY = 0;
    function placeGrounded(px, py, pz, rot) {
      const k = (curItem ? curItem.id : '') + '|' + rot[0].toFixed(3) + '|' + rot[1].toFixed(3) + '|' + rot[2].toFixed(3);
      host.rotation.set(rot[0], rot[1], rot[2]);
      if (k !== _lastMinYKey) {
        host.position.set(0, 0, 0);
        host.updateMatrixWorld(true);
        bb.setFromObject(host);
        _lastMinY = bb.isEmpty() ? 0 : bb.min.y;
        _lastMinYKey = k;
      }
      host.position.set(px, py - _lastMinY + 0.15, pz);
      host.visible = true;
    }

    return {
      showBench: function (item, pos, ok, yawOverride) {
        if (!item || !pos || !ensureClone(item, ok)) { host.visible = false; return; }
        const rr = item.restRot || (item.kind === 'mao' ? [0, 0, -Math.PI / 2] : [0, 0, 0]);
        const ry = (yawOverride != null) ? yawOverride : (rr[1] + yawOffset);
        placeGrounded(pos[0], pos[2], pos[1], [rr[0], ry, rr[2]]);
      },
      // a peça encaixada: a mesma posição e o mesmo giro em que ela vai ficar
      showFit: function (item, p, rot) {
        if (!ensureClone(item, true)) { host.visible = false; return; }
        host.position.set(p[0], p[2], p[1]); host.rotation.set(rot[0], rot[1], rot[2]); host.visible = true;
      },
      hide: function () { host.visible = false; },
      rotate: function (d) { yawOffset += d; },
      getYaw: function () { return yawOffset; },
      resetYaw: function () { yawOffset = 0;  clearClone(); },
      destroy: function () {
        clearClone();
        if (host.parent) host.parent.remove(host);
        matOk.dispose(); matBad.dispose();
      }
    };
  }

  // Cria filtro anti-pisca da mira (rótulo só aparece após `delay` s parado no mesmo alvo)
  function createReticleFilter(delay) {
    const d = delay != null ? delay : 0.3;
    let label = '', t = 0;
    return {
      reset: function () { label = ''; t = 0; },
      push: function (text, dt) {
        if (text !== label) { label = text; t = 0; }
        t += dt;
        return !!(text && t >= d);
      }
    };
  }

  // Cria controlador do ciclo completo de vida (enter / exit / destroy / rAF / passos)
  function createLifecycle(cfg) {
    const stage = cfg.stage, sc = cfg.sc, io = cfg.io, fps = cfg.fps;
    const hud = cfg.hud, an = cfg.an, SND = cfg.SND;
    const reqFrame = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : function (cb) { return typeof setTimeout === 'function' ? setTimeout(function () { cb(Date.now()); }, 16) : 0; };
    const clrFrame = typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : (typeof clearTimeout === 'function' ? clearTimeout : function () {});

    let open = false, gone = false, raf = 0, lastT = 0, back = null, stepN = 0, boardT = 0;

    const G = root.EduSolosGraficos || null;
    function frame(now) {
      raf = 0;
      if (!open) return;
      // limite de quadros do modo de gráficos (30 no Leve): o quadro pulado não anda nem desenha,
      // e o próximo recebe o tempo inteiro, então as animações levam o mesmo tempo
      if (G && G.pula(now, lastT)) { raf = reqFrame(frame); return; }
      const bruto = lastT ? (now - lastT) / 1000 : 0;
      const dt = lastT ? Math.min(0.05, bruto) : 1 / 60;
      lastT = now;
      if (G && bruto) G.quadro(bruto);   // Automático: mede os quadros de verdade e desce o nível se o aparelho não acompanha
      if (!hud.isCovered()) fps.update(dt);   // tela coberta: ninguém anda
      if (sc.LR && sc.LR.update) sc.LR.update(dt, fps.state.x, fps.state.y);
      if (SND && fps.state.bobAmt > 0.35) {
        const sn = Math.floor(fps.state.bobPhase / Math.PI);
        if (sn !== stepN) { stepN = sn; SND.passo(); }
      }
      if (cfg.onFrame) cfg.onFrame(dt);
      // quadro branco: risca as etapas já feitas, na ordem (o ensaio 1 cuida do dele)
      if (cfg.steps && sc.LR && sc.LR.setBoardDone) {
        boardT -= dt;
        if (boardT <= 0) {
          boardT = 0.4;
          const st = cfg.steps(); let n = 0;
          while (n < st.length && st[n].done) n++;
          sc.LR.setBoardDone(n);
        }
      }
      // sombra das luminárias: a cada quadro só com animação; parado, uma vez a cada três
      if (sc.LR && sc.LR.tickShadow) sc.LR.tickShadow(an && an.isBusy());
      if (cfg.renderer) cfg.renderer.render(sc.scene, sc.cam);
      raf = reqFrame(frame);
    }

    function stopRaf() {
      if (raf) { clrFrame(raf); raf = 0; }
    }

    function resume() {
      if (!open) return;
      if (!fps.state.locked) {
        fps.requestLock();
        if (!fps.state.locked) hud.toast('Clique na tela para voltar a olhar em volta.', 'info');
        else if (hud.setHint) hud.setHint('');
      }
    }

    if (cfg.renderer && sc && sc.scene && !sc.scene.environment && sc.mats && sc.mats.labEnv) {
      const envTex = sc.mats.labEnv(cfg.renderer);
      if (envTex) sc.scene.environment = envTex;
    }

    const domEl = cfg.renderer && cfg.renderer.domElement;
    function onCtxLost() {
      if (!open || gone) return;
      stopRaf();
    }
    function onCtxRestored() {
      if (!open || gone) return;
      if (cfg.renderer && sc && sc.scene && sc.mats && sc.mats.labEnv) {
        const envTex = sc.mats.labEnv(cfg.renderer);
        if (envTex) sc.scene.environment = envTex;
      }
      invalidateRoomShadow(sc);
      if (io && io.resize) io.resize();
      lastT = 0;
      if (!raf) raf = reqFrame(frame);
    }
    if (domEl && domEl.addEventListener) {
      domEl.addEventListener('webglcontextlost', onCtxLost, false);
      domEl.addEventListener('webglcontextrestored', onCtxRestored, false);
    }

    function enter(onBack) {
      if (gone) return;
      back = onBack;
      if (cfg.goFull) cfg.goFull(); else if (io.goFull) io.goFull();
      fps.enable(true);
      hud.curtain(cfg.enterText || 'Preparando a bancada…', function () {
        if (gone) return;
        stage.classList.add('ens-on');
        hud.ui.hidden = false;
        open = true; lastT = 0; stepN = 0;
        if (cfg.onReset) cfg.onReset();
        if (io.resize) io.resize();
        if (io.setRender) io.setRender(true);
        if (io.resize) reqFrame(function () { if (open && !gone) io.resize(); });
        invalidateRoomShadow(sc);
        fps.enable(true);
        if (SND) SND.enter();
        if (hud.openIntro) hud.openIntro();
        else if (!fps.state.locked) hud.menu(true);
        if (!raf) raf = reqFrame(frame);
      });
    }

    function exit(after) {
      if (gone) return;
      if (cfg.onBeforeExit) cfg.onBeforeExit();
      hud.curtain(after ? 'Abrindo próximo ensaio…' : 'Voltando ao laboratório…', function () {
        if (gone) return;
        open = false;
        stopRaf();
        if (cfg.onLeaveFocus) cfg.onLeaveFocus();
        if (cfg.onSelfUnlock) cfg.onSelfUnlock(fps.state.locked);
        fps.enable(false);
        if (!after) {
          if (cfg.leaveFull) cfg.leaveFull(); else if (io.leaveFull) io.leaveFull();
        }
        if (io.setRender) io.setRender(false);
        hud.ui.hidden = true;
        stage.classList.remove('ens-on');
        if (SND) SND.leave();
        if (after) after();
        else if (back) back();
      });
    }

    function destroy() {
      if (gone) return;
      gone = true;
      if (domEl && domEl.removeEventListener) {
        domEl.removeEventListener('webglcontextlost', onCtxLost, false);
        domEl.removeEventListener('webglcontextrestored', onCtxRestored, false);
      }
      if (cfg.onBeforeDestroy) cfg.onBeforeDestroy();
      if (open) {
        open = false;
        if (cfg.onLeaveFocus) cfg.onLeaveFocus();
        if (cfg.onSelfUnlock) cfg.onSelfUnlock(fps.state.locked);
        if (cfg.leaveFull) cfg.leaveFull(); else if (io.leaveFull) io.leaveFull();
        if (io.setRender) io.setRender(false);
        stage.classList.remove('ens-on');
        if (SND) SND.leave();
      }
      stopRaf();
      if (io && io.destroy) io.destroy();
      if (fps) {
        fps.enable(false);
        if (fps.destroy) fps.destroy();
      }
      // Corrige o vazamento histórico de `anim && anim.destroy()` nos 3 index.js (a variável é `an`)
      if (an && an.destroy) an.destroy();
      if (hud && hud.destroy) hud.destroy();
      disposeScene(sc.scene);
    }

    return {
      enter: enter,
      exit: exit,
      destroy: destroy,
      resume: resume,
      isOpen: function () { return open; },
      stopRaf: stopRaf
    };
  }

  root.EduSolosAssayRunner = {
    disposeScene: disposeScene,
    invalidateRoomShadow: invalidateRoomShadow,
    lookPose: lookPose,
    aimAt: aimAt,
    fmtRealClock: fmtRealClock,
    createClock: createClock,
    createContactShadows: createContactShadows,
    createFirstSteps: createFirstSteps,
    createGuideArrow: createGuideArrow,
    createGhost: createGhost,
    createReticleFilter: createReticleFilter,
    createLifecycle: createLifecycle
  };
})(this);
