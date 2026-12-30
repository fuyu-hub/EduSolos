// Poeira, respingo, sombra de contato, painel de etapas, gráficos e primeiros passos: acontecem mesmo, e param quando devem.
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

// ---- gráficos: Auto, Leve, Médio e Alto no menu; o Automático desce um nível quando os quadros não acompanham
const io = t.e._sh.io, G = t.sb.EduSolosGraficos, hU = t.hud.ui.innerHTML || '';
ok(G && io.graficos() === 'auto' && /data-gfx="auto"/.test(hU) && /data-gfx="leve"/.test(hU) && !/ens-m-nit|ens-m-mob/.test(hU), 'menu tem Gráficos (Auto, Leve, Médio, Alto) e não tem mais Nitidez alta nem Controles de toque');
t.q('[data-gfx]'); io.graficos('leve'); ok(G.nivel() === 'leve' && guardado.edusolos_graficos === 'leve' && G.perfil().pr === 1 && !G.perfil().sombras && G.perfil().fps === 30, 'Leve: resolução 1, sem sombras, 30 quadros, e a escolha fica guardada');
ok(G.pula(1000, 990) && !G.pula(1040, 1000), 'Leve pula o quadro que chega antes de 1/30 s');
io.graficos('alto'); ok(G.nivel() === 'alto' && G.perfil().sombras && G.perfil().suave && !G.pula(1005, 1000), 'Alto: sombras suaves e sem limite de quadros no computador');
io.graficos('auto'); const n0g = G.nivel(); ok(n0g === 'medio', 'escolher Automático recomeça no Médio');
const abre = function () { G.comeca(); return G.nivel(); }, roda = function (fps, s) { for (let k = 0; k < fps * s; k++) G.quadro(1 / fps); };
roda(60, 8); ok(G.nivel() === 'medio', 'com folga, não muda no meio do ensaio'); ok(abre() === 'alto', 'e o próximo ensaio abre no Alto');
roda(20, 6.4); ok(G.nivel() === 'medio' && guardado.edusolos_graficos_auto === 'medio', 'a 20 quadros por segundo desce na hora e guarda'); roda(60, 20); ok(G.nivel() === 'medio' && abre() === 'medio', 'e o nível reprovado não volta no ensaio seguinte');
guardado.edusolos_graficos_ruim = '2:' + (Date.now() - 4 * 864e5); roda(60, 8); ok(abre() === 'alto', 'dias depois, tenta de novo'); io.graficos('leve'); io.graficos('auto'); ok(G.nivel() === 'medio' && !guardado.edusolos_graficos_ruim, 'e escolher Automático no menu esquece o que aprendeu');
delete guardado.edusolos_graficos_auto; G.comeca();

// ---- primeiros passos
t.corre(7); t.q('.ens-m-pri').dispara('click'); t.corre(0.1); const s = t.fps.state, d = function () { return t.dica(); }, vi = [d()];
s.yaw += 0.7; t.corre(0.05); s.yaw -= 0.7; t.corre(0.05); vi.push(d()); s.x += 35; t.corre(0.05); s.x -= 38; t.corre(0.05); vi.push(d()); t.pega('pisseta'); t.corre(0.1); vi.push(d()); t.tecla('q', 1.2);
ok(/olhar/.test(vi[0]) && /W, A/.test(vi[1]) && /pegar/.test(vi[2]) && /soltar/.test(vi[3]), 'os quatro passos andam conforme a pessoa faz: ' + vi.map(function (x) { return x.slice(17, 23); }).join(' · ')); t.corre(6); ok(!/Primeiros passos/.test(d()) && d().length > 5, 'e depois volta a dica do ensaio: ' + d());
t.q('.ens-m-pri').dispara('click'); t.corre(0.1); ok(!t.q('.ens-skip').hidden, 'botão Pular aparece durante o tutorial'); t.q('.ens-skip').dispara('click'); t.corre(0.1); ok(t.q('.ens-skip').hidden && guardado.edusolos_primeiros === '1', 'Pular encerra o tutorial e salva no localStorage');

