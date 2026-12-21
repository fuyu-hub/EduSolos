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
    const MT = opt.mats || null, MM = MT ? MT.M : null;
    const COR = '#b5623a';
    const scene = new THREE.Scene();

    // ------------------------------------------------ materiais
    const mats = {};
    function mat(c, extra) {
      if (c && c.isMaterial) return c;
      if (MM && !extra && SAME[c]) return SAME[c];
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
      mesh.castShadow = shadow !== false;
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
    function cyl(p, cx, cy, z, r, h, m, n, rTop, open) {
      const g = new THREE.CylinderGeometry(rTop == null ? r : rTop, r, h, n || 28, 1, !!open);
      let mm;
      if (open) {
        if (m && m.isMaterial) { mm = m.side === THREE.DoubleSide ? m : m.clone(); mm.side = THREE.DoubleSide; }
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
      const bm = m && m.isMaterial ? (m.side === THREE.DoubleSide ? m : Object.assign(m.clone(), { side: THREE.DoubleSide })) : mat(m, { side: THREE.DoubleSide });
      const o = new THREE.Mesh(new THREE.LatheGeometry(pts, 36), bm);
      o.position.set(cx, z, cy);
      return put(p, o);
    }
    // bandeja de aço aberta em cima (paredes apoiadas sobre o fundo e encaixadas sem sobreposição/Z-fighting)
    function tray(p, x, y, z, w, d, h, m) {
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
          { T: THREE, box: box, cyl: cyl, front: front, display: display, mat: mat, STEEL: STEEL },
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
      const rr = 3.5 * (s || 1);
      bowl(p, cx, cy, z, rr * 0.92, rr, 2.5 * (s || 1), '#dfe4e7');
      if (soil !== false) disc(p, cx, cy, z + 1.1 * (s || 1), rr * 0.8, soilMat);
    }
    function proveta(p, cx, cy, z, h, r, nivel) {
      cyl(p, cx, cy, z, r * 1.9, 0.8, glassMat, 20);
      const liq = cyl(p, cx, cy, z + 0.8, r * 0.92, h * nivel, waterSolid, 16);
      cyl(p, cx, cy, z + 0.8, r, h, glassMat, 20);
      for (let i = 1; i < 6; i++) box(p, cx - r * 0.2, cy + r * 0.86, z + 0.8 + h * i / 6, r * 0.6, 0.2, 0.2, '#6b8597', false);
      return liq;
    }
    function cronometro(p, cx, cy, z, txt) {
      cbox(p, cx, cy, z, 7, 3, 8, '#ffc83d');
      display(p, cx - 2.7, cx + 2.7, cy + 1.5, z + 3.5, z + 6.5, txt);
    }
    function termometro(p, x, y, z) {
      // Termômetro de vidro de laboratório (-10 a 110 °C): bulbo vermelho, coluna capilar, placa de escala esmaltada e olhal superior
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
      const tCv = document.createElement('canvas'); tCv.width = 64; tCv.height = 512;
      const tc = tCv.getContext('2d');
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
      const tTex = new THREE.CanvasTexture(tCv); tTex.encoding = THREE.sRGBEncoding;
      const backStrip = new THREE.Mesh(new THREE.BoxGeometry(0.48, 19.6, 0.08), new THREE.MeshLambertMaterial({ map: tTex }));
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
    let _speedyDialMat = null;
    function getSpeedyDialMat() {
      if (_speedyDialMat) return _speedyDialMat;
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512;
      const c = cv.getContext('2d');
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
      _speedyDialMat = new THREE.MeshLambertMaterial({ map: tex });
      return _speedyDialMat;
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
      hL.scale.x = -1;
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
          const R = Math.min(10, pitch / 2 - 0.8), h = lab === 'tampa' ? 2 : lab === 'fundo' ? 4 : (i < 6 && r.z === z ? 6.5 : 5);
          cyl(p, cx, cy, zz, R, h, STEEL, 28, null, true);
          cyl(p, cx, cy, zz + h - 0.6, R + 0.35, 0.6, STEEL2, 28, null, true);
          if (lab === 'tampa') disc(p, cx, cy, zz + h - 0.1, R, STEEL);
          else disc(p, cx, cy, zz + (lab === 'fundo' ? 0.1 : 1.2), R - 0.2, lab === 'fundo' ? STEEL : '#8d969b');
          const txt = lab === 'tampa' || lab === 'fundo' ? lab.toUpperCase() : lab + ' mm';
          const lm = labelMat([txt], '#14213d', '#f1f4f6', 160, 56);
          const t = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.2), lm);
          t.position.set(cx, zz + h * 0.5, cy + R + 0.05); p.add(t);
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
    const lines = [];
    for (let xx = 60; xx < LX1; xx += 60) lines.push(xx, 0.05, 0, xx, 0.05, LY1);
    for (let yy = 60; yy < LY1; yy += 60) lines.push(0, 0.05, yy, LX1, 0.05, yy);
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
    if (!MM) room.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#2c3940' })));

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
      T: THREE, V: V, mat: mat, box: box, cbox: cbox, cyl: cyl, disc: disc, rod: rod,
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

    // ================================================= 4 a 7. caracterização (na bancada: 4 massa específica, 5 limites, 6 peneiramento, 7 sedimentação)
    {
      const zc = zone('car', 60, 0);
      // 420 cm: a sedimentação ganhou o dispersor ao lado do banho
      bancada(zc, 420);
      // no lugar da prateleira de frascos, a prateleira com todas as peneiras (pedido do Samuel, 20/12/2026)
      peneiras(zc, 110, 0, 140, 230, 22);
      caderno(zc, 196, 70, Z);

      // 4. massa específica dos grãos: bomba de vácuo com dois manômetros ligada por mangueira
      // de látex a dois balões de 500 ml sobre o pano, um balão com funil, a pisseta e o termômetro
      {
        const g = test(zc, 'pic', 36, 90, LZ);
        const z = Z;
        if (ES && ES.pic) { anim.pic = ES.pic(estCtx, g, z); } else {
        const CREAM = '#e7e1cf', AMBER = new THREE.MeshLambertMaterial({ color: '#d9a14e', transparent: true, opacity: 0.88 });
        const SUSP = mat('#6a3920'), SUSP2 = mat('#a8754c');
        // vidro dos balões mais claro que o comum, para a suspensão aparecer com a cor dela
        const GL = new THREE.MeshLambertMaterial({ color: '#f2fafd', transparent: true, opacity: 0.16, depthWrite: false });
        // bomba: base preta, motor cilíndrico creme com aletas, cabeçote cinza, manômetros no alto
        const bx = 56, by = 30;
        box(g, bx - 14, by - 8, z, 28, 16, 1.2, '#24292d');
        [bx - 9, bx - 1].forEach(function (fx) { cbox(g, fx, by, z + 1.2, 3, 9, 1.6, '#24292d'); });
        cylX(g, bx - 12, by, z + 7.6, 5.0, 13.5, CREAM, 28);
        for (let i = 0; i < 6; i++) cylX(g, bx - 10.2 + i * 1.9, by, z + 7.6, 5.25, 0.4, '#d4ccb5', 28);
        cylX(g, bx - 13.4, by, z + 7.6, 3.6, 1.4, '#9aa3a8', 20);
        cylX(g, bx - 14.2, by, z + 7.6, 1.1, 0.8, '#5b656b', 12);
        box(g, bx + 1.5, by - 6, z + 1.2, 9.5, 12, 10.5, '#b3bbc0');
        box(g, bx + 1.2, by - 6.3, z + 11.7, 10.1, 12.6, 0.8, '#8f999f');
        cylY(g, bx + 6, by + 6, z + 6, 2.4, 1.2, '#8f999f', 18);
        cylY(g, bx + 6, by + 7.2, z + 6, 1.1, 1.2, '#2f3a40', 12);
        // saída de óleo e chave liga/desliga na base
        cbox(g, bx - 11, by + 6.2, z + 1.2, 4, 2.4, 2.6, '#14181b');
        cbox(g, bx - 11, by + 7.5, z + 2.9, 1, 0.4, 1.2, '#d23a1c');
        // coletor com os dois manômetros
        box(g, bx + 2.5, by - 1.2, z + 12.5, 8, 2.4, 2, '#c4a35a');
        const vac = [];
        [bx + 3.6, bx + 9.4].forEach(function (gx) {
          rod(g, [gx, by, z + 14.5], [gx, by, z + 16], 0.5, '#c4a35a');
          vac.push(dial(g, gx, by + 0.3, z + 19, 2.8, 'y'));
        });
        // frasco de segurança (coletor de umidade) com tampa preta ao lado da bomba
        cyl(g, bx + 17, by + 2, z, 2.8, 7, glassMat, 20);
        cyl(g, bx + 17, by + 2, z + 7, 2.9, 2.6, '#1d2226', 18);
        hose(g, [[bx + 10.8, by + 2, z + 6], [bx + 14, by + 3, z + 7.5], [bx + 17, by + 2, z + 9.4]], 0.45, AMBER);
        // pano marrom sob os balões
        box(g, 4, 50, z, 44, 28, 0.35, '#9a6a3c', false);
        // balão de 500 ml de fundo chato: vidro, suspensão de solo, etiqueta e rolha
        function balao(fx, fy, cheio, comRolha) {
          const R = 5, hc = 5.4, pts = [];
          for (let i = 0; i <= 14; i++) { const a = -1.29 + i / 14 * (1.29 + 1.33); pts.push([R * Math.cos(a), hc + R * Math.sin(a)]); }
          const prof = [[0, 0.35]].concat(pts.map(function (q, i) { return i === 0 ? [q[0], 0.35] : q; }), [[1.15, 10.4], [1.15, 20.6], [1.45, 20.9], [1.45, 21.5], [1.1, 21.5]]);
          lathe(g, fx, fy, z, prof, GL, 28);
          // cheio: a suspensão enche o bulbo e sobe um pouco pelo gargalo
          const fill = cheio ? 13.5 : 6.4, liq = [[0, 0.5]];
          pts.forEach(function (q) { if (q[1] <= Math.min(fill, 10) && q[1] > 0.5) liq.push([Math.max(q[0] * 0.9, 1.0), q[1]]); });
          if (cheio) liq.push([1.0, fill], [0, fill]);
          else liq.push([Math.sqrt(Math.max(0, R * R - Math.pow(fill - hc, 2))) * 0.9, fill], [0, fill]);
          lathe(g, fx, fy, z, liq, cheio ? SUSP : SUSP2, 24);
          wrapLabel(g, fx, fy, z + 4.2, 5.03, 2.8, 1.1, labelMat(['500 ml'], '#24323a', '#ffffff', 192, 96));
          if (comRolha) {
            lathe(g, fx, fy, z + 20.2, [[0, 0], [1.05, 0], [1.55, 2.6], [0, 2.6]], '#c98a47', 18);
            cyl(g, fx, fy, z + 22.8, 0.5, 1.6, '#c4a35a', 10);
          }
        }
        const F1 = [16, 62], F2 = [36, 62];
        balao(F1[0], F1[1], true, true);
        balao(F2[0], F2[1], true, true);
        // mangueira: sobe do coletor num arco alto e se divide numa peça em Y sobre os dois balões
        const yj = [26, 60, z + 42];
        hose(g, [[bx + 6.5, by + 1.3, z + 14.5], [bx + 6, by + 3, z + 30], [bx - 4, by + 18, z + 47], [yj[0] + 4, yj[1], yj[2] + 3], [yj[0], yj[1], yj[2]]], 0.6, AMBER);
        cyl(g, yj[0], yj[1], yj[2] - 2.2, 0.75, 2.6, '#c4a35a', 10);
        [F1, F2].forEach(function (f) {
          hose(g, [[yj[0], yj[1], yj[2] - 2.2], [yj[0] + (f[0] - yj[0]) * 0.6, (yj[1] + f[1]) / 2, yj[2] - 4], [f[0], f[1], z + 32], [f[0], f[1], z + 24.4]], 0.55, AMBER);
        });
        // terceiro balão, ainda enchendo, com o funil branco
        balao(62, 72, false, false);
        lathe(g, 62, 72, z + 20.2, [[0.55, 0], [0.7, 0], [0.7, 4.2], [5.2, 9.4], [5.5, 9.6], [5.3, 9.7], [0.55, 4.2]], '#f4f4f0', 28, true);
        pisseta(g, 78, 60, z, -0.6);
        termometro(g, 4, 82, z);
        const bubbles = [];
        for (let i = 0; i < 10; i++) { const b = sphere(g, 0, 0, 0, 0.42, '#f3e8dc'); b.visible = false; bubbles.push(b); }
        anim.pic = function (t, on) {
          vac.forEach(function (v, i) { v.rotation.z = on ? -0.5 - (0.9 + Math.sin(t * 1.4 + i) * 0.25) * (i ? 0.8 : 1) : -0.5; });
          bubbles.forEach(function (b, i) {
            b.visible = on;
            if (!on) return;
            const f = i % 2 ? F2 : F1, ph = (t * 0.6 + i / 10) % 1, a = i * 2.1;
            b.position.copy(V(f[0] + Math.cos(a) * 2.8 * (1 - ph), f[1] + Math.sin(a) * 2.8 * (1 - ph), z + 1.4 + ph * 7));
          });
        };
        }
      }
      // 6. peneiramento: agitador com a pilha de peneiras
      {
        const g = test(zc, 'pen', 106, 90, LZ);
        const x = 108, y = 40, z = Z;
        if (ES && ES.pen) { anim.pen = ES.pen(estCtx, g, z); } else {
        // agitador de peneiras, pela foto do Samuel: base cinza-escura com o painel claro na frente (dois botões de
        // girar, visores e teclas), prato redondo, a pilha de peneiras de inox presa por dois tirantes e a barra de cima
        // com dois manípulos pretos
        box(g, x - 21, y - 19, z, 42, 36, 13, '#5e676d');
        box(g, x - 22, y - 20, z, 44, 38, 1.2, '#4d555a');
        box(g, x - 18, y + 17, z + 1.8, 36, 0.6, 9.5, '#d7dcdf');
        [x - 11, x - 1].forEach(function (kx) {
          cylY(g, kx, y + 17.6, z + 6.6, 2.1, 1.2, '#1f272c', 18);
          for (let k = 0; k < 8; k++) { const a = -2.3 + k * 0.66; box(g, kx + Math.cos(a) * 2.9 - 0.12, y + 17.55, z + 6.6 + Math.sin(a) * 2.9 - 0.12, 0.24, 0.1, 0.24, '#2b3136', false); }
        });
        display(g, x + 5, x + 11, y + 17.6, z + 7.6, z + 10, '15');
        display(g, x + 5, x + 11, y + 17.6, z + 3.4, z + 5.8, '60');
        box(g, x + 13, y + 17.6, z + 7.2, 3, 0.5, 2.4, '#3a454c'); box(g, x + 13, y + 17.6, z + 3.6, 3, 0.5, 2.4, '#3a454c');
        cyl(g, x, y - 1, z + 13, 12.5, 1.4, STEEL2, 36);
        const st = pivot(g, x, y - 1, 0);
        let zz = z + 14.4;
        cyl(st, 0, 0, zz, 10.4, 3, STEEL, 32);
        zz += 3;
        for (let i = 0; i < 6; i++) {
          cyl(st, 0, 0, zz, 10.4, 4.6, STEEL, 32);
          cyl(st, 0, 0, zz + 4.1, 10.6, 0.5, '#aab3b8', 32);
          box(st, -2.4, 10.3, zz + 1.4, 4.8, 0.2, 1.8, '#eef3f6', false);
          zz += 4.6;
        }
        cyl(st, 0, 0, zz, 10.6, 2.2, STEEL, 32);
        [-13.5, 13.5].forEach(function (dx) {
          cyl(st, dx, 0, z + 14.4, 0.9, zz - z - 8, STEEL2, 10);
          // manípulo preto em cima de cada tirante
          cyl(st, dx, 0, zz + 4.4, 0.9, 2.4, '#1f272c', 10);
          sphere(st, dx, 0, zz + 7.4, 1.4, '#1f272c');
        });
        cbox(st, 0, 0, zz + 2.4, 33, 4, 2, STEEL);
        anim.pen = function (t, a) {
          st.position.x = x + Math.sin(t * 38) * 0.6 * a;
          st.rotation.y = Math.sin(t * 19) * 0.03 * a;
        };
        }
      }
      // 7. sedimentação: banho com duas provetas e o densímetro
      {
        const g = test(zc, 'sed', 180, 90, LZ);
        const x = 180, y = 40, z = Z;
        if (ES && ES.sed) { anim.sed = ES.sed(estCtx, g, z); } else {
        const W = 50, D = 26, H = 26, x0 = x - W / 2, y0 = y - D / 2;
        box(g, x0, y0, z, W, D, 2, STEEL);
        let hyd = null;
        [x0 + 15, x0 + 35].forEach(function (cx, i) {
          cyl(g, cx, y, z + 2, 4.5, 1.2, glassMat, 20);
          cyl(g, cx, y, z + 3.2, 3, 34, soilMat, 20);
          cyl(g, cx, y, z + 37.2, 3, 6, '#cfe6f2', 20);
          cyl(g, cx, y, z + 3.2, 3.2, 42, glassMat, 20);
          if (i === 0) {
            hyd = pivot(g, cx, y, z);
            cyl(hyd, 0, 0, 25, 1.5, 10, '#e9f3f8', 14);
            sphere(hyd, 0, 0, 30, 2.1, '#e9f3f8', 2);
            cyl(hyd, 0, 0, 35, 0.45, 18, '#f4f8fa', 8);
            for (let k = 0; k < 6; k++) box(hyd, -0.5, 0.3, 42 + k * 1.6, 0.7, 0.2, 0.15, '#14213d', false);
          }
        });
        const wl = H - 4;
        box(g, x0 + 0.5, y0 + 0.5, z + 2, W - 1, D - 1, wl - 2, waterMat, false);
        // vidro do tanque
        box(g, x0, y0, z + 2, W, 0.3, H - 2, glassMat, false);
        box(g, x0, y0 + D - 0.3, z + 2, W, 0.3, H - 2, glassMat, false);
        box(g, x0, y0, z + 2, 0.3, D, H - 2, glassMat, false);
        box(g, x0 + W - 0.3, y0, z + 2, 0.3, D, H - 2, glassMat, false);
        [[x0, y0 + D - 0.6, z + H - 0.8, W, 0.8, 0.8], [x0 + W - 0.8, y0, z + H - 0.8, 0.8, D, 0.8], [x0, y0 + D - 0.8, z + 2, 0.8, 0.8, H - 2], [x0 + W - 0.8, y0 + D - 0.8, z + 2, 0.8, 0.8, H - 2]].forEach(function (b) {
          box(g, b[0], b[1], b[2], b[3], b[4], b[5], '#dfe8ee', false);
        });
        box(g, x0 + W, y0 + 4, z, 10, 14, 20, DARK);
        displayX(g, x0 + W + 10, y0 + 6, y0 + 16, z + 12, z + 17, '24,0');
        cronometro(g, x0 + W + 6, y0 + D + 8, z, '03:20');
        // dispersor, pela foto do Samuel: base branca, haste de aço com pé de borracha atrás, braço com fixador, motor
        // branco com as pontas pretas e o copo de inox sobre a base de borracha
        const xd = x + 66, yd = y - 2;
        box(g, xd - 15, yd - 16, z, 30, 32, 1.2, '#eceeec');
        [[-12, -13], [12, -13], [-12, 13], [12, 13]].forEach(function (q) { cyl(g, xd + q[0], yd + q[1], z + 1.2, 0.5, 0.3, STEEL2, 8); });
        cyl(g, xd, yd - 11, z + 1.2, 2.8, 4.5, '#2b3136', 16, 1.7);
        cyl(g, xd, yd - 11, z + 1.2, 0.75, 66, STEEL2, 12);
        box(g, xd - 2.2, yd - 13.2, z + 44, 4.4, 4.4, 4.4, STEEL2);
        cylX(g, xd + 2.2, yd - 11, z + 46.2, 0.7, 2.6, '#1f272c', 10);
        sphere(g, xd + 5.2, yd - 11, z + 46.2, 1.1, '#1f272c');
        box(g, xd - 1, yd - 8.8, z + 45, 2, 8, 2.4, STEEL2);
        const dsp = pivot(g, xd, yd + 2, z);
        cyl(dsp, 0, 0, 24, 3.7, 4.2, '#1f272c', 24);
        cyl(dsp, 0, 0, 28.2, 3.9, 14, '#f2f2ee', 24);
        cyl(dsp, 0, 0, 42.2, 3.9, 4.5, '#1f272c', 24);
        cyl(dsp, 0, 0, 46.7, 3.1, 1.4, '#2b3136', 20);
        box(dsp, -1.6, 3.7, 43.6, 3.2, 0.4, 1.6, '#c0392b', false);
        cyl(dsp, 0, 0, 14, 0.45, 10, STEEL, 8);
        cyl(g, xd, yd + 2, z + 1.2, 4.5, 2.2, '#1f272c', 24);
        cyl(g, xd, yd + 2, z + 3.4, 3.6, 14.5, STEEL, 28, 4.5, true);
        cyl(g, xd, yd + 2, z + 3.5, 3.5, 0.2, STEEL, 24);
        hose(g, [[xd + 2.6, yd + 2, z + 46], [xd + 6, yd - 4, z + 52], [xd + 6, yd - 15, z + 40], [xd + 8, yd - 16, z + 2]], 0.35, '#1f272c');
        anim.sed = function (t, a) { hyd.position.y = z + Math.sin(t * 2.4) * 1.1 * a; dsp.position.x = xd + Math.sin(t * 60) * 0.08 * a; };
        }
      }
      // 5. limites de liquidez e de plasticidade, num ensaio só: o aparelho de Casagrande
      // (desenhado em dobro, como no SVG) e, ao lado, a placa de vidro com o rolinho e o gabarito
      const gLim = test(zc, 'lim', 293, 90, LZ);
      if (ES && ES.lim) { anim.lim = ES.lim(estCtx, gLim, Z); } else {
      let animLL = null, animLP = null;
      {
        // aparelho de Casagrande, desenhado em medidas reais (cm) e ampliado 1,7 vez: base preta,
        // corpo preto atrás e à esquerda, suporte de latão em cima com os dois parafusos de fixação e o
        // manípulo de regulagem, a concha presa ao eixo do suporte, o contador atrás e a manivela
        // na frente do corpo, com o braço livre de qualquer peça ao girar
        const g = gLim;
        const s = 1.7, x = 262, y = 36, z = Z;
        const cg = pivot(g, x - 12.5 * s, y - 7.5 * s, z);
        cg.scale.set(s, s, s);
        const BK = '#1c2023', BK2 = '#2a3034', LT = '#d8b13c', LT2 = '#b8902a';
        box(cg, 0, 0, 0, 25, 15, 4.5, BK);
        box(cg, 0.2, 0.2, 4.5, 24.6, 14.6, 0.08, BK2, false);
        // corpo com a frente de cima chanfrada
        prism(cg, [[1.5, 4.5], [9.5, 4.5], [9.5, 10.6], [8.4, 12], [1.5, 12]], 3, 11.6, BK);
        // suporte de latão: placa, abas do eixo e o eixo da concha
        box(cg, 4.2, 3.6, 12, 8.6, 7.2, 1.0, LT);
        [3.6, 9.9].forEach(function (yy) { box(cg, 10.8, yy, 8.6, 2.0, 0.9, 3.4, LT); });
        cylY(cg, 11.8, 3.2, 9.4, 0.42, 8.2, STEEL2, 12);
        [5.4, 9.0].forEach(function (yy) {
          cyl(cg, 7.2, yy, 13, 0.95, 0.6, LT2, 16);
          cbox(cg, 7.2, yy, 13.6, 1.5, 0.22, 0.12, '#3d2f12', false);
        });
        rod(cg, [4.2, 7.2, 12.5], [2.4, 7.2, 13.4], 0.32, STEEL2);
        cylX(cg, 1.0, 7.2, 13.4, 0.95, 1.4, LT2, 12);
        // contador atrás do corpo, com o visor para cima
        box(cg, 9.6, 0.4, 4.5, 5.0, 3.2, 8.0, [mat(BK), mat(BK), dispMat('25', '#7dffb0'), mat(BK), mat(BK), mat(BK)]);
        // concha de latão: presa ao eixo, apoiada na base, com o solo e a ranhura
        const cup = pivot(cg, 11.8, 7.5, 9.4);
        const cupIn = new THREE.Group();
        cupIn.position.set(5.9, -4.75, 0);
        cup.add(cupIn);
        bowl(cupIn, 0, 0, 0, 2.2, 5.4, 2.7, BRASS);
        const pat = lathe(cupIn, 0, 0, 0, [[0, 0.33], [2.0, 0.33], [2.85, 0.9], [3.6, 1.6], [0, 1.6]], soilMat, 28);
        box(cupIn, -3.4, -0.14, 1.6, 6.8, 0.28, 0.06, '#3b2414', false);
        rod(cup, [0, 0, 0], [0.9, 0, -2.4], 0.38, LT);
        rod(cup, [0.9, 0, -2.4], [2.0, 0, -2.4], 0.38, LT);
        // manivela na frente do corpo: eixo, braço de latão e cabo preto voltado para fora
        cylY(cg, 5.2, 11.6, 8.4, 0.55, 1.2, STEEL2, 14);
        const crank = pivot(cg, 5.2, 12.8, 8.4);
        cyl(crank, 0, 0, -0.6, 0.85, 1.2, LT2, 14).rotation.x = Math.PI / 2;
        cbox(crank, 0, 0.3, -3.2, 1.1, 0.55, 3.6, LT);
        cylY(crank, 0, 0.55, -3.0, 0.42, 1.2, STEEL2, 10);
        cylY(crank, 0, 1.7, -3.0, 0.62, 3.6, '#16191b', 14);
        sphere(crank, 0, 5.3, -3.0, 0.62, '#16191b', 1);
        espatula(g, x - 30, y + 22, z, 1.4);
        box(g, x - 12, y + 30, z, 12, 1.6, 0.4, '#d9b45e');
        box(g, x, y + 29.4, z, 5, 2.8, 0.4, '#cf9f48');
        capsula(g, x + 24, y + 26, z, 1.6);
        capsula(g, x + 36, y + 17, z, 1.6);
        animLL = function (t, a) {
          crank.rotation.z = -t * 6;
          // a came ergue a concha 1 cm e a solta: sobe devagar e cai de uma vez
          const ph = (t * 6 / (2 * Math.PI)) % 1;
          cup.rotation.z = (ph < 0.85 ? ph / 0.85 : 0) * 0.17 * a;
          pat.visible = true;
        };
      }
      {
        const g = gLim;
        const x = 326, y = 40, z = Z;
        box(g, x - 16, y - 14, z, 32, 30, 1, '#dbe6ec');
        const roll = pivot(g, x - 3, y + 2, z + 1.6);
        cylX(roll, -7, 0, 0, 0.6 * 2, 14, soilMat, 14);
        cylX(g, x - 10, y + 9, z + 1.6, 0.3 * 2, 14, STEEL, 12);
        capsula(g, x + 26, y + 4, z, 1.6);
        animLP = function (t, a) {
          roll.position.z = y + 2 + Math.sin(t * 3) * 3 * a;
          roll.rotation.x = -Math.sin(t * 3) * 3 / 1.2 * a;
        };
      }
      anim.lim = function (t, a) { animLL(t, a); animLP(t, a); };
      }
      // ordem na bancada, da esquerda para a direita (pedido do Samuel, 19/12/2026): massa específica,
      // limites, peneiramento e sedimentação. Cada grupo foi desenhado no lugar antigo e é deslocado aqui,
      // junto com a âncora do rótulo, antes de as vistas serem calculadas
      [['lim', -132], ['pen', 148], ['sed', 135]].forEach(function (q) { eq[q[0]].position.x += q[1]; anchors[q[0]][0] += q[1]; });
    }

    // ================================================= 8 e 9. compactação
    {
      const zm = zone('com', 560, 300);
      bancada(zm, 230);
      caderno(zm, 134, 26, Z);
      // 8. Proctor no chão, como se faz no laboratório: bandeja grande com o solo úmido, o molde
      // cilíndrico (10 cm por 12,73 cm) preso à base quadrada por dois tirantes com porcas borboleta,
      // o colarinho de 5 cm e o soquete de tubo-guia com a haste e a bola; proveta e balança na bancada
      {
        const g = test(zm, 'pc', 70, 90, LZ);
        const x = 74, y = 46, z = Z;
        if (ES && ES.pc) { anim.pc = ES.pc(estCtx, g, z); } else {
        const GALV = '#c3c9cc', GALV2 = '#a9b0b4', ZN = '#b9bfc2';
        const tx = 30, ty = 98, z0 = 0;
        tray(g, tx, ty, z0, 64, 44, 6, GALV);
        [ty + 14, ty + 30].forEach(function (hy) { box(g, tx - 2.4, hy, z0 + 4.2, 2.4, 0.8, 0.8, GALV2); box(g, tx + 64, hy, z0 + 4.2, 2.4, 0.8, 0.8, GALV2); });
        [[tx - 2.4, ty + 14], [tx + 65.6, ty + 14]].forEach(function (q) { box(g, q[0], q[1], z0 + 4.2, 0.8, 16.8, 0.8, GALV2); });
        // solo úmido amontoado num canto da bandeja
        lathe(g, tx + 15, ty + 14, z0 + 0.8, [[0, 0], [11, 0], [9, 1.8], [6, 3.6], [2.5, 4.6], [0, 4.8]], soilMat, 24);
        // molde com a base e os tirantes
        const cx = tx + 44, cy = ty + 24, zb = z0 + 0.8;
        box(g, cx - 10.5, cy - 10.5, zb, 21, 21, 1.0, ZN);
        const z1 = zb + 1.0, HM = 12.73, z2 = z1 + HM + 0.2, HC = 5.0;
        lathe(g, cx, cy, z1, [[5.0, 0], [5.7, 0], [5.7, HM], [5.0, HM]], ZN, 36, true);
        cyl(g, cx, cy, z1 + 0.05, 4.95, 14.2, soilMat, 28);
        // abas do molde junto à base e do colarinho, atravessadas pelos tirantes
        [-1, 1].forEach(function (sd) {
          const rx = cx + sd * 8;
          tirante(g, rx, cy, z1, z2 + HC + 1.4, GALV2);
          box(g, sd > 0 ? cx + 5.4 : cx - 9.4, cy - 1.2, z1 + 1.2, 4, 2.4, 0.9, ZN);
          borboleta(g, rx, cy, z1 + 2.1, GALV2);
          box(g, sd > 0 ? cx + 5.6 : cx - 9.6, cy - 1.2, z2 + HC - 1.6, 4, 2.4, 0.9, ZN);
          borboleta(g, rx, cy, z2 + HC - 0.7, GALV2);
        });
        // colarinho com o rebaixo que encaixa no molde
        lathe(g, cx, cy, z2, [[5.0, 0], [6.1, 0], [6.1, 0.8], [5.7, 0.8], [5.7, HC], [5.0, HC]], ZN, 36, true);
        cyl(g, cx, cy, z1 + HM - 0.1, 5.75, 0.12, '#7d868b', 36);
        // soquete inteiro (tubo-guia, tampa, haste e bola) num pivô só: sobe e cai junto
        const zs = z1 + 14.25, LT = 40;
        const sq = pivot(g, cx, cy, 0);
        cyl(sq, 0, 0, zs, 2.6, 1.2, GALV2, 20);
        cyl(sq, 0, 0, zs + 1.2, 2.3, LT, GALV, 24);
        for (let k = 0; k < 4; k++) cyl(sq, 0, 0, zs + 3 + k * 2.2, 2.34, 0.06, '#8d969b', 24);
        cyl(sq, 0, 0, zs + 1.2 + LT, 2.45, 1.2, GALV2, 20);
        cyl(sq, 0, 0, zs + 2.4 + LT, 0.55, 13, GALV, 12);
        sphere(sq, 0, 0, zs + 2.4 + LT + 13.8, 1.5, '#15181a', 1);
        proveta(g, x + 22, y - 14, z, 25, 2.2, 0.55);
        balanca(g, x + 28, y + 22, z, '4.326');
        capsula(g, x - 8, y + 12, z, 1.6);
        capsula(g, x + 4, y + 18, z, 1.6);
        espatula(g, x - 30, y + 8, z, 1.4);
        // o soquete sobe inteiro e cai de volta no solo, golpe atrás de golpe
        anim.pc = function (t, a) {
          const ph = (t * 1.1) % 1;
          sq.position.y = (ph < 0.7 ? Math.sin(ph / 0.7 * Math.PI / 2) * 15 : 15 * (1 - Math.pow((ph - 0.7) / 0.3, 2))) * a;
        };
        }
      }
      // 9. CBR: prensa com anel dinamométrico, pistão e molde
      {
        const g = test(zm, 'cbr', 180, 90, LZ);
        const x = 184, y = 44, z = Z;
        if (ES && ES.cbr) { anim.cbr = ES.cbr(estCtx, g, z); } else {
        box(g, x - 20, y - 18, z, 40, 36, 24, BLUEG);
        const hw = pivot(g, x + 20, y + 4, z + 13);
        cylX(hw, 0, 0, 0, 8, 1.2, STEEL, 32);
        cylX(hw, 1.2, 0, 0, 1.4, 1, STEEL2, 12);
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; rod(hw, [1.3, 0, 0], [1.3, 6.4 * Math.cos(a), 6.4 * Math.sin(a)], 0.5, STEEL2, 6); }
        const rim = new THREE.Mesh(new THREE.TorusGeometry(7, 0.9, 8, 32), mat('#d2d9dd'));
        rim.position.set(1.3, 0, 0);
        rim.rotation.y = Math.PI / 2;
        hw.add(rim);
        cyl(g, x, y, z + 24, 11, 2, STEEL, 32);
        [-15, 15].forEach(function (dx) { cyl(g, x + dx, y - 6, z + 24, 1.6, 70, STEEL2, 14); });
        box(g, x - 19, y - 10, z + 90, 38, 8, 8, BLUEG);
        cyl(g, x, y, z + 26, 8.2, 17.8, STEEL, 32, null, true);
        cyl(g, x, y, z + 26, 8, 16.2, soilMat, 28);
        const pr = pivot(g, x, y, 0);
        cyl(pr, 0, 0, z + 43, 2.5, 16, STEEL2, 16);
        cyl(pr, 0, 0, z + 59, 3.6, 3, STEEL, 20);
        ring(pr, 0, -0.5, z + 72, 8, 1.1, '#c4cdd2');
        const pd = dial(pr, 0, 1.2, z + 72, 4.6, 'y');
        cyl(pr, 0, 0, z + 62, 1.4, 1.8, STEEL2, 10);
        cyl(pr, 0, 0, z + 81, 1.4, 9, STEEL2, 10);
        rod(g, [x - 8.4, y + 3, z + 50], [x - 8.4, y + 3, z + 44], 0.4, STEEL2);
        const ed = dial(g, x - 12, y + 6, z + 50, 3, 'y');
        anim.cbr = function (t, a) {
          const k = (1 - Math.cos(t * 1.2)) / 2 * a;
          pr.position.y = -k * 1.2;
          hw.rotation.x = -t * 2;
          pd.rotation.z = -k * 3;
          ed.rotation.z = -k * 2;
        };
        }
      }
    }

    // ================================================= 10 a 13. água, deformação e resistência
    {
      const za = zone('agu', 500, 0);
      bancada(za, 130);
      caderno(za, 104, 30, Z);
      // 10. permeabilidade: bureta na parede, permeâmetro de acrílico, proveta e cronômetro
      {
        const g = test(za, 'per', 60, 90, LZ);
        const x = 56, y = 52, z = Z;
        if (ES && ES.per) { anim.per = ES.per(estCtx, g, z); } else {
        const bx = x - 8, by = y - 30;
        box(g, bx - 4, by, z + 6, 8, 1.5, 84, '#d6dbde');
        box(g, bx - 5, by - 3, z, 10, 6, 2, '#b9c1c5');
        cyl(g, bx, by + 2.4, z + 26, 0.9, 60, glassMat, 12);
        const wl = cyl(g, bx, by + 2.4, z + 26, 0.75, 40, waterSolid, 10);
        for (let k = 0; k < 10; k++) box(g, bx - 0.9, by + 3.2, z + 30 + k * 5.4, 0.8, 0.15, 0.2, '#4a6578', false);
        const cx = x, cy = y + 4;
        cyl(g, cx, cy, z, 8, 2.5, STEEL, 32);
        cyl(g, cx, cy, z + 2.5, 5, 2, '#9aa4aa', 24);
        cyl(g, cx, cy, z + 4.5, 5, 12, soilMat, 24);
        cyl(g, cx, cy, z + 16.5, 5, 2, '#9aa4aa', 24);
        cyl(g, cx, cy, z + 18.5, 5, 3, waterSolid, 24);
        cyl(g, cx, cy, z + 2.5, 5.4, 19, glassMat, 24);
        cyl(g, cx, cy, z + 21.5, 8, 2.5, STEEL, 32);
        [[-6, -6], [6, -6], [-6, 6], [6, 6]].forEach(function (d) { cyl(g, cx + d[0] * 0.95, cy + d[1] * 0.95, z + 2.5, 0.45, 19, STEEL2, 8); });
        hose(g, [[bx, by + 2.4, z + 26], [bx, by + 6, z + 18], [cx - 2, cy - 4, z + 30], [cx, cy, z + 24]], 0.5, '#5fa9d4');
        hose(g, [[cx + 8, cy, z + 2], [cx + 15, cy + 2, z + 4], [cx + 21, cy + 5, z + 26], [cx + 22, cy + 6, z + 22]], 0.5, '#5fa9d4');
        const pl = proveta(g, cx + 22, cy + 6, z, 20, 2.6, 0.35);
        cronometro(g, cx - 20, cy + 16, z, '01:45');
        const drop = sphere(g, cx + 22, cy + 6, z + 20, 0.5, WATER, 1.4);
        drop.visible = false;
        anim.per = function (t, a) {
          const k = loop(t * 0.15) * a, on = a > 0.6;
          wl.scale.y = 1 - k * 0.6;
          wl.position.y = z + 26 + 20 * (1 - k * 0.6);
          pl.scale.y = 1 + k * 0.8;
          pl.position.y = z + 0.8 + 3.5 * (1 + k * 0.8);
          drop.visible = on;
          if (on) drop.position.y = z + 21 - ((t * 1.6) % 1) * 12;
        };
        }
      }
      // 11 e 12. prensas de adensamento, uma seca e uma inundada (expansão e colapso)
      function oedometro(key, ox, flood, label) {
        const g = test(za, key, ox, 51, 2);
        if (ES && ES[key]) { anim[key] = ES[key](estCtx, g); return; }
        const x = ox, y = 28, z = 0;
        const W = 40, D = 46, H = 78, x0 = x - W / 2, y0 = y - D / 2;
        mesa(g, x0, y0, W, D, H);
        const zt = z + H, arm = y0 + D + 22;
        const wt = pivot(g, x, arm, 0);
        rod(wt, [0, 0, zt + 26], [0, 0, zt - 42], 0.4, '#5d6b74');
        for (let k = 0; k < 5; k++) cyl(wt, 0, 0, zt - 42 + k * 2.6, 8.5 - k * 0.3, 2.4, k % 2 ? '#8a959c' : '#6f7c84', 28);
        cyl(wt, 0, 0, zt - 44, 8.6, 2, '#3b474e', 28);
        [-10, 10].forEach(function (dx) { cyl(g, x + dx, y - 6, zt, 1.2, 44, STEEL2, 12); });
        box(g, x - 12, y - 9, zt + 44, 24, 6, 4, STEEL);
        cyl(g, x, y, zt, 9, 3, STEEL, 32);
        if (flood) {
          cyl(g, x, y, zt + 3, 8, 7, waterMat, 28);
          cyl(g, x, y, zt + 3, 8.2, 7, glassMat, 28);
          cyl(g, x, y, zt + 4, 4.3, 3, soilMat, 20);
        } else {
          cyl(g, x, y, zt + 3, 8, 7, BRASS, 32);
          disc(g, x, y, zt + 10.05, 6.4, '#94692a');
          disc(g, x, y, zt + 10.1, 4.6, soilMat);
        }
        const cap = pivot(g, x, y, 0);
        cyl(cap, 0, 0, zt + 10, 4.6, 2.5, STEEL2, 24);
        cyl(cap, 0, 0, zt + 12.5, 1, 12, STEEL2, 10);
        const beam = pivot(g, x, y - 14, zt + 25.5);
        box(beam, -1.5, 0, -1.5, 3, arm - y + 16, 3, '#8f9ca4');
        const dl = dial(g, x, y - 4 + 1.2, zt + 36, 4.4, 'y');
        rod(g, [x, y - 4, zt + 31], [x, y - 4, zt + 26], 0.35, STEEL2);
        anim[key] = function (t, a) {
          const k = (1 - Math.cos(t * 1.1)) / 2 * a;
          const d = flood ? 1 : -1;
          cap.position.y = d * k * 1;
          beam.rotation.x = -d * k * 0.012;
          wt.position.y = -d * k * 0.9;
          dl.rotation.z = -d * k * 2.6;
        };
      }
      oedometro('ade', 178, false);
      oedometro('exp', 236, true);
      // 13. cisalhamento direto
      {
        const g = test(za, 'cis', 350, 51, 40);
        const x = 350, y = 28, z = 0;
        if (ES && ES.cis) { anim.cis = ES.cis(estCtx, g); } else {
        const W = 110, D = 46, H = 78, x0 = x - W / 2, y0 = y - D / 2;
        mesa(g, x0, y0, W, D, H);
        const zt = z + H;
        const wt = pivot(g, x, y, 0);
        rod(wt, [0, 0, zt - 4], [0, 0, zt - 38], 0.4, '#5d6b74');
        for (let k = 0; k < 4; k++) cyl(wt, 0, 0, zt - 48 + k * 2.6, 8 - k * 0.3, 2.4, k % 2 ? '#8a959c' : '#6f7c84', 28);
        box(g, x0 + 6, y - 10, zt, W - 12, 20, 8, '#e4e8ea');
        box(g, x0 + 6, y - 10, zt + 8, 20, 20, 16, BLUEG);
        display(g, x0 + 9, x0 + 23, y + 10, zt + 12, zt + 18, '0,5');
        box(g, x0 + W - 16, y - 8, zt + 8, 8, 16, 26, STEEL);
        const hw = pivot(g, x0 + W - 8, y, zt + 26);
        cylX(hw, 0, 0, 0, 7, 1.2, STEEL, 32);
        cylX(hw, 1.2, 0, 0, 1.2, 1, STEEL2, 12);
        for (let k = 0; k < 3; k++) { const a = k * 2 * Math.PI / 3; rod(hw, [1.3, 0, 0], [1.3, 5.6 * Math.cos(a), 5.6 * Math.sin(a)], 0.45, STEEL2, 6); }
        ring(g, x + 30, y, zt + 20, 6.2, 0.8, '#c4cdd2');
        cylX(g, x + 10, y, zt + 20, 0.9, 13.8, STEEL2, 10);
        cylX(g, x + 36.2, y, zt + 20, 0.9, 16.8, STEEL2, 10);
        const low = pivot(g, 0, 0, 0);
        box(low, x - 10, y - 10, zt + 8, 20, 20, 7, BRASS);
        box(g, x - 8, y - 8, zt + 15, 16, 16, 6, '#e8c574');
        box(g, x - 6.5, y - 6.5, zt + 21, 13, 13, 0.1, soilMat, false);
        cyl(g, x, y, zt + 21, 5, 2, STEEL, 24);
        cyl(g, x, y, zt + 23, 1, 14, STEEL2, 10);
        box(g, x - 14, y - 2, zt + 37, 28, 4, 3, STEEL);
        [-13, 12].forEach(function (dx) { cyl(g, x + dx, y, zt + 8, 0.8, 29, STEEL2, 8); });
        const d1 = dial(g, x - 6, y + 4, zt + 44, 3.6, 'y');
        rod(g, [x - 6, y + 2, zt + 40.4], [x - 6, y + 2, zt + 40], 0.3, STEEL2);
        const d2 = dial(g, x + 30, y + 1.6, zt + 34, 3.6, 'y');
        anim.cis = function (t, a) {
          const k = loop(t * 0.25) * a;
          low.position.x = -k * 2.4;
          hw.rotation.x = -t * 2.4;
          d1.rotation.z = -k * 2;
          d2.rotation.z = -k * 4;
          wt.position.y = Math.sin(t * 2) * 0.3 * a;
        };
        }
      }
    }

    // ================================================= 14 a 16. campo
    // (no SVG o campo ia de x = 0 a 720 e y = 0 a 360; aqui fica ao lado do prédio)
    const zf = zone('cam', -780, 280);
    const FY = 360; // frente do corte, y = 640 no mundo
    {
      // caminho de pedras da porta até a sondagem
      const pa = group(scene, 'caminho');
      for (let i = 0; i < 9; i++) {
        const t = i / 8, px = -48 - t * 400, py = 220 + t * 250 + Math.sin(i * 1.7) * 6;
        cbox(pa, px, py, -1, 30, 22, 1.6, i % 2 ? '#b9b19c' : '#a8a08a', false);
      }
      // árvores ao fundo para dar profundidade
      [[-700, 70, 1.15], [-560, 10, 0.9], [-760, 200, 0.8], [-380, -10, 0.75]].forEach(function (a) {
        const s = a[2];
        cyl(pa, a[0], a[1], 0, 6 * s, 70 * s, '#7a5634', 10);
        cyl(pa, a[0], a[1], 60 * s, 44 * s, 70 * s, '#5f8f3a', 10, 22 * s);
        cyl(pa, a[0], a[1], 110 * s, 34 * s, 60 * s, '#6f9f45', 10, 6 * s);
      });
    }
    // 14. sondagem SPT
    {
      const g = test(zf, 'spt', 70, FY, -78);
      const x = 230, y = FY, z = 0;
      if (ES && ES.spt) { anim.spt = ES.spt(estCtx, g, FY); } else {
      // furo e amostrador vistos no corte
      box(g, x - 6, y, -104, 12, 0.3, 104, '#2a2018', false);
      box(g, x - 2.5, y + 0.1, -62, 5, 0.4, 62, '#c4cdd2', false);
      box(g, x - 4, y + 0.2, -102, 8, 0.4, 45, '#e4e9ec', false);
      box(g, x - 1.8, y + 0.4, -98, 3.6, 0.3, 37, soilMat, false);
      const top = [x, y, z + 480];
      const feet = [[x - 150, y - 60, z], [x + 40, y - 170, z], [x + 90, y - 6, z]];
      feet.forEach(function (f) { rod(g, f, top, 4.5, '#b48b4c', 8); });
      cyl(g, x - 150, y - 150, z, 26, 80, '#5b8fd9', 32, null, true);
      disc(g, x - 150, y - 150, z + 60, 25, '#3f6fb8');
      for (let k = 0; k < 4; k++) box(g, x - 120 + k * 7, y - 150, z, 6, 110, 6, STEEL);
      const w = [x + 90, y - 90];
      box(g, w[0] - 18, w[1] - 14, z, 36, 28, 26, '#e0a63a');
      cylX(g, w[0] - 18, w[1], z + 34, 8, 36, STEEL2, 24);
      box(g, w[0] - 14, w[1] - 4, z + 26, 4, 8, 8, '#c2861f');
      box(g, w[0] + 10, w[1] - 4, z + 26, 4, 8, 8, '#c2861f');
      rod(g, [x + 2, y, z + 476], [w[0], w[1], z + 40], 0.6, '#d9cfa8', 6);
      box(g, x - 2, y - 2, z, 4, 4, 70, STEEL);
      for (let k = 0; k < 3; k++) box(g, x - 2.2, y - 2.2, z + 20 + k * 15, 4.4, 4.4, 1, '#ffffff', false);
      box(g, x - 6, y - 6, z + 70, 12, 12, 8, STEEL);
      cyl(g, x, y, z + 78, 1.4, 70, STEEL2, 10);
      const hm = pivot(g, x, y, 0);
      cyl(hm, 0, 0, z + 96, 10, 52, '#3b464d', 24);
      const rope = rod(hm, [0, 0, z + 148], [0, 0, z + 470], 0.6, '#d9cfa8', 6);
      cylY(g, x, y - 3, z + 474, 9, 6, '#5d6b74', 20);
      anim.spt = function (t, a) {
        const ph = (t * 0.5) % 1;
        const h = (ph < 0.7 ? Math.sin(ph / 0.7 * Math.PI / 2) * 75 : 75 * (1 - Math.pow((ph - 0.7) / 0.3, 2))) * a;
        hm.position.y = h;
        rope.scale.y = (322 - h) / 322;
        rope.position.y = z + 148 + (322 - h) / 2;
      };
      }
    }
    // 15. frasco de areia, em cima do aterro compactado
    const AX0 = 400, AY0 = 150, AW = 250, AD = FY - 150, AH = 90, AS = 60;
    {
      const g = test(zf, 'fra', 535, FY, 46);
      const x = 528, y = 280, z = AH;
      if (ES && ES.fra) { anim.fra = ES.fra(estCtx, g, AH); } else {
      box(g, x - 16, y - 16, z, 32, 32, 1, STEEL);
      disc(g, x, y, z + 1.02, 8.5, '#3b2a1c');
      cyl(g, x, y, z + 1, 8.5, 12, STEEL, 28, 1.8, true);
      cyl(g, x, y, z + 13, 2.2, 3, BRASS, 16);
      cylX(g, x + 2, y, z + 14.5, 0.7, 5, BRASS, 8);
      cyl(g, x, y, z + 16, 2.2, 3, glassMat, 14);
      cyl(g, x, y, z + 19, 2.6, 5, glassMat, 20, 9);
      const sand = cyl(g, x, y, z + 24, 8.6, 12, '#e2cf8f', 28);
      cyl(g, x, y, z + 24, 9, 20, glassMat, 28);
      cyl(g, x, y, z + 44, 2.4, 2, '#e8705a', 14);
      // furo cavado no aterro ao lado, com o solo retirado num saco
      disc(g, x - 30, y + 14, z + 0.05, 6, '#5a3c26');
      cyl(g, x - 36, y - 18, z, 7, 10, '#d8d0b8', 14, 6);
      anim.fra = function (t, a) {
        const k = loop(t * 0.2) * a;
        sand.scale.y = 1 - k * 0.7;
        sand.position.y = z + 24 + 6 * (1 - k * 0.7);
      };
      }
    }
    // 16. instrumentação: aterro, piezômetro, placa de recalque, nível e marco
    {
      const g = test(zf, 'ins', 690, FY, -78);
      // o aterro é do campo, não de um ensaio: assim não some quando outro ensaio (o frasco de areia) está em foco
      const at = group(zf, 'aterro');
      prism(at, [[AX0, 0], [AX0 + AW, 0], [AX0 + AW - AS, AH], [AX0 + AS, AH]], AY0, FY, soilRep(1 / 60, 1 / 60, '#e8c79a'));
      for (let k = 1; k < 3; k++) {
        const zz = AH * k / 3, a = AS * zz / AH;
        box(at, AX0 + a, FY, zz - 0.5, AW - 2 * a, 0.3, 1, '#9c784a', false);
      }
      if (ES && ES.ins) { anim.ins = ES.ins(estCtx, g, FY); } else {
      cbox(g, 660, 90, 0, 16, 16, 18, '#d9d4c7');
      // nível topográfico
      const nx = 610, ny = 60;
      [[-35, -10], [25, -28], [14, 32]].forEach(function (d) { rod(g, [nx + d[0], ny + d[1], 0], [nx, ny, 150], 1.4, '#c2861f', 6); });
      cbox(g, nx, ny, 150, 14, 14, 3, '#e0a63a');
      cbox(g, nx, ny, 153, 10, 10, 5, '#f1f3f4');
      cylX(g, nx - 12, ny, 158, 4, 26, STEEL, 20);
      // piezômetro no corte
      const px = 590;
      box(g, px - 2.4, FY, -92, 4.8, 0.3, 196, '#eef2f4', false);
      box(g, px - 4, FY + 0.1, -98, 8, 0.3, 20, '#b6c0c6', false);
      const wat = box(g, px - 1.5, FY + 0.35, -92, 3, 0.3, 102, waterSolid, false);
      // placa de recalque na base do aterro
      const pl = pivot(g, 0, 0, 0);
      box(pl, 454, FY, 0, 32, 0.6, 3, '#5d6b74', false);
      box(pl, 468.2, FY + 0.1, 3, 3.6, 0.6, 115, '#eef2f4', false);
      anim.ins = function (t, a) {
        const k = (1 - Math.cos(t * 0.9)) / 2 * a;
        wat.scale.y = 1 - 0.25 * k;
        wat.position.y = -92 + 102 * (1 - 0.25 * k) / 2;
        pl.position.y = -k * 2;
      };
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
      STEEL: STEEL, STEEL2: STEEL2, PORC: PORC, BRASS: BRASS, DARK: DARK, BLUEG: BLUEG, LEG: LEG, glassMat: glassMat };
    // com os materiais do ensaio 1 o renderizador sai em sRGB: as cores próprias desta cena (escritas
    // como no CSS) passam para linear uma vez só, e as texturas desenhadas em canvas ganham a codificação sRGB
    if (MM) {
      const own = new Set(Object.keys(MM).map(function (k) { return MM[k]; }));
      const done = new Set();
      scene.traverse(function (o) {
        if (!o.material) return;
        [].concat(o.material).forEach(function (m) {
          if (own.has(m) || done.has(m)) return;
          done.add(m);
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
  function apply(THREE, cam, v) {
    const e = 30 * Math.PI / 180, a = v.az * Math.PI / 180;
    const c = new THREE.Vector3(v.c[0], v.c[1], v.c[2]);
    const dir = new THREE.Vector3(Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a));
    cam.position.copy(c).addScaledVector(dir, 3000);
    cam.up.set(0, 1, 0);
    cam.lookAt(c);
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
