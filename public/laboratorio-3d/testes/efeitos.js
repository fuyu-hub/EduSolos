// Poeira, respingo, sombra de contato, painel de etapas, nitidez e primeiros passos: acontecem mesmo, e param quando devem.
'use strict';
const base = require('./base'), guardado = {}; base.sb.localStorage = { getItem: function (k) { return k in guardado ? guardado[k] : null; }, setItem: function (k, v) { guardado[k] = String(v); } };
guardado.edusolos_primeiros = '1';
const t = require('./tela')('lim'), T = t.T, ok = t.ok, I = t.IT, sc = t.sc, an = t.e._sh.an;

// ---- sombra de contato
let sombra = null; sc.scene.traverse(function (o) { if (o.isInstancedMesh && o.material.polygonOffset) sombra = o; });
const M = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), E = new T.Vector3();
function manchas() { const l = []; for (let i = 0; i < sombra.count; i++) { sombra.getMatrixAt(i, M); M.decompose(P, Q, E); if (E.x > 0.5) l.push([P.x, P.z, P.y, E.x, E.z]); } return l; }
function sob(it) { const p = sc.posOf(it); return manchas().filter(function (m) { return Math.hypot(m[0] - p[0], m[1] - p[1]) < 9; }).length; }
t.corre(0.2); const n0 = manchas().length;
ok(n0 >= 8, 'as peças apoiadas têm sombra de contato: ' + n0 + ' manchas num desenho só'); ok(manchas().every(function (m) { return Math.abs(m[2] - 90.05) < 0.01 && m[3] < 66; }), 'todas rentes à bancada');
const antes = sob(I.pisseta); t.pega('pisseta'); t.corre(0.6); ok(antes === 1 && manchas().length === n0 - 1, 'na mão, a peça perde a sombra'); t.tecla('q', 1.4); ok(sob(I.pisseta) === 1, 'de volta à bancada, ela volta');

// ---- poeira e respingo
let maxR = 0, maxP = 0; t.usa('pisseta', 'porcL', 1.2); t.aperta(); for (let k = 0; k < 60; k++) { t.corre(0.016); maxR = Math.max(maxR, an.part.vivas('respingo')); } t.solta(); ok(maxR > 1, 'água caindo respinga (' + maxR + ' gotas)'); t.direito(); t.tecla('q', 1.4); ok(!an.part.vivas('respingo'), 'e para quando a água para');
Object.assign(t.S().porc.LL, { ms: 0, mw: 0, sup: 0, posta: 0, primeira: true }); t.usa('concha', 'bacia', 2); t.mira('porcL'); t.clica(0); for (let k = 0; k < 130; k++) { t.corre(0.016); maxP = Math.max(maxP, an.part.vivas('poeira')); } ok(maxP > 1, 'solo seco levanta poeira (' + maxP + ' nuvens)'); t.corre(3); ok(!an.part.vivas('poeira'), 'e ela assenta'); t.tecla('q', 1.2);

// ---- painel de etapas
const pn = t.q('.ens-steps'); t.corre(0.5); ok(pn.classList.contains('min') && /^Etapa 1 de 7$/.test(t.q('.ens-steps b span').textContent), 'o painel começa só com a etapa atual: ' + t.q('.ens-steps b span').textContent);
t.tecla('e', 0.2); ok(!pn.classList.contains('min') && guardado.edusolos_etapas === '1', 'E abre a lista e a escolha fica guardada'); t.tecla('e', 0.2); ok(pn.classList.contains('min'), 'E fecha');

// ---- nitidez
const io = t.e._sh.io; ok(io.nitidez() === false && io.nitidez(true) === true && guardado.edusolos_nitidez === '1', 'nitidez alta liga e fica guardada'); io.nitidez(false);

// ---- primeiros passos
t.corre(7); t.q('.ens-m-pri').dispara('click'); t.corre(0.1); const s = t.fps.state, d = function () { return t.dica(); }, vi = [d()];
s.yaw += 0.7; t.corre(0.05); s.yaw -= 0.7; t.corre(0.05); vi.push(d()); s.x += 35; t.corre(0.05); s.x -= 38; t.corre(0.05); vi.push(d()); t.pega('pisseta'); t.corre(0.1); vi.push(d()); t.tecla('q', 1.2);
ok(/olhar/.test(vi[0]) && /W, A/.test(vi[1]) && /pegar/.test(vi[2]) && /soltar/.test(vi[3]), 'os quatro passos andam conforme a pessoa faz: ' + vi.map(function (x) { return x.slice(17, 23); }).join(' · ')); t.corre(6); ok(!/Primeiros passos/.test(d()) && d().length > 5, 'e depois volta a dica do ensaio: ' + d());
