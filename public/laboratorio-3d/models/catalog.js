// Catálogo central de modelos 3D individuais do EduSolos.
// Permite registrar cada objeto isoladamente e instanciá-lo em cenas, conjuntos ou no studio.html
// sem necessidade de bundler (funciona direto via <script> e file://).
(function (root) {
  'use strict';

  const REG = new Map();
  const ORDER = [];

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
    for (let i = 0; i < o.children.length; i++) {
      if (o.children[i].isLight || o.children[i].isCamera) continue;
      c.add(safeClone(T, o.children[i]));
    }
    return c;
  }

  function register(id, def) {
    if (!REG.has(id)) ORDER.push(id);
    REG.set(id, Object.assign({ id: id, animated: false }, def));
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
    const B = root.buildLab(T, {});
    const soils = root.EduSolosSoil ? root.EduSolosSoil.resolve() : [];
    const MT = root.EduSolosMats ? root.EduSolosMats(T) : null;
    const M = MT ? MT.M : {};
    const P = (root.EduSolosModels && MT) ? root.EduSolosModels(T, B.kit, M) : null;

    let _amo = null, _tat = null, _umi = null, _room = null;
    return {
      T: T, B: B, K: B.kit, MT: MT, M: M, P: P, soils: soils,
      safeClone: function (obj) { return safeClone(T, obj); },
      getAmo: function () {
        if (!_amo && root.EduSolosAmoScene) _amo = root.EduSolosAmoScene({ T: T, kit: B.kit, soils: soils });
        return _amo;
      },
      getTat: function () {
        if (!_tat && root.EduSolosTatScene) {
          _tat = root.EduSolosTatScene({ T: T, kit: B.kit, soils: soils });
          _tat.applySlots({ A: 'arenoso', B: 'siltoso', C: 'argiloso' });
          if (_tat.IT && _tat.IT.punhado) _tat.IT.punhado.g.visible = true;
        }
        return _tat;
      },
      getUmi: function () {
        if (!_umi && root.EduSolosUmiScene) {
          _umi = root.EduSolosUmiScene({ T: T, kit: B.kit, soils: soils });
          if (_umi.IT && _umi.IT.pote && _umi.IT.pote.fl) _umi.IT.pote.fl.visible = true;
          if (_umi.ST && _umi.ST.fog && _umi.ST.fog.fl) _umi.ST.fog.fl.visible = true;
        }
        return _umi;
      },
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
    if (res && res.isObject3D) return { g: res, animate: null, refs: {} };
    return res;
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
