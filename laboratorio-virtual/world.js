// Laboratório de ensaios do EduSolos e o campo ao lado, num só ambiente 3D.
// Unidades em cm, as mesmas dos desenhos em SVG: x corre para a direita e
// para baixo na tela, y para a esquerda e para baixo, z para cima.
// No Three.js o eixo vertical é Y, então um ponto (x, y, z) vira (x, z, y).
(function (root) {
  function build(THREE, opt) {
    opt = opt || {};
    const tex = opt.tex || {};
    // opt.mats: os materiais do motor dos ensaios (engine/mats.js). Com eles, a vista geral usa as mesmas
    // cores e texturas: parede bege, piso de cimento, bancada de granito, metais e vidro com brilho.
    const MT = opt.mats || (root.EduSolosMats ? root.EduSolosMats(THREE) : null), MM = MT ? MT.M : null;
    const COR = '#b5623a';
    const scene = new THREE.Scene();

    // ------------------------------------------------ materiais
    const mats = {};
    function mat(c, extra) {
      if (c && c.isMaterial) return c;
      if (MM && !extra && SAME[c]) return SAME[c];
      if (MT && MT.lamShared && typeof c === 'string') return MT.lamShared(c, null, extra);
      const key = c + JSON.stringify(extra || {});
      if (!mats[key]) mats[key] = new THREE.MeshLambertMaterial(Object.assign({ color: c }, extra || {}));
      return mats[key];
    }
    const STEEL = '#e4e9ec', STEEL2 = '#c9d1d6', PORC = '#f4f2ec', BRASS = '#ddb25a', DARK = '#2f3a40',
      BLUEG = '#5d7a8c', WATER = '#8fd0f2', LEG = '#3f4c54';
    // as cores de material da vista geral que têm um par no ensaio 1
    const SAME = MM ? { '#e4e9ec': MM.steel, '#c9d1d6': MM.alum, '#f4f2ec': MM.porc, '#ddb25a': MM.brass, '#2f3a40': MM.plasticDark, '#3f4c54': MM.steelDark } : {};
    const soilMat = new THREE.MeshLambertMaterial({ color: tex.soil ? '#ffffff' : COR, map: tex.soil || null });
    const glassMat = MM ? MM.glass : new THREE.MeshLambertMaterial({ color: '#eaf5fa', transparent: true, opacity: 0.38, depthWrite: false });
    const waterMat = new THREE.MeshLambertMaterial({ color: WATER, transparent: true, opacity: 0.7, depthWrite: false });
    const waterSolid = mat(WATER);
    const soilClones = [];
    function soilRep(rx, ry, base) {
      if (!tex.soil) return mat(base || COR);
      const t = tex.soil.clone();
      t.needsUpdate = true;
      soilClones.push(t);   // as cópias usam o mesmo canvas, mas cada uma precisa de needsUpdate quando o solo troca
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      return new THREE.MeshLambertMaterial({ color: base ? base : '#ffffff', map: t });
    }

    // ------------------------------------------------ peças básicas
    function V(x, y, z) { return new THREE.Vector3(x, z, y); }
    function put(parent, mesh, shadow) {
      const mt = mesh.material;
      const isTrans = Array.isArray(mt) ? mt.every(function (m) { return m && m.transparent; }) : !!(mt && mt.transparent);
      mesh.castShadow = shadow !== false && !isTrans;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    }
    // caixa pelo canto (x, y, z): largura w em x, profundidade d em y, altura h em z
    function box(p, x, y, z, w, d, h, m, shadow) {
      const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), Array.isArray(m) ? m : mat(m));
      o.position.set(x + w / 2, z + h / 2, y + d / 2);
      return put(p, o, shadow);
    }
    // caixa pelo centro da base
    function cbox(p, cx, cy, z, w, d, h, m, shadow) { return box(p, cx - w / 2, cy - d / 2, z, w, d, h, m, shadow); }
    // cilindro em pé com base no centro (cx, cy, z)
    const _dsMatCache = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
    function getDS(m) {
      if (!m || !m.isMaterial) return m;
      if (m.side === THREE.DoubleSide) return m;
      if (_dsMatCache && _dsMatCache.has(m)) return _dsMatCache.get(m);
      const dm = m.clone(); dm.side = THREE.DoubleSide;
      if (dm.userData) delete dm.userData.shared;
      if (_dsMatCache) _dsMatCache.set(m, dm);
      return dm;
    }
    function cyl(p, cx, cy, z, r, h, m, n, rTop, open) {
      const g = new THREE.CylinderGeometry(rTop == null ? r : rTop, r, h, n || 28, 1, !!open);
      let mm;
      if (open) {
        if (m && m.isMaterial) mm = getDS(m);
        else mm = mat(m, { side: THREE.DoubleSide });
      } else mm = m && m.isMaterial ? m : mat(m);
      const o = new THREE.Mesh(g, mm);
      o.position.set(cx, z + h / 2, cy);
      return put(p, o);
    }
    function disc(p, cx, cy, z, r, m, n) { return cyl(p, cx, cy, z, r, 0.15, m, n || 28); }
    // bastão entre dois pontos
    function rod(p, a, b, r, m, n) {
      const A = V(a[0], a[1], a[2]), B = V(b[0], b[1], b[2]);
      const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), n || 10), mat(m));
      o.position.copy(A).add(B).multiplyScalar(0.5);
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
      return put(p, o);
    }
    function cylX(p, x, cy, cz, r, len, m, n) { return rod(p, [x, cy, cz], [x + len, cy, cz], r, m, n || 24); }
    function cylY(p, cx, y, cz, r, len, m, n) { return rod(p, [cx, y, cz], [cx, y + len, cz], r, m, n || 24); }
    function hose(p, pts, r, m) {
      const c = new THREE.CatmullRomCurve3(pts.map(function (q) { return V(q[0], q[1], q[2]); }));
      return put(p, new THREE.Mesh(new THREE.TubeGeometry(c, 24, r, 8), mat(m)));
    }
    function sphere(p, cx, cy, cz, r, m, sz) {
      const o = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), mat(m));
      o.position.set(cx, cz, cy);
      if (sz) o.scale.y = sz;
      return put(p, o);
    }
    // vasilha aberta (almofariz, cápsula, concha): perfil girado
    function bowl(p, cx, cy, z, rb, rt, h, m) {
      const pts = [new THREE.Vector2(0, 0)];
      for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(rb + (rt - rb) * Math.pow(t, 0.7), h * t)); }
      for (let i = 10; i >= 0; i--) { const t = i / 10; pts.push(new THREE.Vector2((rb + (rt - rb) * Math.pow(t, 0.7)) * 0.86, 0.12 * h + h * 0.88 * t)); }
      pts.push(new THREE.Vector2(0, 0.12 * h));
      const bm = m && m.isMaterial ? getDS(m) : mat(m, { side: THREE.DoubleSide });
      const o = new THREE.Mesh(new THREE.LatheGeometry(pts, 36), bm);
      o.position.set(cx, z, cy);
      return put(p, o);
    }
    // bandeja de aço aberta em cima (paredes apoiadas sobre o fundo e encaixadas sem sobreposição/Z-fighting)
    function tray(p, x, y, z, w, d, h, m) {
      const REC = root.EduSolosModels && root.EduSolosModels.recipientes;
      if (REC && REC.chapa) { const g = pivot(p, x + w / 2, y + d / 2, z); REC.chapa({ T: THREE, put: put }, g, { w: w, d: d, h: h, piso: 0.8, r: Math.min(2.4, d * 0.07), mat: mat(m) }); return g; }
      const t = 0.8, hw = Math.max(0.2, h - t);
      box(p, x, y, z, w, d, t, m);
      box(p, x, y, z + t, w, 1, hw, m);
      box(p, x, y + d - 1, z + t, w, 1, hw, m);
      box(p, x, y + 1, z + t, 1, Math.max(0.2, d - 2), hw, m);
      box(p, x + w - 1, y + 1, z + t, 1, Math.max(0.2, d - 2), hw, m);
    }
    // anel (dinamométrico) em pé, de frente para +y
    function ring(p, cx, cy, cz, R, t, m) {
      const o = new THREE.Mesh(new THREE.TorusGeometry(R, t, 10, 36), mat(m));
      o.position.set(cx, cz, cy);
      return put(p, o);
    }
    // prisma: perfil no plano x-z, estendido em y de y0 a y1
    function prism(p, pts, y0, y1, m) {
      const s = new THREE.Shape(pts.map(function (q) { return new THREE.Vector2(q[0], q[1]); }));
      const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false });
      const o = new THREE.Mesh(g, mat(m));
      o.position.set(0, 0, y0);
      return put(p, o);
    }
    function group(parent, key, zone) {
      const g = new THREE.Group();
      g.userData.key = key;
      if (zone) g.userData.zone = zone;
      parent.add(g);
      return g;
    }
    // ciclo que avança e volta suave ao começo, sem salto
    function loop(u) { const p = u % 1; return p < 0.85 ? p / 0.85 : 0.5 + 0.5 * Math.cos((p - 0.85) / 0.15 * Math.PI); }
    function pivot(parent, x, y, z) {
      const g = new THREE.Group();
      g.position.set(x, z, y);
      parent.add(g);
      return g;
    }
    // placa fina na face da frente (normal +y), de x0 a x1 e de z0 a z1
    function front(p, x0, x1, yf, z0, z1, m, t) { return box(p, x0, yf, z0, x1 - x0, t || 0.3, z1 - z0, m, false); }
    // visor: o texto vem de uma textura feita pela página; sem ela, um retângulo escuro
    const dispMats = {};
    function dispMat(txt, col) {
      const k = txt + col;
      if (!dispMats[k]) dispMats[k] = opt.text ? new THREE.MeshBasicMaterial({ map: opt.text(txt, col) }) : mat('#0f1a1f');
      return dispMats[k];
    }
    const DM = mat('#0f1a1f');
    function display(p, x0, x1, yf, z0, z1, txt, col) {
      const m = dispMat(txt, col || '#7dffb0');
      return box(p, x0, yf, z0, x1 - x0, 0.35, z1 - z0, [DM, DM, DM, DM, m, DM], false);
    }
    function displayX(p, xf, y0, y1, z0, z1, txt, col) {
      const m = dispMat(txt, col || '#7dffb0');
      return box(p, xf, y0, z0, 0.35, y1 - y0, z1 - z0, [m, DM, DM, DM, DM, DM], false);
    }
    // relógio comparador de frente para +y (face 'y') ou +x (face 'x'); devolve o ponteiro
    const dialFace = tex.dial ? new THREE.MeshLambertMaterial({ map: tex.dial }) : mat('#ffffff');
    function dial(p, cx, cy, cz, r, face) {
      const fx = face === 'x';
      if (fx) cylX(p, cx - 0.3 * r, cy, cz, r, 0.3 * r, STEEL, 24);
      else cylY(p, cx, cy - 0.3 * r, cz, r, 0.3 * r, STEEL, 24);
      const f = new THREE.Mesh(new THREE.CircleGeometry(r * 0.9, 28), dialFace);
      f.position.copy(V(cx + (fx ? 0.02 : 0), cy + (fx ? 0 : 0.02), cz));
      if (fx) f.rotation.y = Math.PI / 2;
      p.add(f);
      const pv = pivot(p, cx + (fx ? 0.08 : 0), cy + (fx ? 0 : 0.08), cz);
      if (fx) pv.rotation.y = Math.PI / 2;
      const nd = new THREE.Mesh(new THREE.BoxGeometry(0.14 * r, 0.72 * r, 0.05), mat('#d23a1c'));
      nd.position.set(0, 0.32 * r, 0);
      pv.add(nd);
      const hub = new THREE.Mesh(new THREE.CircleGeometry(0.12 * r, 12), mat('#14213d'));
      hub.position.z = 0.04;
      pv.add(hub);
      return pv;
    }
    function balanca(p, cx, cy, z, txt) {
      if (root.EduSolosModels && root.EduSolosModels.balancas) {
        return root.EduSolosModels.balancas.compacta(
          { T: THREE, MT: MT, M: MM, box: box, cyl: cyl, front: front, display: display, mat: mat, STEEL: STEEL },
          p, cx, cy, z, txt
        );
      }
      const w = 22, d = 26, h = 7, x0 = cx - w / 2, y0 = cy - d / 2;
      box(p, x0, y0, z, w, d, h, '#eef0f1');
      front(p, x0 + 0.6, x0 + w - 0.6, y0 + d, z + 1.2, z + 5.4, '#2b3a44', 0.5);
      display(p, x0 + 2.5, x0 + w - 2.5, y0 + d + 0.5, z + 2.1, z + 4.6, txt);
      cyl(p, cx, cy - 2, z + h, 9, 0.9, STEEL, 36);
    }
    function capsula(p, cx, cy, z, s, soil) {
      if (root.EduSolosModels && root.EduSolosModels.recipientes && root.EduSolosModels.recipientes.capsula) {
        return root.EduSolosModels.recipientes.capsula(
          { T: THREE, put: put, soilMat: soilMat }, p, { x: cx, y: cy, z: z, scale: s || 1, soil: soil }
        );
      }
      const rr = 3.5 * (s || 1);
      bowl(p, cx, cy, z, rr * 0.92, rr, 2.5 * (s || 1), '#dfe4e7');
      if (soil !== false) disc(p, cx, cy, z + 1.1 * (s || 1), rr * 0.8, soilMat);
    }
    function proveta(p, cx, cy, z, h, r, nivel) {
      if (root.EduSolosModels && root.EduSolosModels.recipientes && root.EduSolosModels.recipientes.proveta) {
        return root.EduSolosModels.recipientes.proveta(
          { T: THREE, put: put, glassMat: glassMat, waterSolid: waterSolid }, p, { x: cx, y: cy, z: z, h: h, r: r, nivel: nivel }
        );
      }
      cyl(p, cx, cy, z, r * 1.9, 0.8, glassMat, 20);
      const liq = cyl(p, cx, cy, z + 0.8, r * 0.92, h * nivel, waterSolid, 16);
      cyl(p, cx, cy, z + 0.8, r, h, glassMat, 20);
      for (let i = 1; i < 6; i++) box(p, cx - r * 0.2, cy + r * 0.86, z + 0.8 + h * i / 6, r * 0.6, 0.2, 0.2, '#6b8597', false);
      return liq;
    }
    function cronometro(p, cx, cy, z, txt) {
      if (root.EduSolosModels && root.EduSolosModels.recipientes && root.EduSolosModels.recipientes.cronometro) {
        return root.EduSolosModels.recipientes.cronometro(
          { T: THREE, put: put, display: display }, p, { x: cx, y: cy, z: z, txt: txt }
        );
      }
      cbox(p, cx, cy, z, 7, 3, 8, '#ffc83d');
      display(p, cx - 2.7, cx + 2.7, cy + 1.5, z + 3.5, z + 6.5, txt);
    }
    function termometro(p, x, y, z) {
      if (root.EduSolosModels && root.EduSolosModels.recipientes && root.EduSolosModels.recipientes.termometro) {
        return root.EduSolosModels.recipientes.termometro({ T: THREE }, p, { x: x, y: y, z: z });
      }
      // fallback legado caso models/recipientes.js não tenha sido carregado
      const tg = new THREE.Group();
      tg.position.set(x, z, y);
      const dir = new THREE.Vector3(2, 24, -1).normalize();
      tg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      p.add(tg);
      const redM = new THREE.MeshPhongMaterial({ color: 0xcc2418, shininess: 110, specular: 0xffb4a8 });
      const stemGlassM = new THREE.MeshPhongMaterial({ color: 0xdff4f2, transparent: true, opacity: 0.42, shininess: 155, specular: 0xffffff, depthWrite: false });
      // bulbo inferior alongado com líquido vermelho
      const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.42, 1.9, 16), redM);
      bulb.position.y = 1.25; tg.add(bulb);
      const bulbTip = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), redM);
      bulbTip.position.y = 0.32; tg.add(bulbTip);
      const bulbTop = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 10), redM);
      bulbTop.position.y = 2.2; tg.add(bulbTop);
      // coluna capilar vermelha (marcando ~26 °C)
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 8.8, 10), redM);
      cap.position.set(0, 6.6, 0.08); tg.add(cap);
      // placa interna branca esmaltada com graduação em °C
      let tTex = null;
      if (typeof document !== 'undefined' && document.createElement) {
        if (!build._termTex) {
          const tCv = document.createElement('canvas'); tCv.width = 64; tCv.height = 512;
          const tc = tCv.getContext('2d');
          if (tc) {
            tc.fillStyle = '#f8f9fa'; tc.fillRect(0, 0, 64, 512);
            tc.strokeStyle = '#1b2430'; tc.fillStyle = '#1b2430';
            tc.font = 'bold 13px sans-serif'; tc.textAlign = 'right';
            tc.fillText('°C', 56, 20);
            for (let i = 0; i <= 24; i++) {
              const yy = 486 - i * 18.5;
              const maj = (i % 4 === 0);
              tc.lineWidth = maj ? 2.5 : 1.3;
              tc.beginPath(); tc.moveTo(4, yy); tc.lineTo(maj ? 26 : 16, yy); tc.stroke();
              if (maj) tc.fillText(String(-10 + i * 5), 58, yy + 4);
            }
            const tx = new THREE.CanvasTexture(tCv); tx.encoding = THREE.sRGBEncoding;
            tx.userData = { shared: true };
            build._termTex = tx;
          }
        }
        tTex = build._termTex || null;
      }
      const backStrip = new THREE.Mesh(new THREE.BoxGeometry(0.48, 19.6, 0.08), new THREE.MeshLambertMaterial({ color: tTex ? 0xffffff : 0xf8f9fa, map: tTex }));
      backStrip.position.set(0, 13.4, -0.06); tg.add(backStrip);
      // haste externa de vidro borossilicato + tampa arredondada + olhal superior
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 22.2, 18), stemGlassM);
      stem.position.y = 13.3; stem.renderOrder = 3; tg.add(stem);
      const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.48, 14, 10), stemGlassM);
      topCap.position.y = 24.4; topCap.renderOrder = 3; tg.add(topCap);
      const eye = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.12, 8, 16), stemGlassM);
      eye.position.y = 25.1; eye.renderOrder = 3; tg.add(eye);
    }
    function caderno(p, x, y, z) {
      if (root.EduSolosModels && root.EduSolosModels.prep && root.EduSolosModels.prep.caderno) {
        return root.EduSolosModels.prep.caderno({ T: THREE, K: { box: box, rod: rod, mat: mat }, put: put }, p, { x: x, y: y, z: z });
      }
      // contracapa azul-marinho, bloco de folhas e faixa lateral
      box(p, x - 7.6, y - 10.6, z, 15.2, 21.2, 0.28, '#1a3b8c');
      box(p, x - 7.4, y - 10.4, z + 0.28, 14.8, 20.8, 0.96, '#f8f9fb');
      box(p, x - 7.4, y - 10.4, z + 1.25, 1.5, 20.8, 0.08, '#1d4fc4', false);
      for (let k = 0; k < 7; k++) box(p, x - 4.6, y - 8.2 + k * 2.4, z + 1.26, 10.2, 0.22, 0.04, '#a6b8db', false);
      // espiral metálica na lombada esquerda (8 argolas leves)
      const wireM = mat('#4b5563'), wireG = new THREE.TorusGeometry(0.62, 0.11, 6, 12);
      for (let k = 0; k < 8; k++) {
        const ring = new THREE.Mesh(wireG, wireM);
        ring.position.set(x - 7.55, z + 0.72, y - 8.6 + k * 2.45);
        p.add(ring);
      }
      // lápis sextavado com ponta de madeira, grafite, virola metálica e borracha rosa
      const p0 = [x + 1.2, y + 8.2, z + 1.68], p1 = [x + 8.4, y - 3.5, z + 1.68];
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy);
      const ux = dx / L, uy = dy / L;
      const pt = function (s) { return [p0[0] + ux * s, p0[1] + uy * s, p0[2]]; };
      rod(p, pt(0), pt(1.0), 0.44, '#e88b9c', 6);       // borracha
      rod(p, pt(1.0), pt(1.9), 0.46, '#c4cbd0', 8);     // virola metálica
      rod(p, pt(1.9), pt(L - 1.5), 0.44, '#f5b82e', 6); // corpo amarelo sextavado
      // ponta cônica de madeira + grafite
      const tipG = new THREE.ConeGeometry(0.43, 1.4, 8);
      const tipM = new THREE.Mesh(tipG, mat('#deb887'));
      const tc = pt(L - 0.8);
      tipM.position.set(tc[0], tc[2], tc[1]);
      tipM.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(ux, 0, uy));
      put(p, tipM);
      const grM = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.45, 6), mat('#262a2e'));
      const gc = pt(L - 0.1);
      grM.position.set(gc[0], gc[2], gc[1]);
      grM.quaternion.copy(tipM.quaternion);
      put(p, grM);
    }
    function espatula(p, x, y, z, s) {
      if (root.EduSolosModels && root.EduSolosModels.recipientes && root.EduSolosModels.recipientes.espatula) {
        return root.EduSolosModels.recipientes.espatula(
          { T: THREE, put: put }, p, { x: x, y: y, z: z, scale: s || 1 }
        );
      }
      box(p, x - 6 * s, y - 1 * s, z, 7 * s, 2 * s, 0.15, '#cfd6da');
      box(p, x + 1 * s, y - 0.7 * s, z, 8 * s, 1.4 * s, 1.2 * s, '#7a4e2c');
    }
    // perfil girado em pé: pts = [[raio, altura], ...] a partir da base em (cx, cy, z)
    function lathe(p, cx, cy, z, pts, m, n, ds) {
      const g = new THREE.LatheGeometry(pts.map(function (q) { return new THREE.Vector2(q[0], q[1]); }), n || 32);
      const mm = m && m.isMaterial ? m : mat(m, ds ? { side: THREE.DoubleSide } : undefined);
      const o = new THREE.Mesh(g, mm);
      o.position.set(cx, z, cy);
      return put(p, o);
    }
    // etiqueta impressa: textura de texto claro sobre fundo da cor do frasco
    const labMats = {};
    function labelMat(lines, fg, bg, w, h) {
      const k = lines.join('|') + fg + bg;
      if (!labMats[k]) labMats[k] = opt.label ? new THREE.MeshLambertMaterial({ map: opt.label(lines, fg, bg, w, h) }) : mat(bg);
      return labMats[k];
    }
    // faixa de etiqueta enrolada num cilindro de raio r, centrada na frente (+y), de arco 'arc' radianos
    function wrapLabel(p, cx, cy, z, r, h, arc, m, at) {
      const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24, 1, true, (at || 0) - arc / 2, arc), m);
      o.position.set(cx, z + h / 2, cy);
      p.add(o);
      return o;
    }
    // textura de alta resolução do manômetro graduado (0-100 PSI + escala vermelha interna)
    function getSpeedyDialMat() {
      if (build._speedyDialMat) return build._speedyDialMat;
      if (typeof document === 'undefined' || !document.createElement) {
        return new THREE.MeshLambertMaterial({ color: '#f2f4f5' });
      }
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512;
      const c = cv.getContext('2d');
      if (!c) {
        return new THREE.MeshLambertMaterial({ color: '#f2f4f5' });
      }
      const cx = 256, cy = 256, R = 240;
      const bg = c.createRadialGradient(cx, cy, 40, cx, cy, R);
      bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.86, '#f2f4f5'); bg.addColorStop(1, '#d8dde0');
      c.fillStyle = bg; c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#1f2933'; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, R - 8, 0, Math.PI * 2); c.stroke();
      // arco externo preto (0 a 100 PSI, varrendo 270 graus de 135° a 405°)
      const a0 = Math.PI * 0.75, span = Math.PI * 1.5;
      c.strokeStyle = '#182026'; c.lineWidth = 3;
      c.beginPath(); c.arc(cx, cy, 198, a0, a0 + span); c.stroke();
      // arco interno vermelho (escala secundária de umidade/kPa)
      c.strokeStyle = '#b91c1c'; c.lineWidth = 2.5;
      c.beginPath(); c.arc(cx, cy, 152, a0, a0 + span); c.stroke();
      // traços e números da escala principal (0, 20, 40, 60, 80, 100)
      c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let v = 0; v <= 100; v += 2) {
        const a = a0 + (v / 100) * span;
        const maj = (v % 20 === 0), mid = (v % 10 === 0);
        const rIn = maj ? 172 : (mid ? 180 : 188);
        c.strokeStyle = '#182026'; c.lineWidth = maj ? 4.5 : (mid ? 2.8 : 1.5);
        c.beginPath();
        c.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
        c.lineTo(cx + Math.cos(a) * 198, cy + Math.sin(a) * 198);
        c.stroke();
        if (maj) {
          c.fillStyle = '#111827'; c.font = 'bold 34px sans-serif';
          c.fillText(String(v), cx + Math.cos(a) * 134, cy + Math.sin(a) * 134);
        }
      }
      // traços finos na escala vermelha interna
      for (let r = 0; r <= 40; r += 2) {
        const a = a0 + (r / 40) * span;
        const maj = (r % 10 === 0);
        c.strokeStyle = '#b91c1c'; c.lineWidth = maj ? 2.8 : 1.4;
        c.beginPath();
        c.moveTo(cx + Math.cos(a) * (maj ? 152 : 156), cy + Math.sin(a) * (maj ? 152 : 156));
        c.lineTo(cx + Math.cos(a) * 166, cy + Math.sin(a) * 166);
        c.stroke();
      }
      // textos técnicos do mostrador ("PSI" embaixo, "SPEEDY" no centro)
      c.fillStyle = '#1f2933'; c.font = 'bold 38px sans-serif'; c.fillText('PSI', cx, cy + 128);
      c.fillStyle = '#b91c1c'; c.font = 'bold 18px sans-serif'; c.fillText('% UMID.', cx, cy + 92);
      c.fillStyle = '#475569'; c.font = 'bold 19px sans-serif'; c.fillText('SPEEDY', cx, cy - 58);
      const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 8;
      tex.userData = { shared: true };
      build._speedyDialMat = new THREE.MeshLambertMaterial({ map: tex });
      build._speedyDialMat.userData = { shared: true };
      return build._speedyDialMat;
    }
    // manômetro com o mostrador graduado para cima; devolve o ponteiro (gira em torno da vertical)
    function dialUp(p, cx, cy, cz, r) {
      cyl(p, cx, cy, cz - 0.65, r, 0.65, STEEL, 36);
      const chromeRim = new THREE.MeshPhongMaterial({ color: 0xd8dfe4, shininess: 140, specular: 0xffffff });
      const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.96, r * 0.08, 10, 36), chromeRim);
      rim.rotation.x = Math.PI / 2; rim.position.set(cx, cz + 0.08, cy); p.add(rim);
      const f = new THREE.Mesh(new THREE.CircleGeometry(r * 0.92, 36), getSpeedyDialMat());
      f.rotation.x = -Math.PI / 2; f.position.set(cx, cz + 0.02, cy); p.add(f);
      // ponteiro preto de precisão com contrapeso e pino central
      const pv = pivot(p, cx, cy, cz + 0.09);
      const ndMat = mat('#14191f');
      const nd = new THREE.Mesh(new THREE.BoxGeometry(0.085 * r, 0.05, 0.72 * r), ndMat);
      nd.position.set(0, 0, -0.26 * r); pv.add(nd);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.14 * r, 0.05, 0.22 * r), ndMat);
      tail.position.set(0, 0, 0.14 * r); pv.add(tail);
      const hub = cyl(pv, 0, 0, -0.02, 0.14 * r, 0.11, '#14191f', 16); hub.castShadow = false;
      // lente protetora de vidro translúcido
      const lens = new THREE.Mesh(
        new THREE.CircleGeometry(r * 0.91, 32),
        new THREE.MeshPhongMaterial({ color: 0xeaf6fa, transparent: true, opacity: 0.18, shininess: 170, specular: 0xffffff, depthWrite: false })
      );
      lens.rotation.x = -Math.PI / 2; lens.position.set(cx, cz + 0.17, cy); lens.renderOrder = 4; p.add(lens);
      return pv;
    }
    // placa horizontal recortada: contorno e furos vistos de cima (x, y do mundo), espessura t a partir de z
    function plateXY(p, outline, holes, z, t, m) {
      const sh = new THREE.Shape(outline.map(function (q) { return new THREE.Vector2(q[0], -q[1]); }));
      (holes || []).forEach(function (hq) {
        const hp = new THREE.Path(); hp.absarc(hq[0], -hq[1], hq[2], 0, Math.PI * 2, false); sh.holes.push(hp);
      });
      const g = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: 14 });
      const o = new THREE.Mesh(g, mat(m));
      o.rotation.x = -Math.PI / 2; o.position.y = z;
      return put(p, o);
    }
    // contorno de retângulo de cantos redondos (x0..x1, y0..y1, raio rr)
    function roundRect(x0, y0, x1, y1, rr) {
      const pts = [];
      [[x1 - rr, y1 - rr, 0], [x0 + rr, y1 - rr, 0.5], [x0 + rr, y0 + rr, 1], [x1 - rr, y0 + rr, 1.5]].forEach(function (c) {
        for (let i = 0; i <= 6; i++) { const a = (c[2] + i / 12) * Math.PI; pts.push([c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a)]); }
      });
      return pts;
    }
    // pisseta de água destilada: frasco branco leitoso, tampa azul de rosca e bico azul curvo para +x
    const PLAST = '#f2f4f1', PBLUE = '#2443b8';
    function pisseta(p0, x, y, z, rot, s) {
      const p = pivot(p0, x, y, z);
      if (rot) p.rotation.y = rot;
      if (s) p.scale.set(s, s, s);
      if (root.EduSolosModels && root.EduSolosModels.recipientes && root.EduSolosModels.recipientes.pisseta) {
        root.EduSolosModels.recipientes.pisseta({ T: THREE, MT: MT, put: put }, p, { segs: 24 });
        return p;
      }
      lathe(p, 0, 0, 0, [[0, 0], [3.4, 0], [3.75, 0.35], [3.82, 1.1], [3.82, 11.4], [3.62, 12.6], [3.0, 13.6], [2.2, 14.2], [2.05, 14.4], [2.05, 15.1], [0, 15.1]], PLAST, 32);
      // impressa dos dois lados, como nas pissetas de laboratório
      [0, Math.PI].forEach(function (at) { wrapLabel(p, 0, 0, 4.2, 3.86, 4.6, 1.7, labelMat(['ÁGUA', 'DESTILADA'], '#1f3a9e', PLAST, 256, 160), at); });
      cyl(p, 0, 0, 14.9, 2.4, 2.3, PBLUE, 18);
      for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; cbox(p, Math.cos(a) * 2.38, Math.sin(a) * 2.38, 15.0, 0.25, 0.25, 2.1, '#1b3594'); }
      cyl(p, 0, 0, 17.2, 1.7, 0.5, PBLUE, 18);
      hose(p, [[0, 0, 17.4], [0, 0, 21.2], [0.4, 0, 22.8], [1.8, 0, 23.9], [4.4, 0, 24.3], [7.2, 0, 24.0]], 0.42, PBLUE);
      cyl(p, 0, 0, 19.2, 0.62, 0.9, '#e8eef2', 12);
      return p;
    }
    // speedy (umidade por carbureto), como no estojo azul das fotos do Samuel; a base fica em (sx, sy, z).
    // Devolve o pivô do aparelho (sp), o ponteiro do manômetro (needle) e o pivô do parafuso da tampa (scr).
    // Usado na maquete do ensaio 3 e no próprio ensaio (ensaios/umi/scene.js, pelo kit)
    function speedyModel(g, sx, sy, z) {
      if (root.EduSolosModels && root.EduSolosModels.prep && root.EduSolosModels.prep.speedy) {
        return root.EduSolosModels.prep.speedy(
          { T: THREE, K: { cyl: cyl, cbox: cbox, lathe: lathe, pivot: pivot, mat: mat, STEEL: STEEL }, put: put },
          g, { x: sx, y: sy, z: z }
        );
      }
      const BL = '#243ab8', BL2 = '#1b2e96';
      const blM = new THREE.MeshPhongMaterial({ color: BL, shininess: 48, specular: '#5b74e8' });
      const capM = new THREE.MeshPhongMaterial({ color: '#6f757a', shininess: 42, specular: '#a4abb0' });
      const thrM = new THREE.MeshPhongMaterial({ color: '#8a9196', shininess: 55, specular: '#c0c7cc' });
      const sp = pivot(g, sx, sy, z);
      const H = 19, R = 5.5, dx = 5.4;
      // dois cilindros gêmeos com fundo arredondado (fillet suave) e nervura central
      const bodyPts = [[0.01, 0], [R - 1.1, 0], [R - 0.35, 0.25], [R - 0.05, 0.85], [R, 1.5], [R, H], [0.01, H]];
      [-dx, dx].forEach(function (cx) { lathe(sp, cx, 0, 0, bodyPts, blM, 36); });
      cbox(sp, 0, 0, 0.6, 2 * dx, 2 * R * 0.78, H - 0.6, blM);
      cbox(sp, 0, 0, 0, 2 * dx, 2 * R * 0.64, 0.8, BL2);
      // mesa superior plana com furo na boca da garrafa
      const L0 = -11.4, L1 = 11.4, W2 = 6.0;
      plateXY(sp, roundRect(L0, -W2, L1, W2, 3.0), [[-dx, 0, 4.3]], H, 1.4, blM);
      // alças laterais simétricas com curvatura suave para baixo (perfil extrudado com chanfro)
      const handleDepth = 8.6;
      const hShape = new THREE.Shape();
      hShape.moveTo(0, 1.4);
      hShape.bezierCurveTo(2.4, 1.4, 4.8, 0.1, 6.2, -3.3);
      hShape.quadraticCurveTo(6.35, -4.15, 5.55, -4.35);
      hShape.quadraticCurveTo(4.95, -4.4, 4.55, -3.55);
      hShape.bezierCurveTo(3.35, -0.95, 1.85, 0.0, 0, 0.0);
      hShape.closePath();
      const hGeo = new THREE.ExtrudeGeometry(hShape, {
        depth: handleDepth, bevelEnabled: true, bevelThickness: 0.38, bevelSize: 0.32, bevelSegments: 4, curveSegments: 16
      });
      hGeo.translate(0, 0, -handleDepth / 2);
      const hR = new THREE.Mesh(hGeo, blM);
      hR.position.set(L1 - 0.35, H, 0);
      put(sp, hR);
      const hL = new THREE.Mesh(hGeo, blM);
      hL.rotation.y = Math.PI;
      hL.position.set(L0 + 0.35, H, 0);
      put(sp, hL);
      // colarinho troncocônico azul fechado (parede externa + interna sem transparência/backface)
      lathe(sp, -dx, 0, H + 1.35, [[4.25, 0], [5.35, 0], [5.05, 2.45], [4.25, 2.45], [4.25, 0]], blM, 36);
      // boca da garrafa por baixo da tampa (aparece com a tampa aberta): fundo escuro e aro de aço fechado
      cyl(sp, -dx, 0, H + 0.12, 3.38, 0.28, '#1d2228', 24).castShadow = false;
      lathe(sp, -dx, 0, H, [[3.3, 0], [4.25, 0], [4.25, 1.45], [3.3, 1.45], [3.3, 0]], STEEL, 24);
      // a tampa num pivô só (cap): tampão rosqueado interno + cúpula ogival cinza + fuso rosqueado + manípulo em T
      const cap = pivot(sp, -dx, 0, H - 1.2);
      cyl(cap, 0, 0, 0, 3.2, 3.2, '#7d858a', 28);
      for (let i = 0; i < 4; i++) cyl(cap, 0, 0, 0.35 + i * 0.6, 3.32, 0.2, thrM, 28);
      // cúpula parabólica cinza saindo acima do colarinho azul
      lathe(cap, 0, 0, 3.2, [[0.01, 0], [3.85, 0], [3.75, 1.3], [3.2, 2.8], [2.15, 4.1], [1.05, 4.75], [0.01, 4.9]], capM, 32);
      const scr = pivot(cap, 0, 0, 7.95);
      // fuso vertical rosqueado
      cyl(scr, 0, 0, 0, 0.72, 4.5, thrM, 16);
      for (let i = 0; i < 9; i++) cyl(scr, 0, 0, 0.25 + i * 0.45, 0.86, 0.16, '#9da4a9', 16);
      // pescoço alargado + barra T ergonômica arredondada
      lathe(scr, 0, 0, 4.1, [[0.01, 0], [1.05, 0], [1.35, 0.7], [1.65, 1.25], [0.01, 1.25]], capM, 20);
      const tBarPts = [[0.01, -4.1], [1.55, -4.1], [1.72, -3.5], [1.98, -1.6], [2.05, 0], [1.98, 1.6], [1.72, 3.5], [1.55, 4.1], [0.01, 4.1]];
      const tGeo = new THREE.LatheGeometry(tBarPts.map(function (q) { return new THREE.Vector2(q[0], q[1]); }), 24);
      tGeo.rotateZ(Math.PI / 2);
      const tMesh = new THREE.Mesh(tGeo, capM);
      tMesh.position.set(0, 6.2, 0);
      put(scr, tMesh);
      // manômetro embutido no cilindro direito, quase rente à mesa superior
      lathe(sp, dx, 0, H + 1.35, [[4.05, 0], [4.85, 0], [4.75, 0.45], [4.05, 0.45], [4.05, 0]], blM, 32);
      const needle = dialUp(sp, dx, 0, H + 1.65, 4.0);
      return { sp: sp, needle: needle, scr: scr, cap: cap, H: H, R: R, dx: dx };
    }
    // porca borboleta num tirante vertical
    function borboleta(p, x, y, z, m) {
      cyl(p, x, y, z, 0.85, 0.8, m, 6);
      [-1, 1].forEach(function (sd) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 0.22), mat(m));
        w.position.set(x + sd * 1.3, z + 1.0, y); w.rotation.z = -sd * 0.35; put(p, w);
      });
    }
    // tirante com rosca: haste fina e anéis rasos
    function tirante(p, x, y, z0, z1, m) {
      cyl(p, x, y, z0, 0.45, z1 - z0, m, 10);
      for (let zz = z0 + 0.6; zz < z1 - 0.3; zz += 0.9) cyl(p, x, y, zz, 0.52, 0.22, m, 10);
    }
    const shelves = [];
    function prateleira(p0, x0, y0, z, w, d, jars, along) {
      // along 'x': na parede do fundo; 'y': na parede da esquerda
      const p = new THREE.Group();
      p0.add(p);
      shelves.push(p);
      const sm = MM ? MM.shelf : '#a99f8a';
      if (along === 'y') box(p, x0, y0, z, d, w, 2.5, sm);
      else box(p, x0, y0, z, w, d, 2.5, sm);
      jars.forEach(function (j) {
        const jx = along === 'y' ? x0 + d / 2 : j[0], jy = along === 'y' ? j[0] : y0 + d / 2, zz = z + 2.5;
        if (j[1] === 'v') {
          cyl(p, jx, jy, zz, 4.6, 6, soilMat, 20);
          cyl(p, jx, jy, zz, 5, 14, glassMat, 20);
          cyl(p, jx, jy, zz + 14, 5.2, 2.5, '#3a454c', 20);
        } else if (j[1] === 'b') {
          cyl(p, jx, jy, zz, 4, 16, '#7a4a2a', 18);
          cyl(p, jx, jy, zz + 16, 1.8, 3, '#3a454c', 12);
        } else cyl(p, jx, jy, zz, 6, 9, '#f1f5f7', 22);
      });
    }
    // prateleira de parede com a série de peneiras (NBR 7181): em cima as grossas e a tampa, embaixo as finas e o
    // fundo; cada peneira é um aro de aço com a tela embaixo e a abertura escrita numa plaquinha na frente
    function peneiras(p0, x0, y0, z, w, d) {
      const p = new THREE.Group();
      p0.add(p);
      shelves.push(p);
      const sm = MM ? MM.shelf : '#a99f8a';
      const rows = [
        { z: z, it: ['50', '38', '25', '19', '9,5', '4,8', 'tampa'] },
        { z: z + 34, it: ['2,0', '1,2', '0,6', '0,42', '0,25', '0,15', '0,075', 'fundo'] }
      ];
      // mãos-francesas e as duas tábuas
      [x0 + 8, x0 + w - 10].forEach(function (bxp) { box(p, bxp, y0, z - 14, 2, 3, 50, LEG); });
      rows.forEach(function (r) {
        box(p, x0, y0, r.z, w, d, 2.2, sm);
        const n = r.it.length, pitch = w / n;
        r.it.forEach(function (lab, i) {
          const cx = x0 + pitch * (i + 0.5), cy = y0 + d / 2, zz = r.z + 2.2;
          const R = Math.min(10, pitch / 2 - 0.8), h = lab === 'tampa' ? 1.8 : lab === 'fundo' ? 4 : (i < 6 && r.z === z ? 6.5 : 5);
          const PREP = root.EduSolosModels && root.EduSolosModels.prep;
          const CAR = root.EduSolosModels && root.EduSolosModels.car;
          const sd = { T: THREE, M: MM, MT: MT, P: { put: put, bx: box, cyl: cyl, lathe: function (pp, pts, m, lx, ly, lz, seg) { return lathe(pp, lx || 0, ly || 0, lz || 0, pts, m, seg); } }, K: { box: box, cyl: cyl, lathe: lathe } };
          const sg = new THREE.Group(); sg.position.set(cx, zz, cy); p.add(sg);
          const fin = lab === 'tampa' || lab === 'fundo' ? 'inox' : ((r.z === z ? (i % 2 === 0 ? 'brass' : 'inox') : (i % 2 === 0 ? 'inox' : 'brass')));
          if (lab === 'tampa' && CAR && CAR.buildTampa) {
            CAR.buildTampa(sd, sg, { r: R, h: h, segs: 24, finish: fin });
            return;
          }
          if (lab === 'fundo' && CAR && CAR.buildFundo) {
            CAR.buildFundo(sd, sg, { r: R, h: h, segs: 24, finish: fin });
            return;
          }
          if (PREP && PREP.peneiraLatao) {
            PREP.peneiraLatao(sd, sg, {
              r: R, h: h, segs: 24, finish: fin,
              solidBottom: lab === 'fundo',
              noLabel: lab === 'tampa' || lab === 'fundo',
              sizeLabel: lab + ' mm', subLabel: 'NBR 7181', idx: r.z === z ? 0 : 2
            });
            return;
          }
          cyl(sg, 0, 0, 0, R, h, STEEL, 24);
        });
      });
    }
    // bancada com armário
    function bancada(p, L, D, H) {
      D = D || 90; H = H || 90;
      if (MM) {
        box(p, 0, 0, H - 4, L, D, 4, MM.granite);
        box(p, 0, D - 4, H - 7, L, 4, 3, MM.graniteEdge);
        const n = Math.max(2, Math.round(L / 148));
        for (let i = 0; i <= n; i++) {
          const px = Math.min(L - 10, i * (L - 10) / n);
          // pilar de alvenaria revestido de azulejo de 15 cm, como nas fotos (coordenadas de textura em cm reais)
          const pl = box(p, px, 4, 0, 10, D - 10, H - 7, MM.azulejo || MM.masonry);
          if (MM.azulejo && pl && pl.geometry) {
            const uv = pl.geometry.attributes.uv, fs = [[D - 10, H - 7], [D - 10, H - 7], [10, D - 10], [10, D - 10], [10, H - 7], [10, H - 7]];
            for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * fs[f][0] / 60, uv.getY(i) * fs[f][1] / 60); }
          }
          box(p, px - 0.3, 4, 0, 10.6, D - 9.6, 7, MM.plinth);
        }
        box(p, 10, 4, 18, L - 20, D - 16, 3, MM.granite);
        return;
      }
      box(p, 6, 0, 0, L - 12, D - 10, 6, '#26313a');
      box(p, 3, 0, 6, L - 6, D - 6, H - 10, '#8fa0a8');
      const n = Math.max(2, Math.floor(L / 60));
      for (let i = 1; i < n; i++) front(p, 3 + i * (L - 6) / n - 0.4, 3 + i * (L - 6) / n + 0.4, D - 6, 8, H - 10, '#5f7079');
      for (let i = 0; i < n; i++) {
        const xx = 3 + (i + 0.5) * (L - 6) / n;
        front(p, xx - 4, xx + 4, D - 6, H - 17, H - 15.6, '#c9d4da', 0.8);
      }
      box(p, 0, 0, H - 4, L, D, 4, '#ded6c4');
    }
    // mesa de aço das prensas
    function mesa(p, x0, y0, W, D, H) {
      [x0, x0 + W - 3].forEach(function (lx) { [y0, y0 + D - 3].forEach(function (ly) { box(p, lx, ly, 0, 3, 3, H - 4, LEG); }); });
      box(p, x0 + 1.5, y0 + 1.5, 14, W - 3, D - 3, 1.2, LEG);
      box(p, x0, y0, H - 4, W, D, 4, BLUEG);
    }

    const eq = {}, anim = {}, anchors = {}, zoneOf = {}, zones = {};
    const Z = 90, LZ = 58;
    function zone(id, ox, oy, rot) {
      const g = group(scene, id);
      g.position.set(ox, 0, oy);
      // rot = 1: gira 90 graus; x local corre para -y no mundo e a frente (+y local) olha para +x
      if (rot) g.rotation.y = Math.PI / 2;
      g.userData.off = [ox, oy];
      g.userData.rot = !!rot;
      zones[id] = g;
      return g;
    }
    function test(z, key, ax, ay, az) {
      const g = group(z, key, z.userData.key);
      eq[key] = g;
      zoneOf[key] = z.userData.key;
      const o = z.userData.off;
      anchors[key] = z.userData.rot ? [o[0] + ay, o[1] - ax, az] : [ax + o[0], ay + o[1], az];
      return g;
    }

    // ================================================= terreno e prédio
    const GX0 = -820, GX1 = 960, GY0 = -40, GY1 = 640, LX1 = 960, LY1 = 640, HW = 250;
    const TW = 20; // espessura das paredes
    const grass = tex.grass ? new THREE.MeshLambertMaterial({ map: tex.grass }) : mat('#8fae5c');
    // bloco do prédio: aparece sempre, com as camadas do solo cortadas nas laterais
    const ground = group(scene, 'terreno');
    const LB = -TW, LW = LX1 + TW;
    box(ground, LB, GY0, -165, LW, GY1 - GY0, 50, '#7d6f5e', false);
    box(ground, LB, GY0, -115, LW, GY1 - GY0, 85, soilRep(LW / 80, 1.1), false);
    box(ground, LB, GY0, -30, LW, -TW - GY0, 28, '#9b7651', false);
    box(ground, LB, -TW, -30, LW, LY1 + TW, 18, '#9b7651', false);
    box(ground, LB, -TW, -12, LW, LY1 + TW, 10, '#a3acb0', false);   // laje do prédio
    box(ground, LB, GY0, -2, LW, -TW - GY0, 2, grass, false);
    ground.children.forEach(function (o) { o.castShadow = false; });
    // bloco do campo: só aparece quando a câmera vai para fora
    const field = group(scene, 'campo-terreno');
    const FW = LB - GX0;
    box(field, GX0, GY0, -165, FW, GY1 - GY0, 50, '#7d6f5e', false);
    box(field, GX0, GY0, -115, FW, GY1 - GY0, 85, soilRep(FW / 80, 1.1), false);
    box(field, GX0, GY0, -30, FW, GY1 - GY0, 28, '#9b7651', false);
    box(field, GX0, GY0, -2, FW, GY1 - GY0, 2, grass, false);
    field.children.forEach(function (o) { o.castShadow = false; });

    // piso do laboratório: cerâmica de 60 cm com rejunte (textura tex.piso de engine/mats.js)
    const room = group(scene, 'sala');
    box(room, LB, -TW, -2, LW, LY1 + TW, 2, MM ? MT.lam('#ffffff', MT.tiled(MT.tex.piso || MT.tex.concrete, LW / 240, (LY1 + TW) / 240)) : '#33424a', false).castShadow = false;
    if (!MM) {
      const lines = [];
      for (let xx = 60; xx < LX1; xx += 60) lines.push(xx, 0.05, 0, xx, 0.05, LY1);
      for (let yy = 60; yy < LY1; yy += 60) lines.push(0, 0.05, yy, LX1, 0.05, yy);
      const lg = new THREE.BufferGeometry();
      lg.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
      room.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#2c3940' })));
    }

    // paredes: baixam quando a câmera vai para o campo
    const walls = group(scene, 'paredes');
    const WB = MM ? MM.wall : new THREE.MeshBasicMaterial({ color: '#556871' }), WL = MM ? MM.wallSide : new THREE.MeshBasicMaterial({ color: '#4a5c65' }), FR = MM ? MM.frame : '#dfe5e8';
    const CAP = MM ? MM.masonry : new THREE.MeshBasicMaterial({ color: '#c3ccd1' }), CUT = MM ? MM.plinth : new THREE.MeshBasicMaterial({ color: '#9aa7ae' });
    // ordem das faces: +x, -x, topo, base, +y, -y (no mundo)
    box(walls, -TW, -TW, 0, LX1 + TW, TW, HW, [CUT, WB, CAP, WB, WB, WB]);
    const D0 = 150, D1 = 290, DH = 215;
    const doorHit = new THREE.Mesh(new THREE.BoxGeometry(TW + 4, DH, D1 - D0), new THREE.MeshBasicMaterial({ visible: false }));
    doorHit.position.set(-TW / 2, DH / 2, (D0 + D1) / 2);
    doorHit.userData.pick = 'cam';
    scene.add(doorHit);
    box(walls, -TW, 0, 0, TW, D0, HW, [WL, WL, CAP, WL, WL, WL]);
    box(walls, -TW, D1, 0, TW, LY1 - D1, HW, [WL, WL, CAP, WL, CUT, WL]);
    box(walls, -TW, D0, DH, TW, D1 - D0, HW - DH, [WL, WL, CAP, WL, WL, WL]);
    box(walls, -TW - 1, D0 - 8, 0, TW + 2, 8, DH + 8, FR);
    box(walls, -TW - 1, D1, 0, TW + 2, 8, DH + 8, FR);
    box(walls, -TW - 1, D0, DH, TW + 2, D1 - D0, 8, FR);
    box(walls, -TW, D0, 0, TW, D1 - D0, 0.6, '#9aa3a8', false);
    // porta dupla do laboratório: fechada na sala, abre quando a câmera sai para o campo
    const door = new THREE.Group();
    door.position.set(-2, 0, D0);
    walls.add(door);
    const dwSpan = D1 - D0, dwLeaf = dwSpan / 2 - 1;
    [0, dwLeaf + 2].forEach(function (y0, idx) {
      box(door, -4.4, y0, 0.6, 4.4, dwLeaf, 96, '#dce2e7');
      box(door, -4.7, y0 + 2, 2.5, 5.0, dwLeaf - 4, 24, STEEL2, false);
      box(door, -4.4, y0, 96, 4.4, 10, DH - 97, '#dce2e7');
      box(door, -4.4, y0 + dwLeaf - 10, 96, 4.4, 10, DH - 97, '#dce2e7');
      box(door, -4.4, y0 + 10, DH - 15, 4.4, dwLeaf - 20, 14, '#dce2e7');
      box(door, -2.6, y0 + 10, 96, 0.8, dwLeaf - 20, DH - 111, '#b8dce8', false);
      const hy = idx === 0 ? (y0 + dwLeaf - 7.5) : (y0 + 7.5);
      box(door, 0.4, hy - 0.8, 96, 1.8, 1.6, 30, STEEL2, false);
      box(door, -6.2, hy - 0.8, 96, 1.8, 1.6, 30, STEEL2, false);
    });
    box(walls, 0, 0, 0, LX1, 0.6, 8, MM ? MM.graniteEdge : '#47585f', false);
    box(walls, 0, 0, 0, 0.6, D0 - 8, 8, MM ? MM.graniteEdge : '#3e4f57', false);
    box(walls, 0, D1 + 8, 0, 0.6, LY1 - D1 - 10, 8, MM ? MM.graniteEdge : '#3e4f57', false);
    [20, 440, 640, 800].forEach(function (wx) {
      box(walls, wx, 0, 140, 120, 0.4, 80, '#a9cfe3', false);
      box(walls, wx + 58.5, 0, 140, 3, 0.8, 80, FR, false);
      box(walls, wx - 3, 0, 134, 126, 3, 6, FR);
      box(walls, wx - 3, 0, 220, 126, 0.8, 3, FR, false);
    });
    walls.traverse(function (o) { o.castShadow = false; });

    // ================================================= 1 a 3. preparação da amostra
    {
      // encostada na parede da esquerda, depois da porta
      const zp = zone('prep', 0, 630, 1);
      bancada(zp, 300);
      caderno(zp, 150, 22, Z);
      prateleira(zp, 60, 0, 150, 160, 22, [[80, 'v'], [102, 'v'], [130, 'b'], [160, 'k'], [190, 'v'], [208, 'b']], 'x');

      {
        const g = test(zp, 'amo', 70, 90, LZ);
        const x = 78, y = 48, z = Z;
        const qx = x - 30, qy = y - 14, W = 32, DQ = 16, Hl = 14, Hh = 20;
        [-1, 1].forEach(function (sgn) {
          const px = qx - W / 2 + 1, py = qy + sgn * 13 - 6;
          tray(g, px, py, z, W - 2, 12, 6, STEEL);
          box(g, px + 1, py + 1, z + 0.8, W - 4, 10, 3.2, soilMat, false);
        });
        [qx - W / 2 + 1, qx + W / 2 - 2].forEach(function (lx) {
          [qy - DQ / 2 + 1, qy + DQ / 2 - 2].forEach(function (ly) { box(g, lx, ly, z, 1, 1, Hl, STEEL); });
        });
        box(g, qx - W / 2, qy - DQ / 2, z + Hl, W, DQ, Hh - Hl + 6, STEEL);
        for (let i = 0; i < 8; i++) {
          const cx0 = qx - W / 2 + 1 + i * (W - 2) / 8;
          box(g, cx0, qy - DQ / 2 + 1, z + Hh + 6, (W - 2) / 8 - 0.4, DQ - 2, 0.15, i % 2 ? '#9aa5ab' : '#5d6b74', false);
        }
        for (let i = 0; i < 4; i++) {
          const cx0 = qx - W / 2 + 2 + i * (W - 2) / 4;
          front(g, cx0, cx0 + 2.5, qy + DQ / 2, z + Hl + 1, z + Hl + 5, '#4a565e');
        }
        const fall = [];
        for (let i = 0; i < 10; i++) {
          const gr = box(g, 0, 0, 0, 0.9, 0.9, 0.9, soilMat, false);
          gr.visible = false;
          gr.userData.i = i;
          fall.push(gr);
        }
        const bx = x + 6, by = y + 6;
        tray(g, bx, by, z, 42, 30, 5, STEEL);
        box(g, bx + 1, by + 1, z + 0.8, 40, 28, 2.9, soilMat, false);
        [[bx + 10, by + 9, 3.2], [bx + 24, by + 18, 4], [bx + 32, by + 8, 2.6], [bx + 15, by + 22, 2.4]].forEach(function (c) {
          cyl(g, c[0], c[1], z + 3.7, c[2], 1.6, soilMat, 10, c[2] * 0.8);
        });
        const ax = x - 34, ay = y + 22;
        bowl(g, ax, ay, z, 7, 11, 8.5, PORC);
        disc(g, ax, ay, z + 5.6, 7.6, soilMat);
        const pv = pivot(g, ax, ay, z + 2.6);
        const pest = cyl(pv, 0, 0, 0, 1.7, 18, PORC, 20, 1.3);
        pest.position.set(2.6, 9, 0);
        pest.rotation.z = -0.28;
        balanca(g, x + 46, y - 18, z, '1.204');
        anim.amo = function (t, a) {
          pv.rotation.y = t * 4.2;
          fall.forEach(function (gr) {
            gr.visible = a > 0.4;
            if (!gr.visible) return;
            const i = gr.userData.i, side = i % 2 ? 1 : -1, ph = (t * 1.4 + i * 0.37) % 1;
            gr.position.set(qx - W / 2 + 4 + (i % 4) * 7.5, z + Hl + 1 - ph * 9, qy + side * (DQ / 2 + 0.8 + ph * 2.5));
          });
        };
      }
      {
        // 2. identificação tátil-visual: três amostras cegas (A, B e C) de areia, silte e argila, os torrões
        // secos, a cápsula com a bolinha na água, as três provetas e a pisseta
        const g = test(zp, 'tat', 168, 90, LZ);
        const z = Z, CORES = ['#d9b27c', '#b8a48a', '#9c5b3f'];
        CORES.forEach(function (c, i) {
          const x = 147 + i * 13, y = 64;
          tray(g, x - 5.5, y - 4.5, z, 11, 9, 2.6, STEEL);
          box(g, x - 4.5, y - 3.5, z + 0.8, 9, 7, 1.4, mat(c), false);
          box(g, x - 1.4, y + 5.4, z, 2.8, 0.3, 2.2, '#fffdf4', false);
          bowl(g, x, y - 13, z, 2, 3, 0.6, PORC);
          if (i) sphere(g, x, y - 13, z + 1.4, 1.3, mat(c), 0.8);
        });
        // provetas de 250 mL no suporte, com a do meio ainda turva
        box(g, 162, 22, z, 38, 10, 1.2, '#b49f7c');
        const turbs = [];
        CORES.forEach(function (c, i) {
          const x = 169 + i * 12, y = 27;
          cyl(g, x, y, z + 1.2, 2.6, 0.6, glassMat, 6);
          turbs.push(cyl(g, x, y, z + 1.8, 1.8, 20, new THREE.MeshLambertMaterial({ color: i === 2 ? '#b0705a' : i === 1 ? '#c6b9a6' : '#cfe7f1', transparent: true, opacity: 0.6, depthWrite: false }), 16));
          cyl(g, x, y, z + 1.8, 1.85, 1.2, mat(c), 16);
          cyl(g, x, y, z + 1.8, 2.0, 24, glassMat, 18);
        });
        // cápsula com água e a bolinha de argila
        const cx = 195, cy = 54;
        bowl(g, cx, cy, z, 3, 5, 2.6, PORC);
        disc(g, cx, cy, z + 1.1, 3.8, waterMat);
        const clod = sphere(g, cx, cy, z + 1.8, 1.6, mat('#9c5b3f'), 0.85);
        // pisseta de água destilada, com o bico virado para a cápsula
        const px = 200, py = 64, ra = Math.PI * 0.7;
        pisseta(g, px, py, z, ra, 1);
        const tip = [px + 7.2 * Math.cos(ra), py - 7.2 * Math.sin(ra), z + 24.0];
        const drop = sphere(g, 0, 0, 0, 0.6, WATER, 1.4);
        drop.visible = false;
        anim.tat = function (t, a) {
          clod.rotation.y = Math.sin(t * 2) * 0.35 * a;
          turbs[2].material.opacity = 0.35 + 0.25 * (0.5 + 0.5 * Math.cos(t * 0.8)) * (a > 0.5 ? 1 : 0.6);
          drop.visible = a > 0.6;
          if (!drop.visible) return;
          const ph = (t * 0.8) % 1;
          drop.position.set(tip[0], tip[2] - ph * ph * (tip[2] - z - 1), tip[1]);
        };
      }
      {
        // 3. umidade por métodos rápidos: speedy, álcool e frigideira, com a balança
        const g = test(zp, 'umi', 250, 90, LZ);
        const z = Z;
        const FLAME = new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.78, depthWrite: false });
        const FLAME2 = new THREE.MeshBasicMaterial({ color: '#5fa8ff', transparent: true, opacity: 0.7, depthWrite: false });
        function flame(p, cx, cy, cz, r, h, m) {
          const o = new THREE.Mesh(new THREE.CylinderGeometry(0, r, h, 14, 1, true), m || FLAME);
          o.position.set(cx, cz + h / 2, cy);
          p.add(o);
          return o;
        }
        balanca(g, 222, 28, z, '0,00');
        // álcool: frasco, prato de porcelana com o solo pegando fogo e a caixa de fósforos
        cyl(g, 208, 68, z, 3.6, 13, '#eef3f6', 24);
        cyl(g, 208, 68, z + 4, 3.65, 5, '#2f6fe0', 24);
        cyl(g, 208, 68, z + 13, 1.8, 2.6, '#d9573f', 16);
        bowl(g, 226, 66, z, 5.6, 7.6, 3, PORC);
        disc(g, 226, 66, z + 1.5, 6.2, soilMat);
        const fA = new THREE.Group(); fA.position.set(226, z + 1.7, 66); g.add(fA);
        flame(fA, -2.2, 1, 0, 2.4, 5.5); flame(fA, 2.4, -0.6, 0, 2.2, 4.6); flame(fA, 0, -2.4, 0, 2, 4);
        cbox(g, 240, 80, z, 6, 3.6, 1.6, '#d9573f');
        cbox(g, 240, 80, z + 1.6, 6.1, 3.7, 0.2, '#f4f2ec', false);
        // frigideira sobre o fogareiro
        cbox(g, 249, 30, z, 18, 18, 6, '#3a454c');
        front(g, 241, 257, 39, z + 1.5, z + 4.5, '#2b3a44');
        cylY(g, 252, 39, z + 3, 1.2, 1, '#c9d1d6', 14);
        cyl(g, 249, 30, z + 6, 5, 0.8, '#1f272c', 24);
        const fF = new THREE.Group(); fF.position.set(249, z + 6.8, 30); g.add(fF);
        for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2; flame(fF, Math.cos(an) * 4, Math.sin(an) * 4, 0, 0.9, 2.4, FLAME2); }
        [[-7, 0], [7, 0], [0, -7], [0, 7]].forEach(function (q) { cbox(g, 249 + q[0], 30 + q[1], z + 6, 2, 2, 2, '#1f272c'); });
        bowl(g, 249, 30, z + 8, 6.4, 8.6, 3, DARK);
        const pan = disc(g, 249, 30, z + 9.4, 7, soilMat);
        rod(g, [249, 21.6, z + 10.4], [249, 8, z + 12], 0.9, '#1f272c');
        // speedy, como no estojo azul: dois cilindros juntos em pé, a placa de cima mais larga com três
        // furos em cada ponta (a da direita dobra para baixo), a tampa cinza com o parafuso de rosca em T
        // no cilindro da esquerda e o manômetro de mostrador para cima no da direita
        const SK = speedyModel(g, 278, 57, z), sp = SK.sp, needle = SK.needle;
        // k vai de 0 a 1: o speedy balança, o ponteiro sobe e as chamas acendem
        anim.umi = function (t, k) {
          sp.rotation.x = Math.sin(t * 9) * 0.04 * k;
          sp.rotation.z = Math.sin(t * 9 + 1.3) * 0.025 * k;
          needle.rotation.y = 0.9 - 3.6 * k - Math.sin(t * 9) * 0.04 * k;
          const f = k > 0.04, fl = 0.85 + 0.15 * Math.sin(t * 23);
          fA.visible = fF.visible = f;
          fA.scale.set(1, Math.max(0.05, k * fl), 1);
          fF.scale.set(1, Math.max(0.05, k * (0.9 + 0.1 * Math.sin(t * 31))), 1);
          pan.position.y = z + 9.4 + 0.075 + Math.max(0, Math.sin(t * 5)) * 0.3 * k;
        };
        anim.umi(0, 0);
      }
    }

    const ES = (root.EduSolosModels && root.EduSolosModels.estacoes) || null;
    const estCtx = {
      T: THREE, MT: MT, M: MM, V: V, mat: mat, box: box, cbox: cbox, cyl: cyl, disc: disc, rod: rod,
      cylX: cylX, cylY: cylY, hose: hose, sphere: sphere, bowl: bowl, tray: tray,
      ring: ring, prism: prism, pivot: pivot, front: front, lathe: lathe,
      wrapLabel: wrapLabel, labelMat: labelMat, display: display, displayX: displayX,
      dispMat: dispMat, dial: dial, borboleta: borboleta, tirante: tirante,
      proveta: proveta, balanca: balanca, cronometro: cronometro, termometro: termometro,
      pisseta: pisseta, capsula: capsula, espatula: espatula, loop: loop, mesa: mesa,
      STEEL: STEEL, STEEL2: STEEL2, PORC: PORC, BRASS: BRASS, DARK: DARK,
      BLUEG: BLUEG, LEG: LEG, WATER: WATER, glassMat: glassMat,
      waterMat: waterMat, waterSolid: waterSolid, soilMat: soilMat
    };

    // ================================================= 4 a 7. caracterização (models/world/caracterizacao.js)
    {
      const zc = zone('car', 60, 0);
      bancada(zc, 420);
      peneiras(zc, 110, 0, 140, 230, 22);
      caderno(zc, 196, 70, Z);

      function reqCar(key) {
        if (!ES || !ES[key]) throw new Error('Estação "' + key + '" ausente: carregue models/world/caracterizacao.js antes de buildLab().');
        return ES[key];
      }
      { const g = test(zc, 'pic', 36, 90, LZ); anim.pic = reqCar('pic')(estCtx, g, Z); }
      { const g = test(zc, 'pen', 106, 90, LZ); anim.pen = reqCar('pen')(estCtx, g, Z); }
      { const g = test(zc, 'sed', 180, 90, LZ); anim.sed = reqCar('sed')(estCtx, g, Z); }
      { const gLim = test(zc, 'lim', 293, 90, LZ); anim.lim = reqCar('lim')(estCtx, gLim, Z); }
      // ordem na bancada: massa específica, limites, peneiramento e sedimentação
      [['lim', -132], ['pen', 148], ['sed', 135]].forEach(function (q) { eq[q[0]].position.x += q[1]; anchors[q[0]][0] += q[1]; });
    }

    // ================================================= 8 e 9. compactação (models/world/caracterizacao.js e mecanica.js)
    {
      const zm = zone('com', 560, 300);
      bancada(zm, 230);
      function reqEst(key, file) {
        if (!ES || !ES[key]) throw new Error('Estação "' + key + '" ausente: carregue ' + file + ' antes de buildLab().');
        return ES[key];
      }
      { const g = test(zm, 'pc', 70, 90, LZ); anim.pc = reqEst('pc', 'models/world/caracterizacao.js')(estCtx, g, Z); }
      { const g = test(zm, 'cbr', 180, 90, LZ); anim.cbr = reqEst('cbr', 'models/world/mecanica.js')(estCtx, g, Z); }
    }

    // ================================================= 10 a 13. água, deformação e resistência (models/world/mecanica.js)
    {
      const za = zone('agu', 500, 0);
      bancada(za, 130);
      caderno(za, 104, 30, Z);
      function reqMec(key) {
        if (!ES || !ES[key]) throw new Error('Estação "' + key + '" ausente: carregue models/world/mecanica.js antes de buildLab().');
        return ES[key];
      }
      { const g = test(za, 'per', 60, 90, LZ); anim.per = reqMec('per')(estCtx, g, Z); }
      { const g = test(za, 'ade', 178, 51, 2); anim.ade = reqMec('ade')(estCtx, g); }
      { const g = test(za, 'exp', 236, 51, 2); anim.exp = reqMec('exp')(estCtx, g); }
      { const g = test(za, 'cis', 350, 51, 40); anim.cis = reqMec('cis')(estCtx, g); }
    }

    // ================================================= 14 a 16. campo (models/world/mecanica.js)
    const zf = zone('cam', -780, 280);
    const FY = 360; // frente do corte, y = 640 no mundo
    {
      const pa = group(scene, 'caminho');
      for (let i = 0; i < 9; i++) {
        const t = i / 8, px = -48 - t * 400, py = 220 + t * 250 + Math.sin(i * 1.7) * 6;
        cbox(pa, px, py, -1, 30, 22, 1.6, i % 2 ? '#b9b19c' : '#a8a08a', false);
      }
      [[-700, 70, 1.15], [-560, 10, 0.9], [-760, 200, 0.8], [-380, -10, 0.75]].forEach(function (a) {
        const s = a[2];
        cyl(pa, a[0], a[1], 0, 6 * s, 70 * s, '#7a5634', 10);
        cyl(pa, a[0], a[1], 60 * s, 44 * s, 70 * s, '#5f8f3a', 10, 22 * s);
        cyl(pa, a[0], a[1], 110 * s, 34 * s, 60 * s, '#6f9f45', 10, 6 * s);
      });
    }
    const AX0 = 400, AY0 = 150, AW = 250, AH = 90, AS = 60;
    {
      function reqCam(key) {
        if (!ES || !ES[key]) throw new Error('Estação "' + key + '" ausente: carregue models/world/mecanica.js antes de buildLab().');
        return ES[key];
      }
      { const g = test(zf, 'spt', 70, FY, -78); anim.spt = reqCam('spt')(estCtx, g, FY); }
      { const g = test(zf, 'fra', 535, FY, 46); anim.fra = reqCam('fra')(estCtx, g, AH); }
      {
        const g = test(zf, 'ins', 690, FY, -78);
        const at = group(zf, 'aterro');
        prism(at, [[AX0, 0], [AX0 + AW, 0], [AX0 + AW - AS, AH], [AX0 + AS, AH]], AY0, FY, soilRep(1 / 60, 1 / 60, '#e8c79a'));
        for (let k = 1; k < 3; k++) {
          const zz = AH * k / 3, a = AS * zz / AH;
          box(at, AX0 + a, FY, zz - 0.5, AW - 2 * a, 0.3, 1, '#9c784a', false);
        }
        anim.ins = reqCam('ins')(estCtx, g, FY);
      }
    }

    // ================================================= vistas
    function bb(objs, pad) {
      const b = new THREE.Box3();
      const tb = new THREE.Box3();
      objs.forEach(function (o) {
        o.updateMatrixWorld(true);
        (function walk(n) {
          if (!n.visible) return;
          if (n.isMesh && n.geometry && !(n.material && n.material.visible === false)) {
            if (!n.geometry.boundingBox) n.geometry.computeBoundingBox();
            tb.copy(n.geometry.boundingBox).applyMatrix4(n.matrixWorld); b.union(tb);
          }
          n.children.forEach(walk);
        })(o);
      });
      const pts = [];
      [b.min.x, b.max.x].forEach(function (x) { [b.min.z, b.max.z].forEach(function (y) { [b.min.y, b.max.y].forEach(function (z) { pts.push([x, y, z]); }); }); });
      return pts.concat(pad || []);
    }
    scene.updateMatrixWorld(true);
    const views = {
      lab: [[-TW, -TW, 0], [LX1, -TW, 0], [LX1, LY1, 0], [-TW, LY1, 0], [-TW, -TW, HW], [LX1, -TW, HW], [-TW, LY1, HW], [-TW, LY1, -40], [LX1, LY1, -40]],
      geral: [[GX0, GY0, 0], [GX1, GY0, 0], [GX1, GY1, 0], [GX0, GY1, 0], [GX0, GY1, -165], [GX1, GY1, -165], [-550, 640, 480], [0, 0, HW]],
      prep: bb([zones.prep]),
      car: bb([zones.car]),
      com: bb([zones.com]),
      agu: bb([zones.agu]),
      cam: bb([eq.spt, eq.ins, eq.fra], [[-780, 640, -165], [-140, 640, -165]])
    };
    const zoneAnchors = { car: [270, 50, 96], agu: [700, 48, 96], prep: [55, 480, 96], com: [675, 370, 96], cam: [-TW, 220, 130] };
    const tv = {};
    Object.keys(eq).forEach(function (k) { tv[k] = bb([eq[k]]); });
    // peças e materiais para montar outras cenas no mesmo estilo (a bancada de um ensaio, por exemplo)
    const kit = { V: V, mat: mat, box: box, cbox: cbox, cyl: cyl, disc: disc, rod: rod, cylX: cylX, cylY: cylY, hose: hose,
      sphere: sphere, bowl: bowl, tray: tray, ring: ring, prism: prism, pivot: pivot, front: front, bancada: bancada,
      capsula: capsula, caderno: caderno, espatula: espatula, loop: loop, soilRep: soilRep,
      speedy: speedyModel, dialUp: dialUp, pisseta: pisseta, lathe: lathe, wrapLabel: wrapLabel, labelMat: labelMat, balanca: balanca, cronometro: cronometro, termometro: termometro,
      tirante: tirante, borboleta: borboleta, proveta: proveta, dispMat: dispMat, display: display, displayX: displayX,
      soilMat: soilMat, waterMat: waterMat, waterSolid: waterSolid,
      STEEL: STEEL, STEEL2: STEEL2, PORC: PORC, BRASS: BRASS, DARK: DARK, BLUEG: BLUEG, LEG: LEG, glassMat: glassMat };
    // com os materiais do ensaio 1 o renderizador sai em sRGB: as cores próprias desta cena (escritas
    // como no CSS) passam para linear uma vez só, e as texturas desenhadas em canvas ganham a codificação sRGB
    if (MM) {
      const own = new Set(Object.keys(MM).map(function (k) { return MM[k]; }));
      const done = new Set();
      scene.traverse(function (o) {
        if (!o.material) return;
        [].concat(o.material).forEach(function (m) {
          if (own.has(m) || done.has(m) || (m.userData && (m.userData.shared || m.userData.lin))) return;
          done.add(m);
          m.userData.lin = true;   // nunca converter duas vezes, mesmo que outra sala reaproveite o material
          if (m.color) m.color.convertSRGBToLinear();
          if (m.emissive) m.emissive.convertSRGBToLinear();
          if (m.map && m.map.encoding !== THREE.sRGBEncoding) { m.map.encoding = THREE.sRGBEncoding; m.map.needsUpdate = true; }
          m.needsUpdate = true;
        });
      });
    }
    return { kit: kit, tv: tv, scene: scene, eq: eq, anim: anim, anchors: anchors, zoneOf: zoneOf, zones: zones, views: views,
      zoneAnchors: zoneAnchors, walls: walls, bb: bb, shelves: shelves, door: door, soilClones: soilClones,
      outside: [field, scene.children.filter(function (o) { return o.userData.key === 'caminho'; })[0], zones.cam] };
  }

  // Câmera ortográfica no ângulo dos desenhos: 45° de azimute e 30° de
  // elevação, o que dá as diagonais de 2 para 1. az muda o azimute.
  function aim(THREE, cam, pts, az, aspect, margin) {
    const e = 30 * Math.PI / 180, a = az * Math.PI / 180;
    const c = new THREE.Vector3();
    pts.forEach(function (p) { c.add(new THREE.Vector3(p[0], p[2], p[1])); });
    c.divideScalar(pts.length);
    const dir = new THREE.Vector3(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a));
    cam.position.copy(c).addScaledVector(dir, 3000);
    cam.up.set(0, 1, 0);
    cam.lookAt(c);
    cam.updateMatrixWorld(true);
    const inv = cam.matrixWorldInverse;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    pts.forEach(function (p) {
      const v = new THREE.Vector3(p[0], p[2], p[1]).applyMatrix4(inv);
      x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
    });
    const m = margin == null ? 0.04 : margin;
    let w = (x1 - x0) * (1 + 2 * m), h = (y1 - y0) * (1 + 2 * m);
    if (w / h > aspect) h = w / aspect; else w = h * aspect;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return { l: cx - w / 2, r: cx + w / 2, t: cy + h / 2, b: cy - h / 2, az: az, c: [c.x, c.y, c.z] };
  }
  let _applyC = null, _applyDir = null;
  function apply(THREE, cam, v) {
    const e = 30 * Math.PI / 180, a = v.az * Math.PI / 180;
    if (!_applyC) { _applyC = new THREE.Vector3(); _applyDir = new THREE.Vector3(); }
    _applyC.set(v.c[0], v.c[1], v.c[2]);
    _applyDir.set(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a));
    cam.position.copy(_applyC).addScaledVector(_applyDir, 3000);
    cam.up.set(0, 1, 0);
    cam.lookAt(_applyC);
    cam.left = v.l; cam.right = v.r; cam.top = v.t; cam.bottom = v.b;
    cam.near = 1; cam.far = 7000;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld(true);
  }
  function testView(THREE, cam, S, key, az, aspect) {
    const v = aim(THREE, cam, S.tv[key], az, aspect, 0.18);
    const w = v.r - v.l, h = v.t - v.b, minW = Math.max(190, 150 * aspect);
    if (w < minW) { const k = minW / w; const cx = (v.l + v.r) / 2, cy = (v.t + v.b) / 2; v.l = cx - w * k / 2; v.r = cx + w * k / 2; v.t = cy + h * k / 2; v.b = cy - h * k / 2; }
    return v;
  }
  build.aim = aim;
  build.testView = testView;
  build.apply = apply;
  if (typeof module !== 'undefined' && module.exports) module.exports = build;
  else root.buildLab = build;
})(this);
