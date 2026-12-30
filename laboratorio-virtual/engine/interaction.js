// Motor dos ensaios do EduSolos: o que todo ensaio em primeira pessoa faz igual ao entrar, mirar e sair.
// Tela cheia com a trava do Esc, ouvintes que o destroy() tira de uma vez, tamanho do palco,
// ajuste do renderizador durante o ensaio, raios da mira (pegar e soltar) e colisão inteligente na bancada.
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
          if (r && r.then) r.then(function () { keyLock(true); gira(true); }, function () { gira(true); });
          else gira(true);
        } else gira(true);
      } catch (e) { gira(true); /* sem tela cheia */ }
    }
    // celular e tablet: o ensaio fica deitado sozinho. A trava só pega em tela cheia (Android); onde não existe (iPhone e iPad),
    // o aviso de girar o aparelho cobre a tela em pé
    // a página do app não desenha embaixo do recorte da tela; o ensaio sim, porque o HUD já respeita as margens. Vale só enquanto ele está aberto
    let vp0 = null;
    function recorte(on) {
      const m = document.querySelector ? document.querySelector('meta[name="viewport"]') : null, c = m && m.getAttribute ? m.getAttribute('content') : null; if (!c) return;
      if (on) { if (vp0 == null && c.indexOf('viewport-fit') < 0) { vp0 = c; m.setAttribute('content', c + ', viewport-fit=cover'); } }
      else if (vp0 != null) { m.setAttribute('content', vp0); vp0 = null; }
    }
    function gira(on) {
      if (!(G ? G.toque() : (root.matchMedia && root.matchMedia('(pointer: coarse)').matches))) return;
      recorte(on);
      const so = root.screen && root.screen.orientation;
      if (!so) return;
      try {
        if (on && so.lock) { const p = so.lock('landscape'); if (p && p.catch) p.catch(function () {}); }
        else if (!on && so.unlock) so.unlock();
      } catch (e) { /* sem trava de orientação */ }
    }
    function leaveFull() {
      keyLock(false); gira(false);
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
    function size() {
      const r = stage.getBoundingClientRect ? stage.getBoundingClientRect() : null;
      if (r && r.width > 1 && r.height > 1 && (Math.abs(r.width - W) > 1 || Math.abs(r.height - H) > 1)) {
        W = r.width; H = r.height;
        renderer.setSize(W, H, false);
        cam.aspect = W / H;
        cam.updateProjectionMatrix();
      }
      return [W, H];
    }
    let ro = null;
    function observe(when) {
      const sync = function () { if (when() || stage.classList.contains('ens-on')) resize(); };
      on(root, 'resize', sync);
      on(doc, 'fullscreenchange', sync);
      on(doc, 'webkitfullscreenchange', sync);
      if (typeof ResizeObserver === 'undefined' || ro) return;
      ro = new ResizeObserver(sync);
      ro.observe(stage);
    }

    // ---- renderizador do ensaio: saída sRGB, ACES Filmic Tone Mapping, mapa de ambiente procedural (PMREM) e nitidez equilibrada;
    // ao sair, volta ao que o laboratório usava
    // resolução, sombras e limite de quadros vêm do modo de gráficos (engine/graficos.js), escolhido no menu do ensaio.
    // Sem o módulo, vale a nitidez antiga: a normal poupa o aparelho; a alta desenha com mais pontos do que a tela tem
    const G = root.EduSolosGraficos || null;
    let nitida = false; try { nitida = root.localStorage.getItem('edusolos_nitidez') === '1'; } catch (e) { /* sem localStorage */ }
    function razao() { if (G) return G.perfil().pr; const d = root.devicePixelRatio || 1; return nitida ? Math.min(2, Math.max(1.5, d)) : Math.min(d, 1.2); }
    // modo de gráficos: sem argumento devolve o modo; com 'auto' | 'leve' | 'medio' | 'alto', troca e aplica na cena aberta
    function graficos(v) {
      if (!G) return null;
      if (v != null) G.modo(v);
      return G.modo();
    }
    // o Automático pode descer o nível no meio do ensaio: aplica na cena aberta
    if (G) on(G, 'muda', function () { if (saved.enc != null) { G.aplica(T, renderer, [saved.sc]); resize(); } });
    function nitidez(v) {
      if (G) { if (v == null) return G.nivel() === 'alto'; graficos(v ? 'alto' : 'auto'); return G.nivel() === 'alto'; } if (v == null) return nitida; nitida = !!v; try { root.localStorage.setItem('edusolos_nitidez', nitida ? '1' : '0'); } catch (e) { /* sem localStorage */ } if (saved.enc != null && renderer.setPixelRatio) { renderer.setPixelRatio(razao()); resize(); } return nitida; }
    const saved = {};
    function setRender(enter, sceneArg) {
      if (enter) {
        saved.enc = renderer.outputEncoding; saved.tm = renderer.toneMapping; saved.exp = renderer.toneMappingExposure;
        saved.clear = renderer.getClearColor ? renderer.getClearColor(new T.Color()).getHex() : null;
        saved.pr = renderer.getPixelRatio ? renderer.getPixelRatio() : null;
        if (T.sRGBEncoding != null) renderer.outputEncoding = T.sRGBEncoding;
        if (T.ACESFilmicToneMapping != null) {
          renderer.toneMapping = T.ACESFilmicToneMapping;
          renderer.toneMappingExposure = 0.98;
        }
        if (renderer.setPixelRatio) renderer.setPixelRatio(razao());
        let sc = sceneArg || o.scene || cam;
        while (sc && sc.parent) sc = sc.parent;
        saved.sc = sc && sc.isScene ? sc : null;
        // sombras e mapas do nível de gráficos; no Automático, a medida recomeça a cada ensaio
        if (G) { G.comeca(); G.aplica(T, renderer, [saved.sc]); }
        // Aplica o mapa de ambiente procedural na cena do ensaio (dá reflexos reais aos metais, vidro e porcelana PBR)
        if (root.EduSolosMats && root.EduSolosMats.labEnv) {
          if (sc && sc.isScene && !sc.environment) {
            const env = root.EduSolosMats.labEnv(T, renderer);
            if (env) sc.environment = env;
          }
        }
        resize();
      } else if (saved.enc != null) {
        renderer.outputEncoding = saved.enc; renderer.toneMapping = saved.tm; renderer.toneMappingExposure = saved.exp;
        if (saved.clear != null && renderer.setClearColor) renderer.setClearColor(saved.clear);
        if (renderer.setPixelRatio) { if (G) renderer.setPixelRatio(G.perfil().pr); else if (saved.pr != null) renderer.setPixelRatio(saved.pr); }
        saved.enc = null; saved.sc = null;
      }
    }

    // ---- raios e colisão de itens na bancada
    const ray = new T.Raycaster(), v2 = new T.Vector2(0, 0), pl = new T.Plane(new T.Vector3(0, 1, 0), 0), hp = new T.Vector3();
    const _bb = new T.Box3();
    const _bbSub = new T.Box3();
    function setBoxNoNs(target, rootObj) {
      target.makeEmpty();
      rootObj.traverse(function (o) {
        if (!o.visible || !o.isMesh || !o.geometry) return;
        if (o.userData && o.userData.ns) return;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        if (o.geometry.boundingBox) {
          _bbSub.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
          target.union(_bbSub);
        }
      });
      return target;
    }
    // contorno de uma peça visto de cima, em 16 direções: o quanto ela alcança em cada uma. Uma bacia redonda ocupa um círculo, não um quadrado
    const DIR = Array.from({ length: 16 }, function (_, i) { return [Math.cos(i * Math.PI / 8), Math.sin(i * Math.PI / 8)]; }), _alc = new WeakMap(), _p = new T.Vector3();
    function alcanceMalha(o) {
      const e = o.matrixWorld.elements, at = o.geometry.attributes.position, c = _alc.get(o);
      if (c && c.at === at && c.m.every(function (v, i) { return Math.abs(v - e[i]) < 1e-3; })) return c.d;
      const d = new Float64Array(16).fill(-Infinity);
      for (let i = 0; i < at.count; i++) { _p.fromBufferAttribute(at, i).applyMatrix4(o.matrixWorld); for (let k = 0; k < 16; k++) { const v = _p.x * DIR[k][0] + _p.z * DIR[k][1]; if (v > d[k]) d[k] = v; } }
      _alc.set(o, { at: at, m: Array.from(e), d: d }); return d;
    }
    // só conta o que está visível, faz sombra de peça (sem ns) e fica abaixo de teto
    function alcance(g, teto) {
      const d = new Float64Array(16).fill(-Infinity);
      (function anda(o) {
        if (!o.visible) return;
        if (o.isMesh && o.geometry && !(o.userData && o.userData.ns)) {
          if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
          if (o.geometry.boundingBox && !(_bbSub.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).min.y > teto)) { const m = alcanceMalha(o); for (let k = 0; k < 16; k++) if (m[k] > d[k]) d[k] = m[k]; }
        }
        o.children.forEach(anda);
      })(g);
      return d;
    }
    function retangulo(x0, x1, y0, y1) { return DIR.map(function (q) { return (q[0] > 0 ? x1 : x0) * q[0] + (q[1] > 0 ? y1 : y0) * q[1]; }); }
    const _footCache = {};
    let _fpSeq = 0;

    function cast(sx, sy, objs, maxDist) {
      v2.set(sx, sy);
      ray.setFromCamera(v2, cam);
      ray.far = maxDist != null ? maxDist : Infinity;
      const hits = ray.intersectObjects(objs, true);
      ray.far = Infinity;
      return hits;
    }

    // calcula a pegada 2D (dx0..dx1 em X, dy0..dy1 em Y da bancada) relativa à posição do item na rotação de descanso
    function itemFootprint(item, rot) {
      const r = rot || [0, 0, 0];
      const g = item.g;
      if (!g) return { x0: -5, x1: 5, y0: -5, y1: 5, d: retangulo(-5, 5, -5, 5) };
      if (!item._fpId) item._fpId = ++_fpSeq;
      const sx = g.scale.x, sy = g.scale.y, sz = g.scale.z;
      const key = item._fpId + '|' + r[0].toFixed(2) + ',' + r[1].toFixed(2) + ',' + r[2].toFixed(2) + '|' + sx.toFixed(2) + ',' + sy.toFixed(2) + ',' + sz.toFixed(2);
      if (_footCache[key]) return _footCache[key];
      const ox = g.position.x, oy = g.position.y, oz = g.position.z;
      const rx = g.rotation.x, ry = g.rotation.y, rz = g.rotation.z;
      const vis = g.visible;
      g.visible = true;
      g.position.set(0, 0, 0);
      g.rotation.set(r[0], r[1], r[2]);
      g.updateMatrixWorld(true);
      setBoxNoNs(_bb, g);
      const alc = _bb.isEmpty() ? retangulo(-5, 5, -5, 5) : alcance(g, Infinity);
      g.position.set(ox, oy, oz);
      g.rotation.set(rx, ry, rz);
      g.scale.set(sx, sy, sz);
      g.visible = vis;
      g.updateMatrixWorld(true);
      const fp = _bb.isEmpty()
        ? { x0: -5, x1: 5, y0: -5, y1: 5, d: alc }
        : { x0: _bb.min.x, x1: _bb.max.x, y0: _bb.min.z, y1: _bb.max.z, d: alc };
      _footCache[key] = fp;
      return fp;
    }

    // coleta AABBs 2D de todos os outros itens e estações apoiados na mesma superfície (altura s.z)
    function collectObstacles(sc, surfaceZ, skipSet) {
      const obs = [];
      function addDict(dict) {
        if (!dict) return;
        Object.keys(dict).forEach(function (k) {
          const entry = dict[k];
          if (!entry || skipSet.has(entry)) return;
          const g = entry.g;
          if (!g || !g.visible) return;
          // ignora itens ocultos abaixo da sala (ex: punhado em y=-400)
          if (g.position.y < -50) return;
          g.updateMatrixWorld(true);
          setBoxNoNs(_bb, g);
          if (_bb.isEmpty()) return;
          // só bloqueia objetos na mesma cota vertical (bancada vs chão vs prateleira alta)
          if (_bb.min.y > surfaceZ + 18 || _bb.max.y < surfaceZ - 4) return;
          const d = alcance(g, surfaceZ + 18); if (d[0] > -Infinity) obs.push({ d: d });
        });
      }
      addDict(sc.IT);
      addDict(sc.ST);
      // obstáculo estático da sala (estufa fixa mesclada na geometria da bancada da frente)
      if (sc.LR && sc.LR.hasStaticOven && sc.LR.benches && sc.LR.benches.estufa) {
        const es = sc.LR.benches.estufa;
        if (Math.abs((es.z || 0) - surfaceZ) <= 4) {
          obs.push({ d: retangulo(es.x, es.x + es.w, es.y, es.y + es.d) });
        }
      }
      if (sc.extraObstacles && sc.extraObstacles.length) {
        sc.extraObstacles.forEach(function (eo) {
          if (eo && Math.abs((eo.z != null ? eo.z : surfaceZ) - surfaceZ) <= 4) {
            obs.push({ d: retangulo(eo.x0, eo.x1, eo.y0, eo.y1) });
          }
        });
      }
      return obs;
    }

    function overlapsAny(cx, cy, fp, obs, gap) {
      // livres quando, em alguma direção, um acaba antes de o outro começar
      for (let i = 0; i < obs.length; i++) {
        const b = obs[i].d; let solto = false;
        for (let k = 0; k < 16 && !solto; k++) solto = fp.d[k] + cx * DIR[k][0] + cy * DIR[k][1] + gap <= -b[(k + 8) % 16];
        if (!solto) return true;
      }
      return false;
    }

    // encontra o ponto livre mais próximo de (px, py) dentro da superfície s, sem sobrepor obstáculos
    function resolveOnSurface(px, py, s, lift, item, sc, opt) {
      const defGap = (item && item.kind === 'capsula') ? 0.35 : 0.55;
      const gap = (opt && opt.gap != null) ? opt.gap : defGap;
      const fp = itemFootprint(item, opt && opt.rot);
      let obs = opt && opt._obs;
      if (!obs) {
        const skip = new Set([item]);
        if (opt && opt.ignore) opt.ignore.forEach(function (x) { if (x) skip.add(x); });
        obs = collectObstacles(sc, s.z, skip);
      }

      // limites internos suaves para permitir pousar de volta inclusive perto das bordas
      const minX = s.x0 - fp.x0 + 0.4, maxX = s.x1 - fp.x1 - 0.4;
      const minY = s.y0 - fp.y0 + 0.4, maxY = s.y1 - fp.y1 - 0.4;
      const cx0 = minX <= maxX ? Math.max(minX, Math.min(maxX, px)) : (s.x0 + s.x1) / 2;
      const cy0 = minY <= maxY ? Math.max(minY, Math.min(maxY, py)) : (s.y0 + s.y1) / 2;

      if (!overlapsAny(cx0, cy0, fp, obs, gap)) {
        const res = [cx0, cy0, s.z + lift];
        res.nudged = (Math.hypot(cx0 - px, cy0 - py) > 0.5);
        return res;
      }
      // busca espiral em anéis concêntricos pelo espaço livre mais próximo
      const maxR = (opt && opt.maxR) || 36;
      for (let rad = 2.0; rad <= maxR; rad += 2.0) {
        const steps = rad < 10 ? 12 : 18;
        let best = null, bestD = 1e9;
        for (let k = 0; k < steps; k++) {
          const a = (k / steps) * Math.PI * 2;
          const tx = cx0 + Math.cos(a) * rad, ty = cy0 + Math.sin(a) * rad;
          if (minX <= maxX && (tx < minX || tx > maxX)) continue;
          if (minY <= maxY && (ty < minY || ty > maxY)) continue;
          if (!overlapsAny(tx, ty, fp, obs, gap)) {
            const d = Math.hypot(tx - px, ty - py);
            if (d < bestD) { bestD = d; best = [tx, ty, s.z + lift]; }
          }
        }
        if (best) { best.nudged = true; return best; }
      }
      return null;
    }

    let lastDropBlocked = false;
    let lastRawDrop = null;
    function wasDropBlocked() { return lastDropBlocked; }
    function rawDropPos() { return lastRawDrop; }

    let _obsCache = null, _obsCacheT = 0, _obsCacheKey = '';
    // ponto onde soltar: a primeira superfície { z, x0, x1, y0, y1 } que o raio cruza dentro do alcance.
    // Quando opt = { item, sc, ignore, rot, gap, maxDist, preview } é passado, aplica alcance e detecção de colisão.
    function dropAt(sx, sy, lift, surfaces, opt) {
      lastDropBlocked = false;
      lastRawDrop = null;
      const maxDist = (opt && opt.maxDist != null) ? opt.maxDist : 240;
      v2.set(sx, sy);
      ray.setFromCamera(v2, cam);
      for (let i = 0; i < surfaces.length; i++) {
        const s = surfaces[i];
        pl.constant = -(s.z + lift);
        if (ray.ray.intersectPlane(pl, hp) && hp.x >= s.x0 && hp.x <= s.x1 && hp.z >= s.y0 && hp.z <= s.y1) {
          if (maxDist > 0 && hp.distanceTo(cam.position) > maxDist) continue;
          lastRawDrop = [hp.x, hp.z, s.z + lift];
          if (opt && opt.item && opt.sc) {
            if (opt.preview) {
              const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
              let igKey = '';
              if (opt.ignore && opt.ignore.length) {
                for (let j = 0; j < opt.ignore.length; j++) {
                  const ig = opt.ignore[j];
                  if (ig) igKey += ',' + (ig.id || ig._fpId || j);
                }
              }
              const cKey = (opt.item.id || '') + '|' + s.z + '|' + igKey;
              if (!_obsCache || _obsCacheKey !== cKey || (now - _obsCacheT) > 100) {
                const skipSet = new Set([opt.item]);
                if (opt.ignore) opt.ignore.forEach(function (ig) { if (ig) skipSet.add(ig); });
                _obsCache = collectObstacles(opt.sc, s.z, skipSet);
                _obsCacheKey = cKey; _obsCacheT = now;
              }
              const gap = (opt.gap != null) ? opt.gap : (opt.item.kind === 'capsula' ? 0.35 : 0.55);
              const snapped = resolveOnSurface(hp.x, hp.z, s, lift, opt.item, opt.sc, Object.assign({}, opt, { gap: gap, _obs: _obsCache }));
              if (snapped) return snapped;
              lastDropBlocked = true; return null;
            }
            const resolved = resolveOnSurface(hp.x, hp.z, s, lift, opt.item, opt.sc, opt);
            if (!resolved) { lastDropBlocked = true; return null; }
            return resolved;
          }
          return [hp.x, hp.z, s.z + lift];
        }
      }
      return null;
    }

    // encontra posição livre próxima a uma coordenada alvo (útil para devolver ao lugar com Q sem sobrepor outros itens)
    function freeSpotNear(pos, item, sc, surfaces, opt) {
      if (!pos || !item || !sc || !surfaces) return pos;
      for (let i = 0; i < surfaces.length; i++) {
        const s = surfaces[i];
        if (Math.abs(pos[2] - s.z) < 6 && pos[0] >= s.x0 - 15 && pos[0] <= s.x1 + 15 && pos[1] >= s.y0 - 15 && pos[1] <= s.y1 + 15) {
          const o2 = Object.assign({ maxR: 90 }, opt || {});
          const r = resolveOnSurface(pos[0], pos[1], s, pos[2] - s.z, item, sc, o2);
          if (r) return r;
        }
      }
      return pos;
    }

    // posição do cursor (pixels do palco) para o espaço da tela
    function ndc(x, y) { return [x / W * 2 - 1, -(y / H * 2 - 1)]; }

    function destroy() { setRender(false); if (!stage._keepFull) leaveFull(); offAll(); if (ro) { ro.disconnect(); ro = null; } }

    return { on: on, offAll: offAll, isFull: isFull, goFull: goFull, leaveFull: leaveFull, toggleFull: toggleFull, nitidez: nitidez, graficos: graficos,
      resize: resize, size: size, observe: observe, setRender: setRender, cast: cast, dropAt: dropAt,
      freeSpotNear: freeSpotNear, wasDropBlocked: wasDropBlocked, rawDropPos: rawDropPos, ndc: ndc, destroy: destroy };
  }
  root.EduSolosInteraction = createInteraction;
})(this);
