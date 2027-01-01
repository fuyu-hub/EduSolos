// Peças da sedimentação (ABNT NBR 7181:2025): proveta de 1.000 cm³, densímetro, banho, defloculante, proveta de 250 cm³ e bagueta.
// Tudo em centímetros, com a base em y = 0. As medidas aqui são as mesmas que as contas usam (DIM), para o que se vê bater com o que se lê.
(function (root) {
  'use strict';
  root.EduSolosModels = root.EduSolosModels || {};
  const SED = root.EduSolosModels.sedimentacao = {};
  // proveta: raio interno R, fundo da água Y0, traço de 1.000 cm³ a H1 acima do fundo, borda em TOPO
  // densímetro: altura do bulbo, da ponta ao começo da haste; a(L) = distância do traço L ao meio do bulbo
  const DIM = SED.DIM = { R: 2.975, RE: 3.25, Y0: 1.2, H1: 36, TOPO: 45, BULBO: 14, HASTE: 0.36, RB: 1.55, A0: 20, KA: 190, VA: 67, LMIN: 0.995, LMAX: 1.05 };
  SED.queda = function (L) { return DIM.A0 - DIM.KA * (L - 1); };
  const TEX = {};
  function canvasTex(T, k, w, h, pinta) {
    if (TEX[k] || typeof document === 'undefined') return TEX[k] || null;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); if (!c) return null; pinta(c, w, h);
    const t = TEX[k] = new T.CanvasTexture(cv); if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; t.anisotropy = 8; t.userData = { shared: true }; return t;
  }
  function mesh(T, g, geo, m, x, y, z) { const q = new T.Mesh(geo, m); q.position.set(x || 0, y || 0, z || 0); q.castShadow = true; q.receiveShadow = true; g.add(q); return q; }
  const _vidroCache = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  function vidro(T, op) {
    const k = String(op || 0.24);
    let bag = _vidroCache && _vidroCache.get(T);
    if (!bag) { bag = {}; if (_vidroCache) _vidroCache.set(T, bag); }
    if (!bag[k]) {
      const m = new T.MeshPhongMaterial({ color: 0xe2f2f8, transparent: true, opacity: op || 0.24, shininess: 170, specular: 0xffffff, depthWrite: false, side: T.DoubleSide });
      m.userData = { shared: true };
      bag[k] = m;
    }
    return bag[k];
  }
  function semSombra(m, ordem) { m.castShadow = false; m.renderOrder = ordem; return m; }
  function perfil(T, g, p, m, seg) { return mesh(T, g, new T.LatheGeometry(p.map(function (q) { return new T.Vector2(q[0], q[1]); }), seg || 40), m); }

  // ---- proveta de 1.000 cm³. opt: { solo (material do sedimento), cor (cor da suspensão), clara: só água }
  SED.proveta = function (d, g, opt) {   // parada: a suspensão numa cor só, sem o degradê, para a sala
    const T = d.T, o = opt || {}, D = DIM, vg = vidro(T), ve = vidro(T, 0.42);
    // pé sextavado de vidro grosso, parede com espessura, borda virada e bico
    semSombra(mesh(T, g, new T.CylinderGeometry(4.5, 4.9, 0.8, 6), ve, 0, 0.4, 0), 3);
    semSombra(perfil(T, g, [[4.1, 0.8], [3.5, 1.0], [D.RE + 0.06, 1.35], [D.RE, 1.9], [D.RE, D.TOPO - 0.9], [D.RE + 0.18, D.TOPO - 0.3], [D.RE + 0.42, D.TOPO], [D.R + 0.2, D.TOPO - 0.05], [D.R, D.TOPO - 0.9], [D.R, D.Y0], [0.01, D.Y0 - 0.1]], vg), 4);
    const bico = semSombra(mesh(T, g, new T.SphereGeometry(0.75, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), ve, D.RE + 0.25, D.TOPO, 0), 4); bico.scale.set(1.25, 0.8, 0.9);
    // graduação de 10 em 10 cm³ impressa no vidro
    const tx = canvasTex(T, 'grad1000', 256, 1536, function (c, w, h) {
      c.clearRect(0, 0, w, h); c.strokeStyle = c.fillStyle = '#16356b'; c.font = 'bold 34px sans-serif'; c.textBaseline = 'middle';
      for (let v = 50; v <= 1000; v += 10) { const y = h - 12 - v / 1000 * (h - 60), gde = v % 100 === 0, med = v % 50 === 0; c.lineWidth = v === 1000 ? 7 : gde ? 4 : 2.4; c.beginPath(); c.moveTo(40, y); c.lineTo(40 + (v === 1000 ? 190 : gde ? 84 : med ? 62 : 38), y); c.stroke(); if (gde) c.fillText(v === 1000 ? '' : String(v), 134, y); }
      c.font = 'bold 30px sans-serif'; c.fillText('1000 cm³', 70, 24);
    });
    if (tx) { const hs = D.H1 / (1 - 60 / 1536), m = semSombra(mesh(T, g, new T.CylinderGeometry(D.RE + 0.03, D.RE + 0.03, hs, 24, 1, true, -0.62, 1.24), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })), 6); m.position.y = D.Y0 - 12 / 1536 * hs + hs / 2; }
    // líquido: miolo translúcido e a suspensão em faixas, cada uma com a sua turbidez
    const agM = new T.MeshPhongMaterial({ color: 0xbfe2f2, transparent: true, opacity: 0.38, shininess: 150, specular: 0xffffff, depthWrite: false }), agua = semSombra(mesh(T, g, new T.CylinderGeometry(D.R - 0.03, D.R - 0.03, 1, 28), agM), 1);
    const suM = new T.MeshLambertMaterial({ color: o.cor || 0x9a6b48, vertexColors: true, transparent: true, depthWrite: false });
    let geo = null, n = 0, cor = null, susp = null;
    if (!o.parada) {
      const FX = 24; geo = new T.CylinderGeometry(D.R - 0.05, D.R - 0.05, 1, 28, FX, true); n = geo.attributes.position.count; cor = new Float32Array(n * 4).fill(1); geo.setAttribute('color', new T.BufferAttribute(cor, 4));
      susp = semSombra(mesh(T, g, geo, suM), 2);
    }
    const topM = new T.MeshPhongMaterial({ color: o.cor || 0x9a6b48, transparent: true, opacity: 0.9, shininess: 120, specular: 0x99aabb, depthWrite: false }), topo = semSombra(mesh(T, g, new T.CircleGeometry(D.R - 0.05, 28).rotateX(-Math.PI / 2), topM), 3);
    const men = semSombra(mesh(T, g, new T.TorusGeometry(D.R - 0.08, 0.07, 8, 32).rotateX(Math.PI / 2), new T.MeshPhongMaterial({ color: 0xe6f6ff, transparent: true, opacity: 0.6, shininess: 180, depthWrite: false })), 3);
    const sed = o.solo ? mesh(T, g, new T.CylinderGeometry(D.R - 0.04, D.R - 0.04, 1, 28), o.solo) : null; if (sed) sed.castShadow = false;
    const rolha = new T.Group(); g.add(rolha); mesh(T, rolha, new T.CylinderGeometry(3.15, 2.8, 2.6, 28), d.M.rubber || new T.MeshLambertMaterial({ color: 0x3a3f44 }), 0, D.TOPO + 0.35, 0); rolha.visible = false;
    let h = 0, conc = null;
    function pinta() { if (geo && cor) { const p = geo.attributes.position; for (let i = 0; i < n; i++) cor[i * 4 + 3] = conc ? Math.max(0, Math.min(1, conc((0.5 - p.getY(i)) * h))) : 0; geo.attributes.color.needsUpdate = true; } topM.opacity = conc ? 0.25 + 0.65 * Math.max(0, Math.min(1, conc(0.2))) : 0.2; }
    const api = {
      g: g, rolha: rolha, altura: function () { return h; },
      // nível em cm acima do fundo da água
      nivel: function (cm) { h = cm; const v = h > 0.05; [agua, susp, topo, men].forEach(function (m) { if (m) m.visible = v; }); if (!v) return; agua.scale.y = h; agua.position.y = D.Y0 + h / 2; if (susp) { susp.scale.y = h; susp.position.y = D.Y0 + h / 2; } topo.position.y = men.position.y = D.Y0 + h; pinta(); },
      // f(profundidade em cm) de 0 (clara) a 1 (barrenta); null é água limpa
      turva: function (f) { conc = f; topM.color.copy(f ? suM.color : agM.color); if (susp) susp.visible = !!f && h > 0.05; pinta(); },
      fundo: function (cm) { if (!sed) return; sed.visible = cm > 0.03; if (cm > 0.03) { sed.scale.y = cm; sed.position.y = D.Y0 + cm / 2; } }
    };
    if (o.parada) { topM.color.copy(suM.color); topM.opacity = 0.92; agM.color.copy(suM.color); agM.opacity = 0.86; }
    api.nivel(0); api.fundo(0); if (o.parada) { api.nivel(D.H1); if (susp) susp.visible = false; } return api;
  };

  // ---- densímetro de bulbo simétrico, graduado de 0,995 a 1,050. O traço L fica a queda(L) do meio do bulbo
  SED.densimetro = function (d, g) {
    const T = d.T, D = DIM, meio = D.BULBO / 2, alto = meio + D.A0 + D.KA * 0.005 + 2.6, vg = vidro(T, 0.5);
    semSombra(perfil(T, g, [[0.01, 0], [0.55, 0.12], [1.05, 0.7], [1.42, 1.9], [D.RB, 3.6], [D.RB, D.BULBO - 3.6], [1.42, D.BULBO - 1.9], [0.95, D.BULBO - 0.7], [0.5, D.BULBO - 0.12], [D.HASTE + 0.02, D.BULBO + 0.5], [D.HASTE, D.BULBO + 1.2], [D.HASTE, alto - 0.35], [0.2, alto - 0.05], [0.01, alto]], vg, 32), 3);
    // lastro de chumbo no fundo, preso por uma camada de cera
    const chumbo = d.MT && d.MT.phoShared ? d.MT.phoShared('#4a5056', 60) : new T.MeshPhongMaterial({ color: 0x4a5056, shininess: 60 }); const esf = new T.SphereGeometry(0.27, 8, 6);
    if (T.InstancedMesh) {
      const im = new T.InstancedMesh(esf, chumbo, 46), mx = new T.Matrix4();
      im.position.y = 1.7;
      for (let k = 0; k < 46; k++) { const y = 0.55 + (k / 46) * 2.3, r = Math.min(1.12, 0.28 + y * 0.42) * Math.sqrt(((k * 7) % 10) / 10), a = k * 2.4; mx.makeTranslation(Math.cos(a) * r, y - 1.7, Math.sin(a) * r); im.setMatrixAt(k, mx); }
      im.instanceMatrix.needsUpdate = true; im.castShadow = false; im.receiveShadow = true; g.add(im);
    } else {
      for (let k = 0; k < 46; k++) { const y = 0.55 + (k / 46) * 2.3, r = Math.min(1.12, 0.28 + y * 0.42) * Math.sqrt(((k * 7) % 10) / 10), a = k * 2.4; mesh(T, g, esf, chumbo, Math.cos(a) * r, y, Math.sin(a) * r).castShadow = false; }
    }
    mesh(T, g, new T.CylinderGeometry(1.36, 1.3, 0.35, 24), new T.MeshLambertMaterial({ color: 0xd8b06a }), 0, 3.15, 0).castShadow = false;
    // papel da escala dentro da haste
    const y1 = meio + SED.queda(D.LMIN), y0 = meio + SED.queda(D.LMAX), hs = y1 - y0 + 0.8;
    const tx = canvasTex(T, 'densi', 128, 2048, function (c, w, h) {
      c.fillStyle = '#fbfaf3'; c.fillRect(0, 0, w, h); c.strokeStyle = c.fillStyle = '#1b2430'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let i = 0; i <= 55; i++) { const L = D.LMIN + i / 1000, y = (y1 + 0.4 - (meio + SED.queda(L))) / hs * h, g5 = i % 5 === 0; c.lineWidth = g5 ? 5 : 2.5; c.beginPath(); c.moveTo(0, y); c.lineTo(g5 ? w : w * 0.42, y); c.stroke(); if (g5) { c.fillStyle = '#fbfaf3'; c.fillRect(34, y - 17, 62, 34); c.fillStyle = i === 5 ? '#b3261e' : '#1b2430'; c.font = 'bold 27px sans-serif'; c.fillText(L.toFixed(3).slice(2).replace(/^/, L < 1 ? '.' : ''), 65, y + 1); } }
    });
    const esc = mesh(T, g, new T.CylinderGeometry(D.HASTE - 0.05, D.HASTE - 0.05, hs, 20, 1, true), tx ? new T.MeshBasicMaterial({ map: tx }) : new T.MeshBasicMaterial({ color: 0xfbfaf3 }), 0, y1 + 0.4 - hs / 2, 0); esc.rotation.y = -Math.PI / 2; esc.castShadow = false; esc.name = 'escala';
    return { g: g, alto: alto };
  };

  // ---- banho com termostato, fundo o bastante para a água chegar ao traço das provetas. vagas em [x, z]
  SED.banho = function (d, g) {
    const T = d.T, M = d.M, W = 34, Pf = 17, H = 39.5, vg = vidro(T, 0.16), aco = M.steel, esc = M.plasticDark, caixa = function (w, h, p, m, x, y, z) { return mesh(T, g, new T.BoxGeometry(w, h, p), m, x, y, z); };
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) { mesh(T, g, new T.CylinderGeometry(1.1, 1.2, 0.8, 14), M.rubber || esc, s[0] * (W / 2 - 1.8), 0.4, s[1] * (Pf / 2 - 1.8)); });
    caixa(W + 0.8, 1.6, Pf + 0.8, aco, 0, 1.6, 0); [-1, 1].forEach(function (s) { semSombra(caixa(W, H - 2.4, 0.4, vg, 0, H / 2 + 1.2, s * (Pf / 2 - 0.2)), 5); semSombra(caixa(0.4, H - 2.4, Pf, vg, s * (W / 2 - 0.2), H / 2 + 1.2, 0), 5); });
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) { caixa(0.7, H - 2.2, 0.7, aco, s[0] * W / 2, H / 2 + 1.1, s[1] * Pf / 2); }); [-1, 1].forEach(function (s) { caixa(W + 0.8, 0.8, 0.8, aco, 0, H, s * Pf / 2); caixa(0.8, 0.8, Pf, aco, s * W / 2, H, 0); });
    const agua = semSombra(caixa(W - 0.9, H - 4.6, Pf - 0.9, new T.MeshPhongMaterial({ color: 0xa9d8ec, transparent: true, opacity: 0.2, shininess: 160, specular: 0xffffff, depthWrite: false }), 0, 2.4 + (H - 4.6) / 2, 0), 5);
    // resistência em U no fundo e controlador na lateral, com sonda
    const tubo = new T.CatmullRomCurve3([[-13, 4, -6.6], [12, 4, -6.6], [13.4, 4, 0], [12, 4, 6.6], [-13, 4, 6.6]].map(function (p) { return new T.Vector3(p[0], p[1] - 0.6, p[2]); })); mesh(T, g, new T.TubeGeometry(tubo, 48, 0.38, 10), new T.MeshPhongMaterial({ color: 0xb87a4b, shininess: 90 }));
    const cx = W / 2 + 4.4; caixa(7.6, 19, 13, M.paintGray || aco, cx, 10.3, 0); caixa(6.6, 11.6, 0.3, esc, cx, 12.4, 6.6);
    const tl = d.MT.plateTex(['24,0 °C'], { w: 192, h: 88, bg: '#0d151c', fg: '#5ef296', weight: 700 }); mesh(T, g, new T.PlaneGeometry(5.6, 2.6), new T.MeshBasicMaterial({ map: tl, toneMapped: false }), cx, 15.6, 6.78).castShadow = false;
    ['#2f7bff', '#e2552c', '#8a96a2'].forEach(function (c, i) { const b = mesh(T, g, new T.CylinderGeometry(0.62, 0.62, 0.4, 16), d.MT.lam(c), cx - 1.9 + i * 1.9, 9.6, 6.85); b.rotation.x = Math.PI / 2; });
    const sonda = new T.CatmullRomCurve3([[cx - 1.5, 19.8, 0], [cx - 1.8, 41.5, 0], [W / 2 - 1.6, 42.2, 0], [W / 2 - 2, 30, 0], [W / 2 - 2, 16, 0]].map(function (p) { return new T.Vector3(p[0], p[1], p[2]); })); mesh(T, g, new T.TubeGeometry(sonda, 40, 0.2, 8), M.chrome);
    return { g: g, agua: agua, vagas: [[-8, 0], [6.4, 0]], piso: 2.45, topo: H + 0.4 };
  };

  // ---- frasco âmbar com a solução de defloculante. tampa é um grupo à parte, para abrir
  SED.frasco = function (d, g) {
    const T = d.T, am = new T.MeshPhongMaterial({ color: 0x8a4b1c, transparent: true, opacity: 0.78, shininess: 120, specular: 0xffd9a0, side: T.DoubleSide });
    mesh(T, g, new T.CylinderGeometry(3.5, 3.5, 9.6, 30), new T.MeshPhongMaterial({ color: 0xe9f3f6, transparent: true, opacity: 0.5, shininess: 90 }), 0, 5.2, 0).castShadow = false;
    perfil(T, g, [[0.01, 0], [3.7, 0], [4, 0.4], [4, 12.2], [3.7, 13.6], [2.6, 15], [1.75, 15.8], [1.6, 16.4], [1.6, 18], [1.8, 18.1], [1.8, 18.5], [1.45, 18.5]], am, 36);
    const rt = d.MT.plateTex(['DEFLOCULANTE', 'Hexametafosfato de sódio', '45,7 g em 1.000 cm³', 'pH 8 a 9'], { w: 512, h: 300, bg: '#fbf8ee', fg: '#14213d', weight: 700 }); const r = mesh(T, g, new T.CylinderGeometry(4.04, 4.04, 7, 28, 1, true, -1, 2), new T.MeshLambertMaterial({ map: rt }), 0, 7, 0); r.castShadow = false;
    const tampa = new T.Group(); tampa.position.y = 17; g.add(tampa); mesh(T, tampa, new T.CylinderGeometry(1.95, 2, 2.2, 28), d.M.plasticDark, 0, 1.1, 0);
    const rGeo = new T.BoxGeometry(0.16, 1.9, 0.16);
    if (T.InstancedMesh) {
      const im = new T.InstancedMesh(rGeo, d.M.plasticDark, 20), mx = new T.Matrix4();
      im.position.y = 1.1;
      for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; mx.makeTranslation(Math.cos(a) * 2, 0, Math.sin(a) * 2); im.setMatrixAt(i, mx); }
      im.instanceMatrix.needsUpdate = true; im.castShadow = false; tampa.add(im);
    } else {
      for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; mesh(T, tampa, rGeo, d.M.plasticDark, Math.cos(a) * 2, 1.1, Math.sin(a) * 2).castShadow = false; }
    }
    return { g: g, tampa: tampa };
  };

  // ---- proveta de 250 cm³ (altura da água = volume / VCM)
  SED.VCM = 11.4;
  // vidro de toda proveta de 250 cm³ do laboratório: pé sextavado, parede com espessura, borda virada, bico e graduação.
  // o = { R (raio interno), H (borda), y0 (fundo da água), vcm (cm³ por cm de altura), pe: [raio em cima, embaixo, altura] }; traco(v) põe o traço vermelho em v
  SED.corpoProveta = function (d, g, o) {
    const T = d.T, R = o.R, H = o.H, y0 = o.y0, ve = vidro(T, 0.42), p = o.pe; semSombra(mesh(T, g, new T.CylinderGeometry(p[0], p[1], p[2], 6), ve, 0, p[2] / 2, 0), 3);
    semSombra(perfil(T, g, [[p[0] * 0.84, p[2]], [R + 0.24, y0 + 0.1], [R + 0.18, y0 + 0.6], [R + 0.18, H - 0.5], [R + 0.45, H], [R + 0.1, H - 0.05], [R, H - 0.6], [R, y0], [0.01, y0 - 0.1]], vidro(T), 36), 4);
    const bico = semSombra(mesh(T, g, new T.SphereGeometry(0.5, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), ve, R + 0.3, H, 0), 4); bico.scale.set(1.25, 0.8, 0.9);
    const tx = canvasTex(T, 'grad250', 192, 1024, function (c, w, h) { c.clearRect(0, 0, w, h); c.strokeStyle = c.fillStyle = '#16356b'; c.font = 'bold 34px sans-serif'; c.textBaseline = 'middle'; for (let v = 10; v <= 250; v += 5) { const y = h - 8 - v / 250 * (h - 60), g5 = v % 50 === 0; c.lineWidth = g5 ? 5 : 2.6; c.beginPath(); c.moveTo(24, y); c.lineTo(g5 ? 84 : v % 10 ? 48 : 62, y); c.stroke(); if (g5) c.fillText(String(v), 100, y); } c.font = 'bold 26px sans-serif'; c.fillText('cm³', 100, 22); });
    if (tx) { const hs = 250 / o.vcm / (1 - 60 / 1024), m = semSombra(mesh(T, g, new T.CylinderGeometry(R + 0.21, R + 0.21, hs, 20, 1, true, -0.7, 1.4), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })), 6); m.position.y = y0 - 8 / 1024 * hs + hs / 2; }
    const tr = semSombra(mesh(T, g, new T.CylinderGeometry(R + 0.225, R + 0.225, 0.14, 16, 1, true, -0.6, 0.85), new T.MeshBasicMaterial({ color: 0xd5332a, side: T.DoubleSide })), 7); tr.visible = false; tr.position.y = y0;
    return { traco: function (v) { tr.visible = v != null; if (v != null) tr.position.y = y0 + v / o.vcm; } };
  };
  SED.proveta250 = function (d, g) {
    const T = d.T, R = Math.sqrt(SED.VCM / Math.PI), H = 28, corpo = SED.corpoProveta(d, g, { R: R, H: H, y0: 1, vcm: SED.VCM, pe: [3.1, 3.4, 0.7] });
    const liq = semSombra(mesh(T, g, new T.CylinderGeometry(R - 0.03, R - 0.03, 1, 28), new T.MeshPhongMaterial({ color: 0xcfe7ea, transparent: true, opacity: 0.6, shininess: 140, specular: 0xffffff, depthWrite: false })), 1);
    function volume(v) { const h = v / SED.VCM; liq.visible = h > 0.05; liq.scale.y = Math.max(0.05, h); liq.position.y = 1 + h / 2; } volume(0);
    return { g: g, volume: volume, traco: corpo.traco, H: H };
  };

  // ---- bagueta de vidro, em pé, com as pontas arredondadas
  SED.bagueta = function (d, g) { const T = d.T, m = vidro(T, 0.62); semSombra(perfil(T, g, [[0.01, 0], [0.2, 0.06], [0.32, 0.25], [0.34, 0.6], [0.34, 21.4], [0.32, 21.75], [0.2, 21.94], [0.01, 22]], m, 16), 3); return { g: g }; };

  // ---- suporte de mesa que segura o termômetro em pé
  SED.suporteTermo = function (d, g) {
    const T = d.T, M = d.M; mesh(T, g, new T.CylinderGeometry(3.4, 3.7, 1, 30), M.paintGray || M.steel, 0, 0.5, 0); mesh(T, g, new T.CylinderGeometry(0.36, 0.36, 15, 14), M.chrome, -2.3, 8.4, 0); mesh(T, g, new T.BoxGeometry(2.4, 0.5, 0.7), M.steelDark, -1.3, 13.5, 0); const a = mesh(T, g, new T.TorusGeometry(0.75, 0.16, 10, 24), M.steelDark, 0.4, 13.5, 0); a.rotation.x = Math.PI / 2; return { g: g };
  };

  const C = root.EduSolosCatalog; if (!C) return;
  function dc(x) { return { T: x.T, M: x.M, MT: x.MT, P: x.P, K: x.K }; }
  function reg(id, nome, fn) { C.register(id, { name: nome, cat: 'Sedimentação (NBR 7181)', build: function (x) { const g = new x.T.Group(); fn(x, g); return { g: g }; } }); }
  reg('proveta_1000', 'Proveta de 1.000 cm³ com suspensão', function (x, g) { const p = SED.proveta(dc(x), g, { solo: x.MT.lam('#8a5a38') }); p.nivel(36); p.turva(function (z) { return 0.25 + 0.7 * Math.min(1, z / 20); }); p.fundo(1.6); });
  reg('densimetro', 'Densímetro de bulbo simétrico', function (x, g) { SED.densimetro(dc(x), g); });
  reg('banho_termostato', 'Banho com termostato', function (x, g) { SED.banho(dc(x), g); });
  reg('frasco_defloculante', 'Frasco de defloculante', function (x, g) { SED.frasco(dc(x), g); });
  reg('proveta_250', 'Proveta de 250 cm³', function (x, g) { SED.proveta250(dc(x), g).volume(125); });
  reg('bagueta', 'Bagueta de vidro', function (x, g) { SED.bagueta(dc(x), g); });
  reg('suporte_termometro', 'Suporte do termômetro', function (x, g) { SED.suporteTermo(dc(x), g); });
})(this);
