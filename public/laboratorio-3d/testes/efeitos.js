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

// ---- celular e tablet: um aviso no lugar do laboratório
{
  const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.resolve(__dirname, '..');
  const ap = function (a) {   // a: { mouse: ponteiro principal fino, algum: há algum fino, tela, trava }
    const E = function () {}; if (a.trava !== false) E.prototype.requestPointerLock = function () {}; const partes = {}, feitos = [], cria = function () { const o = { textContent: '', ouv: {}, addEventListener: function (n, f) { o.ouv[n] = f; } }; return o; };
    const w = { Element: E, screen: { width: a.tela[0], height: a.tela[1] }, location: { href: 'https://exemplo.dev/ensaiar#x' }, navigator: a.nav || {}, matchMedia: function (q) { return { matches: /any-pointer: fine/.test(q) ? !!a.algum : /pointer: coarse/.test(q) ? !a.mouse : false }; }, document: { createElement: function () { const b = cria(); feitos.push(b); return b; } } }; w.window = w;
    const s = Object.assign({ window: w }, w); vm.createContext(s); vm.runInContext(fs.readFileSync(path.join(R, 'engine/aparelho.js'), 'utf8'), s); const classes = [];
    const palco = { classList: { add: function () { classes.push.apply(classes, arguments); } }, innerHTML: '', querySelector: function (q) { return partes[q] = partes[q] || Object.assign(cria(), { appendChild: function () {} }); } }; return { A: w.EduSolosAparelho, palco: palco, partes: partes, feitos: feitos, classes: classes };
  };
  const s = function (a) { return ap(a).A.serve(); };
  ok(s({ mouse: true, algum: true, tela: [1366, 768] }), 'notebook entra, também com tela de toque'); ok(!s({ tela: [390, 844] }) && !s({ tela: [1024, 768] }), 'celular e tablet não'); ok(!s({ algum: true, tela: [412, 915] }), 'nem celular com caneta'); ok(s({ algum: true, tela: [1200, 800] }) && !s({ algum: true, tela: [1180, 820], trava: false }), 'tablet com mouse só entra se o navegador prende o ponteiro');
  let copiado = '', foi = 0; const q = ap({ tela: [390, 844], nav: { clipboard: { writeText: function (x) { copiado = x; return Promise.resolve(); } } } }); q.A.aviso(q.palco, [{ t: 'Voltar', fn: function () { foi++; } }]);
  ok(q.classes.indexOf('so-pc') >= 0 && /funciona no computador/.test(q.palco.innerHTML) && q.partes['.end'].textContent === 'exemplo.dev/ensaiar' && q.partes['.pri'].textContent === 'Copiar o link', 'o aviso mostra o endereço e o botão de copiar'); q.partes['.pri'].ouv.click(); q.feitos[0].ouv.click(); ok(copiado === 'https://exemplo.dev/ensaiar' && foi === 1 && q.feitos[0].textContent === 'Voltar', 'copia o endereço, e o botão a mais funciona');
  const l3 = fs.readFileSync(path.join(R, 'lab3d.js'), 'utf8'), ih = fs.readFileSync(path.join(R, 'index.html'), 'utf8'); ok(l3.indexOf('AP.serve()') < l3.indexOf('WebGLRenderer') && ih.indexOf('engine/aparelho.js') < ih.indexOf('three.min.js'), 'e vem antes de criar o 3D');
}
// os botões do menu, do relógio e do caderno respondem
{ const h = t.hud; t.q('.ens-clk-go').dispara('click'); t.corre(0.1); ok(h.isTimeOpen(), 'botão de passar o tempo abre a janela'); t.q('.ens-tw .x').dispara('click'); t.corre(0.1); ok(!h.isTimeOpen(), 'e o × fecha'); t.q('.ens-cadi').dispara('click'); t.corre(0.1); ok(h.isCadOpen(), 'o caderno abre pelo ícone'); t.q('.ens-cad .x').dispara('click'); t.corre(0.1); ok(!h.isCadOpen(), 'e fecha pelo ×'); ok(!/ens-joy|ens-mob|ens-orient|ens-posts/.test(h.ui.innerHTML || ''), 'nada do modo celular sobrou na interface'); }
