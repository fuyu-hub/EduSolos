// Os sons: todo nome usado existe, sai no nível certo, sem estouro, e o motor liga e desliga tudo.
//   node testes/som.js          confere        node testes/som.js wav pasta     grava as amostras e as músicas para ouvir
'use strict';
const fs = require('fs'), path = require('path');
const { sb, RAIZ, ok, jogo, carrega: base_ } = require('./base'), S = sb.EduSolosSynth, M = sb.EduSolosMusica, SOM = sb.EduSolosSound;

const ruins = [], emendas = [], amostras = {}; let maior = 0;
S.lista().forEach(function (n) {
  const c = S.CAT[n], x = amostras[n] = S.render(n, 0); let p = 0, nan = 0; for (const v of x) { if (!Number.isFinite(v)) nan++; p = Math.max(p, Math.abs(v)); } maior = Math.max(maior, p);
  if (nan || p > 0.96 || Math.abs(S.nivel(x) - c.db) > 1) ruins.push(n + ' ' + S.nivel(x).toFixed(1));
  // o laço não estala: o salto do fim para o começo não passa dos saltos normais do som
  if (c.loop) { let m = 0; for (let i = 1; i < x.length; i++) m = Math.max(m, Math.abs(x[i] - x[i - 1])); if (Math.abs(x[0] - x[x.length - 1]) > m * 1.2) emendas.push(n); }
});
ok(!ruins.length, S.lista().length + ' sons no nível pedido, sem estouro (pico ' + maior.toFixed(2) + ') ' + ruins.join(', ')); ok(!emendas.length, 'os contínuos emendam sem estalo ' + emendas.join(', '));

