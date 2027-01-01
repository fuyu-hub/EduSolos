// Peças do ISC (CBR, ABNT NBR 9895:2025): disco espaçador, prato perfurado com haste, sobrecarga bipartida, relógio comparador com o
// suporte, o conjunto pronto para imergir, o tanque e a prensa automática. O molde, o colar, a base e o soquete vêm de compactacao.js.
// Centímetros, com a base em y = 0. c é o cilindro grande de engine/compactar.js: { R, H altura útil, disco, HC }.
(function (root) {
  'use strict';
  const MO = root.EduSolosModels = root.EduSolosModels || {}, CB = MO.cbr = {}, CO = MO.compactacao;
  // na ilha da sala, em cm a partir do canto da bancada (x ao longo dela, y a partir do fundo). O tanque fica no chão, ao lado
  CB.LUGAR = { prensa: [188, 43], escorre: [33, 46], tanque: [-41, 45] };
  function mesh(T, g, geo, m, x, y, z) { const q = new T.Mesh(geo, m); q.position.set(x || 0, y || 0, z || 0); q.castShadow = true; q.receiveShadow = true; g.add(q); return q; }
  function perfil(T, g, p, m, seg) { return mesh(T, g, new T.LatheGeometry(p.map(function (q) { return new T.Vector2(q[0], q[1]); }), seg || 48), m); }
  function cil(T, g, r, h, m, x, y, z, seg) { return mesh(T, g, new T.CylinderGeometry(r, r, h, seg || 28), m, x, y + h / 2, z); }
  function deitado(T, g, r, h, m, x, y, z, eixo, seg) { const q = mesh(T, g, new T.CylinderGeometry(r, r, h, seg || 24), m, x, y, z); if (eixo === 'x') q.rotation.z = Math.PI / 2; else q.rotation.x = Math.PI / 2; return q; }
  function caixa(T, g, w, h, p, m, x, y, z) { return mesh(T, g, new T.BoxGeometry(w, h, p), m, x, y + h / 2, z); }
  function aco(d) { return d.MT.stdShared({ color: '#a4acb1', roughness: 0.34, metalness: 0.68 }); }
  function galv(d) { return d.M.alum || d.MT.stdShared({ color: '#b2bbc3', roughness: 0.3, metalness: 0.84 }); }
  function latao(d) { return d.MT.stdShared({ color: '#b08d3e', roughness: 0.36, metalness: 0.7 }); }
  const AZUL = '#1f5f9e';
  // furos rasos, todos numa malha só
  function furos(T, g, l, r, y, m) {
    const N = 14, pos = [], nor = [], tri = []; l.forEach(function (p) { const b = pos.length / 3; pos.push(p[0], 0, p[1]); nor.push(0, 1, 0); for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2; pos.push(p[0] + Math.cos(a) * r, 0, p[1] + Math.sin(a) * r); nor.push(0, 1, 0); if (i < N) tri.push(b, b + i + 2, b + i + 1); } });
    const e = new T.BufferGeometry(); e.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); e.setAttribute('normal', new T.BufferAttribute(new Float32Array(nor), 3)); e.setAttribute('uv', new T.BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); e.setIndex(tri); const q = mesh(T, g, e, m, 0, y, 0); q.castShadow = false; return q;
  }
  function malhaFuros(R, passo, dentro) { const l = []; for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const x = (i + (j % 2 ? 0.5 : 0)) * passo, z = j * passo * 0.87, r = Math.hypot(x, z); if (r < R && r > dentro) l.push([x, z]); } return l; }
  CB.furos = furos; CB.malhaFuros = malhaFuros;
  function preto(d) { return d.MT.stdShared({ color: '#14181b', roughness: 0.9, metalness: 0 }); }

  // ---- disco espaçador, maciço, com o furo roscado do punho. folha: o papel-filtro em cima
  CB.espacador = function (d, g, c) {
    const T = d.T, R = c.R - 0.1, H = c.disco, m = aco(d); perfil(T, g, [[0, 0], [R - 0.12, 0], [R, 0.12], [R, 1.3], [R - 0.35, 1.45], [R - 0.35, 2], [R, 2.15], [R, H - 0.12], [R - 0.12, H], [0.62, H], [0.55, H - 0.1], [0.55, H - 1.6], [0, H - 1.6]], m, 64);
    const f = mesh(T, g, new T.CylinderGeometry(c.R - 0.05, c.R - 0.05, 0.05, 48), d.MT.lam('#f2efe6'), 0, H + 0.03, 0); f.visible = false; return { g: g, folha: f, H: H };
  };

  // ---- prato perfurado com a haste de expansão, ajustável pela porca. A haste passa da borda do molde
  CB.HASTE = 0.62 + 9.6;   // altura da ponta acima do solo
  CB.haste = function (d, g, o) {
    const T = d.T, m = latao(d), a = aco(d), R = 7.45; if (o && o.leve) { cil(T, g, R, 0.6, m, 0, 0, 0, 28); cil(T, g, 0.42, CB.HASTE - 0.6, a, 0, 0.6, 0, 8); return { g: g }; } perfil(T, g, [[0, 0], [R - 0.08, 0], [R, 0.08], [R, 0.52], [R - 0.08, 0.6], [0, 0.6]], m, 56); furos(T, g, malhaFuros(R - 0.5, 1.5, 1.6), 0.16, 0.606, preto(d));
    perfil(T, g, [[0, 0.6], [1.15, 0.6], [1.15, 1.1], [0.95, 1.4], [0.95, 3], [0.6, 3.2], [0.6, 4.2], [0, 4.2]], a, 28); const r = []; for (let i = 0; i <= 36; i++) r.push([i % 2 ? 0.36 : 0.42, 4.2 + i / 36 * 1.2]); r.push([0.75, 5.5]); r.push([0.75, CB.HASTE - 0.1]); r.push([0.65, CB.HASTE]); r.push([0, CB.HASTE]); perfil(T, g, r, a, 16); const p = cil(T, g, 0.95, 0.6, a, 0, 4.7, 0, 6); p.castShadow = false; return { g: g };
  };

  // ---- sobrecarga: um anel de 4.540 g partido em duas metades de 2.270 g. abre(k) afasta as metades para os lados
  CB.SOBRE = { h: 3.84, ri: 2.7, re: 7.45 };
  CB.sobrecarga = function (d, g, o) {
    const T = d.T, S = CB.SOBRE, m = d.MT.stdShared({ color: '#3f464b', roughness: 0.42, metalness: 0.55 }), ME = []; if (o && o.leve) { perfil(T, g, [[S.ri, 0], [S.re, 0], [S.re, S.h], [S.ri, S.h], [S.ri, 0]], m, 32); return { g: g, abre: function () {}, H: S.h }; }
    const s = new T.Shape(), f = 0.06, a0 = Math.asin(f / S.re), a1 = Math.asin(f / S.ri); s.absarc(0, 0, S.re - 0.1, a0, Math.PI - a0, false); s.absarc(0, 0, S.ri + 0.1, Math.PI - a1, a1, true); s.closePath(); const e = new T.ExtrudeGeometry(s, { depth: S.h - 0.2, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.1, bevelSegments: 2, curveSegments: 32 }); e.rotateX(-Math.PI / 2); e.translate(0, 0.1, 0);
    [0, 1].forEach(function (n) { const q = new T.Group(); g.add(q); mesh(T, q, e, m).rotation.y = n * Math.PI + Math.PI / 2; ME.push([q, n ? 1 : -1]); });
    // sobem até passar da borda do molde e só então abrem
    function abre(k) { const u = Math.min(1, k / 0.55), v = Math.max(0, (k - 0.55) / 0.45), sm = function (t) { return t * t * (3 - 2 * t); }; ME.forEach(function (p) { p[0].position.set(p[1] * 10 * sm(v), 9 * sm(u), 0); }); }
    abre(0); return { g: g, abre: abre, H: S.h, metades: ME.length };
  };

  // ---- relógio comparador (0,01 mm por divisão, 1 mm por volta) preso no suporte de três pernas curvas, que apoia na borda do molde.
  // y = 0 é a borda; ponta: altura da ponta da haste acima dela. le(mm) põe o ponteiro
  function mostradorTex(d) {
    return d.MT.draw ? d.MT.draw(256, 256, function (c) {
      c.fillStyle = '#f8f8f3'; c.fillRect(0, 0, 256, 256); c.translate(128, 128); c.strokeStyle = '#14213d'; c.fillStyle = '#14213d'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let i = 0; i < 100; i++) { const a = i / 100 * Math.PI * 2, g = i % 10 === 0, m = i % 5 === 0; c.lineWidth = g ? 3 : 1.4; c.beginPath(); c.moveTo(Math.sin(a) * 118, -Math.cos(a) * 118); c.lineTo(Math.sin(a) * (g ? 98 : m ? 104 : 109), -Math.cos(a) * (g ? 98 : m ? 104 : 109)); c.stroke(); if (g) { c.font = '700 20px Arial, sans-serif'; c.fillText(String(i), Math.sin(a) * 82, -Math.cos(a) * 82); } }
      c.lineWidth = 2; c.beginPath(); c.arc(0, 44, 21, 0, 6.3); c.stroke(); c.font = '600 13px Arial, sans-serif'; c.fillText('0,01 mm', 0, -38); c.translate(-128, -128);
    }) : null;
  }
  CB.relogio = function (d, g, c, o) {
    const T = d.T, m = galv(d), a = aco(d), R = c.R + 0.35, ponta = CB.HASTE - c.disco, YB = 8.2, leve = o && o.leve;
    // três pernas em arco, de barra chata, do anel do meio à borda do molde
    const NS = leve ? 7 : 14, w = 0.95, ep = 0.5; [Math.PI / 2, Math.PI / 2 + 2.094, Math.PI / 2 + 4.189].forEach(function (an) {
      const s = new T.Shape(), pt = function (r, h, i) { const u = i / NS * Math.PI / 2; return [1 + (r - 1) * Math.sin(u), h * Math.cos(u)]; }; for (let i = 0; i <= NS; i++) { const p = pt(R + 0.1, YB, i); if (i) s.lineTo(p[0], p[1]); else s.moveTo(p[0], p[1]); } s.lineTo(R + 0.1, 0); s.lineTo(R + 0.1 - ep, 0); for (let i = NS; i >= 0; i--) { const p = pt(R + 0.1 - ep, YB - ep, i); s.lineTo(p[0], p[1]); } s.closePath();
      const e = new T.ExtrudeGeometry(s, { depth: w * 2, bevelEnabled: !leve, bevelThickness: 0.08, bevelSize: 0.05, bevelOffset: -0.05, bevelSegments: 1 }); e.translate(0, 0, -w); const q = mesh(T, g, e, m); q.rotation.y = an; });
    // bucha com o parafuso de aperto, canhão, corpo e mostrador
    cil(T, g, 1.7, 1.5, m, 0, YB - 1, 0, 26); const pf = deitado(T, g, 0.32, 2, a, 1, YB - 0.2, 1.7, 'z', 12); pf.castShadow = false; [-1, 1].forEach(function (k) { const q = caixa(T, g, 0.9, 1.2, 0.25, a, 1 + k * 0.6, YB - 0.2, 2.8); q.rotation.z = -k * 0.5; q.castShadow = false; }); cil(T, g, 0.42, 4.2, a, 0, YB - 1.6, 0, 16); const YC = YB + 4.7, D = new T.Group(); D.position.set(0, YC, 0); g.add(D);
    const cx = mesh(T, D, new T.CylinderGeometry(2.85, 2.85, 1.5, leve ? 24 : 44), a); cx.rotation.x = Math.PI / 2; const aro = mesh(T, D, new T.TorusGeometry(2.78, 0.2, leve ? 6 : 10, leve ? 24 : 44), d.MT.stdShared({ color: '#2a2f33', roughness: 0.5, metalness: 0.4 }), 0, 0, 0.78); aro.castShadow = false;
    const tx = CB._face || (CB._face = mostradorTex(d)); if (tx) tx.userData.shared = true; const fc = mesh(T, D, new T.CircleGeometry(2.62, 40), tx ? (d.MT.lamShared ? d.MT.lamShared('#ffffff', tx) : new T.MeshLambertMaterial({ map: tx })) : d.MT.lam('#f8f8f3'), 0, 0, 0.79); fc.castShadow = false;
    const vm = d.MT.lam('#c0392b'), P1 = new T.Group(), P2 = new T.Group(); P1.position.z = 0.86; P2.position.set(0, -0.9, 0.82); D.add(P1); D.add(P2); [[P1, 0.12, 2.75, 0.85], [P2, 0.07, 0.4, 0.12]].forEach(function (p) { const n = mesh(T, p[0], new T.BoxGeometry(p[1], p[2], 0.03), vm, 0, p[3], 0); n.castShadow = false; }); const cu = mesh(T, P1, new T.CircleGeometry(0.24, 16), d.MT.lam('#14213d'), 0, 0, 0.03); cu.castShadow = false;
    const ap = new T.Group(); g.add(ap); cil(T, ap, 0.22, YC + 2.6 - ponta, a, 0, 0.25, 0, 12); mesh(T, ap, new T.SphereGeometry(0.3, 14, 10), a, 0, 0.3, 0); cil(T, ap, 0.45, 0.35, a, 0, YC + 3.3 - ponta, 0, 14); const ha = cil(T, ap, 0.2, 1.3, a, 0, YC + 2.4 - ponta, 0, 10); ha.castShadow = false;
    function le(mm) { ap.position.y = ponta + mm * 0.1; P1.rotation.z = -(mm % 1) * Math.PI * 2; P2.rotation.z = -mm / 10 * Math.PI * 2; }
    le(0); return { g: g, le: le, YC: YC, H: YC + 3.8 };
  };

  // ---- conjunto da expansão (o.leve: peça de fundo; o.abre: leve, mas com a haste e os discos inteiros, para desmontar): base perfurada, molde invertido com o solo, prato com haste, sobrecarga e relógio. mostra({ peça: sim/não });
  // incha(cm) sobe tudo o que está em cima do solo; alturas em CB.CJ
  CB.CJ = { solo: 0, borda: 0 };
  CB.conjunto = function (d, g, c, o) {
    const T = d.T, HM = c.H + c.disco, Y0 = CO.BASE_H - 0.06, leve = !!o.leve, b = CO.base(d, g, c, { furada: true, leve: leve }), M = {}; const cjSolo = Y0 + c.H; CB.CJ = { solo: cjSolo, borda: Y0 + HM, base: Y0 };
    const papel = mesh(T, g, new T.CylinderGeometry(c.R - 0.05, c.R - 0.05, 0.05, 44), d.MT.lam('#f2efe6'), 0, Y0 + 0.02, 0); M.papel = papel;
    const mv = new T.Group(); mv.position.y = Y0 + HM; mv.rotation.z = Math.PI; g.add(mv); const mo = CO.molde(d, mv, c, { solo: o.solo, leve: leve }); if (mo.solo) mo.solo(c.H, 'lisa', null); M.molde = mv;
    const so = mesh(T, g, new T.CylinderGeometry(c.R - 0.03, c.R - 0.03, 1, 44), o.solo, 0, 0, 0); function incha(h) { so.scale.y = Math.max(0.02, h + 0.02); so.position.y = cjSolo + h - so.scale.y / 2; hv.position.y = cjSolo + h; sv.position.y = cjSolo + h + (M.haste.visible ? 0.62 : 0); }
    const hv = new T.Group(); g.add(hv); CB.haste(d, hv, { leve: leve && !o.abre }); M.haste = hv; const sv = new T.Group(); g.add(sv); const sb = CB.sobrecarga(d, sv, { leve: leve && !o.abre }); M.sobre = sv; const rv = new T.Group(); rv.position.y = Y0 + HM; g.add(rv); const rl = CB.relogio(d, rv, c, { leve: leve }); M.relogio = rv;
    function mostra(q) { Object.keys(q).forEach(function (k) { M[k].visible = q[k]; }); so.visible = M.molde.visible; }
    if (o.n) { const pl = mesh(T, g, new T.CylinderGeometry(c.R + 0.8, c.R + 0.8, 3, 18, 1, true, -0.26, 0.52), new T.MeshLambertMaterial({ map: d.MT.plateTex(['CP ' + o.n], { w: 192, h: 128, bg: '#ffffff', fg: '#14213d', weight: 800 }) }), 0, Y0 + HM - 4.6, 0); pl.castShadow = false; M.placa = pl; }
    if (leve) mesh(T, g, new T.CylinderGeometry(c.R - 0.04, c.R - 0.04, 0.1, 28), o.solo, 0, cjSolo - 0.06, 0); incha(0); return { g: g, partes: M, mostra: mostra, porcas: b.porcas, incha: incha, relogio: rl, sobre: sb, mov: { haste: hv, sobre: sv, relogio: rv }, H: Y0 + HM };
  };

  // ---- tanque de imersão, azul, aberto em cima, com a grelha no fundo. vagas: 6 lugares [x, z]; piso: altura da grelha; agua: o nível
  CB.TANQUE = { W: 92, D: 62, H: 42, piso: 4.6, agua: 25.6, vagas: [[-29, 13.8], [0, 13.8], [29, 13.8], [-29, -13.8], [0, -13.8], [29, -13.8]] };
  CB.tanque = function (d, g) {
    const T = d.T, Q = CB.TANQUE, e = 1.6, m = d.MT.phoShared(AZUL, 40), din = d.MT.lamShared('#8fb6cf'), a = Q.W / 2, b = Q.D / 2, H = Q.H;
    [[0, -b + e / 2, Q.W, e], [0, b - e / 2, Q.W, e], [-a + e / 2, 0, e, Q.D - 2 * e], [a - e / 2, 0, e, Q.D - 2 * e]].forEach(function (p) { caixa(T, g, p[2], H - 1.5, p[3], m, p[0], 1.5, p[1]); }); caixa(T, g, Q.W, 1.5, Q.D, m, 0, 0, 0); caixa(T, g, Q.W - 2 * e, 0.3, Q.D - 2 * e, din, 0, 1.5, 0);
    // aba dobrada na boca e reforços na lateral
    [[0, -b, Q.W + 3, 3], [0, b, Q.W + 3, 3], [-a, 0, 3, Q.D + 3], [a, 0, 3, Q.D + 3]].forEach(function (p) { caixa(T, g, p[2], 1.2, p[3], m, p[0], H - 1.2, p[1]); }); [-1, 1].forEach(function (s) { [-23, 23].forEach(function (x) { caixa(T, g, 3, H - 3, 0.8, m, x, 1.5, s * (b + 0.3)); }); });
    // grelha de barras, registro de saída e a placa
    const gm = galv(d); for (let i = -7; i <= 7; i++) { const q = deitado(T, g, 0.5, Q.W - 2 * e, gm, 0, Q.piso - 0.5, i * 4, 'x', 6); q.castShadow = false; } [-30, 0, 30].forEach(function (x) { caixa(T, g, 1, 1.9, Q.D - 2 * e, gm, x, 1.8, 0).castShadow = false; });
    const la = latao(d); deitado(T, g, 1.1, 5, la, a - 12, 6, b + 2, 'z', 16); cil(T, g, 0.8, 2.6, la, a - 12, 6, b + 3, 14); caixa(T, g, 5, 0.6, 1, d.MT.lam('#c0392b'), a - 12, 8.6, b + 3);
    const pl = mesh(T, g, new T.PlaneGeometry(26, 6.5), new T.MeshLambertMaterial({ map: d.MT.plateTex(['IMERSÃO  96 h'], { w: 384, h: 96, bg: '#ffffff', fg: '#14213d', weight: 700 }) }), 0, H - 11, b + 0.05); pl.castShadow = false;
    const ag = mesh(T, g, new T.PlaneGeometry(Q.W - 2 * e, Q.D - 2 * e), d.MT.std({ color: '#7fb2c4', metalness: 0.1, roughness: 0.08, transparent: true, opacity: 0.42, depthWrite: false }), 0, Q.agua, 0); ag.rotation.x = -Math.PI / 2; ag.castShadow = false; ag.renderOrder = 2; ag.name = 'agua_tanque';
    return { g: g, agua: ag, balanca: function (t) { ag.position.y = Q.agua + 0.12 * Math.sin(t * 9) * Math.exp(-t * 1.6); } };
  };

  CB.OCUPA = { 1: 3, 2: 4, 4: 1, 5: 5 };   // a vaga de cada corpo de prova da equipe; a 0, na frente, é a do 3

  // ---- grelha de escorrer, com bandeja, para dois conjuntos deitados, com a boca um pouco para baixo. O conjunto apoia na beirada da base e na
  // boca do molde. deitado(c): { giro em x, y (de trás para a frente), z } da origem do conjunto, a partir do meio da grelha
  CB.ESCORRE = { topo: 2.6, vagas: [-14.8, 14.8] };
  CB.deitado = function (c) { const RB = CO.TIRANTE(c) + 2.8, b = CO.BASE_H, L = b - 0.06 + CO.ALTO(c), r = c.R + 0.75, q = Math.atan2(RB - r, L - b); return { giro: Math.PI / 2 + q, y: -L / 2 * Math.cos(q) + 1.5, z: L * Math.sin(q) + r * Math.cos(q) }; };
  CB.escorredor = function (d, g) { const T = d.T, m = galv(d); caixa(T, g, 61, 0.4, 34, m, 0, 0, 0); [[0, -16.7, 61, 0.6], [0, 16.7, 61, 0.6], [-30.2, 0, 0.6, 34], [30.2, 0, 0.6, 34]].forEach(function (p) { caixa(T, g, p[2], 2, p[3], m, p[0], 0, p[1]); }); for (let i = -7; i <= 7; i++) deitado(T, g, 0.3, 60, aco(d), 0, 2.3, i * 2.2, 'x', 8).castShadow = false; return { g: g }; };

  // ---- prensa automática, como a da foto de referência (sem marca): gabinete largo e baixo, com a saia, o painel claro inclinado e o tampo;
  // duas colunas à esquerda, travessa com o manípulo, célula de carga redonda, mola, pistão com o sensor de deslocamento verde ao lado, prato
  // dourado rente ao tampo e o indicador de três teclas em cima, à direita. Manivela, respiros e chave verde na saia.
  //   prato(h): sobe h cm; visor(carga N, mm, estado): pinta o indicador; gira(a): manivela; sensor(altura da borda do molde);
  //   botao('sobe' | 'desce' | 'corre' | ''): afunda a tecla; teclas: as malhas delas; curso(solo): quanto subir até o pistão tocar o solo
  CB.PRENSA = { topo: 36.2, ponta: 58.4, r: 2.48, W: 76, P: 40 };
  CB.prensa = function (d, g) {
    const T = d.T, Q = CB.PRENSA, W = Q.W, H = 33, az = d.MT.phoShared('#1c66b8', 50), pr = preto(d), a = aco(d), cr = d.M.chrome || a, ou = d.MT.stdShared({ color: '#a8924f', roughness: 0.34, metalness: 0.72 }), X = -16, Z0 = -3;
    // gabinete: rodapé recuado, saia reta e a frente que deita até o tampo
    caixa(T, g, W - 3, 3.4, 36.5, az, 0, 1, -0.6); [[-33, -15], [33, -15], [-33, 15], [33, 15]].forEach(function (p) { cil(T, g, 1.8, 1.1, pr, p[0], 0, p[1], 14); });
    const s = new T.Shape(); s.moveTo(-20, 4.2); s.lineTo(20, 4.2); s.lineTo(20, 17.4); s.lineTo(18.6, 18.4); s.lineTo(10.4, H); s.lineTo(-20, H); s.closePath(); const e = new T.ExtrudeGeometry(s, { depth: W - 0.6, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.3, bevelOffset: -0.3, bevelSegments: 2 }); e.rotateY(-Math.PI / 2); e.translate(W / 2 - 0.3, 0, 0); mesh(T, g, e, az);
    // painel claro com as linhas e o nome
    const inc = Math.atan2(8.2, H - 18.4), F = new T.Group(); F.position.set(0, (H + 18.4) / 2, 14.5); F.rotation.x = -inc; g.add(F); const px = d.MT.draw ? d.MT.draw(1024, 200, function (c, w, h) {
      c.fillStyle = '#dfe3e6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1d2f52'; c.lineWidth = 3; c.strokeRect(10, 10, w - 20, h - 20); [0, 11, 22].forEach(function (k) { c.beginPath(); c.moveTo(22, 124 + k); c.lineTo(180, 124 + k); c.bezierCurveTo(290, 124 + k, 270, 52 + k, 400, 52 + k); c.lineTo(w - 22, 52 + k); c.stroke(); }); c.beginPath(); c.moveTo(22, 164); c.lineTo(500, 164); c.moveTo(940, 164); c.lineTo(w - 22, 164); c.stroke();
      c.fillStyle = '#1b2430'; c.font = '700 36px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CBR - MARSHALL AUTOMÁTICA', 720, 160);
    }) : null;
    caixa(T, F, W - 3.4, 14.4, 0.25, d.MT.lamShared('#dfe3e6'), 0, -7.2, 0.35); const pn = mesh(T, F, new T.PlaneGeometry(W - 3.6, 14.2), px ? new T.MeshLambertMaterial({ map: px }) : d.MT.lam('#dfe3e6'), 0, 0, 0.5); pn.castShadow = false; [-35, -12, 12, 35].forEach(function (x) { [-6.5, 6.5].forEach(function (y) { const q = deitado(T, F, 0.32, 0.2, a, x, y, 0.56, 'z', 10); q.castShadow = false; }); });
    // saia: respiros dos dois lados, chave verde, cubo e manivela preta em T
    [[-30, 11], [17, 15]].forEach(function (p) { for (let i = 0; i < 9; i++) { const q = caixa(T, g, p[1], 0.35, 0.1, pr, p[0], 7 + i * 0.95, 20.05); q.castShadow = false; } });
    const cv = caixa(T, g, 3.4, 2, 0.5, pr, 31, 14, 20.1); cv.castShadow = false; const lv = caixa(T, g, 2.6, 1.4, 0.5, d.MT.lam('#1f9d55'), 31, 14.3, 20.35); lv.castShadow = false;
    deitado(T, g, 3.2, 1, pr, -8, 11, 20.4, 'z', 28); const mn = new T.Group(); mn.position.set(-8, 11, 21.6); g.add(mn); deitado(T, mn, 1.5, 3, pr, 0, 0, 0.6, 'z', 20); const br = mesh(T, mn, new T.CylinderGeometry(0.75, 0.75, 21, 14), pr, 0, 0, 1.6); br.name = 'braco'; mesh(T, mn, new T.SphereGeometry(1.15, 14, 10), pr, 0, -10.5, 1.6); deitado(T, mn, 1.1, 8.5, pr, 0, 10, 5.6, 'z', 18); mn.rotation.z = 1.0;
    // colunas, travessa, parafusos e manípulo de cinco pontas
    const HC = 50, YT = H + HC; [-1, 1].forEach(function (k) { cil(T, g, 2.5, 0.8, a, X + k * 17, H, Z0, 24); cil(T, g, 1.65, HC, ou, X + k * 17, H, Z0, 28); cil(T, g, 2, 0.5, a, X + k * 17, YT + 6.2, Z0, 24); cil(T, g, 1.9, 2.4, cr, X + k * 17, YT + 6.7, Z0, 6); }); caixa(T, g, 42.5, 6.2, 5.6, az, X, YT, Z0);
    cil(T, g, 1, 4, a, X, YT + 6.2, Z0, 18); cil(T, g, 1.9, 2.6, pr, X, YT + 9.4, Z0, 20); for (let i = 0; i < 5; i++) { const q = Math.PI * 2 * i / 5; mesh(T, g, new T.SphereGeometry(1.35, 14, 10), pr, X + Math.cos(q) * 2.7, YT + 10.8, Z0 + Math.sin(q) * 2.7).scale.y = 0.8; }
    // célula de carga: corpo redondo com faces planas em cima e embaixo, e a etiqueta
    const YC = YT - 6.1; cil(T, g, 1.5, 1.6, a, X, YT - 1.4, Z0, 20); const cl = new T.Shape(); for (let i = 0; i < 8; i++) { const q = Math.PI / 8 + i * Math.PI / 4, x = Math.cos(q) * 5.1, y = Math.sin(q) * 5.1; if (i) cl.lineTo(x, y); else cl.moveTo(x, y); } cl.closePath(); const ec = new T.ExtrudeGeometry(cl, { depth: 3.2, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.5, bevelOffset: -0.5, bevelSegments: 3 }); ec.translate(0, 0, -1.6); mesh(T, g, ec, d.MT.stdShared({ color: '#b9b4a6', roughness: 0.42, metalness: 0.45 }), X, YC, Z0);
    const et = mesh(T, g, new T.PlaneGeometry(5, 2.4), new T.MeshLambertMaterial({ map: d.MT.plateTex(['50 kN'], { w: 160, h: 76, bg: '#e9ecef', fg: '#1b2430', weight: 700 }) }), X, YC, Z0 + 2.16); et.castShadow = false;
    // porca, fuso com a mola e o pistão, com os dois ressaltos
    const YP = Q.ponta, YM = YP + 12.2; cil(T, g, 1.7, 1.5, a, X, YC - 6.2, Z0, 6); cil(T, g, 0.75, YC - 6 - YM, a, X, YM, Z0, 14); const mo = []; for (let i = 0; i <= 70; i++) { const q = i / 70 * Math.PI * 2 * 5; mo.push(new T.Vector3(Math.cos(q) * 1.25, i / 70 * (YC - 6.2 - YM), Math.sin(q) * 1.25)); } mesh(T, g, new T.TubeGeometry(new T.CatmullRomCurve3(mo), 90, 0.2, 6), pr, X, YM, Z0);
    perfil(T, g, [[0, 0], [Q.r - 0.06, 0], [Q.r, 0.06], [Q.r, 11], [Q.r + 0.55, 11], [Q.r + 0.55, 12], [Q.r + 0.45, 12.2], [0, 12.2]], cr, 44).position.set(X, YP, Z0);
    // braçadeira no pistão, alavanca preta e o sensor verde com a ponta na borda do molde
    perfil(T, g, [[Q.r, 0], [Q.r + 1, 0], [Q.r + 1, 1.3], [Q.r, 1.3]], a, 30).position.set(X, YP + 8.6, Z0); caixa(T, g, 4.6, 1.2, 1.4, a, X - 5.2, YP + 8.7, Z0); const al = deitado(T, g, 0.45, 4.4, pr, X + 5.2, YP + 9.2, Z0 + 1, 'x', 12); al.castShadow = false;
    const vd = d.MT.phoShared('#1f9e79', 50), sx = X - 8; caixa(T, g, 2.3, 5.4, 2.2, vd, sx, YP + 8.4, Z0); cil(T, g, 0.6, 2.2, a, sx - 0.4, YP + 13.8, Z0, 12); cil(T, g, 0.5, 3.4, pr, sx + 0.7, YP + 13.8, Z0, 12); const ss = new T.Group(); g.add(ss); const hs = cil(T, ss, 0.28, 8, cr, 0, 0.6, 0, 12); hs.castShadow = false; perfil(T, ss, [[0, 0], [0.25, 0.25], [0.55, 1.2], [0.55, 2.2], [0.28, 2.5], [0, 2.5]], cr, 14);
    const cabo = function (l) { const q = mesh(T, g, new T.TubeGeometry(new T.CatmullRomCurve3(l.map(function (p) { return new T.Vector3(p[0], p[1], p[2]); })), 40, 0.22, 7), pr); q.castShadow = false; }; cabo([[sx + 0.7, YP + 17, Z0], [sx - 1, YP + 20, Z0 + 1], [X - 14.4, YP + 13, Z0 + 1], [X - 15.2, H + 12, Z0 + 1.4], [X - 15.2, H + 0.4, Z0 + 1]]); cabo([[X - 5, YC + 1, Z0], [X - 9, YC + 1.4, Z0], [X - 15, YC - 6, Z0 + 1.2], [X - 15.4, H + 18, Z0 + 1.6]]);
    // prato dourado, no fuso que sai do tampo
    const pg = new T.Group(); g.add(pg); perfil(T, pg, [[0, -2.6], [11.6, -2.6], [12, -2.3], [12, -0.3], [11.7, 0], [0, 0]], ou, 64).position.set(X, Q.topo, Z0); [3, 5, 7, 9, 10.8].forEach(function (r) { const q = mesh(T, pg, new T.TorusGeometry(r, 0.04, 4, 60), d.MT.lamShared('#7d6a35'), X, Q.topo + 0.01, Z0); q.rotation.x = Math.PI / 2; q.castShadow = false; }); cil(T, pg, 4.2, 15, cr, X, Q.topo - 17.6, Z0, 32);
    // indicador: caixa bege com a frente inclinada, visor verde e três teclas
    const I = new T.Group(); I.position.set(24.5, H + 0.1, -4); g.add(I); const si = new T.Shape(); si.moveTo(-8, 0); si.lineTo(8, 0); si.lineTo(8, 1.2); si.lineTo(3.2, 15); si.lineTo(-8, 15); si.closePath(); const ei = new T.ExtrudeGeometry(si, { depth: 20.4, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.3, bevelOffset: -0.3, bevelSegments: 2 }); ei.rotateY(-Math.PI / 2); ei.translate(10.2, 0, 0); mesh(T, I, ei, d.MT.phoShared('#d8cdb0', 24));
    const FI = new T.Group(); FI.position.set(0, 8.1, 5.6); FI.rotation.x = -Math.atan2(4.8, 13.8); I.add(FI); const m1 = caixa(T, FI, 18, 12.4, 0.16, d.MT.lam('#1d4f94'), 0, -6.2, 0.02); m1.castShadow = false; const m2 = caixa(T, FI, 17.2, 11.6, 0.18, d.MT.lam('#e6e3d6'), 0, -5.8, 0.04); m2.castShadow = false; caixa(T, FI, 14.6, 5.4, 0.3, pr, 0, 0, 0.04).castShadow = false;
    let ctx = null, tex = null; if (d.MT.draw) { tex = d.MT.draw(512, 176, function () {}); const im = tex && tex.image; ctx = im && im.getContext ? im.getContext('2d') : null; } const vs = mesh(T, FI, new T.PlaneGeometry(13.6, 4.7), new T.MeshBasicMaterial(tex ? { map: tex, toneMapped: false } : { color: '#93b58c' }), 0, 2.7, 0.2); vs.castShadow = false; vs.name = 'visor_prensa';
    // as teclas: sobe, desce e corre (penetra). Cada uma tem uma folga invisível em volta, para a mira
    const TC = {}; [['sobe', '▲', -5.2], ['desce', '▼', 0], ['corre', '↵', 5.2]].forEach(function (q) { const k = new T.Group(); k.position.set(q[2], -3.6, 0.1); k.name = 'tecla_' + q[0]; FI.add(k); caixa(T, k, 3.4, 2.6, 0.5, d.MT.lam('#f6f4ea'), 0, -1.3, 0.2).castShadow = false; const p = mesh(T, k, new T.PlaneGeometry(2.6, 2.2), new T.MeshLambertMaterial({ map: d.MT.plateTex([q[1]], { w: 96, h: 80, bg: '#f6f4ea', fg: '#1d3f78', weight: 800 }) }), 0, 0, 0.47); p.castShadow = false; const f = mesh(T, k, new T.BoxGeometry(4.6, 4, 1), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), 0, 0, 0.4); f.castShadow = false; TC[q[0]] = k; });
    function linha(rot, v, un, y) { ctx.fillStyle = '#10251a'; ctx.textAlign = 'left'; ctx.font = '700 40px Arial, sans-serif'; ctx.fillText(rot, 18, y); ctx.textAlign = 'right'; ctx.font = '700 66px "Courier New", monospace'; ctx.fillText(v, 412, y); ctx.textAlign = 'left'; ctx.font = '700 40px Arial, sans-serif'; ctx.fillText(un, 424, y); }
    let k0 = ''; function visor(N, mm, est) { const t1 = String(Math.round(N)).replace(/\B(?=(\d{3})+$)/g, '.'), t2 = mm.toFixed(2).replace('.', ','), k = t1 + t2 + est; if (k === k0 || !ctx) return; k0 = k; ctx.fillStyle = est === 'leitura' ? '#c6e58f' : '#9cc08d'; ctx.fillRect(0, 0, 512, 176); linha('CARGA', t1, 'N', 74); linha('PENETR.', t2, 'mm', 152); tex.needsUpdate = true; }
    function prato(h) { pg.position.y = h; } function sensor(borda) { ss.position.set(sx - 0.4, Math.max(YP + 2.2, borda == null ? 0 : borda), Z0); } visor(0, 0, ''); prato(0); sensor(null);
    return { g: g, prato: prato, visor: visor, gira: function (x) { mn.rotation.z = 1.0 + x; }, sensor: sensor, teclas: TC, botao: function (b) { Object.keys(TC).forEach(function (k) { TC[k].position.z = k === b ? -0.18 : 0.1; }); }, eixo: [X, Z0], tela: [24.5, H + 11.5, 3], curso: function (solo) { return Q.ponta - Q.topo - solo; } };
  };

  const C = root.EduSolosCatalog; if (!C) return;
  const GR = { R: 7.62, H: 11.43, HC: 5, disco: 6.35, nome: 'ISC', vol: '2.085 cm³' };
  function dc(x) { return { T: x.T, M: x.M, MT: x.MT, P: x.P, K: x.K }; }
  function reg(id, nome, fn) { C.register(id, { name: nome, cat: 'ISC / CBR (NBR 9895)', build: function (x) { const g = new x.T.Group(); fn(dc(x), g, x.MT.lam('#7a5236')); return { g: g }; } }); }
  reg('prensa_cbr', 'Prensa CBR / Marshall automática', function (d, g) { CB.prensa(d, g); });
  reg('tanque_imersao', 'Tanque de imersão', function (d, g) { CB.tanque(d, g); });
  reg('conjunto_expansao', 'Corpo de prova pronto para a expansão', function (d, g, s) { const q = CB.conjunto(d, g, GR, { solo: s, n: 3 }); q.porcas(1); q.relogio.le(1.2); });
  reg('disco_espacador', 'Disco espaçador', function (d, g) { CB.espacador(d, g, GR); });
  reg('prato_haste', 'Prato perfurado com haste', function (d, g) { CB.haste(d, g); });
  reg('sobrecarga_cbr', 'Sobrecarga em anel bipartido', function (d, g) { CB.sobrecarga(d, g); });
  reg('relogio_expansao', 'Relógio comparador no suporte', function (d, g) { CB.relogio(d, g, GR).le(1.2); });
  reg('escorredor', 'Grelha de escorrer', function (d, g) { CB.escorredor(d, g); });
  reg('molde_grande', 'Molde cilíndrico grande', function (d, g, s) { CO.molde(d, g, GR, { solo: s }).solo(11.43, 'batida', []); });
  reg('soquete_grande', 'Soquete de 4,5 kg com guia', function (d, g) { CO.soquete(d, g, { r: 2.54, queda: 45.7, LT: 57 }).peso(0); });
})(this);
