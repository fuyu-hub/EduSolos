// Peças do peneiramento (EduSolosModels.peneiramento) que não vêm de ensaios-car.js:
//   bandeja   rasa, com alças isoladas, para levar o solo lavado à estufa
//   cuba      pequena, que mora no prato da balança
(function (root) {
  'use strict';
  const PN = (root.EduSolosModels.peneiramento = {}), CAR = root.EduSolosModels.car;
  PN.bandeja = function (d, g, opt) {
    const T = d.T, M = d.M, r = CAR.buildBandejaPesagem(d, g, { w: 21, d: 15, h: 2.6, soilMat: (opt || {}).soilMat });
    [-1, 1].forEach(function (s) {
      const a = new T.Mesh(new T.CylinderGeometry(0.6, 0.6, 7, 16), M.plasticDark); a.rotation.x = Math.PI / 2; a.position.set(s * 12.1, 1.7, 0); a.castShadow = true; a.name = 'alca'; g.add(a);
      [-3, 3].forEach(function (z) { const h = new T.Mesh(new T.CylinderGeometry(0.25, 0.25, 1.7, 10), M.chrome); h.rotation.z = Math.PI / 2; h.position.set(s * 11.3, 1.7, z); g.add(h); });
    });
    return { g: g, soil: r.soil };
  };
  PN.cuba = function (d, g, opt) { return CAR.buildBandejaPesagem(d, g, { w: 15, d: 13, h: 2.8, soilMat: (opt || {}).soilMat }); };

  const C = root.EduSolosCatalog; if (!C) return;
  function dc(x) { return { T: x.T, M: x.M, MT: x.MT, P: x.P, K: x.K }; }
  C.register('bandeja_estufa', { name: 'Bandeja com alças para a estufa', cat: 'Caracterização (NBR 7181)', build: function (x) { const g = new x.T.Group(); PN.bandeja(dc(x), g); return { g: g }; } });
  C.register('cuba_pesagem', { name: 'Cuba de pesagem', cat: 'Caracterização (NBR 7181)', build: function (x) { const g = new x.T.Group(); PN.cuba(dc(x), g); return { g: g }; } });
})(this);
