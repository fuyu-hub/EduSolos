// Motor dos ensaios do EduSolos: peças 3D que todo ensaio de bancada usa.
// Coordenadas do mundo (x, y, z) em cm: x ao longo da bancada, y em profundidade (0 = parede), z para cima.
// Three.js usa (x, z, y). K é o kit do laboratório (world.js) e M os materiais de engine/mats.js.
// Uso: const P = EduSolosModels(T, K, M);  P.room(grupo, ROOM, {...}); P.bench(grupo, 450, 90);
(function (root) {
  function createModels(T, K, M) {
    // ---- formas simples
    function canvasTex(w, h, draw) {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const t = new T.CanvasTexture(c);
      t.encoding = T.sRGBEncoding;
      t.userData = { c: c, draw: draw };
      draw(c.getContext('2d'), w, h);
      return t;
    }
    // redesenha um visor: aceita "12,34 g" e passa só o número para o visor de segmentos
    function redraw(t, arg) {
      if (t.userData.paint) {
        const s = String(arg == null ? '' : arg).replace(/\s*(kg|g|°C)$/, '');
        t.userData.paint(s, true);
        return;
      }
      const c = t.userData.c;
      t.userData.draw(c.getContext('2d'), c.width, c.height, arg);
      t.needsUpdate = true;
    }
    function put(p, o, shadow) { o.castShadow = shadow !== false; o.receiveShadow = true; p.add(o); return o; }
    function bx(p, x, y, z, w, d, h, m, shadow) { return K.box(p, x, y, z, w, d, h, m, shadow); }
    function cyl(p, cx, cy, z, r, h, m, n, rTop, open) {
      const g = new T.CylinderGeometry(rTop == null ? r : rTop, r, h, n || 32, 1, !!open);
      const o = new T.Mesh(g, m);
      o.position.set(cx, z + h / 2, cy);
      return put(p, o);
    }
    // perfil girado: pts = [[raio, altura], ...]
    function lathe(p, pts, m, x, y, z, n) {
      const g = new T.LatheGeometry(pts.map(function (q) { return new T.Vector2(q[0], q[1]); }), n || 40);
      const o = new T.Mesh(g, m);
      o.position.set(x || 0, z || 0, y || 0);
      return put(p, o);
    }
    function plane(p, w, h, m, x, y, z, rx, ry, rz) {
      const o = new T.Mesh(new T.PlaneGeometry(w, h), m);
      o.position.set(x, z, y);
      o.rotation.set(rx || 0, ry || 0, rz || 0);
      return put(p, o, false);
    }
    // placa de frente (+y) com textura
    function label(p, x, y, z, w, h, tex) {
      return plane(p, w, h, new T.MeshBasicMaterial({ map: tex }), x + w / 2, y, z + h / 2);
    }
    // pedra ou torrão irregular, achatado; o sorteio é fixo para a cena sair sempre igual
    let rseed = 7;
    function rock(p, x, y, r, m) {
      const g = new T.IcosahedronGeometry(r, 1), a = g.attributes.position;
      const ks = {};
      for (let i = 0; i < a.count; i++) {
        const key = Math.round(a.getX(i) * 100) + ',' + Math.round(a.getY(i) * 100) + ',' + Math.round(a.getZ(i) * 100);
        if (ks[key] == null) { rseed = (rseed * 16807) % 2147483647; ks[key] = 0.8 + (rseed / 2147483647) * 0.36; }
        const k = ks[key]; a.setXYZ(i, a.getX(i) * k, a.getY(i) * k * 0.62, a.getZ(i) * k);
      }
      g.computeVertexNormals();
      const o = new T.Mesh(g, m); o.position.set(x, 0, y); o.rotation.y = x * 0.7 + y; o.castShadow = true; p.add(o);
      o.userData.base = r; return o;
    }

    // ---- luz de sala: céu quente em cima, chão terroso embaixo e o sol do alto à esquerda
    function lights(scene, MT, o) {
      o = o || {};
      const hemi = new T.HemisphereLight(MT.col('#fffaf1'), MT.col('#7d7262'), 0.52);
      scene.add(hemi);
      scene.add(new T.AmbientLight(MT.col('#ffffff'), 0.08));
      const sun = new T.DirectionalLight(MT.col('#fff4e2'), 0.5);
      const LD = new T.Vector3(-0.2, 1, 0.6).normalize();
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.bias = -0.0003;
      sun.shadow.normalBias = 0.6;   // tira as listras de sombra das peças curvas (almofariz, bacia, cápsulas)
      sun.shadow.radius = 3;
      const tg = o.target || [260, 60, 60];
      sun.target.position.set(tg[0], tg[1], tg[2]);
      sun.position.copy(sun.target.position).addScaledVector(LD, 1200);
      Object.assign(sun.shadow.camera, o.shadow || { left: -380, right: 380, top: 240, bottom: -240, near: 100, far: 2600 });
      scene.add(sun); scene.add(sun.target);
      return { hemi: hemi, sun: sun };
    }

    // ---- sala: piso de cerâmica, forro, paredes bege, rodapé de granito,
    // janelas basculantes de vidro canelado e luminárias tubulares de LED
    // R = { x0, x1, y0, y1, h }; o.windows = [[x0, x1, z0, z1], ...]; o.lamps = { xs: [...], ys: [...] }
    function room(parent, R, o) {
      o = o || {};
      const g = new T.Group(); parent.add(g);
      const RW = R.x1 - R.x0, RD = R.y1 - R.y0;
      // piso de cerâmica com rejunte, o mesmo da vista geral do laboratório (placas de 60 cm)
      let fm = M.concrete;
      if (M.piso && M.piso.map) { fm = M.piso.clone(); fm.map = M.piso.map.clone(); fm.map.repeat.set(RW / 240, RD / 240); fm.map.needsUpdate = true; }
      bx(g, R.x0, R.y0, -2, RW, RD, 2, fm, false);
      bx(g, R.x0, R.y0, R.h, RW, RD, 3, M.forro, false);
      // o.noWalls: quem chama faz as paredes e o rodapé (a sala comum abre porta e janelas de verdade)
      if (!o.noWalls) {
        bx(g, R.x0, R.y0, 0, RW, 16, R.h, M.wall, false);
        bx(g, R.x0, R.y1 - 16, 0, RW, 16, R.h, M.wall, false);
        bx(g, R.x0 - 16, R.y0, 0, 16, RD, R.h, M.wallSide, false);
        bx(g, R.x1, R.y0, 0, 16, RD, R.h, M.wallSide, false);
        bx(g, R.x0, 0, 0, RW, 1.2, 8, M.graniteEdge, false);
        bx(g, R.x0, R.y1 - 17.2, 0, RW, 1.2, 8, M.graniteEdge, false);
        bx(g, R.x0, R.y0, 0, 1.2, RD, 8, M.graniteEdge, false);
        bx(g, R.x1 - 1.2, R.y0, 0, 1.2, RD, 8, M.graniteEdge, false);
      }
      g.traverse(function (q) { q.castShadow = false; });
      (o.windows || []).forEach(function (wd) { janela(g, wd[0], wd[1], wd[2], wd[3]); });
      if (o.lamps) {
        const lamps = new T.Group(); g.add(lamps);
        o.lamps.xs.forEach(function (lx) {
          o.lamps.ys.forEach(function (ly) {
            bx(lamps, lx - 62, ly - 5, R.h - 3, 124, 10, 3, M.ledHousing, false);
            bx(lamps, lx - 60, ly - 2, R.h - 3.6, 120, 4, 0.6, M.led, false);
          });
        });
      }
      return g;
    }
    function janela(room, x0, x1, z0, z1) {
      const g = new T.Group(); room.add(g);
      const w = x1 - x0, h = z1 - z0;
      plane(g, w, h, M.sky, x0 + w / 2, 0.3, z0 + h / 2);
      const n = Math.round(h / 9), sh = h / n;
      const mid = x0 + w / 2;
      [[x0 + 3, mid - 1.5], [mid + 1.5, x1 - 3]].forEach(function (s) {
        for (let i = 0; i < n; i++) {
          const q = bx(g, s[0], 3, z0 + i * sh + 1, s[1] - s[0], 0.4, sh - 0.6, M.frosted, false);
          q.rotation.x = -0.32;
        }
        // trilhos laterais das lâminas
        bx(g, s[0] - 0.6, 1, z0, 0.8, 4, h, M.frame, false);
        bx(g, s[1] - 0.2, 1, z0, 0.8, 4, h, M.frame, false);
      });
      bx(g, x0 - 3, 0.5, z0 - 3, w + 6, 5, 3, M.frame, false);
      bx(g, x0 - 3, 0.5, z1, w + 6, 5, 3, M.frame, false);
      bx(g, x0 - 3, 0.5, z0, 3, 5, h, M.frame, false);
      bx(g, x1, 0.5, z0, 3, 5, h, M.frame, false);
      bx(g, mid - 1.5, 0.5, z0, 3, 5, h, M.frame, false);
      bx(g, x0 - 6, 0, z0 - 5, w + 12, 9, 2, M.graniteEdge, false);              // peitoril
      g.traverse(function (q) { q.castShadow = false; });
      return g;
    }

    // ---- bancada: tampo de granito de 90 cm de fundo sobre pilares de alvenaria branca,
    // espelho na parede e prateleira de baixo. pillars: posições x dos pilares
    function bench(parent, BL, Z, o) {
      o = o || {};
      const g = new T.Group(); parent.add(g);
      bx(g, 0, 0, Z - 4, BL, 90, 4, M.granite);
      bx(g, 0, 86, Z - 7, BL, 4, 3, M.graniteEdge);
      bx(g, 0, 0, Z, BL, 1.6, 9, M.graniteEdge, false);
      const pil = o.pillars || (function () { const n = Math.max(2, Math.round(BL / 148)), a = []; for (let i = 0; i <= n; i++) a.push(Math.min(BL - 10, i * (BL - 10) / n)); return a; })();
      pil.forEach(function (px) {
        // pilar revestido de azulejo de 15 cm (como nas fotos), com as coordenadas de textura em cm reais
        const q = bx(g, px, 4, 0, 10, 80, Z - 7, M.azulejo || M.masonry);
        if (M.azulejo && q && q.geometry) {
          const uv = q.geometry.attributes.uv, fs = [[80, Z - 7], [80, Z - 7], [10, 80], [10, 80], [10, Z - 7], [10, Z - 7]];
          for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * fs[f][0] / 60, uv.getY(i) * fs[f][1] / 60); }
        }
        bx(g, px - 0.3, 4, 0, 10.6, 80.4, 7, M.plinth);
      });
      bx(g, 10, 4, 18, BL - 20, 74, 3, M.granite);
      return g;
    }

    return { canvasTex: canvasTex, redraw: redraw, put: put, bx: bx, cyl: cyl, lathe: lathe, plane: plane, label: label, rock: rock,
      lights: lights, room: room, janela: janela, bench: bench };
  }
  root.EduSolosModels = createModels;
})(this);
