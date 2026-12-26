// Modelos do EduSolos: a mão, uma só para todos os ensaios, com ossos. Superfície única tirada de um campo de distâncias
// (EduSolosModels.termicos.malha) e dobrada por 16 juntas; unhas, dobras, linhas da palma e a manga do jaleco.
//   build(T, g, { lado: 1 direita | -1 esquerda, manga: false }) → {
//     pose(nome ou { f: [4 x [base, meio, ponta, abre]], p: [oposição, base, meio, ponta] }), leva(nome, dt, ritmo) aproxima aos poucos,
//     barro(cor, fn(x, y, z, palma) → 0 a 1) solo grudado na pele, molha(0 a 1), palma (soquete no côncavo), ponta(i) posição no mundo (0 a 3 dedos, 4 polegar) }
// Origem no meio da palma, em cm: palma para +Y, dedos para -Z, punho para +Z; na direita, o polegar fica em +X.
(function (root) {
  'use strict';
  const RAD = Math.PI / 180;
  // indicador, médio, anelar e mínimo: [x, y e z da base, desvio em x por cm, 3 falanges, 4 raios]
  const DEDOS = [[2.95, 0.02, -3.9, 0.09, [4.3, 2.55, 1.75], [1.07, 0.96, 0.86, 0.71]], [0.95, 0.1, -4.35, 0.02, [4.7, 2.95, 1.85], [1.1, 0.99, 0.89, 0.73]], [-1.05, 0.05, -4.05, -0.06, [4.4, 2.75, 1.8], [1.05, 0.94, 0.85, 0.7]], [-2.92, -0.08, -3.15, -0.15, [3.4, 2.05, 1.55], [0.92, 0.81, 0.73, 0.61]]];
  const POL = [[2.35, 0.1, 3.3], [4.55, 0.35, 0.2], [5.75, 0.45, -2.45], [6.45, 0.45, -4.35]], RP = [1.45, 1.12, 0.98, 0.76];
  const POSES = {
    aberta: { f: [[6, 10, 6, 2], [4, 9, 6, 0], [6, 11, 6, -2], [9, 13, 7, -5]], p: [8, 0, 6, 6] },
    concha: { f: [[30, 24, 12, -3], [33, 25, 12, -1], [35, 27, 13, 1], [38, 30, 14, 4]], p: [14, -8, 8, 8] },
    plana: { f: [[2, 4, 3, 0], [1, 4, 3, 0], [2, 4, 3, 0], [3, 5, 3, 0]], p: [2, 0, 4, 2] }
  };

  function capsula(x, y, z, a, b, ra, rb) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = Math.max(0, Math.min(1, (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz)));
    return Math.hypot(px - ux * t, py - uy * t, pz - uz * t) - (ra + (rb - ra) * t);
  }
  function une(a, b, k) { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * 0.25; }
  function lim(v) { return Math.max(0, Math.min(1, v)); }
  function suave(v) { v = lim(v); return v * v * (3 - 2 * v); }
  // as juntas de cada dedo na mão aberta: 4 pontos
  const JUNTAS = DEDOS.map(function (d) { const l = [[d[0], d[1], d[2]]]; d[4].forEach(function (c) { const p = l[l.length - 1]; l.push([p[0] + d[3] * c, p[1], p[2] - c]); }); return l; });
  // linhas da palma: [pontos]
  const LINHAS = [[[3.5, -1.6], [1.6, -1.2], [-0.6, -1.9], [-3.4, -1.7]], [[3.6, -0.9], [1.4, 0.1], [-1.0, 0.7], [-3.2, 1.9]], [[3.3, -0.7], [1.5, 0.9], [0.5, 2.8], [0.3, 4.6]]];
  function atePontos(l, x, z) { let m = 9; for (let i = 0; i < l.length - 1; i++) { const a = l[i], b = l[i + 1], ux = b[0] - a[0], uz = b[1] - a[1], t = lim(((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz)); m = Math.min(m, Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t)); } return m; }

  const LONGE = { d: 1, ded: 9, pol: 9, palma: 9 };
  function campo(x, y, z) {
    if (z < -5.6 && (x < -5 || x > 7.6 || (z < -7.6 && x > 4.9))) return LONGE;
    let ded = 9;
    if (z < 0.5) for (let i = 0; i < 4; i++) {
      const J = JUNTAS[i], R = DEDOS[i][5]; if (Math.abs(x - J[0][0] - DEDOS[i][3] * Math.max(0, J[0][2] - z)) > 2.7) continue; let d = une(capsula(x, y, z, J[0], J[1], R[0], R[1]), capsula(x, y, z, J[1], J[2], R[1], R[2]), 0.3); d = une(d, capsula(x, y, z, J[2], J[3], R[2], R[3]), 0.3);
      // polpa da ponta, mais cheia do lado da palma, e nós dos dedos no dorso
      d = une(d, Math.hypot((x - J[3][0]) * 1.05, (y - J[3][1] - 0.16) * 1.15, (z - J[3][2] - 0.35) * 0.85) - R[3] * 0.98, 0.35);
      for (let k = 1; k < 3; k++) { const e = Math.exp(-Math.pow((z - J[k][2]) / 0.42, 2)); d -= e * (y < J[k][1] ? 0.07 : 0); d += (y > J[k][1] ? 0.09 : 0.02) * Math.exp(-Math.pow((z - J[k][2]) / 0.13, 2)); }
      ded = ded < 9 ? une(ded, d, 0.22) : d;
    }
    // palma: do punho a cada base de dedo, com as almofadas do polegar e do mínimo e o côncavo no meio
    let p = 9; for (let i = 0; i < 4; i++) { const b = JUNTAS[i][0]; p = une(p, capsula(x, y, z, [b[0] * 0.45, -0.1, 4.6], [b[0] * 0.98, b[1] - 0.05, b[2] + 0.35], 1.35, i === 3 ? 0.98 : 1.14), 1.3); }
    p = une(p, capsula(x, y, z, [-2.35, 0.38, 3.5], [-2.95, 0.34, -0.8], 1.3, 1.0), 1.2);
    let pol = x < -2.4 ? 9 : une(capsula(x, y, z, POL[0], POL[1], RP[0], RP[1]), capsula(x, y, z, POL[1], POL[2], RP[1], RP[2]), 0.5); if (pol < 9) pol = une(pol, capsula(x, y, z, POL[2], POL[3], RP[2], RP[3]), 0.4); pol += 0.05 * Math.exp(-Math.pow((z - POL[2][2]) / 0.14, 2)) * (y > 0.4 ? 1 : 0);
    const tenar = capsula(x, y, z, [1.75, 0.62, 3.5], [3.5, 0.62, 0.9], 1.35, 1.15);
    const punho = une(capsula(x, y, z, [1.25, -0.15, 4.4], [1.25, -0.25, 13], 1.5, 1.75), capsula(x, y, z, [-1.25, -0.15, 4.4], [-1.25, -0.25, 13], 1.5, 1.75), 1.6);
    let d = une(p, punho, 1.6); d = une(d, une(pol, tenar, 1.0), 1.15); d = une(d, ded, 0.75);
    if (d > 0.9 || d < -0.9) return { d: d, ded: ded, pol: pol, palma: Math.min(p, punho) };
    if (y > 0) { d += 0.36 * Math.exp(-(x * x / 5.2 + (z - 0.6) * (z - 0.6) / 6.5)); if (z > -3 && z < 5) LINHAS.forEach(function (l) { const q = atePontos(l, x, z); if (q < 0.5) d += 0.06 * Math.exp(-q * q / 0.02); }); }
    else if (z > -4 && z < 4) { for (let i = 0; i < 4; i++) { const b = JUNTAS[i][0], u = lim((z - b[2]) / 7), cx = b[0] * (1 - 0.5 * u); d -= 0.05 * Math.exp(-Math.pow((x - cx) / 0.22, 2)) * (1 - u) * lim((z - b[2] + 0.3) / 0.6); } }   // tendões no dorso
    return { d: d, ded: ded, pol: pol, palma: Math.min(p, punho) };
  }

  let base = null;
  // osso 0: palma; 1 a 12: três por dedo; 13 a 15: polegar
  function geometria(T) {
    if (base) return base;
    const m = root.EduSolosModels.termicos.malha(campo, [-5.4, -3.0, -15.2], [8.0, 2.9, 11.4], 0.2, 0.8), P = m.pos, I = m.tri, n0 = P.length / 3, N = [], C = [], SI = [], SW = [];
    const an = new T.BufferGeometry(); an.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); an.setIndex(I); an.computeVertexNormals(); const nv = an.attributes.normal.array;
    function pesos(i, x, y, z, c) {
      const w = [0, 0, 0, 0], b = [0, 0, 0, 0], tp = suave((c.palma - c.pol + 0.55) / 1.1) * suave((5.2 - z) / 2.2);
      if (tp > 0.01 && z < 5 && c.pol < c.ded) {
        // ao longo do polegar, por projeção em cada junta
        const corta = function (k) { const a = POL[k - 1], q = POL[k], r = POL[k + 1] || q, ux = r[0] - a[0], uy = r[1] - a[1], uz = r[2] - a[2], l = Math.hypot(ux, uy, uz); return suave((((x - q[0]) * ux + (y - q[1]) * uy + (z - q[2]) * uz) / l + 0.55) / 1.1); }, k1 = corta(1), k2 = corta(2);
        b[0] = 0; w[0] = 1 - tp; b[1] = 13; w[1] = tp * (1 - k1); b[2] = 14; w[2] = tp * k1 * (1 - k2); b[3] = 15; w[3] = tp * k1 * k2;
      } else {
        // o dedo mais perto; a pele dobra num trecho curto em volta de cada junta
        let f = 0, md = 9; for (let k = 0; k < 4; k++) { const J = JUNTAS[k][0], q = Math.abs(x - J[0] - DEDOS[k][3] * (J[2] - z)) / DEDOS[k][5][0]; if (q < md) { md = q; f = k; } }
        const J = JUNTAS[f], k0 = suave((J[0][2] + 0.35 - z + 0.75) / 1.5), k1 = suave((J[1][2] - z + 0.45) / 0.9), k2 = suave((J[2][2] - z + 0.4) / 0.8), o = 1 + f * 3;
        b[0] = 0; w[0] = 1 - k0; b[1] = o; w[1] = k0 * (1 - k1); b[2] = o + 1; w[2] = k0 * k1 * (1 - k2); b[3] = o + 2; w[3] = k0 * k1 * k2;
      }
      SI.push(b[0], b[1], b[2], b[3]); SW.push(w[0], w[1], w[2], w[3]);
    }
    for (let i = 0; i < n0; i++) {
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], c = campo(x, y, z), gx = nv[i * 3], gy = nv[i * 3 + 1], gz = nv[i * 3 + 2], l = 1, ny = gy / l;
      N.push(gx / l, ny, gz / l); pesos(i, x, y, z, c);
      // pele: palma mais clara e rosada, dorso mais moreno, nós e pontas avermelhados, vãos e dobras sombreados
      const vao = lim(campo(x + gx / l * 0.7, y + ny * 0.7, z + gz / l * 0.7).d / 0.7), pal = suave((ny + 0.35) / 0.8), cor = [0.50 + 0.15 * pal, 0.245 + 0.115 * pal, 0.150 + 0.090 * pal]; let r = 0, s = 0;
      JUNTAS.forEach(function (J, k) { if (Math.abs(x - J[0][0] - DEDOS[k][3] * (J[0][2] - z)) > 1.1) return; for (let j = 1; j < 3; j++) { const q = z - J[j][2]; if (ny < 0) r += 0.5 * Math.exp(-q * q / 0.2); s += (ny < 0 ? 0.25 : 0.7) * Math.exp(-q * q / 0.012); } if (ny > 0.2) s += 0.6 * Math.exp(-Math.pow(z - J[0][2] + 1.25, 2) / 0.014); r += 0.6 * suave((J[3][2] + 0.9 - z) / 1.2); });
      if (ny > 0.25 && z > -3.2 && z < 4.8 && c.pol > -0.6) LINHAS.forEach(function (q) { const v = atePontos(q, x, z); s += 0.75 * Math.exp(-v * v / 0.018); });
      if (ny > 0 && Math.abs(x) < 2.6) s += 0.5 * Math.exp(-Math.pow(z - 5.5 - 0.06 * x * x, 2) / 0.016);
      r = lim(r); s = lim(s); const k = (0.56 + 0.44 * vao) * (1 - 0.34 * s) * (0.98 + 0.04 * Math.sin(x * 3.1 + z * 2.3) * Math.sin(z * 1.7 - y * 2.9)); C.push((cor[0] + 0.07 * r) * k, (cor[1] - 0.02 * r) * k, (cor[2] - 0.004 * r) * k);
    }
    // unhas: placa curva no dorso de cada ponta, com a meia-lua e a borda clara
    function unha(c, dir, raio, comp, osso, cima) {
      const A = 9, B = 9, i0 = P.length / 3, lx = [dir[1] * cima[2] - dir[2] * cima[1], dir[2] * cima[0] - dir[0] * cima[2], dir[0] * cima[1] - dir[1] * cima[0]];
      for (let a = 0; a <= A; a++) for (let b = 0; b <= B; b++) {
        const v = b / B * 2 - 1, u = a / A, canto = Math.pow(Math.abs(v), 3) * 0.16, t = (u < 0.5 ? u + canto * (1 - 2 * u) : u - canto * (2 * u - 1)), an = v * 0.98, r = raio * (1 - 0.13 * t * t) + 0.035 - 0.05 * Math.pow(Math.abs(v), 6) - (u === 0 ? 0.07 : 0), s = (t - 0.5) * comp, ca = Math.cos(an) * r, sa = Math.sin(an) * r;
        for (let q = 0; q < 3; q++) P.push(c[q] + dir[q] * s + cima[q] * ca + lx[q] * sa); for (let q = 0; q < 3; q++) N.push(cima[q] * Math.cos(an) + lx[q] * Math.sin(an) + dir[q] * 0.12 * t);
        const ponta = suave((t - 0.84) / 0.1), lua = suave((0.24 - t - 0.12 * v * v) / 0.08), cr = [0.70, 0.40, 0.31], bc = [0.82, 0.70, 0.58]; for (let q = 0; q < 3; q++) C.push(cr[q] + (bc[q] - cr[q]) * Math.max(ponta, lua * 0.22)); SI.push(osso, 0, 0, 0); SW.push(1, 0, 0, 0);
      }
      for (let a = 0; a < A; a++) for (let b = 0; b < B; b++) { const q = i0 + a * (B + 1) + b, w = q + B + 1; I.push(q, q + 1, w, q + 1, w + 1, w); }
    }
    JUNTAS.forEach(function (J, k) { const R = DEDOS[k][5]; unha([J[3][0], J[3][1] - 0.02, J[3][2] - 0.02], [0, 0, -1], R[3] + 0.0, [1.15, 1.25, 1.2, 0.95][k], 3 + k * 3, [0, -1, 0]); });
    const dp = [POL[3][0] - POL[2][0], 0, POL[3][2] - POL[2][2]], lp = Math.hypot(dp[0], dp[2]); unha([POL[3][0], POL[3][1] - 0.02, POL[3][2]], [dp[0] / lp, 0, dp[2] / lp], RP[3], 1.35, 15, [0, -1, 0]);
    const F = function (a, k) { return new T.BufferAttribute(new Float32Array(a), k); };
    return base = { pos: new Float32Array(P), nor: new Float32Array(N), cor: new Float32Array(C), idx: I, si: new T.BufferAttribute(new Uint16Array(SI), 4), sw: F(SW, 4), n0: n0, F: F };
  }
  // manga do jaleco: o punho costurado e o tecido com dobras, até sair da tela
  let manga = null;
  function geoManga(T) {
    if (manga) return manga; const A = 44, B = 96, pos = [], tri = [];
    for (let i = 0; i <= B; i++) { const t = i / B, c = 92 * t, z = 8.2 + c, h = c / 30, barra = c < 2.7, r = 2.55 + (i < 2 ? -0.12 : 0) + (barra ? 0.18 : 0) + 1.75 * Math.pow(Math.min(1.2, h), 0.8); for (let j = 0; j <= A; j++) { const a = j / A * Math.PI * 2, q = r + (barra ? 0 : 0.2 * Math.sin(h * 40 + 1.8 * Math.sin(a + h * 4)) * (0.3 + 0.7 * Math.pow(Math.sin(a * 0.5 + 0.6), 2))); pos.push(Math.cos(a) * q * 1.12, -0.2 - 2.6 * Math.min(4, h * h) + Math.sin(a) * q * 0.92, z); } }
    for (let i = 0; i < B; i++) for (let j = 0; j < A; j++) { const a = i * (A + 1) + j, b = a + A + 1; tri.push(a, a + 1, b, a + 1, b + 1, b); }
    // a ponta é fechada: de nenhum ângulo se vê o lado de dentro
    { const u = B * (A + 1), c = pos.length / 3; let x = 0, y = 0; for (let j = 0; j < A; j++) { x += pos[(u + j) * 3]; y += pos[(u + j) * 3 + 1]; } pos.push(x / A, y / A, 101.5); for (let j = 0; j < A; j++) tri.push(u + j, u + j + 1, c); }
    manga = new T.BufferGeometry(); manga.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); manga.setIndex(tri); manga.computeVertexNormals(); manga.name = 'manga'; return manga;
  }

  function build(T, g, o) {
    o = o || {}; const G = geometria(T), e = new T.Group(), ossos = [], lado = o.lado < 0 ? -1 : 1; e.scale.x = lado; g.add(e);
    // posição, normal e índice são comuns; a cor e o relevo do barro são de cada mão
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(G.pos.slice(), 3)); geo.setAttribute('normal', new T.BufferAttribute(G.nor, 3)); geo.setAttribute('color', new T.BufferAttribute(G.cor.slice(), 3)); geo.setAttribute('skinIndex', G.si); geo.setAttribute('skinWeight', G.sw); geo.setIndex(G.idx); geo.name = 'mao';
    function osso(pai, p, pp) { const b = new T.Bone(); b.position.set(p[0] - pp[0], p[1] - pp[1], p[2] - pp[2]); pai.add(b); ossos.push(b); return b; }
    const mat = new T.MeshPhongMaterial({ vertexColors: true, shininess: 16, specular: new T.Color(0x2b211d), skinning: true }), m = new T.SkinnedMesh(geo, mat), raiz = new T.Bone(); ossos.push(raiz); m.add(raiz); m.name = 'mao'; m.frustumCulled = false;
    JUNTAS.forEach(function (J) { let p = raiz, a = [0, 0, 0]; for (let k = 0; k < 3; k++) { p = osso(p, J[k], a); a = J[k]; } }); { let p = raiz, a = [0, 0, 0]; for (let k = 0; k < 3; k++) { p = osso(p, POL[k], a); a = POL[k]; } }
    const pontas = JUNTAS.concat([POL]).map(function (J, k) { const s = new T.Object3D(), b = ossos[k < 4 ? 3 + k * 3 : 15]; s.position.set(J[3][0] - J[2][0], J[3][1] - J[2][1], J[3][2] - J[2][2]); b.add(s); return s; });
    e.add(m); m.updateMatrixWorld(true); m.bind(new T.Skeleton(ossos)); 
    if (o.manga !== false) { const q = new T.Mesh(geoManga(T), new T.MeshPhongMaterial({ color: 0xe9edf0, shininess: 5, side: T.DoubleSide })); q.name = 'manga'; e.add(q); }
    const palma = new T.Object3D(); palma.name = 'socket_palma'; palma.position.set(0, 1.15, -0.4); e.add(palma);
    e.traverse(function (q) { q.raycast = function () {}; q.userData.ns = true; });
    // o polegar dobra em torno de um eixo que o leva para a palma, e se opõe girando em torno do comprimento da mão
    const eixo = new T.Vector3(0.12, 0.52, 0.85).normalize(), Z = new T.Vector3(0, 0, 1), q1 = new T.Quaternion(), q2 = new T.Quaternion(), dp = new T.Vector3(0.5, 0, -0.86), dobra = new T.Vector3().crossVectors(dp, new T.Vector3(-0.75, 0.66, 0)).normalize();
    let est = null;
    function aplica(p) {
      est = p; for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) ossos[1 + k * 3 + j].rotation.set(p.f[k][j] * RAD, j ? 0 : -p.f[k][3] * RAD, 0, 'YXZ');
      ossos[13].quaternion.copy(q1.setFromAxisAngle(eixo, p.p[0] * RAD)).multiply(q2.setFromAxisAngle(dobra, p.p[1] * RAD)); ossos[14].quaternion.setFromAxisAngle(dobra, p.p[2] * RAD); ossos[15].quaternion.setFromAxisAngle(dobra, p.p[3] * RAD);
    }
    function acha(p) { return typeof p === 'string' ? POSES[p] : p; }
    function mistura(a, b, k) { const v = function (x, y) { return x + (y - x) * k; }; return { f: a.f.map(function (d, i) { return d.map(function (x, j) { return v(x, b.f[i][j]); }); }), p: a.p.map(function (x, i) { return v(x, b.p[i]); }) }; }
    aplica(POSES.aberta);
    const cb = new T.Color(); let sujo = null;
    return {
      g: g, malha: m, mat: mat, palma: palma, POSES: POSES,
      pose: function (p, q, k) { aplica(q ? mistura(acha(p), acha(q), k) : acha(p)); },
      leva: function (p, dt, ritmo) { aplica(mistura(est, acha(p), Math.min(1, dt * (ritmo || 10)))); },
      ponta: function (i, v) { return pontas[i].getWorldPosition(v || new T.Vector3()); },
      molha: function (k) { mat.shininess = 16 + 74 * k; mat.specular.setRGB(0.024 + 0.30 * k, 0.015 + 0.31 * k, 0.012 + 0.32 * k); },
      barro: function (cor, fn) {
        const P = geo.attributes.position, C = geo.attributes.color; if (!fn && !sujo) return; if (fn) cb.set(cor); sujo = !!fn;
        for (let i = 0; i < P.count; i++) {
          const j = i * 3, x = G.pos[j], y = G.pos[j + 1], z = G.pos[j + 2], ny = G.nor[j + 1], q = fn && z < 6.5 ? lim(fn(x, y, z, ny)) : 0, h = q * 0.13, c = Math.min(1, q * 1.25);
          P.array[j] = x + G.nor[j] * h; P.array[j + 1] = y + ny * h; P.array[j + 2] = z + G.nor[j + 2] * h; const s = 0.9 + 0.1 * Math.sin(x * 9 + z * 4) * Math.sin(z * 11 - x * 3);
          C.array[j] = G.cor[j] + (cb.r * s - G.cor[j]) * c; C.array[j + 1] = G.cor[j + 1] + (cb.g * s - G.cor[j + 1]) * c; C.array[j + 2] = G.cor[j + 2] + (cb.b * s - G.cor[j + 2]) * c;
        }
        P.needsUpdate = C.needsUpdate = true;
      }
    };
  }
  root.EduSolosModels = root.EduSolosModels || {}; root.EduSolosModels.mao = { build: build, POSES: POSES };
  if (root.EduSolosCatalog) root.EduSolosCatalog.register('mao', { name: 'Mão', cat: 'Geral', build: function (ctx) { const g = new ctx.T.Group(), q = new ctx.T.Group(); g.name = 'mao'; q.position.y = 2.2; g.add(q); const h = build(ctx.T, q, { manga: false }); return { g: g, mao: h }; } });
})(typeof window !== 'undefined' ? window : this);
