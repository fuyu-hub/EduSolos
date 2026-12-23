// Motor dos ensaios do EduSolos: solo e água sobre uma placa, simulados numa grade.
// Cada ponto guarda a altura de solo (s), a água nos poros (w), a água livre por cima (f), a turbidez dela (t) e
// o quanto o solo já foi amassado (k). A cada passo:
//   - a água livre escorre pela superfície e entra no solo na velocidade de cada tipo;
//   - a água dos poros se espalha por capilaridade; na areia, o excesso drena e aparece em volta do monte;
//   - o solo desmorona até o talude que aguenta: seco, úmido (mais firme), amassado (pasta) ou encharcado (escorre);
//   - amassar força a água para dentro e forma a pasta; sacudir faz a água aflorar no silte (dilatância).
// Volumes em cm³ e alturas em cm. A água se conserva. Os valores são de exemplo, para o comportamento, não de norma.
//
// EduSolosSoilPlate.create({ T, MT, R }) -> { g, reset, setSoil(id, cor, textura), addSoil(x, z, v), addWater(x, z, v),
//   stir(x, z, vx, vz, dt), shake(dt), wash(k), step(dt), stats(), height(x, z) }
(function (root) {
  'use strict';
  // n: porosidade; ks: infiltração (cm/s); lat: capilaridade (1/s); drena (1/s) acima de ret (fração dos poros);
  // turva e assenta (1/s): turbidez da água; aflora: dilatância; seco, umido, pasta, lama: tangente do talude
  const SOLO = {
    arenoso: { n: 0.38, ks: 2.4, lat: 1.6, drena: 0.9, ret: 0.45, turva: 0.12, assenta: 1.6, aflora: 0.15, liga: 0, seco: 0.62, umido: 0.95, pasta: 0.7, lama: 0.22 },
    siltoso: { n: 0.45, ks: 0.35, lat: 0.9, drena: 0.02, ret: 0.9, turva: 0.6, assenta: 0.12, aflora: 1, liga: 0.55, seco: 0.6, umido: 0.95, pasta: 0.8, lama: 0.14 },
    argiloso: { n: 0.5, ks: 0.012, lat: 0.06, drena: 0, ret: 1, turva: 1, assenta: 0.004, aflora: 0, liga: 1, seco: 0.8, umido: 1.3, pasta: 1.7, lama: 0.3 }
  };
  const N = 39, EPS = 1e-4;

  function create(o) {
    const T = o.T, MT = o.MT, R = o.R || 9.5, C = 2 * R / (N - 1), A = C * C, NN = N * N;
    const s = new Float32Array(NN), w = new Float32Array(NN), f = new Float32Array(NN), t = new Float32Array(NN), k = new Float32Array(NN), base = new Float32Array(NN);
    const inside = new Uint8Array(NN), pairs = [];
    let P = SOLO.siltoso, quiet = 0, acc = 0, shaking = 0, vol = 0;
    function id(i, j) { return j * N + i; }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = -R + i * C, z = -R + j * C, r = Math.hypot(x, z);
      inside[id(i, j)] = r <= R ? 1 : 0;
      base[id(i, j)] = 0.05 * Math.pow(r / R, 2) + (r > R - 1.2 ? 0.5 * (r - R + 1.2) : 0);   // placa quase plana com borda
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const a = id(i, j);
      if (!inside[a]) continue;
      if (i + 1 < N && inside[a + 1]) pairs.push(a, a + 1);
      if (j + 1 < N && inside[a + N]) pairs.push(a, a + N);
    }

    // ---- malhas: uma para o solo, outra para a água, sobre a mesma grade
    const g = new T.Group();
    const idx = [];
    for (let j = 0; j + 1 < N; j++) for (let i = 0; i + 1 < N; i++) {
      const a = id(i, j), b = a + 1, c = a + N, d = c + 1;
      if (inside[a] && inside[b] && inside[c] && inside[d]) idx.push(a, c, b, b, c, d);
    }
    function mesh(size, mat, order) {
      const geo = new T.BufferGeometry(), pos = new Float32Array(NN * 3), uv = new Float32Array(NN * 2);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = id(i, j); pos[a * 3] = -R + i * C; pos[a * 3 + 1] = -0.2; pos[a * 3 + 2] = -R + j * C; uv[a * 2] = i / (N - 1) * 2; uv[a * 2 + 1] = j / (N - 1) * 2; }
      geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(NN * 3), 3));
      geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
      geo.setAttribute('color', new T.BufferAttribute(new Float32Array(NN * size), size));
      geo.setIndex(idx);
      geo.boundingSphere = new T.Sphere(new T.Vector3(), R + 4);
      const m = new T.Mesh(geo, mat);
      m.renderOrder = order; m.castShadow = false; m.receiveShadow = true; m.visible = false;
      g.add(m);
      return m;
    }
    const soilM = new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.92, metalness: 0.02 });
    const waterM = new T.MeshPhongMaterial({ color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false, shininess: 170, specular: 0xffffff });
    const soil = mesh(3, soilM, 0), water = mesh(4, waterM, 2);
    const cor = new T.Color(1, 1, 1), limpa = MT.col('#cfe9f6'), turvaC = new T.Color();

    function wake() { quiet = 0; }
    function reset() { [s, w, f, t, k].forEach(function (a) { a.fill(0); }); vol = 0; shaking = 0; acc = 0; wake(); draw(); }
    function setSoil(idSolo, c, tex) {
      P = SOLO[idSolo] || SOLO.siltoso;
      turvaC.copy(c); cor.setRGB(1, 1, 1);
      if (tex) { soilM.map = tex; } else { soilM.map = null; cor.copy(c); }
      soilM.needsUpdate = true;
    }
    function each(x, z, rad, fn) {
      let sum = 0; const list = [];
      const i0 = Math.max(0, Math.floor((x - rad * 2 + R) / C)), i1 = Math.min(N - 1, Math.ceil((x + rad * 2 + R) / C));
      const j0 = Math.max(0, Math.floor((z - rad * 2 + R) / C)), j1 = Math.min(N - 1, Math.ceil((z + rad * 2 + R) / C));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const a = id(i, j);
        if (!inside[a]) continue;
        const q = Math.exp(-(Math.pow(-R + i * C - x, 2) + Math.pow(-R + j * C - z, 2)) / (rad * rad));
        if (q > 0.02) { list.push(a, q); sum += q; }
      }
      for (let n = 0; n < list.length; n += 2) fn(list[n], list[n + 1], list[n + 1] / sum);
    }
    function addSoil(x, z, v) { each(x, z, 2.6, function (a, q, p) { s[a] += v * p / A; }); vol += v; wake(); }
    function addWater(x, z, v) {
      each(x, z, 0.8, function (a, q, p) {
        f[a] += v * p / A;
        if (s[a] > 0.05) t[a] = Math.min(1, t[a] + 0.25 * P.turva * p * 8);   // o jato levanta partículas
      });
      wake();
    }
    // amassar: v em cm/s. Empurra o solo, força a água livre para os poros e vai formando a pasta
    function stir(x, z, vx, vz, dt) {
      const sp = Math.hypot(vx, vz), move = Math.min(0.09, sp * dt / C * 0.12), ux = sp > 0.01 ? vx / sp : 0, uz = sp > 0.01 ? vz / sp : 0;
      // a espátula traz a água de volta e a prensa contra o solo que ainda tem poros vazios
      const cel = []; let falta = 0, pool = 0;
      each(x, z, 1.7, function (a, q) { if (s[a] > 0.03) { const d = Math.max(0, P.n * s[a] * 1.05 - w[a]) * q; if (d > 0) { cel.push(a, d); falta += d; } } });
      if (falta > EPS && sp > 1) {
        const quer = falta * Math.min(1, dt * 3.5);
        const src = []; let tem = 0;
        each(x, z, 3.2, function (a, q) { if (f[a] > EPS) { src.push(a, f[a] * q); tem += f[a] * q; } });
        pool = Math.min(quer, tem * Math.min(1, dt * 5));
        if (pool > 0) {
          for (let n = 0; n < src.length; n += 2) f[src[n]] -= pool * src[n + 1] / tem;
          for (let n = 0; n < cel.length; n += 2) w[cel[n]] += pool * cel[n + 1] / falta;
        }
      }
      each(x, z, 1.5, function (a, q) {
        if (s[a] < 0.02) return;
        const sat = w[a] / (P.n * s[a]);
        if (sat > 0.4 && f[a] < 0.6 * s[a]) k[a] = Math.min(1, k[a] + q * dt * 1.1 * Math.min(1, sp / 6));
        if (f[a] > EPS) t[a] = Math.min(1, t[a] + q * dt * P.turva * 2);
        const b = a + (Math.abs(ux) > Math.abs(uz) ? (ux > 0 ? 1 : -1) : (uz > 0 ? N : -N));
        if (move > 0 && b >= 0 && b < NN && inside[b]) carry(a, b, s[a] * move * q);
      });
      wake();
    }
    function carry(a, b, ds) {
      if (ds <= 0) return;
      ds = Math.min(ds, s[a]);
      const p = ds / s[a], dw = w[a] * p;
      k[b] = (k[b] * s[b] + k[a] * ds) / (s[b] + ds);
      s[a] -= ds; s[b] += ds; w[a] -= dw; w[b] += dw;
    }
    function shake(dt) { shaking = 0.15; wake(); }
    // jato da torneira: k de 0 a 1 leva solo e água embora
    function wash(dt) {
      const q = Math.exp(-dt * 3.2);
      for (let a = 0; a < NN; a++) { s[a] *= q; w[a] *= q; f[a] *= q; }
      vol *= q; wake();
    }

    function talude(a) {
      const sat = w[a] / (P.n * s[a] + EPS), m = Math.min(1, sat / 0.4);
      let q = P.seco + (P.umido - P.seco) * m;
      q += (P.pasta - q) * k[a] * P.liga;
      if (sat > 0.95 || f[a] > 0.25 * s[a]) q = P.lama + (q - P.lama) * Math.max(0, 1 - (sat - 0.95) * 8) * (f[a] > 0.25 * s[a] ? 0.6 : 1);
      return shaking > 0 ? Math.min(q, sat > 0.7 && P.aflora > 0.5 ? 0.1 : q * 0.7) : q;
    }
    function sub(dt) {
      // solo e água dos poros, ponto a ponto
      for (let a = 0; a < NN; a++) {
        if (!inside[a]) continue;
        if (s[a] < 0.012) { f[a] += w[a]; w[a] = 0; if (s[a] < EPS) k[a] = 0; } else {
          const cap = P.n * s[a];
          if (f[a] > 0 && w[a] < cap) { const q = Math.min(f[a], P.ks * dt * (1 - 0.6 * w[a] / cap), cap - w[a]); f[a] -= q; w[a] += q; }
          if (w[a] > cap * 1.12) { f[a] += w[a] - cap * 1.12; w[a] = cap * 1.12; }
          // dilatância: ao sacudir, a água dos poros aflora
          if (shaking > 0 && P.aflora > 0 && w[a] > 0.6 * cap) { const q = Math.min(w[a] - 0.6 * cap, P.aflora * dt * 1.1 * w[a]); w[a] -= q; f[a] += q; }
        }
        t[a] *= 1 - P.assenta * dt;
      }
      for (let n = 0; n < pairs.length; n += 2) {
        const a = pairs[n], b = pairs[n + 1];
        // desmoronar até o talude
        if (s[a] > 0.01 || s[b] > 0.01) {
          const d = base[a] + s[a] - base[b] - s[b], hi = d > 0 ? a : b, lo = d > 0 ? b : a, ex = Math.abs(d) - talude(hi) * C;
          if (ex > 0 && s[hi] > 0) carry(hi, lo, Math.min(s[hi] * 0.2, ex * Math.min(0.2, dt * 9)));
          // capilaridade
          const ca = P.n * s[a], cb = P.n * s[b];
          if (ca > 0.01 && cb > 0.01) {
            const q = P.lat * dt * (w[a] / ca - w[b] / cb) * Math.min(ca, cb) * 0.5;
            if (q > 0) { const m = Math.min(q, w[a] * 0.2); w[a] -= m; w[b] += m; } else { const m = Math.min(-q, w[b] * 0.2); w[b] -= m; w[a] += m; }
          }
          // drenar: o excesso desce pelo monte e sai no pé dele
          if (P.drena > 0) {
            const ch = P.n * s[hi], e = w[hi] - P.ret * ch;
            if (e > 0 && Math.abs(d) > 0.02) { const m = e * Math.min(0.2, P.drena * dt); w[hi] -= m; if (P.n * s[lo] - w[lo] > m) w[lo] += m; else f[lo] += m; }
          }
        }
        // água livre: do nível mais alto para o mais baixo
        if (f[a] > EPS || f[b] > EPS) {
          const d = base[a] + s[a] + f[a] - base[b] - s[b] - f[b], hi = d > 0 ? a : b, lo = d > 0 ? b : a;
          const m = Math.min(f[hi] * 0.22, Math.abs(d) * 0.22);
          if (m > 0) { t[lo] = (t[lo] * f[lo] + t[hi] * m) / (f[lo] + m + 1e-9); f[hi] -= m; f[lo] += m; }
        }
      }
      if (shaking > 0) shaking -= dt;
    }
    function draw() {
      let anyS = false, anyW = false;
      const sp = soil.geometry.attributes.position.array, sc = soil.geometry.attributes.color.array, sn = soil.geometry.attributes.normal.array;
      const wp = water.geometry.attributes.position.array, wc = water.geometry.attributes.color.array, wn = water.geometry.attributes.normal.array;
      for (let a = 0; a < NN; a++) {
        if (!inside[a]) { sp[a * 3 + 1] = wp[a * 3 + 1] = -0.2; wc[a * 4 + 3] = 0; continue; }
        const temS = s[a] > 0.03, h = base[a] + s[a], sat = temS ? Math.min(1.05, w[a] / (P.n * s[a])) : 0;
        sp[a * 3 + 1] = temS ? h : -0.2;
        const q = 1 - 0.52 * Math.min(1, sat * 1.15);
        sc[a * 3] = cor.r * q; sc[a * 3 + 1] = cor.g * q; sc[a * 3 + 2] = cor.b * q;
        const temW = f[a] > 0.006, tb = Math.min(1, t[a]);
        wp[a * 3 + 1] = h + f[a] + 0.015;
        wc[a * 4] = limpa.r + (turvaC.r - limpa.r) * tb; wc[a * 4 + 1] = limpa.g + (turvaC.g - limpa.g) * tb; wc[a * 4 + 2] = limpa.b + (turvaC.b - limpa.b) * tb;
        wc[a * 4 + 3] = temW ? Math.min(0.88, 0.34 + f[a] * 1.2 + tb * 0.45) : 0;
        anyS = anyS || temS; anyW = anyW || temW;
      }
      normals(sp, sn); normals(wp, wn);
      soil.visible = anyS; water.visible = anyW;
      ['position', 'color', 'normal'].forEach(function (q) { soil.geometry.attributes[q].needsUpdate = true; water.geometry.attributes[q].needsUpdate = true; });
    }
    function normals(p, n) {
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const a = id(i, j), y = p[a * 3 + 1];
        const l = i > 0 && inside[a - 1] ? p[(a - 1) * 3 + 1] : y, r = i + 1 < N && inside[a + 1] ? p[(a + 1) * 3 + 1] : y;
        const u = j > 0 && inside[a - N] ? p[(a - N) * 3 + 1] : y, d = j + 1 < N && inside[a + N] ? p[(a + N) * 3 + 1] : y;
        const nx = l - r, nz = u - d, ny = 2 * C, m = 1 / Math.hypot(nx, ny, nz);
        n[a * 3] = nx * m; n[a * 3 + 1] = ny * m; n[a * 3 + 2] = nz * m;
      }
    }
    // anda no máximo 1/30 s por quadro; parada há 6 s sem ninguém mexer, não gasta nada
    function step(dt) {
      if (quiet > 6) return;
      quiet += dt;
      acc = Math.min(acc + dt, 2 / 60);
      let n = 0;
      while (acc >= 1 / 60) { sub(1 / 60); acc -= 1 / 60; n++; }
      if (n) draw();
    }
    function stats() {
      let so = 0, wo = 0, fr = 0, ca = 0, kk = 0, tb = 0, top = 0, em = 0;
      for (let a = 0; a < NN; a++) { so += s[a]; wo += w[a]; fr += f[a]; kk += k[a] * s[a]; tb += t[a] * f[a]; if (s[a] > 0.05) { ca += P.n * s[a]; em += f[a]; if (f[a] > 0.012) top += s[a]; } }
      return { solo: so * A, poros: wo * A, livre: fr * A, sat: ca ? wo / ca : 0, excesso: ca ? em / ca : 0, pasta: so ? kk / so : 0, turva: fr > EPS ? tb / fr : 0, brilho: so ? top / so : 0 };
    }
    function height(x, z) {
      const i = Math.round((x + R) / C), j = Math.round((z + R) / C);
      if (i < 0 || j < 0 || i >= N || j >= N || !inside[id(i, j)]) return 0;
      const a = id(i, j); return base[a] + s[a] + f[a];
    }
    reset();
    return { g: g, R: R, reset: reset, setSoil: setSoil, addSoil: addSoil, addWater: addWater, stir: stir, shake: shake, wash: wash, step: step, stats: stats, height: height, busy: function () { return quiet < 6; } };
  }
  // palavra para a tela, pela água nos poros e a que sobra
  function estado(q) { return q.solo < 5 ? 'Sem solo' : q.excesso > 0.45 ? 'Encharcado' : q.sat < 0.3 ? 'Seco' : q.sat < 0.62 ? 'Úmido' : 'No ponto'; }

  root.EduSolosSoilPlate = { create: create, estado: estado, SOLO: SOLO };
})(this);
