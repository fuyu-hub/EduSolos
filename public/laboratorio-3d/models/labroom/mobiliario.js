// Mobiliário interno e equipamentos de parede/apoio da Sala Completa (engine/labroom.js).
(function (root) {
  'use strict';

  root.EduSolosModels = root.EduSolosModels || {};
  const _mobTexCache = {};

  // ---- Conteúdo dinâmico do quadro branco conforme o ensaio ativo ('amo' | 'tat' | 'umi' | 'pic' | 'geral')
  // As linhas acompanham as etapas de cada ensaio, para o quadro ir riscando o que já foi feito.
  const BOARD_CONTENT = {
    amo: {
      title: 'ENSAIO 1: AMOSTRAGEM E PREPARAÇÃO',
      sub: 'ABNT NBR 6457',
      lines: [
        '1. Pesar 3 cápsulas vazias (M3) e com solo úmido (M1)',
        '2. Ajustar a estufa (105 a 110 °C) e secar por 24 h',
        '3. Esfriar no dessecador e pesar as cápsulas secas (M2)',
        '4. Despejar a bacia na bandeja grande e secar ao ar',
        '5. Destorroar no almofariz com mão de gral de borracha',
        '6. Repartir no repartidor e peneirar nas 4 bandejas'
      ],
      formula: 'w = (M1 − M2) / (M2 − M3) × 100'
    },
    tat: {
      title: 'ENSAIO 2: IDENTIFICAÇÃO TÁTIL-VISUAL',
      sub: 'Três amostras cegas: A, B e C',
      lines: [
        '1. Observar cor e aspecto de cada amostra',
        '2. Esfregar o punhado entre os dedos',
        '3. Molhar, amassar e sacudir o solo na placa',
        '4. Apertar um torrão seco de cada amostra',
        '5. Agitar as provetas e esperar decantar',
        '6. Classificar as amostras no caderno'
      ],
      formula: 'Areia (áspera)  •  Silte (sedoso)  •  Argila (plástica)'
    },
    umi: {
      title: 'ENSAIO 3: UMIDADE POR MÉTODOS RÁPIDOS',
      sub: 'DNIT 456/2025-ME • DNER-ME 088/94 (álcool)',
      lines: [
        '1. Speedy: pesar a amostra e pôr na garrafa',
        '2. Speedy: pôr esferas e cápsula, fechar e sacudir',
        '3. Álcool: pesar o pote vazio e com o solo',
        '4. Álcool: queimar de 2 a 3 vezes e pesar seco',
        '5. Frigideira: pesar com a espátula e com o solo',
        '6. Frigideira: secar no fogo até a massa constante',
        '7. Comparar os três métodos no caderno'
      ],
      formula: 'w = Mw / Ms × 100'
    },
    pic: {
      title: 'ENSAIO 4: MASSA ESPECÍFICA DOS SÓLIDOS',
      sub: 'ABNT NBR 17212:2025 • em duplicata',
      lines: [
        '1. Pesar as duas cápsulas vazias',
        '2. Pesar cada cápsula com o solo',
        '3. Deixar 12 h em água nos béqueres',
        '4. Dispersar por 15 min',
        '5. Passar aos picnômetros e aplicar o 1º vácuo',
        '6. Pôr água até abaixo do gargalo e aplicar o 2º vácuo',
        '7. Pôr água até perto do traço e deixar em repouso',
        '8. Acertar o menisco no traço',
        '9. Pesar os picnômetros e medir a temperatura'
      ],
      formula: 'ρs = Ms / (M1 − M2 + Ms) × ρw'
    },
    lim: {
      title: 'ENSAIO 5: LIMITES DE LIQUIDEZ E DE PLASTICIDADE',
      sub: 'ABNT NBR 6459:2025 e NBR 7180:2025',
      lines: [
        '1. Juntar água ao solo seco e misturar',
        '2. Espalhar na concha e abrir a ranhura',
        '3. Golpear até fechar em 13 mm (5 pontos, de 35 a 15)',
        '4. Rolar a bolinha até quebrar com 3 mm (3 vezes)',
        '5. Pesar, secar na estufa e pesar de novo',
        '6. Ler o LL em 25 golpes e calcular o IP'
      ],
      formula: 'IP = LL − LP   |   w = Mw / Ms × 100'
    },
    pen: {
      title: 'ENSAIO 6: GRANULOMETRIA POR PENEIRAMENTO',
      sub: 'ABNT NBR 7181:2025',
      lines: [
        '1. Pesar a amostra e passar na peneira de 2,0 mm',
        '2. Três cápsulas para a umidade e uns 120 g para o fino',
        '3. Lavar: grosso em 2,0 mm, fino em 0,075 mm',
        '4. Secar na estufa, de 105 °C a 110 °C',
        '5. Pesar as cápsulas e as bandejas secas',
        '6. Peneirar o grosso e o fino e pesar cada retido'
      ],
      formula: 'Passa (%) = (Ms − retido acumulado) / Ms × 100'
    },
    sed: {
      title: 'ENSAIO 7: SEDIMENTAÇÃO',
      sub: 'ABNT NBR 7181:2025',
      lines: [
        '1. Pesar uns 120 g do que passou em 2,0 mm',
        '2. Juntar 125 cm³ de defloculante e misturar',
        '3. Deixar 12 h em repouso',
        '4. Dispersar por 15 min',
        '5. Passar à proveta e completar 1.000 cm³',
        '6. Igualar a temperatura e agitar por 1 min',
        '7. Ler aos 30 s, 1 min e 2 min, sem tirar o densímetro',
        '8. Ler de 4 min a 24 h e medir a temperatura'
      ],
      formula: 'd = √(1800 μ / (ρs − ρa) × z / t)'
    },
    pc: {
      title: 'ENSAIO 8: COMPACTAÇÃO PROCTOR',
      sub: 'ABNT NBR 7182:2025',
      lines: [
        '1. Pesar o molde vazio',
        '2. Pingar água no solo e misturar com as mãos',
        '3. Montar na bancada e pôr a primeira camada',
        '4. No chão, 3 camadas de 26 golpes; desmontar, rasar e pesar',
        '5. Tirar duas amostras do centro; repetir com mais 2 %',
        '6. Secar as cápsulas 24 h na estufa',
        '7. Esfriar e pesar as cápsulas secas',
        '8. Traçar a curva: umidade ótima e ρd máxima'
      ],
      formula: 'ρd = Mu × 100 / (V × (100 + w))'
    },
    cbr: {
      title: 'ENSAIO 9: ÍNDICE DE SUPORTE CALIFÓRNIA',
      sub: 'ABNT NBR 9895:2025',
      lines: [
        '1. Montar com o disco espaçador e pesar o molde vazio',
        '2. No chão, 5 camadas de 12 golpes; umidade depois da 2ª',
        '3. Rasar, pesar e inverter no prato perfurado',
        '4. Haste, sobrecarga de 4.540 g e relógio comparador',
        '5. Imergir por 96 h, com leitura a cada 24 h',
        '6. Escorrer por 15 min e tirar a haste',
        '7. Assentar com 45 N e penetrar a 1,27 mm/min',
        '8. Corrigir a curva: ISC em 2,54 e 5,08 mm'
      ],
      formula: 'ISC = pressão / pressão padrão × 100'
    },
    geral: {
      title: 'ENSAIOS DA SEMANA',
      sub: 'Laboratório de Mecânica dos Solos • EduSolos',
      lines: [
        '1. Amostragem e preparação (NBR 6457)',
        '2. Identificação tátil-visual',
        '3. Umidade por métodos rápidos (DNIT 456)',
        '4. Massa específica dos sólidos (NBR 17212)',
        '5. Limites de liquidez e de plasticidade (NBR 6459 e 7180)'
      ],
      formula: 'w = Mw / Ms × 100   |   e = Vv / Vs   |   S = Vw / Vv'
    }
  };

  function makeBoardTex(T, ensaio) {
    const info = BOARD_CONTENT[ensaio] || BOARD_CONTENT.geral;
    if (typeof document === 'undefined' || !document.createElement) return null;
    const cv = document.createElement('canvas');
    cv.width = 1024; cv.height = 640;
    const gc = cv.getContext('2d');
    if (!gc) return null;
    const tex = new T.CanvasTexture(cv);
    tex.encoding = T.sRGBEncoding; tex.anisotropy = 8;
    let lastDone = -1;
    function paint(doneCount) {
      const nDone = Math.max(0, Math.min(info.lines.length, Math.floor(doneCount || 0)));
      if (nDone === lastDone) return;
      lastDone = nDone;
      const W = 1024, H = 640;
      gc.fillStyle = '#fbfcfd'; gc.fillRect(0, 0, W, H);
      // leve brilho / reflexo de quadro melamínico limpo
      const grad = gc.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, 'rgba(255,255,255,0.45)');
      grad.addColorStop(0.5, 'rgba(220,230,240,0.08)');
      grad.addColorStop(1, 'rgba(200,210,220,0.14)');
      gc.fillStyle = grad; gc.fillRect(0, 0, W, H);
      // faixa de cabeçalho sutil
      gc.fillStyle = '#eef4fb'; gc.fillRect(32, 26, W - 64, 114);
      gc.fillStyle = '#1d4ed8'; gc.fillRect(32, 26, 10, 114);
      gc.fillStyle = '#1e3a8a'; gc.font = 'bold 38px sans-serif';
      gc.fillText(info.title, 62, 74);
      gc.fillStyle = '#475569'; gc.font = '25px sans-serif';
      gc.fillText(info.sub, 62, 116);
      // itens do roteiro (espaçamento adaptável para 4 ou 6 linhas)
      const many = info.lines.length > 4;
      const fontSize = info.lines.length > 7 ? 24 : (many ? 28 : 32);
      const stepY = many ? Math.min(56, 312 / (info.lines.length - 1)) : 74;
      const startY = many ? 196 : 226;
      gc.font = fontSize + 'px sans-serif';
      info.lines.forEach(function (t, i) {
        const y = startY + i * stepY;
        const done = i < nDone;
        gc.fillStyle = done ? '#64748b' : '#1f2937';
        gc.fillText(t, 56, y);
        if (done) {
          const tw = Math.min(W - 180, gc.measureText(t).width);
          gc.strokeStyle = '#dc2626';
          gc.lineWidth = 3.8;
          gc.lineCap = 'round';
          gc.beginPath();
          gc.moveTo(52, y - 9);
          gc.lineTo(62 + tw, y - 11);
          gc.stroke();
          // marca de check vermelha à direita
          gc.lineWidth = 5.0;
          gc.beginPath();
          gc.moveTo(W - 96, y - 11);
          gc.lineTo(W - 83, y + 3);
          gc.lineTo(W - 60, y - 23);
          gc.stroke();
        }
      });
      // caixa de fórmula em destaque embaixo
      gc.strokeStyle = '#b91c1c'; gc.lineWidth = 3.2;
      gc.strokeRect(46, 536, W - 92, 72);
      gc.fillStyle = '#b91c1c'; gc.font = 'bold 30px sans-serif';
      gc.fillText(info.formula, 70, 583);
      tex.needsUpdate = true;
    }
    paint(0);
    tex.userData = { paintBoard: paint, totalLines: info.lines.length };
    return tex;
  }

  // ---- 1. Quadro branco com moldura de alumínio, cantoneiras, calha, apagador, 3 marcadores e texto por ensaio
  function buildQuadroBranco(ctx, g, opts) {
    const T = ctx.T, B = ctx.K.box, K = ctx.K, MT = ctx.MT;
    const o = opts || {};
    const W = 186, H = 114;
    const aluM = MT.phoShared('#c7ced4', 90, '#ffffff');
    const cornerM = MT.lamShared('#3b4248');

    // moldura periférica em 4 perfis + 4 cantoneiras escuras (frente em +Z)
    B(g, -W / 2, 0, 0, W, 2.4, 3.2, aluM, false);
    B(g, -W / 2, 0, H - 3.2, W, 2.4, 3.2, aluM, false);
    B(g, -W / 2, 0, 3.2, 3.2, 2.4, H - 6.4, aluM, false);
    B(g, W / 2 - 3.2, 0, 3.2, 3.2, 2.4, H - 6.4, aluM, false);
    [[-W / 2 - 0.2, -0.2], [W / 2 - 3.4, -0.2], [-W / 2 - 0.2, H - 3.4], [W / 2 - 3.4, H - 3.4]].forEach(function (q) {
      B(g, q[0], -0.1, q[1], 3.6, 2.8, 3.6, cornerM, false);
    });
    // fundo + superfície melamínica impressa com o roteiro do ensaio
    B(g, -W / 2 + 3.2, 0.2, 3.2, W - 6.4, 1.4, H - 6.4, MT.lamShared('#eef1f4'), false);
    const tex = makeBoardTex(T, o.ensaio || 'geral');
    const face = new T.Mesh(new T.PlaneGeometry(W - 7, H - 7), new T.MeshLambertMaterial(tex ? { map: tex } : { color: 0xfbfcfd }));
    face.position.set(0, H / 2, 2.0);
    face.userData.dynamic = true;
    g.add(face);
    if (tex && tex.userData) g.userData.boardCtrl = tex.userData;

    // calha porta-marcadores + apagador + 3 marcadores coloridos (azul, preto, vermelho)
    B(g, -W / 2 + 10, 0, -2.2, W - 20, 7.6, 2.2, aluM, false);
    B(g, -W / 2 + 10, 6.8, -0.2, W - 20, 0.8, 1.8, aluM, false);
    // apagador retangular (corpo cinza + feltro escuro)
    B(g, -54, 1.6, 0.0, 14, 4.6, 2.2, MT.lamShared('#343c44'), false);
    B(g, -54, 1.6, 2.2, 14, 4.6, 1.8, MT.lamShared('#2563eb'), false);
    // 3 marcadores com corpo branco e tampa colorida
    [['#1d4ed8', -24], ['#181c20', -6], ['#b91c1c', 12]].forEach(function (mk) {
      const body = K.cyl(g, mk[1], 4.2, 0.9, 0.82, 9.2, MT.lamShared('#f4f6f8'), 12);
      if (body) { body.rotation.z = Math.PI / 2; }
      const cap = K.cyl(g, mk[1] + 5.8, 4.2, 0.9, 0.88, 3.2, MT.lamShared(mk[0]), 12);
      if (cap) { cap.rotation.z = Math.PI / 2; }
    });
  }

  // ---- 2. Mural de cortiça com avisos + relógio analógico de parede
  function buildMuralRelogio(ctx, g) {
    const T = ctx.T, B = ctx.K.box, K = ctx.K, M = ctx.M, MT = ctx.MT;
    const woodM = M.wood || MT.lamShared('#8a6b47');

    // moldura de madeira chanfrada + painel de cortiça com avisos e tachinhas
    B(g, -57, 0, 0, 114, 2.6, 86, woodM);
    let mt = _mobTexCache.cork || null;
    if (!mt && typeof document !== 'undefined' && document.createElement) {
      const cv = document.createElement('canvas'); cv.width = 384; cv.height = 288;
      const gc = cv.getContext('2d');
      if (gc) {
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
        mt = new T.CanvasTexture(cv); mt.encoding = T.sRGBEncoding;
        mt.userData = { shared: true };
        _mobTexCache.cork = mt;
      }
    }
    const cork = new T.Mesh(new T.PlaneGeometry(107, 79), mt ? MT.lamShared('#ffffff', mt) : MT.lamShared('#b98a57'));
    cork.position.set(0, 43, 2.75); g.add(cork);

    // relógio analógico redondo acima do mural
    const rim = new T.Mesh(new T.CylinderGeometry(16, 16, 3.6, 32), MT.lamShared('#272e35'));
    rim.rotation.x = Math.PI / 2; rim.position.set(0, 108, 1.8); g.add(rim);
    let ct = null, paintClock = null;
    if (typeof document !== 'undefined' && document.createElement) {
      const cv2 = document.createElement('canvas'); cv2.width = 256; cv2.height = 256;
      const g2 = cv2.getContext('2d');
      if (g2) {
        ct = new T.CanvasTexture(cv2); ct.encoding = T.sRGBEncoding;
        let lastStep10 = -1;
        paintClock = function (realHours) {
          const hNorm = (((realHours != null ? realHours : 8) % 24) + 24) % 24;
          // degraus de 10 em 10 minutos in-game (evita ponteiro de minuto girando rápido demais)
          const step10 = Math.floor(hNorm * 6);
          if (step10 === lastStep10) return;
          lastStep10 = step10;
          const h10 = step10 / 6;
          g2.clearRect(0, 0, 256, 256);
          g2.fillStyle = '#ffffff'; g2.beginPath(); g2.arc(128, 128, 122, 0, Math.PI * 2); g2.fill();
          g2.strokeStyle = '#1e293b'; g2.lineCap = 'round';
          for (let i = 0; i < 12; i++) {
            const a = i / 12 * Math.PI * 2;
            g2.lineWidth = i % 3 === 0 ? 6 : 3;
            g2.beginPath(); g2.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96);
            g2.lineTo(128 + Math.sin(a) * 114, 128 - Math.cos(a) * 114); g2.stroke();
          }
          const aH = ((h10 % 12) / 12) * Math.PI * 2;
          const aM = (h10 % 1) * Math.PI * 2;
          g2.strokeStyle = '#1e293b'; g2.lineWidth = 8;
          g2.beginPath(); g2.moveTo(128, 128); g2.lineTo(128 + Math.sin(aH) * 62, 128 - Math.cos(aH) * 62); g2.stroke();
          g2.lineWidth = 5;
          g2.beginPath(); g2.moveTo(128, 128); g2.lineTo(128 + Math.sin(aM) * 90, 128 - Math.cos(aM) * 90); g2.stroke();
          // detalhe central vermelho
          g2.fillStyle = '#dc2626'; g2.beginPath(); g2.arc(128, 128, 6, 0, Math.PI * 2); g2.fill();
          g2.fillStyle = '#111827'; g2.beginPath(); g2.arc(128, 128, 3, 0, Math.PI * 2); g2.fill();
          ct.needsUpdate = true;
        };
        paintClock(8);
      }
    }
    const dial = new T.Mesh(new T.CircleGeometry(14.4, 32), ct ? new T.MeshBasicMaterial({ color: 0xffffff, map: ct }) : MT.basicShared('#ffffff'));
    dial.position.set(0, 108, 3.7);
    dial.userData.dynamic = true;
    g.add(dial);
    if (paintClock) g.userData.clockCtrl = { paintClock: paintClock };
  }

  // ---- 3. Estante de aço azul (almoxarifado) com 5 prateleiras, vidrarias, peneiras, caixas e frascos âmbar
  function buildEstanteAco(ctx, g) {
    const B = ctx.K.box, K = ctx.K, M = ctx.M, MT = ctx.MT;
    const W = 124, D = 44;
    const azuM = MT.phoShared('#2b5ca6', 50, '#9ec0f5');
    const acoM = M.steel || MT.lamShared('#bfc6cc');
    const vidM = MT.phoShared('#dff0f5', 110, '#ffffff', { transparent: true, opacity: 0.36, depthWrite: false });

    // 4 cantoneiras perfuradas + sapatas plásticas + 5 prateleiras dobradas
    [[0, 0], [W - 4, 0], [0, D - 4], [W - 4, D - 4]].forEach(function (q) {
      B(g, q[0], q[1], 0, 4.4, 4.4, 1.8, M.foot || MT.lamShared('#222222'), false);
      B(g, q[0], q[1], 1.8, 4, 4, 196.2, azuM);
    });
    const sockets = {};
    [10, 54, 98, 142, 186].forEach(function (z, si) {
      B(g, 0, 0, z, W, D, 2.2, azuM);
      B(g, 0, D - 0.6, z - 2.6, W, 1.0, 4.8, azuM, false);
      const sk = new ctx.T.Object3D();
      sk.name = 'socket_prat_' + si;
      sk.userData = { socket: 'prat_' + si };
      sk.position.set(W / 2, z + 2.2, D / 2);
      g.add(sk);
      sockets['prat_' + si] = sk;
    });

    // nível 1: caixas plásticas organizadoras (amarela e marrom)
    B(g, 6, 4, 12.2, 52, 36, 30, MT.lamShared('#e2b52b'));
    B(g, 64, 4, 12.2, 52, 36, 30, MT.lamShared('#7a4f2c'));
    // nível 2: béqueres e provetas de vidro
    [[14, 8.5], [32, 6.8], [49, 10.2], [67, 7.6]].forEach(function (q) {
      K.lathe(g, q[0], 20, 56.2, [[0.01, 0], [q[1], 0], [q[1], q[1] * 1.5], [q[1] + 0.7, q[1] * 1.5 + 1], [q[1] - 0.4, q[1] * 1.5 + 1], [q[1] - 0.4, 0.5], [0.01, 0.5]], vidM, 18);
    });
    [84, 94, 104, 114].forEach(function (x, i) {
      K.cyl(g, x, 24, 56.2, 5, 1.5, vidM, 12);
      K.cyl(g, x, 24, 57.7, 3.1, 32 + i * 3, vidM, 12);
    });
    // nível 3: 2 pilhas de peneiras canônicas (latão e inox variados)
    const PREP = root.EduSolosModels && root.EduSolosModels.prep;
    const S_LAB1 = ['4,8 mm', '2,0 mm', '1,2 mm', '0,60 mm', '0,42 mm'];
    const S_LAB2 = ['0,25 mm', '0,15 mm', '0,075 mm', '2,0 mm'];
    if (PREP && PREP.peneiraLatao) {
      for (let k = 0; k < 5; k++) {
        const sg = new ctx.T.Group(); sg.position.set(32, 100.2 + k * 6, 22); g.add(sg);
        PREP.peneiraLatao({ T: ctx.T, M: M, MT: MT, K: K }, sg, { r: 15, h: 6.0, segs: 24, finish: k % 2 === 0 ? 'brass' : 'inox', sizeLabel: S_LAB1[k], idx: k % 3 });
      }
      for (let k = 0; k < 4; k++) {
        const sg = new ctx.T.Group(); sg.position.set(82, 100.2 + k * 6, 22); g.add(sg);
        PREP.peneiraLatao({ T: ctx.T, M: M, MT: MT, K: K }, sg, { r: 13, h: 6.0, segs: 24, finish: k % 2 === 0 ? 'inox' : 'brass', sizeLabel: S_LAB2[k], idx: k % 3 });
      }
    } else {
      for (let k = 0; k < 5; k++) K.cyl(g, 32, 22, 100.2 + k * 6, 15, 6, k % 2 ? (M.brass || MT.lamShared('#c99a45')) : acoM, 24, null, true);
      for (let k = 0; k < 4; k++) K.cyl(g, 82, 22, 100.2 + k * 6, 13, 6, acoM, 24, null, true);
    }
    // nível 4: estojos de madeira + frascos âmbar de reagentes
    B(g, 6, 6, 144.2, 46, 30, 18, M.wood || MT.lamShared('#8a6b47'));
    B(g, 56, 8, 144.2, 30, 26, 14, M.wood || MT.lamShared('#8a6b47'));
    [96, 106, 116].forEach(function (x) {
      K.cyl(g, x, 20, 144.2, 3.8, 14, MT.lamShared('#7a3f16'), 14);
      K.cyl(g, x, 20, 158.2, 2.2, 3.2, MT.lamShared('#1e2226'), 12);
    });
    // nível 5: caixas de arquivo / papelão
    B(g, 4, 4, 188.2, 56, 36, 22, MT.lamShared('#c49a63'));
    B(g, 64, 6, 188.2, 50, 32, 16, MT.lamShared('#b88d58'));
    return { g: g, sockets: sockets };
  }

  // ---- 4. Extintor de incêndio PQS 6 kg com válvula, manômetro, mangueira e placa fotoluminescente
  function buildExtintor(ctx, g) {
    const T = ctx.T, B = ctx.K.box, K = ctx.K, MT = ctx.MT, M = ctx.M;
    const redM = MT.phoShared('#c81e1e', 75, '#ffaaaa');
    const darkM = MT.lamShared('#202428');
    const brassM = M.brass || MT.lamShared('#c89c42');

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
    K.cyl(g, -2.5, 11.5, 78, 1.5, 1.0, MT.lamShared('#e8f5e9'), 12);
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
  // opt.so: 'solo' ou 'comum' monta só aquela, no centro; opt.aberta: sem tampa
  function buildLixeirasLab(ctx, g, opt) {
    const o = opt || {};
    const T = ctx.T, B = ctx.K.box, K = ctx.K, MT = ctx.MT, M = ctx.M;
    const chromeM = M.chrome || MT.phoShared('#dce2e8', 120, '#ffffff');
    const lidM = MT.phoShared('#262c32', 46, '#6b7785');
    const darkM = MT.lamShared('#1a1f24');

    function binLabelTex(title, sub, accent) {
      const k = 'bin|' + title + '|' + sub + '|' + accent;
      if (_mobTexCache[k]) return _mobTexCache[k];
      if (typeof document === 'undefined' || !document.createElement) return null;
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 112;
      const c = cv.getContext('2d');
      if (!c) return null;
      c.fillStyle = '#f8fafc'; c.fillRect(0, 0, 256, 112);
      c.strokeStyle = accent; c.lineWidth = 6; c.strokeRect(5, 5, 246, 102);
      c.fillStyle = accent; c.fillRect(8, 8, 240, 32);
      c.fillStyle = '#ffffff'; c.font = 'bold 18px sans-serif'; c.textAlign = 'center';
      c.fillText(title, 128, 30);
      c.fillStyle = '#1e293b'; c.font = 'bold 26px sans-serif';
      c.fillText(sub, 128, 80);
      const tx = new T.CanvasTexture(cv);
      if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
      tx.userData = { shared: true };
      _mobTexCache[k] = tx;
      return tx;
    }

    [[-24, '#586370', 'RESÍDUO', 'COMUM'], [24, '#446e52', 'DESCARTE', 'SOLO']].filter(function (q) { return !o.so || q[3].toLowerCase() === o.so; }).forEach(function (q) {
      const m = MT.phoShared(q[1], 42);
      const bx = o.so ? 0 : q[0];
      // anel de base antiderrapante + corpo cônico + colar superior reforçado
      K.cyl(g, bx, 0, 0, 15.8, 1.4, darkM, 26);
      K.cyl(g, bx, 0, 1.4, 15.5, 48.6, m, 26, 18.2);
      K.cyl(g, bx, 0, 49.4, 19.3, 3.0, m, 26);
      // tampa abaulada com aba frontal + dobradiça traseira + haste do pedal
      if (o.aberta) K.cyl(g, bx, 0, 51.6, 17.4, 0.9, darkM, 26); else K.lathe(g, bx, 0, 52.2, [[18.9, 0], [18.9, 0.2], [17.8, 1.2], [13.5, 2.5], [0.01, 2.8]], lidM, 26);
      if (!o.aberta) B(g, bx - 4.5, 18.2, 52.0, 9.0, 1.8, 0.9, lidM, false); // puxador frontal da tampa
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
    const seatM = new T.MeshStandardMaterial({ color: MT.col('#26282b'), roughness: 0.45, metalness: 0.05 });
    const chromeM = M.chrome || MT.phoShared('#dce2e8', 130, '#ffffff');
    const footM = new T.MeshStandardMaterial({ color: MT.col('#32373d'), metalness: 0.60, roughness: 0.35 });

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
    const coatM = MT.lamShared('#f2f5f7');
    const lapelM = MT.lamShared('#dde3e8');
    const hookM = M.steel || MT.lamShared('#8f98a0');

    // barra cabideiro de parede + gancho metálico + cabide
    B(g, -18, 0, 94, 36, 2.0, 6.5, M.wood || MT.lamShared('#7a5b3e'), false);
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
      const bt = new T.Mesh(new T.CylinderGeometry(0.85, 0.85, 0.7, 12), MT.lamShared('#94a3b8'));
      bt.rotation.x = Math.PI / 2; bt.position.set(0, zz, 19.2); g.add(bt);
    });
  }

  // ---- 8. Estrado de madeira com blocos parafinados e sacos de amostra
  function buildEstradoAmostras(ctx, g) {
    const B = ctx.K.box, K = ctx.K, M = ctx.M, MT = ctx.MT;
    const woodM = M.wood || MT.lamShared('#9b7a52');
    const woodDark = MT.lamShared('#7a5d3b');
    const waxM = MT.lamShared('#efe6cf');
    const sackM = MT.lamShared('#d8ccb0');

    // estrado ripado de madeira (3 barrotes inferiores + 6 ripas superiores)
    [4, 48, 92].forEach(function (xx) { B(g, xx, 2, 0, 6, 60, 8, woodDark); });
    for (let i = 0; i < 6; i++) B(g, 0, 2 + i * 10.4, 8, 100, 8.4, 3.2, woodM);

    // 3 blocos indeformados parafinados empilhados com etiqueta de amostra
    [[10, 8, 11.2], [54, 8, 11.2], [32, 32, 41.2]].forEach(function (q) {
      B(g, q[0], q[1], q[2], 30, 26, 30, waxM);
      B(g, q[0] + 9, q[1] - 0.35, q[2] + 17, 12, 0.3, 5.5, MT.lamShared('#ffffff'), false);
    });

    // 2 sacos de lona amarrados com barbante ao lado do estrado
    [[122, 22, 1.0], [150, 38, 0.92]].forEach(function (q) {
      K.lathe(g, q[0], q[1], 0, [
        [0.01, 0], [14, 0], [16.2, 8], [15.5, 30], [11.8, 40], [4.2, 46], [5.8, 50], [3.2, 50], [0.01, 46]
      ].map(function (v) { return [v[0] * q[2], v[1] * q[2]]; }), sackM, 20);
      K.cyl(g, q[0], q[1], 44.5 * q[2], 4.5 * q[2], 1.6, MT.lamShared('#7a5a3a'), 14);
    });
  }


  // ---- 9. Balcão de amostras indeformadas (tampo granito 400 cm, alvenaria azulejada, 6 bandejas com blocos de solo e prateleira)
  function buildBalcaoIndeformadas(ctx, g) {
    const T = ctx.T, B = ctx.K.box, K = ctx.K, M = ctx.M, MT = ctx.MT, P = ctx.P;
    const AZ = M.azulejo || M.masonry || MT.lamShared('#ece5d6');
    const L = 400, D = 90, H = 92;
    B(g, 0, 0, H - 4, L, D, 4, M.granite || '#8d8b85');
    B(g, 0, D - 4, H - 7, L, 4, 3, M.graniteEdge || M.granite || '#8d8b85');
    [0, 130, 260, 390].forEach(function (x) { B(g, Math.min(x, L - 10), 0, 0, 10, D - 6, H - 7, AZ); });
    B(g, 0, 0, 22, L, D - 6, 4, AZ);
    B(g, 0, 0, 0, L, 2, H - 7, AZ, false);

    let sd = 77;
    function rn() { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }
    let stx = _mobTexCache.soilBlock || null;
    if (!stx && typeof document !== 'undefined' && document.createElement) {
      let sdTex = 77;
      function rnTex() { sdTex = (sdTex * 16807) % 2147483647; return sdTex / 2147483647; }
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
      const gc = cv.getContext('2d');
      if (gc) {
        gc.fillStyle = '#ffffff'; gc.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 1400; i++) {
          const r = 0.6 + rnTex() * 2.6;
          gc.fillStyle = rnTex() < 0.55 ? 'rgba(70,30,15,.28)' : 'rgba(255,235,200,.35)';
          gc.beginPath(); gc.ellipse(rnTex() * 256, rnTex() * 256, r, r * 0.75, rnTex() * 3, 0, 6.2832); gc.fill();
        }
        stx = new T.CanvasTexture(cv);
        if (T.sRGBEncoding) stx.encoding = T.sRGBEncoding;
        stx.wrapS = stx.wrapT = T.RepeatWrapping;
        stx.userData = { shared: true };
        _mobTexCache.soilBlock = stx;
      }
    }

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
      const bm = new T.Mesh(geo, MT.lamShared(cor, stx));
      bm.position.set(cx, z + h / 2, cy); bm.castShadow = true; g.add(bm);
    }

    function tagMat(code, sub) {
      const k = 'tag|' + code + '|' + sub;
      if (_mobTexCache[k]) return _mobTexCache[k];
      if (typeof document === 'undefined' || !document.createElement) {
        return new T.MeshLambertMaterial({ color: 0xfffdf7 });
      }
      const cv = document.createElement('canvas'); cv.width = 160; cv.height = 64;
      const c = cv.getContext('2d');
      if (!c) return new T.MeshLambertMaterial({ color: 0xfffdf7 });
      c.fillStyle = '#fffdf7'; c.fillRect(0, 0, 160, 64);
      c.strokeStyle = '#334155'; c.lineWidth = 4; c.strokeRect(3, 3, 154, 58);
      c.fillStyle = '#14213d'; c.font = 'bold 24px sans-serif'; c.textAlign = 'center';
      c.fillText(code, 80, 30);
      c.fillStyle = '#64748b'; c.font = 'bold 14px sans-serif';
      c.fillText(sub, 80, 50);
      const tx = new T.CanvasTexture(cv);
      if (T.sRGBEncoding) tx.encoding = T.sRGBEncoding;
      tx.userData = { shared: true };
      const m = new T.MeshLambertMaterial({ map: tx });
      m.userData = { shared: true };
      _mobTexCache[k] = m;
      return m;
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
    const sockets = {};
    blocks.forEach(function (bk, bi) {
      const ty0 = 18;
      K.tray(g, bk.x - 25, ty0, H, 50, 44, 4, steelM);
      // socket de topo para cada bandeja no balcão
      const sk = new T.Object3D();
      sk.name = 'socket_band_' + bi;
      sk.userData = { socket: 'band_' + bi };
      sk.position.set(bk.x, H, ty0 + 22);
      g.add(sk);
      sockets['band_' + bi] = sk;
      // plaquinha de identificação presa na borda frontal da bandeja
      const tTag = new T.Mesh(new T.PlaneGeometry(11.5, 4.4), tagMat(bk.id, bk.sub));
      tTag.position.set(bk.x, H + 2.2, ty0 + 44.15);
      g.add(tTag);
      if (bk.par) {
        // bloco indeformado parafinado (textura orgânica suave de parafina + faixa de gaze + etiqueta frontal)
        bloco(bk.x, ty0 + 22, H + 1, bk.w, bk.d, bk.h, '#e6dcc4', 0.9, bi * 1.7 + 0.4);
        B(g, bk.x - bk.w / 2 - 0.35, ty0 + 22 - bk.d / 2 - 0.35, H + 9, bk.w + 0.7, bk.d + 0.7, 9, MT.lamShared('#d8ccb0'), false);
        const pTag = new T.Mesh(new T.PlaneGeometry(12, 5), tagMat('AM-04', 'PARAFINADO'));
        pTag.position.set(bk.x, H + 15, ty0 + 22 + bk.d / 2 + 0.55);
        g.add(pTag);
        return;
      }
      bloco(bk.x, ty0 + 22, H + 1, bk.w, bk.d, bk.h, bk.c, 2.0, bi * 1.7 + 0.4);
      if (bk.film) {
        // envoltório justo de filme plástico transparente ao redor da base do bloco
        const fm = MT.lamShared('#e2eef5', null, { transparent: true, opacity: 0.42, side: T.DoubleSide, depthWrite: false });
        B(g, bk.x - bk.w / 2 - 0.9, ty0 + 22 - bk.d / 2 - 0.9, H + 1.2, bk.w + 1.8, bk.d + 1.8, 11, fm, false);
      }
      if (P && P.rock) {
        const rm = MT.lamShared(bk.c, stx);
        for (let k = 0; k < 6; k++) {
          const r = P.rock(g, 0, 0, 1 + rn() * 1.4, rm, { detail: 1 });
          r.position.set(bk.x - 19 + rn() * 38, H + 1.5, ty0 + 4 + rn() * 36);
        }
      }
    });

    // prateleira inferior detalhada:
    // 1) pilha de 5 peneiras canônicas (latão e inox variados)
    const PREPb = root.EduSolosModels && root.EduSolosModels.prep;
    const B_LABS = ['4,8 mm', '2,0 mm', '0,42 mm', '0,15 mm', '0,075 mm'];
    if (PREPb && PREPb.peneiraLatao) {
      for (let k = 0; k < 5; k++) {
        const sg = new T.Group(); sg.position.set(38, 26 + k * 5.6, 45); g.add(sg);
        PREPb.peneiraLatao({ T: T, M: M, MT: MT, K: K }, sg, { r: 10.5, h: 5.4, segs: 24, finish: k % 2 === 0 ? 'brass' : 'inox', sizeLabel: B_LABS[k], idx: k % 3 });
      }
    } else {
      for (let k = 0; k < 5; k++) {
        const sm = k % 2 ? (M.brass || '#c99a45') : steelM;
        K.cyl(g, 38, 45, 26 + k * 5.6, 10.5, 5.4, sm, 26, null, true);
        K.cyl(g, 38, 45, 26 + k * 5.6 + 4.8, 10.9, 0.55, sm, 26, null, true);
        K.disc(g, 38, 45, 26 + k * 5.6 + 1.1, 10.2, '#7d868c');
      }
    }
    // 2) 3 discos de madeira de moldagem + 2 tubos amostradores PVC/Shelby com tampas
    for (let k = 0; k < 3; k++) K.cyl(g, 92, 46, 26 + k * 4.6, 13.5, 4.4, M.wood || '#8a6b47', 24);
    [[122, 32], [122, 54]].forEach(function (tp) {
      K.cylX(g, tp[0] - 10, tp[1], 30.5, 4.2, 26, '#cbd5e1', 20);
      K.cylX(g, tp[0] - 11.2, tp[1], 30.5, 4.45, 1.8, '#dc2626', 20);
      K.cylX(g, tp[0] + 15.4, tp[1], 30.5, 4.45, 1.8, '#dc2626', 20);
    });
    // 3) balde amarelo de 20 L com aros de reforço e alça metálica arqueada
    const yBuck = MT.phoShared('#e2be3c', 44);
    K.cyl(g, 174, 46, 26, 13.2, 30, yBuck, 24, 15.8);
    K.cyl(g, 174, 46, 54.8, 16.6, 1.8, yBuck, 24);
    K.cyl(g, 174, 46, 48.0, 15.4, 0.9, yBuck, 24);
    const bHand = new T.Mesh(new T.TorusGeometry(16.0, 0.45, 8, 24, Math.PI), M.chrome || steelM);
    bHand.position.set(174, 55.2, 46); bHand.rotation.x = 0.5; g.add(bHand);
    // 4) maleta técnica grafite com tampa, fechos metálicos e alça
    B(g, 214, 22, 26, 44, 38, 22, MT.lamShared('#3b444d'));
    B(g, 213.4, 21.4, 47.5, 45.2, 39.2, 4.2, MT.lamShared('#2d353d'));
    [224, 248].forEach(function (lx) { B(g, lx, 60.4, 45.5, 4.2, 1.0, 4.5, steelM, false); });
    B(g, 230, 60.6, 36, 12, 1.6, 2.2, MT.lamShared('#1e242a'), false);
    // 5) duas caixas arquivo de amostras com tampa e etiqueta frontal
    [[292, 24, 38, 34, 20, 'AMOSTRAS A'], [340, 26, 38, 32, 18, 'AMOSTRAS B']].forEach(function (bx) {
      B(g, bx[0], bx[1], 26, bx[2], bx[3], bx[4], MT.lamShared('#e7e3d8'));
      B(g, bx[0] - 0.8, bx[1] - 0.8, 26 + bx[4], bx[2] + 1.6, bx[3] + 1.6, 3.2, MT.lamShared('#d8d2c3'));
      const cTag = new T.Mesh(new T.PlaneGeometry(14, 5.5), tagMat(bx[5], 'ARQUIVO'));
      cTag.position.set(bx[0] + bx[2] / 2, 26 + bx[4] * 0.55, bx[1] + bx[3] + 0.15);
      g.add(cTag);
    });
    // sockets na prateleira inferior
    [['prat_esq', 65], ['prat_centro', 200], ['prat_dir', 330]].forEach(function (s) {
      const sk = new T.Object3D();
      sk.name = 'socket_' + s[0];
      sk.userData = { socket: s[0] };
      sk.position.set(s[1], 26, 45);
      g.add(sk);
      sockets[s[0]] = sk;
    });
    return { g: g, sockets: sockets };
  }

  // ---- 10. Mangueira enrolada em suporte de parede + balde azul com alça
  function buildMangueiraBalde(ctx, g) {
    const T = ctx.T, B = ctx.K.box, K = ctx.K, MT = ctx.MT, M = ctx.M;
    const hoseM = MT.lamShared('#2f8545');
    const buckM = MT.phoShared('#265bb5', 48, '#a5c8ff');
    const steelM = M.steel || MT.lamShared('#c4cbd1');
    // suporte de parede + 5 voltas de mangueira + esguicho cromado
    B(g, -6, 0, 138, 12, 8, 16, MT.lamShared('#3a424a'), false);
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
    anchor: 'wall',
    name: 'Quadro branco (dinâmico por ensaio)', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildQuadroBranco(ctx, g, { ensaio: 'geral' }); return { g: g }; }
  });

  C.register('mural_relogio', {
    anchor: 'wall',
    name: 'Mural de cortiça e relógio', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildMuralRelogio(ctx, g); return { g: g }; }
  });

  C.register('estante_aco', {
    name: 'Estante de aço azul (almoxarifado)', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); return buildEstanteAco(ctx, g); }
  });

  C.register('extintor_incendio', {
    anchor: 'wall',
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
    anchor: 'wall',
    name: 'Jaleco de laboratório no cabide', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildJalecoCabide(ctx, g); return { g: g }; }
  });

  C.register('estrado_amostras', {
    name: 'Estrado com blocos parafinados e sacos', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildEstradoAmostras(ctx, g); return { g: g }; }
  });

  C.register('balcao_indeformadas', {
    name: 'Balcão de amostras indeformadas', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); return buildBalcaoIndeformadas(ctx, g); }
  });

  C.register('mangueira_balde', {
    name: 'Mangueira enrolada e balde azul', cat: CAT,
    build: function (ctx) { const g = new ctx.T.Group(); buildMangueiraBalde(ctx, g); return { g: g }; }
  });

  // Piloto de bancada modular com sockets e superfície declarativa (base em y = 0, origem no canto frontal-esquerdo)
  C.register('bancada_frente', {
    name: 'Bancada principal da frente (450 cm)', cat: CAT,
    collider: { type: 'box', size: [450, 90, 90], offset: [225, 45, 0], blocksWalk: true, blocksDrop: true },
    build: function (ctx, opt) {
      opt = opt || {};
      const T = ctx.T;
      const len = opt.len || 450;
      const depth = opt.depth || 90;
      const h = opt.h || 90;
      const g = new T.Group();
      g.name = 'bancada_frente';
      if (ctx.P && ctx.P.bench) {
        ctx.P.bench(g, len, h, { pillars: opt.pillars || [0, 148, 296, len - 10] });
      }
      const sockDefs = {
        slot_esq:    [64, 35, h],
        slot_centro: [Math.round(len * 0.5), 45, h],
        slot_dir:    [Math.max(180, len - 110), 45, h],
        slot_estufa: [Math.max(200, len - 33), 22, h]
      };
      const sockets = {};
      Object.keys(sockDefs).forEach(function (k) {
        const s = new T.Object3D();
        s.name = 'socket_' + k;
        s.userData = { socket: k };
        const p = sockDefs[k];
        s.position.set(p[0], p[2], p[1]);
        g.add(s);
        sockets[k] = s;
      });
      return {
        g: g,
        sockets: sockets,
        surfaces: [{ id: 'frente', x0: 0, x1: len, y0: 0, y1: depth, z: h }]
      };
    }
  });
})(this);
