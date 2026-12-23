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
  // Acumulador de malhas estáticas em passada única com deduplicação de materiais e
  // mesclagem por vertex colors para materiais Lambert/Basic opacos sem textura (reduz ~410 draw calls para ~60).
  function createMerger(T) {
    const buckets = new Map();
    const tmp = new T.Matrix4();
    const specialMats = new Set();

    function keepSeparate(m) { if (m) specialMats.add(m); }

    function canVertexColor(m) {
      if (!m || specialMats.has(m)) return false;
      if (!(m.isMeshLambertMaterial || m.isMeshBasicMaterial)) return false;
      if (m.map || m.alphaMap || m.emissiveMap || m.envMap || m.aoMap || m.lightMap) return false;
      if (m.transparent || m.alphaTest || m.vertexColors || m.wireframe || m.fog === false || m.toneMapped === false) return false;
      if (m.emissive && (m.emissive.r > 0 || m.emissive.g > 0 || m.emissive.b > 0)) return false;
      if (m.opacity != null && m.opacity < 0.999) return false;
      return true;
    }

    function visualKey(m, ns) {
      if (specialMats.has(m)) return 'sp:' + m.uuid + (ns ? '|ns' : '');
      // Não funde materiais com mapas únicos não-compartilhados (ex.: placas/visores distintos)
      if (m.map && !(m.map.userData && m.map.userData.shared)) return 'u:' + m.uuid + (ns ? '|ns' : '');
      if (m.roughnessMap || m.metalnessMap || m.normalMap || m.bumpMap || m.emissiveMap || m.alphaMap) return 'u:' + m.uuid + (ns ? '|ns' : '');
      return [
        m.type,
        m.color ? m.color.getHexString() : '',
        m.map ? m.map.uuid + ':' + m.map.repeat.x.toFixed(3) + 'x' + m.map.repeat.y.toFixed(3) : '',
        m.transparent ? 1 : 0,
        m.opacity != null ? m.opacity.toFixed(3) : '1',
        m.side != null ? m.side : 0,
        m.depthWrite === false ? 0 : 1,
        m.alphaTest || 0,
        m.emissive ? m.emissive.getHexString() : '',
        m.shininess != null ? m.shininess : '',
        m.specular ? m.specular.getHexString() : '',
        m.roughness != null ? m.roughness.toFixed(3) : '',
        m.metalness != null ? m.metalness.toFixed(3) : '',
        m.envMapIntensity != null ? m.envMapIntensity.toFixed(3) : '',
        m.toneMapped === false ? 0 : 1,
        m.fog === false ? 0 : 1,
        ns ? 'ns' : 's'
      ].join('|');
    }

    function addGeo(mat, geo, start, count, ns) {
      const useVC = canVertexColor(mat);
      const key = useVC
        ? ('vc:' + mat.type + '|' + (mat.side || 0) + (ns ? '|ns' : ''))
        : visualKey(mat, ns);
      let b = buckets.get(key);
      if (!b) {
        let bucketMat = mat;
        if (useVC) {
          bucketMat = mat.isMeshBasicMaterial
            ? new T.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, side: mat.side })
            : new T.MeshLambertMaterial({ color: 0xffffff, vertexColors: true, side: mat.side });
        }
        b = { m: bucketMat, p: [], n: [], u: [], c: useVC ? [] : null, ns: !!ns };
        buckets.set(key, b);
      }
      const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv;
      const cr = useVC && mat.color ? mat.color.r : 1;
      const cg = useVC && mat.color ? mat.color.g : 1;
      const cb = useVC && mat.color ? mat.color.b : 1;
      for (let i = start; i < start + count; i++) {
        b.p.push(P.getX(i), P.getY(i), P.getZ(i));
        if (N) b.n.push(N.getX(i), N.getY(i), N.getZ(i)); else b.n.push(0, 1, 0);
        if (U) b.u.push(U.getX(i), U.getY(i)); else b.u.push(0, 0);
        if (b.c) b.c.push(cr, cg, cb);
      }
    }
    function append(src, rel, skip, onGeo) {
      function walk(o, nsUp) {
        if (!o.visible || (skip && skip(o))) return;
        const ns = nsUp || !!(o.userData && o.userData.ns);
        if (o.isInstancedMesh) return;
        if (o.isMesh && o.geometry && o.geometry.attributes && o.geometry.attributes.position) {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
          tmp.copy(rel(o));
          geo.applyMatrix4(tmp);
          if (onGeo) onGeo(geo, o);
          if (Array.isArray(o.material) && geo.groups.length) {
            geo.groups.forEach(function (gr) { const m = mats[gr.materialIndex]; if (m && m.visible !== false) addGeo(m, geo, gr.start, Math.min(gr.count, geo.attributes.position.count - gr.start), ns); });
          } else if (mats[0] && mats[0].visible !== false) addGeo(mats[0], geo, 0, geo.attributes.position.count, ns);
          geo.dispose();
        }
        o.children.forEach(function (c) { walk(c, ns); });
      }
      src.forEach(function (o) { walk(o, false); });
    }
    function finish() {
      const out = [];
      buckets.forEach(function (b) {
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3));
        g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3));
        g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2));
        if (b.c) g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3));
        g.computeBoundingSphere();
        const m = new T.Mesh(g, b.m);
        m.castShadow = false; m.receiveShadow = true; m.matrixAutoUpdate = false;
        m.userData.ns = b.ns;
        out.push(m);
      });
      return out;
    }
    return { append: append, finish: finish, keepSeparate: keepSeparate };
  }

  function buildLabRoom(o) {
    const T = o.T, P = o.P, M = o.M, K = o.kit, MT = o.MT || root.EduSolosMats(T);
    const C = o.c || 860, FRONT = o.front || 940, LX = 960;
    const g = new T.Group();
    // ---- casca: piso, forro, paredes, rodapé e luminárias (as mesmas da sala dos ensaios)
    const R = { x0: C - FRONT, x1: C, y0: -16, y1: LX + 16, h: 300 };
    const xs = [], ys = [];
    for (let x = R.x0 + 90; x < R.x1 - 40; x += 170) xs.push(x);
    for (let y = 60; y < R.y1 - 40; y += 210) ys.push(y);
    const ledDiffMat = new T.MeshBasicMaterial({
      color: MT.col('#eef3f7'),
      map: MT.tex && MT.tex.ledDiffuser ? MT.tex.ledDiffuser : null,
      toneMapped: false
    });
    const room = P.room(g, R, { lamps: { xs: xs, ys: ys }, noWalls: true, MT: MT, ledMat: ledDiffMat });
    // ---- casca arquitetônica delegada a models/labroom/casca.js
    const d0 = C - 290, d1 = C - 150, DH = 215;
    const WIN = [20, 440, 640, 800], WZ0 = 140, WZ1 = 220, WW = 120;
    const VIDRO = MT.phoShared ? MT.phoShared('#dfeef3', 90, '#ffffff', { transparent: true, opacity: 0.22, depthWrite: false }) : (MT.pho ? MT.pho('#dfeef3', 90, '#ffffff', { transparent: true, opacity: 0.22, depthWrite: false }) : (M.glass || M.frosted));
    const LM0 = root.EduSolosModels && root.EduSolosModels.labroom;
    const shellBounds = (LM0 && LM0.casca)
      ? LM0.casca({ T: T, P: P, M: M, MT: MT, K: K }, room, { R: R, C: C, d0: d0, d1: d1, DH: DH, WIN: WIN, WZ0: WZ0, WZ1: WZ1, WW: WW })
      : { BX0: R.x0 - 16, BX1: R.x1 + 16, BY0: R.y0, BY1: R.y1 };
    const BX0 = shellBounds.BX0, BX1 = shellBounds.BX1, BY0 = shellBounds.BY0, BY1 = shellBounds.BY1;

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
    const RAD = 28;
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
    function footEnsGeo(geo) {
      geo.computeBoundingBox(); const b = geo.boundingBox;
      if (b.min.y > 100 || b.max.y < 8) return;
      mark(b.min.x, b.min.z, b.max.x, b.max.z);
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

    // ---- o laboratório: uma cópia nova, as outras bancadas paradas acumuladas em passada única
    const merger = createMerger(T);
    merger.keepSeparate(ledDiffMat);
    const lab = o.B(T, Object.assign({}, o.labOpt || {}, { mats: MT }));
    lab.scene.updateMatrixWorld(true);
    const labG = new T.Group();
    labG.rotation.y = -Math.PI / 2; labG.position.x = C;
    g.add(labG);
    labG.updateMatrixWorld(true);
    const labMat = labG.matrixWorld.clone();
    const keep = (o.zones || ['car', 'com', 'agu']).map(function (k) { return lab.zones[k]; }).filter(Boolean);
    const zoneAO = [];
    ['com', 'agu'].forEach(function (zk) {
      const zObj = lab.zones && lab.zones[zk];
      if (!zObj || keep.indexOf(zObj) < 0) return;
      const zb = new T.Box3().setFromObject(zObj);
      if (!zb.isEmpty()) {
        zb.applyMatrix4(labMat);
        zoneAO.push({ x0: zb.min.x, x1: zb.max.x, y0: zb.min.z, y1: zb.max.z });
      }
    });
    const inv = new T.Matrix4();
    const relLabMat = new T.Matrix4();
    function relLab(m) { return relLabMat.multiplyMatrices(labMat, m.matrixWorld); }
    // o que o ensaio constrói por conta própria (os aparelhos ativos e o que o ensaio pedir em o.hide) sai também
    // das bancadas paradas: assim um ensaio pode ficar na bancada de verdade (o peneiramento, na de caracterização)
    const active = (o.active || []).map(function (k) { return lab.eq[k]; }).filter(Boolean)
      .concat(typeof o.hide === 'function' ? (o.hide(lab) || []) : []);
    function isActive(q) { return active.indexOf(q) >= 0; }
    merger.append(keep, relLab, isActive, footEnsGeo);

    // ---- bancada da esquerda (300 × 90 cm na parede da frente): composta declarativamente
    // via EduSolosSceneComposer + scenes/labroom.layout.js usando modelos canônicos refinados
    // do EduSolosCatalog (sem copiar lab.zones.prep do world.js).
    const useExtra = o.extraBench !== undefined ? !!o.extraBench : (o.zone !== false);
    const _validEnsaio = { amo: 1, tat: 1, umi: 1, geral: 1 };
    const activeAssayKey = (o.ensaio && _validEnsaio[o.ensaio]) ? o.ensaio : ((o.active && _validEnsaio[o.active[0]]) ? o.active[0] : 'geral');
    let leftBenchComposed = null;
    if (useExtra) {
      const XB = 540, YB = FRONT;   // canto do balcão no laboratório: corre de x 540 para x 240, de frente para −y
      const lbGroup = new T.Group();
      lbGroup.name = 'bancada_esquerda';
      lbGroup.position.set(XB, 0, YB);
      lbGroup.rotation.y = Math.PI;
      labG.add(lbGroup);
      const SC_L = root.EduSolosSceneComposer;
      const LAY = root.EduSolosLayouts;
      if (SC_L && LAY && LAY.leftBench) {
        const leftManifest = LAY.leftBench.concat(LAY.leftBenchFloor || []);
        leftBenchComposed = SC_L.compose(leftManifest, { T: T, P: P, M: M, MT: MT, K: K }, {
          parent: lbGroup,
          ensaio: activeAssayKey,
          active: o.active || []
        });
        lbGroup.updateMatrixWorld(true);
        // marca a pegada da bancada da esquerda e do repartidor na grade occ (no espaço final de labroom)
        leftBenchComposed.dynamicRoots.concat(leftBenchComposed.staticRoots).forEach(function (node) {
          if (node.name === 'esq_bancada') footEns(node);
          else if (node.name === 'esq_repartidor') footEns(node);
        });
      } else {
        const zp = lab.zones[o.zone || 'prep'];
        if (zp) {
          const place = new T.Matrix4().compose(new T.Vector3(XB, 0, YB), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI), new T.Vector3(1, 1, 1));
          inv.copy(zp.matrixWorld).invert();
          const extraBase = new T.Matrix4().multiplyMatrices(labMat, place).multiply(inv);
          const relM = new T.Matrix4();
          merger.append([zp], function (m) { return relM.multiplyMatrices(extraBase, m.matrixWorld); }, isActive, footEnsGeo);
        }
      }
    }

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

    // ---- bancada principal da frente (450 cm, composta via EduSolosSceneComposer com sockets e superfície)
    // Os ensaios que trabalham aqui (amostragem, tatil, umidade, granulometria, etc.) apenas colocam
    // seus equipamentos portáteis sobre este tampo, sem reconstruir a bancada do zero.
    const FRONT_BL = o.frontBenchLen || 450;
    let frontBench = null, staticOven = null;
    const composedSockets = {};
    const composedSurfaces = [];
    if (o.frontBench !== false && P && P.bench) {
      const SC = root.EduSolosSceneComposer;
      if (SC && root.EduSolosCatalog && root.EduSolosCatalog.get('bancada_frente')) {
        const comp = SC.compose([
          { id: 'bancada_frente', asset: 'bancada_frente', opt: { len: FRONT_BL, depth: 90, pillars: [0, 148, 296, FRONT_BL - 10] }, pos: [0, 0, 0], static: true }
        ], { T: T, P: P, M: M, MT: MT, K: K }, { parent: g, mark: mark });
        frontBench = comp.items.bancada_frente ? comp.items.bancada_frente.g : null;
        Object.keys(comp.sockets).forEach(function (k) { composedSockets[k] = comp.sockets[k].pos.slice(); });
        comp.surfaces.forEach(function (sf) { composedSurfaces.push(sf); });
      } else {
        frontBench = P.bench(g, FRONT_BL, 90, { pillars: [0, 148, 296, FRONT_BL - 10] });
        mark(0, 0, FRONT_BL, 90);
        composedSurfaces.push({ id: 'frente', x0: 0, x1: FRONT_BL, y0: 0, y1: 90, z: 90 });
      }
    }
    // estufa de secagem fixa no canto direito da bancada da frente (x = 394..440, y = 2..42, Z = 90)
    // fica visível em todos os ensaios e na Sala Completa; ensaios que ativam a própria estufa passam staticOven: false
    const wantOven = o.staticOven !== false && (!o.active || o.active.indexOf('estufa') < 0);
    if (wantOven && o.frontBench !== false) {
      const SC2 = root.EduSolosSceneComposer;
      if (SC2 && root.EduSolosCatalog && root.EduSolosCatalog.get('estufa_secagem')) {
        const ovenPos = composedSockets['bancada_frente.slot_estufa'] || [417, 22, 90];
        const compO = SC2.compose([
          { id: 'estufa_fixa', asset: 'estufa_secagem', pos: ovenPos, static: true }
        ], { T: T, P: P, M: M, MT: MT, K: K }, { parent: g });
        staticOven = compO.items.estufa_fixa ? compO.items.estufa_fixa.g : null;
        if (staticOven) staticOven.traverse(function (q) { if (q.isMesh) { q.castShadow = false; q.receiveShadow = true; } });
      }
    }

    // ================= móveis e objetos da sala, pelas fotos do Samuel (coordenadas do ensaio) =================
    const mob = new T.Group(); g.add(mob);
    const LCm = {};
    function cor(c) { return MT.lamShared ? MT.lamShared(c) : (LCm[c] || (LCm[c] = MT.lam(c))); }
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
    const _validBoard = { amo: 1, tat: 1, umi: 1, geral: 1 };
    const activeEnsaio = (o.ensaio && _validBoard[o.ensaio]) ? o.ensaio : ((o.active && _validBoard[o.active[0]]) ? o.active[0] : 'geral');
    let boardCtrl = null, clockCtrl = null;
    // quadro branco dinâmico por ensaio na parede da esquerda
    if (MB && MB.quadroBranco) {
      const qb = new T.Group();
      MB.quadroBranco(mCtx, qb, { ensaio: activeEnsaio });
      qb.rotation.y = Math.PI / 2;
      qb.position.set(R.x0 + 0.2, 96, 115);
      mob.add(qb);
      if (qb.userData && qb.userData.boardCtrl) boardCtrl = qb.userData.boardCtrl;
    }
    // mural de cortiça + relógio na parede da frente
    if (MB && MB.muralRelogio) {
      const mr = new T.Group();
      MB.muralRelogio(mCtx, mr);
      mr.rotation.y = Math.PI;
      mr.position.set(695, 116, R.y1 - 16.2);
      mob.add(mr);
      if (mr.userData && mr.userData.clockCtrl) clockCtrl = mr.userData.clockCtrl;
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
      footEns(ex);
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
    const far = new T.Group(); far.userData.ns = true; g.add(far);     // sem pegada no chão (céu, gramado, árvores distantes)
    // ---- pátio externo, gradil, céu e entorno delegados a models/labroom/patio.js
    const SPX = 300, SPY = -390;
    const patioRes = (LM0 && LM0.patio)
      ? LM0.patio({ T: T, P: P, M: M, MT: MT, K: K }, ext, far, { R: R, YD: YD, BX0: BX0, BX1: BX1, BY0: BY0, BY1: BY1, SPX: SPX, SPY: SPY, mark: mark, footEns: footEns })
      : { GRAMA: null, ceu: { material: null } };
    const GRAMA = patioRes.GRAMA, ceu = patioRes.ceu;
    const nightMats = patioRes.nightMats || null;
    if (ceu && ceu.material) merger.keepSeparate(ceu.material);
    if (GRAMA) merger.keepSeparate(GRAMA);
    if (nightMats) {
      ['lampBulbMat', 'lampGlowMat', 'blockWinMat', 'pondWaterMat'].forEach(function (k) {
        if (nightMats[k]) merger.keepSeparate(nightMats[k]);
      });
    }
    // sondagem SPT montada: o tripé do laboratório, sem o corte do terreno (só o que fica acima do chão)
    if (lab.eq.spt) {
      const sp = lab.eq.spt, bb = new T.Box3();
      const keepM = function (q) { bb.setFromObject(q); return bb.max.y < 1.5; };
      const sb = new T.Box3();
      sp.traverse(function (q) { if (q.isMesh && !keepM(q)) sb.expandByObject(q); });
      const shift = new T.Matrix4().makeTranslation(SPY - (sb.min.x + sb.max.x) / 2, 0, (C - SPX) - (sb.min.z + sb.max.z) / 2);
      const spBase = new T.Matrix4().multiplyMatrices(labMat, shift);
      const relS = new T.Matrix4();
      merger.append([sp], function (m) { return relS.multiplyMatrices(spBase, m.matrixWorld); }, keepM, footEnsGeo);
    }
    ext.traverse(function (q) { if (q.isMesh) { q.castShadow = false; q.receiveShadow = true; } });

    g.updateMatrixWorld(true);
    ext.children.forEach(function (q) { if (q.isMesh && q.geometry.type !== 'PlaneGeometry' && q.geometry.type !== 'CircleGeometry') footEnsMesh(q); });
    mob.children.forEach(function (q) { if (q.isMesh) footEnsMesh(q); });
    footEns(obra);
    // tudo aqui é parado: a casca, as bancadas e as decorações viram uma malha por material numa passada única,
    // preservando malhas dinâmicas (ex.: visor_lcd ou userData.dynamic) fora do mergeStatic sem clonar geometria
    g.updateMatrixWorld(true);
    const dynSkip = (root.EduSolosSceneComposer && root.EduSolosSceneComposer.isDynamicNode)
      ? root.EduSolosSceneComposer.isDynamicNode
      : function (q) { return !!(q && (q.name === 'visor_lcd' || (q.userData && q.userData.dynamic))); };
    const keptDynamic = [];
    const dynGeos = new Set();
    g.traverse(function (q) {
      if ((q.isMesh && dynSkip(q)) || q.isInstancedMesh) {
        keptDynamic.push({ mesh: q, mw: q.matrixWorld.clone() });
        if (q.geometry) dynGeos.add(q.geometry);
      }
    });
    merger.append(g.children.slice(), function (m) { return m.matrixWorld; }, dynSkip);
    const all = merger.finish();
    // libera geometrias já mescladas e materiais/texturas não usados do lab temporário (evita vazamento de GPU)
    const usedMats = new Set();
    all.forEach(function (m) { if (m.material) usedMats.add(m.material); });
    keptDynamic.forEach(function (rec) {
      if (rec.mesh.material) [].concat(rec.mesh.material).forEach(function (m) { if (m) usedMats.add(m); });
    });
    const TEX_SLOTS = ['map', 'roughnessMap', 'metalnessMap', 'normalMap', 'bumpMap', 'emissiveMap', 'alphaMap'];
    function disposeUnusedMat(m) {
      if (!m || usedMats.has(m) || (m.userData && m.userData.shared)) return;
      for (let i = 0; i < TEX_SLOTS.length; i++) {
        const tx = m[TEX_SLOTS[i]];
        if (tx && !(tx.userData && tx.userData.shared) && tx.dispose) tx.dispose();
      }
      if (m.dispose) m.dispose();
    }
    g.traverse(function (q) { if (q.geometry && !dynGeos.has(q.geometry)) q.geometry.dispose(); });
    g.children.slice().forEach(function (c) { g.remove(c); });
    lab.scene.traverse(function (q) {
      if (q.geometry && !(q.geometry.userData && q.geometry.userData.shared)) q.geometry.dispose();
      if (q.material) [].concat(q.material).forEach(disposeUnusedMat);
    });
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
    const gInv = g.matrixWorld.clone().invert();
    const relDyn = new T.Matrix4();
    keptDynamic.forEach(function (rec) {
      relDyn.multiplyMatrices(gInv, rec.mw);
      relDyn.decompose(rec.mesh.position, rec.mesh.quaternion, rec.mesh.scale);
      g.add(rec.mesh);
    });
    // ---- porta de duas folhas delegada a models/labroom/sala.js (portaDupla sem marco duplicado)
    const LW = (d1 - d0 - 3.6) / 2;
    let leaves = [];
    if (LM0 && LM0.portaDupla) {
      const doorG = new T.Group();
      doorG.name = 'porta_lab';
      doorG.position.set((d0 + d1) / 2, 0.2, -12);
      const pr = LM0.portaDupla({ T: T, K: K, M: M, MT: MT }, doorG, { noFrame: true, W: d1 - d0, H: DH - 2.2 });
      doorG.traverse(function (q2) { if (q2.isMesh) { q2.castShadow = !q2.material.transparent; q2.receiveShadow = true; } });
      g.add(doorG);
      leaves = [pr.pL, pr.pR];
    }
    // ---- camadas atmosféricas pós-merge: AO de contato, AO de cantos, halos de LED e manchas de sol
    const aoLayer = new T.Group();
    aoLayer.userData.ns = true;
    g.add(aoLayer);

    function addContactShadows(parent) {
      if (!MT.tex || !MT.tex.aoContact) return;
      const aoMat = MT.basicShared('#ffffff', { map: MT.tex.aoContact, transparent: true, opacity: 0.64, depthWrite: false });
      const aoSoft = MT.basicShared('#ffffff', { map: MT.tex.aoContact, transparent: true, opacity: 0.50, depthWrite: false });
      function putAO(cx, cy, w, d, y, mat) {
        const m = new T.Mesh(new T.PlaneGeometry(w, d), mat || aoMat);
        m.rotation.x = -Math.PI / 2;
        m.position.set(cx, y || 0.24, cy);
        m.castShadow = false; m.receiveShadow = false;
        m.userData.ns = true; m.raycast = function () {};
        parent.add(m);
      }
      // bancada frontal, esquerda e direita (car)
      if (frontBench) putAO(FRONT_BL / 2, 46, FRONT_BL + 22, 112, 0.24, aoMat);
      if (useExtra) putAO(C - FRONT + 46, 390, 114, 326, 0.24, aoMat);
      putAO(C - 46, 270, 112, 444, 0.24, aoMat);
      // zonas com e agu (ilhas/bancadas do laboratório)
      zoneAO.forEach(function (z) {
        putAO((z.x0 + z.x1) / 2, (z.y0 + z.y1) / 2, (z.x1 - z.x0) + 22, (z.y1 - z.y0) + 22, 0.24, aoSoft);
      });
      // estante de aço, lixeiras, tanque de lavagem, balcão de indeformadas e banquetas
      putAO(620, R.y1 - 38, 142, 62, 0.25, aoMat);
      putAO(693, R.y1 - 40, 86, 48, 0.25, aoSoft);
      putAO(C - FRONT + 48, 618, 116, 116, 0.25, aoSoft);
      [610, 700, 790].forEach(function (yy) { putAO(372, yy, 54, 54, 0.26, aoSoft); });
      // sombras de contato extras nas caixas e equipamentos de piso
      putAO(C - FRONT + 46, 210, 62, 62, 0.25, aoSoft);
      putAO(C - FRONT + 46, 558, 66, 66, 0.25, aoSoft);
    }

    function addCornerAO(parent) {
      if (!MT.tex || !MT.tex.aoCorner) return;
      const matC = MT.basicShared('#ffffff', { map: MT.tex.aoCorner, transparent: true, opacity: 0.42, depthWrite: false, side: T.DoubleSide });
      const matF = MT.basicShared('#ffffff', { map: MT.tex.aoCorner, transparent: true, opacity: 0.48, depthWrite: false, side: T.DoubleSide });
      function strip(w, h, px, py, pz, rx, ry, rz, mat) {
        const m = new T.Mesh(new T.PlaneGeometry(w, h), mat);
        m.position.set(px, py, pz);
        m.rotation.set(rx, ry, rz);
        m.castShadow = false; m.receiveShadow = false;
        m.userData.ns = true; m.raycast = function () {};
        parent.add(m);
      }
      const RW = R.x1 - R.x0, RD = R.y1 - R.y0 - 32;
      const cx = (R.x0 + R.x1) / 2, cy = (R.y0 + 16 + R.y1 - 16) / 2;
      const S = 22, F = 18, Cw = 16;
      const yIn0 = R.y0 + 16.4, yIn1 = R.y1 - 16.4, xIn0 = R.x0 + 0.4, xIn1 = R.x1 - 0.4;
      // junção teto-parede (4 paredes)
      strip(RW, S, cx, R.h - S / 2, yIn0, 0, 0, 0, matC);
      strip(RW, S, cx, R.h - S / 2, yIn1, 0, Math.PI, 0, matC);
      strip(RD, S, xIn0, R.h - S / 2, cy, 0, Math.PI / 2, 0, matC);
      strip(RD, S, xIn1, R.h - S / 2, cy, 0, -Math.PI / 2, 0, matC);
      // junção piso-parede (respeitando vão da porta d0..d1 na parede yIn0)
      if (d0 - R.x0 > 4) strip(d0 - R.x0, F, (R.x0 + d0) / 2, F / 2, yIn0, 0, 0, Math.PI, matF);
      if (R.x1 - d1 > 4) strip(R.x1 - d1, F, (d1 + R.x1) / 2, F / 2, yIn0, 0, 0, Math.PI, matF);
      strip(RW, F, cx, F / 2, yIn1, 0, Math.PI, Math.PI, matF);
      strip(RD, F, xIn0, F / 2, cy, 0, Math.PI / 2, Math.PI, matF);
      strip(RD, F, xIn1, F / 2, cy, 0, -Math.PI / 2, Math.PI, matF);
      // cantos verticais nas 4 esquinas da sala
      strip(Cw, R.h, xIn0 + Cw / 2, R.h / 2, yIn0 + 0.2, 0, 0, -Math.PI / 2, matC);
      strip(Cw, R.h, xIn1 - Cw / 2, R.h / 2, yIn0 + 0.2, 0, 0, Math.PI / 2, matC);
      strip(Cw, R.h, xIn0 + Cw / 2, R.h / 2, yIn1 - 0.2, 0, Math.PI, Math.PI / 2, matC);
      strip(Cw, R.h, xIn1 - Cw / 2, R.h / 2, yIn1 - 0.2, 0, Math.PI, -Math.PI / 2, matC);
    }

    const ledGlowMat = (MT.tex && MT.tex.ledGlow)
      ? new T.MeshBasicMaterial({ color: MT.col('#fffdf4'), map: MT.tex.ledGlow, transparent: true, opacity: 0.0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })
      : null;
    function addCeilingGlows(parent) {
      if (!ledGlowMat) return;
      xs.forEach(function (lx) {
        ys.forEach(function (ly) {
          const m = new T.Mesh(new T.PlaneGeometry(176, 74), ledGlowMat);
          m.rotation.x = Math.PI / 2;
          m.position.set(lx, R.h - 6.2, ly);
          m.castShadow = false; m.receiveShadow = false; m.renderOrder = 2;
          m.userData.ns = true; m.raycast = function () {};
          parent.add(m);
        });
      });
    }

    const sunPatchMat = (MT.tex && MT.tex.sunPatch)
      ? new T.MeshBasicMaterial({ color: MT.col('#fff4d4'), map: MT.tex.sunPatch, transparent: true, opacity: 0.0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })
      : null;
    const sunPatches = [];
    function addSunPatches(parent) {
      if (!sunPatchMat) return;
      WIN.forEach(function (wy) {
        const m = new T.Mesh(new T.PlaneGeometry(165, 125), sunPatchMat);
        m.rotation.x = -Math.PI / 2;
        m.position.set(R.x1 - 190, 0.35, wy + WW / 2);
        m.castShadow = false; m.receiveShadow = false; m.renderOrder = 1;
        m.userData.ns = true; m.raycast = function () {};
        parent.add(m);
        sunPatches.push({ mesh: m, baseZ: wy + WW / 2 });
      });
    }

    addContactShadows(aoLayer);

    // ---- cúpula de céu (gradiente vertical modulável no ciclo dia/noite)
    let skyDome = null, skyMat = null;
    function makeSkyDome(scene, cx, cz) {
      let sTex = null;
      if (typeof document !== 'undefined' && document.createElement) {
        const cv = document.createElement('canvas'); cv.width = 16; cv.height = 128;
        const gc = cv.getContext('2d');
        if (gc) {
          const gr = gc.createLinearGradient(0, 0, 0, 128);
          gr.addColorStop(0.0, '#6ba4d9');
          gr.addColorStop(0.45, '#a8cce8');
          gr.addColorStop(0.62, '#dce6ec');
          gr.addColorStop(1.0, '#dce6ec');
          gc.fillStyle = gr; gc.fillRect(0, 0, 16, 128);
          sTex = new T.CanvasTexture(cv);
          sTex.encoding = T.sRGBEncoding;
        }
      }
      skyMat = new T.MeshBasicMaterial({ color: 0xffffff, map: sTex, side: T.BackSide, fog: false, depthWrite: false });
      skyDome = new T.Mesh(new T.SphereGeometry(5200, 24, 16), skyMat);
      skyDome.position.set(cx, 0, cz);
      skyDome.renderOrder = -2;
      skyDome.frustumCulled = false;
      skyDome.userData.ns = true;
      skyDome.raycast = function () {};
      scene.add(skyDome);
    }

    let sunLight = null, keyLight = null, hemiLight = null, envSceneRef = null;
    let isLabFrame = (o.frame === 'lab');
    let lastSunStep10 = -1;
    const _sunDir = new T.Vector3();
    const _colA = new T.Color(), _colB = new T.Color();
    const _cDaySky = MT.col('#d6e5ee'), _cGoldSky = MT.col('#f2b98a'), _cDawnSky = MT.col('#e4b59c'), _cNightSky = MT.col('#0e1726');
    const _cDaySun = MT.col('#ffeccc'), _cWarmSun = MT.col('#ffae63');
    const _cDayLed = MT.col('#cfd5da'), _cNightLed = MT.col('#ffffff');
    const _cHemiDay = MT.col('#fdf8ef'), _cHemiNight = MT.col('#2b3c58');
    const _cGndDay = MT.col('#7c7466'), _cGndNight = MT.col('#19202b');

    function smooth01(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
    function setBoardDone(doneCount) {
      if (boardCtrl && boardCtrl.paintBoard) boardCtrl.paintBoard(doneCount);
    }
    function setTime(elapsedHours) {
      // Relógio acompanha o tempo decorrido do ensaio, mantendo iluminação diurna fixa (sem ciclo dia/noite)
      const realH = (((8 + (elapsedHours || 0)) % 24) + 24) % 24;
      if (clockCtrl && clockCtrl.paintClock) clockCtrl.paintClock(realH);
    }

    let doorInit = false;
    function update(dt, x, y) {
      const prevOpen = door.open;
      const prevWant = door.want;
      door.want = (Math.abs(x - (d0 + d1) / 2) < LW + 90 && y > -190 && y < 150) ? 1 : 0;
      if (doorInit && door.want !== prevWant && root.EduSolosSound) {
        const snd = root.EduSolosSound.get();
        if (snd && snd.porta) snd.porta();
      }
      doorInit = true;
      const sp = 1.9 * (dt || 0.016);
      door.open = door.want ? Math.min(1, door.open + sp) : Math.max(0, door.open - sp);
      const a = (1 - Math.cos(Math.PI * door.open)) / 2 * 1.62;
      leaves.forEach(function (pv) { pv.rotation.y = a * pv.userData.dir; });
      if (sunLight && Math.abs(door.open - prevOpen) > 1e-4) sunLight.shadow.needsUpdate = true;
      if (nightMats && nightMats.waterTex && dt) {
        nightMats.waterTex.offset.x = (nightMats.waterTex.offset.x + dt * 0.018) % 1;
        nightMats.waterTex.offset.y = (nightMats.waterTex.offset.y + dt * 0.011) % 1;
      }
    }
    // céu, névoa e o alcance da câmera para a vista de fora (a sala chama isto uma vez)
    // luzes: a luz de cima da cena (a dos ensaios) vira a das luminárias: quase a prumo, com a sombra cobrindo a
    // sala toda e cortada abaixo do forro (o forro e as luminárias não fazem sombra nela). O sol é uma segunda luz,
    // que percorre o céu ao longo do dia: a laje faz sombra nele, então dentro da sala ele entra pelas janelas e pela porta.
    function env(scene, cam) {
      envSceneRef = scene;
      scene.background = MT.col('#d6e5ee');
      scene.fog = new T.Fog(MT.col('#d6e5ee'), 1200, 3900);
      if (cam) { cam.far = 7000; cam.updateProjectionMatrix(); }
      let key = null, hemi = null;
      scene.traverse(function (q) { if (q.isDirectionalLight && !q.userData.isSun && (!key || q.userData.isKey)) key = q; if (q.isHemisphereLight && !hemi) hemi = q; });
      const RC = [(R.x0 + R.x1) / 2, (R.y0 + R.y1) / 2];   // centro da sala, coordenadas do ensaio
      if (key) {
        const dir = new T.Vector3(0.06, 1, 0.1).normalize(), D = 1400;
        key.target.position.set(RC[0], 0, RC[1]);
        key.position.copy(key.target.position).addScaledVector(dir, D);
        Object.assign(key.shadow.camera, { left: -900, right: 900, top: 900, bottom: -900, near: (D * dir.y - (R.h - 8)) / dir.y, far: D + 200 });
        key.shadow.mapSize.set(1024, 1024);
        if (key.shadow.map) { key.shadow.map.dispose(); key.shadow.map = null; }
        key.shadow.camera.updateProjectionMatrix();
        key.intensity = 0.46;
      }
      if (hemi) { hemi.intensity = 0.5; hemi.color = MT.col('#fdf8ef'); hemi.groundColor = MT.col('#7c7466'); }
      const sun = new T.DirectionalLight(MT.col('#ffeccc'), 0.62);
      sun.userData = Object.assign({}, sun.userData || {}, { isSun: true });
      const sd = new T.Vector3(0.72, 0.62, -0.31).normalize();
      sun.target.position.set((YD.x0 + YD.x1) / 2, 0, (YD.y0 + YD.y1) / 2);
      sun.position.copy(sun.target.position).addScaledVector(sd, 2600);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.bias = -0.00035; sun.shadow.normalBias = 1.6; sun.shadow.radius = 2.5;
      Object.assign(sun.shadow.camera, { left: -1300, right: 1300, top: 1300, bottom: -1300, near: 800, far: 4600 });
      sun.shadow.camera.updateProjectionMatrix();
      sun.shadow.autoUpdate = false;
      sun.shadow.needsUpdate = true;
      sun.userData.sol = true;
      sunLight = sun; keyLight = key; hemiLight = hemi;
      scene.add(sun); scene.add(sun.target);
      makeSkyDome(scene, isLabFrame ? RC[1] : RC[0], isLabFrame ? C - RC[0] : RC[1]);
      lastSunStep10 = -1;
      setTime(0);
      return { key: key, sun: sun, hemi: hemi };
    }
    const R0 = { g: g, room: out, lab: lab, C: C, FRONT: FRONT, meshes: all.length, door: door, update: update, env: env,
      setTime: setTime, setBoardDone: setBoardDone,
      DOOR: [d0, d1], YARD: YD, roomRect: { x0: R.x0, x1: R.x1, y0: R.y0, y1: R.y1 },
      // andar: a sala e o pátio até a grade (a grade e as paredes estão marcadas na grade de ocupação)
      bounds: { x0: YD.x0 + RAD + 12, x1: YD.x1 - RAD - 12, y0: YD.y0 + RAD + 12, y1: YD.y1 - RAD - 12 },
      walk: { mark: mark, blocked: blocked, occ: occ, NX: NX, NY: NY, CELL: CELL, x0: GX0, y0: GY0 },
      // de onde a pessoa vê o resto do laboratório: limites de andar sugeridos (o ensaio pode usar os dele)
      hasFrontBench: !!frontBench, hasStaticOven: !!staticOven,
      benches: {
        frente:   { x0: 0, x1: FRONT_BL, y0: 0, y1: 90, z: 90 },
        estufa:   { x: 394, y: 2, z: 90, w: 46, d: 40, h: 46 },
        esquerda: { x0: C - FRONT, x1: C - FRONT + 90, y0: 240, y1: 540, z: 90 },
        car:      { x0: C - 90, x1: C, y0: 60, y1: 480, z: 90 }
      },
      // sockets e surfaces sempre no frame ativo ('bench' aqui; transformados abaixo quando frame === 'lab')
      sockets: composedSockets,
      surfaces: composedSurfaces,
      toEnsaio: function (X, Y) { return [C - Y, X]; },
      invalidateShadow: function () { if (sunLight) sunLight.shadow.needsUpdate = true; } };
    if (o.frame !== 'lab') return R0;
    // ---- frame: 'lab' (futuros ensaios em car/com/agu): coordenadas do próprio world.js
    const W = new T.Group(); W.rotation.y = Math.PI / 2; W.position.z = C; W.add(g);
    function toF(v) { const x = v.x; v.x = v.z; v.z = C - x; return v; }
    const bE = R0.bounds;
    return Object.assign({}, R0, {
      g: W, inner: g, frame: 'lab',
      update: function (dt, x, y) { update(dt, C - y, x); },
      env: function (scene, cam) {
        const L = env(scene, cam);
        [L.key, L.sun].forEach(function (li) { if (!li) return; toF(li.position); toF(li.target.position); li.target.updateMatrixWorld(); });
        lastSunStep10 = -1;
        setTime(0);
        return L;
      },
      DOOR: [C - d1, C - d0], DOORX: 0,
      bounds: { x0: bE.y0, x1: bE.y1, y0: C - bE.x1, y1: C - bE.x0 },
      walk: Object.assign({}, R0.walk, {
        mark: function (x0, y0, x1, y1) { mark(C - Math.max(y0, y1), Math.min(x0, x1), C - Math.min(y0, y1), Math.max(x0, x1)); },
        blocked: function (x, y) { return blocked(C - y, x); },
        frame: 'lab'
      }),
      benches: {
        frente:   { x0: 0, x1: 90, y0: C - FRONT_BL, y1: C, z: 90 },
        estufa:   { x: 2, y: C - 440, z: 90, w: 40, d: 46, h: 46 },
        esquerda: { x0: 240, x1: 540, y0: FRONT - 90, y1: FRONT, z: 90 },
        car:      { x0: 60, x1: 480, y0: 0, y1: 90, z: 90 }
      },
      sockets: (function () {
        const outS = {};
        Object.keys(composedSockets).forEach(function (k) {
          const p = composedSockets[k];
          outS[k] = [p[1], C - p[0], p[2]];
        });
        return outS;
      })(),
      surfaces: composedSurfaces.map(function (sf) {
        return { id: sf.id, x0: sf.y0, x1: sf.y1, y0: C - sf.x1, y1: C - sf.x0, z: sf.z };
      }),
      toEnsaio: function (X, Y) { return [X, Y]; }
    });
  }
  root.EduSolosLabRoom = buildLabRoom;
})(this);
