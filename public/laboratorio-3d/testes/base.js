// Testes do EduSolos: carrega o motor e os ensaios em Node, sem navegador.
//   const { jogo, sb, T, ok } = require('./base')
//   jogo(id, { ordem }) monta cena, animações e regras de um ensaio, sem a casca (sem mouse e sem tela)
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const RAIZ = process.env.EDUSOLOS_RAIZ || path.resolve(__dirname, '..');

// canvas de mentira: aceita qualquer desenho
function canvas() {
  const ctx = new Proxy({}, {
    get: function (o, k) {
      if (k in o) return o[k];
      if (k === 'measureText') return function (s) { return { width: String(s || '').length * 8 }; };
      if (/^create.*Gradient$/.test(String(k))) return function () { return { addColorStop: function () {} }; };
      return function () {};
    },
    set: function (o, k, v) { o[k] = v; return true; }
  });
  return { width: 128, height: 128, style: {}, getContext: function () { return ctx; } };
}
const documento = { createElement: function (t) { return t === 'canvas' ? canvas() : { style: {}, classList: { add: function () {}, remove: function () {} }, setAttribute: function () {}, appendChild: function () {}, addEventListener: function () {} }; } };

const sb = { console, Math, Set, Map, WeakMap, Uint8Array, Float32Array, document: documento, performance: { now: function () { return Date.now(); } } };
sb.window = sb; sb.self = sb;
vm.createContext(sb);
function carrega(arq) { vm.runInContext(fs.readFileSync(path.join(RAIZ, arq), 'utf8'), sb, { filename: arq }); }

// os mesmos scripts da página, na mesma ordem
const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
[...html.matchAll(/<script src="([^"]+)"/g)].map(function (m) { return m[1]; }).filter(function (f) { return f !== 'lab3d.js'; }).forEach(carrega);
const naTela = /\/(index|lupa)\.js$/;   // estes precisam de DOM: quem carrega é tela.js
sb.EduSolosAssays.list().forEach(function (d) { d.files.filter(function (f) { return !naTela.test(f); }).forEach(carrega); });

const T = sb.THREE, ctx = sb.EduSolosCatalog.createContext(T);
let falhas = 0;
function ok(certo, texto) { if (!certo) falhas++; console.log((certo ? 'ok     ' : 'FALHA  ') + texto); return !!certo; }
process.on('exit', function (c) { if (falhas && !c) process.exitCode = 1; });

const NOME = { amo: 'Amo', tat: 'Tat', umi: 'Umi', pic: 'Pic', lim: 'Lim', pen: 'Pen', sed: 'Sed', pc: 'Pc', cbr: 'Cbr' };
function valor(g) { return g ? parseFloat(String(g.t).replace(',', '.')) : NaN; }
// quanto despejar, tirado do rótulo do mostrador
const ALVO = [[/45 g/, 45], [/6 a 20/, 12], [/50 g/, 50], [/60 g/, 61], [/200 g/, 200]];

function jogo(id, o) {
  o = o || {};
  const d = sb.EduSolosAssays.get(id), solos = sb.EduSolosSoil.resolve(d.soilConfig);
  const sc = sb['EduSolos' + NOME[id] + 'Scene']({ T: T, kit: ctx.K, soils: solos, soil: solos[0], B: sb.buildLab, labOpt: {} });
  const an = sb.EduSolosAnim({ T: T, reduce: { matches: false }, posOf: sc.posOf, setPos: sc.setPos, grains: sc.grains, paint: sc.paint, grM: sc.grM, drops: sc.drops, cam: sc.cam, scene: sc.root3 });
  const g = { sc: sc, an: an, avisos: [], ruins: new Set(), mostrador: null };
  const hud = new Proxy({ toast: function (t) { g.avisos.push(t); }, showInfo: function (t) { g.avisos.push(t.join(': ')); } }, { get: function (q, k) { return q[k] || function () {}; } });
  const cb = {
    onCad: function () {}, onFocus: function () {}, onDone: function () { g.fim = true; }, sound: function () {}, onRegrab: function () {},
    onReturn: function (it, fim) { an.glide(it, it.home0, it.restRot || [0, 0, 0], 0.3, fim); },
    onGauge: function (m) { g.mostrador = m; },
    onRead: function (q) { q.ok(Math.round(q.value * 50) / 50); }
  };
  const r = g.r = sb['EduSolos' + NOME[id] + 'Rules'](sc, an, hud, cb);
  if (o.ordem) r.setOrder(o.ordem);
  r.reset();
  // um quadro: anima, corre o tempo e confere se alguma peça ficou com posição inválida
  g.passo = function (dt) {
    an.step(dt); r.tickReal(dt);
    Object.keys(sc.IT).forEach(function (k) { const p = sc.IT[k].g.position, q = sc.IT[k].g.quaternion; if (![p.x, p.y, p.z, q.x, q.w].every(Number.isFinite)) g.ruins.add(k); });
  };
  g.corre = function (s) { for (let t = 0; t < s; t += 0.016) g.passo(0.016); };
  g.assenta = function () { let n = 0; while (an.isBusy() && n++ < 3000) g.passo(0.016); if (n >= 3000) g.ruins.add('animação sem fim'); };
  // segura o clique até a quantidade pedida
  g.despeja = function () {
    const s = r.session;
    for (let k = 0; s && s.active() && k < 4; k++) {
      s.hold(true);
      for (let n = 0; s.active() && n < 900; n++) {
        g.passo(0.016);
        const m = g.mostrador, a = m && (/mL/.test(m.t) ? [0, 18] : ALVO.filter(function (q) { return q[0].test(m.label); })[0]);
        if (a ? valor(m) >= a[1] && m.z !== '' : !m || m.z == null || m.k == null || m.z === 'ok') break;
      }
      s.hold(false); g.assenta(); g.corre(0.3);
    }
    g.assenta();
  };
  // pega uma peça e usa num alvo; devolve null ou o motivo da recusa
  g.usa = function (h, tg) {
    const it = sc.IT[h], nao = r.onPick ? r.onPick(it) : null;
    if (nao) return nao;
    if (r.lift) r.lift(it);
    const a = r.resolve(it, tg);
    if (!a || !a.go) return a ? a.msg || a.label : 'sem uso';
    a.go(); g.assenta(); g.despeja();
    return null;
  };
  return g;
}
module.exports = { RAIZ, sb, T, ctx, carrega, canvas, naTela, ok, jogo };
