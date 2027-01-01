// Motor dos ensaios do EduSolos: materiais e texturas, tudo desenhado em canvas, sem imagens externas.
// O laboratório e cada ensaio criam a sua instância (o laboratório apaga os materiais dele ao sair).
// Cores em sRGB (como no CSS) são convertidas para linear; o renderizador sai em sRGB.
(function (root) {
  const _texCache = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  const _tiledCache = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  const _sharedMatCache = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  const _envCache = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  const _envRTCache = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  let _lastEnv = null;

  // Mapa de ambiente procedural da sala do laboratório (teto com LEDs, janela fria, paredes bege, piso claro)
  // Gerado uma única vez por WebGLRenderer via PMREMGenerator (sem duplo tone-mapping e 100% file:// safe).
  function buildLabEnv(T, renderer) {
    if (!T || !renderer || !T.PMREMGenerator) return _lastEnv;
    if (_envCache && _envCache.has(renderer)) return _envCache.get(renderer);
    const prevTM = renderer.toneMapping;
    try {
      if (T.NoToneMapping != null) renderer.toneMapping = T.NoToneMapping;
      const pmrem = new T.PMREMGenerator(renderer);
      const envScene = new T.Scene();
      const disposables = [];
      function mkMat(r, g, b, side) {
        const m = new T.MeshBasicMaterial({ color: new T.Color(r, g, b), side: side != null ? side : T.FrontSide });
        disposables.push(m);
        return m;
      }
      function mkGeo(g) { disposables.push(g); return g; }

      // Caixa da sala clara e equilibrada (piso claro evita que metais vistos de cima fiquem escuros)
      const roomGeo = mkGeo(new T.BoxGeometry(24, 10, 20));
      const wallM = mkMat(0.80, 0.76, 0.68, T.BackSide);
      const wallSideM = mkMat(0.74, 0.70, 0.63, T.BackSide);
      const ceilM = mkMat(0.94, 0.95, 0.97, T.BackSide);
      const floorM = mkMat(0.68, 0.66, 0.62, T.BackSide);
      const room = new T.Mesh(roomGeo, [wallSideM, wallSideM, ceilM, floorM, wallM, wallM]);
      envScene.add(room);

      // 3 faixas de luminárias LED no teto (reflexos suaves e limpos, sem estourar o isométrico)
      const ledGeo = mkGeo(new T.PlaneGeometry(14, 1.35));
      const ledM = mkMat(1.75, 1.72, 1.65, T.DoubleSide);
      [-5.2, 0, 5.2].forEach(function (z) {
        const p = new T.Mesh(ledGeo, ledM);
        p.rotation.x = Math.PI / 2;
        p.position.set(0, 4.92, z);
        envScene.add(p);
      });

      // Painel de janela com luz natural fria
      const winGeo = mkGeo(new T.PlaneGeometry(12, 4.4));
      const winM = mkMat(1.52, 1.56, 1.62, T.DoubleSide);
      const win = new T.Mesh(winGeo, winM);
      win.position.set(-11.9, 1.2, -1);
      win.rotation.y = Math.PI / 2;
      envScene.add(win);

      // Rebatedor quente suave no lado oposto
      const warmGeo = mkGeo(new T.PlaneGeometry(10, 4.2));
      const warmM = mkMat(1.12, 1.04, 0.92, T.DoubleSide);
      const warm = new T.Mesh(warmGeo, warmM);
      warm.position.set(11.9, 0.6, 1.5);
      warm.rotation.y = -Math.PI / 2;
      envScene.add(warm);

      const rt = pmrem.fromScene(envScene, 0.04);
      const envTex = rt && rt.texture ? rt.texture : null;
      pmrem.dispose();
      disposables.forEach(function (d) { if (d && d.dispose) d.dispose(); });
      if (envTex) {
        _lastEnv = envTex;
        if (_envCache) _envCache.set(renderer, envTex);
        if (_envRTCache && rt) _envRTCache.set(renderer, rt);
      }
      return envTex;
    } catch (e) {
      return _lastEnv;
    } finally {
      renderer.toneMapping = prevTM;
    }
  }
  function disposeLabEnv(renderer) {
    if (!renderer) return;
    const rt = _envRTCache ? _envRTCache.get(renderer) : null;
    const tx = _envCache ? _envCache.get(renderer) : null;
    if (rt && rt.dispose) rt.dispose();
    else if (tx && tx.dispose) tx.dispose();
    if (_envRTCache) _envRTCache.delete(renderer);
    if (_envCache) _envCache.delete(renderer);
    if (_lastEnv === tx) _lastEnv = null;
  }
  function getLastEnv() { return _lastEnv; }

  function createAmoMats(T) {
    const doc = typeof document !== 'undefined' ? document : null;
    let seed = 1234;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

    function col(hex) { return new T.Color(hex).convertSRGBToLinear(); }
    function dummyTex(srgb) {
      const t = new T.DataTexture(new Uint8Array([200, 200, 200, 255]), 1, 1, T.RGBAFormat);
      t.wrapS = t.wrapT = T.RepeatWrapping;
      if (srgb !== false && T.sRGBEncoding != null) t.encoding = T.sRGBEncoding;
      t.userData = { c: null };
      t.needsUpdate = true;
      return t;
    }
    function canvas(w, h) {
      if (!doc || !doc.createElement) return null;
      const c = doc.createElement('canvas'); c.width = w; c.height = h; return c;
    }
    function texOf(c, srgb) {
      if (!c) return dummyTex(srgb);
      const t = new T.CanvasTexture(c);
      t.wrapS = t.wrapT = T.RepeatWrapping;
      if (srgb !== false) t.encoding = T.sRGBEncoding;
      t.anisotropy = 4;
      t.userData = { c: c };
      return t;
    }
    let tiledMap = _tiledCache ? _tiledCache.get(T) : null;
    if (!tiledMap && _tiledCache) { tiledMap = {}; _tiledCache.set(T, tiledMap); }
    function tiled(t, rx, ry, shared) {
      if (!t) return null;
      if (shared && tiledMap) {
        const k = t.uuid + '|' + rx + '|' + ry;
        if (tiledMap[k]) return tiledMap[k];
        const n = t.clone();
        n.repeat.set(rx, ry);
        n.userData = { shared: true };
        n.needsUpdate = true;
        tiledMap[k] = n;
        return n;
      }
      const n = t.clone();
      n.repeat.set(rx, ry);
      n.needsUpdate = true;
      return n;
    }
    function draw(w, h, fn, srgb) {
      const c = canvas(w, h);
      if (!c) return dummyTex(srgb);
      const g = c.getContext('2d');
      if (g) fn(g, w, h);
      return texOf(c, srgb);
    }
    function speck(g, w, h, n, cols, r0, r1) {
      for (let i = 0; i < n; i++) {
        g.fillStyle = cols[Math.floor(rnd() * cols.length)];
        const r = r0 + rnd() * (r1 - r0);
        g.beginPath(); g.ellipse(rnd() * w, rnd() * h, r, r * (0.5 + rnd() * 0.5), rnd() * 3.14, 0, 6.2832); g.fill();
      }
    }

    // ---- texturas (cacheadas por instância de THREE para não redesenhar 12.960 elipses a cada ensaio)
    const cached = _texCache ? _texCache.get(T) : null;
    const tex = cached || {};
    if (!cached) {
    // granito cinza como o das bancadas da UFCA
    tex.granite = draw(512, 512, function (g, w, h) {
      g.fillStyle = '#a7a39b'; g.fillRect(0, 0, w, h);
      speck(g, w, h, 9000, ['#8f8b84', '#9b978f', '#b4afa6', '#c0bbb1', '#a59f96'], 0.5, 1.6);
      speck(g, w, h, 2200, ['#4a4845', '#57544f', '#3c3a37'], 0.5, 1.4);
      speck(g, w, h, 1500, ['#dfdbd2', '#ebe7df'], 0.4, 1.2);
      speck(g, w, h, 260, ['rgba(140,112,92,.45)', 'rgba(118,96,82,.4)'], 0.8, 2.2);
    });
    // cimento queimado: cinza manchado, marcas de desempenadeira e juntas
    tex.concrete = draw(512, 512, function (g, w, h) {
      g.fillStyle = '#8d8f8c'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) {
        const x = rnd() * w, y = rnd() * h, r = 30 + rnd() * 90;
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        const d = rnd() < 0.5 ? 'rgba(70,72,70,' : 'rgba(168,170,166,';
        gr.addColorStop(0, d + (0.10 + rnd() * 0.12) + ')'); gr.addColorStop(1, d + '0)');
        g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      g.lineCap = 'round';
      for (let i = 0; i < 46; i++) {
        g.strokeStyle = 'rgba(' + (rnd() < 0.5 ? '60,62,60' : '190,192,188') + ',' + (0.05 + rnd() * 0.06) + ')';
        g.lineWidth = 6 + rnd() * 18;
        const x = rnd() * w, y = rnd() * h, a = rnd() * 6.28, L = 60 + rnd() * 140;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * 0.5 + 20, y + Math.sin(a) * L * 0.5 - 20, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
      }
      speck(g, w, h, 1400, ['rgba(40,40,40,.18)', 'rgba(220,220,215,.16)'], 0.4, 1.2);
      g.strokeStyle = 'rgba(60,60,58,.45)'; g.lineWidth = 2;
      g.strokeRect(1, 1, w - 2, h - 2);
    });
    // piso de cerâmica do laboratório: placas de 60 cm cinza-claro, cada uma num tom levemente diferente, com
    // rejunte fino. A textura cobre 2 × 2 placas (120 cm); repetir a cada 120 cm (MT.tiled ou o room de models.js)
    // piso: 4 x 4 placas de 60 cm por repetição (2,40 m), cada uma com um tom levemente diferente (umas mais
    // quentes, outras mais frias) e manchas suaves de porcelanato, para o chão não ficar xadrez de repetição
    tex.piso = draw(512, 512, function (g, w, h) {
      const P = w / 4;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const k = 0.92 + rnd() * 0.11, wq = (rnd() - 0.5) * 8;
        g.fillStyle = 'rgb(' + Math.round(206 * k + wq) + ',' + Math.round(203 * k + wq * 0.4) + ',' + Math.round(196 * k - wq * 0.5) + ')';
        g.fillRect(i * P, j * P, P, P);
        for (let m = 0; m < 5; m++) {
          const cx = i * P + rnd() * P, cy = j * P + rnd() * P, r = 10 + rnd() * 30;
          const rg = g.createRadialGradient(cx, cy, 0, cx, cy, r);
          const c = rnd() < 0.5 ? '255,255,255' : '120,114,104';
          rg.addColorStop(0, 'rgba(' + c + ',0.07)'); rg.addColorStop(1, 'rgba(' + c + ',0)');
          g.save(); g.beginPath(); g.rect(i * P, j * P, P, P); g.clip(); g.fillStyle = rg; g.fillRect(cx - r, cy - r, 2 * r, 2 * r); g.restore();
        }
      }
      speck(g, w, h, 4200, ['rgba(120,116,108,.10)', 'rgba(255,255,255,.14)', 'rgba(150,146,138,.08)'], 0.4, 1.3);
      // rejunte nas bordas de cada placa (metade em cada lado da emenda, para a repetição fechar)
      g.fillStyle = '#8b8378';
      for (let i = 0; i <= 4; i++) { g.fillRect(i * P - 1.3, 0, 2.6, h); g.fillRect(0, i * P - 1.3, w, 2.6); }
    });
    // rugosidade do piso cerâmico (linear): placas acetinadas (76-100) + rejunte fosco (#ebebeb)
    tex.pisoRough = draw(512, 512, function (g, w, h) {
      const P = w / 4;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const v0 = Math.round(76 + rnd() * 24);
        const v1 = Math.min(110, v0 + Math.round(6 + rnd() * 10));
        const cx = (i + 0.3 + rnd() * 0.4) * P, cy = (j + 0.3 + rnd() * 0.4) * P;
        const rg = g.createRadialGradient(cx, cy, P * 0.08, cx, cy, P * 0.85);
        rg.addColorStop(0, 'rgb(' + v0 + ',' + v0 + ',' + v0 + ')');
        rg.addColorStop(1, 'rgb(' + v1 + ',' + v1 + ',' + v1 + ')');
        g.fillStyle = rg;
        g.fillRect(i * P, j * P, P, P);
      }
      g.fillStyle = '#ebebeb';
      for (let i = 0; i <= 4; i++) { g.fillRect(i * P - 1.5, 0, 3.0, h); g.fillRect(0, i * P - 1.5, w, 3.0); }
    }, false);
    // relevo do piso cerâmico (linear): microtextura sutil + sulco do rejunte
    tex.pisoBump = draw(256, 256, function (g, w, h) {
      const P = w / 4;
      g.fillStyle = '#dcdcdc'; g.fillRect(0, 0, w, h);
      speck(g, w, h, 1400, ['rgba(255,255,255,.18)', 'rgba(140,140,140,.14)'], 0.4, 1.2);
      g.fillStyle = '#505050';
      for (let i = 0; i <= 4; i++) { g.fillRect(i * P - 1.0, 0, 2.0, h); g.fillRect(0, i * P - 1.0, w, 2.0); }
    }, false);
    // pintura de parede: quase branca, com manchas largas e bem fracas de rolo (multiplica a cor da parede);
    // repete a cada 2 m
    tex.parede = draw(256, 256, function (g, w, h) {
      g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) {
        const x = rnd() * w, y = rnd() * h, r = 14 + rnd() * 46, c = rnd() < 0.5 ? '255,255,255' : '214,210,204';
        for (let dx = -w; dx <= w; dx += w) for (let dy = -h; dy <= h; dy += h) {
          const rg = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
          rg.addColorStop(0, 'rgba(' + c + ',0.16)'); rg.addColorStop(1, 'rgba(' + c + ',0)');
          g.fillStyle = rg; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r);
        }
      }
      speck(g, w, h, 900, ['rgba(0,0,0,.035)', 'rgba(255,255,255,.06)'], 0.4, 1.0);
    });
    // relevo sutil de pintura a rolo (linear, seamless)
    tex.paredeBump = draw(256, 256, function (g, w, h) {
      g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 64; i++) {
        const x = rnd() * w, y = rnd() * h, r = 8 + rnd() * 24, v = rnd() < 0.5 ? 245 : 165;
        for (let dx = -w; dx <= w; dx += w) for (let dy = -h; dy <= h; dy += h) {
          const rg = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
          rg.addColorStop(0, 'rgba(' + v + ',' + v + ',' + v + ',0.20)');
          rg.addColorStop(1, 'rgba(' + v + ',' + v + ',' + v + ',0)');
          g.fillStyle = rg; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r);
        }
      }
      speck(g, w, h, 1800, ['rgba(255,255,255,.16)', 'rgba(90,90,90,.15)'], 0.4, 1.1);
    }, false);
    // reboco da fachada: grão mais grosso e manchas de tempo mais marcadas
    tex.reboco = draw(256, 256, function (g, w, h) {
      g.fillStyle = '#efefef'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) {
        const x = rnd() * w, y = rnd() * h, r = 10 + rnd() * 40, c = rnd() < 0.45 ? '255,255,255' : '206,200,189';
        for (let dx = -w; dx <= w; dx += w) for (let dy = -h; dy <= h; dy += h) {
          const rg = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
          rg.addColorStop(0, 'rgba(' + c + ',0.24)'); rg.addColorStop(1, 'rgba(' + c + ',0)');
          g.fillStyle = rg; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r);
        }
      }
      speck(g, w, h, 5000, ['rgba(0,0,0,.06)', 'rgba(255,255,255,.12)', 'rgba(120,110,95,.05)'], 0.4, 1.2);
    });
    // relevo de reboco externo (linear, seamless, mais marcante que a pintura interna)
    tex.rebocoBump = draw(256, 256, function (g, w, h) {
      g.fillStyle = '#c4c4c4'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 80; i++) {
        const x = rnd() * w, y = rnd() * h, r = 8 + rnd() * 30, v = rnd() < 0.5 ? 250 : 120;
        for (let dx = -w; dx <= w; dx += w) for (let dy = -h; dy <= h; dy += h) {
          const rg = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
          rg.addColorStop(0, 'rgba(' + v + ',' + v + ',' + v + ',0.28)');
          rg.addColorStop(1, 'rgba(' + v + ',' + v + ',' + v + ',0)');
          g.fillStyle = rg; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r);
        }
      }
      speck(g, w, h, 3600, ['rgba(255,255,255,.24)', 'rgba(65,65,65,.24)'], 0.4, 1.4);
    }, false);
    // relevo granular de solo (linear, seamless) para dar textura tátil às amostras sob luz PBR
    tex.soilBump = draw(256, 256, function (g, w, h) {
      g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 160; i++) {
        const x = rnd() * w, y = rnd() * h, r = 3 + rnd() * 14, v = rnd() < 0.5 ? 235 : 45;
        for (let dx = -w; dx <= w; dx += w) for (let dy = -h; dy <= h; dy += h) {
          const rg = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
          rg.addColorStop(0, 'rgba(' + v + ',' + v + ',' + v + ',0.36)');
          rg.addColorStop(1, 'rgba(' + v + ',' + v + ',' + v + ',0)');
          g.fillStyle = rg; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r);
        }
      }
      speck(g, w, h, 6500, ['rgba(255,255,255,.35)', 'rgba(20,20,20,.38)'], 0.5, 1.9);
    }, false);
    tex.soilBump.repeat.set(3, 3);
    // albedo granular neutro de solo (sRGB, seamless): multiplica pela cor de cada solo sem escurecer o conjunto
    tex.soil = draw(256, 256, function (g, w, h) {
      g.fillStyle = '#ece9e3'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 110; i++) {
        const x = rnd() * w, y = rnd() * h, r = 5 + rnd() * 18, v = rnd() < 0.5 ? 248 : 210;
        for (let dx = -w; dx <= w; dx += w) for (let dy = -h; dy <= h; dy += h) {
          const rg = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
          rg.addColorStop(0, 'rgba(' + v + ',' + Math.round(v * 0.98) + ',' + Math.round(v * 0.95) + ',0.24)');
          rg.addColorStop(1, 'rgba(' + v + ',' + v + ',' + v + ',0)');
          g.fillStyle = rg; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r);
        }
      }
      // microgrãos minerais (quartzo claro, feldspato e partículas escuras)
      speck(g, w, h, 4200, ['rgba(255,252,245,.34)', 'rgba(135,122,108,.26)', 'rgba(90,78,66,.22)'], 0.5, 1.8);
    });
    tex.soil.repeat.set(3, 3);
    // rugosidade granular de solo (linear, seamless): matriz fosca com microcristais ligeiramente mais lisos
    tex.soilRough = draw(256, 256, function (g, w, h) {
      g.fillStyle = '#e6e6e6'; g.fillRect(0, 0, w, h);
      speck(g, w, h, 3600, ['rgba(255,255,255,.28)', 'rgba(175,175,175,.32)'], 0.5, 1.7);
    }, false);
    tex.soilRough.repeat.set(3, 3);
    // azulejo branco de 15 cm com rejunte cinza (o tanque e a base dos balcões de alvenaria); 4 x 4 peças por repetição
    tex.azulejo = draw(256, 256, function (g, w, h) {
      const P = w / 4;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const k = 0.97 + rnd() * 0.04;
        g.fillStyle = 'rgb(' + Math.round(240 * k) + ',' + Math.round(242 * k) + ',' + Math.round(240 * k) + ')';
        g.fillRect(i * P, j * P, P, P);
      }
      g.fillStyle = '#a6aaa6';
      for (let i = 0; i <= 4; i++) { g.fillRect(i * P - 1, 0, 2, h); g.fillRect(0, i * P - 1, w, 2); }
    });
    // rugosidade e relevo do azulejo branco (linear): esmalte brilhante (44-58) + rejunte fosco e rebaixado
    tex.azulejoRough = draw(256, 256, function (g, w, h) {
      const P = w / 4;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const v = Math.round(44 + rnd() * 14);
        g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')';
        g.fillRect(i * P, j * P, P, P);
      }
      g.fillStyle = '#ebebeb';
      for (let i = 0; i <= 4; i++) { g.fillRect(i * P - 1.2, 0, 2.4, h); g.fillRect(0, i * P - 1.2, w, 2.4); }
    }, false);
    tex.azulejoBump = draw(256, 256, function (g, w, h) {
      const P = w / 4;
      g.fillStyle = '#e4e4e4'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#bcbcbc'; g.lineWidth = 2;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.strokeRect(i * P + 2, j * P + 2, P - 4, P - 4);
      g.fillStyle = '#484848';
      for (let i = 0; i <= 4; i++) { g.fillRect(i * P - 1, 0, 2, h); g.fillRect(0, i * P - 1, w, 2); }
    }, false);
    // forro de PVC branco em réguas (claro e limpo)
    tex.forro = draw(256, 256, function (g, w, h) {
      g.fillStyle = '#f8f8f5'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) {
        const y = i * 32;
        g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(0, y, w, 2);
        g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(0, y + 2, w, 1);
      }
    });
    // madeira das mãos de gral e dos bancos
    // alumínio escovado de laboratório (linhas finas de torno + leve desgaste metálico)
    tex.brushedAlu = draw(256, 256, function (g, w, h) {
      g.fillStyle = '#aeb5ba'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 24; i++) {
        const x = rnd() * w, y = rnd() * h, r = 24 + rnd() * 68;
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        const dark = rnd() < 0.55;
        gr.addColorStop(0, dark ? 'rgba(92,96,98,0.16)' : 'rgba(225,230,234,0.18)');
        gr.addColorStop(1, 'rgba(170,175,180,0)');
        g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      for (let y = 0; y < h; y += 1.5) {
        g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,' + (0.04 + rnd() * 0.08) + ')' : 'rgba(65,70,74,' + (0.04 + rnd() * 0.08) + ')';
        g.fillRect(0, y, w, 1);
      }
      speck(g, w, h, 420, ['rgba(85,80,72,0.14)', 'rgba(230,234,238,0.16)'], 0.6, 2.2);
    });
    tex.wood = draw(256, 256, function (g, w, h) {
      g.fillStyle = '#a7683a'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) {
        const x = rnd() * w, a = 0.08 + rnd() * 0.16;
        g.strokeStyle = rnd() < 0.6 ? 'rgba(80,40,18,' + a + ')' : 'rgba(220,160,110,' + a + ')';
        g.lineWidth = 0.8 + rnd() * 2.4;
        g.beginPath(); g.moveTo(x, 0);
        for (let y = 0; y <= h; y += 16) g.lineTo(x + Math.sin(y * 0.03 + i) * 4 + (rnd() - 0.5) * 2, y);
        g.stroke();
      }
    });
    // grade das prateleiras da estufa (com transparência)
    tex.grid = draw(128, 128, function (g, w, h) {
      g.clearRect(0, 0, w, h);
      g.strokeStyle = '#d9dee1'; g.lineWidth = 3;
      for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, h); g.stroke(); }
      g.lineWidth = 5; g.beginPath(); g.moveTo(0, 2); g.lineTo(w, 2); g.moveTo(0, h - 2); g.lineTo(w, h - 2); g.stroke();
    });
    // céu visto pela janela
    tex.sky = draw(128, 256, function (g, w, h) {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#8fbde4'); gr.addColorStop(0.6, '#cfe3f2'); gr.addColorStop(1, '#e8efe4');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#7f9a6c';
      for (let x = 0; x < w; x += 3) { const y = h * 0.74 + Math.sin(x * 0.4) * 6 + Math.sin(x * 1.3) * 3; g.fillRect(x, y, 3, h - y); }
      g.fillStyle = '#9aa894'; g.fillRect(0, h * 0.9, w, h * 0.1);
    });

    // texturas de iluminação LED, AO de contato/cantos e manchas de sol das janelas
    tex.ledDiffuser = draw(128, 32, function (g, w, h) {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#cfd4d8');
      gr.addColorStop(0.18, '#f5f7f8');
      gr.addColorStop(0.5, '#ffffff');
      gr.addColorStop(0.82, '#f5f7f8');
      gr.addColorStop(1, '#cfd4d8');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
    tex.ledDiffuser.wrapS = tex.ledDiffuser.wrapT = T.ClampToEdgeWrapping;
    tex.ledGlow = draw(128, 64, function (g, w, h) {
      g.clearRect(0, 0, w, h);
      g.save();
      g.translate(w / 2, h / 2);
      g.scale(1, h / w);
      const rg = g.createRadialGradient(0, 0, 2, 0, 0, w / 2);
      rg.addColorStop(0, 'rgba(255,253,244,0.85)');
      rg.addColorStop(0.35, 'rgba(255,251,236,0.42)');
      rg.addColorStop(0.72, 'rgba(246,248,255,0.12)');
      rg.addColorStop(1, 'rgba(246,248,255,0)');
      g.fillStyle = rg;
      g.fillRect(-w / 2, -w / 2, w, w);
      g.restore();
    });
    tex.ledGlow.wrapS = tex.ledGlow.wrapT = T.ClampToEdgeWrapping;
    tex.aoContact = draw(64, 64, function (g, w, h) {
      g.clearRect(0, 0, w, h);
      const rg = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
      rg.addColorStop(0, 'rgba(18,16,14,0.72)');
      rg.addColorStop(0.45, 'rgba(18,16,14,0.42)');
      rg.addColorStop(0.78, 'rgba(18,16,14,0.12)');
      rg.addColorStop(1, 'rgba(18,16,14,0)');
      g.fillStyle = rg; g.fillRect(0, 0, w, h);
    });
    tex.aoContact.wrapS = tex.aoContact.wrapT = T.ClampToEdgeWrapping;
    tex.aoCorner = draw(16, 64, function (g, w, h) {
      g.clearRect(0, 0, w, h);
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, 'rgba(24,20,16,0.46)');
      gr.addColorStop(0.35, 'rgba(24,20,16,0.18)');
      gr.addColorStop(1, 'rgba(24,20,16,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    });
    tex.aoCorner.wrapS = tex.aoCorner.wrapT = T.ClampToEdgeWrapping;
    tex.sunPatch = draw(128, 128, function (g, w, h) {
      g.clearRect(0, 0, w, h);
      const rg = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.56);
      rg.addColorStop(0, 'rgba(255,244,212,0.58)');
      rg.addColorStop(0.65, 'rgba(255,240,204,0.34)');
      rg.addColorStop(1, 'rgba(255,236,196,0)');
      g.fillStyle = rg; g.fillRect(8, 8, w - 16, h - 16);
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = 'rgba(0,0,0,0.82)';
      g.fillRect(w * 0.475, 0, w * 0.05, h);
      g.fillRect(0, h * 0.34, w, h * 0.045);
      g.fillRect(0, h * 0.64, w, h * 0.045);
      g.globalCompositeOperation = 'source-over';
    });
    tex.sunPatch.wrapS = tex.sunPatch.wrapT = T.ClampToEdgeWrapping;

    // (as texturas de aço escovado, alumínio, porcelana, plástico, pintura, borracha e parede lisa saíram: nenhum material as usava)
      Object.keys(tex).forEach(function (k) { tex[k].userData = Object.assign(tex[k].userData || {}, { shared: true }); });
      if (_texCache) _texCache.set(T, tex);
    }

    // ---- materiais
    function std(o) {
      const p = Object.assign({}, o);
      if (typeof p.color === 'string') p.color = col(p.color);
      if (typeof p.emissive === 'string') p.emissive = col(p.emissive);
      return new T.MeshStandardMaterial(p);
    }
    function basic(o) {
      const p = Object.assign({}, o);
      if (typeof p.color === 'string') p.color = col(p.color);
      return new T.MeshBasicMaterial(p);
    }
    // materiais leves: Lambert para o que é fosco, Phong (brilho simples) para metal, vidro e porcelana.
    // Só granito, madeira, forro, grade e céu têm textura.
    function lam(c, map, x) { return new T.MeshLambertMaterial(Object.assign({ color: col(c), map: map || null }, x || {})); }
    function pho(c, sh, sp, x) { return new T.MeshPhongMaterial(Object.assign({ color: col(c), shininess: sh, specular: col(sp || '#ffffff') }, x || {})); }
    // PBR seletivo otimizado para iGPU: MeshStandardMaterial em metais, porcelana, vidro, granito e azulejo;
    // Lambert leve nas superfícies foscas/grandes para evitar lag spike de compilação GLSL e manter FPS alto.
    const M = {
      steel: std({ color: '#b2bbc3', map: tex.brushedAlu, metalness: 0.84, roughness: 0.30, envMapIntensity: 1.18 }),
      aluD: std({ color: '#b5bec6', map: tex.brushedAlu, metalness: 0.84, roughness: 0.30, envMapIntensity: 1.18, side: T.DoubleSide }),
      inoxD: std({ color: '#bac3cb', map: tex.brushedAlu, metalness: 0.85, roughness: 0.28, envMapIntensity: 1.20, side: T.DoubleSide }),
      steelDark: std({ color: '#747f88', metalness: 0.62, roughness: 0.42, envMapIntensity: 1.0 }),
      alum: std({ color: '#b2bbc3', map: tex.brushedAlu, metalness: 0.84, roughness: 0.30, envMapIntensity: 1.18 }),
      chrome: std({ color: '#e6ebee', metalness: 0.82, roughness: 0.16, envMapIntensity: 1.15 }),
      brass: std({ color: '#dfb25c', metalness: 0.85, roughness: 0.24, envMapIntensity: 1.32 }),
      porc: std({ color: '#f7f5f0', metalness: 0.0, roughness: 0.20, envMapIntensity: 0.75 }),
      porcIn: std({ color: '#f7f5f0', metalness: 0.0, roughness: 0.24, envMapIntensity: 0.70 }),
      rubber: lam('#2b2f33'),
      wood: lam('#ffffff', tex.wood),
      plastic: lam('#e8e2d4'),
      plasticDark: lam('#3d464d'),
      plasticGray: lam('#636d73'),
      keyGray: lam('#d2d5d3'),
      paint: lam('#eeede8'),
      paintGray: lam('#748087'),
      gasket: lam('#34393d'),
      mesh: lam('#8a8f8f'),
      glass: std({ color: '#e6f5fa', metalness: 0.14, roughness: 0.06, transparent: true, opacity: 0.26, depthWrite: false, envMapIntensity: 1.50 }),
      glassEdge: std({ color: '#cbe4ec', metalness: 0.12, roughness: 0.12, transparent: true, opacity: 0.48, depthWrite: false, envMapIntensity: 1.15 }),
      frosted: lam('#eef4f6', null, { transparent: true, opacity: 0.6, depthWrite: false }),
      silica: lam('#5e8fd0'),
      grid: lam('#ffffff', tex.grid, { transparent: true, alphaTest: 0.4, side: T.DoubleSide }),
      granite: lam('#ffffff', tiled(tex.granite, 6, 1.2, true)),
      graniteEdge: lam('#ffffff', tiled(tex.granite, 6, 0.08, true)),
      concrete: lam('#c6c5bf'),
      piso: lam('#ffffff', tex.piso),
      wall: lam('#e8d7bc', tex.parede),
      wallSide: lam('#dfcbad', tex.parede),
      forro: lam('#ffffff', tiled(tex.forro, 2, 9, true)),
      masonry: lam('#ece5d6'),
      azulejo: lam('#ffffff', tex.azulejo),
      plinth: lam('#b9ad97'),
      frame: lam('#f6f6f3'),
      led: basic({ color: '#d0d5d9', map: tex.ledDiffuser, toneMapped: false }),
      ledHousing: lam('#e6e7e6'),
      sky: basic({ color: '#ffffff', map: tex.sky }),
      shelf: lam('#b49f7c'),
      shelfDark: lam('#8c7a5e'),
      paperTag: lam('#ffffff'),
      foot: lam('#2a2e32')
    };
    tex.sky.encoding = T.sRGBEncoding;

    // ---- visor de sete segmentos (cristal líquido)
    const SEG = { '0': 'abcdef', '1': 'bc', '2': 'abdeg', '3': 'abcdg', '4': 'bcfg', '5': 'acdfg', '6': 'acdefg', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', '-': 'g', ' ': '' };
    function seg7(g, ch, x, y, dw, dh, on, off) {
      const t = Math.max(2, dw * 0.17), sk = dw * 0.1;
      const P = {
        a: [x + t * 0.6, y, dw - t * 1.2, t, 0], d: [x + t * 0.6, y + dh - t, dw - t * 1.2, t, 0], g: [x + t * 0.6, y + dh / 2 - t / 2, dw - t * 1.2, t, 0],
        f: [x, y + t * 0.6, t, dh / 2 - t * 0.9, 1], b: [x + dw - t, y + t * 0.6, t, dh / 2 - t * 0.9, 1],
        e: [x, y + dh / 2 + t * 0.3, t, dh / 2 - t * 0.9, 1], c: [x + dw - t, y + dh / 2 + t * 0.3, t, dh / 2 - t * 0.9, 1]
      };
      const lit = SEG[ch] || '';
      Object.keys(P).forEach(function (k) {
        const s = P[k];
        g.fillStyle = lit.indexOf(k) >= 0 ? on : off;
        g.save(); g.translate(sk * (1 - (s[1] - y) / dh), 0);
        g.beginPath();
        if (s[4] === 0) { g.moveTo(s[0], s[1] + s[3] / 2); g.lineTo(s[0] + s[3] / 2, s[1]); g.lineTo(s[0] + s[2] - s[3] / 2, s[1]); g.lineTo(s[0] + s[2], s[1] + s[3] / 2); g.lineTo(s[0] + s[2] - s[3] / 2, s[1] + s[3]); g.lineTo(s[0] + s[3] / 2, s[1] + s[3]); }
        else { g.moveTo(s[0] + s[2] / 2, s[1]); g.lineTo(s[0] + s[2], s[1] + s[2] / 2); g.lineTo(s[0] + s[2], s[1] + s[3] - s[2] / 2); g.lineTo(s[0] + s[2] / 2, s[1] + s[3]); g.lineTo(s[0], s[1] + s[3] - s[2] / 2); g.lineTo(s[0], s[1] + s[2] / 2); }
        g.closePath(); g.fill(); g.restore();
      });
    }
    // texto como "12,34" com a unidade ao lado; ok = sinal de estável
    function lcdTex(o) {
      o = Object.assign({ w: 320, h: 96, digits: 6, unit: 'g', bg: '#b7c2b0', on: '#1b221e', off: 'rgba(27,34,30,.07)', label: '' }, o);
      const c = canvas(o.w, o.h);
      const t = texOf(c);
      function paint(txt, stable) {
        if (!c) return;
        const g = c.getContext('2d');
        if (!g) return;
        const W = o.w, H = o.h;
        const gr = g.createLinearGradient(0, 0, 0, H);
        gr.addColorStop(0, o.bg); gr.addColorStop(1, o.bg2 || (o.bg === '#b7c2b0' ? '#a3ad9b' : o.bg));
        g.fillStyle = gr; g.fillRect(0, 0, W, H);
        g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4; g.strokeRect(2, 2, W - 4, H - 4);
        const unitW = W * 0.13, dh = H * 0.6, dw = dh * 0.5, gap = dw * 0.32, y = H * 0.24;
        // separa dígitos e vírgula
        const chars = []; let commaAt = -1;
        String(txt).split('').forEach(function (ch) { if (ch === ',' || ch === '.') commaAt = chars.length; else chars.push(ch); });
        while (chars.length < o.digits) { chars.unshift(' '); if (commaAt >= 0) commaAt++; }
        const total = o.digits * (dw + gap);
        let x = W - unitW - 10 - total;
        for (let i = 0; i < chars.length; i++) {
          seg7(g, chars[i], x, y, dw, dh, o.on, o.off);
          if (commaAt === i + 1) { g.fillStyle = o.on; g.beginPath(); g.arc(x + dw + gap * 0.45, y + dh - 2, Math.max(2, dw * 0.12), 0, 6.3); g.fill(); }
          x += dw + gap;
        }
        g.fillStyle = o.on; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
        g.font = '600 ' + Math.round(H * 0.26) + 'px Arial, sans-serif';
        g.fillText(o.unit, W - unitW - 2, y + dh);
        g.font = '600 ' + Math.round(H * 0.15) + 'px Arial, sans-serif';
        g.fillStyle = stable ? o.on : o.off;
        g.fillText('→0←', 10, H * 0.2);
        if (o.label) { g.fillStyle = o.on; g.fillText(o.label, W - unitW - 2, H * 0.2); }
        g.fillStyle = stable ? o.on : o.off;
        g.beginPath(); g.arc(14, H * 0.6, H * 0.06, 0, 6.3); g.fill();
        t.needsUpdate = true;
      }
      t.userData.paint = paint;
      paint('0', true);
      return t;
    }
    // placa com texto (etiquetas, marca de modelo, números)
    function plateTex(lines, o) {
      o = Object.assign({ w: 256, h: 96, bg: '#ffffff', fg: '#14213d', font: 'Arial, sans-serif', align: 'center', weight: 600 }, o);
      return draw(o.w, o.h, function (g, W, H) {
        if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, W, H); } else g.clearRect(0, 0, W, H);
        g.fillStyle = o.fg; g.textAlign = o.align; g.textBaseline = 'middle';
        const n = lines.length;
        lines.forEach(function (ln, i) {
          let sz = Math.round(H / n * (i === 0 ? 0.62 : 0.5));
          g.font = o.weight + ' ' + sz + 'px ' + o.font;
          const mw = g.measureText(ln).width, lim = W - 20;
          if (mw > lim) { sz = Math.floor(sz * lim / mw); g.font = o.weight + ' ' + sz + 'px ' + o.font; }
          g.fillText(ln, o.align === 'left' ? 10 : W / 2, H * (i + 0.55) / n);
        });
      });
    }

    function matKey(prefix, p) {
      return [
        prefix,
        p.color != null ? (p.color.isColor ? p.color.getHexString() : String(p.color)) : '',
        p.map ? p.map.uuid : '',
        p.transparent ? 1 : 0,
        p.opacity != null ? p.opacity : 1,
        p.side != null ? p.side : T.FrontSide,
        p.depthWrite === false ? 0 : 1,
        p.alphaTest || 0,
        p.emissive != null ? (p.emissive.isColor ? p.emissive.getHexString() : String(p.emissive)) : '',
        p.shininess != null ? p.shininess : '',
        p.specular != null ? (p.specular.isColor ? p.specular.getHexString() : String(p.specular)) : '',
        p.roughness != null ? p.roughness : '',
        p.metalness != null ? p.metalness : '',
        p.envMapIntensity != null ? p.envMapIntensity : '',
        p.roughnessMap ? p.roughnessMap.uuid : '',
        p.bumpMap ? p.bumpMap.uuid : '',
        p.bumpScale != null ? p.bumpScale : '',
        p.toneMapped === false ? 0 : 1
      ].join('|');
    }
    let _sharedCache = _sharedMatCache && _sharedMatCache.get(T);
    if (!_sharedCache) {
      _sharedCache = {};
      if (_sharedMatCache) _sharedMatCache.set(T, _sharedCache);
    }
    function lamShared(c, map, x) {
      const p = Object.assign({ color: col(c), map: map || null }, x || {});
      if (typeof p.emissive === 'string') p.emissive = col(p.emissive);
      const k = matKey('lam', p);
      if (!_sharedCache[k]) {
        const m = new T.MeshLambertMaterial(p);
        m.userData = Object.assign({}, m.userData || {}, { shared: true });
        _sharedCache[k] = m;
      }
      return _sharedCache[k];
    }
    function phoShared(hex, shininess, specHex, x) {
      const p = Object.assign({ color: col(hex), shininess: shininess != null ? shininess : 45 }, x || {});
      if (specHex) p.specular = col(specHex);
      if (typeof p.emissive === 'string') p.emissive = col(p.emissive);
      const k = matKey('pho', p);
      if (!_sharedCache[k]) {
        const m = new T.MeshPhongMaterial(p);
        m.userData = Object.assign({}, m.userData || {}, { shared: true });
        _sharedCache[k] = m;
      }
      return _sharedCache[k];
    }
    function stdShared(o) {
      const p = Object.assign({}, o || {});
      if (typeof p.color === 'string') p.color = col(p.color);
      if (typeof p.emissive === 'string') p.emissive = col(p.emissive);
      const k = matKey('std', p);
      if (!_sharedCache[k]) {
        const m = new T.MeshStandardMaterial(p);
        m.userData = Object.assign({}, m.userData || {}, { shared: true });
        _sharedCache[k] = m;
      }
      return _sharedCache[k];
    }
    function basicShared(hex, x) {
      const p = Object.assign({ color: typeof hex === 'string' ? col(hex) : hex }, x || {});
      const k = matKey('bas', p);
      if (!_sharedCache[k]) {
        const m = new T.MeshBasicMaterial(p);
        m.userData = Object.assign({}, m.userData || {}, { shared: true });
        _sharedCache[k] = m;
      }
      return _sharedCache[k];
    }
    return { T: T, col: col, std: std, lam: lam, pho: pho, basic: basic, lamShared: lamShared, phoShared: phoShared, stdShared: stdShared, basicShared: basicShared, tex: tex, M: M, tiled: tiled, draw: draw, lcdTex: lcdTex, plateTex: plateTex, labEnv: function (arg1, arg2) { return buildLabEnv(T, arg2 !== undefined ? arg2 : arg1); }, disposeLabEnv: disposeLabEnv, lastEnv: getLastEnv };
  }
  createAmoMats.labEnv = function (arg1, arg2) {
    return arg2 !== undefined ? buildLabEnv(arg1, arg2) : buildLabEnv(root.THREE, arg1);
  };
  createAmoMats.disposeLabEnv = disposeLabEnv;
  createAmoMats.lastEnv = getLastEnv;
  root.EduSolosMats = createAmoMats;
  root.EduSolosAmoMats = createAmoMats;   // nome antigo, ainda aceito
})(this);
