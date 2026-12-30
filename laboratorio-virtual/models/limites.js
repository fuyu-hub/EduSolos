// Peças dos limites de liquidez e de plasticidade (EduSolosModels.limites), pelas figuras da NBR 6459:2025:
//   casagrande         base, suporte, excêntrico e manivela, ou motor com botão e contador
//   conchaCasagrande   concha de latão presa ao aparelho pelo pino, com o solo e a ranhura
//   cinzel, capsulaPorcelana, placaVidro, gabarito, rolinho, bandejaCapsulas, dessecadorGabinete
// As medidas são as da norma, em cm, aumentadas por ESC para se verem bem na bancada.
(function (root) {
  'use strict';
  const MNS = (root.EduSolosModels = root.EduSolosModels || {}), LIM = (MNS.limites = MNS.limites || {});
  const ESC = LIM.ESC = 1.3;
  const R = 5.4, FUNDO = 2.7, ESP = 0.2, BOCA = Math.sqrt(R * R - (R - FUNDO) * (R - FUNDO));   // concha: raio, profundidade e espessura
  // no aparelho (escala 1): altura da base com os pés, onde a concha encosta e onde ela articula
  const BASE = 5.6, TOQUE = 2.2, PINO = [6.2, -3.0];

  function mesh(T, p, geo, m, x, y, z) { const o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; }
  function caixa(T, p, w, h, d, m, x, y, z) { return mesh(T, p, new T.BoxGeometry(w, h, d), m, x, y, z); }
  function eixo(T, p, r, l, m, x, y, z, dir) { const o = mesh(T, p, new T.CylinderGeometry(r, r, l, 18), m, x, y, z); if (dir === 'x') o.rotation.z = Math.PI / 2; else if (dir === 'z') o.rotation.x = Math.PI / 2; return o; }
  // peça fina: a mira acerta numa versão mais grossa dela, que não aparece
  function miraFacil(T, m, geo) {
    const alvo = new T.Mesh(geo, m.material);
    m.raycast = function (rc, hits) { const n = hits.length; alvo.matrixWorld.copy(m.matrixWorld); alvo.raycast(rc, hits); for (let i = n; i < hits.length; i++) hits[i].object = m; };
  }
  function extrude(T, pts, alt, bis) {
    const s = new T.Shape(); pts.forEach(function (q, i) { if (i) s.lineTo(q[0], q[1]); else s.moveTo(q[0], q[1]); }); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: alt, bevelEnabled: !!bis, bevelThickness: bis || 0, bevelSize: bis || 0, bevelSegments: 2 }); g.rotateX(-Math.PI / 2);
    return g;
  }

  // ---- aparelho. A frente (concha) fica para +z e a manivela à esquerda, como na figura 1
  // devolve { g, manivela(giro), concha(u) -> { pos, rot }, conta(n), luz(liga) }; u: 0 apoiada, 1 a 10 mm da base
  LIM.casagrande = function (d, g, opt) {
    const T = d.T, M = d.M, MT = d.MT, o = opt || {}, w = new T.Group(); w.scale.setScalar(o.scale || ESC); g.add(w);
    const ebonite = MT.phoShared('#1c2023', 70, '#5a646c'), latao = M.brass, aco = M.steel, preto = M.plasticDark;
    [[-5.1, -6.3], [5.1, -6.3], [-5.1, 6.3], [5.1, 6.3]].forEach(function (q) { mesh(T, w, new T.CylinderGeometry(0.65, 0.55, 0.6, 16), M.foot, q[0], 0.3, q[1]); });
    caixa(T, w, 12.5, 5, 15, ebonite, 0, 3.1, 0);
    mesh(T, w, extrude(T, [[-6.1, -7.35], [6.1, -7.35], [6.1, 7.35], [-6.1, 7.35]], 0.04, 0.05), MT.phoShared('#272d31', 90, '#7d8890'), 0, BASE - 0.06, 0);
    // suporte: duas colunas, a barra de cima com os dois parafusos de ajuste e o parafuso da altura de queda
    [-2.1, 2.1].forEach(function (x) { caixa(T, w, 0.7, 6.1, 3.0, latao, x, BASE + 3.05, -5.2); });
    caixa(T, w, 5.4, 0.7, 4.4, latao, 0, BASE + 6.35, -4.8);
    [-1.5, 1.5].forEach(function (x) { mesh(T, w, new T.CylinderGeometry(0.55, 0.55, 0.45, 16), aco, x, BASE + 6.9, -4.9); caixa(T, w, 0.86, 0.1, 0.14, preto, x, BASE + 7.12, -4.9).castShadow = false; });
    eixo(T, w, 0.42, 1.4, aco, 0, BASE + 6.4, -7.4, 'z'); eixo(T, w, 0.7, 0.4, latao, 0, BASE + 6.4, -8.0, 'z');
    eixo(T, w, 0.24, 4.9, aco, 0, BASE + PINO[0], PINO[1], 'x');
    // excêntrico no eixo da manivela, a 30 mm da base
    const roda = new T.Group(); roda.position.set(0, BASE + 3, -5.0); w.add(roda);
    eixo(T, roda, 0.36, o.motor ? 6.6 : 12.4, aco, o.motor ? 0.6 : -2.6, 0, 0, 'x');
    // raio que cresce no sentido do giro e cai num degrau: empurra a peça da concha para a frente aos poucos e a solta de uma
    // vez. A fase casa com golpe(): repouso no começo da volta, topo em 0,82
    const came = [], T0 = 155 * Math.PI / 180, REP = 65 / 360;
    for (let i = 0; i <= 48; i++) { const u = i / 48, a = T0 - u * Math.PI * 2, r = 1 + 0.55 * Math.max(0, (u - REP) / (1 - REP)); came.push([Math.cos(a) * r, -Math.sin(a) * r]); }
    const cg = extrude(T, came, 0.9); cg.rotateZ(Math.PI / 2); mesh(T, roda, cg, latao, 0.45, 0, 0);
    let tex = null, luz = null;
    if (o.motor) {
      // motor atrás, à direita, com botão e contador na frente da caixa
      caixa(T, w, 4.4, 6.6, 6.4, preto, 6.0, BASE + 1.3, -4.4).name = 'motor';
      eixo(T, w, 1.5, 0.5, M.steelDark, 3.6, BASE + 3, -5.0, 'x');
      tex = MT.lcdTex({ w: 192, h: 80, digits: 3, unit: '', bg: '#0b2214', bg2: '#07150d', on: '#7dffb0', off: 'rgba(125,255,176,.09)' });
      const v = new T.Mesh(new T.PlaneGeometry(3.3, 1.4), new T.MeshBasicMaterial({ map: tex })); v.position.set(6.0, BASE + 3.3, -1.18); w.add(v);
      luz = mesh(T, w, new T.CylinderGeometry(0.75, 0.75, 0.5, 20), new T.MeshPhongMaterial({ color: MT.col('#2f9e4f'), shininess: 60 }), 6.0, BASE + 0.9, -1.1); luz.rotation.x = Math.PI / 2;
      mesh(T, w, new T.TorusGeometry(0.88, 0.13, 8, 24), M.chrome, 6.0, BASE + 0.9, -1.05);
    } else {
      // manivela à esquerda, com o cabo que gira
      caixa(T, roda, 0.45, 4.4, 0.9, aco, -8.6, -1.6, 0); eixo(T, roda, 0.6, 0.7, latao, -8.6, 0, 0, 'x');
      eixo(T, roda, 0.34, 2.6, aco, -9.9, -3.3, 0, 'x'); mesh(T, roda, new T.SphereGeometry(1.15, 20, 14), preto, -11.6, -3.3, 0);
      // contador de golpes sobre a base
      caixa(T, w, 3.4, 2.2, 2.6, preto, 4.1, BASE + 1.1, -5.4);
      tex = MT.lcdTex({ w: 192, h: 80, digits: 3, unit: '', bg: '#d9dccf', bg2: '#c5c9bb', on: '#1c2422', off: 'rgba(28,36,34,.07)' });
      const v = new T.Mesh(new T.PlaneGeometry(2.7, 1.2), new T.MeshBasicMaterial({ map: tex })); v.position.set(4.1, BASE + 1.15, -4.08); w.add(v);
    }
    tex.userData.paint('0', true);
    const k = w.scale.x, braco = [TOQUE - PINO[1], -PINO[0]];   // do pino ao ponto de contato: z e y
    // a concha vem junto quando há material de solo: con.solo, con.set... e golpe(n) move tudo por n voltas
    let con = null, cgr = null;
    if (o.soilMat) { cgr = new T.Group(); g.add(cgr); con = LIM.conchaCasagrande(d, cgr, { soilMat: o.soilMat, scale: o.scale }); }
    const api = {
      g: g, corpo: w, con: con, conG: cgr,
      manivela: function (a) { roda.rotation.x = a; },
      // n voltas: a parte inteira são golpes dados; a concha sobe devagar e cai no fim de cada volta. alto (0 a 1) reduz a subida
      golpe: function (n, alto) {
        const f = n - Math.floor(n), u = f < 0.82 ? f / 0.82 : Math.max(0, 1 - (f - 0.82) / 0.05), q = api.concha(u * (alto == null ? 1 : alto));
        roda.rotation.x = n * 2 * Math.PI;
        if (cgr) { cgr.position.set(q.pos[0], q.pos[2], q.pos[1]); cgr.rotation.x = q.rot[0]; }
      },
      concha: function (u) {
        const t = -u * Math.asin(1 / braco[0]), c = Math.cos(t), s = Math.sin(t);
        return { pos: [0, (PINO[1] + braco[0] * c + braco[1] * s) * k, (BASE + PINO[0] + braco[1] * c - braco[0] * s) * k], rot: [t, 0, 0] };
      },
      conta: function (n) { tex.userData.paint(String(Math.min(999, Math.floor(n))), true); },
      luz: function (on) { if (luz) { luz.material.color.copy(MT.col(on ? '#d93829' : '#2f9e4f')); luz.material.emissive.copy(MT.col(on ? '#5a1009' : '#000000')); } }
    };
    api.golpe(0);
    return api;
  };

  // ---- concha. A origem é o ponto de contato com a base; a articulação fica para −z e a ranhura corre ao longo de z.
  // set({ t, corte, p }): t espessura no centro (cm), corte[i] de 0 a 1 ao longo da ranhura, p golpes dados ÷ golpes para fechar
  // monte(v) larga uma porção v vezes a de 10 mm; alisa(u) leva o monte (0) à pasta lisa, com 10 mm no centro (1)
  LIM.BINS = 24;
  LIM.conchaCasagrande = function (d, g, opt) {
    const T = d.T, M = d.M, o = opt || {}, w = new T.Group(); w.scale.setScalar(o.scale || ESC); g.add(w);
    const V = function (r, y) { return new T.Vector2(r, y); }, perf = [];
    for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.asin(BOCA / R); perf.push(V(Math.max(0.001, (R + ESP) * Math.sin(a)), R + ESP - (R + ESP) * Math.cos(a))); }
    for (let i = 14; i >= 0; i--) { const a = i / 14 * Math.asin(BOCA / R); perf.push(V(Math.max(0.001, R * Math.sin(a)), R + ESP - R * Math.cos(a))); }
    mesh(T, w, new T.LatheGeometry(perf, 48), M.brass);
    // braço que sobe da borda até o pino
    const y0 = FUNDO + ESP - 0.25, z0 = -BOCA, z1 = PINO[1] - TOQUE, y1 = PINO[0];
    [-1.15, 1.15].forEach(function (x) { const h = Math.hypot(z1 - z0, y1 - y0), b = caixa(T, w, 0.4, h + 0.5, 0.6, M.brass, x, (y0 + y1) / 2, (z0 + z1) / 2); b.rotation.x = Math.atan2(z1 - z0, y1 - y0); });
    caixa(T, w, 2.7, 0.7, 0.5, M.brass, 0, y0, z0 - 0.05); eixo(T, w, 0.42, 2.7, M.steelDark, 0, y1, z1, 'x');
    // a peça que desce do pino e encosta no excêntrico, alargando para baixo
    const cunha = extrude(T, [[z1 - 0.25, y1 + 0.35], [z1 - 1.0, y1 - 3.5], [z1 - 0.1, y1 - 3.5], [z1 + 0.3, y1 + 0.35]], 0.8), pc = mesh(T, w, cunha, M.steelDark, 0, 0, 0); pc.name = 'cunha';
    cunha.rotateX(Math.PI / 2); cunha.rotateY(-Math.PI / 2); cunha.translate(0.4, 0, 0);

    // solo: o topo da pasta (lev, em cm acima do fundo) numa grade, recortada em círculo para não sobrar canto fora da concha
    const N = 61, L = 4.4, PASSO = 2 * L / (N - 1), geo = new T.PlaneGeometry(L * 2, L * 2, N - 1, N - 1); geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position, RM = L - PASSO, ix = [], g0 = geo.index.array, raios = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) raios[i] = Math.hypot(pos.getX(i), pos.getZ(i));
    for (let i = 0; i < g0.length; i += 3) if (raios[g0[i]] <= RM && raios[g0[i + 1]] <= RM && raios[g0[i + 2]] <= RM) ix.push(g0[i], g0[i + 1], g0[i + 2]);
    geo.setIndex(new T.BufferAttribute(new Uint32Array(ix), 1));
    const solo = new T.Mesh(geo, o.soilMat); solo.receiveShadow = true; solo.visible = false; solo.name = 'solo_concha'; w.add(solo);
    function fundo(r) { return R - Math.sqrt(Math.max(0, R * R - r * r)); }
    function piso(r) { return ESP + fundo(r); }
    const est = { t: 0, corte: new Float32Array(LIM.BINS), p: 0 }, lev = new Float32Array(pos.count), lev0 = new Float32Array(pos.count), liga = new Uint32Array(ix.length);
    // quanto a ranhura fechou num ponto z: passa de 1 onde as bordas já se tocaram; em p = 1, em 13 mm
    function fecho(z, p) { return p <= 0 ? 0 : Math.pow(p, 1.2) * (1.25 - 0.25 * Math.pow(z / 0.65, 2)); }
    function comprimento(p) { const q = p <= 0 ? 0 : 1.25 - Math.pow(p, -1.2); return q <= 0 ? 0 : 1.3 * Math.sqrt(q / 0.25); }
    function acima(i) { return pos.getY(i) > piso(Math.min(raios[i], BOCA)) || (raios[i] < 2.8 && est.corte[LIM.BINS >> 1] > 0); }   // o fundo da ranhura fica
    function redesenha() {
      solo.visible = est.t > 0.02;
      if (!solo.visible) return;
      const raio = Math.max(0.5, Math.sqrt(Math.max(0, R * R - Math.pow(R - est.t, 2))));
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), z = pos.getZ(i), r = raios[i], f = piso(Math.min(r, BOCA));
        // fora da pasta a malha some logo abaixo do latão: a borda é o encontro das duas superfícies
        let y = Math.max(ESP + lev[i] + 0.012 * Math.sin(x * 9 + z * 5) * Math.cos(z * 7 - x * 3), f - 0.14);
        const k = est.corte[Math.max(0, Math.min(LIM.BINS - 1, Math.round((z / raio * 0.5 + 0.5) * (LIM.BINS - 1))))];
        if (k > 0 && y > f) {
          const q = fecho(z, est.p), meio = 0.1 * Math.max(0, 1 - q), sobe = q > 1 ? Math.min(0.4, 0.1 + (q - 1) * 1.6) : 0;
          const v = Math.abs(x) < meio ? f - 0.12 : f + Math.max(sobe, (Math.abs(x) - meio) * 1.78);
          y = Math.min(y, Math.max(v, y - k * (y - f + 0.12)));
        }
        pos.setY(i, y);
      }
      // só entram os triângulos que têm pasta: os escondidos sob o latão furavam a concha com pontinhos
      let m = 0;
      for (let i = 0; i < ix.length; i += 3) if (acima(ix[i]) || acima(ix[i + 1]) || acima(ix[i + 2])) { liga[m++] = ix[i]; liga[m++] = ix[i + 1]; liga[m++] = ix[i + 2]; }
      geo.index.set(liga); geo.index.needsUpdate = true; geo.setDrawRange(0, m);
      pos.needsUpdate = true; geo.computeVertexNormals();
    }
    function plano(t) { for (let i = 0; i < lev.length; i++) lev[i] = t; }
    // volume de pasta acima do latão, em cm³
    function volume() { let v = 0; for (let i = 0; i < lev.length; i++) if (raios[i] <= RM) v += Math.max(0, lev[i] - fundo(raios[i])); return v * PASSO * PASSO; }
    function monte(v) {
      const alvo = v * Math.PI * (R - 1 / 3), rm = 2.5; let a = 0.5, b = 6;
      for (let n = 0; n < 24; n++) { const h = (a + b) / 2; for (let i = 0; i < lev.length; i++) { const r = raios[i]; lev[i] = r < rm ? fundo(rm) * 0.9 + h * Math.pow(Math.cos(r / rm * Math.PI / 2), 1.3) : 0; } if (volume() < alvo) a = h; else b = h; }
      est.t = 1; lev0.set(lev); redesenha();
    }
    function alisa(u) { const k = Math.max(0, Math.min(1, u)); for (let i = 0; i < lev.length; i++) lev[i] = Math.max(lev0[i], fundo(raios[i]) * 0.9) * (1 - k) + k; redesenha(); }
    return { g: g, solo: solo, estado: est, k: w.scale.x, R: R, ESP: ESP, BOCA: BOCA * w.scale.x, raioSolo: function () { return Math.sqrt(Math.max(0, R * R - Math.pow(R - est.t, 2))) * w.scale.x; },
      // onde fica o ponto mais baixo de uma roda de raio re que toca o latão a z cm do centro: [z, altura]
      encosta: function (z, re) { const Rk = R * w.scale.x, s = z / Rk, d = Rk - re; return [d * s, (R + ESP) * w.scale.x - d * Math.sqrt(1 - s * s) - re]; },
      // topo da pasta (ou o latão) em (x, z), na escala da peça
      topo: function (x, z) { const k = w.scale.x, i = Math.round((z / k + L) / PASSO) * N + Math.round((x / k + L) / PASSO), r = Math.hypot(x, z) / k; return Math.max(piso(Math.min(BOCA, r)), est.t > 0.02 && lev[i] != null && r < RM ? ESP + lev[i] : 0) * k; },
      comprimento: comprimento, monte: monte, alisa: alisa, volume: volume,
      set: function (q) { if (q.t != null) { est.t = q.t; plano(q.t); } if (q.p != null) est.p = q.p; if (q.corte) est.corte.set(q.corte); redesenha(); } };
  };

  // ---- cinzel curvo: lâmina em meia-lua, de 2 mm na borda de fora a 11 mm na de dentro, com cabo e contrapeso.
  // Fica em tamanho real, menor que o aparelho ampliado. Descansa deitado. em(posição do corte, inclinação): deixa em g a pose de quem corta puxando para +z
  LIM.cinzel = function (d, g, opt) {
    const T = d.T, M = d.M, k = (opt && opt.scale) || 1, w = new T.Group(); w.scale.setScalar(k); g.add(w);
    const RE = 2.2, RI = 0.95, a0 = -Math.PI * 0.98, a1 = -0.06, n = 30, p = [];
    // a meia-lua fica no plano xy, com o ponto mais baixo na origem; seção em cunha, com a ponta para fora
    function ponto(a) { const c = Math.cos(a), s = Math.sin(a); return [[RE * c, RE + RE * s, 0.1], [RE * c, RE + RE * s, -0.1], [RI * c, RE + RI * s, -0.62], [RI * c, RE + RI * s, 0.62]]; }
    function quad(a, b, c, e) { [a, b, c, a, c, e].forEach(function (v) { p.push(v[0], v[1], v[2]); }); }
    for (let i = 0; i < n; i++) { const A = ponto(a0 + (a1 - a0) * i / n), B = ponto(a0 + (a1 - a0) * (i + 1) / n); for (let j = 0; j < 4; j++) quad(A[j], A[(j + 1) % 4], B[(j + 1) % 4], B[j]); }
    const I = ponto(a0), E = ponto(a1); quad(I[3], I[2], I[1], I[0]); quad(E[0], E[1], E[2], E[3]);
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); geo.computeVertexNormals();
    mesh(T, w, geo, M.brass).name = 'lamina';
    const yc = RE - 0.28; miraFacil(T, eixo(T, w, 0.34, 7.6, M.brass, 1.6 + 3.8, yc, 0, 'x'), new T.CylinderGeometry(1.3, 1.3, 8.4, 10)); mesh(T, w, new T.CylinderGeometry(0.34, 0.55, 0.4, 18), M.brass, 9.2, yc, 0).rotation.z = Math.PI / 2;
    eixo(T, w, 0.72, 1.6, M.brass, 9.9, yc, 0, 'z');
    const alto = 0.8 * k, Qi = new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0)), Qw = Qi.clone().invert(), b = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), bx0 = new T.Vector3(), bx1 = new T.Vector3(), bx2 = new T.Vector3(-1, 0, 0);
    w.quaternion.copy(Qi); w.position.y = alto;   // deitado: o contrapeso apoia na bancada
    return { g: g, raio: RE * k, em: function (P, inc) {
      const c = Math.cos(inc), s = Math.sin(inc);
      b.makeBasis(bx0.set(0, s, c), bx1.set(0, c, -s), bx2); q.setFromRotationMatrix(b);
      g.quaternion.copy(q).multiply(Qw);
      // o corte é o ponto mais baixo da meia-lua, qualquer que seja a inclinação do cabo
      v.set(0, alto, 0).applyQuaternion(g.quaternion);
      g.position.set(P[0], P[2] + RE * k - RE * k * c, P[1] + RE * k * s).sub(v);
    } };
  };

  // ---- cápsula de porcelana de 12 cm, com o solo que vai de pó a pasta; scale faz a grande, de preparo
  LIM.capsulaPorcelana = function (d, g0, opt) {
    const T = d.T, M = d.M, MT = d.MT, o = opt || {}, g = new T.Group(); g.scale.setScalar(o.scale || 1); g0.add(g);
    d.lathe(g, [[0.01, 0.35], [2.6, 0.35], [2.7, 0], [3.1, 0], [3.2, 0.5], [5.4, 2.4], [6.7, 4.7], [7.2, 5.3], [7.05, 5.5], [6.6, 5.2], [5.1, 2.7], [3.0, 0.95], [0.01, 0.8]], M.porc, 0, 0, 0, 52);
    // raio de dentro na altura y
    function dentro(y) { const P = [[0.8, 0], [0.95, 3.0], [2.7, 5.1], [5.2, 6.6]]; for (let i = 1; i < P.length; i++) if (y <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * Math.max(0, y - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return 6.6; }
    const geo = new T.CylinderGeometry(1, 0.62, 1, 40, 1), gt = new T.CircleGeometry(1, 40); geo.translate(0, 0.5, 0);
    const p = geo.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.9) { const x = p.getX(i) * 4.7, z = p.getZ(i) * 4.7; p.setY(i, 1 + 0.12 * (1 - Math.hypot(x, z) / 4.7) + 0.05 * Math.sin(x * 2.3 + z) * Math.cos(z * 1.9)); }
    geo.computeVertexNormals(); gt.rotateX(-Math.PI / 2);
    const solo = new T.Mesh(geo, o.soilMat); solo.position.y = 0.82; solo.visible = false; solo.receiveShadow = true; g.add(solo);
    const agM = MT.pho ? MT.pho('#9fc4d6', 120, '#ffffff', { transparent: true, opacity: 0.55, depthWrite: false }) : new T.MeshPhongMaterial({ color: MT.col('#9fc4d6'), shininess: 120, transparent: true, opacity: 0.55, depthWrite: false });
    const agua = new T.Mesh(gt, agM); agua.visible = false; agua.castShadow = false; agua.renderOrder = 2; agua.name = 'agua'; g.add(agua);
    if (o.label) { const e = new T.Mesh(new T.CylinderGeometry(6.35, 5.15, 1.7, 30, 1, true, -0.34, 0.68), new T.MeshLambertMaterial({ map: d.MT.plateTex([o.label], { w: 128, h: 72, bg: '#fffdf4', fg: '#14213d' }), side: T.DoubleSide })); e.position.y = 3.35; g.add(e); }
    // q de 0 a 1: quanto solo há; a: altura da água solta por cima dele, em cm
    return { g: g0, solo: solo, agua: agua, nivel: function (q, a) {
      const h = 1.95 * q, r = Math.min(5.6, dentro(0.82 + h) * 0.97), la = 0.82 + h * 1.02 + (a || 0);
      solo.visible = q > 0.01; solo.scale.set(r, Math.max(0.05, h), r);
      agua.visible = (a || 0) > 0.03; agua.position.y = Math.min(4.7, la); agua.scale.setScalar(dentro(Math.min(4.7, la)) * 0.99); agM.opacity = Math.min(0.62, 0.25 + (a || 0) * 0.9);
    } };
  };

  // ---- placa de vidro esmerilhado de 30 cm
  LIM.placaVidro = function (d, g) {
    const T = d.T, MT = d.MT;
    const v = caixa(T, g, 30, 0.8, 30, new T.MeshStandardMaterial({ color: MT.col('#cfe0e6'), roughness: 0.78, metalness: 0, transparent: true, opacity: 0.86 }), 0, 0.7, 0); v.castShadow = false;

    [[-13, -13], [13, -13], [-13, 13], [13, 13]].forEach(function (q) { mesh(T, g, new T.CylinderGeometry(0.7, 0.7, 0.3, 14), d.M.foot, q[0], 0.15, q[1]).castShadow = false; });
    return { g: g, topo: 1.12 };
  };
  // ---- gabarito: cilindro de aço de 3 mm por 100 mm
  LIM.gabarito = function (d, g, opt) { const k = (opt && opt.scale) || ESC; eixo(d.T, g, 0.15 * k, 10 * k, d.M.steel, 0, 0.15 * k, 0, 'x'); return { g: g }; };

  // ---- rolinho de solo: set(diâmetro em cm, trinca de 0 a 1); quebra() separa os pedaços e junta() os amontoa. O eixo é x
  LIM.rolinho = function (d, g, opt) {
    const T = d.T, k = (opt && opt.scale) || ESC, m = opt.soilMat, V = 3.6;   // V: volume da bolinha de 10 g, em cm³
    const n = 8, peca = []; for (let i = 0; i < n; i++) { const q = mesh(T, g, new T.CylinderGeometry(1, 1, 1, 14, 3), m); q.rotation.z = Math.PI / 2; peca.push(q); }
    const bola = mesh(T, g, new T.SphereGeometry(1, 22, 16), m);
    function set(diam, trinca) {
      const r = diam / 2, L = V / (Math.PI * r * r), redondo = L < diam * 1.25;
      bola.visible = redondo; peca.forEach(function (q) { q.visible = !redondo; });
      const comp = Math.min(L, 12) * k;
      if (redondo) { peca.forEach(function (q) { q.scale.setScalar(0.01); q.position.set(0, r * k, 0); }); bola.scale.set(r * k * 1.25, r * k, r * k); bola.position.set(0, r * k, 0); return comp; }
      peca.forEach(function (q, i) {
        const passo = comp / n, folga = (trinca || 0) * 0.1 * k * ((i * 7) % 3 + 1) / 2;
        q.scale.set(r * k * (1 - 0.06 * ((i * 5) % 3) * (0.3 + (trinca || 0))), Math.max(0.05, passo * 1.03 - folga), r * k);
        q.position.set(-comp / 2 + (i + 0.5) * passo, r * k, 0); q.rotation.set(0, 0, Math.PI / 2);
      });
      return comp;
    }
    function quebra(diam) { set(diam, 1); peca.forEach(function (q, i) { q.position.x *= 1.16; q.position.z += ((i * 37) % 7 - 3) * 0.12; q.rotation.y = ((i * 53) % 9 - 4) * 0.09; }); }
    // os pedaços juntos num montinho, para caber na palma ou na cápsula
    function junta() { peca.forEach(function (q, i) { const a = i * 2.4, R = i < 5 ? 0.75 : 0.3; q.position.set(Math.cos(a) * R, q.scale.x + (i < 5 ? 0 : 0.3), Math.sin(a) * R); q.rotation.set(0, i * 0.9, Math.PI / 2); q.scale.y = Math.min(q.scale.y, 1.9); }); }
    set(1.9, 0);
    return { g: g, set: set, quebra: quebra, junta: junta };
  };

  // ---- bandeja com vagas para cápsulas (5 × 2, ou opt.cols × opt.filas) e alças isoladas, que vai inteira à estufa
  LIM.bandejaCapsulas = function (d, g, opt) {
    const T = d.T, M = d.M, vagas = [], nc = (opt && opt.cols) || 5, nf = (opt && opt.filas) || 2, W = nc * 6.95 + 0.85, D = nf * 7 + 1;
    root.EduSolosModels.recipientes.chapa({ T: T, M: M }, g, { w: W, d: D, h: 1.4, piso: 0.3, r: 1.6, aba: 0.18, mat: M.steel });
    const al = Math.min(7.4, D - 1.5);
    [-W / 2 + 0.1, W / 2 - 0.1].forEach(function (x) { const a = eixo(T, g, 0.6, al, M.plasticDark, x + (x > 0 ? 1.8 : -1.8), 1.6, 0, 'z'); a.name = 'alca'; [-al * 0.45, al * 0.45].forEach(function (z) { eixo(T, g, 0.25, 1.8, M.chrome, x + (x > 0 ? 0.9 : -0.9), 1.6, z, 'x'); }); });
    for (let j = 0; j < nf; j++) for (let i = 0; i < nc; i++) {
      const x = (i - (nc - 1) / 2) * 6.95, z = (j - (nf - 1) / 2) * 7; vagas.push([x, z, 0.32]);
      const an = mesh(T, g, new T.TorusGeometry(3.3, 0.12, 6, 26), M.chrome, x, 0.42, z); an.rotation.x = Math.PI / 2; an.castShadow = false;
    }
    return { g: g, vagas: vagas };
  };

  // ---- dessecador de gabinete: caixa de acrílico com porta e sílica azul embaixo, onde cabe a bandeja
  LIM.dessecadorGabinete = function (d, g) {
    const T = d.T, M = d.M, MT = d.MT, W = 47, D = 24, H = 17;
    const acr = MT.phoShared('#dff1f7', 140, '#ffffff', { transparent: true, opacity: 0.24, depthWrite: false, side: T.DoubleSide }), q = [];
    caixa(T, g, W, 1.2, D, M.plasticDark, 0, 0.6, 0); caixa(T, g, W - 3, 0.7, D - 3, MT.lamShared('#3b6db3'), 0, 1.5, 0).castShadow = false;
    caixa(T, g, W - 1.4, 0.25, D - 1.4, M.steel, 0, 2.7, 0);
    q.push(caixa(T, g, W, H, 0.5, acr, 0, 1.2 + H / 2, -D / 2 + 0.25), caixa(T, g, 0.5, H, D, acr, -W / 2 + 0.25, 1.2 + H / 2, 0), caixa(T, g, 0.5, H, D, acr, W / 2 - 0.25, 1.2 + H / 2, 0), caixa(T, g, W, 0.5, D, acr, 0, 1.2 + H, 0));
    const porta = new T.Group(); porta.position.set(0, 1.2 + H, D / 2 + 0.3); g.add(porta); q.push(caixa(T, porta, W, H - 0.2, 0.5, acr, 0, -H / 2, 0));   // a porta bascula para cima
    eixo(T, porta, 0.4, 7, M.chrome, 0, -H + 2, 1.0, 'x'); q.forEach(function (m) { m.castShadow = false; m.renderOrder = 3; });
    return { g: g, porta: porta, piso: 2.85 };
  };

  // ---- estúdio 3D
  const C = root.EduSolosCatalog;
  if (!C) return;
  function reg(id, nome, fn) { C.register(id, { name: nome, cat: 'Caracterização', build: function (ctx) { const g = new ctx.T.Group(); return fn(ctx, g) || { g: g }; } }); }
  function dc(ctx) { return { T: ctx.T, M: ctx.M, MT: ctx.MT, K: ctx.K, lathe: ctx.lathe || ctx.P.lathe }; }
  function terra(ctx) { return new ctx.T.MeshStandardMaterial({ color: ctx.MT.col('#8a5a3a'), roughness: 0.7 }); }
  function aparelho(motor) {
    return function (ctx, g) {
      const a = LIM.casagrande(dc(ctx), g, { motor: motor, soilMat: terra(ctx) }), um = new Float32Array(LIM.BINS).fill(1); a.con.set({ t: 1, corte: um, p: 0 });
      return { g: g, animate: function (t) { a.golpe(t * 2); a.con.set({ p: Math.min(1, t % 14 / 12) }); } };
    };
  }
  reg('casagrande_manual', 'Aparelho de Casagrande manual', aparelho(false));
  reg('casagrande_eletrico', 'Aparelho de Casagrande elétrico', aparelho(true));
  reg('concha_casagrande', 'Concha do aparelho de Casagrande', function (ctx, g) { LIM.conchaCasagrande(dc(ctx), g, { soilMat: terra(ctx) }).set({ t: 1 }); });
  reg('cinzel_casagrande', 'Cinzel (NBR 6459)', function (ctx, g) { LIM.cinzel(dc(ctx), g); });
  reg('capsula_porcelana', 'Cápsula de porcelana de 12 cm', function (ctx, g) { LIM.capsulaPorcelana(dc(ctx), g, { soilMat: terra(ctx) }).nivel(0.8); });
  reg('placa_vidro_lp', 'Placa de vidro esmerilhado, gabarito e rolinho', function (ctx, g) {
    const p = LIM.placaVidro(dc(ctx), g), a = new ctx.T.Group(), b = new ctx.T.Group(); g.add(a); g.add(b); a.position.set(0, p.topo, -5); b.position.set(0, p.topo, 3); LIM.gabarito(dc(ctx), a); LIM.rolinho(dc(ctx), b, { soilMat: terra(ctx) }).set(0.3, 0.2);
  });
  reg('bola_solo', 'Bolinha de solo do LP', function (ctx, g) { LIM.rolinho(dc(ctx), g, { soilMat: terra(ctx) }); });
  reg('bandeja_capsulas', 'Bandeja para dez cápsulas', function (ctx, g) { LIM.bandejaCapsulas(dc(ctx), g); });
  reg('dessecador_gabinete', 'Dessecador de gabinete', function (ctx, g) { LIM.dessecadorGabinete(dc(ctx), g); });
})(this);
