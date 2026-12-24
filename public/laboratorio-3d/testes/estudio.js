// O estúdio: abre tudo o que há em cada aba e usa cada ferramenta, numa página de mentira.
'use strict';
const fs = require('fs'), path = require('path'), base = require('./base'), { sb, T, ok, RAIZ } = base, guardado = {};
class No {
  constructor(t) { this.tagName = (t || 'div').toUpperCase(); this.filhos = []; this.attrs = {}; this.ouv = {}; this.style = { setProperty() {} }; this._t = ''; this.hidden = false; this.value = ''; this.checked = false; const c = this.cl = new Set(); this.classList = { add: (x) => c.add(x), remove: (x) => c.delete(x), contains: (x) => c.has(x), toggle: (x, v) => { if (v === undefined ? !c.has(x) : v) c.add(x); else c.delete(x); } }; if (t === 'canvas') { this.width = 300; this.height = 150; } }
  set className(v) { this.cl.clear(); v.split(/\s+/).forEach((x) => this.cl.add(x)); } get className() { return [...this.cl].join(' '); }
  set textContent(v) { this.filhos = []; this._t = String(v); } get textContent() { return this._t + this.filhos.map((f) => f.textContent).join(''); } get children() { return this.filhos; }
  appendChild(c) { this.filhos.push(c); c.parentNode = this; return c; } replaceChild(n, v) { this.filhos[this.filhos.indexOf(v)] = n; n.parentNode = this; }
  setAttribute(k, v) { this.attrs[k] = String(v); if (k === 'class') this.className = v; } getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; } removeAttribute(k) { delete this.attrs[k]; }
  addEventListener(e, f) { (this.ouv[e] = this.ouv[e] || []).push(f); } dispara(e, o) { const ev = Object.assign({ target: this, preventDefault() {}, stopPropagation() {} }, o); (this.ouv[e] || []).slice().forEach((f) => f(ev)); } click() { this.dispara('click'); }
  getBoundingClientRect() { return { left: 0, top: 0, width: 1000, height: 700 }; } focus() {} setPointerCapture() {} scrollIntoView() {} toDataURL() { return 'data:x'; } toBlob(f) { f({}); }
  getContext() { const c = this; return c._cx || (c._cx = new Proxy({}, { get(o, k) { if (k in o) return o[k]; if (k === 'canvas') return c; if (k === 'createImageData' || k === 'getImageData') return (a, b, w, h) => { w = w || a; h = h || b; return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; }; if (/^create/.test(k)) return () => ({ addColorStop() {} }); if (k === 'measureText') return () => ({ width: 10 }); return () => {}; }, set(o, k, v) { o[k] = v; return true; } })); }
}
const ids = {}, html = fs.readFileSync(path.join(RAIZ, 'studio.html'), 'utf8'); [...html.matchAll(/<(\w+)[^>]*\bid="([^"]+)"/g)].forEach(function (m) { ids[m[2]] = new No(m[1]); });
function todos(n, f, l) { l = l || []; n.filhos.forEach(function (c) { if (f(c)) l.push(c); todos(c, f, l); }); return l; }
const doc = Object.assign(new No('doc'), { createElement: (t) => new No(t), createElementNS: (n, t) => new No(t), getElementById: (i) => ids[i] || null, querySelectorAll: (s) => todos(ids.lista, (c) => s === '.it' && c.cl.has('it')), querySelector: function (s) { const m = s.match(/data-chave="([^"]+)"\] i/), b = m && todos(ids.lista, (c) => c.attrs['data-chave'] === m[1])[0]; return b ? b.filhos.filter((c) => c.tagName === 'I')[0] || null : null; }, body: new No('body'), head: new No('head'), hidden: false });
let desenhos = 0; const planos = [], pilha = []; const erros = [];
T.WebGLRenderer = function () { return { shadowMap: {}, clippingPlanes: [], setPixelRatio() {}, setSize() {}, setRenderTarget() {}, readRenderTargetPixels() {}, render(s) { desenhos++; s.updateMatrixWorld(); }, renderLists: { dispose() {} } }; };
Object.assign(sb, { document: doc, devicePixelRatio: 1, navigator: {}, location: { hash: '' }, history: { replaceState: (a, b, h) => { sb.location.hash = h; } }, addEventListener() {}, requestAnimationFrame(f) { pilha[0] = f; }, setTimeout: () => 1, clearTimeout() {}, setInterval: () => 1, clearInterval() {}, URL: { createObjectURL: () => 'x', revokeObjectURL() {} }, localStorage: { getItem: (k) => guardado[k] || null, setItem: (k, v) => { guardado[k] = v; } }, Uint8Array: Uint8Array });
sb.console = Object.assign({}, console, { error: (e) => erros.push(e && e.message || e) }); sb.EduSolosMats.labEnv = null;
// os arquivos dos ensaios já estão carregados aqui, menos os índices
sb.EduSolosAssays.list().forEach(function (d) { d.files.filter((f) => base.naTela.test(f)).forEach(base.carrega); });
base.carrega('estudio/vitrine.js'); base.carrega('estudio/estudio.js');
const E = sb.EduSolosEstudio, V = E.V; let rel = 0; function quadros(n) { for (let k = 0; k < n; k++) { const f = pilha[0]; rel += 16; f(rel); } }
function botao(onde, t) { return todos(ids[onde], (c) => c.tagName === 'BUTTON' && c.textContent.indexOf(t) === 0)[0]; }

ok(V.abas.length === 7, 'sete abas: ' + V.abas.map((a) => a.nome + ' ' + a.itens.length).join(', '));
ok(!V.abas.some((a) => a.itens.some((e) => !e.nome || !e.grupo || /World|LabRoom|undefined/.test(e.nome + e.grupo))), 'todo item tem nome e grupo em português');
const mao = V.abas.filter((a) => a.id === 'mao')[0].itens; ok(new Set(mao.map((e) => e.grupo)).size >= 6, 'a aba Na mão tem os cinco ensaios e os comuns');
const parte = process.argv[2];
function abreTudo(l) { l.forEach(function (e) { const n = erros.length; E.vai(e.chave); quadros(1); if (erros.length > n) erros[erros.length - 1] = e.chave + ': ' + erros[erros.length - 1]; else if (e.tipo !== 'som' && !E.feito()) erros.push(e.chave + ' vazio'); }); }
if (parte === 'cenas') {
  abreTudo(V.abas.filter((a) => a.id === 'ensaios' || a.id === 'salas').reduce((l, a) => l.concat(a.itens), [])); ok(!erros.length, 'os ensaios e as duas salas abrem ' + erros.join(' | '));
  E.vai('ensaios:lim'); quadros(2); ok(todos(ids.pontos, (c) => c.tagName === 'BUTTON').length === 4 && E.feito().pecas.length > 15, 'o ensaio mostra os trechos e ' + E.feito().pecas.length + ' peças'); const p = botao('ficha', 'Cinzel'); p.click(); ok(botao('ficha', 'Aproximar') && /Cinzel/.test(ids.ficha.textContent), 'escolher uma peça mostra a ficha dela');
} else {
  abreTudo(V.abas.filter((a) => a.id !== 'ensaios' && a.id !== 'salas').reduce((l, a) => l.concat(a.itens), [])); ok(!erros.length, 'todos os outros itens abrem ' + erros.slice(0, 5).join(' | '));
  // ferramentas numa peça conhecida
  E.vai('modelos:casagrande_manual'); quadros(3); const pos = []; E.malhas((o) => pos.push([o, o.position.clone(), o.material])); const igual = () => pos.every((q) => q[0].position.distanceTo(q[1]) < 1e-9 && q[0].material === q[2] && q[0].visible);
  sb.EduSolosEstudio.abre(0.6); const andou = pos.filter((q) => q[0].position.distanceTo(q[1]) > 0.01).length; E.abre(0); ok(andou > 15 && igual(), 'abrir afasta ' + andou + ' partes e volta exatamente');
  ['argila', 'arame', 'raio', 'normal'].forEach((m) => E.modo(m)); ok(igual(), 'os modos de ver devolvem os materiais'); const lado = pos.map((q) => q[2].side); E.corta({ eixo: 'x', u: 0.5 }); E.corta(null); ok(pos.every((q, i) => q[2].side === lado[i]), 'o corte devolve as faces');
  E.isola(pos[3][0]); ok(pos.filter((q) => q[0].visible).length <= 3, 'isolar deixa só a parte'); E.todas(); ok(igual(), 'e mostrar tudo volta'); ok(Math.abs(E.mede(new T.Vector3(0, 0, 0), new T.Vector3(3, 4, 0)) - 5) < 1e-9, 'a régua mede');
  E.op.cotas = E.op.escala = true; E.cotas(); E.escala(); quadros(1); ['Animar', 'Frente', 'Girar', 'Argila', 'Cotas', 'Foto'].forEach((t) => { const b = botao('barra', t) || (t === 'Animar' && botao('barra', 'Pausar')); if (!b) erros.push('sem botão ' + t); else b.click(); }); quadros(2); ok(!erros.length, 'os botões da barra respondem ' + erros.join(' | '));
  // o que é vivo volta ao lugar na vista geral
  const g = E.V.abas[0].itens.filter((e) => e.id === 'world_lim')[0]; E.vai(g.chave); const o = E.feito().g, pai = o.parent; E.vai('modelos:almofariz'); ok(o.parent && o.parent !== pai && !!o.parent.parent, 'estação da vista geral volta para o laboratório');
  // busca, favoritos, miniaturas e endereço
  E.vai('modelos:almofariz'); ids.q.value = 'picnometro'; ids.q.dispara('input'); const n = doc.querySelectorAll('.it').length; ok(n >= 2 && n < 12, 'a busca acha sem acento: ' + n); todos(ids.lista, (c) => c.tagName === 'B')[0].click(); ok(JSON.parse(guardado.edusolos_estudio_favoritos).length === 1, 'o favorito fica guardado'); quadros(8); ok(todos(ids.lista, (c) => c.tagName === 'IMG').length >= n, 'as miniaturas aparecem'); ok(decodeURIComponent(sb.location.hash) === '#modelos:almofariz', 'o endereço guarda o item');
}
