// Solo e água na placa: nada some, e cada solo se comporta do seu jeito.
'use strict';
const { sb, T, ctx, ok } = require('./base'), fim = {};
['arenoso', 'siltoso', 'argiloso'].forEach(function (id) {
  const p = sb.EduSolosSoilPlate.create({ T: T, MT: ctx.MT, R: 9.5 }); let agua = 0;
  function parado(s) { for (let i = 0; i < s * 60; i++) p.step(1 / 60); }
  p.setSoil(id, new T.Color('#a07050')); p.addSoil(0, 0, 80); parado(2);
  for (let i = 0; i < 240; i++) { p.addWater(Math.cos(i * 0.05) * 2.5, Math.sin(i * 0.05) * 2.5, 7 / 60); agua += 7 / 60; p.step(1 / 60); }
  parado(5); const molhou = p.stats();
  for (let i = 0; i < 600; i++) { const a = i * 0.09, R = 3 * Math.abs(Math.sin(i * 0.013)); p.stir(Math.cos(a) * R, Math.sin(a) * R, -Math.sin(a) * 14, Math.cos(a) * 14, 1 / 60); p.step(1 / 60); }
  const amassou = p.stats(); for (let i = 0; i < 120; i++) { p.shake(1 / 60); p.step(1 / 60); }
  const q = p.stats(); fim[id] = { molhou: molhou, amassou: amassou, sacudiu: q };
  ok(Math.abs(q.poros + q.livre - agua) < 0.05 && Math.abs(q.solo - 80) < 0.05, id + ': água e solo se conservam (' + (q.poros + q.livre).toFixed(2) + ' de ' + agua.toFixed(2) + ' cm³)');
});
ok(fim.arenoso.molhou.sat > 0.4, 'na areia a água entra logo'); ok(fim.argiloso.molhou.sat < 0.3 && fim.argiloso.amassou.sat > 0.5, 'na argila só entra amassando'); ok(fim.siltoso.sacudiu.livre > fim.siltoso.amassou.livre + 2, 'no silte a água aflora ao sacudir');
