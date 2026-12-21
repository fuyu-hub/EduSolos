// Mobiliário interno e equipamentos de parede/apoio da Sala Completa (engine/labroom.js).
(function (root) {
  'use strict';

  root.EduSolosModels = root.EduSolosModels || {};

  // ---- Conteúdo dinâmico do quadro branco conforme o ensaio ativo ('amo' | 'tat' | 'umi' | 'geral')
  const BOARD_CONTENT = {
    amo: {
      title: 'ENSAIO 1 — AMOSTRAGEM E PREPARAÇÃO',
      sub: 'ABNT NBR 6457 • Preparação de amostras de solo',
      lines: [
        '1. Secagem prévia ao ar e desagregação no almofariz',
        '2. Repartição no repartidor de amostras (Jones)',
        '3. Peneiramento nas peneiras #4 (4,8 mm) e #10 (2,0 mm)',
        '4. Determinação da umidade higroscópica em cápsulas'
      ],
      formula: 'wh = (Mh − Ms) / Ms × 100   |   Estufa: 105–110 °C'
    },
    tat: {
      title: 'ENSAIO 2 — IDENTIFICAÇÃO TÁTIL-VISUAL',
      sub: 'ABNT NBR 6502 • Classificação preliminar de solos',
      lines: [
        '1. Observação da cor, odor e textura (fração grossa/fina)',
        '2. Teste de dilatância (agitação na palma da mão)',
        '3. Teste de tenacidade (rolinho de 3 mm na placa)',
        '4. Resistência seca do torrão entre os dedos'
      ],
      formula: 'Areia (granular)  •  Silte (dilatante)  •  Argila (plástica)'
    },
    umi: {
      title: 'ENSAIO 3 — UMIDADE (MÉTODOS RÁPIDOS)',
      sub: 'DNER-ME 052 (Speedy) • Queima com álcool • Frigideira',
      lines: [
        '1. Speedy: solo + ampola CaC₂ + esferas → ler manômetro',
        '2. Álcool etílico: 3 queimas sucessivas até massa constante',
        '3. Frigideira: aquecimento com teste de vapor na placa de vidro',
        '4. Comparar teor de umidade entre os métodos'
      ],
      formula: 'w = Mw / Ms × 100  (%)'
    },
    geral: {
      title: 'ENSAIOS DA SEMANA — GEOTECNIA',
      sub: 'Laboratório de Mecânica dos Solos • EduSolos',
      lines: [
        '1. Amostragem e preparação de amostras (NBR 6457)',
        '2. Identificação tátil-visual de solos (NBR 6502)',
        '3. Teor de umidade — métodos rápidos (Speedy / Álcool / Frigideira)',
        '• Uso obrigatório de jaleco e calçado fechado'
      ],
      formula: 'w = Mw / Ms × 100   |   e = Vv / Vs   |   S = Vw / Vv'
    }
  };

  function makeBoardTex(T, ensaio) {
    const info = BOARD_CONTENT[ensaio] || BOARD_CONTENT.geral;
    const cv = document.createElement('canvas');
    cv.width = 768; cv.height = 480;
    const gc = cv.getContext('2d');
    gc.fillStyle = '#fbfcfd'; gc.fillRect(0, 0, 768, 480);
    // leve brilho / reflexo de quadro melamínico limpo
    const grad = gc.createLinearGradient(0, 0, 768, 480);
    grad.addColorStop(0, 'rgba(255,255,255,0.45)');
    grad.addColorStop(0.5, 'rgba(220,230,240,0.08)');
    grad.addColorStop(1, 'rgba(200,210,220,0.16)');
    gc.fillStyle = grad; gc.fillRect(0, 0, 768, 480);
    // faixa de cabeçalho sutil
    gc.fillStyle = '#eef4fb'; gc.fillRect(24, 22, 720, 96);
    gc.fillStyle = '#1d4ed8'; gc.fillRect(24, 22, 8, 96);
    gc.fillStyle = '#1e3a8a'; gc.font = 'bold 30px sans-serif';
    gc.fillText(info.title, 48, 60);
    gc.fillStyle = '#475569'; gc.font = '20px sans-serif';
    gc.fillText(info.sub, 48, 96);
    // itens do roteiro
    gc.fillStyle = '#1f2937'; gc.font = '24px sans-serif';
    info.lines.forEach(function (t, i) {
      gc.fillText(t, 44, 174 + i * 54);
    });
    // caixa de fórmula em destaque embaixo
    gc.strokeStyle = '#b91c1c'; gc.lineWidth = 2.5;
    gc.strokeRect(36, 392, 696, 58);
    gc.fillStyle = '#b91c1c'; gc.font = 'bold 24px sans-serif';
    gc.fillText(info.formula, 54, 429);
    const tex = new T.CanvasTexture(cv);
    tex.encoding = T.sRGBEncoding; tex.anisotropy = 8;
    return tex;
  }

  // ---- 1. Quadro branco com moldura de alumínio, cantoneiras, calha, apagador, 3 marcadores e texto por ensaio
  function buildQuadroBranco(ctx, g, opts) {
    const T = ctx.T, B = ctx.K.box, K = ctx.K, MT = ctx.MT;
    const o = opts || {};
    const W = 186, H = 114;
    const aluM = new T.MeshPhongMaterial({ color: MT.col('#c7ced4'), shininess: 90, specular: MT.col('#ffffff') });
    const cornerM = MT.lam('#3b4248');

    // moldura periférica em 4 perfis + 4 cantoneiras escuras (frente em +Z)
    B(g, -W / 2, 0, 0, W, 2.4, 3.2, aluM, false);
    B(g, -W / 2, 0, H - 3.2, W, 2.4, 3.2, aluM, false);
    B(g, -W / 2, 0, 3.2, 3.2, 2.4, H - 6.4, aluM, false);
    B(g, W / 2 - 3.2, 0, 3.2, 3.2, 2.4, H - 6.4, aluM, false);
    [[-W / 2 - 0.2, -0.2], [W / 2 - 3.4, -0.2], [-W / 2 - 0.2, H - 3.4], [W / 2 - 3.4, H - 3.4]].forEach(function (q) {
      B(g, q[0], -0.1, q[1], 3.6, 2.8, 3.6, cornerM, false);
    });
    // fundo + superfície melamínica impressa com o roteiro do ensaio
    B(g, -W / 2 + 3.2, 0.2, 3.2, W - 6.4, 1.4, H - 6.4, MT.lam('#eef1f4'), false);
    const tex = makeBoardTex(T, o.ensaio || 'geral');
    const face = new T.Mesh(new T.PlaneGeometry(W - 7, H - 7), new T.MeshLambertMaterial({ map: tex }));
    face.position.set(0, H / 2, 2.0); g.add(face);

    // calha porta-marcadores + apagador + 3 marcadores coloridos (azul, preto, vermelho)
    B(g, -W / 2 + 10, 0, -2.2, W - 20, 7.6, 2.2, aluM, false);
    B(g, -W / 2 + 10, 6.8, -0.2, W - 20, 0.8, 1.8, aluM, false);
    // apagador retangular (corpo cinza + feltro escuro)
    B(g, -54, 1.6, 0.0, 14, 4.6, 2.2, MT.lam('#343c44'), false);
    B(g, -54, 1.6, 2.2, 14, 4.6, 1.8, MT.lam('#2563eb'), false);
    // 3 marcadores com corpo branco e tampa colorida
    [['#1d4ed8', -24], ['#181c20', -6], ['#b91c1c', 12]].forEach(function (mk) {
      const body = K.cyl(g, mk[1], 4.2, 0.9, 0.82, 9.2, MT.lam('#f4f6f8'), 12);
      if (body) { body.rotation.z = Math.PI / 2; }
      const cap = K.cyl(g, mk[1] + 5.8, 4.2, 0.9, 0.88, 3.2, MT.lam(mk[0]), 12);
      if (cap) { cap.rotation.z = Math.PI / 2; }
    });
  }

  // ---- 2. Mural de cortiça com avisos + relógio analógico de parede
  function buildMuralRelogio(ctx, g) {
    const T = ctx.T, B = ctx.K.box, K = ctx.K, M = ctx.M, MT = ctx.MT;
    const woodM = M.wood || MT.lam('#8a6b47');

    // moldura de madeira chanfrada + painel de cortiça com avisos e tachinhas
    B(g, -57, 0, 0, 114, 2.6, 86, woodM);
    const cv = document.createElement('canvas'); cv.width = 384; cv.height = 288;
    const gc = cv.getContext('2d');
    gc.fillStyle = '#b98a57'; gc.fillRect(0, 0, 384, 288);
    let sd = 42;
    function rn() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
    for (let i = 0; i < 3500; i++) {
      gc.fillStyle = i % 2 ? 'rgba(110,70,30,0.24)' : 'rgba(235,195,145,0.24)';
      gc.fillRect(rn() * 384, rn() * 288, 2, 2);
    }
    [
      [24, 22, 102, 134, '#ffffff', 'NORMAS EPI'],
      [144, 34, 90, 104, '#fef08a', 'AVISO'],
      [252, 20, 104, 132, '#ffffff', 'HORÁRIOS'],
      [40, 174, 136, 86, '#dbeafe', 'CALENDÁRIO'],
      [204, 168, 144, 92, '#ffffff', 'CONTATOS']
    ].forEach(function (q, idx) {
      gc.fillStyle = 'rgba(0,0,0,0.16)'; gc.fillRect(q[0] + 4, q[1] + 4, q[2], q[3]);
      gc.fillStyle = q[4]; gc.fillRect(q[0], q[1], q[2], q[3]);
      gc.fillStyle = '#1e3a8a'; gc.font = 'bold 13px sans-serif'; gc.fillText(q[5], q[0] + 10, q[1] + 22);
      gc.fillStyle = 'rgba(60,70,80,0.5)';
      for (let k = 0; k < 5; k++) gc.fillRect(q[0] + 10, q[1] + 32 + k * 12, q[2] - 22 - (k % 2) * 14, 3);
      gc.fillStyle = ['#dc2626', '#2563eb', '#16a34a'][idx % 3];
      gc.beginPath(); gc.arc(q[0] + q[2] / 2, q[1] + 7, 4.5, 0, Math.PI * 2); gc.fill();
    });
    const mt = new T.CanvasTexture(cv); mt.encoding = T.sRGBEncoding;
    const cork = new T.Mesh(new T.PlaneGeometry(107, 79), new T.MeshLambertMaterial({ map: mt }));
    cork.position.set(0, 43, 2.75); g.add(cork);

    // relógio analógico redondo acima do mural
    const rim = new T.Mesh(new T.CylinderGeometry(16, 16, 3.6, 32), MT.lam('#272e35'));
    rim.rotation.x = Math.PI / 2; rim.position.set(0, 108, 1.8); g.add(rim);
    const cv2 = document.createElement('canvas'); cv2.width = 256; cv2.height = 256;
    const g2 = cv2.getContext('2d');
    g2.fillStyle = '#ffffff'; g2.beginPath(); g2.arc(128, 128, 122, 0, Math.PI * 2); g2.fill();
    g2.strokeStyle = '#1e293b';
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      g2.lineWidth = i % 3 === 0 ? 6 : 3;
      g2.beginPath(); g2.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96);
      g2.lineTo(128 + Math.sin(a) * 114, 128 - Math.cos(a) * 114); g2.stroke();
    }
    g2.lineWidth = 8; g2.beginPath(); g2.moveTo(128, 128); g2.lineTo(128 + 52, 128 + 34); g2.stroke();
    g2.lineWidth = 5; g2.beginPath(); g2.moveTo(128, 128); g2.lineTo(128 - 18, 128 - 84); g2.stroke();
    g2.strokeStyle = '#dc2626'; g2.lineWidth = 2.5; g2.beginPath(); g2.moveTo(128, 128); g2.lineTo(128 - 70, 128 + 40); g2.stroke();
    g2.fillStyle = '#111827'; g2.beginPath(); g2.arc(128, 128, 7, 0, Math.PI * 2); g2.fill();
    const ct = new T.CanvasTexture(cv2); ct.encoding = T.sRGBEncoding;
    const dial = new T.Mesh(new T.CircleGeometry(14.4, 32), new T.MeshBasicMaterial({ map: ct }));
    dial.position.set(0, 108, 3.7); g.add(dial);
  }

  // ---- 3. Estante de aço azul (almoxarifado) com 5 prateleiras, vidrarias, peneiras, caixas e frascos âmbar
  function buildEstanteAco(ctx, g) {
    const B = ctx.K.box, K = ctx.K, M = ctx.M, MT = ctx.MT;
    const W = 124, D = 44;
    const azuM = new ctx.T.MeshPhongMaterial({ color: MT.col('#2b5ca6'), shininess: 50, specular: MT.col('#9ec0f5') });
    const acoM = M.steel || MT.lam('#bfc6cc');
    const vidM = MT.pho ? MT.pho('#dff0f5', 110, '#ffffff', { transparent: true, opacity: 0.36, depthWrite: false }) : M.glass;

    // 4 cantoneiras perfuradas + sapatas plásticas + 5 prateleiras dobradas
    [[0, 0], [W - 4, 0], [0, D - 4], [W - 4, D - 4]].forEach(function (q) {
      B(g, q[0], q[1], 0, 4.4, 4.4, 1.8, M.foot || MT.lam('#222'), false);
      B(g, q[0], q[1], 1.8, 4, 4, 196.2, azuM);
    });
    [10, 54, 98, 142, 186].forEach(function (z) {
      B(g, 0, 0, z, W, D, 2.2, azuM);
      B(g, 0, D - 0.6, z - 2.6, W, 1.0, 4.8, azuM, false);
    });

    // nível 1: caixas plásticas organizadoras (amarela e marrom)
    B(g, 6, 4, 12.2, 52, 36, 30, MT.lam('#e2b52b'));
    B(g, 64, 4, 12.2, 52, 36, 30, MT.lam('#7a4f2c'));
    // nível 2: béqueres e provetas de vidro
    [[14, 8.5], [32, 6.8], [49, 10.2], [67, 7.6]].forEach(function (q) {
      K.lathe(g, q[0], 20, 56.2, [[0.01, 0], [q[1], 0], [q[1], q[1] * 1.5], [q[1] + 0.7, q[1] * 1.5 + 1], [q[1] - 0.4, q[1] * 1.5 + 1], [q[1] - 0.4, 0.5], [0.01, 0.5]], vidM, 18);
    });
    [84, 94, 104, 114].forEach(function (x, i) {
      K.cyl(g, x, 24, 56.2, 5, 1.5, vidM, 12);
      K.cyl(g, x, 24, 57.7, 3.1, 32 + i * 3, vidM, 12);
    });
    // nível 3: 2 pilhas de peneiras de latão e inox
    for (let k = 0; k < 5; k++) K.cyl(g, 32, 22, 100.2 + k * 6, 15, 6, k % 2 ? (M.brass || MT.lam('#c99a45')) : acoM, 24, null, true);
    for (let k = 0; k < 4; k++) K.cyl(g, 82, 22, 100.2 + k * 6, 13, 6, acoM, 24, null, true);
    // nível 4: estojos de madeira + frascos âmbar de reagentes
    B(g, 6, 6, 144.2, 46, 30, 18, M.wood || MT.lam('#8a6b47'));
    B(g, 56, 8, 144.2, 30, 26, 14, M.wood || MT.lam('#8a6b47'));
    [96, 106, 116].forEach(function (x) {
      K.cyl(g, x, 20, 144.2, 3.8, 14, MT.lam('#7a3f16'), 14);
      K.cyl(g, x, 20, 158.2, 2.2, 3.2, MT.lam('#1e2226'), 12);
    });
    // nível 5: caixas de arquivo / papelão
    B(g, 4, 4, 188.2, 56, 36, 22, MT.lam('#c49a63'));
    B(g, 64, 6, 188.2, 50, 32, 16, MT.lam('#b88d58'));
  }

  // ---- 4. Extintor de incêndio PQS 6 kg com válvula, manômetro, mangueira e placa fotoluminescente
  function buildExtintor(ctx, g) {
    const T = ctx.T, B = ctx.K.box, K = ctx.K, MT = ctx.MT, M = ctx.M;
    const redM = new T.MeshPhongMaterial({ color: MT.col('#c81e1e'), shininess: 75, specular: MT.col('#ffaaaa') });
    const darkM = MT.lam('#202428');
    const brassM = M.brass || MT.lam('#c89c42');

    // suporte de parede + cilindro pressurizado torneado
    B(g, -6, 0, 44, 12, 2.4, 12, darkM, false);
    const pts = [
      [0.01, 0], [7.8, 0], [8.2, 1.8], [8.2, 46], [7.6, 49.5], [5.4, 52.5], [2.4, 54], [2.4, 56], [0.01, 56]
    ].map(function (q) { return new T.Vector2(q[0], q[1]); });
    const body = new T.Mesh(new T.LatheGeometry(pts, 24), redM);
    body.position.set(0, 20, 10); body.castShadow = true; g.add(body);

    // rótulo técnico branco frontal enrolado no cilindro
    const lblTex = MT.plateTex(['EXTINTOR ABC', 'PÓ QUÍMICO 6 kg'], { w: 256, h: 128, bg: '#f8fafc', fg: '#b91c1c', weight: 700 });
    const lbl = new T.Mesh(new T.CylinderGeometry(8.35, 8.35, 16, 20, 1, true, -0.75, 1.5), new T.MeshLambertMaterial({ map: lblTex }));
    lbl.position.set(0, 48, 10); g.add(lbl);

    // válvula de latão + gatilho duplo + mini manômetro + mangueira curva com difusor
    K.cyl(g, 0, 10, 76, 2.1, 4.5, brassM, 14);
    B(g, -2.2, 8, 80, 4.4, 7.5, 2.4, darkM, false);
    K.rod(g, [0, 10, 81.5], [0, 19, 85], 0.9, darkM, 8);
    K.cyl(g, -2.5, 11.5, 78, 1.5, 1.0, MT.lam('#e8f5e9'), 12);
    K.rod(g, [2.2, 10, 78], [10.5, 12, 68], 1.05, darkM, 10);
    K.rod(g, [10.5, 12, 68], [10.5, 14, 34], 1.05, darkM, 10);
    K.cyl(g, 10.5, 14, 28, 1.9, 6.5, darkM, 12);

    // placa de sinalização fotoluminescente acima do extintor
    B(g, -13, 0.2, 102, 26, 0.8, 26, redM, false);
    const sTex = MT.plateTex(['EXTINTOR', 'ABC'], { w: 192, h: 192, bg: '#dc2626', fg: '#fef9c3', weight: 700 });
    const sign = new T.Mesh(new T.PlaneGeometry(23, 23), new T.MeshBasicMaterial({ map: sTex, toneMapped: false }));
    sign.position.set(0, 115, 1.15); g.add(sign);
  }

  // ---- 5. Conjunto de lixeiras (comum cinza + resíduo de solo verde) com tampa articulada, pedal antiderrapante e rótulo curvo
  function buildLixeirasLab(ctx, g) {
    const T = ctx.T, B = ctx.K.box, K = ctx.K, MT = ctx.MT, M = ctx.M;
    const chromeM = M.chrome || MT.pho('#dce2e8', 120, '#ffffff');
    const lidM = new T.MeshPhongMaterial({ color: MT.col('#262c32'), shininess: 46, specular: MT.col('#6b7785') });
    const darkM = MT.lam('#1a1f24');

    function binLabelTex(title, sub, accent) {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 112;
      const c = cv.getContext('2d');
      c.fillStyle = '#f8fafc'; c.fillRect(0, 0, 256, 112);
      c.strokeStyle = accent; c.lineWidth = 6; c.strokeRect(5, 5, 246, 102);
      c.fillStyle = accent; c.fillRect(8, 8, 240, 32);
      c.fillStyle = '#ffffff'; c.font = 'bold 18px sans-serif'; c.textAlign = 'center';
      c.fillText(title, 128, 30);
      c.fillStyle = '#1e293b'; c.font = 'bold 26px sans-serif';
      c.fillText(sub, 128, 80);
      const tx = new T.CanvasTexture(cv);
      if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
      return tx;
    }

    [[-24, '#475569', 'RESÍDUO', 'COMUM'], [24, '#2b7a40', 'DESCARTE', 'SOLO']].forEach(function (q) {
      const m = new T.MeshPhongMaterial({ color: MT.col(q[1]), shininess: 42 });
      const bx = q[0];
      // anel de base antiderrapante + corpo cônico + colar superior reforçado
      K.cyl(g, bx, 0, 0, 15.8, 1.4, darkM, 26);
      K.cyl(g, bx, 0, 1.4, 15.5, 48.6, m, 26, 18.2);
      K.cyl(g, bx, 0, 49.4, 19.3, 3.0, m, 26);
      // tampa abaulada com aba frontal + dobradiça traseira + haste do pedal
      K.lathe(g, bx, 0, 52.2, [[18.9, 0], [18.9, 0.2], [17.8, 1.2], [13.5, 2.5], [0.01, 2.8]], lidM, 26);
      B(g, bx - 4.5, 18.2, 52.0, 9.0, 1.8, 0.9, lidM, false); // puxador frontal da tampa
      B(g, bx - 3.5, -19.8, 49.2, 7.0, 2.2, 4.2, darkM, false); // dobradiça traseira
      K.rod(g, [bx, -17.6, 4.5], [bx, -18.8, 49.5], 0.55, chromeM, 8); // tirante traseiro do pedal
      // alças laterais moldadas
      [-1, 1].forEach(function (sd) {
        B(g, bx + sd * 18.8 - 1.1, -3.5, 46.5, 2.2, 7.0, 2.0, m, false);
      });
      // conjunto pedal frontal: base preta + haste cromada + sapata estriada antiderrapante
      B(g, bx - 6.2, 14.2, 0.2, 12.4, 5.8, 1.2, darkM, false);
      B(g, bx - 4.8, 15.8, 1.6, 9.6, 4.4, 1.1, chromeM, false);
      for (let r = 0; r < 4; r++) {
        B(g, bx - 4.0 + r * 2.4, 16.2, 2.7, 1.0, 3.6, 0.22, darkM, false);
      }
      // rótulo curvo acompanhando exatamente a conicidade externa do cesto (+0.28 cm fora da parede, sem atravessar)
      const lTex = binLabelTex(q[2], q[3], q[1]);
      const lbl = new T.Mesh(new T.CylinderGeometry(17.95, 17.42, 9.6, 20, 1, true, -0.58, 1.16), new T.MeshLambertMaterial({ map: lTex }));
      lbl.position.set(bx, 34, 0);
      g.add(lbl);
    });
  }

  // ---- 6. Banqueta giratória de laboratório (assento acolchoado, pistão cromado, aro apoia-pés e base 5 pontas)
  function buildBanquetaLab(ctx, g) {
    const T = ctx.T, K = ctx.K, MT = ctx.MT, M = ctx.M;
    const seatM = new T.MeshPhongMaterial({ color: MT.col('#262c32'), shininess: 35 });
    const chromeM = M.chrome || MT.pho('#dce2e8', 130, '#ffffff');
    const footM = M.foot || MT.lam('#1a1e22');

    // assento estofado chanfrado
    const pts = [[0.01, 0], [15.5, 0], [16.8, 1.5], [16.8, 5.0], [15.2, 6.2], [0.01, 6.4]].map(function (q) { return new T.Vector2(q[0], q[1]); });
    const seat = new T.Mesh(new T.LatheGeometry(pts, 28), seatM);
    seat.position.y = 58; seat.castShadow = true; g.add(seat);
    // pistão central cromado + capa telescópica preta
    K.cyl(g, 0, 0, 8, 2.2, 50, chromeM, 16);
    K.cyl(g, 0, 0, 10, 3.0, 26, footM, 16);
    // aro apoia-pés cromado com 4 raios
    const ring = new T.Mesh(new T.TorusGeometry(16.5, 0.9, 8, 28), chromeM);
    ring.rotation.x = Math.PI / 2; ring.position.y = 22; g.add(ring);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      K.rod(g, [0, 0, 22], [Math.cos(a) * 16.5, Math.sin(a) * 16.5, 22], 0.7, chromeM, 8);
    }
    // base aranha 5 pontas com sapatas deslizantes
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5;
      K.rod(g, [0, 0, 9.5], [Math.cos(a) * 23, Math.sin(a) * 23, 2.2], 1.45, footM, 10);
      K.cyl(g, Math.cos(a) * 23, Math.sin(a) * 23, 0, 2.3, 2.2, footM, 12);
    }
  }

  // ---- 7. Jaleco de laboratório pendurado em cabideiro metálico (normais para fora, mangas, gola, bolsos e botões)
  function buildJalecoCabide(ctx, g) {
    const T = ctx.T, B = ctx.K.box, K = ctx.K, MT = ctx.MT, M = ctx.M;
    const coatM = new T.MeshLambertMaterial({ color: MT.col('#f2f5f7') });
    const lapelM = MT.lam('#dde3e8');
    const hookM = M.steel || MT.lam('#8f98a0');

    // barra cabideiro de parede + gancho metálico + cabide
    B(g, -18, 0, 94, 36, 2.0, 6.5, M.wood || MT.lam('#7a5b3e'), false);
    K.cyl(g, 0, 2.0, 97, 1.1, 5.5, hookM, 10);
    K.rod(g, [-15, 11, 86], [0, 10, 95], 0.7, hookM, 8);
    K.rod(g, [15, 11, 86], [0, 10, 95], 0.7, hookM, 8);
    // tronco do jaleco (ordem ascendente y = 0 -> 88 para normais apontarem para FORA)
    const pts = [[0.01, 0], [18.5, 0], [17.0, 34], [15.8, 66], [14.5, 82], [8.2, 87], [0.01, 88]].map(function (q) { return new T.Vector2(q[0], q[1]); });
    const body = new T.Mesh(new T.LatheGeometry(pts, 20), coatM);
    body.position.set(0, 0, 11); body.scale.set(1.0, 1.0, 0.44); body.castShadow = true; g.add(body);
    // 2 mangas pendentes laterais
    [-1, 1].forEach(function (sd) {
      K.rod(g, [sd * 14.5, 11, 80], [sd * 18.5, 11.5, 34], 4.2, coatM, 12);
      K.cyl(g, sd * 18.5, 11.5, 32, 3.8, 2.2, lapelM, 12);
    });
    // gola dobrada + lapela em V + 2 bolsos inferiores + bolso peito + 3 botões frontais
    K.lathe(g, 0, 11, 83, [[0.01, 0], [8.2, 0], [6.2, 7.5], [0.01, 8.2]], lapelM, 16);
    B(g, -1.2, 18.2, 36, 2.4, 0.8, 44, lapelM, false);
    [-9.5, 9.5].forEach(function (xx) { B(g, xx - 3.8, 18.2, 22, 7.6, 1.0, 9.5, lapelM, false); });
    B(g, 5.5, 18.1, 64, 6.2, 0.9, 7.2, lapelM, false);
    [46, 58, 70].forEach(function (zz) {
      const bt = new T.Mesh(new T.CylinderGeometry(0.85, 0.85, 0.7, 12), MT.lam('#94a3b8'));
      bt.rotation.x = Math.PI / 2; bt.position.set(0, zz, 19.2); g.add(bt);
    });
  }

  // ---- 8. Estrado de madeira com blocos parafinados e sacos de amostra
  function buildEstradoAmostras(ctx, g) {
    const B = ctx.K.box, K = ctx.K, M = ctx.M, MT = ctx.MT;
    const woodM = M.wood || MT.lam('#9b7a52');
    const woodDark = MT.lam('#7a5d3b');
    const waxM = MT.lam('#efe6cf');
    const sackM = MT.lam('#d8ccb0');

    // estrado ripado de madeira (3 barrotes inferiores + 6 ripas superiores)
    [4, 48, 92].forEach(function (xx) { B(g, xx, 2, 0, 6, 60, 8, woodDark); });
    for (let i = 0; i < 6; i++) B(g, 0, 2 + i * 10.4, 8, 100, 8.4, 3.2, woodM);

    // 3 blocos indeformados parafinados empilhados com etiqueta de amostra
    [[10, 8, 11.2], [54, 8, 11.2], [32, 32, 41.2]].forEach(function (q) {
      B(g, q[0], q[1], q[2], 30, 26, 30, waxM);
      B(g, q[0] + 9, q[1] - 0.35, q[2] + 17, 12, 0.3, 5.5, MT.lam('#ffffff'), false);
    });

    // 2 sacos de lona amarrados com barbante ao lado do estrado
    [[122, 22, 1.0], [150, 38, 0.92]].forEach(function (q) {
      K.lathe(g, q[0], q[1], 0, [
        [0.01, 0], [14, 0], [16.2, 8], [15.5, 30], [11.8, 40], [4.2, 46], [5.8, 50], [3.2, 50], [0.01, 46]
      ].map(function (v) { return [v[0] * q[2], v[1] * q[2]]; }), sackM, 20);
      K.cyl(g, q[0], q[1], 44.5 * q[2], 4.5 * q[2], 1.6, MT.lam('#7a5a3a'), 14);
    });
  }


  // ---- 9. Balcão de amostras indeformadas (tampo granito 400 cm, alvenaria azulejada, 6 bandejas com blocos de solo e prateleira)
  function buildBalcaoIndeformadas(ctx, g) {
    const T = ctx.T, B = ctx.K.box, K = ctx.K, M = ctx.M, MT = ctx.MT, P = ctx.P;
    const AZ = M.azulejo || M.masonry || MT.lam('#ece5d6');
    const L = 400, D = 90, H = 92;
    B(g, 0, 0, H - 4, L, D, 4, M.granite || '#8d8b85');
    B(g, 0, D - 4, H - 7, L, 4, 3, M.graniteEdge || M.granite || '#8d8b85');
    [0, 130, 260, 390].forEach(function (x) { B(g, Math.min(x, L - 10), 0, 0, 10, D - 6, H - 7, AZ); });
    B(g, 0, 0, 22, L, D - 6, 4, AZ);
    B(g, 0, 0, 0, L, 2, H - 7, AZ, false);

    let sd = 77;
    function rn() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
    const gc = cv.getContext('2d');
    gc.fillStyle = '#ffffff'; gc.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1400; i++) {
      const r = 0.6 + rn() * 2.6;
      gc.fillStyle = rn() < 0.55 ? 'rgba(70,30,15,.28)' : 'rgba(255,235,200,.35)';
      gc.beginPath(); gc.ellipse(rn() * 256, rn() * 256, r, r * 0.75, rn() * 3, 0, 6.2832); gc.fill();
    }
    const stx = new T.CanvasTexture(cv); stx.wrapS = stx.wrapT = T.RepeatWrapping;

    function bloco(cx, cy, z, w, d, h, cor, amp, phase) {
      const ph = phase || 0;
      const geo = new T.BoxGeometry(w, h, d, 6, 6, 6), pa = geo.attributes.position;
      for (let i = 0; i < pa.count; i++) {
        const x = pa.getX(i), y = pa.getY(i), zz = pa.getZ(i);
        const n = Math.sin(x * 0.38 + y * 0.25 + ph) * Math.cos(zz * 0.34 - y * 0.28 + ph * 0.7)
                + Math.sin(x * 0.95 + zz * 0.82 - ph * 1.3) * 0.45;
        const topK = Math.max(0, (y + h * 0.5) / h);
        const topWave = Math.sin(x * 0.46 + zz * 0.39 + ph * 1.7) * 0.65
                      + Math.cos(x * 1.05 - zz * 0.92 + ph * 0.5) * 0.35;
        const dy = topK > 0.99 ? (n * 0.45 + topWave * 0.55) * amp : 0;
        const sideK = Math.min(1, topK * 1.35);
        pa.setXYZ(i, x * (1 + 0.028 * n * sideK), y + dy, zz * (1 + 0.028 * n * sideK));
      }
      geo.computeVertexNormals();
      const bm = new T.Mesh(geo, new T.MeshLambertMaterial({ color: MT.col(cor), map: stx }));
      bm.position.set(cx, z + h / 2, cy); bm.castShadow = true; g.add(bm);
    }

    function tagMat(code, sub) {
      const cv = document.createElement('canvas'); cv.width = 160; cv.height = 64;
      const c = cv.getContext('2d');
      c.fillStyle = '#fffdf7'; c.fillRect(0, 0, 160, 64);
      c.strokeStyle = '#334155'; c.lineWidth = 4; c.strokeRect(3, 3, 154, 58);
      c.fillStyle = '#14213d'; c.font = 'bold 24px sans-serif'; c.textAlign = 'center';
      c.fillText(code, 80, 30);
      c.fillStyle = '#64748b'; c.font = 'bold 14px sans-serif';
      c.fillText(sub, 80, 50);
      const tx = new T.CanvasTexture(cv);
      if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
      return new T.MeshLambertMaterial({ map: tx });
    }

    const blocks = [
      { x: 40, w: 32, d: 28, h: 26, c: '#a64d32', id: 'AM-01', sub: '1,5 m' },
      { x: 96, w: 28, d: 26, h: 30, c: '#be9854', id: 'AM-02', sub: '2,0 m' },
      { x: 152, w: 34, d: 28, h: 24, c: '#964229', id: 'AM-03', sub: 'FILME', film: true },
      { x: 208, w: 30, d: 28, h: 28, c: '#e5dac1', id: 'AM-04', sub: 'PARAF.', par: true },
      { x: 264, w: 30, d: 28, h: 28, c: '#c4a260', id: 'AM-05', sub: '3,5 m' },
      { x: 324, w: 34, d: 28, h: 26, c: '#a24e33', id: 'AM-06', sub: '4,0 m' }
    ];
    const steelM = M.steel || '#c9d1d6';
    blocks.forEach(function (bk, bi) {
      const ty0 = 18;
      K.tray(g, bk.x - 25, ty0, H, 50, 44, 4, steelM);
      // plaquinha de identificação presa na borda frontal da bandeja
      const tTag = new T.Mesh(new T.PlaneGeometry(11.5, 4.4), tagMat(bk.id, bk.sub));
      tTag.position.set(bk.x, H + 2.2, ty0 + 44.15);
      g.add(tTag);
      if (bk.par) {
        // bloco indeformado parafinado (textura orgânica suave de parafina + faixa de gaze + etiqueta frontal)
        bloco(bk.x, ty0 + 22, H + 1, bk.w, bk.d, bk.h, '#e6dcc4', 0.9, bi * 1.7 + 0.4);
        B(g, bk.x - bk.w / 2 - 0.35, ty0 + 22 - bk.d / 2 - 0.35, H + 9, bk.w + 0.7, bk.d + 0.7, 9, MT.lam('#d8ccb0'), false);
        const pTag = new T.Mesh(new T.PlaneGeometry(12, 5), tagMat('AM-04', 'PARAFINADO'));
        pTag.position.set(bk.x, H + 15, ty0 + 22 + bk.d / 2 + 0.55);
        g.add(pTag);
        return;
      }
      bloco(bk.x, ty0 + 22, H + 1, bk.w, bk.d, bk.h, bk.c, 2.0, bi * 1.7 + 0.4);
      if (bk.film) {
        // envoltório justo de filme plástico transparente ao redor da base do bloco
        const fm = new T.MeshLambertMaterial({ color: MT.col('#e2eef5'), transparent: true, opacity: 0.42, side: T.DoubleSide, depthWrite: false });
        B(g, bk.x - bk.w / 2 - 0.9, ty0 + 22 - bk.d / 2 - 0.9, H + 1.2, bk.w + 1.8, bk.d + 1.8, 11, fm, false);
      }
      if (P && P.rock) {
        const rm = new T.MeshLambertMaterial({ color: MT.col(bk.c), map: stx });
        for (let k = 0; k < 6; k++) {
          const r = P.rock(g, 0, 0, 1 + rn() * 1.4, rm);
          r.position.set(bk.x - 19 + rn() * 38, H + 1.5, ty0 + 4 + rn() * 36);
        }
      }
    });

    // prateleira inferior detalhada:
    // 1) pilha de 5 peneiras de latão/inox com aro de reforço e tela
    for (let k = 0; k < 5; k++) {
      const sm = k % 2 ? (M.brass || '#c99a45') : steelM;
      K.cyl(g, 38, 45, 26 + k * 5.6, 10.5, 5.4, sm, 26, null, true);
      K.cyl(g, 38, 45, 26 + k * 5.6 + 4.8, 10.9, 0.55, sm, 26, null, true);
      K.disc(g, 38, 45, 26 + k * 5.6 + 1.1, 10.2, '#7d868c');
    }
    // 2) 3 discos de madeira de moldagem + 2 tubos amostradores PVC/Shelby com tampas
    for (let k = 0; k < 3; k++) K.cyl(g, 92, 46, 26 + k * 4.6, 13.5, 4.4, M.wood || '#8a6b47', 24);
    [[122, 32], [122, 54]].forEach(function (tp) {
      K.cylX(g, tp[0] - 10, tp[1], 30.5, 4.2, 26, '#cbd5e1', 20);
      K.cylX(g, tp[0] - 11.2, tp[1], 30.5, 4.45, 1.8, '#dc2626', 20);
      K.cylX(g, tp[0] + 15.4, tp[1], 30.5, 4.45, 1.8, '#dc2626', 20);
    });
    // 3) balde amarelo de 20 L com aros de reforço e alça metálica arqueada
    const yBuck = new T.MeshPhongMaterial({ color: MT.col('#e2be3c'), shininess: 44 });
    K.cyl(g, 174, 46, 26, 13.2, 30, yBuck, 24, 15.8);
    K.cyl(g, 174, 46, 54.8, 16.6, 1.8, yBuck, 24);
    K.cyl(g, 174, 46, 48.0, 15.4, 0.9, yBuck, 24);
    const bHand = new T.Mesh(new T.TorusGeometry(16.0, 0.45, 8, 24, Math.PI), M.chrome || steelM);
    bHand.position.set(174, 55.2, 46); bHand.rotation.x = 0.5; g.add(bHand);
    // 4) maleta técnica grafite com tampa, fechos metálicos e alça
    B(g, 214, 22, 26, 44, 38, 22, MT.lam('#3b444d'));
    B(g, 213.4, 21.4, 47.5, 45.2, 39.2, 4.2, MT.lam('#2d353d'));
    [224, 248].forEach(function (lx) { B(g, lx, 60.4, 45.5, 4.2, 1.0, 4.5, steelM, false); });
    B(g, 230, 60.6, 36, 12, 1.6, 2.2, MT.lam('#1e242a'), false);
    // 5) duas caixas arquivo de amostras com tampa e etiqueta frontal
    [[292, 24, 38, 34, 20, 'AMOSTRAS A'], [340, 26, 38, 32, 18, 'AMOSTRAS B']].forEach(function (bx) {
      B(g, bx[0], bx[1], 26, bx[2], bx[3], bx[4], MT.lam('#e7e3d8'));
      B(g, bx[0] - 0.8, bx[1] - 0.8, 26 + bx[4], bx[2] + 1.6, bx[3] + 1.6, 3.2, MT.lam('#d8d2c3'));
      const cTag = new T.Mesh(new T.PlaneGeometry(14, 5.5), tagMat(bx[5], 'ARQUIVO'));
      cTag.position.set(bx[0] + bx[2] / 2, 26 + bx[4] * 0.55, bx[1] + bx[3] + 0.15);
      g.add(cTag);
    });
  }

  // ---- 10. Mangueira enrolada em suporte de parede + balde azul com alça
  function buildMangueiraBalde(ctx, g) {
    const T = ctx.T, B = ctx.K.box, K = ctx.K, MT = ctx.MT, M = ctx.M;
    const hoseM = MT.lam('#2f8545');
    const buckM = new T.MeshPhongMaterial({ color: MT.col('#265bb5'), shininess: 48, specular: MT.col('#a5c8ff') });
    const steelM = M.steel || MT.lam('#c4cbd1');
    // suporte de parede + 5 voltas de mangueira + esguicho cromado
    B(g, -6, 0, 138, 12, 8, 16, MT.lam('#3a424a'), false);
    for (let k = 0; k < 5; k++) {
      const t = new T.Mesh(new T.TorusGeometry(13.5 - k * 0.55, 1.0, 8, 28), hoseM);
      t.position.set(0, 146 - k * 1.1, 4.5 + k * 0.7); g.add(t);
    }
    K.cyl(g, 12, 6, 132, 1.1, 6, steelM, 10);
    // balde azul de 20 L no chão com borda reforçada e alça metálica
    K.cyl(g, 0, 24, 0, 13.5, 34, buckM, 24, 16.5);
    K.cyl(g, 0, 24, 33.5, 17.2, 1.8, buckM, 24);
    const handle = new T.Mesh(new T.TorusGeometry(16.8, 0.45, 8, 24, Math.PI), steelM);
    handle.position.set(0, 34, 24); handle.rotation.x = 0.55; g.add(handle);
  }

  root.EduSolosModels.mobiliario = {
    quadroBranco: buildQuadroBranco,
    muralRelogio: buildMuralRelogio,
    estanteAco: buildEstanteAco,
    extintor: buildExtintor,
    lixeirasLab: buildLixeirasLab,
    banquetaLab: buildBanquetaLab,
    jalecoCabide: buildJalecoCabide,
    estradoAmostras: buildEstradoAmostras,
    balcaoIndeformadas: buildBalcaoIndeformadas,
    mangueiraBalde: buildMangueiraBalde
  };

  // ---- Registro no catálogo do Estúdio 3D
  const C = root.EduSolosCatalog;
  if (!C) return;
  const CAT = 'Mobiliário & Apoio (LabRoom)';

  C.register('quadro_branco', {
    name: 'Quadro branco (dinâmico por ensaio)', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildQuadroBranco(ctx, g, { ensaio: 'geral' }); return { g: g }; }
  });

  C.register('mural_relogio', {
    name: 'Mural de cortiça e relógio', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildMuralRelogio(ctx, g); return { g: g }; }
  });

  C.register('estante_aco', {
    name: 'Estante de aço azul (almoxarifado)', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildEstanteAco(ctx, g); return { g: g }; }
  });

  C.register('extintor_incendio', {
    name: 'Extintor de incêndio ABC + placa', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildExtintor(ctx, g); return { g: g }; }
  });

  C.register('lixeiras_lab', {
    name: 'Lixeiras de laboratório (comum e solo)', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildLixeirasLab(ctx, g); return { g: g }; }
  });

  C.register('banqueta_lab', {
    name: 'Banqueta giratória de laboratório', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildBanquetaLab(ctx, g); return { g: g }; }
  });

  C.register('jaleco_cabide', {
    name: 'Jaleco de laboratório no cabide', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildJalecoCabide(ctx, g); return { g: g }; }
  });

  C.register('estrado_amostras', {
    name: 'Estrado com blocos parafinados e sacos', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildEstradoAmostras(ctx, g); return { g: g }; }
  });

  C.register('balcao_indeformadas', {
    name: 'Balcão de amostras indeformadas', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildBalcaoIndeformadas(ctx, g); return { g: g }; }
  });

  C.register('mangueira_balde', {
    name: 'Mangueira enrolada e balde azul', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildMangueiraBalde(ctx, g); return { g: g }; }
  });
})(this);
