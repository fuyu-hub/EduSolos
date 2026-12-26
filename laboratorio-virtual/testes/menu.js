// Menu com o cursor desenhado: a barra de volume se clica e se arrasta. E o termômetro da sedimentação, solto na bancada, fica deitado.
'use strict';
const t = require('./tela')('sed'), T = t.T, ok = t.ok, el = t.q('[data-vol]'); t.sb.Event = function (n) { this.type = n; };
ok(!!el, 'o menu tem a barra de volume'); let n = 0; Object.assign(el, { type: 'range', min: '0', max: '100', getBoundingClientRect: function () { return { left: 100, right: 300, width: 200, top: 0, height: 20, bottom: 20 }; }, dispatchEvent: function () { n++; }, closest: function () { return el; } });
t.hud.uiClick(el, 200); ok(+el.value === 50 && n === 1, 'clicar no meio leva a ' + el.value); t.hud.puxa(270); const v = +el.value; ok(v > 80, 'arrastar leva a ' + v); t.hud.soltaBarra(); t.hud.puxa(110); ok(+el.value === v, 'soltar para de mexer');
function caixa() { t.sc.scene.updateMatrixWorld(true); return new T.Box3().setFromObject(t.IT.termo.g); }
t.pega('termo'); t.olha(300, 60); t.clica(1); let b = caixa(); ok(!t.naMao() && b.max.y - b.min.y < 4 && Math.abs(b.min.y - 90) < 0.6, 'termômetro deitado na bancada'); t.pega('termo'); t.tecla('q', 1); b = caixa(); ok(b.max.y - b.min.y > 15, 'de volta ao suporte, em pé');
