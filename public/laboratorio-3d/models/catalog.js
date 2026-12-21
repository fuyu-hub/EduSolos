// Catálogo central de modelos 3D individuais do EduSolos.
// Permite registrar cada objeto isoladamente e instanciá-lo em cenas, conjuntos ou no studio.html
// sem necessidade de bundler (funciona direto via <script> e file://).
//
// Contrato de asset autônomo (100% JavaScript procedural via file://):
//   - anchor:   'floor' (padrão) | 'wall' | 'ceiling' | 'opening' | 'terrain_cut'
//   - collider: { type: 'box'|'cyl', size: [widthX, depthY, heightZ], offset?: [dx,dy,dz],
//                 blocksWalk?: bool, blocksDrop?: bool }
//               OBS.: size usa SEMPRE a convenção lógica em cm [X, Y_profundidade, Z_altura].
//               Declare collider em register() (evite duplicar dentro de build() salvo geometria parametrizada).
//   - build(ctx, opt) retorna { g, sockets?, parts?, tex?, surfaces?, collider?, animate?, refs? }
//               onde g nasce na origem local (base apoiada em y = 0 no Three.js quando anchor === 'floor').
(function (root) {
  'use strict';

  const REG = new Map();
  const ORDER = [];
  const SAFE_USER_DATA_KEYS = ['pick', 'ns', 'socket', 'part', 'dynamic', 'estSlot', 'btnFace', 'base', 'i'];

  function copySafeUserData(src) {
    if (!src || typeof src !== 'object') return {};
    const out = {};
    for (let i = 0; i < SAFE_USER_DATA_KEYS.length; i++) {
      const k = SAFE_USER_DATA_KEYS[i];
      const v = src[k]; if (v !== undefined && v !== null && typeof v !== 'object' && typeof v !== 'function') out[k] = v;
    }
    return out;
  }

  function safeClone(T, o) {
    let c;
    if (o.isMesh) {
      c = new T.Mesh(o.geometry, o.material);
      c.castShadow = o.castShadow;
      c.receiveShadow = o.receiveShadow;
    } else if (o.isLineSegments) {
      c = new T.LineSegments(o.geometry, o.material);
    } else if (o.isLine) {
      c = new T.Line(o.geometry, o.material);
    } else if (o.isPoints) {
      c = new T.Points(o.geometry, o.material);
    } else {
      c = new T.Group();
    }
    c.name = o.name;
    c.visible = o.visible;
    c.position.copy(o.position);
    c.quaternion.copy(o.quaternion);
    c.scale.copy(o.scale);
    c.userData = copySafeUserData(o.userData);
    for (let i = 0; i < o.children.length; i++) {
      if (o.children[i].isLight || o.children[i].isCamera) continue;
      c.add(safeClone(T, o.children[i]));
    }
    return c;
  }

  function register(id, def) {
    if (!REG.has(id)) ORDER.push(id);
    REG.set(id, Object.assign({ id: id, anchor: 'floor', animated: false }, def));
  }

  function get(id) {
    return REG.get(id) || null;
  }

  function list() {
    return ORDER.map(function (id) { return REG.get(id); });
  }

  function categories() {
    const map = new Map();
    ORDER.forEach(function (id) {
      const it = REG.get(id);
      if (!map.has(it.cat)) map.set(it.cat, []);
      map.get(it.cat).push(it);
    });
    const out = [];
    map.forEach(function (items, cat) { out.push({ cat: cat, items: items }); });
    return out;
  }

  function createContext(T) {
    // Inicializa MT antes de buildLab para que world.js e modelos autônomos já recebam MT/M prontos
    const MT = root.EduSolosMats ? root.EduSolosMats(T) : null;
    const M = MT ? MT.M : {};
    const B = root.buildLab(T, MT ? { mats: MT } : {});
    const soils = root.EduSolosSoil ? root.EduSolosSoil.resolve() : [];
    const P = (root.EduSolosModels && MT) ? root.EduSolosModels(T, B.kit, M) : null;

    let _room = null;
    return {
      T: T, B: B, K: B.kit, MT: MT, M: M, P: P, soils: soils,
      safeClone: function (obj) { return safeClone(T, obj); },
      getLabRoom: function () {
        if (!_room && root.EduSolosLabRoom) {
          _room = root.EduSolosLabRoom({ T: T, P: P, M: M, MT: MT, kit: B.kit, B: root.buildLab, labOpt: {}, active: [], c: 860, front: 940 });
        }
        return _room;
      }
    };
  }

  function create(id, ctx, opt) {
    const def = REG.get(id);
    if (!def) throw new Error('Modelo não registrado no EduSolosCatalog: ' + id);
    const res = def.build(ctx, opt || {});
    if (res && res.isObject3D) {
      return { g: res, sockets: {}, parts: {}, tex: null, collider: def.collider || null, animate: null, refs: {} };
    }
    return Object.assign({
      sockets: {},
      parts: {},
      tex: null,
      collider: def.collider || null,
      animate: null,
      refs: {}
    }, res || {});
  }

  root.EduSolosCatalog = {
    register: register,
    get: get,
    list: list,
    categories: categories,
    createContext: createContext,
    create: create,
    safeClone: safeClone
  };
})(this);
