// Pousar peças: onde a bancada parece livre, tem de caber. node testes/espaco.js [ensaio peça]
'use strict';
const alvo = process.argv[2] ? [[process.argv[2], process.argv[3]]] : [['pen', 'amostra', 0.7], ['pc', 'concha', 0.95], ['cbr', 'concha', 0.7], ['amo', 'saco', 0.25]];
alvo.forEach(function (q) {
  const t = require('./tela')(q[0]), T = t.T, sc = t.sc, it = t.IT[q[1]], s = sc.DROPS[0];
  const cam = new T.PerspectiveCamera(50, 1, 1, 2000), palco = { clientWidth: 800, clientHeight: 800, addEventListener: function () {}, getBoundingClientRect: function () { return { left: 0, top: 0, width: 800, height: 800 }; } };
  const io = t.sb.EduSolosInteraction({ T: T, stage: palco, renderer: { setSize: function () {}, setPixelRatio: function () {}, domElement: {} }, cam: cam });
  let n = 0, cabe = 0, longe = 0, t0 = Date.now(), pior = 0;
  for (let x = s.x0 + 6; x < s.x1; x += 14) for (let y = s.y0 + 8; y < s.y1 - 4; y += 14) {
    cam.position.set(x, s.z + 90, y + 40); cam.lookAt(x, s.z, y); cam.updateMatrixWorld(true); const a = Date.now(), p = io.dropAt(0, 0, 0, sc.DROPS, { item: it, sc: sc, ignore: [it], preview: true }); pior = Math.max(pior, Date.now() - a);
    n++; if (p) { cabe++; longe = Math.max(longe, Math.hypot(p[0] - x, p[1] - y)); }
  }
  console.log('   ' + q[0] + ' ' + q[1] + ': aceita ' + Math.round(cabe / n * 100) + ' % da bancada, vaga a até ' + longe.toFixed(0) + ' cm, ' + ((Date.now() - t0) / n).toFixed(1) + ' ms por mira, pior ' + pior);
  t.ok(cabe / n > (q[2] || 0), q[0] + ' ' + q[1] + ': a peça cabe onde há vaga, em ' + n + ' pontos');
});
