// Compositor declarativo de cenas 3D do EduSolos (100% file:// safe, sem bundler).
//
// Convenções de coordenadas e contrato:
//   - Posições lógicas em cm: [x, y, z], onde x = largura, y = profundidade, z = altura.
//   - No Three.js o eixo vertical é Y, portanto [x, y, z] -> Vector3(x, z, y) via toThreePos().
//   - collider.size é SEMPRE em eixos lógicos [widthX, depthY, heightZ] (em cm).
//   - Sockets: Object3D filhos nomeados 'socket_<nome>' (ou retornados em res.sockets).
//     Ao compor, room.sockets e room.surfaces são sempre entregues no frame ativo da sala
//     ('bench' por padrão; 'lab' quando transformados pelo labroom.js).
//   - Malhas dinâmicas (ex.: name === 'visor_lcd' ou userData.dynamic === true) nunca entram
//     em mergeStatic, mesmo quando o equipamento pai está marcado como static: true.
(function (root) {
  'use strict';

  function toThreePos(p) {
    if (!p) return [0, 0, 0];
    return [p[0] || 0, p[2] || 0, p[1] || 0];
  }

  function fromThreePos(v) {
    if (!v) return [0, 0, 0];
    return [v.x || 0, v.z || 0, v.y || 0];
  }

  function isDynamicNode(obj) {
    if (!obj) return false;
    if (obj.name === 'visor_lcd') return true;
    if (obj.userData && obj.userData.dynamic) return true;
    return false;
  }

  function collectSocketsFromObject(obj, outMap) {
    if (!obj) return outMap;
    obj.traverse(function (child) {
      if (child.name && child.name.indexOf('socket_') === 0) {
        const key = child.name.slice(7);
        if (key && !outMap[key]) outMap[key] = child;
      } else if (child.userData && child.userData.socket) {
        const key2 = child.userData.socket;
        if (!outMap[key2]) outMap[key2] = child;
      }
    });
    return outMap;
  }

  function resolveSocketLocal(T, obj, parent) {
    obj.updateMatrixWorld(true);
    const v = new T.Vector3();
    obj.getWorldPosition(v);
    if (parent) {
      parent.updateMatrixWorld(true);
      parent.worldToLocal(v);
    }
    return fromThreePos(v);
  }

  // Transforma uma superfície local { x0, x1, y0, y1, z } pela posição [px, py, pz] e rotY (rad)
  function transformSurface(s, pos, rotY) {
    const px = pos[0] || 0, py = pos[1] || 0, pz = pos[2] || 0;
    const c = Math.cos(rotY || 0), sn = Math.sin(rotY || 0);
    // Em Three.js, rotation.y gira (x, z_three) -> (x*c + z*sn, -x*sn + z*c),
    // onde z_three === y lógico.
    const corners = [
      [s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]
    ];
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    corners.forEach(function (pt) {
      const rx = pt[0] * c + pt[1] * sn + px;
      const ry = -pt[0] * sn + pt[1] * c + py;
      if (rx < x0) x0 = rx;
      if (rx > x1) x1 = rx;
      if (ry < y0) y0 = ry;
      if (ry > y1) y1 = ry;
    });
    return {
      id: s.id || '',
      x0: x0, x1: x1, y0: y0, y1: y1,
      z: (s.z || 0) + pz
    };
  }

  // Compõe um manifesto declarativo dentro de parentGroup.
  // Cada entrada do manifesto:
  //   { id, asset, opt, build, pos: [x,y,z], rotY, attachTo: 'alvo.socket', offset: [dx,dy,dz],
  //     excludeIfAssay: 'amo' | ['amo',...], excludeIfActiveItem: 'estufa' | ['estufa',...],
  //     static: bool, pickId: string, surfaces: [{ id, x0, x1, y0, y1, z }] }
  function matchesFilter(val, target) {
    if (!val || target == null) return false;
    const list = Array.isArray(val) ? val : [val];
    if (Array.isArray(target)) {
      return list.some(function (v) { return target.indexOf(v) >= 0; });
    }
    return list.indexOf(target) >= 0;
  }

  function compose(manifest, ctx, opt) {
    opt = opt || {};
    const T = ctx.T;
    const CAT = root.EduSolosCatalog;
    const parent = opt.parent || new T.Group();
    const mark = typeof opt.mark === 'function' ? opt.mark : null;
    const currentAssay = opt.ensaio || null;
    const activeItems = opt.active || [];

    const items = {};
    const sockets = {};
    const surfaces = [];
    const staticRoots = [];
    const dynamicRoots = [];
    const _bb = new T.Box3();

    (manifest || []).forEach(function (spec) {
      if (!spec || spec.enabled === false) return;
      // Regras de exclusão separadas: ensaio ativo vs chave de equipamento ativo
      if (spec.excludeIfAssay && matchesFilter(spec.excludeIfAssay, currentAssay)) return;
      if (spec.excludeIfActiveItem && matchesFilter(spec.excludeIfActiveItem, activeItems)) return;
      let built = null;
      if (typeof spec.build === 'function') {
        built = spec.build(ctx, spec.opt || {});
      } else if (spec.asset && CAT) {
        built = CAT.create(spec.asset, ctx, spec.opt || {});
      }
      if (!built || !built.g) return;

      const g = built.g;
      if (spec.id && !g.name) g.name = spec.id;

      // Resolve posição: attachTo ('alvo.socket') ou pos ([x, y, z] lógico)
      let pos = spec.pos ? spec.pos.slice() : [0, 0, 0];
      if (spec.attachTo) {
        if (!sockets[spec.attachTo]) return;
        pos = sockets[spec.attachTo].pos.slice();
      }
      if (spec.offset) {
        pos[0] += spec.offset[0] || 0;
        pos[1] += spec.offset[1] || 0;
        pos[2] += spec.offset[2] || 0;
      }

      const tp = toThreePos(pos);
      g.position.set(tp[0], tp[1], tp[2]);
      if (spec.rotY) g.rotation.y = spec.rotY;

      if (spec.pickId) {
        g.userData = g.userData || {};
        g.userData.pick = spec.pickId;
      }

      parent.add(g);
      parent.updateMatrixWorld(true);

      // Coleta sockets locais (do retorno ou da árvore 'socket_*') no espaço local de parent
      // (evita dupla transformação quando parent já está transladado/rotacionado na sala)
      const localSockets = Object.assign({}, built.sockets || {});
      collectSocketsFromObject(g, localSockets);
      const entrySockets = {};
      Object.keys(localSockets).forEach(function (sk) {
        const node = localSockets[sk];
        const lp = resolveSocketLocal(T, node, parent);
        entrySockets[sk] = { pos: lp, node: node };
        if (spec.id) sockets[spec.id + '.' + sk] = { pos: lp, node: node };
      });

      // Coleta superfícies (do asset ou declaradas no manifesto)
      const rawSurfaces = (spec.surfaces || built.surfaces || []);
      rawSurfaces.forEach(function (sf) {
        surfaces.push(transformSurface(sf, pos, spec.rotY || 0));
      });

      // Marca ocupação na grade de caminhada (occ) se collider.blocksWalk estiver ativo
      const col = built.collider || null;
      if (mark && col && col.blocksWalk !== false) {
        if (col.size && col.size.length >= 3) {
          // collider.size está em eixos lógicos [widthX, depthY, heightZ]
          const hw = col.size[0] / 2, hd = col.size[1] / 2;
          const ox = (col.offset && col.offset[0]) || 0;
          const oy = (col.offset && col.offset[1]) || 0;
          const sf = transformSurface({ x0: ox - hw, x1: ox + hw, y0: oy - hd, y1: oy + hd, z: 0 }, pos, spec.rotY || 0);
          mark(sf.x0, sf.y0, sf.x1, sf.y1);
        } else {
          _bb.setFromObject(g);
          if (!_bb.isEmpty() && _bb.min.y <= 100 && _bb.max.y >= 8) {
            mark(_bb.min.x, _bb.min.z, _bb.max.x, _bb.max.z);
          }
        }
      }

      const rec = Object.assign({}, built, {
        id: spec.id || spec.asset || '',
        pos: pos,
        rotY: spec.rotY || 0,
        socketsWorld: entrySockets
      });
      if (spec.id) items[spec.id] = rec;

      if (spec.static) staticRoots.push(g);
      else dynamicRoots.push(g);
    });

    return {
      parent: parent,
      items: items,
      sockets: sockets,
      surfaces: surfaces,
      staticRoots: staticRoots,
      dynamicRoots: dynamicRoots,
      isDynamicNode: isDynamicNode
    };
  }

  root.EduSolosSceneComposer = {
    toThreePos: toThreePos,
    fromThreePos: fromThreePos,
    isDynamicNode: isDynamicNode,
    compose: compose
  };
})(this);
