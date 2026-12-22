// Motor híbrido de execução dos ensaios jogáveis (engine/assay-runner.js).
// Extrai o ciclo comum (enter/exit/destroy, laço rAF com clamp de dt, tempo acelerado,
// passos, anel de destaque, mira com anti-pisca, atalhos padrão, lookPose e dispose seguro),
// mantendo física, gestos, pesagem, tara e cálculos específicos nos arquivos de cada ensaio.
// 100% compatível com file:// (sem ES modules / sem bundler).
(function (root) {
  'use strict';

  function disposeScene(scene) {
    if (!scene || !scene.traverse) return;
    scene.traverse(function (o) {
      if (o.geometry && o.geometry.dispose) o.geometry.dispose();
      if (o.material) {
        [].concat(o.material).forEach(function (m) {
          if (!m || (m.userData && m.userData.shared)) return;
          if (m.map && !(m.map.userData && m.map.userData.shared) && m.map.dispose) m.map.dispose();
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

  // Cria gerenciador compartilhado de tempo (relógio virtual + tecla T exponencial + fila de saltos)
  function createClock(opts) {
    const hud = opts.hud, rules = opts.rules, onResume = opts.onResume;
    let holdKey = false, holdT = 0, queue = 0, speed = 0, tickAcc = 0;

    return {
      win: function (on) {
        if (on) {
          if (hud.isTimeOpen()) return;
          holdKey = false;
          hud.openTime(rules.hm(rules.clockInfo().h + queue), rules.timeSugs());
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
      step: function (dt) {
        speed = 0;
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

  // Cria controlador do anel de destaque no alvo (usado por tatil/umidade/amostragem)
  function createRing(T, sc) {
    let ringFor = null;
    return {
      show: function (tg, ok) {
        if (!sc.ring) return;
        if (!tg) { sc.ring.visible = false; ringFor = null; return; }
        if (ringFor !== tg) {
          ringFor = tg;
          const t = (sc.IT && sc.IT[tg]) || (sc.ST && sc.ST[tg]);
          if (!t || !t.g) { sc.ring.visible = false; ringFor = null; return; }
          const bb = new T.Box3().setFromObject(t.g);
          const rr = Math.max(5, Math.min(30, Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2 + 2));
          const a = t.anchor;
          sc.ring.position.set(
            a ? a[0] : (bb.min.x + bb.max.x) / 2,
            (a ? Math.min(a[2], bb.min.y + 1) : bb.min.y) + 0.4,
            a ? a[1] : (bb.min.z + bb.max.z) / 2
          );
          sc.ring.scale.set(rr, rr, rr);
        }
        if (sc.ringM) sc.ringM.color.set(ok ? '#3ecf6e' : '#9aa5ab');
        sc.ring.visible = true;
      },
      reset: function () { ringFor = null; if (sc.ring) sc.ring.visible = false; }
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
      }
    }

    function enter(onBack) {
      back = onBack;
      if (cfg.goFull) cfg.goFull(); else if (io.goFull) io.goFull();
      fps.enable(true);
      fps.requestLock();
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
        else if (!fps.state.locked) hud.menu(true);
        if (cfg.enterToast) hud.toast(cfg.enterToast, 'info');
        if (!raf) raf = reqFrame(frame);
      });
    }

    function exit() {
      if (cfg.onBeforeExit) cfg.onBeforeExit();
      hud.curtain('Voltando ao laboratório…', function () {
        open = false;
        stopRaf();
        if (cfg.onLeaveFocus) cfg.onLeaveFocus();
        if (cfg.onSelfUnlock) cfg.onSelfUnlock(fps.state.locked);
        fps.enable(false);
        if (cfg.leaveFull) cfg.leaveFull(); else if (io.leaveFull) io.leaveFull();
        if (io.setRender) io.setRender(false);
        hud.ui.hidden = true;
        stage.classList.remove('ens-on');
        if (SND) SND.leave();
        if (back) back();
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
    createClock: createClock,
    createRing: createRing,
    createReticleFilter: createReticleFilter,
    createLifecycle: createLifecycle
  };
})(this);
