// Motor de áudio do EduSolos (engine/sound.js) — 100% Web Audio API, sem arquivos externos.
// Três canais independentes com preferência salva no navegador:
//   sons    materiais (alumínio, cerâmica, vidro, plástico, saco, pano), impactos no granito, solo granular, água, passos leves, UI
//   sala    ambiente suave (ruído rosa filtrado: ar da sala / brisa na home)
//   musica  trilha acolhedora estilo joguinho (marimba + piano elétrico + baixo), com dois climas:
//           'home' (tela inicial do laboratório, mais alegre) e 'lab' (dentro do ensaio, mais calma)
//
// Compatível com todas as chamadas atuais de hud.js, ensaios/amo e ensaios/tat,
// e pronto para a home do Ensaiar via SND.enterHome() / SND.leaveHome() / SND.nav().
(function (root) {
  let inst = null;

  function create() {
    const AC = root.AudioContext || root.webkitAudioContext;
    const KEY = 'edusolos-som';
    let pref = { sons: true, sala: true, musica: true };
    try {
      const s = JSON.parse(root.localStorage.getItem(KEY) || 'null');
      if (s) pref = Object.assign(pref, s);
    } catch (e) { /* sem localStorage */ }

    let ctx = null, master = null, comp = null, reverb = null;
    let bus = {}, revSend = {};
    let whiteBuf = null, pinkBuf = null;
    let mode = 'off';      // 'off' | 'home' | 'lab'
    let homeOn = false;    // se a home do laboratório está montada atrás do ensaio
    let stepAlt = 0;       // alterna pé esquerdo / direito nos passos

    const VOL = { sons: 0.62, sala: 0.14, musica: 0.17 };

    function ok() { return !!ctx && ctx.state !== 'closed'; }

    // ---- buffers reutilizáveis: ruído branco, ruído rosa (Paul Kellet) e IR de sala curta
    function buildBuffers() {
      const sr = ctx.sampleRate;
      const len = sr * 3;
      whiteBuf = ctx.createBuffer(1, len, sr);
      pinkBuf = ctx.createBuffer(1, len, sr);
      const wd = whiteBuf.getChannelData(0);
      const pd = pinkBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        wd[i] = w;
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.96900 * b2 + w * 0.1538520;
        b3 = 0.86650 * b3 + w * 0.3104856;
        b4 = 0.55000 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.0168980;
        pd[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.055;
        b6 = w * 0.115926;
      }

      // Reverb curta de laboratório (~0.42 s) para dar coesão espacial
      const irLen = Math.floor(sr * 0.44);
      const ir = ctx.createBuffer(2, irLen, sr);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < irLen; i++) {
          const u = i / irLen;
          const dec = Math.pow(1 - u, 2.8);
          lp = lp * 0.62 + (Math.random() * 2 - 1) * 0.38;
          // primeiras reflexões leves nos primeiros 30 ms
          const er = (i === Math.floor(sr * 0.011) || i === Math.floor(sr * 0.023)) ? 0.35 : 0;
          d[i] = (lp * 0.5 + er) * dec;
        }
      }
      reverb = ctx.createConvolver();
      reverb.buffer = ir;
      const revLP = ctx.createBiquadFilter();
      revLP.type = 'lowpass';
      revLP.frequency.value = 3400;
      reverb.connect(revLP);
      revLP.connect(comp);
    }

    function wake() {
      if (!AC) return;
      try {
        if (!ctx) {
          ctx = new AC();
          comp = ctx.createDynamicsCompressor();
          comp.threshold.value = -14;
          comp.knee.value = 18;
          comp.ratio.value = 3;
          comp.attack.value = 0.004;
          comp.release.value = 0.18;

          master = ctx.createGain();
          master.gain.value = 0.92;
          comp.connect(master);
          master.connect(ctx.destination);

          buildBuffers();

          Object.keys(VOL).forEach(function (k) {
            const g = ctx.createGain();
            g.gain.value = pref[k] ? VOL[k] : 0;
            g.connect(comp);
            bus[k] = g;

            if (k === 'sons' || k === 'musica') {
              const rs = ctx.createGain();
              rs.gain.value = k === 'musica' ? 0.30 : 0.14;
              g.connect(rs);
              rs.connect(reverb);
              revSend[k] = rs;
            }
          });
        }
        if (ctx.state === 'suspended') ctx.resume();
        if (mode !== 'off') {
          startRoom();
          startMusic();
          applyMode();
        }
      } catch (e) { ctx = null; }
    }

    function save() {
      try { root.localStorage.setItem(KEY, JSON.stringify(pref)); } catch (e) { /* ignore */ }
    }
    function set(k, on) {
      pref[k] = !!on;
      save();
      if (ok() && bus[k]) bus[k].gain.setTargetAtTime(on ? VOL[k] : 0, ctx.currentTime, 0.22);
    }
    function get(k) { return !!pref[k]; }

    function rand(a, b) { return a + Math.random() * (b - a); }
    function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

    // =========================================================
    // PEÇAS DE SÍNTESE (SFX)
    // =========================================================
    function env(g, t0, a, peak, dec) {
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(Math.max(0.0002, peak), t0 + Math.max(0.001, a));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + Math.max(0.01, dec));
    }

    // batida modal (parciais inarmônicos com leve variação de afinação)
    function modal(base, parts, dec, gain, jitter, type) {
      if (!ok() || !pref.sons) return;
      const t = ctx.currentTime;
      const jit = jitter != null ? jitter : 0.035;
      parts.forEach(function (p, i) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type || 'sine';
        o.frequency.value = base * p * (1 + (Math.random() * 2 - 1) * jit);
        const d = dec / (1 + i * 0.55);
        const pk = gain / (1 + i * 0.85);
        env(g, t, 0.002, pk, d);
        o.connect(g); g.connect(bus.sons);
        o.start(t); o.stop(t + d + 0.06);
      });
    }

    // ruído filtrado (branco ou rosa)
    function noise(buf, type, freq, q, dur, gain, a, tOffset) {
      if (!ok() || !pref.sons) return null;
      const t = ctx.currentTime + (tOffset || 0);
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = buf || pinkBuf; s.loop = true;
      f.type = type; f.frequency.value = freq; f.Q.value = q || 0.8;
      env(g, t, a || 0.004, gain, dur);
      s.connect(f); f.connect(g); g.connect(bus.sons);
      s.start(t, Math.random() * 2); s.stop(t + (a || 0.004) + dur + 0.08);
      return { s: s, f: f, g: g };
    }

    // impacto físico na bancada de granito (peso: 0.4 leve a 1.3 pesado)
    function thud(weight) {
      if (!ok() || !pref.sons) return;
      const w = weight || 0.8;
      const t = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      const f0 = rand(145, 175) / Math.pow(w, 0.25);
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(52, t + 0.045);
      env(g, t, 0.002, 0.16 * w, 0.055 * w);
      o.connect(g); g.connect(bus.sons);
      o.start(t); o.stop(t + 0.09);
      noise(pinkBuf, 'lowpass', 720, 0.7, 0.032, 0.09 * w, 0.002);
    }

    // ---- Materiais físicos
    const MAT = {
      // Alumínio (bandejas, bacias, concha, peneiras, fundo): brilhante, leve e levemente oco
      aluminio: function (k) {
        const s = k || 1;
        modal(640 * s, [1, 1.58, 2.24, 3.12, 4.45], 0.26, 0.13, 0.03);
        noise(whiteBuf, 'bandpass', 3600 * s, 2.4, 0.025, 0.06, 0.001);
      },
      // Alumínio fino/pequeno (cápsulas de umidade)
      aluminio_fino: function (k) {
        const s = k || 1;
        modal(1380 * s, [1, 1.72, 2.68, 3.95], 0.19, 0.10, 0.03);
        noise(whiteBuf, 'highpass', 4200, 0.8, 0.018, 0.04, 0.001);
      },
      // Alias compatível com chamadas antigas ('metal')
      metal: function (k) { MAT.aluminio(k); },

      // Cerâmica / porcelana (placa esmaltada, almofariz, mão de gral): clique seco + corpo denso cristalino
      ceramica: function (k) {
        const s = k || 1;
        modal(1680 * s, [1, 2.26, 3.78], 0.13, 0.13, 0.025);
        noise(whiteBuf, 'bandpass', 4100, 3.2, 0.012, 0.08, 0.001);
      },
      porc: function (k) { MAT.ceramica(k); },

      // Vidro fino (provetas, dessecador): toque claro e ressonância mais longa
      vidro: function (k) {
        const s = k || 1;
        modal(2420 * s, [1, 2.74, 4.92], 0.42, 0.09, 0.02);
        noise(whiteBuf, 'highpass', 5200, 0.9, 0.01, 0.03, 0.001);
      },

      // Plástico oco (pisseta)
      plast: function (k) {
        if (!ok() || !pref.sons) return;   // sem áudio (navegador sem Web Audio ou ainda não acordado): não toca
        const s = k || 1;
        const t = ctx.currentTime;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(360 * s, t);
        o.frequency.exponentialRampToValueAtTime(190 * s, t + 0.055);
        env(g, t, 0.002, 0.11, 0.06);
        o.connect(g); g.connect(bus.sons);
        o.start(t); o.stop(t + 0.09);
        noise(pinkBuf, 'bandpass', 1250, 1.5, 0.04, 0.09, 0.002);
      },

      // Saco plástico / amostra: farfalhar com micro-estalos
      saco: function () {
        for (let i = 0; i < 4; i++) {
          noise(whiteBuf, 'bandpass', rand(1800, 4200), 1.6, rand(0.035, 0.07), rand(0.04, 0.08), 0.005, i * 0.032);
        }
        noise(pinkBuf, 'lowpass', 850, 0.6, 0.14, 0.08, 0.01);
      },

      // Pano / flanela
      pano: function () {
        noise(pinkBuf, 'bandpass', 680, 0.7, 0.11, 0.10, 0.015);
      },

      // Torrão seco / solo solto na mão
      torrao: function () {
        thud(0.45);
        noise(whiteBuf, 'bandpass', 2200, 1.2, 0.035, 0.05, 0.002);
      },

      // Madeira / bancada / pele
      madeira: function () {
        modal(280, [1, 2.35], 0.085, 0.14, 0.03);
        noise(pinkBuf, 'lowpass', 1100, 0.7, 0.035, 0.07, 0.002);
      },
      pele: function () {
        thud(0.35);
        noise(pinkBuf, 'lowpass', 520, 0.8, 0.045, 0.08, 0.004);
      },
      granito: function (k) { thud(k || 0.9); }
    };

    const KIND = {
      concha: 'aluminio',
      bandeja: 'aluminio',
      fundo: 'aluminio',
      pan: 'aluminio',
      sieve: 'aluminio',
      capsula: 'aluminio_fino',
      almofariz: 'ceramica',
      mao: 'ceramica',
      placa: 'ceramica',
      proveta: 'vidro',
      saco: 'saco',
      pisseta: 'plast',
      pano: 'pano',
      torrao: 'torrao',
      punhado: 'torrao'
    };

    const WEIGHT = {
      almofariz: 1.25, placa: 1.0, bandeja: 0.95, sieve: 0.85, fundo: 0.85, pan: 0.75,
      proveta: 0.7, concha: 0.65, mao: 0.7, saco: 0.9, pisseta: 0.6, capsula: 0.35, pano: 0.25, torrao: 0.3
    };

    function matOf(kind) { return MAT[KIND[kind] || 'plast'] || MAT.plast; }

    // ---- Solo granular: cascata de micro-grãos individuais + leito de areia/silte
    function solo(dur, tipo) {
      if (!ok() || !pref.sons) return;
      const D = dur || 0.65;
      const coarse = tipo === 'arenoso';
      const fine = tipo === 'argiloso';
      // leito contínuo suave
      noise(pinkBuf, 'bandpass', coarse ? 2900 : fine ? 1200 : 1900, 0.85, D, coarse ? 0.09 : 0.075, 0.04);
      // micro-grãos caindo com variação orgânica
      const count = Math.min(40, Math.max(14, Math.round(D * 38)));
      for (let i = 0; i < count; i++) {
        const frac = i / count;
        const envShape = Math.sin(frac * Math.PI); // cresce no meio e morre nas pontas
        const off = frac * D * 0.9 + Math.random() * 0.025;
        const freq = coarse ? rand(2400, 5600) : fine ? rand(900, 2200) : rand(1600, 3800);
        noise(whiteBuf, 'bandpass', freq, rand(1.6, 3.2), rand(0.012, 0.028), (0.025 + 0.055 * envShape) * rand(0.6, 1.2), 0.002, off);
      }
    }

    // ---- Água realista: fluxo filtrado + gotas/bolhas com pitch-bend ascendente
    function droplet(tOffset, pitchScale, gain) {
      if (!ok() || !pref.sons) return;
      const t = ctx.currentTime + (tOffset || 0);
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      const f0 = rand(380, 680) * (pitchScale || 1);
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f0 * rand(1.85, 2.45), t + rand(0.032, 0.055));
      env(g, t, 0.003, gain || 0.055, rand(0.04, 0.07));
      o.connect(g); g.connect(bus.sons);
      o.start(t); o.stop(t + 0.12);
    }

    function agua(dur, tipo) {
      if (!ok() || !pref.sons) return;
      const D = dur || 0.7;
      const t = ctx.currentTime;
      // camada 1: corpo do jato / fluxo (ruído rosa)
      const n1 = noise(pinkBuf, 'bandpass', 820, 1.1, D, 0.13, 0.03);
      if (n1) {
        n1.f.frequency.setValueAtTime(620, t);
        n1.f.frequency.linearRampToValueAtTime(tipo === 'agitar' ? 1150 : 1480, t + D * 0.75);
        n1.f.frequency.linearRampToValueAtTime(860, t + D);
      }
      // camada 2: espuma / spray agudo bem suave
      noise(whiteBuf, 'highpass', 3200, 0.6, D * 0.9, 0.03, 0.05);
      // camada 3: gotas e bolhas
      const drops = Math.min(12, Math.max(4, Math.round(D * 9)));
      for (let i = 0; i < drops; i++) {
        droplet(0.04 + (i / drops) * D * 0.85 + Math.random() * 0.05, rand(0.85, 1.35), rand(0.03, 0.065));
      }
    }

    // ---- Atrito contínuo (esfregar solo, destorroar, peneirar, pano)
    let rubN = null;
    function rub(k) {
      stopRub();
      if (!ok() || !pref.sons || !k || k === 'nenhum') return;
      const t = ctx.currentTime;
      const s = ctx.createBufferSource();
      const f = ctx.createBiquadFilter();
      const g = ctx.createGain();
      const lfo = ctx.createOscillator();
      const lg = ctx.createGain();

      const isSieve = k === 'peneira';
      const isGrind = k === 'grind';
      const isRough = k === 'tato' || k === 'aspero' || isSieve || isGrind;

      s.buffer = isRough ? whiteBuf : pinkBuf;
      s.loop = true;

      if (isSieve) {
        f.type = 'bandpass'; f.frequency.value = 3400; f.Q.value = 1.4;
      } else if (isGrind) {
        f.type = 'bandpass'; f.frequency.value = 1650; f.Q.value = 1.1;
      } else if (isRough) {
        f.type = 'bandpass'; f.frequency.value = 2900; f.Q.value = 1.1;
      } else {
        f.type = 'bandpass'; f.frequency.value = 720; f.Q.value = 0.7;
      }

      const baseG = isSieve ? 0.075 : isRough ? 0.07 : 0.065;
      g.gain.value = 0;
      g.gain.setTargetAtTime(baseG, t, 0.04);

      lfo.frequency.value = isSieve ? 9.5 : isGrind ? 4.5 : 6.2;
      lg.gain.value = baseG * 0.55;
      lfo.connect(lg); lg.connect(g.gain);

      s.connect(f); f.connect(g); g.connect(bus.sons);
      s.start(t, Math.random() * 2); lfo.start(t);
      rubN = { s: s, g: g, lfo: lfo };
    }

    function stopRub() {
      if (!rubN || !ok()) { rubN = null; return; }
      const n = rubN, t = ctx.currentTime; rubN = null;
      n.g.gain.setTargetAtTime(0, t, 0.05);
      try { n.s.stop(t + 0.25); n.lfo.stop(t + 0.25); } catch (e) { /* ignore */ }
    }

    // ---- Quebra de torrão seco (estalo + farelo caindo)
    function crack() {
      if (!ok() || !pref.sons) return;
      noise(whiteBuf, 'bandpass', 2100, 1.3, 0.045, 0.18, 0.001);
      thud(0.5);
      for (let i = 0; i < 5; i++) {
        noise(whiteBuf, 'bandpass', rand(1500, 3400), 1.8, rand(0.02, 0.05), rand(0.035, 0.08), 0.002, 0.045 + i * 0.038);
      }
    }

    // ---- Passos BEM leves no piso do laboratório (alternando pé esquerdo e direito)
    function passo() {
      if (!ok() || !pref.sons) return;
      stepAlt = 1 - stepAlt;
      const t = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      const f0 = stepAlt ? rand(108, 122) : rand(96, 110);
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(48, t + 0.032);
      env(g, t, 0.004, 0.048, 0.036);
      o.connect(g); g.connect(bus.sons);
      o.start(t); o.stop(t + 0.06);
      // leve atrito de sola no piso
      noise(pinkBuf, 'bandpass', stepAlt ? 780 : 660, 0.9, 0.028, 0.026, 0.004);
    }

    // =========================================================
    // AMBIENTE DA SALA / HOME (ruído rosa suave, sem cansar o ouvido)
    // =========================================================
    let room = null;
    function startRoom() {
      if (!ok() || room) return;
      const t = ctx.currentTime;
      const s = ctx.createBufferSource();
      const f = ctx.createBiquadFilter();
      const g = ctx.createGain();
      const lfo = ctx.createOscillator();
      const lg = ctx.createGain();

      s.buffer = pinkBuf; s.loop = true;
      f.type = 'lowpass'; f.frequency.value = mode === 'home' ? 420 : 280; f.Q.value = 0.5;

      // respiração muito lenta do ar (ciclo ~14 s)
      lfo.frequency.value = 0.07;
      lg.gain.value = 45;
      lfo.connect(lg); lg.connect(f.frequency);

      g.gain.value = 0;
      g.gain.setTargetAtTime(0.42, t, 1.4);
      s.connect(f); f.connect(g); g.connect(bus.sala);
      s.start(t); lfo.start(t);

      // zumbido quase imperceptível de equipamento no modo 'lab' (desligado na 'home')
      const h = ctx.createOscillator(), hg = ctx.createGain();
      h.type = 'sine'; h.frequency.value = 120;
      hg.gain.value = 0;
      hg.gain.setTargetAtTime(mode === 'lab' ? 0.009 : 0, t, 1.8);
      h.connect(hg); hg.connect(bus.sala); h.start(t);

      room = { s: s, f: f, g: g, lfo: lfo, h: h, hg: hg };
    }

    function stopRoom() {
      if (!room || !ok()) { room = null; return; }
      const t = ctx.currentTime, r = room; room = null;
      r.g.gain.setTargetAtTime(0, t, 0.35);
      r.hg.gain.setTargetAtTime(0, t, 0.35);
      try { r.s.stop(t + 1.6); r.lfo.stop(t + 1.6); r.h.stop(t + 1.6); } catch (e) { /* ignore */ }
    }

    // =========================================================
    // MÚSICA "CARA DE JOGUINHO" (cozy marimba + Rhodes quente + baixo)
    // =========================================================
    // Progressão de 8 compassos em Fá maior (calma, acolhedora e curiosa)
    const PROG = [
      { bass: 41, ch: [53, 57, 60, 64] }, // Fmaj7
      { bass: 38, ch: [53, 57, 60, 64] }, // Dm9
      { bass: 46, ch: [53, 58, 62, 65] }, // Bbmaj7
      { bass: 48, ch: [55, 60, 62, 65] }, // C9sus4
      { bass: 45, ch: [55, 60, 64, 67] }, // Am7
      { bass: 38, ch: [53, 57, 60, 62] }, // Dm7
      { bass: 43, ch: [53, 58, 62, 65] }, // Gm9
      { bass: 48, ch: [55, 58, 62, 64] }  // C9
    ];
    // Escala pentatônica de Fá maior (F, G, A, C, D) em duas oitavas
    const SCALE = [65, 67, 69, 72, 74, 77, 79, 81];
    // Padrões rítmicos de melodia (índices em colcheias de 0 a 7 por compasso)
    const MOTIFS = [
      [0, 3, 5],
      [0, 2, 4, 6],
      [1, 4, 6],
      [0, 3, 6]
    ];

    let musOn = false, musT = 0, barN = 0, musF = null, lastNoteIdx = 3;

    // Piano elétrico suave (acorde quente)
    function playChord(notes, t, dur, vel) {
      notes.forEach(function (m, i) {
        const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
        o1.type = 'sine'; o2.type = 'triangle';
        const f = mtof(m);
        o1.frequency.value = f;
        o2.frequency.value = f * 2; // 2º harmônico bem baixo para calor de Rhodes
        const g2 = ctx.createGain();
        g2.gain.value = 0.14;
        const pk = vel / (1 + i * 0.25);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(pk, t + 0.06);
        g.gain.exponentialRampToValueAtTime(pk * 0.45, t + dur * 0.75);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.35);
        o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(musF);
        o1.start(t); o2.start(t);
        o1.stop(t + dur + 0.45); o2.stop(t + dur + 0.45);
      });
    }

    // Marimba / kalimba acolhedora (nota curta e simpática com "cara de jogo")
    function playMallet(midi, t, vel, dest) {
      dest = dest || musF;
      const f = mtof(midi);
      const o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      const g1 = ctx.createGain(), g2 = ctx.createGain();
      o1.type = 'sine'; o2.type = 'sine';
      o1.frequency.value = f;
      o2.frequency.value = f * 3.98; // harmônico característico de marimba/madeira
      env(g1, t, 0.005, vel, 0.58);
      env(g2, t, 0.003, vel * 0.16, 0.09);
      o1.connect(g1); o2.connect(g2);
      g1.connect(dest); g2.connect(dest);
      o1.start(t); o2.start(t);
      o1.stop(t + 0.7); o2.stop(t + 0.14);
    }

    // Baixo redondo quente
    function playBass(midi, t, dur, vel) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = mtof(midi);
      env(g, t, 0.02, vel, dur);
      o.connect(g); g.connect(musF);
      o.start(t); o.stop(t + dur + 0.1);
    }

    // Pulso ultra-leve de shaker (só na home do laboratório)
    function playShaker(t, vel) {
      if (!pinkBuf) return;
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = pinkBuf; s.loop = true;
      f.type = 'highpass'; f.frequency.value = 5200;
      env(g, t, 0.004, vel, 0.038);
      s.connect(f); f.connect(g); g.connect(musF);
      s.start(t, Math.random() * 2); s.stop(t + 0.06);
    }

    function scheduleBar() {
      if (!musOn || !ok()) return;
      const isHome = mode === 'home';
      const beat = isHome ? 0.72 : 0.88; // ~83 BPM na home, ~68 BPM calminho no ensaio
      const barLen = beat * 4;
      const t0 = ctx.currentTime + 0.06;
      const step = PROG[barN % PROG.length];

      // Acorde quente no tempo 1 (e um toque leve de resposta no tempo 3 na home)
      playChord(step.ch, t0, barLen * 0.92, isHome ? 0.052 : 0.042);
      if (isHome) playChord(step.ch.slice(1), t0 + beat * 2.5, beat * 1.4, 0.022);

      // Baixo no tempo 1 e passagem leve no 3.5
      playBass(step.bass, t0, beat * 2.4, isHome ? 0.075 : 0.055);
      if (isHome && barN % 2 === 1) playBass(step.bass + 7, t0 + beat * 3, beat * 0.9, 0.045);

      // Melodia de marimba/kalimba por movimento conjunto (nunca saltos aleatórios estridentes)
      const motif = MOTIFS[(barN + Math.floor(Math.random() * 2)) % MOTIFS.length];
      const playThisBar = isHome || (barN % 2 === 0); // no ensaio, deixa respirar a cada 2 compassos
      if (playThisBar) {
        motif.forEach(function (eighth, idx) {
          if (!isHome && idx > 1) return; // mais esparsa dentro do ensaio
          if (Math.random() < 0.18) return; // pausa ocasional natural
          const delta = Math.floor(Math.random() * 5) - 2; // passo de -2 a +2 na pentatônica
          lastNoteIdx = Math.max(0, Math.min(SCALE.length - 1, lastNoteIdx + delta));
          const swing = (eighth % 2 === 1) ? beat * 0.04 : 0;
          playMallet(SCALE[lastNoteIdx], t0 + eighth * (beat / 2) + swing, isHome ? 0.068 : 0.045);
        });
      }

      // Shaker suave na home para reforçar o clima de joguinho
      if (isHome) {
        for (let i = 0; i < 8; i++) {
          playShaker(t0 + i * (beat / 2) + (i % 2 ? beat * 0.04 : 0), i % 2 === 0 ? 0.011 : 0.006);
        }
      }

      barN++;
      musT = setTimeout(scheduleBar, Math.round(barLen * 1000) - 70);
    }

    function startMusic() {
      if (!ok() || musOn) return;
      musOn = true;
      if (!musF) {
        musF = ctx.createBiquadFilter();
        musF.type = 'lowpass';
        musF.frequency.value = mode === 'home' ? 2800 : 1600;
        musF.connect(bus.musica);
      }
      scheduleBar();
    }

    function stopMusic() {
      musOn = false;
      if (musT) { clearTimeout(musT); musT = 0; }
    }

    // ajusta o filtro e o clima quando alterna entre 'home' e 'lab'
    function applyMode() {
      if (!ok()) return;
      const t = ctx.currentTime;
      if (musF) musF.frequency.setTargetAtTime(mode === 'home' ? 2800 : 1550, t, 0.9);
      if (room) {
        room.f.frequency.setTargetAtTime(mode === 'home' ? 420 : 280, t, 1.0);
        room.hg.gain.setTargetAtTime(mode === 'lab' ? 0.009 : 0, t, 1.2);
      }
    }

    // =========================================================
    // API PÚBLICA
    // =========================================================
    return {
      wake: wake, set: set, get: get, ok: ok,

      // Home do laboratório 3D (chamar em lab3d.js)
      enterHome: function () {
        homeOn = true;
        if (mode !== 'lab') { mode = 'home'; wake(); }
      },
      leaveHome: function () {
        homeOn = false;
        if (mode === 'home') { mode = 'off'; stopRub(); stopRoom(); stopMusic(); }
      },

      // Entrada e saída de um ensaio
      enter: function () {
        mode = 'lab';
        wake();
      },
      leave: function () {
        stopRub();
        if (homeOn) { mode = 'home'; applyMode(); }
        else { mode = 'off'; stopRoom(); stopMusic(); }
      },

      // Pegar e pousar objetos (pousar sempre inclui o impacto na bancada de granito)
      pick: function (kind) {
        matOf(kind)(1.08);
      },
      put: function (kind) {
        thud(WEIGHT[kind] || 0.7);
        matOf(kind)(0.88);
      },
      hit: function (m, k) {
        if (MAT[m]) MAT[m](k);
      },

      solo: solo,
      agua: agua,
      rub: rub,
      stopRub: stopRub,

      use: function (kind, tg) {
        if (kind === 'pisseta') { MAT.plast(1.05); agua(0.75, 'jato'); return; }
        if (kind === 'concha') { solo(0.6); return; }
        if (kind === 'pano') { MAT.pano(); return; }
        matOf(kind)(0.95);
      },

      tap: function (tg) {
        tg = String(tg || '');
        if (tg === 'mao') { MAT.pele(); return; }
        if (tg === 'sabao' || tg === 'pia') { agua(0.85); return; }
        if (tg.indexOf('pro:') === 0) { MAT.vidro(0.92); setTimeout(function () { agua(1.0, 'agitar'); }, 160); return; }
        if (tg.indexOf('cap:') === 0) { MAT.ceramica(); return; }
        if (tg.indexOf('tor:') === 0) { MAT.torrao(); return; }
        if (tg.indexOf('band:') === 0) { MAT.aluminio(0.82); return; }
      },

      crack: crack,

      // Feedbacks de interface (calorosos e com cara de jogo)
      no: function () {
        if (!ok() || !pref.sons) return;
        const t = ctx.currentTime;
        [246, 196].forEach(function (f, i) {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'triangle'; o.frequency.value = f;
          env(g, t + i * 0.09, 0.006, 0.075, 0.11);
          o.connect(g); g.connect(bus.sons);
          o.start(t + i * 0.09); o.stop(t + i * 0.09 + 0.15);
        });
      },
      ui: function () {
        if (!ok() || !pref.sons) return;
        playMallet(79, ctx.currentTime, 0.08, bus.sons); // G5 curtinho e agradável
      },
      // Navegação na home do laboratório (entrar numa sala ou escolher ensaio)
      nav: function (up) {
        if (!ok() || !pref.sons) return;
        const t = ctx.currentTime;
        const notes = up === false ? [74, 69] : [69, 74]; // A4 <-> D5
        notes.forEach(function (m, i) { playMallet(m, t + i * 0.055, 0.07, bus.sons); });
      },
      page: function () {
        noise(pinkBuf, 'bandpass', 2600, 0.7, 0.12, 0.065, 0.015);
        noise(whiteBuf, 'highpass', 3800, 0.6, 0.07, 0.025, 0.02, 0.03);
      },
      beep: function () {
        modal(2620, [1], 0.085, 0.055, 0.005);
      },
      porta: function () {
        thud(1.1);
        modal(210, [1, 2.15], 0.22, 0.10, 0.02);
        noise(pinkBuf, 'lowpass', 650, 0.6, 0.16, 0.07, 0.01);
      },
      passo: passo
    };
  }

  root.EduSolosSound = {
    get: function () {
      if (!inst) inst = create();
      return inst;
    }
  };
})(this);