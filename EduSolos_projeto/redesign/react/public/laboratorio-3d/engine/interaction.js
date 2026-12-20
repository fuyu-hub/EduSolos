// Motor dos ensaios do EduSolos: o que todo ensaio em primeira pessoa faz igual ao entrar, mirar e sair.
// Tela cheia com a trava do Esc, ouvintes que o destroy() tira de uma vez, tamanho do palco,
// ajuste do renderizador durante o ensaio e os raios da mira (pegar e soltar).
// Uso: const io = EduSolosInteraction({ T, stage, renderer, cam });
(function (root) {
  function createInteraction(o) {
    const T = o.T, stage = o.stage, renderer = o.renderer, cam = o.cam, doc = document;

    // ---- ouvintes guardados para sair sem deixar nada para trás
    const offs = [];
    function on(t, ev, fn, opt) {
      if (!t || !t.addEventListener) return;
      t.addEventListener(ev, fn, opt);
      offs.push(function () { t.removeEventListener(ev, fn, opt); });
    }
    function offAll() { offs.splice(0).forEach(function (f) { f(); }); }

    // ---- tela cheia: na tela cheia, o Esc fica com a página (onde o navegador deixa) e abre o menu sem soltar o mouse
    function isFull() { return doc.fullscreenElement === stage || doc.webkitFullscreenElement === stage; }
    function keyLock(lock) {
      const kb = root.navigator && root.navigator.keyboard;
      if (!kb || !kb.lock) return;
      try { if (lock) { const r = kb.lock(['Escape']); if (r && r.catch) r.catch(function () {}); } else kb.unlock(); } catch (e) { /* sem trava de teclado */ }
    }
    function goFull() {
      try {
        const f = stage.requestFullscreen || stage.webkitRequestFullscreen;
        if (f && !isFull()) {
          const r = f.call(stage);
          if (r && r.then) r.then(function () { keyLock(true); }, function () {});
        }
      } catch (e) { /* sem tela cheia */ }
    }
    function leaveFull() {
      keyLock(false);
      try {
        if (isFull()) { const f = doc.exitFullscreen || doc.webkitExitFullscreen; const r = f && f.call(doc); if (r && r.catch) r.catch(function () {}); }
      } catch (e) { /* ignore */ }
    }
    function toggleFull() { if (isFull()) leaveFull(); else goFull(); }

    // ---- tamanho do palco
    let W = 1, H = 1;
    function resize() {
      const r = stage.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      renderer.setSize(W, H, false);
      cam.aspect = W / H;
      cam.updateProjectionMatrix();
      return [W, H];
    }
    function size() { return [W, H]; }
    let ro = null;
    function observe(when) {
      if (typeof ResizeObserver === 'undefined' || ro) return;
      ro = new ResizeObserver(function () { if (when()) resize(); });
      ro.observe(stage);
    }

    // ---- renderizador do ensaio: saída em sRGB, sem tone mapping e com resolução limitada (mais leve em tela cheia);
    // ao sair, volta ao que o laboratório usava
    const saved = {};
    function setRender(enter) {
      if (enter) {
        saved.enc = renderer.outputEncoding; saved.tm = renderer.toneMapping; saved.exp = renderer.toneMappingExposure;
        saved.clear = renderer.getClearColor ? renderer.getClearColor(new T.Color()).getHex() : null;
        saved.pr = renderer.getPixelRatio ? renderer.getPixelRatio() : null;
        if (T.sRGBEncoding != null) renderer.outputEncoding = T.sRGBEncoding;
        if (T.NoToneMapping != null) renderer.toneMapping = T.NoToneMapping;
        if (renderer.setPixelRatio) renderer.setPixelRatio(Math.min(root.devicePixelRatio || 1, 1.25));
        resize();
      } else if (saved.enc != null) {
        renderer.outputEncoding = saved.enc; renderer.toneMapping = saved.tm; renderer.toneMappingExposure = saved.exp;
        if (saved.clear != null && renderer.setClearColor) renderer.setClearColor(saved.clear);
        if (saved.pr != null && renderer.setPixelRatio) renderer.setPixelRatio(saved.pr);
      }
    }

    // ---- raios: sx, sy no espaço da tela de −1 a 1 (0, 0 é a mira no meio)
    const ray = new T.Raycaster(), v2 = new T.Vector2(0, 0), pl = new T.Plane(new T.Vector3(0, 1, 0), 0), hp = new T.Vector3();
    function cast(sx, sy, objs) {
      v2.set(sx, sy);
      ray.setFromCamera(v2, cam);
      return ray.intersectObjects(objs, true);
    }
    // ponto onde soltar: a primeira superfície { z, x0, x1, y0, y1 } (no mundo do ensaio) que o raio cruza
    function dropAt(sx, sy, lift, surfaces) {
      v2.set(sx, sy);
      ray.setFromCamera(v2, cam);
      for (let i = 0; i < surfaces.length; i++) {
        const s = surfaces[i];
        pl.constant = -(s.z + lift);
        if (ray.ray.intersectPlane(pl, hp) && hp.x >= s.x0 && hp.x <= s.x1 && hp.z >= s.y0 && hp.z <= s.y1) return [hp.x, hp.z, s.z + lift];
      }
      return null;
    }
    // posição do cursor (pixels do palco) para o espaço da tela
    function ndc(x, y) { return [x / W * 2 - 1, -(y / H * 2 - 1)]; }

    function destroy() { offAll(); if (ro) { ro.disconnect(); ro = null; } }

    return { on: on, offAll: offAll, isFull: isFull, goFull: goFull, leaveFull: leaveFull, toggleFull: toggleFull,
      resize: resize, size: size, observe: observe, setRender: setRender, cast: cast, dropAt: dropAt, ndc: ndc, destroy: destroy };
  }
  root.EduSolosInteraction = createInteraction;
})(this);