// ---- modo celular: joystick, botões limpos, devolução na pílula e café
// o modo de toque segue o aparelho: num computador, tocar na tela não liga o joystick
t.cv.dispara('pointerdown', { pointerType: 'touch', pointerId: 9, button: 0, clientX: 640, clientY: 360 }); t.doc.dispara('pointerup', { type: 'pointerup', pointerType: 'touch', pointerId: 9 }); t.corre(0.05);
ok(!t.hud.isMobile(), 'num computador, um toque na tela não liga o modo celular');
t.hud.setMobile(true); t.corre(0.1);
ok(t.hud.isMobile() && !t.q('.ens-mob').hidden && guardado.edusolos_mob === undefined, 'modo celular (celular e tablet) mostra joystick e botões, sem preferência guardada');
t.corre(0.5); ok(!t.q('.ens-stp-mob').hidden && /^\d+\/\d+$/.test(t.q('.ens-stp-mob span').textContent), 'no celular, a etapa da vez aparece na pílula: ' + t.q('.ens-stp-mob span').textContent);
t.q('.ens-stp-mob').dispara('click'); ok(t.q('.ens-steps').classList.contains('abre') && !t.q('.ens-steps').classList.contains('min'), 'tocar na pílula abre a lista de etapas'); t.q('.ens-stp-mob').dispara('click'); ok(!t.q('.ens-steps').classList.contains('abre'), 'e fecha no mesmo toque');
const hMob = t.hud.ui.innerHTML || '';
ok(!/ens-mb-rot|ens-mb-zoom|ens-mb-q/.test(hMob) && /ens-mb-alt/.test(hMob) && /ens-orient/.test(hMob), 'botões Girar, Zoom e Devolver removidos; secundário e trava paisagem presentes');
const x0 = t.fps.state.x; t.fps.setMove(1, 0, false); t.corre(0.3); t.fps.setMove(0, 0, false); t.corre(0.05);
ok(Math.abs(t.fps.state.x - x0) > 10, 'joystick analógico desloca a câmera suavemente');
t.pega('pisseta'); t.corre(0.2);
ok(!t.q('.ens-held').hidden && t.q('.ens-held').getAttribute('role') === 'button', 'pílula do item na mão fica tocável no modo celular');
t.q('.ens-held').dispara('click'); t.corre(1.2);
ok(!t.naMao() && t.q('.ens-held').hidden, 'tocar na pílula do item na mão devolve a peça ao lugar');
t.hud.toast('Segure o clique para testar. Q devolve ao lugar.', 'info');
ok(/Segure o botão/.test(t.dica()) && /toque no nome da peça/i.test(t.dica()), 'textos de PC são adaptados para toque no modo celular');
t.hud.toast('Passe o tempo (R) e siga a seta verde (G). Puxe o mouse para baixo.', 'info');
ok(!/\([A-Z]\)/.test(t.dica()) && /Puxe o dedo/.test(t.dica()), 'no toque, somem as letras de tecla e o mouse vira dedo: ' + t.dica());
const xic = t.IT.xicara;
if (xic) { xic.coffeeLevel = 1; t.pega('xicara'); t.corre(0.15); ok(t.q('.ens-mb-use span').textContent === 'Beber', 'xícara com café na mão mostra botão Beber (não Soltar)'); t.q('.ens-held').dispara('click'); t.corre(0.8); }
// joystick: o anel vai até o polegar, tem folga no meio, e um toque curto vale para a peça embaixo do dedo
const z = t.q('.ens-joyz'), mv = [], sm0 = t.fps.setMove; t.fps.setMove = function (a, b, c) { mv.push([a, b, c]); sm0(a, b, c); }; const ev = function (n, x, y, id) { z.dispara(n, { type: n, pointerId: id || 1, clientX: x, clientY: y, pointerType: 'touch' }); };
ev('pointerdown', 300, 500); ev('pointermove', 304, 500); ok(!mv.length, 'polegar parado não anda'); ev('pointermove', 1200, 500); ok(mv.length && Math.hypot(mv[mv.length - 1][0], mv[mv.length - 1][1]) > 0.98 && mv[mv.length - 1][0] > 0.7 && mv[mv.length - 1][2] === true, 'na borda do anel, corre'); ev('pointerup', 1200, 500); ok(mv[mv.length - 1][0] === 0 && !mv[mv.length - 1][2], 'soltar para'); t.fps.setMove = sm0;
// toque onde o dedo encosta: a peça fora do centro da tela é a que vem
const cvE = t.cv, tocar = function (x, y, ms) { cvE.dispara('pointerdown', { pointerType: 'touch', pointerId: 5, button: 0, clientX: x, clientY: y }); if (ms) t.corre(ms); t.doc.dispara('pointerup', { type: 'pointerup', pointerType: 'touch', pointerId: 5 }); t.corre(0.5); };
{ const V = new t.T.Vector3(); let achou = null; const pi = t.pos('pisseta'); t.olha(pi[0] + 22, pi[1], 90); const c = t.sc.cam; c.updateMatrixWorld(true); c.matrixWorldInverse.copy(c.matrixWorld).invert(); V.set(pi[0], pi[2] + 7, pi[1]).project(c); const px = (V.x + 1) * 640, py = (1 - V.y) * 360; const alvoMeio = t.e._t.lastTarget; tocar(px, py); achou = t.naMao(); ok(Math.abs(px - 640) > 60 && achou === 'pisseta', 'toque a ' + Math.abs(px - 640).toFixed(0) + ' px do centro pega a peça tocada: ' + achou); if (achou) { t.q('.ens-held').dispara('click'); t.corre(1); } }
// gestos na vista de perto: botão Segurar quando basta segurar; dedo na tela quando o gesto segue o dedo
t.hud.setSessao('botao'); ok(t.hud.ui.classList.contains('segura') && t.q('.ens-mb-use span').textContent === 'Segurar', 'despejar mostra o botão Segurar'); t.hud.toast('Segure o clique para pôr o solo.'); ok(/Segure o botão/.test(t.dica()), 'e o texto fala do botão');
t.hud.setSessao('dedo'); ok(!t.hud.ui.classList.contains('segura'), 'gesto que segue o dedo não mostra o botão'); t.hud.toast('Segure o clique e mova o mouse.'); ok(/Segure o dedo na tela/.test(t.dica()) && !/mouse/.test(t.dica()), 'e o texto fala do dedo: ' + t.dica()); t.hud.setSessao(null);
{ const SE = t.sb.EduSolosSystems.sessions, s = function (x) { return SE([Object.assign({ active: function () { return true; } }, x)]).comoToca(); }; ok(s({}) === 'botao' && s({ aim: function () {} }) === 'dedo' && s({ sozinho: true }) === 'nada', 'cada sessão diz como se toca'); }
t.hud.setMobile(false); t.corre(0.05);
ok(!t.hud.isMobile() && t.q('.ens-mob').hidden && t.q('.ens-stp-mob').hidden, 'modo celular desliga limpo');
