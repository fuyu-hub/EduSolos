// Motor dos ensaios do EduSolos: materiais e texturas, tudo desenhado em canvas, sem imagens externas.
// O laboratório e cada ensaio criam a sua instância (o laboratório apaga os materiais dele ao sair).
// Cores em sRGB (como no CSS) são convertidas para linear; o renderizador sai em sRGB.
(function (root) {
  function createAmoMats(T) {
    const doc = document;
    let seed = 1234;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

    function col(hex) { return new T.Color(hex).convertSRGBToLinear(); }
    function canvas(w, h) { const c = doc.createElement('canvas'); c.width = w; c.height = h; return c; }
    function texOf(c, srgb) {
      const t = new T.CanvasTexture(c);
      t.wrapS = t.wrapT = T.RepeatWrapping;
      if (srgb !== false) t.encoding = T.sRGBEncoding;
      t.anisotropy = 4;
      t.userData = { c: c };
      return t;
    }
    function tiled(t, rx, ry) {
      const n = t.clone();
      n.repeat.set(rx, ry);
      n.needsUpdate = true;
      return n;
    }
    function draw(w, h, fn, srgb) {
      const c = canvas(w, h), g = c.getContext('2d');
      fn(g, w, h);
      return texOf(c, srgb);
    }
    function speck(g, w, h, n, cols, r0, r1) {
      for (let i = 0; i < n; i++) {
        g.fillStyle = cols[Math.floor(rnd() * cols.length)];
        const r = r0 + rnd() * (r1 - r0);
        g.beginPath(); g.ellipse(rnd() * w, rnd() * h, r, r * (0.5 + rnd() * 0.5), rnd() * 3.14, 0, 6.2832); g.fill();
      }
    }

    // ---- texturas
    const tex = {};
    // granito cinza como o das bancadas da UFCA
    tex.granite = draw(512, 512, function (g, w, h) {
      g.fillStyle = '#a7a39b'; g.fillRect(0, 0, w, h);
      speck(g, w, h, 9000, ['#8f8b84', '#9b978f', '#b4afa6', '#c0bbb1', '#a59f96'], 0.5, 1.6);
      speck(g, w, h, 2200, ['#4a4845', '#57544f', '#3c3a37'], 0.5, 1.4);
      speck(g, w, h, 1500, ['#dfdbd2', '#ebe7df'], 0.4, 1.2);
      speck(g, w, h, 260, ['rgba(140,112,92,.45)', 'rgba(118,96,82,.4)'], 0.8, 2.2);
    });
    // cimento queimado: cinza manchado, marcas de desempenadeira e juntas
    tex.concrete = draw(512, 512, function (g, w, h) {
      g.fillStyle = '#8d8f8c'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) {
        const x = rnd() * w, y = rnd() * h, r = 30 + rnd() * 90;
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        const d = rnd() < 0.5 ? 'rgba(70,72,70,' : 'rgba(168,170,166,';
        gr.addColorStop(0, d + (0.10 + rnd() * 0.12) + ')'); gr.addColorStop(1, d + '0)');
        g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      g.lineCap = 'round';
      for (let i = 0; i < 46; i++) {
        g.strokeStyle = 'rgba(' + (rnd() < 0.5 ? '60,62,60' : '190,192,188') + ',' + (0.05 + rnd() * 0.06) + ')';
        g.lineWidth = 6 + rnd() * 18;
        const x = rnd() * w, y = rnd() * h, a = rnd() * 6.28, L = 60 + rnd() * 140;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * 0.5 + 20, y + Math.sin(a) * L * 0.5 - 20, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
      }
      speck(g, w, h, 1400, ['rgba(40,40,40,.18)', 'rgba(220,220,215,.16)'], 0.4, 1.2);
      g.strokeStyle = 'rgba(60,60,58,.45)'; g.lineWidth = 2;
      g.strokeRect(1, 1, w - 2, h - 2);
    });
    // piso de cerâmica do laboratório: placas de 60 cm cinza-claro, cada uma num tom levemente diferente, com
    // rejunte fino. A textura cobre 2 × 2 placas (120 cm); repetir a cada 120 cm (MT.tiled ou o room de models.js)
    // piso: 4 x 4 placas de 60 cm por repetição (2,40 m), cada uma com um tom levemente diferente (umas mais
    // quentes, outras mais frias) e manchas suaves de porcelanato, para o chão não ficar xadrez de repetição
    tex.piso = draw(512, 512, function (g, w, h) {
      const P = w / 4;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const k = 0.92 + rnd() * 0.11, wq = (rnd() - 0.5) * 8;
        g.fillStyle = 'rgb(' + Math.round(206 * k + wq) + ',' + Math.round(203 * k + wq * 0.4) + ',' + Math.round(196 * k - wq * 0.5) + ')';
        g.fillRect(i * P, j * P, P, P);
        for (let m = 0; m < 5; m++) {
          const cx = i * P + rnd() * P, cy = j * P + rnd() * P, r = 10 + rnd() * 30;
          const rg = g.createRadialGradient(cx, cy, 0, cx, cy, r);
          const c = rnd() < 0.5 ? '255,255,255' : '120,114,104';
          rg.addColorStop(0, 'rgba(' + c + ',0.07)'); rg.addColorStop(1, 'rgba(' + c + ',0)');
          g.save(); g.beginPath(); g.rect(i * P, j * P, P, P); g.clip(); g.fillStyle = rg; g.fillRect(cx - r, cy - r, 2 * r, 2 * r); g.restore();
        }
      }
      speck(g, w, h, 4200, ['rgba(120,116,108,.10)', 'rgba(255,255,255,.14)', 'rgba(150,146,138,.08)'], 0.4, 1.3);
      // rejunte nas bordas de cada placa (metade em cada lado da emenda, para a repetição fechar)
      g.fillStyle = '#9a968e';
      for (let i = 0; i <= 4; i++) { g.fillRect(i * P - 1.2, 0, 2.4, h); g.fillRect(0, i * P - 1.2, w, 2.4); }
    });
    // pintura de parede: quase branca, com manchas largas e bem fracas de rolo (multiplica a cor da parede);
    // repete a cada 2 m
    tex.parede = draw(256, 256, function (g, w, h) {
      g.fillStyle = '#f4f4f4'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) {
        const x = rnd() * w, y = rnd() * h, r = 14 + rnd() * 46, c = rnd() < 0.5 ? '255,255,255' : '214,210,204';
        for (let dx = -w; dx <= w; dx += w) for (let dy = -h; dy <= h; dy += h) {
          const rg = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
          rg.addColorStop(0, 'rgba(' + c + ',0.16)'); rg.addColorStop(1, 'rgba(' + c + ',0)');
          g.fillStyle = rg; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r);
        }
      }
      speck(g, w, h, 900, ['rgba(0,0,0,.035)', 'rgba(255,255,255,.06)'], 0.4, 1.0);
    });
    // reboco da fachada: grão mais grosso e manchas de tempo mais marcadas
    tex.reboco = draw(256, 256, function (g, w, h) {
      g.fillStyle = '#efefef'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) {
        const x = rnd() * w, y = rnd() * h, r = 10 + rnd() * 40, c = rnd() < 0.45 ? '255,255,255' : '206,200,189';
        for (let dx = -w; dx <= w; dx += w) for (let dy = -h; dy <= h; dy += h) {
          const rg = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
          rg.addColorStop(0, 'rgba(' + c + ',0.24)'); rg.addColorStop(1, 'rgba(' + c + ',0)');
          g.fillStyle = rg; g.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r);
        }
      }
      speck(g, w, h, 5000, ['rgba(0,0,0,.06)', 'rgba(255,255,255,.12)', 'rgba(120,110,95,.05)'], 0.4, 1.2);
    });
    // azulejo branco de 15 cm com rejunte cinza (o tanque e a base dos balcões de alvenaria); 4 x 4 peças por repetição
    tex.azulejo = draw(256, 256, function (g, w, h) {
      const P = w / 4;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const k = 0.97 + rnd() * 0.04;
        g.fillStyle = 'rgb(' + Math.round(240 * k) + ',' + Math.round(242 * k) + ',' + Math.round(240 * k) + ')';
        g.fillRect(i * P, j * P, P, P);
      }
      g.fillStyle = '#b9bdbb';
      for (let i = 0; i <= 4; i++) { g.fillRect(i * P - 1, 0, 2, h); g.fillRect(0, i * P - 1, w, 2); }
    });
    // parede pintada em bege claro
    tex.wall = draw(256, 256, function (g, w, h) {
      g.fillStyle = '#ece3d2'; g.fillRect(0, 0, w, h);
      speck(g, w, h, 1800, ['rgba(255,255,255,.18)', 'rgba(160,140,110,.08)'], 0.5, 1.6);
    });
    // forro de PVC branco em réguas
    tex.forro = draw(256, 256, function (g, w, h) {
      g.fillStyle = '#f4f4f1'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) {
        const y = i * 32;
        g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(0, y, w, 2);
        g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(0, y + 2, w, 1);
      }
    });
    // aço inox escovado
    tex.brushed = draw(256, 256, function (g, w, h) {
      g.fillStyle = '#b8bec2'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        const y = rnd() * h, a = 0.04 + rnd() * 0.12;
        g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,' + a + ')' : 'rgba(60,66,70,' + a + ')';
        g.fillRect(0, y, w, 0.6 + rnd() * 1.2);
      }
    });
    // alumínio, um pouco mais claro e com riscos finos
    tex.alum = draw(256, 256, function (g, w, h) {
      g.fillStyle = '#d3d7da'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 700; i++) {
        const y = rnd() * h, a = 0.03 + rnd() * 0.09;
        g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,' + a + ')' : 'rgba(90,96,100,' + a + ')';
        g.fillRect(rnd() * w * 0.5, y, w * (0.3 + rnd() * 0.7), 0.6 + rnd());
      }
    });
    // madeira das mãos de gral e dos bancos
    tex.wood = draw(256, 256, function (g, w, h) {
      g.fillStyle = '#a7683a'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) {
        const x = rnd() * w, a = 0.08 + rnd() * 0.16;
        g.strokeStyle = rnd() < 0.6 ? 'rgba(80,40,18,' + a + ')' : 'rgba(220,160,110,' + a + ')';
        g.lineWidth = 0.8 + rnd() * 2.4;
        g.beginPath(); g.moveTo(x, 0);
        for (let y = 0; y <= h; y += 16) g.lineTo(x + Math.sin(y * 0.03 + i) * 4 + (rnd() - 0.5) * 2, y);
        g.stroke();
      }
    });
    // porcelana: branco com leve variação
    tex.porc = draw(128, 128, function (g, w, h) {
      g.fillStyle = '#f5f3ee'; g.fillRect(0, 0, w, h);
      speck(g, w, h, 240, ['rgba(200,190,170,.10)', 'rgba(255,255,255,.4)'], 1, 4);
    });
    // porcelana fosca do lado de dentro (sem esmalte)
    tex.porcIn = draw(128, 128, function (g, w, h) {
      g.fillStyle = '#e6e1d6'; g.fillRect(0, 0, w, h);
      speck(g, w, h, 900, ['rgba(160,140,110,.16)', 'rgba(255,255,255,.3)', 'rgba(150,110,80,.10)'], 0.5, 1.6);
    });
    // plástico creme da balança centesimal
    tex.plastic = draw(128, 128, function (g, w, h) {
      g.fillStyle = '#ebe6da'; g.fillRect(0, 0, w, h);
      speck(g, w, h, 500, ['rgba(255,255,255,.25)', 'rgba(150,140,120,.08)'], 0.4, 1.2);
    });
    // pintura eletrostática branca da estufa
    tex.paint = draw(128, 128, function (g, w, h) {
      g.fillStyle = '#f0f0ec'; g.fillRect(0, 0, w, h);
      speck(g, w, h, 700, ['rgba(0,0,0,.035)', 'rgba(255,255,255,.4)'], 0.4, 1.1);
    });
    // grade das prateleiras da estufa (com transparência)
    tex.grid = draw(128, 128, function (g, w, h) {
      g.clearRect(0, 0, w, h);
      g.strokeStyle = '#d9dee1'; g.lineWidth = 3;
      for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, h); g.stroke(); }
      g.lineWidth = 5; g.beginPath(); g.moveTo(0, 2); g.lineTo(w, 2); g.moveTo(0, h - 2); g.lineTo(w, h - 2); g.stroke();
    });
    // céu visto pela janela
    tex.sky = draw(128, 256, function (g, w, h) {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#8fbde4'); gr.addColorStop(0.6, '#cfe3f2'); gr.addColorStop(1, '#e8efe4');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#7f9a6c';
      for (let x = 0; x < w; x += 3) { const y = h * 0.74 + Math.sin(x * 0.4) * 6 + Math.sin(x * 1.3) * 3; g.fillRect(x, y, 3, h - y); }
      g.fillStyle = '#9aa894'; g.fillRect(0, h * 0.9, w, h * 0.1);
    });
    // borracha preta
    tex.rubber = draw(64, 64, function (g, w, h) {
      g.fillStyle = '#1d1f21'; g.fillRect(0, 0, w, h);
      speck(g, w, h, 200, ['rgba(255,255,255,.05)', 'rgba(0,0,0,.3)'], 0.4, 1.2);
    });

    // ---- materiais
    function std(o) {
      const p = Object.assign({}, o);
      if (typeof p.color === 'string') p.color = col(p.color);
      if (typeof p.emissive === 'string') p.emissive = col(p.emissive);
      return new T.MeshStandardMaterial(p);
    }
    function basic(o) {
      const p = Object.assign({}, o);
      if (typeof p.color === 'string') p.color = col(p.color);
      return new T.MeshBasicMaterial(p);
    }
    // materiais leves: Lambert para o que é fosco, Phong (brilho simples) para metal, vidro e porcelana.
    // Só granito, madeira, forro, grade e céu têm textura.
    function lam(c, map, x) { return new T.MeshLambertMaterial(Object.assign({ color: col(c), map: map || null }, x || {})); }
    function pho(c, sh, sp, x) { return new T.MeshPhongMaterial(Object.assign({ color: col(c), shininess: sh, specular: col(sp || '#ffffff') }, x || {})); }
    const M = {
      steel: pho('#a9b1b6', 60, '#9aa2a6'),
      steelDark: pho('#7c858b', 40, '#7d858a'),
      alum: pho('#c3c9cd', 55, '#a9b0b4'),
      chrome: pho('#cfd4d7', 110, '#e6e9eb'),
      porc: pho('#f7f5f0', 70, '#c9c9c4'),
      porcIn: pho('#f7f5f0', 70, '#c9c9c4'),
      rubber: lam('#1f2224'),
      wood: lam('#ffffff', tex.wood),
      plastic: lam('#e8e2d4'),
      plasticDark: lam('#363e43'),
      plasticGray: lam('#5d666c'),
      keyGray: lam('#d2d5d3'),
      paint: lam('#eeede8'),
      paintGray: lam('#6f7a80'),
      gasket: lam('#2b2f32'),
      brass: pho('#c99a45', 50, '#b89a5a'),
      mesh: lam('#8a8f8f'),
      glass: pho('#e4f1f5', 90, '#ffffff', { transparent: true, opacity: 0.3, depthWrite: false }),
      glassEdge: pho('#cfe4ea', 90, '#ffffff', { transparent: true, opacity: 0.5, depthWrite: false }),
      frosted: lam('#eef4f6', null, { transparent: true, opacity: 0.6, depthWrite: false }),
      silica: lam('#5e8fd0'),
      grid: lam('#ffffff', tex.grid, { transparent: true, alphaTest: 0.4, side: T.DoubleSide }),
      granite: lam('#ffffff', tiled(tex.granite, 6, 1.2)),
      graniteEdge: lam('#ffffff', tiled(tex.granite, 6, 0.08)),
      concrete: lam('#c6c5bf'),
      piso: lam('#ffffff', tex.piso),
      wall: lam('#e6d8bf', tex.parede),
      wallSide: lam('#ddcfb3', tex.parede),
      forro: lam('#ffffff', tiled(tex.forro, 2, 9)),
      masonry: lam('#ece5d6'),
      azulejo: lam('#ffffff', tex.azulejo),
      plinth: lam('#b9ad97'),
      frame: lam('#f6f6f3'),
      led: basic({ color: '#fdfdf8' }),
      ledHousing: lam('#e6e7e6'),
      sky: basic({ color: '#ffffff', map: tex.sky }),
      shelf: lam('#b49f7c'),
      shelfDark: lam('#8c7a5e'),
      paperTag: lam('#ffffff'),
      foot: lam('#222629')
    };
    tex.sky.encoding = T.sRGBEncoding;

    // ---- visor de sete segmentos (cristal líquido)
    const SEG = { '0': 'abcdef', '1': 'bc', '2': 'abdeg', '3': 'abcdg', '4': 'bcfg', '5': 'acdfg', '6': 'acdefg', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', '-': 'g', ' ': '' };
    function seg7(g, ch, x, y, dw, dh, on, off) {
      const t = Math.max(2, dw * 0.17), sk = dw * 0.1;
      const P = {
        a: [x + t * 0.6, y, dw - t * 1.2, t, 0], d: [x + t * 0.6, y + dh - t, dw - t * 1.2, t, 0], g: [x + t * 0.6, y + dh / 2 - t / 2, dw - t * 1.2, t, 0],
        f: [x, y + t * 0.6, t, dh / 2 - t * 0.9, 1], b: [x + dw - t, y + t * 0.6, t, dh / 2 - t * 0.9, 1],
        e: [x, y + dh / 2 + t * 0.3, t, dh / 2 - t * 0.9, 1], c: [x + dw - t, y + dh / 2 + t * 0.3, t, dh / 2 - t * 0.9, 1]
      };
      const lit = SEG[ch] || '';
      Object.keys(P).forEach(function (k) {
        const s = P[k];
        g.fillStyle = lit.indexOf(k) >= 0 ? on : off;
        g.save(); g.translate(sk * (1 - (s[1] - y) / dh), 0);
        g.beginPath();
        if (s[4] === 0) { g.moveTo(s[0], s[1] + s[3] / 2); g.lineTo(s[0] + s[3] / 2, s[1]); g.lineTo(s[0] + s[2] - s[3] / 2, s[1]); g.lineTo(s[0] + s[2], s[1] + s[3] / 2); g.lineTo(s[0] + s[2] - s[3] / 2, s[1] + s[3]); g.lineTo(s[0] + s[3] / 2, s[1] + s[3]); }
        else { g.moveTo(s[0] + s[2] / 2, s[1]); g.lineTo(s[0] + s[2], s[1] + s[2] / 2); g.lineTo(s[0] + s[2], s[1] + s[3] - s[2] / 2); g.lineTo(s[0] + s[2] / 2, s[1] + s[3]); g.lineTo(s[0], s[1] + s[3] - s[2] / 2); g.lineTo(s[0], s[1] + s[2] / 2); }
        g.closePath(); g.fill(); g.restore();
      });
    }
    // texto como "12,34" com a unidade ao lado; ok = sinal de estável
    function lcdTex(o) {
      o = Object.assign({ w: 320, h: 96, digits: 6, unit: 'g', bg: '#b7c2b0', on: '#1b221e', off: 'rgba(27,34,30,.07)', label: '' }, o);
      const c = canvas(o.w, o.h);
      const t = texOf(c);
      function paint(txt, stable) {
        const g = c.getContext('2d');
        const W = o.w, H = o.h;
        const gr = g.createLinearGradient(0, 0, 0, H);
        gr.addColorStop(0, o.bg); gr.addColorStop(1, o.bg2 || (o.bg === '#b7c2b0' ? '#a3ad9b' : o.bg));
        g.fillStyle = gr; g.fillRect(0, 0, W, H);
        g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4; g.strokeRect(2, 2, W - 4, H - 4);
        const unitW = W * 0.13, dh = H * 0.6, dw = dh * 0.5, gap = dw * 0.32, y = H * 0.24;
        // separa dígitos e vírgula
        const chars = []; let commaAt = -1;
        String(txt).split('').forEach(function (ch) { if (ch === ',' || ch === '.') commaAt = chars.length; else chars.push(ch); });
        while (chars.length < o.digits) { chars.unshift(' '); if (commaAt >= 0) commaAt++; }
        const total = o.digits * (dw + gap);
        let x = W - unitW - 10 - total;
        for (let i = 0; i < chars.length; i++) {
          seg7(g, chars[i], x, y, dw, dh, o.on, o.off);
          if (commaAt === i + 1) { g.fillStyle = o.on; g.beginPath(); g.arc(x + dw + gap * 0.45, y + dh - 2, Math.max(2, dw * 0.12), 0, 6.3); g.fill(); }
          x += dw + gap;
        }
        g.fillStyle = o.on; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
        g.font = '600 ' + Math.round(H * 0.26) + 'px Arial, sans-serif';
        g.fillText(o.unit, W - unitW - 2, y + dh);
        g.font = '600 ' + Math.round(H * 0.15) + 'px Arial, sans-serif';
        g.fillStyle = stable ? o.on : o.off;
        g.fillText('→0←', 10, H * 0.2);
        if (o.label) { g.fillStyle = o.on; g.fillText(o.label, W - unitW - 2, H * 0.2); }
        g.fillStyle = stable ? o.on : o.off;
        g.beginPath(); g.arc(14, H * 0.6, H * 0.06, 0, 6.3); g.fill();
        t.needsUpdate = true;
      }
      t.userData.paint = paint;
      paint('0', true);
      return t;
    }
    // placa com texto (etiquetas, marca de modelo, números)
    function plateTex(lines, o) {
      o = Object.assign({ w: 256, h: 96, bg: '#ffffff', fg: '#14213d', font: 'Arial, sans-serif', align: 'center', weight: 600 }, o);
      return draw(o.w, o.h, function (g, W, H) {
        if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, W, H); } else g.clearRect(0, 0, W, H);
        g.fillStyle = o.fg; g.textAlign = o.align; g.textBaseline = 'middle';
        const n = lines.length;
        lines.forEach(function (ln, i) {
          let sz = Math.round(H / n * (i === 0 ? 0.62 : 0.5));
          g.font = o.weight + ' ' + sz + 'px ' + o.font;
          const mw = g.measureText(ln).width, lim = W - 20;
          if (mw > lim) { sz = Math.floor(sz * lim / mw); g.font = o.weight + ' ' + sz + 'px ' + o.font; }
          g.fillText(ln, o.align === 'left' ? 10 : W / 2, H * (i + 0.55) / n);
        });
      });
    }

    return { T: T, col: col, std: std, lam: lam, pho: pho, basic: basic, tex: tex, M: M, tiled: tiled, draw: draw, lcdTex: lcdTex, plateTex: plateTex };
  }
  root.EduSolosMats = createAmoMats;
  root.EduSolosAmoMats = createAmoMats;   // nome antigo, ainda aceito
})(this);
