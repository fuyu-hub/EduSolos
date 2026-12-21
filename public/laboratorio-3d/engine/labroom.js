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
    function wallY(x, outNeg, mIn, holes) {     // parede que corre em y (entre as paredes X, sem sobrepor nas 4 quinas)
      pieces(R.y0 + 16, R.y1 - 16, R.h, holes).forEach(function (q) {
        const f = [outNeg ? mIn : FACH, outNeg ? FACH : mIn, mIn, mIn, mIn, mIn];
        bxm(room, x, q[0], q[2], 16, q[1] - q[0], q[3] - q[2], f);
      });
    }
    wallX(R.y0, true, M.wall, [[d0, d1, 0, DH]]);
    wallX(R.y1 - 16, false, M.wall, []);
    wallY(R.x0 - 16, true, M.wallSide, []);
    wallY(R.x1, false, M.wallSide, WIN.map(function (wx) { return [wx, wx + WW, WZ0, WZ1]; }));
    // rodapé de granito por dentro (sem cruzar nos cantos) e barra externa saliente (sem Z-fighting com FACH)
    P.bx(room, R.x0, 0.1, 0, d0 - 8 - R.x0, 1.3, 8, M.graniteEdge, false);
    P.bx(room, d1 + 8, 0.1, 0, R.x1 - d1 - 8, 1.3, 8, M.graniteEdge, false);
    P.bx(room, R.x0, R.y1 - 17.4, 0, R.x1 - R.x0, 1.3, 8, M.graniteEdge, false);
    P.bx(room, R.x0 + 0.1, 1.5, 0, 1.3, R.y1 - 19.0, 8, M.graniteEdge, false);
    P.bx(room, R.x1 - 1.4, 1.5, 0, 1.3, R.y1 - 19.0, 8, M.graniteEdge, false);
    const BX0 = R.x0 - 16, BX1 = R.x1 + 16, BY0 = R.y0, BY1 = R.y1;
    const bt = 1.8, bg = 0.2;
    P.bx(room, BX0 - bt - bg, BY0 - bt - bg, 0, (d0 - 8) - (BX0 - bt - bg), bt, 60, BARRA, false);
    P.bx(room, d1 + 8, BY0 - bt - bg, 0, (BX1 + bt + bg) - (d1 + 8), bt, 60, BARRA, false);
    P.bx(room, BX0 - bt - bg, BY1 + bg, 0, (BX1 - BX0) + 2 * (bt + bg), bt, 60, BARRA, false);
    P.bx(room, BX0 - bt - bg, BY0 - bg, 0, bt, (BY1 - BY0) + 2 * bg, 60, BARRA, false);
    P.bx(room, BX1 + bg, BY0 - bg, 0, bt, (BY1 - BY0) + 2 * bg, 60, BARRA, false);
    // laje, platibanda e rufo metálico de acabamento no telhado (sem sobreposição nas 4 quinas)
    const PX0 = BX0 - 7, PX1 = BX1 + 7, PY0 = BY0 - 7, PY1 = BY1 + 7;
    const RUFO = MT.lam('#7d858c');
    P.bx(room, PX0, PY0, R.h + 3, PX1 - PX0, PY1 - PY0, 14, MT.lam('#d6d0c4'), false);
    [[PX0, PY0, PX1 - PX0, 14], [PX0, PY1 - 14, PX1 - PX0, 14], [PX0, PY0 + 14, 14, PY1 - PY0 - 28], [PX1 - 14, PY0 + 14, 14, PY1 - PY0 - 28]].forEach(function (q) {
      P.bx(room, q[0], q[1], R.h + 17, q[2], q[3], 36, FACH, false);
      P.bx(room, q[0] - 1, q[1] - 1, R.h + 53, q[2] + 2, q[3] + 2, 3.5, RUFO, false);
    });
    // marco da porta (envolve 1.5 cm para dentro do vão e 1.6 cm fora da parede para eliminar Z-fighting) + marquise e placa
    P.bx(room, d0 - 8, -17.6, 0, 9.5, 19.2, DH + 8, M.frame, false);
    P.bx(room, d1 - 1.5, -17.6, 0, 9.5, 19.2, DH + 8, M.frame, false);
    P.bx(room, d0 + 1.5, -17.6, DH - 1.5, d1 - d0 - 3, 19.2, 9.5, M.frame, false);
    P.bx(room, d0 - 8, -40, 0.05, d1 - d0 + 16, 22.3, 0.8, M.graniteEdge, false);   // soleira
    const LM0 = root.EduSolosModels && root.EduSolosModels.labroom;
    if (LM0 && LM0.marquisePlaca) {
      const mq = new T.Group();
      LM0.marquisePlaca({ T: T, K: K, M: M, MT: MT }, mq);
      mq.rotation.y = Math.PI;
      mq.position.set((d0 + d1) / 2, DH + 10, -16.2);
      room.add(mq);
    }
    // janelas basculantes refinadas (sem Z-fighting): marco, peitoril+pingadeira granito, lâminas e haste
    const VIDRO = MT.pho ? MT.pho('#dfeef3', 90, '#ffffff', { transparent: true, opacity: 0.22, depthWrite: false }) : (M.glass || M.frosted);
    WIN.forEach(function (wx) {
      if (LM0 && LM0.janelaBasculante) {
        const jg = new T.Group();
        LM0.janelaBasculante({ T: T, K: K, M: M, MT: MT }, jg, { w: WW, h: WZ1 - WZ0, wallT: 16 });
        jg.rotation.y = -Math.PI / 2;
        jg.position.set(C + 8, WZ0 - 4, wx + WW / 2);
        room.add(jg);
      } else {
        P.bx(room, C - 1.6, wx - 4, WZ0 - 4, 19.2, WW + 8, 4, M.frame, false);
      }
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
      const tx = 570, ty = FRONT - 96, W = 96;
      const LM = root.EduSolosModels && root.EduSolosModels.labroom;
      const lrCtx = { T: T, K: K, M: Object.assign({}, M, { azulejo: AZ }), MT: MT };
      if (LM && LM.tanqueLavagem) {
        const tg = new T.Group();
        LM.tanqueLavagem(lrCtx, tg);
        tg.rotation.y = Math.PI;
        tg.position.set(tx + W, 0, ty + W);
        deco.add(tg);
      }
      B(deco, tx - 20, FRONT - 1.5, 0, W + 40, 1.5, 150, AZ, false);
      // mangueira enrolada e balde azul (models/labroom/mobiliario.js)
      const MBm = root.EduSolosModels && root.EduSolosModels.mobiliario;
      if (MBm && MBm.mangueiraBalde) {
        const mg = new T.Group();
        MBm.mangueiraBalde({ T: T, K: K, M: M, MT: MT }, mg);
        mg.rotation.y = Math.PI;
        mg.position.set(tx + W + 28, 0, FRONT - 1.5);
        deco.add(mg);
      }
    }
    // estrado ripado com blocos parafinados e sacos de amostra (models/labroom/mobiliario.js)
    {
      const MB0 = root.EduSolosModels && root.EduSolosModels.mobiliario;
      if (MB0 && MB0.estradoAmostras) {
        const eg = new T.Group();
        MB0.estradoAmostras({ T: T, K: K, M: M, MT: MT }, eg);
        eg.position.set(690, 0, FRONT - 70);
        deco.add(eg);
      }
    }

    // balcão de amostras indeformadas (models/labroom/mobiliario.js)
    {
      const MBb = root.EduSolosModels && root.EduSolosModels.mobiliario;
      if (MBb && MBb.balcaoIndeformadas) {
        const bI = K.pivot(labG, 960, 380, 0); bI.rotation.y = -Math.PI / 2;
        MBb.balcaoIndeformadas({ T: T, K: K, M: Object.assign({}, M, { azulejo: AZ }), MT: MT, P: P }, bI);
      }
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
      const LM = root.EduSolosModels && root.EduSolosModels.labroom;
      if (LM && LM.splitAC) {
        const sg = new T.Group();
        LM.splitAC({ T: T, K: K, M: M, MT: MT }, sg);
        sg.scale.set(a[1] / 96, 1, 1);
        sg.rotation.y = -Math.PI / 2;
        sg.position.set(C, 194, a[0]);
        mob.add(sg);
      } else {
        P.bx(mob, C - 22, a[0], 194, 22, a[1], 30, cor('#f4f5f2'));
      }
      K.rod(mob, [C - 8, a[0] + a[1] - 6, 194], [C - 3, a[0] + a[1] - 6, 120], 1.0, cor('#e8e8e4'));
    });
    // ---- Mobiliário interno detalhado (models/labroom/mobiliario.js)
    const MB = root.EduSolosModels && root.EduSolosModels.mobiliario;
    const mCtx = { T: T, K: K, M: M, MT: MT };
    const activeEnsaio = (o.active && o.active[0]) || o.ensaio || 'geral';
    // quadro branco dinâmico por ensaio na parede da esquerda
    if (MB && MB.quadroBranco) {
      const qb = new T.Group();
      MB.quadroBranco(mCtx, qb, { ensaio: activeEnsaio });
      qb.rotation.y = Math.PI / 2;
      qb.position.set(R.x0 + 0.2, 96, 115);
      mob.add(qb);
    }
    // mural de cortiça + relógio na parede da frente
    if (MB && MB.muralRelogio) {
      const mr = new T.Group();
      MB.muralRelogio(mCtx, mr);
      mr.rotation.y = Math.PI;
      mr.position.set(695, 116, R.y1 - 16.2);
      mob.add(mr);
    }
    // estante de aço azul encostada na parede da frente
    if (MB && MB.estanteAco) {
      const es = new T.Group();
      MB.estanteAco(mCtx, es);
      es.rotation.y = Math.PI;
      es.position.set(620, 0, R.y1 - 16);
      mob.add(es);
      footEns(es);
    }
    // conjunto de lixeiras (comum e resíduo de solo) embaixo do mural
    if (MB && MB.lixeirasLab) {
      const lx = new T.Group();
      MB.lixeirasLab(mCtx, lx);
      lx.rotation.y = Math.PI;
      lx.position.set(693, 0, R.y1 - 40);
      mob.add(lx);
      footEns(lx);
    }
    // extintor de incêndio ABC + placa junto da porta
    if (MB && MB.extintor) {
      const ex = new T.Group();
      MB.extintor(mCtx, ex);
      ex.position.set(740, 0, 0.2);
      mob.add(ex);
    }
    // jalecos pendurados no fundo, perto do canto da direita
    if (MB && MB.jalecoCabide) {
      [790, 828].forEach(function (x) {
        const jg = new T.Group();
        MB.jalecoCabide(mCtx, jg);
        jg.position.set(x, 76, 0.2);
        mob.add(jg);
      });
    }
    // banquetas giratórias de laboratório do lado da ilha do meio
    if (MB && MB.banquetaLab) {
      [610, 700, 790].forEach(function (yy) {
        const bg = new T.Group();
        MB.banquetaLab(mCtx, bg);
        bg.position.set(372, 0, yy);
        mob.add(bg);
        footEns(bg);
      });
    }
    mob.traverse(function (q) { if (q.isMesh) { q.castShadow = false; q.receiveShadow = true; } });

    // lá fora, encostados no prédio: betoneira, carrinho de mão e tambores azuis (como na foto do laboratório)
    const obra = new T.Group(); g.add(obra);
    {
      const EM = root.EduSolosModels && root.EduSolosModels.externo;
      const eCtx = { T: T, K: K, M: M, MT: MT };
      // betoneira 400 L detalhada
      if (EM && EM.betoneira) {
        const bg = new T.Group();
        EM.betoneira(eCtx, bg);
        bg.position.set(60, 0, -200);
        bg.rotation.y = 0.35;
        obra.add(bg);
      }
      // carrinho de mão metálico detalhado
      if (EM && EM.carrinhoMao) {
        const cg = new T.Group();
        EM.carrinhoMao(eCtx, cg);
        cg.position.set(170, 0, -160);
        cg.rotation.y = -0.25;
        obra.add(cg);
      }
      // tambores azuis 200 L detalhados perto da fachada da direita
      [[920, 780], [962, 800], [930, 840]].forEach(function (q, idx) {
        if (EM && EM.tamborAzul) {
          const tg = new T.Group();
          EM.tamborAzul(eCtx, tg);
          tg.position.set(q[0], 0, q[1]);
          tg.rotation.y = idx * 1.1;
          obra.add(tg);
        }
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
    // árvores e arbustos do pátio (models/labroom/sala.js e models/labroom/externo.js)
    const LMa = root.EduSolosModels && root.EduSolosModels.labroom;
    const EMa = root.EduSolosModels && root.EduSolosModels.externo;
    [[1060, -430, 1.45, 0.4], [-250, 120, 0.92, 1.7], [1120, 640, 1.32, 2.9], [-255, 880, 0.88, 4.1]].forEach(function (q) {
      if (LMa && LMa.arvorePatio) {
        const ag = new T.Group();
        LMa.arvorePatio({ T: T, K: K, M: M, MT: MT }, ag);
        ag.scale.setScalar(q[2]);
        ag.rotation.y = q[3];
        ag.position.set(q[0], 0, q[1]);
        ext.add(ag);
      }
    });
    [[-280, -560], [-140, -590], [880, -590], [1200, -100], [1200, 300], [-290, 480], [500, 1090], [800, 1090]].forEach(function (q, i) {
      if (EMa && EMa.arbustoPatio) {
        const ab = new T.Group();
        EMa.arbustoPatio({ T: T, K: K, M: M, MT: MT }, ab);
        ab.rotation.y = i * 1.3;
        ab.position.set(q[0], 0, q[1]);
        ext.add(ab);
      }
    });
    // condensadoras do ar-condicionado na fachada da direita, sobre pés de borracha (sem Z-fighting)
    const acPipeM = lamC('#d8d8d2');
    [300, 560].forEach(function (yy) {
      const LM = root.EduSolosModels && root.EduSolosModels.labroom;
      if (LM && LM.condensadoraAC) {
        const cg = new T.Group();
        LM.condensadoraAC({ T: T, K: K, M: M, MT: MT }, cg);
        cg.rotation.y = Math.PI / 2;
        cg.position.set(BX1 + 5, 0, yy + 84);
        ext.add(cg);
        footEns(cg);
      }
      K.rod(ext, [BX1 + 12, yy + 80, 62], [BX1 + 2.5, yy + 80, 150], 1.2, acPipeM);
    });
    // grade em volta do pátio (sem castShadow para não pesar nos dois shadow maps 2048x2048)
    const fenceG = new T.Group(); fenceG.userData.ns = true; ext.add(fenceG);
    const TUBO = lamC('#353f3a'), BARRA_G = lamC('#3f4a44');
    const FZ = 190;
    function lado(xa, ya, xb, yb) {
      const L = Math.hypot(xb - xa, yb - ya), ux = (xb - xa) / L, uy = (yb - ya) / L;
      const n = Math.ceil(L / 250);
      for (let i = 0; i <= n; i++) { const x = xa + (xb - xa) * i / n, y = ya + (yb - ya) * i / n; P.bx(fenceG, x - 3, y - 3, 0, 6, 6, FZ + 10, TUBO, false); }
      [6, 100, FZ - 4].forEach(function (z) {
        if (Math.abs(ux) > 0.5) P.bx(fenceG, Math.min(xa, xb), ya - 1.5, z, L, 3, 4, BARRA_G, false);
        else P.bx(fenceG, xa - 1.5, Math.min(ya, yb), z, 3, L, 4, BARRA_G, false);
      });
      for (let d = 7.5; d < L; d += 15) {
        const x = xa + ux * d, y = ya + uy * d;
        P.bx(fenceG, x - 1, y - 1, 6, 2, 2, FZ - 8, BARRA_G, false);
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
    // dois blocos acadêmicos detalhados ao longe, atrás das árvores
    const EM2 = root.EduSolosModels && root.EduSolosModels.externo;
    [[CX - 1500, CY - 1900, 900, 320, 760, 0], [CX + 1900, CY + 600, 1000, 340, 680, Math.PI / 2]].forEach(function (b) {
      if (EM2 && EM2.blocoAcademico) {
        const pg = new T.Group();
        EM2.blocoAcademico({ T: T, K: K, M: M, MT: MT }, pg, { w: b[2], d: b[3], h: b[4] });
        pg.position.set(b[0], 0, b[1]);
        pg.rotation.y = b[5];
        far.add(pg);
      } else {
        P.bx(far, b[0], b[1], 0, b[2], b[3], b[4], lamC('#ddd5c4'), false);
      }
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
    const FOLHA = new T.MeshPhongMaterial({ color: MT.col('#dce2e7'), shininess: 48, specular: MT.col('#ffffff') });
    const CHAPA = M.steel || new T.MeshPhongMaterial({ color: MT.col('#b8c0c7'), shininess: 95 });
    const CHROME = M.chrome || MT.pho('#e0e6ec', 130, '#ffffff');
    const LW = (d1 - d0 - 3.6) / 2, LH = DH - 2.2;
    const leaves = [[d0 + 1.6, 1], [d1 - 1.6, -1]].map(function (q) {
      const pv = new T.Group(); pv.position.set(q[0], 0.2, -12); g.add(pv);
      const isR = q[1] < 0;
      const x0 = isR ? -LW : 0;
      const hx = isR ? (-LW + 7.5) : (LW - 7.5);
      P.bx(pv, x0, -2.2, 0, LW, 4.4, 96, FOLHA, false);
      P.bx(pv, x0 + 2, -2.55, 2, LW - 4, 0.3, 24, CHAPA, false);
      P.bx(pv, x0 + 2, 2.25, 2, LW - 4, 0.3, 24, CHAPA, false);
      P.bx(pv, x0, -2.2, 96, 10, 4.4, LH - 96, FOLHA, false);
      P.bx(pv, x0 + LW - 10, -2.2, 96, 10, 4.4, LH - 96, FOLHA, false);
      P.bx(pv, x0 + 10, -2.2, LH - 14, LW - 20, 4.4, 14, FOLHA, false);
      P.bx(pv, x0 + 10, -0.4, 96, LW - 20, 0.8, LH - 110, VIDRO, false);
      [-3.8, 3.8].forEach(function (hy) {
        K.rod(pv, [hx, hy, 96], [hx, hy, 126], 0.9, CHROME, 12);
        K.rod(pv, [hx, hy > 0 ? 2.2 : -2.2, 99], [hx, hy, 99], 0.55, CHROME, 8);
        K.rod(pv, [hx, hy > 0 ? 2.2 : -2.2, 123], [hx, hy, 123], 0.55, CHROME, 8);
      });
      P.bx(pv, isR ? -24 : 6, 2.3, LH - 10, 18, 3.2, 4.5, M.steelDark, false);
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
