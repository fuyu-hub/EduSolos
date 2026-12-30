// Monta um ensaio inteiro, com a casca, num DOM de mentira, e joga com mouse e teclado simulados.
//   const t = require('./tela')('amo');  t.mira('cap1'); t.clica(); t.segura(2); t.tecla('q')
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const base = require('./base'), sb = base.sb, T = base.T;

class Elemento {
  constructor(tag) {
    this.tagName = (tag || 'div').toUpperCase();
    this.ouvintes = {}; this.style = { setProperty: function () {} }; this.attrs = {}; this.achados = {};
    this.hidden = false; this.textContent = ''; this.value = ''; this.offsetWidth = 1;
    this.children = new Proxy([], { get: function (o, k) { if (typeof k === 'string' && /^\d+$/.test(k) && !o[k]) o[k] = new Elemento(); return o[k]; } });
    const c = new Set();
    this.classList = {
      add: function (x) { c.add(x); }, remove: function (x) { c.delete(x); }, contains: function (x) { return c.has(x); },
      toggle: function (x, v) { if (v === undefined ? !c.has(x) : v) c.add(x); else c.delete(x); }
    };
  }
  addEventListener(e, f) { (this.ouvintes[e] = this.ouvintes[e] || []).push(f); }
  removeEventListener(e, f) { this.ouvintes[e] = (this.ouvintes[e] || []).filter(function (x) { return x !== f; }); }
  dispara(e, o) { const ev = Object.assign({ target: this, preventDefault: function () {}, stopPropagation: function () {} }, o); (this.ouvintes[e] || []).slice().forEach(function (f) { f(ev); }); }
  appendChild(c) { this.children.push(c); c.parentNode = this; return c; }
  insertBefore(c) { return this.appendChild(c); }
  removeChild() {} remove() {} focus() {} blur() {} removeAttribute() {}
  closest() { return null; } contains() { return false; } querySelectorAll() { return []; }
  setAttribute(k, v) { this.attrs[k] = v; } getAttribute(k) { return this.attrs[k]; }
  // cada seletor devolve sempre o mesmo elemento; as janelas começam fechadas
  querySelector(s) {
    if (!this.achados[s]) { const e = new Elemento(/button/.test(s) ? 'button' : 'div'); e.hidden = /menu$|intro$|ens-cad$|ens-tw$|ens-res$|ens-info|ens-held|ens-focus$|ens-pula$|ens-cad-fim$/.test(s); this.achados[s] = e; }
    return this.achados[s];
  }
  getBoundingClientRect() { return { left: 0, top: 0, width: 1280, height: 720 }; }
  get firstChild() { return this._f || (this._f = new Elemento()); }
  get lastChild() { return this._l || (this._l = new Elemento()); }
}