// nomes usados: peças, atritos, aparelhos e pedidos das regras
const faltam = new Set(), existe = function (n) { return !!S.CAT[n]; };
Object.values(SOM.FEITA).forEach(function (m) { if (!existe('pousa_' + m)) faltam.add('pousa_' + m); }); Object.values(SOM.ATRITO).forEach(function (n) { if (!existe(n)) faltam.add(n); }); Object.values(SOM.APARELHO).forEach(function (a) { if (!existe(a[0])) faltam.add(a[0]); });
ok(!faltam.size, 'peças, atritos e aparelhos têm som ' + [...faltam].join(', '));
const semSom = new Set(); ['amo', 'tat', 'umi', 'pic', 'lim', 'pen', 'sed', 'pc', 'cbr'].forEach(function (id) { const I = jogo(id).sc.IT; Object.keys(I).forEach(function (k) { const s = I[k].snd || I[k].kind; if (!SOM.FEITA[s]) semSom.add(id + ':' + s); }); });
ok(!semSom.size, 'toda peça que se pega sabe de que é feita ' + [...semSom].join(', '));
const casca = fs.readFileSync(path.join(RAIZ, 'engine/assay-shell.js'), 'utf8'), bloco = casca.slice(casca.indexOf('const SOUND = {'), casca.indexOf('function sound(')), nomes = new Set([...bloco.matchAll(/([a-zA-Z]+): function/g)].map(function (m) { return m[1]; }));
const pedidos = new Set(), tipos = new Set();
function anda(d) { fs.readdirSync(d, { withFileTypes: true }).forEach(function (e) { const p = path.join(d, e.name); if (e.isDirectory()) return anda(p); if (!/\.js$/.test(e.name) || /sound\.js|synth\.js/.test(e.name)) return; const t = fs.readFileSync(p, 'utf8');
  for (const m of t.matchAll(/(?:\bsound|\bsnd)\('([a-zA-Z]+)'(?:, '([a-zA-Z_]+)')?/g)) { pedidos.add(m[1]); if (m[1] === 'rub' && m[2]) tipos.add(m[2]); if ((m[1] === 'liga' || m[1] === 'desliga') && m[2] && !SOM.APARELHO[m[2]]) faltam.add(m[2]); } for (const m of t.matchAll(/snd: 'rub', sndA: '([a-z]+)'/g)) tipos.add(m[1]); }); }
anda(path.join(RAIZ, 'engine')); anda(path.join(RAIZ, 'ensaios'));
const orfaos = [...pedidos].filter(function (n) { return !nomes.has(n); }).concat([...tipos].filter(function (n) { return !SOM.ATRITO[n]; }), [...faltam]); ok(!orfaos.length, pedidos.size + ' pedidos das regras existem na casca ' + orfaos.join(', '));

// música: afinação das partituras e tamanho
M.nomes.forEach(function (n) { const p = M.peca(n), fora = p.notas.filter(function (q) { return q[1] !== 'chocalho' && q[1] !== 'zabumba' && [1, 2, 4, 6, 7, 9, 11, 0].indexOf(q[2] % 12) < 0; }); ok(p.dur > 90 && !fora.length, 'música "' + n + '": ' + p.notas.length + ' notas, ' + Math.round(p.dur) + ' s, todas na escala'); });

// o motor, com uma placa de som de mentira
// Exigente como o navegador: recusa o que o Web Audio recusa (eco em outra taxa, tempo inválido, tocar duas vezes)
let tocando = 0, inicios = 0, gerada = 0; const avisos = [];
function num_(v, q) { if (typeof v !== 'number' || !Number.isFinite(v)) throw new TypeError(q + ': valor inválido ' + v); return v; }
function param(min, max) {
  let v = 0; const t = function (x, q) { if (num_(x, q) < 0) throw new RangeError(q + ': tempo negativo'); };
  return { get value() { return v; }, set value(x) { num_(x, 'valor'); if (min != null && (x < min || x > max)) avisos.push('fora da faixa ' + x); v = x; }, setValueAtTime(x, a) { num_(x, 'valor'); t(a, 'setValueAtTime'); v = x; }, setTargetAtTime(x, a, k) { num_(x, 'valor'); t(a, 'setTargetAtTime'); t(k, 'constante'); v = x; }, linearRampToValueAtTime(x, a) { num_(x, 'valor'); t(a, 'rampa'); v = x; }, cancelScheduledValues(a) { t(a, 'cancela'); } };
}
function no(x) { const n = { connect(d) { if (!d || !d.ehNo) throw new TypeError('connect sem destino'); return d; }, disconnect() {}, ehNo: true }; return Object.defineProperties(n, Object.getOwnPropertyDescriptors(x || {})); }
sb.AudioContext = function () {
  const TAXA = 48000, c = { state: 'running', currentTime: 1, sampleRate: TAXA, destination: no(), resume() { return Promise.resolve(); }, suspend() { return Promise.resolve(); } };
  c.createBuffer = function (n, len, sr) { if (!(sr >= 8000 && sr <= 96000) || !(len > 0) || len % 1) throw new Error('NotSupportedError: createBuffer ' + len + ' ' + sr); const d = []; for (let i = 0; i < n; i++) d.push(new Float32Array(len)); return { sampleRate: sr, length: len, duration: len / sr, getChannelData: function (k) { return d[k]; } }; };
  c.createBufferSource = function () { let st = 0; const s = no({ buffer: null, loop: false, playbackRate: param(), start(q, o) { if (st) throw new Error('InvalidStateError: start duas vezes'); if (!s.buffer) throw new Error('sem amostra'); if (q != null && num_(q, 'start') < 0) throw new RangeError('start'); if (o != null && num_(o, 'offset') < 0) throw new RangeError('offset'); st = 1; inicios++; if (s.loop) tocando++; }, stop(q) { if (!st) throw new Error('InvalidStateError: stop antes de start'); if (q != null) num_(q, 'stop'); if (st === 1 && s.loop) tocando--; st = 2; } }); return s; };
  c.createGain = function () { return no({ gain: param() }); }; c.createStereoPanner = function () { return no({ pan: param(-1, 1) }); };
  c.createDynamicsCompressor = function () { return no({ threshold: param(-100, 0), knee: param(0, 40), ratio: param(1, 20), attack: param(0, 1), release: param(0, 1) }); };
  c.createConvolver = function () { let b = null; return no({ get buffer() { return b; }, set buffer(x) { if (x && x.sampleRate !== TAXA) throw new Error('NotSupportedError: eco a ' + x.sampleRate + ' Hz numa placa de ' + TAXA); b = x; } }); };
  return c;
};
sb.console = { log: console.log, warn: function (m, e) { avisos.push(m + ' ' + (e && e.message || '')); }, error: function (m) { avisos.push(String(m)); } };
const relogio = []; sb.setTimeout = function (f) { relogio.push(f); return relogio.length; }; sb.clearTimeout = function (i) { if (i) relogio[i - 1] = null; }; sb.setInterval = function () { return 1; }; sb.clearInterval = function () {}; sb.document.addEventListener = function () {}; sb.document.removeEventListener = function () {}; sb.document.hidden = false;
function gira(n) { for (let k = 0; k < n; k++) { const f = relogio.findIndex(function (x) { return x; }); if (f < 0) return; const g = relogio[f]; relogio[f] = null; g(); } }
const A = SOM.get(); A.enter(); let erro = ''; ok(A.ok(), 'a placa de som abre ' + avisos.join('; '));
try { ['bomba', 'dispersor', 'motor', 'fogo'].forEach(function (a) { A.aparelho(a, true); }); A.rub('peneira'); gira(60); const cheio = tocando; A.paraTudo(); ok(cheio >= 5, 'motores e atrito ligam: ' + cheio + ' contínuos'); const amb = tocando; ok(amb <= 2, 'e param todos; sobra só o ambiente (' + amb + ')');
  ['pick', 'put', 'hit', 'use', 'tap', 'rub', 'solo', 'agua', 'crack', 'no', 'ui', 'nav', 'page', 'pronto', 'beep', 'balancaEstavel', 'tempo', 'porta', 'portaEstufa', 'passo', 'tampaPop', 'rosca', 'servirCafe', 'beber', 'fosforo', 'esferas', 'stopRub'].forEach(function (f) { A[f]('capsula'); }); A.volume(0.5); A.set('sons', false); A.set('sons', true); A.setOutdoor(true); A.leave(); } catch (e) { erro = e.stack; }
gira(400); ok(!erro && !avisos.length, 'todos os comandos rodam, sem aviso ' + erro + avisos.join('; ')); ok(A.volume() === 0.5 && inicios > 5, 'o volume geral guarda o valor');
// processo à parte que falha: o som continua, gerado na página
{
  const cx = Object.assign({}, sb.console), n0 = inicios; sb.URL = { createObjectURL: function () { return 'x'; } }; sb.Blob = function () {}; sb.Worker = function () { const w = { postMessage: function () { w.onerror({ message: 'bloqueado' }); }, terminate() {} }; return w; };
  sb.console = { warn: function () {} }; base_('engine/sound.js'); const B = sb.EduSolosSound.get(); B.enter(); gira(60); B.toca('ui'); gira(400); ok(inicios > n0, 'sem o processo à parte, os sons saem do mesmo jeito'); sb.console = cx;
}
const eu = {}; new Function('self', S.codigo)(eu); ok(eu.EduSolosSynth && eu.EduSolosSynth.render('ui', 0).length > 100, 'o código do processo à parte roda sozinho');

if (process.argv[2] === 'wav') {
  const dir = process.argv[3], SR = S.SR; fs.mkdirSync(dir, { recursive: true });
  const wav = function (f, L, R) { const b = Buffer.alloc(44 + L.length * 4); b.write('RIFF'); b.writeUInt32LE(36 + L.length * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(L.length * 4, 40); for (let i = 0; i < L.length; i++) { b.writeInt16LE(Math.max(-1, Math.min(1, L[i])) * 32767 | 0, 44 + i * 4); b.writeInt16LE(Math.max(-1, Math.min(1, R[i])) * 32767 | 0, 46 + i * 4); } fs.writeFileSync(path.join(dir, f + '.wav'), b); };
  Object.keys(amostras).forEach(function (n) { wav(n, amostras[n], amostras[n]); });
  M.nomes.forEach(function (n) { const p = M.peca(n), L = new Float32Array((p.dur + 4) * SR | 0), R = new Float32Array(L.length), c = {}; p.notas.forEach(function (q) { const k = q[1] + q[2], x = c[k] || (c[k] = S.nota(q[1], q[2])), o = q[0] * SR | 0, a = (q[4] + 1) * Math.PI / 4, l = q[3] * Math.cos(a), d = q[3] * Math.sin(a); for (let i = 0; i < x.length && i + o < L.length; i++) { L[i + o] += x[i] * l; R[i + o] += x[i] * d; } }); wav('musica-' + n, L, R); });
}
