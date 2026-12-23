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
    const dist = Math.max(28, Math.min(80, size * 2.4));
    return { eye: [c[0], c[1] + dist * 0.8, c[2] + dist * 0.6], at: c };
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

  // Cria gerenciador compartilhado de tempo (dia virtual = 20 min reais + tecla T exponencial + fila de saltos)
  const AMBIENT_RATE = 24 / 1200; // 24 h in-game em 20 min reais (10 min in-game a cada ~8,33 s reais)
  function createClock(opts) {
    const hud = opts.hud, rules = opts.rules, onResume = opts.onResume;
    let holdKey = false, holdT = 0, queue = 0, speed = 0, tickAcc = 0;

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
      queue: function (dh) { queue += dh; },
      setHold: function (v) { holdKey = !!v; },
      isHold: function () { return holdKey; },
      speed: function () { return speed; },
      reset: function () { holdKey = false; holdT = 0; queue = 0; speed = 0; },
      step: function (dt, paused) {
        speed = 0;
        if (!paused && !holdKey && dt > 0) {
          rules.advance(dt * AMBIENT_RATE);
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

  // Stub compatível do anel legado (substituído por createGuideArrow + createGhost)
  function createRing(T, sc) {
    if (sc && sc.ring) sc.ring.visible = false;
    return {
      show: function () { if (sc && sc.ring) sc.ring.visible = false; },
      reset: function () { if (sc && sc.ring) sc.ring.visible = false; }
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

    const g = new T.Group();
    g.visible = false;
    g.scale.setScalar(0.5);
    g.userData.ns = true;
    const mat = new T.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.84,
      depthWrite: false
    });
    const head = new T.Mesh(new T.ConeGeometry(4.2, 8.5, 14), mat);
    head.rotation.x = Math.PI;
    head.position.y = 4.25;
    head.castShadow = false; head.receiveShadow = false;
    head.userData.ns = true; head.raycast = function () {};
    const stem = new T.Mesh(new T.CylinderGeometry(1.5, 1.5, 7.5, 12), mat);
    stem.position.y = 12.2;
    stem.castShadow = false; stem.receiveShadow = false;
    stem.userData.ns = true; stem.raycast = function () {};
    g.add(head); g.add(stem);
    if (sc && sc.scene) sc.scene.add(g);

    const bb = new T.Box3();
    let phase = 0, lastTarget = null, baseX = 0, baseY = 0, baseZ = 0, hasTarget = false;

    function resolveTarget(tg) {
      if (!tg || !sc) return false;
      const t = (sc.IT && sc.IT[tg]) || (sc.ST && sc.ST[tg]);
      if (!t || !t.g || !t.g.visible) return false;
      t.g.updateMatrixWorld(true);
      bb.setFromObject(t.g);
      if (bb.isEmpty() || bb.min.y < -40) return false;
      baseX = (bb.min.x + bb.max.x) / 2;
      baseY = bb.max.y + 15;
      baseZ = (bb.min.z + bb.max.z) / 2;
      return true;
    }

    function setOn(v) {
      on = !!v;
      try { if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, on ? '1' : '0'); } catch (e) {}
      if (!on) g.visible = false;
    }

    return {
      isOn: function () { return on; },
      setOn: setOn,
      toggle: function () { setOn(!on); return on; },
      reset: function () { lastTarget = null; hasTarget = false; g.visible = false; },
      update: function (dt, targetKey) {
        if (!on || !targetKey) { g.visible = false; lastTarget = null; hasTarget = false; return; }
        if (targetKey !== lastTarget || !hasTarget) {
          lastTarget = targetKey;
          hasTarget = resolveTarget(targetKey);
        } else {
          // acompanha itens que mudam de posição
          hasTarget = resolveTarget(targetKey);
        }
        if (!hasTarget) { g.visible = false; return; }
        phase += (dt || 0.016) * 3.2;
        g.position.set(baseX, baseY + Math.sin(phase) * 3.2, baseZ);
        g.rotation.y = phase * 0.7;
        g.visible = true;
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

    function placeGrounded(px, py, pz, rot) {
      host.position.set(0, 0, 0);
      host.rotation.set(rot[0], rot[1], rot[2]);
      host.updateMatrixWorld(true);
      bb.setFromObject(host);
      const minY = bb.isEmpty() ? 0 : bb.min.y;
      host.position.set(px, py - minY + 0.15, pz);
      host.visible = true;
    }

    return {
      showBench: function (item, pos, ok, yawOverride) {
        if (!item || !pos || !ensureClone(item, ok)) { host.visible = false; return; }
        const rr = item.restRot || (item.kind === 'mao' ? [0, 0, -Math.PI / 2] : [0, 0, 0]);
        const ry = (yawOverride != null) ? yawOverride : (rr[1] + yawOffset);
        placeGrounded(pos[0], pos[2], pos[1], [rr[0], ry, rr[2]]);
      },
      showSnapped: function (item, targetId, ok) {
        if (!item || !targetId || !sc) { host.visible = false; return; }
        const t = (sc.ST && sc.ST[targetId]) || (sc.IT && sc.IT[targetId]);
        if (!t) { host.visible = false; return; }
        let px = 0, py = 0, pz = 0;
        if (t.slots && t.slots.length) {
          const freeSlot = t.slots.filter(function (s) { return !s.it; })[0];
          if (!freeSlot || !freeSlot.p) { host.visible = false; return; }
          px = freeSlot.p[0]; py = freeSlot.p[2]; pz = freeSlot.p[1];
        } else if (t.anchor) {
          px = t.anchor[0]; py = t.anchor[2]; pz = t.anchor[1];
        } else if (item.kind === 'pen' && t.kind === 'fundo' && t.g) {
          t.g.updateMatrixWorld(true);
          bb.setFromObject(t.g);
          px = (bb.min.x + bb.max.x) / 2; py = bb.max.y; pz = (bb.min.z + bb.max.z) / 2;
        } else {
          // Não exibe holograma flutuando em cima de itens que não têm encaixe (ex.: cápsulas, bacia, bandeja)
          host.visible = false;
          return;
        }
        if (!ensureClone(item, ok)) { host.visible = false; return; }
        const rr = item.restRot || (item.kind === 'mao' ? [0, 0, -Math.PI / 2] : [0, 0, 0]);
        placeGrounded(px, py, pz, [rr[0], rr[1] + yawOffset, rr[2]]);
      },
      hide: function () { host.visible = false; },
      rotate: function (d) { yawOffset += d; },
      getYaw: function () { return yawOffset; },
      resetYaw: function () { yawOffset = 0; },
      destroy: function () {
        clearClone();
        if (host.parent) host.parent.remove(host);
        matOk.dispose(); matBad.dispose();
      }
    };
  }

  // Modo de inspeção 3D do item segurado (tecla V ou F): aproxima a 32 cm da câmera e gira com arraste
  function createInspector(T, cam, fps, hud) {
    // Modo Inspecionar (F/V) desativado por decisão de produto para evitar travamentos acidentais de câmera
    return {
      isActive: function () { return false; },
      open: function () {},
      close: function () {},
      toggle: function () {},
      update: function () {},
      onPointerDown: function () {},
      onPointerMove: function () {},
      onPointerUp: function () {}
    };
    let active = false, dragging = false, yaw = 0, pitch = 0, lastX = 0, lastY = 0;
    const _fwd = new T.Vector3(), _pos = new T.Vector3();
    const _qCam = new T.Quaternion(), _qRot = new T.Quaternion(), _e = new T.Euler(0, 0, 0, 'YXZ');

    function open(item) {
      if (!item || !item.g) return false;
      active = true;
      dragging = false;
      yaw = 0; pitch = 0.18;
      if (fps && fps.state) fps.state.inspecting = true;
      if (hud && hud.setInspecting) hud.setInspecting(true);
      return true;
    }
    function close() {
      if (!active) return false;
      active = false;
      dragging = false;
      if (fps && fps.state) fps.state.inspecting = false;
      if (hud && hud.setInspecting) hud.setInspecting(false);
      return true;
    }
    function onPointerDown(e) {
      if (!active) return false;
      if (e.button === 0) { dragging = true; lastX = e.clientX || 0; lastY = e.clientY || 0; return true; }
      return false;
    }
    function onPointerMove(e) {
      if (!active) return false;
      const locked = fps && fps.state && fps.state.locked;
      if (!dragging && !locked) return false;
      const dx = locked ? (e.movementX || 0) : ((e.clientX || 0) - lastX);
      const dy = locked ? (e.movementY || 0) : ((e.clientY || 0) - lastY);
      lastX = e.clientX || 0; lastY = e.clientY || 0;
      yaw += dx * 0.008;
      pitch = Math.max(-1.35, Math.min(1.35, pitch + dy * 0.008));
      return true;
    }
    function onPointerUp() { dragging = false; }
    function update(item) {
      if (!active || !item || !item.g || !cam) return false;
      cam.getWorldDirection(_fwd);
      _pos.copy(cam.position).addScaledVector(_fwd, 32);
      item.g.position.copy(_pos);
      _qCam.copy(cam.quaternion);
      _qRot.setFromEuler(_e.set(pitch, yaw, 0, 'YXZ'));
      item.g.quaternion.copy(_qCam).multiply(_qRot);
      return true;
    }

    return {
      isActive: function () { return active; },
      open: open,
      close: close,
      toggle: function (item) { return active ? !close() : open(item); },
      onPointerDown: onPointerDown,
      onPointerMove: onPointerMove,
      onPointerUp: onPointerUp,
      update: update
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

    let open = false, gone = false, raf = 0, lastT = 0, back = null, stepN = 0;

    function frame(now) {
      raf = 0;
      if (!open) return;
      const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 1 / 60;
      lastT = now;
      fps.update(dt);
      if (sc.LR && sc.LR.update) sc.LR.update(dt, fps.state.x, fps.state.y);
      if (SND && fps.state.bobAmt > 0.35) {
        const sn = Math.floor(fps.state.bobPhase / Math.PI);
        if (sn !== stepN) { stepN = sn; SND.passo(); }
      }
      if (cfg.onFrame) cfg.onFrame(dt);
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

    function enter(onBack) {
      back = onBack;
      if (cfg.goFull) cfg.goFull(); else if (io.goFull) io.goFull();
      fps.enable(true);
      hud.curtain(cfg.enterText || 'Preparando a bancada…', function () {
        stage.classList.add('ens-on');
        hud.ui.hidden = false;
        open = true; lastT = 0; stepN = 0;
        if (cfg.onReset) cfg.onReset();
        if (io.resize) io.resize();
        if (io.setRender) io.setRender(true);
        if (io.resize) reqFrame(function () { if (open) io.resize(); });
        invalidateRoomShadow(sc);
        fps.enable(true);
        if (SND) SND.enter();
        if (root.matchMedia && root.matchMedia('(pointer: coarse)').matches && cfg.onTouchPosts) cfg.onTouchPosts();
        else if (hud.openIntro) hud.openIntro();
        else if (!fps.state.locked) hud.menu(true);
        if (!raf) raf = reqFrame(frame);
      });
    }

    function exit(after) {
      if (cfg.onBeforeExit) cfg.onBeforeExit();
      hud.curtain(after ? 'Abrindo próximo ensaio…' : 'Voltando ao laboratório…', function () {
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
    createRing: createRing,
    createGuideArrow: createGuideArrow,
    createGhost: createGhost,
    createInspector: createInspector,
    createReticleFilter: createReticleFilter,
    createLifecycle: createLifecycle
  };
})(this);
