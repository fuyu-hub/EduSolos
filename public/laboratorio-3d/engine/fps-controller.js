// Motor dos ensaios do EduSolos: câmera em primeira pessoa (WASD + PointerLock + colisão + toque).
// Cada ensaio passa os próprios limites (bounds) e trechos da bancada (spots); os valores abaixo são só o padrão.
(function (root) {
  function createFpsController(opt) {
    const cam = opt.cam;
    const cv = opt.canvas;
    const doc = document;
    const reduce = opt.reduce;
    const THREE = opt.T;

    const EYE_Z = opt.eyeZ || 162;      // altura dos olhos em cm
    const CROUCH_Z = opt.crouchZ || 108;// altura agachado em cm (Ctrl)
    const SPEED = opt.speed || 205;     // cm/s
    const RUN = opt.run || 1.9;         // Shift ou espaço seguros: corre
    const SENS = 0.0022;
    const PITCH_MAX = 1.25;             // ~71°
    const PITCH_MIN = -1.25;

    // Limites da área caminhável no mundo (x, y) - mantém a pessoa na frente da bancada
    const BOUNDS = opt.bounds || { x0: -55, x1: 585, y0: 108, y1: 235 };
    const ROOM_RECT = opt.roomRect || null;
    let lastZoneKey = 'spot:0';

    // Trechos da bancada (título, começo do ensaio e barra de toque); sem atalhos de teclado
    const SPOTS = (opt.spots || [{ n: 'Bancada', x: 200, y: 158, yaw: 0, pitch: -0.46 }]).map(function (s) {
      return Object.assign({ z: EYE_Z + (s.dz || 0) }, s);
    });

    const state = {
      x: SPOTS[0].x,
      y: SPOTS[0].y,
      z: EYE_Z,
      yaw: SPOTS[0].yaw,
      pitch: SPOTS[0].pitch,
      locked: false,
      enabled: false,
      bobPhase: 0,
      bobAmt: 0,
      moving: false,
      spotIndex: 0,
      focus: null,      // { eye: [x, y, z], at: [x, y, z] } quando olha de perto
      blend: 0,
      zoom: 1,          // 1 = normal (a roda não aproxima mais; o botão direito é que chega perto)
      cursor: false,    // cursor desenhado na tela: o mouse continua preso, mas move a seta em vez da câmera
      cx: 0, cy: 0,     // posição desse cursor, em pixels do palco
      paused: false,    // menu aberto: a pessoa não anda
      crouch: 0,        // 0 = em pé, 1 = agachado (Ctrl)
      inspecting: false // inspecionando item 3D: câmera e movimento congelados
    };
    const FOV = opt.fov || 58;
    const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ');
    const _p1 = new THREE.Vector3(), _p2 = new THREE.Vector3(), _dummy = new THREE.PerspectiveCamera();
    function sm(k) { return k * k * (3 - 2 * k); }

    const keys = {};
    let joyStr = 0, joyFwd = 0, joyRun = false;
    let dragLook = false;
    let lastX = 0, lastY = 0;

    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

    function applyCamera() {
      const bobY = reduce && reduce.matches ? 0 : Math.sin(state.bobPhase) * 1.4 * state.bobAmt;
      // Conversão do mundo (x, y, z) -> Three.js (x, z, y)
      _p1.set(state.x, state.z + bobY, state.y);
      _q1.setFromEuler(_e.set(state.pitch, state.yaw, 0, 'YXZ'));
      const b = sm(state.blend);
      if (b > 0.0005 && state.focusPose) {
        const f = state.focusPose;
        _p2.set(f.eye[0], f.eye[2], f.eye[1]);
        _dummy.position.copy(_p2);
        _dummy.up.set(0, 1, 0);
        _dummy.lookAt(f.at[0], f.at[2], f.at[1]);
        _q2.copy(_dummy.quaternion);
        cam.position.copy(_p1).lerp(_p2, b);
        cam.quaternion.copy(_q1).slerp(_q2, b);
      } else {
        cam.position.copy(_p1);
        cam.quaternion.copy(_q1);
      }
      if (!(cam.userData && cam.userData.animFov)) {
        const fov = FOV * (state.focus ? 1 : state.zoom);
        const kFov = 1 - Math.exp(-(state._dt || (1 / 60)) * 14);
        if (Math.abs(cam.fov - fov) > 0.01) { cam.fov += (fov - cam.fov) * kFov; cam.updateProjectionMatrix(); }
      }
      cam.updateMatrixWorld();
    }
    // olhar de perto: a câmera desliza até o ponto e volta depois
    function setFocus(f) {
      state.focus = f || null;
      if (f) state.focusPose = f;
    }
    function zoomBy(dy) {
      state.zoom = clamp(state.zoom * Math.exp(dy * 0.0012), 0.38, 1);
    }

    function teleport(idx) {
      const s = SPOTS[idx];
      if (!s) return;
      state.spotIndex = idx;
      lastZoneKey = 'spot:' + idx;
      state.focus = null; state.blend = 0; state.zoom = 1;
      state.x = clamp(s.x, BOUNDS.x0, BOUNDS.x1);
      state.y = clamp(s.y, BOUNDS.y0, BOUNDS.y1);
      state.z = s.z || EYE_Z;
      state.yaw = s.yaw || 0;
      state.pitch = clamp(s.pitch || 0, PITCH_MIN, PITCH_MAX);
      applyCamera();
      if (opt.onSpot) opt.onSpot(idx, s);
    }

    function requestLock() {
      if (!state.enabled) return;
      if (cv.requestPointerLock) {
        try {
          // em moldura ou navegador sem suporte a promessa, o lock pode falhar: o ensaio segue sem mouse preso
          const p = cv.requestPointerLock();
          if (p && p.catch) p.catch(function () { /* fallback sem lock */ });
        } catch (e) { /* fallback sem lock */ }
      }
    }

    function exitLock() {
      if (doc.pointerLockElement === cv && doc.exitPointerLock) {
        try { doc.exitPointerLock(); } catch (e) { /* ignore */ }
      }
    }

    function onLockChange() {
      state.locked = doc.pointerLockElement === cv;
      if (opt.onLock) opt.onLock(state.locked);
    }

    // cursor desenhado: com o mouse preso, o movimento leva a seta pela tela (menu, relógio, vista de perto)
    function setCursor(on) {
      on = !!on;
      if (on === state.cursor) return;
      state.cursor = on;
      if (on) { const sz = opt.size ? opt.size() : [800, 600]; state.cx = sz[0] / 2; state.cy = sz[1] / 2; }
      if (opt.onCursor) opt.onCursor(on, state.cx, state.cy);
    }
    function onMouseMove(e) {
      if (!state.enabled) return;
      const mx = clamp(e.movementX || 0, -120, 120);
      const my = clamp(e.movementY || 0, -120, 120);
      if (state.locked && state.cursor) {
        const sz = opt.size ? opt.size() : [800, 600];
        state.cx = clamp(state.cx + mx, 0, sz[0] - 1);
        state.cy = clamp(state.cy + my, 0, sz[1] - 1);
        if (opt.onCursor) opt.onCursor(true, state.cx, state.cy);
        return;
      }
      if (state.focus || state.paused || state.inspecting) return;
      if (state.locked) {
        state.yaw -= mx * SENS;
        state.pitch = clamp(state.pitch - my * SENS, PITCH_MIN, PITCH_MAX);
      } else if (dragLook) {
        if (lookPointerId != null && e.pointerId != null && e.pointerId !== lookPointerId) return;
        const dx = e.clientX - lastX, dy = e.clientY - lastY;
        lastX = e.clientX; lastY = e.clientY;
        state.yaw -= dx * SENS * 1.4;
        state.pitch = clamp(state.pitch - dy * SENS * 1.4, PITCH_MIN, PITCH_MAX);
      }
    }

    let lookPointerId = null;
    function onPointerDownFallback(e) {
      if (!state.enabled || state.locked) return;
      if (e.button === 2 || e.pointerType === 'touch') {
        if (lookPointerId != null && lookPointerId !== e.pointerId) return;
        lookPointerId = e.pointerId;
        dragLook = true;
        lastX = e.clientX; lastY = e.clientY;
      }
    }
    function onPointerUpFallback(e) {
      if (e && lookPointerId != null && e.pointerId !== lookPointerId) return;
      dragLook = false;
      lookPointerId = null;
    }

    function onKeyDown(e) {
      if (!state.enabled) return;
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      keys[k] = true;
      // espaço não rola a página nem aperta o botão em foco enquanto se anda
      if (k === ' ' && !(e.target && e.target.tagName === 'BUTTON')) e.preventDefault();
    }

    function onKeyUp(e) {
      delete keys[e.key.toLowerCase()];
    }

    function clearKeys() {
      Object.keys(keys).forEach(function (k) { delete keys[k]; });
      joyStr = 0; joyFwd = 0; joyRun = false;
    }
    function largaOlhar() { dragLook = false; }   // o dedo passou a trabalhar numa peça: a câmera para de seguir
    function setMove(str, fwd, run) {
      joyStr = isFinite(str) ? clamp(str, -1, 1) : 0;
      joyFwd = isFinite(fwd) ? clamp(fwd, -1, 1) : 0;
      joyRun = !!run;
    }

    function update(dt) {
      if (!state.enabled) return;
      let fwd = joyFwd, str = joyStr;
      if (keys['w'] || keys['arrowup']) fwd += 1;
      if (keys['s'] || keys['arrowdown']) fwd -= 1;
      if (keys['d'] || keys['arrowright']) str += 1;
      if (keys['a'] || keys['arrowleft']) str -= 1;

      // perto de algo, a pessoa não anda: tecla de andar volta à vista normal
      state._dt = dt;
      const tb = state.focus ? 1 : 0;
      state.blend += (tb - state.blend) * (1 - Math.exp(-dt * (reduce && reduce.matches ? 60 : 4.5)));
      if (Math.abs(tb - state.blend) < 0.002) state.blend = tb;
      // altura padrão fixa (agachar por Ctrl removido para evitar conflito com atalhos do navegador)
      state.crouch = 0;
      const baseEye = (SPOTS[state.spotIndex] && SPOTS[state.spotIndex].z) || EYE_Z;
      state.z = baseEye;

      if (state.paused || state.inspecting) { fwd = 0; str = 0; }
      if (state.focus) {
        if ((fwd || str) && opt.onMoveInFocus) opt.onMoveInFocus();
        fwd = 0; str = 0;
      }
      const mag = Math.hypot(fwd, str);
      const moving = mag > 0.02;
      state.moving = moving;

      if (moving) {
        const scale = Math.min(1, mag);
        fwd /= mag; str /= mag;
        // No Three.js com yaw=0 olhando para -Z (que é -y no mundo, rumo à bancada):
        // forward em (x, y) = (-sin(yaw), -cos(yaw))
        // right   em (x, y) = (cos(yaw), -sin(yaw))
        const sy = Math.sin(state.yaw), cy = Math.cos(state.yaw);
        const crouchMul = 1 - state.crouch * 0.38; // 0.62 quando agachado
        const run = (state.crouch < 0.2 && (keys['shift'] || keys[' '] || joyRun)) ? RUN : 1;
        state.running = run > 1;
        const dx = (-sy * fwd + cy * str) * SPEED * scale * run * crouchMul * dt;
        const dy = (-cy * fwd - sy * str) * SPEED * scale * run * crouchMul * dt;
        // opt.blocked(x, y): a sala diz onde não se pode pisar (bancadas, móveis); cada eixo anda sozinho, para a
        // pessoa deslizar rente à bancada em vez de parar
        // em passos de no máximo 4 cm: com poucos quadros por segundo, um passo grande atravessaria a grade (8 cm)
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 4));
        for (let i = 0; i < n; i++) {
          const nx = clamp(state.x + dx / n, BOUNDS.x0, BOUNDS.x1), ny = clamp(state.y + dy / n, BOUNDS.y0, BOUNDS.y1);
          if (!opt.blocked || !opt.blocked(nx, state.y)) state.x = nx;
          if (!opt.blocked || !opt.blocked(state.x, ny)) state.y = ny;
        }
        state.bobPhase += dt * 9.5 * (state.running ? 1.45 : 1);
        state.bobAmt = Math.min(1, state.bobAmt + dt * 6);
      } else {
        state.running = false;
        state.bobAmt = Math.max(0, state.bobAmt - dt * 8);
      }

      // Atualiza o posto / zona atual para o HUD (diferencia bancada, sala geral e pátio externo)
      let best = 0, bd = 1e9;
      for (let i = 0; i < SPOTS.length; i++) {
        const d = Math.hypot(state.x - SPOTS[i].x, state.y - SPOTS[i].y);
        if (d < bd) { bd = d; best = i; }
      }
      state.spotIndex = best;
      const outside = !!(ROOM_RECT && (state.x < ROOM_RECT.x0 || state.x > ROOM_RECT.x1 || state.y < ROOM_RECT.y0 || state.y > ROOM_RECT.y1));
      let zoneKey, zoneSpot, zoneIdx;
      if (outside) {
        zoneKey = 'outdoor'; zoneSpot = { n: 'Pátio externo' }; zoneIdx = -1;
      } else if (bd > 260) {
        zoneKey = 'lab'; zoneSpot = { n: 'Laboratório' }; zoneIdx = -1;
      } else {
        zoneKey = 'spot:' + best; zoneSpot = SPOTS[best]; zoneIdx = best;
      }
      if (zoneKey !== lastZoneKey) {
        lastZoneKey = zoneKey;
        const snd = root.EduSolosSound && root.EduSolosSound.get();
        if (snd && snd.setOutdoor) snd.setOutdoor(outside);
        if (opt.onSpot) opt.onSpot(zoneIdx, zoneSpot);
      }

      applyCamera();
    }

    doc.addEventListener('pointerlockchange', onLockChange);
    doc.addEventListener('mousemove', onMouseMove);
    // no toque, arrastar o dedo gira a câmera (o toque não gera mousemove durante o arrasto)
    function onPointerMoveTouch(e) { if (e.pointerType === 'touch' && dragLook && (lookPointerId == null || e.pointerId === lookPointerId)) onMouseMove(e); }
    doc.addEventListener('pointermove', onPointerMoveTouch);
    cv.addEventListener('pointerdown', onPointerDownFallback);
    doc.addEventListener('pointerup', onPointerUpFallback);
    doc.addEventListener('pointercancel', onPointerUpFallback);
    doc.addEventListener('keydown', onKeyDown);
    doc.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);

    function enable(on) {
      state.enabled = !!on;
      clearKeys();
      dragLook = false;
      lookPointerId = null;
      if (!on) { state.cursor = false; state.paused = false; state.inspecting = false; state.crouch = 0; exitLock(); }
      else applyCamera();
    }

    function destroy() {
      doc.removeEventListener('pointerlockchange', onLockChange);
      doc.removeEventListener('mousemove', onMouseMove);
      doc.removeEventListener('pointermove', onPointerMoveTouch);
      cv.removeEventListener('pointerdown', onPointerDownFallback);
      doc.removeEventListener('pointerup', onPointerUpFallback);
      doc.removeEventListener('pointercancel', onPointerUpFallback);
      doc.removeEventListener('keydown', onKeyDown);
      doc.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
    }

    return {
      state: state,
      spots: SPOTS,
      enable: enable,
      update: update,
      teleport: teleport,
      requestLock: requestLock,
      exitLock: exitLock,
      applyCamera: applyCamera,
      setFocus: setFocus,
      setCursor: setCursor,
      setMove: setMove, largaOlhar: largaOlhar,
      zoomBy: zoomBy,
      destroy: destroy
    };
  }

  root.EduSolosFps = createFpsController;
})(this);
