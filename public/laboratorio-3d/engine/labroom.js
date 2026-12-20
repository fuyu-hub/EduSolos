// Sala comum dos ensaios (teste da versão 12, pedido do Samuel de 20/12/2026): o laboratório da vista geral
// (world.js) em volta do balcão do ensaio, no lugar da sala própria de cada ensaio.
//
// Como funciona:
// - constrói uma cópia nova do laboratório com buildLab (as mesmas opções da vista geral, vindas de lab3d.js),
//   para não herdar a transparência que a vista geral põe nas bancadas;
// - as bancadas que não são a do ensaio (car, com, agu) entram paradas, sem interação, e juntadas em poucas
//   malhas por material (mergeStatic), para a cena em primeira pessoa não pesar;
// - a bancada do ensaio sai do lugar: o ensaio põe a dele (com os itens que se pegam) onde ela ficava. Os
//   aparelhos dos outros ensaios da mesma bancada vão para um balcão extra na parede da frente, que a vista
//   geral não mostra, com o tanque de lavagem, blocos de solo indeformado e sacos de amostra;
// - as paredes, o forro e as luminárias são da sala do ensaio (engine/models.js, room), do tamanho do laboratório.
//
// Coordenadas: o ensaio usa (x, y, z) com o balcão ao longo de x e a parede em y = 0. O laboratório tem a bancada
// de preparação na parede da esquerda (x = 0), indo de y = 630 para y = 330. Aqui, x do ensaio = C − y do
// laboratório e y do ensaio = x do laboratório. Com C = 860, o balcão de 450 cm do ensaio 1 termina antes da
// porta (y 150 a 290 do laboratório), e a sala ganha uma parede da frente em y = 940 do laboratório.
(function (root) {
  function mergeStatic(T, src, rel, skip, onGeo) {
    // src: objetos a juntar; rel(mesh) devolve a matriz da malha no sistema do destino; skip(objeto) pula um ramo
    const buckets = new Map();
    const tmp = new T.Matrix4();
    function add(mat, geo, start, count, ns) {
      // ns: o ramo marcado com userData.ns não faz sombra; vai para uma malha à parte
      const key = mat.uuid + (ns ? '|ns' : '');
      let b = buckets.get(key);
      if (!b) { b = { m: mat, p: [], n: [], u: [], ns: !!ns }; buckets.set(key, b); }
      const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv;
      for (let i = start; i < start + count; i++) {
        b.p.push(P.getX(i), P.getY(i), P.getZ(i));
        if (N) b.n.push(N.getX(i), N.getY(i), N.getZ(i)); else b.n.push(0, 1, 0);
        if (U) b.u.push(U.getX(i), U.getY(i)); else b.u.push(0, 0);
      }
    }
    function walk(o, nsUp) {
      if (!o.visible || (skip && skip(o))) return;
      const ns = nsUp || !!(o.userData && o.userData.ns);
      if (o.isMesh && o.geometry && o.geometry.attributes && o.geometry.attributes.position) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        let geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
        tmp.copy(rel(o));
        geo.applyMatrix4(tmp);
        if (onGeo) onGeo(geo, o);
        if (Array.isArray(o.material) && geo.groups.length) {
          geo.groups.forEach(function (gr) { const m = mats[gr.materialIndex]; if (m && m.visible !== false) add(m, geo, gr.start, Math.min(gr.count, geo.attributes.position.count - gr.start), ns); });
        } else if (mats[0] && mats[0].visible !== false) add(mats[0], geo, 0, geo.attributes.position.count, ns);
        geo.dispose();
      }
      o.children.forEach(function (c) { walk(c, ns); });
    }
    src.forEach(function (o) { walk(o, false); });
    const out = [];
    buckets.forEach(function (b) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2));
      g.computeBoundingSphere();
      const m = new T.Mesh(g, b.m);
      m.castShadow = false; m.receiveShadow = true; m.matrixAutoUpdate = false;
      m.userData.ns = b.ns;
      out.push(m);
    });
    return out;
  }

  function buildLabRoom(o) {
    const T = o.T, P = o.P, M = o.M, K = o.kit, MT = o.MT || root.EduSolosMats(T);
    const C = o.c || 860, FRONT = o.front || 940, LX = 960;
    const g = new T.Group();
    // ---- casca: piso, forro, paredes, rodapé e luminárias (as mesmas da sala dos ensaios)
    const R = { x0: C - FRONT, x1: C, y0: -16, y1: LX + 16, h: 250 };
    const xs = [], ys = [];
    for (let x = R.x0 + 90; x < R.x1 - 40; x += 170) xs.push(x);
    for (let y = 60; y < R.y1 - 40; y += 210) ys.push(y);
    const room = P.room(g, R, { lamps: { xs: xs, ys: ys }, noWalls: true });
    // ---- paredes feitas aqui, com vão de verdade na porta (parede do fundo) e nas janelas (parede da direita).
    // Cada caixa leva duas cores: a pintura de dentro e a fachada de fora.
    const d0 = C - 290, d1 = C - 150, DH = 215;
    const WIN = [20, 440, 640, 800], WZ0 = 140, WZ1 = 220, WW = 120;
    const FACH = MT.lam('#ece2cc', MT.tex.reboco), BARRA = MT.lam('#8f8473', MT.tex.reboco);
    // pedaços de uma parede com vãos: [a, b, z0, z1] ao longo do comprimento
    function pieces(a0, a1, h, holes) {
      const out = []; let cur = a0;
      holes.slice().sort(function (p, q) { return p[0] - q[0]; }).forEach(function (o) {
        if (o[0] > cur) out.push([cur, o[0], 0, h]);
        if (o[2] > 0) out.push([o[0], o[1], 0, o[2]]);
        if (o[3] < h) out.push([o[0], o[1], o[3], h]);
        cur = o[1];
      });
      if (a1 > cur) out.push([cur, a1, 0, h]);
      return out;
    }
    // caixa com material por face (ordem do three: +x, -x, topo, base, +y do mundo, -y do mundo)
    function bxm(p, x, y, z, w, d, h, mats) {
      const ge = new T.BoxGeometry(w, h, d), uv = ge.attributes.uv;
      // coordenadas de textura em metros de verdade (repete a cada 2 m), para a pintura não esticar nas paredes compridas
      const fs = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
      for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * fs[f][0] / 200 + (x + y) / 200, uv.getY(i) * fs[f][1] / 200 + z / 200); }
      const m = new T.Mesh(ge, mats);
      m.position.set(x + w / 2, z + h / 2, y + d / 2); p.add(m); return m;
    }
    function wallX(y, outNeg, mIn, holes) {     // parede que corre em x (fundo e frente), 16 de espessura
      pieces(R.x0 - 16, R.x1 + 16, R.h, holes).forEach(function (q) {
        const f = [mIn, mIn, mIn, mIn, outNeg ? mIn : FACH, outNeg ? FACH : mIn];
        bxm(room, q[0], y, q[2], q[1] - q[0], 16, q[3] - q[2], f);
      });
    }
    function wallY(x, outNeg, mIn, holes) {     // parede que corre em y (esquerda e direita)
      pieces(R.y0, R.y1, R.h, holes).forEach(function (q) {
        const f = [outNeg ? mIn : FACH, outNeg ? FACH : mIn, mIn, mIn, mIn, mIn];
        bxm(room, x, q[0], q[2], 16, q[1] - q[0], q[3] - q[2], f);
      });
    }
    wallX(R.y0, true, M.wall, [[d0, d1, 0, DH]]);
    wallX(R.y1 - 16, false, M.wall, []);
    wallY(R.x0 - 16, true, M.wallSide, []);
    wallY(R.x1, false, M.wallSide, WIN.map(function (wx) { return [wx, wx + WW, WZ0, WZ1]; }));
    // rodapé de granito por dentro (com o vão da porta) e barra escura na fachada por fora
    P.bx(room, R.x0, 0, 0, d0 - 8 - R.x0, 1.2, 8, M.graniteEdge, false);
    P.bx(room, d1 + 8, 0, 0, R.x1 - d1 - 8, 1.2, 8, M.graniteEdge, false);
    P.bx(room, R.x0, R.y1 - 17.2, 0, R.x1 - R.x0, 1.2, 8, M.graniteEdge, false);
    P.bx(room, R.x0, R.y0, 0, 1.2, R.y1 - R.y0, 8, M.graniteEdge, false);
    P.bx(room, R.x1 - 1.2, R.y0, 0, 1.2, R.y1 - R.y0, 8, M.graniteEdge, false);
    const BX0 = R.x0 - 17, BX1 = R.x1 + 17, BY0 = R.y0 - 1, BY1 = R.y1 + 1;
    P.bx(room, BX0, BY0 - 0.6, 0, d0 - 8 - BX0, 1.2, 60, BARRA, false);
    P.bx(room, d1 + 8, BY0 - 0.6, 0, BX1 - d1 - 8, 1.2, 60, BARRA, false);
    P.bx(room, BX0, BY1 - 0.6, 0, BX1 - BX0, 1.2, 60, BARRA, false);
    P.bx(room, BX0 - 0.6, BY0, 0, 1.2, BY1 - BY0, 60, BARRA, false);
    P.bx(room, BX1 - 0.6, BY0, 0, 1.2, BY1 - BY0, 60, BARRA, false);
    // laje e platibanda por cima, para quem olha de fora
    P.bx(room, BX0 - 6, BY0 - 6, R.h + 3, BX1 - BX0 + 12, BY1 - BY0 + 12, 14, MT.lam('#d6d0c4'), false);
    [[BX0 - 6, BY0 - 6, BX1 - BX0 + 12, 14], [BX0 - 6, BY1 - 8, BX1 - BX0 + 12, 14], [BX0 - 6, BY0 - 6, 14, BY1 - BY0 + 12], [BX1 - 8, BY0 - 6, 14, BY1 - BY0 + 12]].forEach(function (q) {
      P.bx(room, q[0], q[1], R.h + 17, q[2], q[3], 36, FACH, false);
    });
    // marco da porta (as folhas ficam fora da malha juntada: elas abrem)
    P.bx(room, d0 - 8, -17, 0, 8, 18, DH + 8, M.frame, false);
    P.bx(room, d1, -17, 0, 8, 18, DH + 8, M.frame, false);
    P.bx(room, d0, -17, DH, d1 - d0, 18, 8, M.frame, false);
    P.bx(room, d0 - 8, -40, -0.2, d1 - d0 + 16, 24, 0.6, M.graniteEdge, false);   // soleira
    // janelas basculantes de verdade: marco de alumínio, lâminas de vidro claro inclinadas, vê-se lá fora
    const VIDRO = MT.pho ? MT.pho('#dfeef3', 90, '#ffffff', { transparent: true, opacity: 0.22, depthWrite: false }) : (M.glass || M.frosted);
    WIN.forEach(function (wx) {
      P.bx(room, C - 1, wx - 4, WZ0 - 4, 18, WW + 8, 4, M.frame, false);
      P.bx(room, C - 1, wx - 4, WZ1, 18, WW + 8, 4, M.frame, false);
      P.bx(room, C - 1, wx - 4, WZ0, 18, 4, WZ1 - WZ0, M.frame, false);
      P.bx(room, C - 1, wx + WW, WZ0, 18, 4, WZ1 - WZ0, M.frame, false);
      P.bx(room, C + 6, wx + WW / 2 - 1.5, WZ0, 3, 3, WZ1 - WZ0, M.frame, false);
      P.bx(room, C - 8, wx - 8, WZ0 - 6, 10, WW + 16, 2.4, M.graniteEdge, false);     // peitoril por dentro
      [[wx + 1, wx + WW / 2 - 1.5], [wx + WW / 2 + 1.5, wx + WW - 1]].forEach(function (sd) {
        for (let i = 0; i < 9; i++) {
          const q = P.bx(room, C + 7, sd[0], WZ0 + 1.5 + i * 8.8, 0.5, sd[1] - sd[0], 8.2, VIDRO, false);
          q.rotation.z = 0.32;
        }
      });
    });

    // ---- onde se pode pisar: grade de 10 cm sobre a planta da sala; 1 = ocupado (bancada, móvel, caixa no chão)
    // a grade cobre o pátio inteiro (dentro da grade de fora); as paredes ficam marcadas, menos o vão da porta,
    // que só deixa passar com a porta aberta
    const YD = { x0: R.x0 - 250, x1: R.x1 + 390, y0: -640, y1: R.y1 + 150 };
    const CELL = 10, GX0 = YD.x0, GY0 = YD.y0, NX = Math.ceil((YD.x1 - YD.x0) / CELL), NY = Math.ceil((YD.y1 - YD.y0) / CELL);
    const occ = new Uint8Array(NX * NY);
    function mark(x0, y0, x1, y1) {
      const i0 = Math.max(0, Math.floor((Math.min(x0, x1) - GX0) / CELL)), i1 = Math.min(NX - 1, Math.floor((Math.max(x0, x1) - GX0) / CELL));
      const j0 = Math.max(0, Math.floor((Math.min(y0, y1) - GY0) / CELL)), j1 = Math.min(NY - 1, Math.floor((Math.max(y0, y1) - GY0) / CELL));
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) occ[j * NX + i] = 1;
    }
    const RAD = 18;
    const door = { open: 0, want: 0 };
    function blocked(x, y) {
      if (door.open < 0.8 && x + RAD > d0 && x - RAD < d1 && y + RAD > -18 && y - RAD < 1) return true;
      const i0 = Math.floor((x - RAD - GX0) / CELL), i1 = Math.floor((x + RAD - GX0) / CELL);
      const j0 = Math.floor((y - RAD - GY0) / CELL), j1 = Math.floor((y + RAD - GY0) / CELL);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        if (i < 0 || j < 0 || i >= NX || j >= NY) return true;
        if (occ[j * NX + i]) return true;
      }
      return false;
    }
    // paredes (a grade de 10 cm arredonda para fora, então a marca fica um pouco dentro da espessura)
    mark(R.x0 - 14, R.y0 + 1, d0 - 1, R.y0 + 15);
    mark(d1 + 1, R.y0 + 1, R.x1 + 14, R.y0 + 15);
    mark(R.x0 - 14, R.y1 - 15, R.x1 + 14, R.y1 - 1);
    mark(R.x0 - 15, R.y0, R.x0 - 2, R.y1);
    mark(R.x1 + 2, R.y0, R.x1 + 15, R.y1);
    // uma peça do laboratório (coordenadas do laboratório no three: x, altura, y) ocupa o chão se desce abaixo
    // de 1 m e tem mais de 8 cm de altura (fica de fora o que está pendurado na parede e o que é só um tapete)
    const _bb = new T.Box3();
    function footLab(geo) {
      geo.computeBoundingBox(); const b = geo.boundingBox;
      if (b.min.y > 100 || b.max.y < 8) return;
      mark(C - b.max.z, b.min.x, C - b.min.z, b.max.x);
    }
    function footEnsMesh(q) {
      _bb.setFromObject(q);
      if (_bb.min.y > 100 || _bb.max.y < 8) return;
      mark(_bb.min.x, _bb.min.z, _bb.max.x, _bb.max.z);
    }
    function footEns(obj) {
      obj.updateMatrixWorld(true);
      obj.traverse(function (q) {
        if (!q.isMesh) return;
        _bb.setFromObject(q);
        if (_bb.min.y > 100 || _bb.max.y < 8) return;
        mark(_bb.min.x, _bb.min.z, _bb.max.x, _bb.max.z);
      });
    }

    // ---- o laboratório: uma cópia nova, as outras bancadas paradas e juntadas
    const lab = o.B(T, o.labOpt || {});
    lab.scene.updateMatrixWorld(true);
    const labG = new T.Group();
    labG.rotation.y = -Math.PI / 2; labG.position.x = C;
    g.add(labG);
    const keep = (o.zones || ['car', 'com', 'agu']).map(function (k) { return lab.zones[k]; }).filter(Boolean);
    const inv = new T.Matrix4();
    function relLab(m) { return m.matrixWorld; }
    const statics = mergeStatic(T, keep, relLab, null, footLab);
    statics.forEach(function (m) { labG.add(m); });

    // ---- balcão extra na parede da frente: a bancada do ensaio (zona prep) inteira, sem o aparelho do ensaio
    // ativo, virada para dentro da sala
    const zp = lab.zones[o.zone || 'prep'];
    const XB = 540, YB = FRONT;   // canto do balcão no laboratório: corre de x 540 para x 240, de frente para −y
    const place = new T.Matrix4().compose(new T.Vector3(XB, 0, YB), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI), new T.Vector3(1, 1, 1));
    inv.copy(zp.matrixWorld).invert();
    const relM = new T.Matrix4();
    const active = (o.active || []).map(function (k) { return lab.eq[k]; }).filter(Boolean);
    const extra = mergeStatic(T, [zp], function (m) { return relM.multiplyMatrices(place, new T.Matrix4().multiplyMatrices(inv, m.matrixWorld)); },
      function (q) { return active.indexOf(q) >= 0; }, footLab);
    extra.forEach(function (m) { labG.add(m); });

    // ---- decorações e móveis (coordenadas do laboratório, dentro de labG)
    const deco = new T.Group(); labG.add(deco);
    const B = K.box;
    const AZ = M.azulejo || M.masonry || '#eef0ee';
    // tanque de lavagem de alvenaria: um quadrado de meia parede, subindo do chão, oco no meio, todo de azulejo,
    // com o ralo no fundo e a torneira na parede (como o Samuel descreveu, 20/12)
    {
      const tx = 570, ty = FRONT - 96, W = 96, D = 96, H = 82, e = 10;
      B(deco, tx, ty, 0, W, e, H, AZ); B(deco, tx, ty + D - e, 0, W, e, H, AZ);
      B(deco, tx, ty + e, 0, e, D - 2 * e, H, AZ); B(deco, tx + W - e, ty + e, 0, e, D - 2 * e, H, AZ);
      B(deco, tx + e, ty + e, 0, W - 2 * e, D - 2 * e, 12, AZ);
      K.cyl(deco, tx + W / 2, ty + D / 2, 12, 3, 0.3, M.steelDark || '#7e878c', 16);
      B(deco, tx - 0.5, ty - 0.5, H, W + 1, e + 1, 1.5, M.granite || '#8d8b85');
      B(deco, tx - 0.5, ty + D - e - 0.5, H, W + 1, e + 1, 1.5, M.granite || '#8d8b85');
      B(deco, tx - 0.5, ty + e, H, e + 1, D - 2 * e, 1.5, M.granite || '#8d8b85');
      B(deco, tx + W - e - 0.5, ty + e, H, e + 1, D - 2 * e, 1.5, M.granite || '#8d8b85');
      B(deco, tx - 20, FRONT - 1.5, 0, W + 40, 1.5, 150, AZ, false);
      K.rod(deco, [tx + W / 2, FRONT - 1.5, 128], [tx + W / 2, FRONT - 22, 128], 1.1, M.chrome || '#d0d6d9');
      K.rod(deco, [tx + W / 2, FRONT - 22, 128], [tx + W / 2, FRONT - 24, 119], 1.0, M.chrome || '#d0d6d9');
      K.cyl(deco, tx + W / 2, FRONT - 6, 132, 1.7, 2.2, M.chrome || '#d0d6d9', 12);
      // mangueira enrolada na parede e um balde azul ao lado
      for (let k = 0; k < 4; k++) { const t = new T.Mesh(new T.TorusGeometry(13 - k * 0.6, 0.9, 6, 28), MT.lam('#3d8a4e')); t.position.set(tx + W + 28, 150 - k * 1.3, FRONT - 3); deco.add(t); }
      K.cyl(deco, tx + W + 30, FRONT - 26, 0, 16, 34, MT.lam('#2f62b8'), 22, 18);
    }
    // estrado com blocos parafinados e sacos de amostra
    const px = 690, py = FRONT - 70;
    B(deco, px, py, 0, 100, 64, 12, M.wood || '#9b7a52');
    [[px + 8, py + 8], [px + 52, py + 8], [px + 30, py + 34]].forEach(function (q, i) {
      const z0 = i === 2 ? 42 : 12;
      B(deco, q[0], q[1], z0, 30, 26, 30, '#efe6cf');
      B(deco, q[0] + 9, q[1] - 0.4, z0 + 18, 12, 0.3, 5, '#ffffff', false);
    });
    const sx = 810;
    [[sx, FRONT - 40, 1], [sx + 34, FRONT - 36, 0.9], [sx + 18, FRONT - 74, 1.05]].forEach(function (q) {
      K.lathe(deco, q[0], q[1], 0, [[0, 0], [14, 0], [16, 8], [15.5, 30], [12, 40], [4, 46], [3, 49], [0, 49]].map(function (v) { return [v[0] * q[2], v[1] * q[2]]; }), '#d8ccb0', 20);
      K.cyl(deco, q[0], q[1], 45 * q[2], 3.3 * q[2], 1.4, '#7a5a3a', 12);
    });

    // balcão de amostras indeformadas, na parede da direita do laboratório (atrás de quem trabalha no ensaio):
    // tampo de granito sobre base de alvenaria com azulejo e prateleira de baixo, como na foto do Samuel; em cima,
    // bandejas galvanizadas com blocos de solo (laterítico vermelho, amarelado, um parafinado, um embrulhado em
    // plástico) e torrões soltos; embaixo, peneiras, discos de madeira, balde e caixa
    {
      const bI = K.pivot(labG, 960, 380, 0); bI.rotation.y = -Math.PI / 2;
      const L = 400, D = 90, H = 92;
      B(bI, 0, 0, H - 4, L, D, 4, M.granite || '#8d8b85');
      B(bI, 0, D - 4, H - 7, L, 4, 3, M.graniteEdge || M.granite || '#8d8b85');
      [0, 130, 260, 390].forEach(function (x) { B(bI, Math.min(x, L - 10), 0, 0, 10, D - 6, H - 7, AZ); });
      B(bI, 0, 0, 22, L, D - 6, 4, AZ);
      B(bI, 0, 0, 0, L, 2, H - 7, AZ, false);
      // textura de solo própria para os blocos (grãos claros e escuros sobre branco, tingida pela cor do bloco)
      let sd = 77;
      function rn() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
      const stx = P.canvasTex(256, 256, function (gc, w, h) {
        gc.fillStyle = '#ffffff'; gc.fillRect(0, 0, w, h);
        for (let i = 0; i < 1400; i++) { const r = 0.6 + rn() * 2.6; gc.fillStyle = rn() < 0.55 ? 'rgba(70,30,15,.28)' : 'rgba(255,235,200,.35)'; gc.beginPath(); gc.ellipse(rn() * w, rn() * h, r, r * 0.75, rn() * 3, 0, 6.2832); gc.fill(); }
        for (let i = 0; i < 26; i++) { gc.strokeStyle = 'rgba(60,25,10,.25)'; gc.lineWidth = 0.8; gc.beginPath(); let x = rn() * w, y = rn() * h; gc.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rn() - 0.5) * 30; y += rn() * 24; gc.lineTo(x, y); } gc.stroke(); }
      });
      stx.wrapS = stx.wrapT = T.RepeatWrapping;
      function bloco(p, cx, cy, z, w, d, h, cor, amp) {
        const geo = new T.BoxGeometry(w, h, d, 6, 6, 6), pa = geo.attributes.position;
        for (let i = 0; i < pa.count; i++) {
          const x = pa.getX(i), y = pa.getY(i), zz = pa.getZ(i);
          const n = Math.sin(x * 0.7 + y * 0.3) * Math.cos(zz * 0.6 - y * 0.4) + Math.sin(x * 1.9 + zz * 1.3) * 0.5;
          const top = y > h / 2 - 0.1 ? 1 : 0;
          pa.setXYZ(i, x * (1 + 0.03 * n), y + (top ? n * amp * 0.8 - rn() * amp : 0), zz * (1 + 0.03 * n));
        }
        geo.computeVertexNormals();
        const m = new T.Mesh(geo, new T.MeshLambertMaterial({ color: MT.col(cor), map: stx }));
        m.position.set(cx, z + h / 2, cy); m.castShadow = true; p.add(m);
        return m;
      }
      const blocks = [
        { x: 40, w: 34, d: 30, h: 30, c: '#b85c3c' }, { x: 95, w: 30, d: 28, h: 34, c: '#c9a560' },
        { x: 150, w: 36, d: 32, h: 26, c: '#a84d30', film: true }, { x: 210, w: 30, d: 30, h: 30, c: '#efe6cf', par: true },
        { x: 265, w: 32, d: 30, h: 32, c: '#d2b06c' }, { x: 325, w: 38, d: 32, h: 30, c: '#b85c3c' }
      ];
      blocks.forEach(function (bk, i) {
        const ty0 = 18;
        K.tray(bI, bk.x - 26, ty0, H, 52, 44, 4, M.steel || '#c9d1d6');
        if (bk.par) { B(bI, bk.x - bk.w / 2, ty0 + 22 - bk.d / 2, H + 1, bk.w, bk.d, bk.h, '#efe6cf'); B(bI, bk.x - 6, ty0 + 22 - bk.d / 2 - 0.3, H + bk.h - 10, 12, 0.3, 5, '#ffffff', false); return; }
        bloco(bI, bk.x, ty0 + 22, H + 1, bk.w, bk.d, bk.h, bk.c, 2.2);
        if (bk.film) { const f = new T.Mesh(new T.CylinderGeometry(bk.w * 0.75, bk.w * 0.8, 7, 16, 1, true), new T.MeshLambertMaterial({ color: MT.col('#dfe6ee'), transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false })); f.position.set(bk.x, H + 4.5, ty0 + 22); bI.add(f); }
        for (let k = 0; k < 7; k++) { const r = P.rock(bI, 0, 0, 1 + rn() * 1.6, new T.MeshLambertMaterial({ color: MT.col(bk.c), map: stx })); r.position.set(bk.x - 20 + rn() * 40, H + 1.5, ty0 + 4 + rn() * 36); }
      });
      // embaixo: peneiras empilhadas, discos de madeira, balde e caixa
      for (let k = 0; k < 4; k++) K.cyl(bI, 40, 45, 26 + k * 6, 10, 6, k % 2 ? (M.brass || '#c99a45') : (M.steel || '#c9d1d6'), 24, null, true);
      for (let k = 0; k < 3; k++) K.cyl(bI, 100, 45, 26 + k * 5, 14, 5, M.wood || '#8a6b47', 24);
      K.cyl(bI, 170, 45, 26, 14, 30, MT.lam('#e8c84a'), 20, 16);
      B(bI, 220, 20, 26, 46, 40, 26, MT.lam('#4a5560'));
      B(bI, 300, 25, 26, 40, 34, 20, '#f2f2f2');
    }
    // azulejo em cm reais (o tanque, a base do balcão de indeformadas): 15 cm por peça
    deco.traverse(function (q) {
      if (!q.isMesh || q.material !== M.azulejo || !q.geometry.parameters || q.geometry.type !== 'BoxGeometry' || q.userData.uvOk) return;
      const pr = q.geometry.parameters, uv = q.geometry.attributes.uv, fs = [[pr.depth, pr.height], [pr.depth, pr.height], [pr.width, pr.depth], [pr.width, pr.depth], [pr.width, pr.height], [pr.width, pr.height]];
      for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * fs[f][0] / 60, uv.getY(i) * fs[f][1] / 60); }
      q.userData.uvOk = true;
    });
    deco.traverse(function (q) { if (q.isMesh) { q.castShadow = false; q.receiveShadow = true; } });
    g.updateMatrixWorld(true);
    footEns(deco);
    labG.traverse(function (q) { if (q.isGroup && q.parent === labG && q !== deco) footEns(q); });

    // ================= móveis e objetos da sala, pelas fotos do Samuel (coordenadas do ensaio) =================
    const mob = new T.Group(); g.add(mob);
    const LCm = {};
    function cor(c) { return LCm[c] || (LCm[c] = MT.lam(c)); }
    const ACO = M.steel || cor('#b9c0c4'), VID = M.glass || VIDRO;
    // ar-condicionado split na parede da direita, entre as janelas (as condensadoras ficam lá fora, na mesma altura)
    [[250, 92], [563, 74]].forEach(function (a) {
      P.bx(mob, C - 22, a[0], 194, 22, a[1], 30, cor('#f4f5f2'));
      P.bx(mob, C - 23, a[0] + 2, 194, 2, a[1] - 4, 6, cor('#d9dcd8'), false);
      for (let k = 0; k < 4; k++) P.bx(mob, C - 23.4, a[0] + 4, 196 + k * 1.3, 0.6, a[1] - 8, 0.5, cor('#b9bdb9'), false);
      P.bx(mob, C - 22.6, a[0] + a[1] - 14, 214, 0.8, 8, 3, cor('#6fd3ff'), false);
      K.rod(mob, [C - 8, a[0] + a[1] - 6, 194], [C - 3, a[0] + a[1] - 6, 120], 1.0, cor('#e8e8e4'));
    });
    // quadro branco na parede da esquerda, perto do canto do fundo, com a lista dos ensaios do dia
    {
      const qt = P.canvasTex(512, 320, function (gc, w, h) {
        gc.fillStyle = '#fbfcfc'; gc.fillRect(0, 0, w, h);
        gc.fillStyle = 'rgba(180,190,200,0.12)'; for (let i = 0; i < 6; i++) gc.fillRect(40 + i * 70, 20 + (i % 3) * 60, 120, 30);
        gc.fillStyle = '#1f4fa3'; gc.font = 'bold 34px sans-serif'; gc.fillText('Ensaios da semana', 30, 56);
        gc.fillStyle = '#20262b'; gc.font = '26px sans-serif';
        ['1. Amostragem e preparação', '2. Tátil-visual', '3. Umidade (métodos rápidos)'].forEach(function (t, i) { gc.fillText(t, 44, 120 + i * 46); });
        gc.fillStyle = '#b8322b'; gc.font = 'bold 26px sans-serif'; gc.fillText('w = Mw / Ms × 100', 44, 278);
      });
      P.bx(mob, R.x0, 22, 96, 2.2, 186, 114, cor('#b8bfc3'), false);
      P.plane(mob, 180, 108, new T.MeshLambertMaterial({ map: qt }), R.x0 + 2.4, 115, 150, 0, Math.PI / 2, 0);
      P.bx(mob, R.x0, 30, 94, 7, 170, 2, cor('#b8bfc3'), false);
      [['#1f4fa3', 60], ['#20262b', 72], ['#b8322b', 84]].forEach(function (q) { const m = K.cyl(mob, R.x0 + 4, q[1], 96, 0.9, 11, cor(q[0]), 8); if (m) { m.rotation.z = Math.PI / 2; } });
    }
    // mural de cortiça na parede da frente, com avisos presos por tachinhas, e o relógio em cima
    {
      const mt = P.canvasTex(256, 192, function (gc, w, h) {
        gc.fillStyle = '#b98a57'; gc.fillRect(0, 0, w, h);
        for (let i = 0; i < 2500; i++) { gc.fillStyle = ['rgba(120,80,40,.25)', 'rgba(230,190,140,.25)'][i % 2]; gc.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); }
        [[18, 16, 70, 92, '#ffffff'], [100, 24, 60, 70, '#fff3a8'], [172, 14, 66, 88, '#ffffff'], [30, 120, 90, 56, '#dff1ff'], [140, 116, 92, 62, '#ffffff']].forEach(function (q) {
          gc.fillStyle = 'rgba(0,0,0,.15)'; gc.fillRect(q[0] + 3, q[1] + 3, q[2], q[3]);
          gc.fillStyle = q[4]; gc.fillRect(q[0], q[1], q[2], q[3]);
          gc.fillStyle = 'rgba(60,70,80,.55)'; for (let k = 0; k < 5; k++) gc.fillRect(q[0] + 6, q[1] + 10 + k * 9, q[2] - 14 - (k % 2) * 10, 2);
          gc.fillStyle = ['#d33', '#36c', '#3a3'][q[0] % 3]; gc.beginPath(); gc.arc(q[0] + q[2] / 2, q[1] + 4, 3, 0, 7); gc.fill();
        });
      });
      P.bx(mob, 638, R.y1 - 18.4, 116, 114, 2.4, 86, M.wood || cor('#8a6b47'), false);
      P.plane(mob, 108, 80, new T.MeshLambertMaterial({ map: mt }), 695, R.y1 - 18.6, 159, 0, Math.PI, 0);
      const ct = P.canvasTex(128, 128, function (gc, w, h) {
        gc.fillStyle = '#ffffff'; gc.beginPath(); gc.arc(64, 64, 62, 0, 7); gc.fill();
        gc.strokeStyle = '#222'; gc.lineWidth = 3;
        for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; gc.beginPath(); gc.moveTo(64 + Math.sin(a) * 50, 64 - Math.cos(a) * 50); gc.lineTo(64 + Math.sin(a) * 58, 64 - Math.cos(a) * 58); gc.stroke(); }
        gc.lineWidth = 5; gc.beginPath(); gc.moveTo(64, 64); gc.lineTo(64 + 26, 64 + 18); gc.stroke();
        gc.lineWidth = 3; gc.beginPath(); gc.moveTo(64, 64); gc.lineTo(64 - 10, 64 - 44); gc.stroke();
      });
      const rel = K.cyl(mob, 695, R.y1 - 19, 212, 15, 3, cor('#2b3135'), 28);
      if (rel) { rel.rotation.x = Math.PI / 2; rel.position.set(695, 222, R.y1 - 19); }
      P.plane(mob, 27, 27, new T.MeshBasicMaterial({ map: ct, transparent: true, alphaTest: 0.5 }), 695, R.y1 - 20.7, 222, 0, Math.PI, 0);
    }
    // estante de aço azul encostada na parede da frente (como a foto): vidraria, provetas, peneiras e caixas
    {
      const x0 = 496, y0 = R.y1 - 16 - 46, W = 124, D = 44, AZU = cor('#2f5fa8');
      [[x0, y0], [x0 + W - 4, y0], [x0, y0 + D - 4], [x0 + W - 4, y0 + D - 4]].forEach(function (q) { P.bx(mob, q[0], q[1], 0, 4, 4, 198, AZU); });
      const lv = [8, 52, 96, 140, 184];
      lv.forEach(function (z) { P.bx(mob, x0, y0, z, W, D, 2, AZU); P.bx(mob, x0, y0 - 0.5, z - 3, W, 1, 5, AZU, false); });
      // chão: caixas amarela e marrom
      P.bx(mob, x0 + 6, y0 + 4, 10, 52, 36, 30, cor('#e2b52b'));
      P.bx(mob, x0 + 64, y0 + 4, 10, 52, 36, 30, cor('#7a4f2c'));
      // segunda: béqueres e provetas
      [[x0 + 12, 9], [x0 + 30, 7], [x0 + 46, 11], [x0 + 64, 8]].forEach(function (q) { K.lathe(mob, q[0], y0 + 20, 54, [[0, 0], [q[1], 0], [q[1], q[1] * 1.5], [q[1] + 0.8, q[1] * 1.5 + 1], [0, q[1] * 1.5 + 1]], VID, 18); });
      [x0 + 84, x0 + 94, x0 + 104, x0 + 114].forEach(function (x, i) { K.cyl(mob, x, y0 + 26, 54, 3.2, 34 + i * 3, VID, 12); K.cyl(mob, x, y0 + 26, 54, 5, 1.5, VID, 12); });
      // terceira: pilha de peneiras e fundo
      for (let k = 0; k < 5; k++) K.cyl(mob, x0 + 30, y0 + 22, 98 + k * 6, 15, 6, k % 2 ? (M.brass || cor('#c99a45')) : ACO, 26, null, true);
      for (let k = 0; k < 4; k++) K.cyl(mob, x0 + 82, y0 + 22, 98 + k * 6, 13, 6, ACO, 26, null, true);
      // quarta: estojos de madeira e frascos âmbar
      P.bx(mob, x0 + 6, y0 + 6, 142, 46, 30, 18, M.wood || cor('#8a6b47'));
      P.bx(mob, x0 + 56, y0 + 8, 142, 30, 26, 14, M.wood || cor('#8a6b47'));
      [x0 + 96, x0 + 106, x0 + 116].forEach(function (x) { K.cyl(mob, x, y0 + 20, 142, 4, 14, cor('#7a3f16'), 12); K.cyl(mob, x, y0 + 20, 156, 2.2, 3, cor('#202020'), 10); });
      // em cima: caixas de papelão
      P.bx(mob, x0 + 4, y0 + 4, 186, 56, 38, 22, cor('#c49a63'));
      P.bx(mob, x0 + 64, y0 + 6, 186, 50, 34, 16, cor('#b88d58'));
    }
    // lixeiras (comum e de resíduo de solo) embaixo do mural
    [[650, '#4a5560'], [700, '#2f7d43']].forEach(function (q) {
      K.cyl(mob, q[0] + 18, R.y1 - 40, 0, 16, 52, cor(q[1]), 20, 18);
      K.cyl(mob, q[0] + 18, R.y1 - 40, 52, 19, 3, cor(q[1]), 20);
    });
    // extintor junto da porta, com a placa vermelha em cima
    {
      const ex = 740;
      P.bx(mob, ex - 6, 0, 46, 12, 2, 10, cor('#3a3a3a'), false);
      K.cyl(mob, ex, 10, 22, 8, 48, cor('#c4241c'), 18);
      K.lathe(mob, ex, 10, 70, [[0, 0], [8, 0], [6, 4], [2.5, 6], [0, 6]], cor('#c4241c'), 16);
      P.bx(mob, ex - 3, 7, 76, 6, 6, 4, cor('#222'));
      K.rod(mob, [ex + 3, 9, 78], [ex + 9, 16, 40], 1.0, cor('#222'));
      P.bx(mob, ex - 12, 1.2, 104, 24, 0.6, 24, cor('#c4241c'), false);
      P.bx(mob, ex - 6, 1.6, 110, 12, 0.6, 12, cor('#f2f2f2'), false);
    }
    // jalecos pendurados no fundo, perto do canto da direita
    [790, 822].forEach(function (x, i) {
      K.cyl(mob, x, 2, 168, 1.2, 4, cor('#7d858a'), 8);
      K.lathe(mob, x, 12, 76, [[0, 92], [9, 90], [15, 84], [17, 60], [19, 0], [0, 0]], cor(i ? '#f3f4f2' : '#e9ecef'), 14);
      K.lathe(mob, x, 12, 158, [[0, 0], [8, 0], [5, 8], [0, 9]], cor(i ? '#f3f4f2' : '#e9ecef'), 12);
    });
    // banquetas de laboratório do lado da ilha do meio
    [610, 700, 790].forEach(function (yy) {
      const x = 372;
      K.lathe(mob, x, yy, 58, [[0, 0], [15, 0], [16, 2], [15, 5], [0, 5]], cor('#2c3338'), 24);
      K.cyl(mob, x, yy, 6, 2, 52, ACO, 10);
      K.cyl(mob, x, yy, 28, 12, 1.2, ACO, 20, null, true);
      for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; K.rod(mob, [x, yy, 6], [x + Math.cos(a) * 22, yy + Math.sin(a) * 22, 1], 1.3, cor('#2c3338')); }
    });
    mob.traverse(function (q) { if (q.isMesh) { q.castShadow = false; q.receiveShadow = true; } });

    // lá fora, encostados no prédio: betoneira, carrinho de mão e tambores azuis (como na foto do laboratório)
    const obra = new T.Group(); g.add(obra);
    {
      const bx0 = 60, by0 = -200;
      // betoneira: tambor laranja inclinado sobre o cavalete, com roda e motor
      const tb = new T.Group(); tb.position.set(bx0, 78, by0); tb.rotation.z = 0.55; obra.add(tb);
      const pts = [[0, -34], [18, -34], [30, -22], [33, 0], [28, 18], [18, 34], [16, 36]].map(function (q) { return new T.Vector2(q[0], q[1]); });
      const dr = new T.Mesh(new T.LatheGeometry(pts, 24), cor('#e07a24')); dr.material.side = T.DoubleSide; tb.add(dr);
      const an = new T.Mesh(new T.TorusGeometry(31, 2, 6, 28), cor('#b55d16')); an.rotation.x = Math.PI / 2; tb.add(an);
      [[-28, -24], [28, -24], [-28, 24], [28, 24]].forEach(function (q) { K.rod(obra, [bx0 + q[0], by0 + q[1], 0], [bx0, by0, 66], 2, cor('#3c4650')); });
      K.cyl(obra, bx0 + 42, by0, 16, 16, 8, cor('#222'), 20).rotation.x = Math.PI / 2;
      P.bx(obra, bx0 - 50, by0 - 14, 50, 26, 28, 24, cor('#3c4650'));
      // carrinho de mão verde
      const cx = 170, cy = -160;
      K.lathe(obra, cx, cy, 34, [[0, 0], [20, 0], [30, 18], [0, 18]], cor('#3f7f46'), 4).rotation.y = Math.PI / 4;
      const rd = new T.Mesh(new T.TorusGeometry(16, 4, 8, 20), cor('#222')); rd.position.set(cx - 44, 18, cy); obra.add(rd);
      [[-8], [8]].forEach(function (q) { K.rod(obra, [cx - 44, cy + q[0] * 0.2, 18], [cx + 60, cy + q[0] * 2.2, 62], 1.6, cor('#9a9a92')); K.rod(obra, [cx + 20, cy + q[0] * 2, 30], [cx + 30, cy + q[0] * 2, 0], 1.4, cor('#9a9a92')); });
      // tambores azuis perto da fachada da direita
      [[920, 780], [962, 800], [930, 840]].forEach(function (q) {
        K.cyl(obra, q[0], q[1], 0, 28, 88, cor('#2a58b8'), 22);
        [20, 62].forEach(function (z) { K.cyl(obra, q[0], q[1], z, 29, 3, cor('#244c9c'), 22); });
        K.cyl(obra, q[0], q[1], 88, 26, 1, cor('#244c9c'), 22);
      });
    }
    obra.traverse(function (q) { if (q.isMesh) { q.castShadow = false; q.receiveShadow = true; } });

    // ================= lado de fora (coordenadas do ensaio: y < 0 fica atrás da parede da porta) =================
    // Um pátio cercado por uma grade, com a calçada em volta do prédio, o SPT montado num terreno de terra,
    // árvores e, para lá da grade, gramado, uma fileira de árvores e a névoa que fecha a vista.
    const ext = new T.Group(); g.add(ext);
    let spT = null;
    const far = new T.Group(); far.userData.ns = true; g.add(far);     // sem pegada no chão (céu, gramado, árvores distantes)
    const LC = {};
    function lamC(c) { return LC[c] || (LC[c] = MT.lam(c)); }
    let sd2 = 4242;
    function rnd() { sd2 = (sd2 * 16807) % 2147483647; return sd2 / 2147483647; }
    // grama: verde misturado com manchas secas (dezembro no sertão), em ladrilho de 2 m
    const gtex = P.canvasTex(256, 256, function (gc, w, h) {
      gc.fillStyle = '#7f9a4c'; gc.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) {
        const x = rnd() * w, y = rnd() * h, r = 10 + rnd() * 34;
        const cs = ['#8fa955', '#6f8c43', '#9aa45a', '#a9a565', '#7d9448'];
        gc.globalAlpha = 0.35; gc.fillStyle = cs[i % cs.length];
        for (let dx = -w; dx <= w; dx += w) for (let dy = -h; dy <= h; dy += h) { gc.beginPath(); gc.arc(x + dx, y + dy, r, 0, 7); gc.fill(); }
      }
      gc.globalAlpha = 0.55;
      for (let i = 0; i < 1600; i++) {
        const x = rnd() * w, y = rnd() * h, l = 2 + rnd() * 5;
        gc.strokeStyle = rnd() < 0.5 ? '#5d7a35' : (rnd() < 0.6 ? '#a3b46a' : '#b8ad74');
        gc.lineWidth = 1; gc.beginPath(); gc.moveTo(x, y); gc.lineTo(x + (rnd() - 0.5) * 2, y - l); gc.stroke();
      }
      gc.globalAlpha = 1;
    });
    gtex.wrapS = gtex.wrapT = T.RepeatWrapping; gtex.repeat.set(44, 44);
    const GRAMA = new T.MeshLambertMaterial({ map: gtex });
    const CX = (R.x0 + R.x1) / 2, CY = 220;
    const chao = new T.Mesh(new T.CircleGeometry(4200, 48), GRAMA);
    chao.rotation.x = -Math.PI / 2; chao.position.set(CX, -0.8, CY); far.add(chao);
    // calçada de concreto em volta do prédio
    const CALC = new T.MeshLambertMaterial({ map: (MT.tex && MT.tex.concrete) ? (function () { const t = MT.tex.concrete.clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(10, 10); t.needsUpdate = true; return t; })() : null, color: MT.col('#cfcbc2') });
    P.bx(ext, BX0 - 100, BY0 - 100, -2.1, BX1 - BX0 + 200, BY1 - BY0 + 200, 2, CALC, false);
    // terreno de terra batida em volta do SPT e caminho de placas da porta até ele
    const SPX = 300, SPY = -390;
    const terra = new T.Mesh(new T.CircleGeometry(240, 40), lamC('#9b6b45'));
    terra.rotation.x = -Math.PI / 2; terra.position.set(SPX, -0.5, SPY); terra.scale.set(1, 0.78, 1); ext.add(terra);
    for (let i = 0; i < 7; i++) {
      const t = i / 6, x = 640 + (SPX + 150 - 640) * t, y = -150 - t * 200;
      P.bx(ext, x - 30, y - 18, -0.6, 60, 36, 1.0, i % 2 ? lamC('#bdb8ac') : lamC('#b2ad9f'), false);
    }
    // sondagem SPT montada: o tripé do laboratório, sem o corte do terreno (só o que fica acima do chão)
    if (lab.eq.spt) {
      const sp = lab.eq.spt, bb = new T.Box3();
      const keepM = function (q) { bb.setFromObject(q); return bb.max.y < 1.5; };
      const sb = new T.Box3();
      sp.traverse(function (q) { if (q.isMesh && !keepM(q)) sb.expandByObject(q); });
      // o tripé vai para (SPX, SPY) do ensaio: em coordenadas do laboratório, x = SPY e y = C − SPX
      const shift = new T.Matrix4().makeTranslation(SPY - (sb.min.x + sb.max.x) / 2, 0, (C - SPX) - (sb.min.z + sb.max.z) / 2);
      const relS = new T.Matrix4();
      const sm = mergeStatic(T, [sp], function (m) { return relS.multiplyMatrices(shift, m.matrixWorld); }, keepM);
      const spG = new T.Group(); labG.add(spG); sm.forEach(function (m) { spG.add(m); });
      spT = spG;
    }
    // árvores: tronco que afina, dois galhos e uma copa de vários bolos de folha
    // bolo de folhas: icosaedro com os vértices puxados ao acaso, o mesmo puxão para o mesmo ponto (sem rasgar a malha)
    function bolo(r, fz) {
      const ge = new T.IcosahedronGeometry(r, 1), pa = ge.attributes.position, ks = {};
      for (let k = 0; k < pa.count; k++) {
        const key = Math.round(pa.getX(k) * 10) + ',' + Math.round(pa.getY(k) * 10) + ',' + Math.round(pa.getZ(k) * 10);
        if (ks[key] == null) ks[key] = 0.82 + rnd() * 0.32;
        const f = ks[key]; pa.setXYZ(k, pa.getX(k) * f, pa.getY(k) * f * fz, pa.getZ(k) * f);
      }
      ge.computeVertexNormals(); return ge;
    }
    function arvore(p, x, y, s, seed) {
      sd2 = seed;
      const tronco = lamC('#6e5236');
      K.lathe(p, x, y, 0, [[0, 0], [16 * s, 0], [11 * s, 14 * s], [9 * s, 120 * s], [7 * s, 210 * s], [0, 214 * s]], tronco, 10);
      [[0.9, 150], [-1.4, 175], [2.6, 190]].forEach(function (b) {
        K.rod(p, [x, y, b[1] * s], [x + Math.cos(b[0]) * 70 * s, y + Math.sin(b[0]) * 70 * s, (b[1] + 60) * s], 4.2 * s, tronco);
      });
      const fol = ['#4f7a34', '#5d8a3b', '#46702f', '#6a9342'];
      for (let i = 0; i < 9; i++) {
        const a = rnd() * 6.28, r = (20 + rnd() * 70) * s, z = (220 + rnd() * 90) * s;
        const ge = bolo((52 + rnd() * 34) * s, 0.8);
        const m = new T.Mesh(ge, lamC(fol[i % fol.length]));
        m.position.set(x + Math.cos(a) * r, z, y + Math.sin(a) * r); p.add(m);
      }
    }
    arvore(ext, 1060, -430, 1.25, 11);
    arvore(ext, -250, 120, 0.7, 23);
    arvore(ext, 1120, 640, 1.1, 37);
    arvore(ext, -255, 880, 0.68, 51);
    // arbustos ao pé da grade
    [[-280, -560], [-140, -590], [880, -590], [1200, -100], [1200, 300], [-290, 480], [500, 1090], [800, 1090]].forEach(function (q, i) {
      sd2 = 900 + i * 13;
      for (let k = 0; k < 3; k++) {
        const ge = bolo(26 + rnd() * 14, 1);
        const m = new T.Mesh(ge, lamC(['#557d37', '#6b9140', '#4a7031'][k]));
        m.scale.set(1, 0.7, 1); m.position.set(q[0] + (rnd() - 0.5) * 50, 14, q[1] + (rnd() - 0.5) * 30); ext.add(m);
      }
    });
    // condensadoras do ar-condicionado na fachada da direita, sobre a calçada
    [300, 560].forEach(function (yy) {
      P.bx(ext, BX1 + 4, yy, 0, 34, 84, 62, lamC('#e8e9e6'));
      const gr = new T.Mesh(new T.CircleGeometry(24, 24), lamC('#3d4246')); gr.rotation.y = Math.PI / 2; gr.position.set(BX1 + 38.3, 34, yy + 34); ext.add(gr);
      for (let k = 0; k < 6; k++) P.bx(ext, BX1 + 38.4, yy + 12, 12 + k * 8, 0.4, 46, 1.2, lamC('#c9cbc8'), false);
      K.rod(ext, [BX1 + 10, yy + 80, 60], [BX1 + 2, yy + 80, 150], 1.2, lamC('#d8d8d2'));
    });
    // grade em volta do pátio: montantes de tubo a cada 2,5 m, três travessas e barras verticais a cada 15 cm
    const TUBO = lamC('#353f3a'), BARRA_G = lamC('#3f4a44');
    const FZ = 190;
    function lado(xa, ya, xb, yb) {
      const L = Math.hypot(xb - xa, yb - ya), ux = (xb - xa) / L, uy = (yb - ya) / L;
      const n = Math.ceil(L / 250);
      for (let i = 0; i <= n; i++) { const x = xa + (xb - xa) * i / n, y = ya + (yb - ya) * i / n; P.bx(ext, x - 3, y - 3, 0, 6, 6, FZ + 10, TUBO); }
      [6, 100, FZ - 4].forEach(function (z) {
        if (Math.abs(ux) > 0.5) P.bx(ext, Math.min(xa, xb), ya - 1.5, z, L, 3, 4, BARRA_G, false);
        else P.bx(ext, xa - 1.5, Math.min(ya, yb), z, 3, L, 4, BARRA_G, false);
      });
      for (let d = 7.5; d < L; d += 15) {
        const x = xa + ux * d, y = ya + uy * d;
        P.bx(ext, x - 1, y - 1, 6, 2, 2, FZ - 8, BARRA_G, false);
      }
      mark(Math.min(xa, xb) - 4, Math.min(ya, yb) - 4, Math.max(xa, xb) + 4, Math.max(ya, yb) + 4);
    }
    const FX0g = YD.x0 + 6, FX1g = YD.x1 - 6, FY0g = YD.y0 + 6, FY1g = YD.y1 - 6;
    lado(FX0g, FY0g, FX1g, FY0g); lado(FX1g, FY0g, FX1g, FY1g); lado(FX1g, FY1g, FX0g, FY1g); lado(FX0g, FY1g, FX0g, FY0g);
    // céu: domo com degradê e nuvens; no horizonte, de um lado, uma chapada azulada e baixa
    const stex = P.canvasTex(1024, 512, function (gc, w, h) {
      const gr = gc.createLinearGradient(0, 0, 0, h / 2);
      gr.addColorStop(0, '#3a78c8'); gr.addColorStop(0.6, '#79abe0'); gr.addColorStop(0.9, '#b9d4ea'); gr.addColorStop(1, '#d6e5ee');
      gc.fillStyle = gr; gc.fillRect(0, 0, w, h / 2);
      gc.fillStyle = '#d6e5ee'; gc.fillRect(0, h / 2, w, h / 2);
      sd2 = 777;
      for (let i = 0; i < 17; i++) {
        const cx = rnd() * w, cy = 110 + rnd() * 128, sc = 0.6 + rnd() * 1.2;
        for (let k = 0; k < 9; k++) {
          const ox = (rnd() - 0.5) * 120 * sc, oy = (rnd() - 0.5) * 22 * sc, r = (16 + rnd() * 26) * sc;
          for (let dx = -w; dx <= w; dx += w) {
            const rg = gc.createRadialGradient(cx + ox + dx, cy + oy, 0, cx + ox + dx, cy + oy, r);
            rg.addColorStop(0, 'rgba(255,255,255,0.95)'); rg.addColorStop(0.55, 'rgba(248,250,253,0.6)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
            gc.fillStyle = rg; gc.beginPath(); gc.arc(cx + ox + dx, cy + oy, r, 0, 7); gc.fill();
          }
        }
      }
      // chapada: topo quase reto, encostas suaves, cor de distância
      gc.fillStyle = 'rgba(132,150,170,0.55)'; gc.beginPath(); gc.moveTo(120, h / 2);
      for (let x = 120; x <= 620; x += 10) { const e = Math.min(1, (x - 120) / 60, (620 - x) / 60); gc.lineTo(x, h / 2 - 14 * e - Math.sin(x * 0.05) * 0.8); }
      gc.lineTo(620, h / 2); gc.closePath(); gc.fill();
    });
    const ceu = new T.Mesh(new T.SphereGeometry(4600, 32, 16), new T.MeshBasicMaterial({ map: stex, side: T.BackSide, fog: false, depthWrite: false }));
    ceu.position.set(CX, 0, CY); ceu.renderOrder = -1; far.add(ceu);
    // fileira de árvores ao longe, fora da grade (copa simples, para a névoa apagar aos poucos)
    sd2 = 3131;
    for (let i = 0; i < 80; i++) {
      const a = (i / 80) * 6.283 + rnd() * 0.05, rr = 1700 + rnd() * 1100, s = 0.9 + rnd() * 1.1;
      const x = CX + Math.cos(a) * rr, y = CY + Math.sin(a) * rr;
      K.cyl(far, x, y, 0, 10 * s, 160 * s, lamC('#6a5038'), 6);
      const ge = new T.IcosahedronGeometry(110 * s, 0); const m = new T.Mesh(ge, lamC(['#4c7333', '#5b8338', '#557a35'][i % 3]));
      m.scale.set(1, 0.8, 1); m.position.set(x, 220 * s, y); far.add(m);
    }
    // dois blocos de aula ao longe, atrás das árvores
    [[CX - 1500, CY - 1900, 900, 300, 760], [CX + 1900, CY + 600, 340, 1000, 620]].forEach(function (b) {
      P.bx(far, b[0], b[1], 0, b[2], b[3], b[4], lamC('#ddd5c4'), false);
      for (let k = 0; k < 3; k++) P.bx(far, b[0] - 2, b[1] - 2, 120 + k * 210, b[2] + 4, b[3] + 4, 70, lamC('#7f97a3'), false);
    });
    ext.traverse(function (q) { if (q.isMesh) { q.castShadow = false; q.receiveShadow = true; } });

    g.updateMatrixWorld(true);
    ext.children.forEach(function (q) { if (q.isMesh && q.geometry.type !== 'PlaneGeometry' && q.geometry.type !== 'CircleGeometry') footEnsMesh(q); });
    if (spT) footEns(spT);
    mob.children.forEach(function (q) { if (q.isMesh) footEnsMesh(q); });
    footEns(obra);
    // tudo aqui é parado: a casca, as bancadas e as decorações viram uma malha por material
    g.updateMatrixWorld(true);
    const all = mergeStatic(T, g.children.slice(), function (m) { return m.matrixWorld; }, null);
    // as geometrias originais já foram copiadas para as malhas mescladas: libera as da GPU antes de tirar os grupos
    g.traverse(function (q) { if (q.geometry) q.geometry.dispose(); });
    g.children.slice().forEach(function (c) { g.remove(c); });
    lab.scene.traverse(function (q) { if (q.geometry) q.geometry.dispose(); });
    const out = new T.Group();
    all.forEach(function (m) {
      out.add(m);
      if (m.material === ceu.material) { m.renderOrder = -1; m.frustumCulled = false; return; }
      // faz sombra tudo o que é opaco (o vidro deixa a luz passar; o chão e a grama só recebem)
      const mt = m.material;
      m.castShadow = !(m.userData.ns || mt.transparent || mt === GRAMA || mt.isMeshBasicMaterial);
      m.receiveShadow = true;
    });
    g.add(out);
    // ---- porta de duas folhas que abrem para fora quando a pessoa chega perto (e fecham quando ela se afasta)
    const FOLHA = MT.lam('#9a7350'), CHAPA = M.steel || MT.lam('#b9c0c4');
    const LW = (d1 - d0) / 2, LH = DH - 1;
    const leaves = [[d0, 1], [d1, -1]].map(function (q) {
      const pv = new T.Group(); pv.position.set(q[0], 0.2, -12); g.add(pv);
      const x0 = q[1] > 0 ? 0 : -LW;
      P.bx(pv, x0, -2, 0, LW, 4, LH, FOLHA, false);
      P.bx(pv, x0 + 14, -2.3, 140, LW - 28, 4.6, 46, VIDRO, false);                 // visor de vidro
      P.bx(pv, x0 + 3, -2.4, 4, LW - 6, 4.8, 24, CHAPA, false);                      // chapa de chute
      const hx = q[1] > 0 ? LW - 9 : -LW + 9;
      [-4.5, 4.5].forEach(function (sy) { K.rod(pv, [hx, sy, 90], [hx, sy, 120], 1.1, CHAPA); });
      pv.traverse(function (q2) { if (q2.isMesh) { q2.castShadow = !q2.material.transparent; q2.receiveShadow = true; } });
      pv.userData.dir = q[1];
      return pv;
    });
    function update(dt, x, y) {
      door.want = (Math.abs(x - (d0 + d1) / 2) < LW + 90 && y > -190 && y < 150) ? 1 : 0;
      const sp = 1.9 * (dt || 0.016);
      door.open = door.want ? Math.min(1, door.open + sp) : Math.max(0, door.open - sp);
      const a = (1 - Math.cos(Math.PI * door.open)) / 2 * 1.62;
      leaves.forEach(function (pv) { pv.rotation.y = a * pv.userData.dir; });
    }
    // céu, névoa e o alcance da câmera para a vista de fora (a sala chama isto uma vez)
    // luzes: a luz de cima da cena (a dos ensaios) vira a das luminárias: quase a prumo, com a sombra cobrindo a
    // sala toda e cortada abaixo do forro (o forro e as luminárias não fazem sombra nela). O sol é uma segunda luz,
    // da tarde, vindo da direita: a laje faz sombra nele, então dentro da sala ele só entra pelas janelas e pela porta.
    function env(scene, cam) {
      scene.background = MT.col('#d6e5ee');
      scene.fog = new T.Fog(MT.col('#d6e5ee'), 1600, 4300);
      if (cam) { cam.far = 7000; cam.updateProjectionMatrix(); }
      let key = null, hemi = null;
      scene.traverse(function (q) { if (q.isDirectionalLight && !key) key = q; if (q.isHemisphereLight && !hemi) hemi = q; });
      const RC = [(R.x0 + R.x1) / 2, (R.y0 + R.y1) / 2];   // centro da sala, coordenadas do ensaio
      if (key) {
        const dir = new T.Vector3(0.06, 1, 0.1).normalize(), D = 1400;
        key.target.position.set(RC[0], 0, RC[1]);
        key.position.copy(key.target.position).addScaledVector(dir, D);
        Object.assign(key.shadow.camera, { left: -560, right: 560, top: 560, bottom: -560, near: (D * dir.y - (R.h - 8)) / dir.y, far: D + 200 });
        key.shadow.mapSize.set(2048, 2048);
        if (key.shadow.map) { key.shadow.map.dispose(); key.shadow.map = null; }
        key.shadow.camera.updateProjectionMatrix();
        key.intensity = 0.46;
      }
      if (hemi) { hemi.intensity = 0.5; hemi.color = MT.col('#fdf8ef'); hemi.groundColor = MT.col('#7c7466'); }
      const sun = new T.DirectionalLight(MT.col('#ffeccc'), 0.62);
      const sd = new T.Vector3(0.72, 0.62, -0.31).normalize();
      sun.target.position.set((YD.x0 + YD.x1) / 2, 0, (YD.y0 + YD.y1) / 2);
      sun.position.copy(sun.target.position).addScaledVector(sd, 2600);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.bias = -0.0004; sun.shadow.normalBias = 1.4; sun.shadow.radius = 2;
      Object.assign(sun.shadow.camera, { left: -1250, right: 1250, top: 1250, bottom: -1250, near: 800, far: 4600 });
      sun.shadow.camera.updateProjectionMatrix();
      sun.userData.sol = true;
      scene.add(sun); scene.add(sun.target);
      return { key: key, sun: sun, hemi: hemi };
    }
    return { g: g, room: out, lab: lab, C: C, FRONT: FRONT, meshes: all.length, door: door, update: update, env: env,
      DOOR: [d0, d1], YARD: YD,
      // andar: a sala e o pátio até a grade (a grade e as paredes estão marcadas na grade de ocupação)
      bounds: { x0: YD.x0 + RAD + 12, x1: YD.x1 - RAD - 12, y0: YD.y0 + RAD + 12, y1: YD.y1 - RAD - 12 },
      walk: { mark: mark, blocked: blocked, occ: occ, NX: NX, NY: NY, CELL: CELL, x0: GX0, y0: GY0 },
      // de onde a pessoa vê o resto do laboratório: limites de andar sugeridos (o ensaio pode usar os dele)
      toEnsaio: function (X, Y) { return [C - Y, X]; } };
  }
  root.EduSolosLabRoom = buildLabRoom;
})(this);