module.exports = function (id) {
  const doc = new Elemento(), win = new Elemento(), cv = new Elemento('canvas');
  let agora = 0, fila = [], n = 0, quadro = null;
  doc.createElement = function (t) { return t === 'canvas' ? base.canvas() : new Elemento(t); };
  doc.createElementNS = function (ns, t) { return new Elemento(t); };
  doc.elementFromPoint = function () { return null; }; doc.body = new Elemento();
  function trava(q) { doc.pointerLockElement = q; doc.dispara('pointerlockchange'); }
  cv.requestPointerLock = function () { trava(cv); }; doc.exitPointerLock = function () { trava(null); };
  Object.assign(sb, {
    document: doc, devicePixelRatio: 1, navigator: {},
    addEventListener: win.addEventListener.bind(win), removeEventListener: win.removeEventListener.bind(win),
    requestAnimationFrame: function (f) { quadro = f; return 1; }, cancelAnimationFrame: function () { quadro = null; },
    setTimeout: function (f, ms) { fila.push([agora + (ms || 0), f, ++n]); return n; },
    clearTimeout: function (i) { fila = fila.filter(function (q) { return q[2] !== i; }); }
  });
  sb.EduSolosAssays.get(id).files.filter(function (f) { return base.naTela.test(f); }).forEach(base.carrega);
  const nada = function () {};
  const renderer = {
    domElement: cv, shadowMap: {}, outputEncoding: 0, toneMapping: 0, toneMappingExposure: 1, setSize: nada, setPixelRatio: nada, setClearColor: nada,
    getPixelRatio: function () { return 1; }, getClearColor: function (c) { return c; },
    render: function (cena) { cena.traverse(function (o) { if (o.isLight && o.shadow) o.shadow.needsUpdate = false; }); }
  };
  const e = sb.EduSolosAssays.create(id, { T: T, B: sb.buildLab, kit: base.ctx.K, bb: null, labOpt: {}, renderer: renderer, stage: new Elemento(), reduce: { matches: false } });
  const g = e._t, ui = g.hud.ui, t = { e: e, sb: sb, T: T, doc: doc, saiu: 0, IT: g.IT, ST: g.ST, sc: g.sc, r: g.rules, hud: g.hud, fps: g.fps, ok: base.ok, S: g.S, naMao: g.held, mao: g.hand, pega: g.grab, setOrder: g.setOrder, reset: g.reset, resultado: null };
  g.hud.showResult = function (r) { t.resultado = r; };
  // fim do ensaio: o caderno abre sozinho, e a conclusão só vem quando ele fecha
  t.fim = function () { t.corre(3); base.ok(t.hud.isCadOpen() && !t.resultado && !t.q('.ens-cad-fim').hidden, 'o caderno abre antes da conclusão'); t.tecla('c', 1); };
  t.q = function (s) { return ui.querySelector(s); };
  t.corre = function (s, stepMs) {
    const ms = stepMs || 16, st = ms / 1000;
    for (let k = 0; k < s; k += st) {
      agora += ms;
      fila.filter(function (q) { return q[0] <= agora; }).forEach(function (q) { fila = fila.filter(function (x) { return x !== q; }); q[1](); });
      const f = quadro; quadro = null; if (f) f(agora);
    }
  };
  t.aperta = function () { cv.dispara('pointerdown', { button: 0, clientX: 640, clientY: 360 }); };
  t.solta = function () { doc.dispara('pointerup', { button: 0 }); };
  t.clica = function (s) { t.aperta(); t.solta(); t.corre(s == null ? 1 : s); };
  t.direito = function () { cv.dispara('pointerdown', { button: 2, clientX: 0, clientY: 0 }); t.corre(0.6); };
  t.segura = function (s, cada) { t.aperta(); for (let k = 0; k < s; k += 0.016) { if (cada) cada(k); t.corre(0.016); } t.solta(); };
  t.tecla = function (k, s) { doc.dispara('keydown', { key: k }); doc.dispara('keyup', { key: k }); t.corre(s == null ? 1 : s); };
  t.move = function (dx, dy) { doc.dispara('mousemove', { movementX: dx, movementY: dy }); };   // mouse preso à tela: só o deslocamento
  t.cursor = function (x, y) { t.fps.state.cx = x; t.fps.state.cy = y; doc.dispara('mousemove', { movementX: 0, movementY: 0 }); };
  // olhar para um ponto da bancada ou para o meio de uma peça
  t.olha = function (x, y, z) { const lado = y > 200 && x < 120; t.fps.state.x = lado ? 150 : x; t.fps.state.y = lado ? y : y > 700 ? 805 : t.sc.CHAO && y > 110 ? y + 62 : 150; g.aim([x, y, z == null ? 90 : z]); t.corre(0.4); };
  t.mira = function (nome) { const o = t.IT[nome] || t.ST[nome]; t.sc.scene.updateMatrixWorld(true); const c = new T.Box3().setFromObject(o.g).getCenter(new T.Vector3()); t.olha(c.x, c.z, c.y); };
  t.usa = function (peca, alvo, s) { if (t.naMao() !== peca) t.pega(peca); t.corre(0.2); t.mira(alvo); t.clica(s == null ? 2 : s); };
  t.rotulo = function () { const p = t.q('.fps-prompt'); return p.hidden ? '' : p.textContent; };
  t.dica = function () { return t.q('.ens-hint p').textContent; };
  t.cv = cv;   // o canvas, para simular toques direto nele
  t.mostrador = function () { return t.q('.ens-dose').hidden ? '' : t.q('.ens-dose b').textContent + ' | ' + t.q('.ens-dose span').textContent; };
  t.noPonto = function () { return ['.ens-dose', '.ens-gauge'].some(function (s) { return !t.q(s).hidden && t.q(s).classList.contains('ok'); }); };
  t.pos = function (nome) { return t.sc.posOf(t.IT[nome]); };
  // onde está o holograma da peça encaixada, ou null
  t.holograma = function () {
    let h = null;
    t.sc.scene.traverse(function (o) {
      if (h || !o.isMesh || !o.material || o.material.opacity !== 0.36 || o.material.color.getHex() !== 0x34d399) return;
      for (let p = o; p; p = p.parent) if (!p.visible) return;
      for (h = o; h.parent !== t.sc.scene; h = h.parent);
    });
    return h && [h.position.x, h.position.z, h.position.y];
  };
  t.ouvintes = function () { return Object.keys(doc.ouvintes).filter(function (k) { return doc.ouvintes[k].length; }); };
  e.enter(function () { t.saiu++; }); t.corre(2);
  g.hud.menu(false); cv.requestPointerLock(); t.corre(0.1);
  return t;
};
