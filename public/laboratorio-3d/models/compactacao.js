// Peças da compactação (ABNT NBR 7182:2025), paramétricas: o ensaio 8 usa o cilindro e o soquete pequenos; o CBR, os grandes.
// Centímetros, com a base em y = 0. cil = { R raio interno, H altura útil, HC altura do colar }; soq = { r raio, queda, LT tubo }.
(function (root) {
  'use strict';
  root.EduSolosModels = root.EduSolosModels || {};
  const CO = root.EduSolosModels.compactacao = {}, BASE_H = 1.1; CO.BASE_H = BASE_H;
  function mesh(T, g, geo, m, x, y, z) { const q = new T.Mesh(geo, m); q.position.set(x || 0, y || 0, z || 0); q.castShadow = true; q.receiveShadow = true; g.add(q); return q; }
  function perfil(T, g, p, m, seg) { return mesh(T, g, new T.LatheGeometry(p.map(function (q) { return new T.Vector2(q[0], q[1]); }), seg || 56), m); }
  function cil(T, g, r, h, m, x, y, z, seg, r2) { return mesh(T, g, new T.CylinderGeometry(r2 == null ? r : r2, r, h, seg || 28), m, x, y + h / 2, z); }
  // ruído suave e repetível, para o solo e a fratura
  function ruido(x, y, z) { return Math.sin(x * 1.7 + 0.3) * Math.cos(y * 2.1 - z * 1.3) * 0.5 + Math.sin(x * 4.1 + z * 3.3) * Math.cos(y * 3.7 + 1.1) * 0.3 + Math.sin(x * 9.3 - y * 7.1 + z * 8.7) * 0.2; }
  function galv(d) { return d.MT.stdShared({ color: '#8d959a', roughness: 0.46, metalness: 0.6 }); }
  // orelha soldada na parede, com o rasgo do tirante aberto para um lado só: girando, ela sai dos tirantes. x é a distância do eixo da peça ao tirante
  function orelha(T, g, m, r0, x, y, h, lado) {
    const s = new T.Shape(), a = x - r0, L = a + 1.7, w = 1.2, f = 0.52; s.moveTo(-0.35, -w); s.lineTo(L, -w); s.lineTo(L, w); s.lineTo(a + f, w); s.lineTo(a + f, 0); s.absarc(a, 0, f, 0, Math.PI, true); s.lineTo(a - f, w); s.lineTo(-0.35, w); s.lineTo(-0.35, -w);
    const geo = new T.ExtrudeGeometry(s, { depth: h - 0.12, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2, curveSegments: 16 }); geo.rotateX(-Math.PI / 2); const q = mesh(T, g, geo, m, lado * r0, y + 0.06, 0); if (lado < 0) q.rotation.y = Math.PI;
    [-1, 1].forEach(function (k) { mesh(T, g, new T.SphereGeometry(0.34, 10, 8), m, lado * (r0 + 0.05), y + h / 2, k * w); }); return q;   // cordão de solda
  }
  CO.TIRANTE = function (c) { return c.R + 0.75 + 2.3; };   // distância do eixo aos tirantes

  // altura das orelhas: a do molde fica no alto dele, a do colar no meio (OH: espessura)
  const OH = 0.95; function altM(c) { return c.H * 0.66; } function altC(c) { return c.HC * 0.4; }
  // ---- prato-base redondo com dois tirantes roscados e quatro porcas borboleta, duas para o molde e duas para o colar.
  // porcas(k): 0, soltas em cima do prato; 1, apertadas sobre as orelhas
  CO.base = function (d, g, c) {
    const T = d.T, m = galv(d), X = CO.TIRANTE(c), RB = X + 2.8, alt = c.H + altC(c) + OH + 3, P = []; perfil(T, g, [[0, 0], [RB - 0.12, 0], [RB, 0.12], [RB, BASE_H - 0.12], [RB - 0.12, BASE_H], [c.R + 0.83, BASE_H], [c.R + 0.8, BASE_H - 0.14], [0, BASE_H - 0.14]], m, 72);
    const prata = d.MT.stdShared({ color: '#a9b0b4', roughness: 0.4, metalness: 0.65 }); [-1, 1].forEach(function (s) {
      const rosca = []; for (let i = 0; i <= 110; i++) rosca.push(new T.Vector2(i % 2 ? 0.36 : 0.42, i / 110 * alt)); mesh(T, g, new T.LatheGeometry(rosca, 14), m, s * X, BASE_H - 0.1, 0);
      [altM(c), c.H + altC(c)].forEach(function (y, i) {
        const b = new T.Group(); g.add(b); perfil(T, b, [[0.44, 0], [0.85, 0], [0.8, 0.5], [0.62, 0.95], [0.44, 0.95], [0.44, 0]], prata, 20); [-1, 1].forEach(function (k) { const as = new T.Shape(); as.moveTo(0.4, 0.1); as.quadraticCurveTo(1.2, 0.3, 1.7, 1.2); as.quadraticCurveTo(2.0, 2.0, 1.45, 1.95); as.quadraticCurveTo(0.8, 1.6, 0.4, 0.85); const e = new T.ExtrudeGeometry(as, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2 }); const q = mesh(T, b, e, prata, 0, 0, -0.11); if (k < 0) q.rotation.y = Math.PI; });
        P.push({ b: b, s: s, i: i, y: BASE_H + y + OH });
      });
    });
    function porcas(k) { P.forEach(function (p) {
      // as de baixo entram primeiro e saem por último
      const q = Math.max(0, Math.min(1, k * 1.35 - p.i * 0.35)), u = Math.min(1, q / 0.55), v = Math.max(0, (q - 0.55) / 0.45), topo = BASE_H + alt + 0.4, x0 = p.s * 2.7, z0 = p.i ? -8.1 : 8.1; p.b.position.set(x0 + (p.s * X - x0) * u, BASE_H + (topo - BASE_H) * Math.sin(u * Math.PI / 2) * (1 - v) + (p.y - BASE_H) * v, z0 * (1 - u)); p.b.rotation.y = v * 14;
    }); }
    porcas(0); return { g: g, porcas: porcas, alto: alt };
  };

  // ---- solo dentro do cilindro: uma coluna com a face de cima solta, batida ou riscada
  function colunaSolo(d, g, R, mat) {
    const T = d.T, NR = 14, NA = 44, geo = new T.BufferGeometry(), pos = [], tri = [], corpo = mesh(T, g, new T.CylinderGeometry(R - 0.02, R - 0.02, 1, 48, 1, true), mat);
    for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { const a = j / NA * Math.PI * 2, r = i / NR * (R - 0.02); pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); if (i < NR && j < NA) { const k = i * (NA + 1) + j, n = k + NA + 1; tri.push(k, k + 1, n, k + 1, n + 1, n); } }
    const fundo = mesh(T, g, new T.CircleGeometry(R - 0.02, 44).rotateX(Math.PI / 2), mat, 0, 0.02, 0); geo.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); geo.setIndex(tri); const topo = mesh(T, g, geo, mat), P = geo.attributes.position; let k0 = '';
    return function (h, est, batidas) {
      corpo.visible = topo.visible = fundo.visible = h > 0.05; if (h <= 0.05) return; corpo.scale.y = h; corpo.position.y = h / 2; topo.position.y = h; const k = est + (batidas ? batidas.length : 0); if (k === k0) return; k0 = k;
      for (let i = 0; i < P.count; i++) {
        const x = P.getX(i), z = P.getZ(i), r = Math.hypot(x, z) / R; let y = est === 'solta' ? 0.55 * (1 - r * r) + 0.28 * ruido(x * 1.3, z * 1.3, 2) : 0.05 * ruido(x * 2, z * 2, 5);
        if (batidas && est !== 'solta') { let n = 0; batidas.slice(-9).forEach(function (b) { const q = Math.hypot(x - b[0], z - b[1]); if (q < b[2]) n++; }); y -= 0.05 * n - 0.1; }
        if (est === 'riscada') y -= 0.3 * Math.max(0, Math.abs(Math.sin((x + z * 0.35) * 2.3)) * 1.5 - 1) + 0.3 * Math.max(0, Math.abs(Math.sin((z - x * 0.35) * 2.3)) * 1.5 - 1); P.setY(i, y * Math.min(1, (1 - r) * 9));
      }
      P.needsUpdate = true; geo.computeVertexNormals();
    };
  }
  // parede reta, com as quinas quebradas
  function parede(T, g, R, H, m) { return perfil(T, g, [[R + 0.05, 0], [R + 0.69, 0], [R + 0.75, 0.06], [R + 0.75, H - 0.06], [R + 0.69, H], [R + 0.05, H], [R, H - 0.05], [R, 0.05], [R + 0.05, 0]], m, 72); }
  // ---- molde cilíndrico reto, que assenta no rebaixo do prato, com as orelhas no alto. solo(h, estado, batidas): coluna de solo, medida do fundo
  // folha: o papel-filtro grudado embaixo. sobra(k): o solo que passa da face de baixo, de 1 a 0, visto com o molde virado
  CO.molde = function (d, g, c, opt) {
    const T = d.T, R = c.R, H = c.H, m = galv(d); parede(T, g, R, H, m); [-1, 1].forEach(function (s) { orelha(T, g, m, R + 0.75, CO.TIRANTE(c), altM(c), OH, s); });
    const tx = d.MT.plateTex([c.nome || 'PROCTOR', c.vol || '1.000 cm³'], { w: 256, h: 128, bg: '#c4ccd1', fg: '#39434b', weight: 700 }); const pl = mesh(T, g, new T.CylinderGeometry(R + 0.78, R + 0.78, 2.4, 18, 1, true, -0.27, 0.54), new T.MeshLambertMaterial({ map: tx }), 0, H * 0.36, 0); pl.castShadow = false;
    const pa = mesh(T, g, new T.CylinderGeometry(R - 0.04, R - 0.04, 0.05, 44), d.MT.lam('#efe9da'), 0, 0.0, 0); pa.visible = false; const sg = new T.CylinderGeometry(R - 0.1, R - 0.35, 0.34, 48, 1), sq = mesh(T, g, sg, opt.solo, 0, -0.17, 0); function sobra(k) { sq.visible = k > 0.02; sq.scale.y = Math.max(0.02, k); sq.position.y = -0.17 * Math.max(0.02, k); }
    sobra(0); return { g: g, solo: colunaSolo(d, g, R, opt.solo), folha: pa, sobra: sobra };
  };
  // ---- cilindro complementar (colar), reto, do mesmo diâmetro do molde
  CO.colar = function (d, g, c) { const m = galv(d); parede(d.T, g, c.R, c.HC, m); [-1, 1].forEach(function (s) { orelha(d.T, g, m, c.R + 0.75, CO.TIRANTE(c), altC(c), OH, s); }); return { g: g }; };

  // ---- soquete com tubo-guia. O tubo apoia no solo (y = 0); peso(h) levanta o soquete h centímetros
  CO.soquete = function (d, g, s) {
    const T = d.T, m = galv(d), pol = d.MT.stdShared({ color: '#a3abb0', roughness: 0.3, metalness: 0.7 }), E = s.r + 0.12, F = s.r + 0.34, LT = s.LT, furo = new T.MeshBasicMaterial({ color: 0x14181b });
    perfil(T, g, [[E, 0], [F + 0.04, 0], [F + 0.1, 0.1], [F + 0.1, 1.1], [F + 0.12, 1.25], [F, 1.35], [F, LT - 1.4], [F + 0.12, LT - 1.3], [F + 0.22, LT - 1.15], [F + 0.22, LT], [0.95, LT], [0.95, LT - 0.6], [E, LT - 0.6], [E, 0]], m, 44);
    [3.4, LT - 3.4].forEach(function (y) { for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.5, q = mesh(T, g, new T.CylinderGeometry(0.46, 0.46, 0.12, 16), furo, Math.cos(a) * F, y, Math.sin(a) * F); q.rotation.set(Math.PI / 2, 0, -a + Math.PI / 2, 'YXZ'); q.rotation.y = -a + Math.PI / 2; q.castShadow = false; } });
    const p = new T.Group(); g.add(p); perfil(T, p, [[0, 0], [s.r - 0.12, 0], [s.r, 0.14], [s.r, 8.6], [s.r - 0.3, 8.9], [0.95, 9.1], [0.8, 9.5], [0.8, LT + 3.2], [0, LT + 3.2]], pol, 36);
    perfil(T, p, [[0, LT + 2.6], [1.1, LT + 2.7], [1.7, LT + 3.3], [1.95, LT + 4.2], [1.75, LT + 5.1], [1.15, LT + 5.7], [0, LT + 5.9]], d.MT.phoShared('#1b1f23', 70), 28);
    return { g: g, peso: function (h) { p.position.y = h; }, alto: LT + 6 };
  };

  // ---- régua biselada de 30 cm, deitada, com o fio para -z
  CO.regua = function (d, g) { const T = d.T, s = new T.Shape(); s.moveTo(-2, 0); s.lineTo(1.6, 0); s.lineTo(1.6, 0.55); s.lineTo(-0.6, 0.55); s.lineTo(-2, 0.06); const e = new T.ExtrudeGeometry(s, { depth: 30, bevelEnabled: false }); e.translate(0, 0, -15); e.rotateY(-Math.PI / 2); mesh(T, g, e, d.MT.stdShared({ color: '#9ca4a9', roughness: 0.34, metalness: 0.65 })); return { g: g }; };

  // ---- extrator: macaco hidráulico num pórtico de dois montantes, com um anel em cima e dois tirantes articulados na beirada dele.
  // O molde fica sobre o êmbolo, que é da largura do solo; o prato de trava (CO.trava) segura o molde, e o solo sai pelo furo dele.
  //   pistao(h) sobe o êmbolo; alavanca(k) de 0 (embaixo) a 1 (em cima); tirantes(k): 0 caídos para fora, 1 em pé com as borboletas apertadas
  const XT = { topo: 22.7, anel: 22, tir: 11.4, prato: 1.75 }; CO.XT = XT;
  function borboleta(T, g, m) {   // com a arruela embaixo
    const b = new T.Group(); g.add(b); perfil(T, b, [[0.62, 0], [1.25, 0], [1.25, 0.18], [0.95, 0.2], [0.9, 0.9], [0.74, 1.5], [0.62, 1.5], [0.62, 0]], m, 28); [-1, 1].forEach(function (k) { const s = new T.Shape(); s.moveTo(0.6, 0.35); s.quadraticCurveTo(1.35, 0.7, 1.75, 1.7); s.quadraticCurveTo(2.2, 2.75, 1.65, 2.8); s.quadraticCurveTo(0.95, 2.7, 0.6, 1.35); const q = mesh(T, b, new T.ExtrudeGeometry(s, { depth: 0.26, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 3, curveSegments: 14 }), m, 0, 0, -0.13); if (k < 0) q.rotation.y = Math.PI; }); return b;
  }
  function bloco(T, g, w, h, p, r, m, x, y, z) { const a = w / 2 - r, b = p / 2 - r, s = new T.Shape(); s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2); s.closePath(); const e = new T.ExtrudeGeometry(s, { depth: h - 0.16, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelOffset: -0.08, bevelSegments: 2, curveSegments: 6 }); e.rotateX(-Math.PI / 2); return mesh(T, g, e, m, x, y + 0.08, z); }
  function solda(T, g, m, x, y, z, w, eixo) { for (let i = 0; i < 6; i++) { const q = mesh(T, g, new T.SphereGeometry(0.24, 8, 6), m, x + (eixo === 'x' ? (i / 5 - 0.5) * w : 0), y, z + (eixo === 'z' ? (i / 5 - 0.5) * w : 0)); q.scale.set(1.1, 0.7, 1.1); q.castShadow = false; } }
  // disco com furo e dois rasgos abertos na beirada, em ±x
  function anelRasgado(T, re, ri, fundo, larg, h, bisel) {
    const s = new T.Shape(), b = Math.asin(larg / 2 / re), n = 40; [0, 1].forEach(function (l) { const a0 = l * Math.PI + b, a1 = (l + 1) * Math.PI - b, sx = l ? -1 : 1; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, x = Math.cos(a) * re, y = Math.sin(a) * re; if (!l && !i) s.moveTo(x, y); else s.lineTo(x, y); } for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; s.lineTo(-sx * (fundo + larg / 2 - Math.sin(a) * larg / 2), sx * Math.cos(a) * larg / 2); } }); s.closePath();
    const f = new T.Path(); f.absarc(0, 0, ri, 0, Math.PI * 2, true); s.holes.push(f); const e = new T.ExtrudeGeometry(s, { depth: h - 2 * bisel, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel, bevelOffset: -bisel, bevelSegments: 2, curveSegments: 56 }); e.rotateX(-Math.PI / 2); e.translate(0, bisel, 0); return e;
  }
  CO.extrator = function (d, g, c) {
    const T = d.T, az = d.MT.phoShared('#1d5a96', 70), pr = d.MT.stdShared({ color: '#2a2d30', roughness: 0.5, metalness: 0.4 }), ouro = d.MT.stdShared({ color: '#8f7434', roughness: 0.42, metalness: 0.6 }), prata = d.MT.stdShared({ color: '#a9b0b4', roughness: 0.36, metalness: 0.65 }), TO = XT.topo, YA = XT.anel, X = XT.tir, RD = c.R - 0.12;
    // chapa de base, com furos, e a cantoneira que segura o tranco da alavanca
    bloco(T, g, 24, 1, 18, 0.5, az, 0, 0, 0); [[-10.6, -7.6], [10.6, -7.6], [-10.6, 7.6], [10.6, 7.6]].forEach(function (p) { const f = cil(T, g, 0.42, 0.04, pr, p[0], 1, p[1], 16); f.castShadow = false; }); bloco(T, g, 4.4, 0.5, 21, 0.15, az, 9.4, 0, 17.5); bloco(T, g, 0.5, 3.4, 21, 0.12, az, 11.6, 0, 17.5); solda(T, g, az, 9.4, 1, 9.05, 3.6, 'x');
    // montantes e anel
    [-1, 1].forEach(function (s) { bloco(T, g, 2, YA - 2.1, 3, 0.45, az, s * 8.9, 0.95, 0); solda(T, g, az, s * 8.9, 1.1, 1.6, 2, 'x'); solda(T, g, az, s * 8.9, YA - 1.3, 1.6, 2, 'x'); });
    mesh(T, g, anelRasgado(T, 12.3, 8.1, 10.3, 1.7, 1.2, 0.12), az, 0, YA - 1.2, 0);
    // corpo do macaco: pé, garrafa, ombro, gaxeta sextavada
    perfil(T, g, [[0, 1], [5.5, 1], [5.6, 1.15], [5.6, 1.9], [5.3, 2.15], [4.6, 2.35], [4.45, 2.7], [4.45, 3.3], [4.32, 3.4], [4.32, 3.6], [4.45, 3.7], [4.45, 10.2], [4.3, 11], [3.9, 11.6], [3.5, 11.85], [3.4, 12], [3.4, 12.6], [3.2, 12.75], [0, 12.75]], az, 56); cil(T, g, 2.75, 1.15, az, 0, 12.7, 0, 6); perfil(T, g, [[2.1, 13.8], [2.3, 13.8], [2.3, 14.15], [2.1, 14.15]], pr, 36);
    // válvula de alívio, na frente do pé
    const vl = cil(T, g, 0.55, 1.7, pr, 0, 0, 0, 6); vl.rotation.z = -Math.PI / 2; vl.position.set(6.1, 2.1, 3); 
    // bomba lateral com o soquete da alavanca
    cil(T, g, 1.35, 9.5, az, 0, 2, 5.5, 28); perfil(T, g, [[1.35, 11.5], [1.5, 11.6], [1.5, 12.3], [0.7, 12.5]], az, 28).position.z = 5.5; const hs = cil(T, g, 0.55, 3, prata, 0, 11.8, 5.5, 18); [-1, 1].forEach(function (s) { bloco(T, g, 0.4, 5.6, 1.7, 0.1, az, s * 1.15, 10.6, 4.4); });
    const al = new T.Group(); al.position.set(0, 15.2, 4.4); g.add(al); const px = cil(T, al, 0.32, 3.1, prata, 0, 0, 0, 14); px.rotation.z = Math.PI / 2; px.position.set(0, 0, 0); const tb = perfil(T, al, [[0.95, 0], [1.3, 0], [1.3, 7.2], [1.18, 7.3], [0.95, 7.3], [0.95, 0]], az, 28); tb.rotation.x = Math.PI / 2; tb.position.z = -0.8;
    const cv = new T.CatmullRomCurve3([[0, 0, 0.6], [0, 0, 8], [0, 0, 15], [0, 0.35, 18.4], [0, 1.0, 21], [0, 1.8, 27]].map(function (p) { return new T.Vector3(p[0], p[1], p[2]); })); mesh(T, al, new T.TubeGeometry(cv, 60, 0.86, 18), pr); const pn = mesh(T, al, new T.SphereGeometry(0.98, 20, 14), pr, 0, 1.8, 27); pn.scale.z = 0.6; const pu = new T.CatmullRomCurve3([[0, 1.05, 21.2], [0, 1.42, 24], [0, 1.76, 26.7]].map(function (p) { return new T.Vector3(p[0], p[1], p[2]); })); mesh(T, al, new T.TubeGeometry(pu, 16, 1.02, 18), d.M.plasticDark || pr);
    // êmbolo: haste, camisa intermediária e o disco que empurra o solo
    const em = new T.Group(), ca = new T.Group(); g.add(em); g.add(ca); cil(T, ca, 2.05, 11, d.M.chrome || prata, 0, 3, 0, 36); cil(T, em, 1.72, 19.4, az, 0, 0, 0, 36); perfil(T, em, [[0, 18], [2.1, 18], [2.1, 19.6], [1.95, 19.75], [1.95, 20.1], [RD - 0.5, 20.75], [RD, 21], [RD, 21.6], [RD - 0.08, 21.7], [0, 21.7]], az, 56);
    // tirantes articulados: garfo soldado no anel, olhal, rosca e borboleta
    const TR = []; [-1, 1].forEach(function (s) {
      [-1, 1].forEach(function (k) { const h = new T.Shape(); h.moveTo(-1.05, 0); h.lineTo(1.05, 0); h.lineTo(1.05, 1.2); h.absarc(0, 1.2, 1.05, 0, Math.PI); h.lineTo(-1.05, 0); const q = mesh(T, g, new T.ExtrudeGeometry(h, { depth: 0.44, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2 }), az, s * X, YA, k * 1.25 - 0.22); q.castShadow = true; solda(T, g, az, s * (X - 0.1), YA + 0.05, k * 1.6, 1.8, 'x'); const pi = mesh(T, g, new T.SphereGeometry(0.5, 16, 10), ouro, s * X, YA + 1.2, k * 1.62); pi.scale.z = 0.6; });
      const pv = cil(T, g, 0.34, 3, ouro, 0, 0, 0, 14); pv.rotation.x = Math.PI / 2; pv.position.set(s * X, YA + 1.2, 0); const t = new T.Group(); t.position.set(s * X, YA + 1.2, 0); g.add(t); const ol = cil(T, t, 0.8, 1.2, ouro, 0, 0, 0, 24); ol.rotation.x = Math.PI / 2; ol.position.set(0, 0, 0); perfil(T, t, [[0, 0.3], [0.72, 0.3], [0.66, 1.4], [0.55, 1.8], [0, 1.8]], ouro, 20); const L = 22, r = []; for (let i = 0; i <= 150; i++) r.push(new T.Vector2(i % 2 ? 0.46 : 0.55, 1.7 + i / 150 * (L - 1.7))); r.push(new T.Vector2(0.4, L + 0.1)); r.push(new T.Vector2(0, L + 0.1)); mesh(T, t, new T.LatheGeometry(r, 16), ouro); TR.push({ t: t, b: borboleta(T, t, prata), s: s });
    });
    // em pé, a borboleta desce até o prato de trava, que fica em cima do molde
    const YP = TO + c.H + XT.prato - (YA + 1.2) - 0.7; function lerp(a, b, u) { return a + (b - a) * u; } function sm(u) { return u * u * (3 - 2 * u); }
    function tirantes(k) { TR.forEach(function (p) { const u = sm(Math.min(1, k / 0.55)), v = sm(Math.max(0, (k - 0.55) / 0.45)); p.t.rotation.z = -p.s * (Math.PI - 0.62) * (1 - u); p.b.position.y = lerp(lerp(13, YP + 5, u), YP, v); p.b.rotation.y = v * 14; }); }
    function pistao(h) { em.position.y = TO - 21.7 + h; ca.position.y = h * 0.55; } function alavanca(k) { al.rotation.x = -lerp(0.03, 0.56, k); hs.position.y = 11.6 + 0.9 * k + 1.5; } pistao(0); alavanca(0); tirantes(0);
    return { g: g, topo: TO, curso: c.H + XT.prato + 0.45, pistao: pistao, alavanca: alavanca, tirantes: tirantes };
  };
  // ---- prato de trava: disco de aço com o cubo mais alto, furo por onde o solo passa e dois rasgos para os tirantes. Apoia na borda do molde
  CO.trava = function (d, g, c) {
    const T = d.T, m = galv(d), R = c.R + 0.12; mesh(T, g, anelRasgado(T, 12.9, c.R + 1.9, 10.75, 1.5, 1.05, 0.14), m); perfil(T, g, [[R, 0], [c.R + 2.05, 0], [c.R + 2.05, 1.03], [c.R + 1.75, 1.2], [c.R + 0.85, XT.prato - 0.06], [c.R + 0.7, XT.prato], [R + 0.06, XT.prato], [R, XT.prato - 0.06], [R, 0]], m, 72); return { g: g };
  };

  // ---- corpo de prova: duas metades com a fratura irregular no meio. abre(k) afasta as metades
  CO.corpo = function (d, g, c, opt) {
    const T = d.T, R = c.R - 0.02, H = c.H, ME = [], mt = opt.solo, um = mesh(T, g, new T.CylinderGeometry(R, R, H, 56, 10), mt, 0, H / 2, 0); mt.side = T.DoubleSide; [-1, 1].forEach(function (s) {
      const NA = 26, NH = 26, NX = 12, pos = [], tri = [], fr = function (z, y) { return 0.42 * ruido(z * 0.9, y * 0.8, 3) + 0.14 * ruido(z * 3.1, y * 2.7, 7); }, pele = function (fn, nu, nv, vira) { const b = pos.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = fn(i / nu, j / nv); pos.push(q[0], q[1], q[2]); if (i < nu && j < nv) { const k = b + i * (nv + 1) + j, n = k + nv + 1; if (vira) tri.push(k, n, k + 1, k + 1, n, n + 1); else tri.push(k, k + 1, n, k + 1, n + 1, n); } } };
      const some = function (u) { return 1 - Math.pow(Math.abs(u * 2 - 1), 8); };   // a fratura morre na beirada, para casar com a lateral
      pele(function (u, v) { const a = -Math.PI / 2 + u * Math.PI, y = v * H, q = R + 0.05 * ruido(a * 4, y * 1.4, 1) * Math.sin(u * Math.PI); return [s * Math.cos(a) * q, y, Math.sin(a) * q]; }, NA, NH, s > 0);
      pele(function (u, v) { const z = (u * 2 - 1) * R, y = v * H; return [fr(z, y) * some(u), y, z]; }, NX * 2, NH, s < 0);
      [0, 1].forEach(function (t) { pele(function (u, v) { const z = (u * 2 - 1) * R, x = Math.sqrt(Math.max(0, R * R - z * z)) * v; return [s * x + fr(z, t * H) * (1 - v) * some(u), t * H, z]; }, NX * 2, 8, (s > 0) !== !!t); });
      const e = new T.BufferGeometry(); e.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); e.setIndex(tri); e.computeVertexNormals(); const q = new T.Group(); g.add(q); const mm = mesh(T, q, e, mt); mm.name = 'metade'; ME.push(q);
    });
    // aberto, as metades deitam com a fratura para cima
    function abre(k) { um.visible = k < 0.02; ME.forEach(function (q, i) { const s = i ? 1 : -1; q.position.set(s * 0.7 * k, R * k, 0); q.rotation.z = -s * Math.PI / 2 * k; q.visible = !um.visible; }); }
    abre(0); return { g: g, abre: abre };
  };

  // ---- bandeja de 60 × 42 cm, com o solo num relevo só. solo(massa g, torrões 0..1, giro, campo); campo = { alt(x, z), cor(x, z, T.Color) }
  // muda o relevo e pinta cada ponto (o material precisa de vertexColors). altura(massa): solo no meio da bandeja
  CO.bandeja = function (d, g, opt) {
    const T = d.T, W = 60, P = 42, H = 6, m = galv(d), s = new T.Shape(), r = 3, a = W / 2, b = P / 2; const ret = function (o, x, y, q) { o.moveTo(-x + q, -y); o.lineTo(x - q, -y); o.quadraticCurveTo(x, -y, x, -y + q); o.lineTo(x, y - q); o.quadraticCurveTo(x, y, x - q, y); o.lineTo(-x + q, y); o.quadraticCurveTo(-x, y, -x, y - q); o.lineTo(-x, -y + q); o.quadraticCurveTo(-x, -y, -x + q, -y); };
    ret(s, a, b, r); const fd = new T.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false, curveSegments: 10 }); fd.rotateX(-Math.PI / 2); mesh(T, g, fd, m, 0, 0.05, 0); const pr = new T.Shape(); ret(pr, a, b, r); const fu = new T.Path(); ret(fu, a - 0.28, b - 0.28, r - 0.25); pr.holes.push(fu); const pa = new T.ExtrudeGeometry(pr, { depth: H - 0.3, bevelEnabled: false, curveSegments: 10 }); pa.rotateX(-Math.PI / 2); mesh(T, g, pa, m, 0, 0.3, 0);
    const bd = []; for (let i = 0; i <= 4; i++) { const q = i * Math.PI / 2; bd.push([[a - r, -b], [a, b - r], [-a + r, b], [-a, -b + r], [a - r, -b]][i]); void q; } const cv = new T.CurvePath(), v = function (x, z) { return new T.Vector3(x, H, z); }; [[[-a + r, -b], [a - r, -b]], [[a, -b + r], [a, b - r]], [[a - r, b], [-a + r, b]], [[-a, b - r], [-a, -b + r]]].forEach(function (q, i) { cv.add(new T.LineCurve3(v(q[0][0], q[0][1]), v(q[1][0], q[1][1]))); const k = [[a, -b], [a, b], [-a, b], [-a, -b]][i], f = [[a, -b + r], [a - r, b], [-a, b - r], [-a + r, -b]][i]; cv.add(new T.QuadraticBezierCurve3(v(q[1][0], q[1][1]), v(k[0], k[1]), v(f[0], f[1]))); }); mesh(T, g, new T.TubeGeometry(cv, 120, 0.34, 8, true), m);
    [-1, 1].forEach(function (k) { const h = new T.CatmullRomCurve3([[k * (a + 0.1), 4.4, -5], [k * (a + 2.4), 4.7, -4.4], [k * (a + 2.6), 4.8, 0], [k * (a + 2.4), 4.7, 4.4], [k * (a + 0.1), 4.4, 5]].map(function (q) { return new T.Vector3(q[0], q[1], q[2]); })); mesh(T, g, new T.TubeGeometry(h, 30, 0.42, 10), m); });
    const NX = 64, NZ = 44, geo = new T.PlaneGeometry(W - 1.2, P - 1.2, NX, NZ); geo.rotateX(-Math.PI / 2); const so = mesh(T, g, geo, opt.solo), Q = geo.attributes.position; const CR = new T.BufferAttribute(new Float32Array(Q.count * 3), 3), tc = new T.Color(), HM = 1.55 / 1.1 / (W * P); geo.setAttribute('color', CR); for (let i = 0; i < CR.array.length; i++) CR.array[i] = 1; so.name = 'solo_bandeja'; let k0 = '';
    return { g: g, H: H, altura: function (m) { return 0.42 + m * HM * 1.2; }, solo: function (massa, torrao, giro, campo) {
      const k = [Math.round(massa / 15), torrao.toFixed(2), (giro || 0).toFixed(2)].join(); if (k === k0 && !campo) return; k0 = k; so.visible = massa > 20; const hm = massa * HM, gi = giro || 0;
      for (let i = 0; i < Q.count; i++) { const x = Q.getX(i), z = Q.getZ(i), u = Math.min(1, Math.abs(x) / (a - 0.8)), w = Math.min(1, Math.abs(z) / (b - 0.8)), borda = (1 - Math.pow(u, 4)) * (1 - Math.pow(w, 4)); let y = hm * (0.25 + 0.95 * borda) + 0.22 * ruido(x * 0.8 + gi, z * 0.8 - gi, 4) * borda; if (torrao > 0) { const cx = Math.round((x + 1.2 * Math.sin(z)) / 3.6), cz = Math.round(z / 3.6), t = Math.abs(Math.sin(cx * 12.9 + cz * 78.2) * 43758.5) % 1, q = Math.hypot(x + 1.2 * Math.sin(z) - cx * 3.6, z - cz * 3.6); if (t < 0.55) y += torrao * borda * Math.max(0, 1.5 + t - q * q * 0.75); } if (campo) { y += campo.alt(x, z) * borda; campo.cor(x, z, tc); CR.setXYZ(i, tc.r, tc.g, tc.b); } Q.setY(i, Math.max(0.4, Math.min(H - 0.3, 0.42 + y))); }
      CR.needsUpdate = !!campo;
      Q.needsUpdate = true; geo.computeVertexNormals();
    } };
  };

  // ---- base rígida de concreto, com quinas chanfradas
  CO.concreto = function (d, g, L, H) { const T = d.T, h = L / 2, q = 1.6, s = new T.Shape(); s.moveTo(-h + q, -h); s.lineTo(h - q, -h); s.lineTo(h, -h + q); s.lineTo(h, h - q); s.lineTo(h - q, h); s.lineTo(-h + q, h); s.lineTo(-h, h - q); s.lineTo(-h, -h + q); const e = new T.ExtrudeGeometry(s, { depth: H - 1.6, bevelEnabled: true, bevelThickness: 0.8, bevelSize: 0.8, bevelOffset: -0.8, bevelSegments: 1 }); e.rotateX(-Math.PI / 2); mesh(T, g, e, d.MT.lamShared('#a5a39c'), 0, 0.8, 0); return { g: g }; };

  const C = root.EduSolosCatalog; if (!C) return;
  const PEQ = { R: 5, H: 12.73, HC: 5 }, SQ = { r: 2.5, queda: 30.5, LT: 41 };
  function dc(x) { return { T: x.T, M: x.M, MT: x.MT, P: x.P, K: x.K }; }
  function reg(id, nome, fn) { C.register(id, { name: nome, cat: 'Compactação (NBR 7182)', build: function (x) { const g = new x.T.Group(); fn(dc(x), g, x.MT.lam('#a9714a')); return { g: g }; } }); }
  reg('molde_compactacao', 'Molde cilíndrico com solo', function (d, g, s) { CO.molde(d, g, PEQ, { solo: s }).solo(11.8, 'riscada'); });
  reg('colar_compactacao', 'Cilindro complementar (colar)', function (d, g) { CO.colar(d, g, PEQ); });
  reg('base_compactacao', 'Prato-base com tirantes', function (d, g) { CO.base(d, g, PEQ); });
  reg('soquete_pequeno', 'Soquete de 2,5 kg com guia', function (d, g) { CO.soquete(d, g, SQ).peso(9); });
  reg('regua_biselada', 'Régua biselada', function (d, g) { CO.regua(d, g); });
  reg('extrator_hidraulico', 'Extrator de corpo de prova', function (d, g) { CO.extrator(d, g, PEQ); });
  reg('trava_extrator', 'Prato de trava do extrator', function (d, g) { CO.trava(d, g, PEQ); });
  reg('corpo_prova', 'Corpo de prova aberto ao meio', function (d, g, s) { CO.corpo(d, g, PEQ, { solo: s }).abre(1); });
  reg('bandeja_compactacao', 'Bandeja de 60 cm com solo', function (d, g, s) { CO.bandeja(d, g, { solo: s }).solo(3000, 0.6, 0); });
})(this);
