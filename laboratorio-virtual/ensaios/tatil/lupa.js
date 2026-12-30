// Ensaio 2, Identificação tátil-visual: a vista ampliada do punhado esfregado entre o dedo e o polegar.
// Um corte em 2D (canvas): a pele de baixo fica parada, a de cima anda com o mouse (ou sozinha, num vaivém,
// quando o mouse para), e os grãos rolam no meio. O atrito muda pelo solo:
//   areia: poucos grãos grandes e angulosos; a pele prende, estica e solta aos trancos (atrito alto, áspero);
//   silte: muitos grãos pequenos e redondos; desliza com alguma resistência (macio, sedoso);
//   argila: grãos finíssimos numa camada contínua; a pele desliza quase livre (fino como talco).
// O medidor ao lado mostra a resistência que a pele sente, medida do próprio movimento.
// Expõe EduSolosTatLupa({ doc, parent }) -> { open(id, cor, letra), step(dt, dx) -> { r, d }, close(), isOpen() }.
(function (root) {
  const CFG = {
    arenoso: { n: 22, r: [11, 18], sides: [5, 8], gap: 38, follow: 0.03, slip: 34, jump: 0.45, base: 0, nome: 'Grãos grandes e angulosos' },
    siltoso: { n: 230, r: [2.8, 4.8], sides: [9, 12], gap: 24, follow: 0.2, slip: 0, jump: 0, base: 0.75, nome: 'Grãos pequenos e arredondados' },
    argiloso: { n: 900, r: [1.0, 1.8], sides: [10, 12], gap: 16, follow: 0.62, slip: 0, jump: 0, base: 0.95, nome: 'Grãos finíssimos, uma pasta seca contínua' }
  };
  const W = 520, H = 300, CX = 220, CY = 150, CR = 138, X0 = CX - CR - 20, SPAN = 2 * CR + 40;

  function hex(c) { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgb(a, k, al) { return 'rgba(' + Math.round(Math.min(255, a[0] * k)) + ',' + Math.round(Math.min(255, a[1] * k)) + ',' + Math.round(Math.min(255, a[2] * k)) + ',' + (al == null ? 1 : al) + ')'; }

  function create(o) {
    const doc = o.doc;
    const el = doc.createElement('div');
    el.className = 'tat-lupa'; el.hidden = true;
    el.innerHTML = '<canvas width="' + W + '" height="' + H + '"></canvas><p class="tat-lupa-t"></p>';
    o.parent.appendChild(el);
    const cv = el.querySelector('canvas'), cap = el.querySelector('.tat-lupa-t');
    const g = cv.getContext ? cv.getContext('2d') : null;
    let st = null;

    function open(id, cor, k) {
      const c = CFG[id] || CFG.siltoso;
      let s = 7 + id.length * 13;
      const rnd = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
      const base = hex(cor || '#a07050');
      const grains = [];
      for (let i = 0; i < c.n; i++) {
        const r = c.r[0] + rnd() * (c.r[1] - c.r[0]);
        const n = c.sides[0] + Math.floor(rnd() * (c.sides[1] - c.sides[0] + 1));
        const v = [];
        for (let j = 0; j < n; j++) v.push(c.sides[1] <= 8 ? 0.72 + rnd() * 0.36 : 0.92 + rnd() * 0.1);
        // a areia tem grãos de quartzo claros e alguns escuros; os outros variam pouco em torno da cor do solo
        let col;
        const kc = 0.8 + rnd() * 0.32;
        if (id === 'arenoso') { const q = rnd(); col = q < 0.3 ? [236, 228, 208] : q < 0.42 ? [96, 80, 62] : base.map(function (x) { return x * kc; }); }
        else col = base.map(function (x) { return x * kc; });
        const yr = Math.max(0, c.gap / 2 - r);
        grains.push({ x0: rnd() * SPAN, y: (id === 'arenoso' ? 0 : (rnd() * 2 - 1) * yr), r: r, v: v, a0: rnd() * 6.28, col: col, jy: 0 });
      }
      st = { id: id, c: c, k: k, base: base, grains: grains, xt: 0, xa: 0, phase: 0, idle: 1, slipT: 0, res: 0, d: 0, t: 0, sparks: [] };
      // no celular e no tablet o HUD tem a classe mob: o gesto é com o dedo
      const toque = !!(o.parent && o.parent.classList && o.parent.classList.contains('mob'));
      cap.textContent = 'Vista ampliada · amostra ' + k + ' entre o dedo e o polegar · ' + (toque ? 'arraste o dedo para os lados' : 'mova o mouse para os lados');
      el.hidden = false;
      draw();
    }
    function close() { st = null; el.hidden = true; }

    function step(dt, dx) {
      if (!st) return { r: 0, d: 0 };
      const c = st.c;
      st.t += dt;
      // alvo: o mouse; sem mouse por um instante, um vaivém sozinho
      if (dx) { st.idle = 0; st.xt = Math.max(-70, Math.min(70, st.xt + dx * 0.8)); }
      else {
        st.idle += dt;
        if (st.idle > 0.35) { st.phase += dt * 2.6; st.xt += (55 * Math.sin(st.phase) - st.xt) * Math.min(1, dt * 6); }
      }
      const x1 = st.xa, s = st.xt - st.xa, f = Math.min(1, dt * 60);
      if (c.slip) {
        // areia: a pele prende nos grãos e só solta quando a tensão passa do limite (trancos)
        if (st.slipT > 0) { st.slipT -= dt; st.xa += s * c.jump * f; }
        else if (Math.abs(s) > c.slip) {
          st.slipT = 0.09; if (o.onSlip) o.onSlip();
          st.grains.forEach(function (gr) { gr.jy = (Math.random() - 0.5) * 3; });
          for (let i = 0; i < 4; i++) st.sparks.push({ x: CX - 90 + Math.random() * 180, y: CY + (Math.random() - 0.5) * c.gap, l: 0.25 });
        } else st.xa += s * c.follow * f;
      } else st.xa += s * c.follow * f + (st.id === 'siltoso' ? Math.sin(st.t * 37) * 0.25 : 0);
      const dxa = st.xa - x1;
      st.d += Math.abs(dxa);
      // o medidor sobe rápido e desce devagar, para o tranco da areia ficar legível
      const rt = Math.min(1, Math.abs(st.xt - st.xa) / 40);
      st.res += (rt - st.res) * Math.min(1, dt * (rt > st.res ? 10 : 2.2));
      st.grains.forEach(function (gr) { gr.jy *= 0.85; });
      st.sparks = st.sparks.filter(function (p) { p.l -= dt; return p.l > 0; });
      draw();
      return { r: st.res, d: st.d };
    }

    function skin(y0, up, off) {
      // pele: faixa cor de pele com as linhas da digital, que andam com o deslocamento
      const y1 = up ? y0 - 80 : y0 + 80;
      const gr = g.createLinearGradient(0, y0, 0, y1);
      gr.addColorStop(0, '#d79b7f'); gr.addColorStop(1, '#b97c63');
      g.fillStyle = gr;
      g.fillRect(CX - CR, Math.min(y0, y1), 2 * CR, Math.abs(y1 - y0));
      g.strokeStyle = 'rgba(120,64,44,.35)'; g.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const yy = y0 + (up ? -1 : 1) * (7 + i * 12);
        g.beginPath();
        for (let x = CX - CR; x <= CX + CR; x += 6) g.lineTo(x, yy + Math.sin((x - off) * 0.09) * 2.2);
        g.stroke();
      }
    }
    function draw() {
      if (!g || !st) return;
      const c = st.c, yT = CY - c.gap / 2, yB = CY + c.gap / 2;
      g.clearRect(0, 0, W, H);
      g.save();
      g.beginPath(); g.arc(CX, CY, CR, 0, 6.2832); g.clip();
      g.fillStyle = '#20282c'; g.fillRect(CX - CR, CY - CR, 2 * CR, 2 * CR);
      g.fillStyle = '#4a3328'; g.fillRect(CX - CR, yT, 2 * CR, yB - yT);
      skin(yB, false, 0);
      skin(yT, true, st.xa);
      // camada contínua (silte e argila): o pó fino entre as peles, com riscos que se arrastam
      if (c.base) {
        g.fillStyle = rgb(st.base, 0.95, c.base); g.fillRect(CX - CR, yT, 2 * CR, yB - yT);
        g.strokeStyle = rgb(st.base, 1.25, 0.35 * c.base); g.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
          const yy = yT + (i + 0.5) * (yB - yT) / 5, sh = st.xa * (i + 0.5) / 5;
          g.beginPath();
          for (let x = -40; x < 2 * CR + 40; x += 22) { const xx = CX - CR + ((x + sh) % (2 * CR + 40) + 2 * CR + 40) % (2 * CR + 40) - 20; g.moveTo(xx, yy); g.lineTo(xx + 12, yy); }
          g.stroke();
        }
      }
      // grãos: rolam no meio, metade do caminho da pele de cima
      st.grains.forEach(function (gr) {
        const fy = st.id === 'arenoso' ? 0.5 : 0.5 + gr.y / c.gap;
        const x = X0 + (((gr.x0 + st.xa * fy) % SPAN) + SPAN) % SPAN, y = CY + gr.y + gr.jy;
        const a = gr.a0 + st.xa * fy / gr.r;
        g.fillStyle = rgb(gr.col, 1);
        if (gr.r < 2.2) { g.fillRect(x - gr.r, y - gr.r, gr.r * 2, gr.r * 2); return; }
        g.beginPath();
        gr.v.forEach(function (k, j) { const t = a + j * 6.2832 / gr.v.length; g.lineTo(x + Math.cos(t) * gr.r * k, y + Math.sin(t) * gr.r * k); });
        g.closePath(); g.fill();
        if (gr.r > 6) { g.strokeStyle = 'rgba(40,28,18,.45)'; g.lineWidth = 1; g.stroke(); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.arc(x - gr.r * 0.3, y - gr.r * 0.3, gr.r * 0.22, 0, 6.28); g.fill(); }
      });
      // riscos do tranco na areia
      g.strokeStyle = 'rgba(255,246,220,.85)'; g.lineWidth = 1.5;
      st.sparks.forEach(function (p) { g.beginPath(); g.moveTo(p.x - 6, p.y); g.lineTo(p.x + 6, p.y - 1); g.stroke(); });
      g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '13px sans-serif';
      g.fillText('dedo', CX - 18, yT - 46); g.fillText('polegar', CX - 26, yB + 56);
      g.restore();
      g.strokeStyle = '#cfd6da'; g.lineWidth = 6; g.beginPath(); g.arc(CX, CY, CR, 0, 6.2832); g.stroke();
      // medidor da resistência ao esfregar
      const mx = 430, my = 52, mh = 200;
      g.fillStyle = 'rgba(13,21,25,.72)'; g.fillRect(mx - 14, my - 34, 92, mh + 70);
      g.fillStyle = '#f1f4fb'; g.font = '12px sans-serif'; g.fillText('resistência', mx - 6, my - 16); g.fillText('ao esfregar', mx - 6, my - 2);
      g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(mx + 16, my + 8, 24, mh);
      const hgt = mh * st.res;
      g.fillStyle = st.res > 0.55 ? '#e8a33d' : st.res > 0.22 ? '#d6c55a' : '#6fc38a';
      g.fillRect(mx + 16, my + 8 + mh - hgt, 24, hgt);
    }

    return { open: open, step: step, close: close, isOpen: function () { return !!st; }, el: el, canvas: cv, CFG: CFG };
  }
  root.EduSolosTatLupa = create;
})(this);
