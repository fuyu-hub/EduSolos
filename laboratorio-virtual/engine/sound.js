// Motor de áudio do EduSolos (engine/sound.js) — 100% Web Audio API, sem arquivos externos.
// Baseado no GeoLabAudio: música Lo-Fi Rhodes suave com vinil sutil, brisa marrom com pássaros
// em estéreo e efeitos sonoros calibrados de laboratório (peneiramento, gotas, impactos, cliques e chimes).
// Três canais independentes com preferência salva no navegador: sons, sala, musica.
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

    let ctx = null, master = null, comp = null;
    let bus = {};
    let whiteBuf = null, pinkBuf = null, brownBuf = null, vinylBuf = null;
    let mode = 'off';      // 'off' | 'home' | 'lab'
    let homeOn = false;
    let stepAlt = 0;

    // Volumes equilibrados por canal
    const VOL = { sons: 0.65, sala: 0.36, musica: 0.42 };

    function ok() { return !!ctx && ctx.state !== 'closed'; }

    function buildBuffers() {
      const sr = ctx.sampleRate;

      // Ruído branco e rosa (3 s) para SFX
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

      // Ruído marrom (4 s) para brisa suave (GeoLabAudio)
      const bLen = sr * 4;
      brownBuf = ctx.createBuffer(1, bLen, sr);
      const bd = brownBuf.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bLen; i++) {
        const white = Math.random() * 2 - 1;
        bd[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = bd[i];
        bd[i] *= 3.0;
      }

      // Chiado sutil de vinil (3 s) (GeoLabAudio)
      vinylBuf = ctx.createBuffer(1, len, sr);
      const vd = vinylBuf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const baseNoise = (Math.random() * 2 - 1) * 0.015;
        const pop = Math.random() > 0.9994 ? (Math.random() * 2 - 1) * 0.35 : 0;
        vd[i] = baseNoise + pop;
      }
    }

    let visBound = false;
    function bindVis() {
      if (visBound || typeof document === 'undefined') return;
      visBound = true;
      document.addEventListener('visibilitychange', function () {
        if (!ctx) return;
        if (document.hidden) {
          if (ctx.state === 'running') ctx.suspend().catch(function () {});
        } else if (mode !== 'off' && ctx.state === 'suspended') {
          ctx.resume().catch(function () {});
        }
      });
    }

    function wake() {
      bindVis();
      if (!AC) return;
      try {
        if (!ctx) {
          ctx = new AC();
          comp = ctx.createDynamicsCompressor();
          comp.connect(ctx.destination);

          master = ctx.createGain();
          master.gain.value = 0.85;
          master.connect(comp);

          buildBuffers();

          Object.keys(VOL).forEach(function (k) {
            const g = ctx.createGain();
            g.gain.value = pref[k] ? VOL[k] : 0;
            g.connect(master);
            bus[k] = g;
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
      if (ok() && bus[k]) bus[k].gain.setTargetAtTime(on ? VOL[k] : 0, ctx.currentTime, 0.18);
    }
    function get(k) { return !!pref[k]; }

    function rand(a, b) { return a + Math.random() * (b - a); }

    // =========================================================
    // 1. MÚSICA LO-FI (GeoLabAudio: Fmaj7 -> Em7 -> Dm7 -> Cmaj7 + vinil)
    // =========================================================
    const CHORDS = [
      [174.61, 220.00, 261.63, 329.63], // Fmaj7
      [164.81, 196.00, 246.94, 293.66], // Em7
      [146.83, 174.61, 220.00, 261.63], // Dm7
      [130.81, 164.81, 196.00, 246.94]  // Cmaj7
    ];
    const MELODY = [523.25, 587.33, 659.25, 783.99, 880.00]; // Pentatônica de C5
    let musOn = false, musTimer = 0, chordIdx = 0, vinylNode = null, vinylGain = null, musScale = null;

    function playLofiNote(freq, startTime, duration, volume) {
      const osc = ctx.createOscillator();
      const oscDetune = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);

      oscDetune.type = 'sine';
      oscDetune.frequency.setValueAtTime(freq * 1.003, startTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(mode === 'home' ? 1050 : 880, startTime);
      filter.frequency.exponentialRampToValueAtTime(420, startTime + duration);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(filter);
      oscDetune.connect(filter);
      filter.connect(gain);
      gain.connect(musScale);

      osc.start(startTime);
      oscDetune.start(startTime);
      osc.stop(startTime + duration + 0.1);
      oscDetune.stop(startTime + duration + 0.1);
    }

    function playBassNote(freq, startTime, duration, volume) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(volume, startTime + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

      osc.connect(gain);
      gain.connect(musScale);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.1);
    }

    function lofiStep() {
      if (!musOn || !ok()) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      const now = ctx.currentTime;
      const chord = CHORDS[chordIdx];

      // Acorde estilo Rhodes abafado com atraso humano
      chord.forEach(function (freq, i) {
        playLofiNote(freq, now + i * 0.04, 3.6, 0.07);
      });

      // Baixo suave (uma oitava abaixo da fundamental)
      playBassNote(chord[0] / 2, now, 3.5, 0.14);

      // Melodia esparsa na pentatônica
      if (Math.random() > 0.4) {
        const note1 = MELODY[Math.floor(Math.random() * MELODY.length)];
        playLofiNote(note1, now + 1.2, 1.8, 0.035);
        if (Math.random() > 0.5) {
          const note2 = MELODY[Math.floor(Math.random() * MELODY.length)];
          playLofiNote(note2, now + 2.2, 1.5, 0.03);
        }
      }

      chordIdx = (chordIdx + 1) % CHORDS.length;
    }

    function startMusic() {
      if (!ok() || musOn) return;
      musOn = true;
      if (!musScale) {
        musScale = ctx.createGain();
        musScale.gain.value = mode === 'home' ? 1.0 : 0.78;
        musScale.connect(bus.musica);
      }
      // Chiado sutil de vinil
      if (!vinylNode && vinylBuf) {
        const noise = ctx.createBufferSource();
        noise.buffer = vinylBuf;
        noise.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 3200;
        vinylGain = ctx.createGain();
        vinylGain.gain.value = 0.09;
        noise.connect(filter);
        filter.connect(vinylGain);
        vinylGain.connect(musScale);
        noise.start();
        vinylNode = noise;
      }
      lofiStep();
      musTimer = setInterval(lofiStep, 3600);
    }

    function stopMusic() {
      musOn = false;
      if (musTimer) { clearInterval(musTimer); musTimer = 0; }
      if (vinylNode) {
        try { vinylNode.stop(); } catch (e) { /* ignore */ }
        vinylNode = null;
      }
    }

    // =========================================================
    // 2. AMBIENTE: BRISA SUAVE (Ruído Marrom) + PÁSSAROS EM ESTÉREO
    // =========================================================
    let room = null, birdTimer = 0;

    function playBirdChirp() {
      if (!ok() || !pref.sala || mode === 'off') return;
      if (typeof document !== 'undefined' && document.hidden) return;
      const now = ctx.currentTime;
      const chirps = Math.random() > 0.5 ? 2 : 3;
      const baseFreq = 2600 + Math.random() * 1500;
      const panValue = Math.random() * 1.6 - 0.8;
      const vol = mode === 'home' ? 0.042 : 0.018; // mais distante dentro do laboratório

      let dest = bus.sala;
      if (ctx.createStereoPanner) {
        const panner = ctx.createStereoPanner();
        panner.pan.value = panValue;
        panner.connect(bus.sala);
        dest = panner;
      }

      for (let i = 0; i < chirps; i++) {
        const start = now + i * (0.12 + Math.random() * 0.06);
        const dur = 0.08 + Math.random() * 0.05;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq, start);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, start + dur * 0.4);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.9, start + dur);

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(vol, start + dur * 0.25);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

        osc.connect(gain);
        gain.connect(dest);
        osc.start(start);
        osc.stop(start + dur + 0.02);
      }
    }

    function scheduleNextBird() {
      if (!room || !ok()) return;
      const delay = (mode === 'home' ? 2800 : 6500) + Math.random() * 5500;
      birdTimer = setTimeout(function () {
        if (!room) return;
        playBirdChirp();
        scheduleNextBird();
      }, delay);
    }

    function startRoom() {
      if (!ok() || room || !brownBuf) return;
      const t = ctx.currentTime;
      const windSource = ctx.createBufferSource();
      windSource.buffer = brownBuf;
      windSource.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = mode === 'home' ? 420 : 300;
      filter.Q.value = 1.2;

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.12;
      lfoGain.gain.value = 160;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.gain.setTargetAtTime(mode === 'home' ? 0.18 : 0.11, t, 1.2);

      windSource.connect(filter);
      filter.connect(gain);
      gain.connect(bus.sala);

      windSource.start(t);
      lfo.start(t);
      room = { s: windSource, f: filter, g: gain, lfo: lfo };
      scheduleNextBird();
    }

    function stopRoom() {
      if (birdTimer) { clearTimeout(birdTimer); birdTimer = 0; }
      if (!room || !ok()) { room = null; return; }
      const t = ctx.currentTime, r = room; room = null;
      r.g.gain.setTargetAtTime(0, t, 0.35);
      try { r.s.stop(t + 1.2); r.lfo.stop(t + 1.2); } catch (e) { /* ignore */ }
    }

    let outdoor = false;

    function applyMode() {
      if (!ok()) return;
      const t = ctx.currentTime;
      if (musScale) musScale.gain.setTargetAtTime(mode === 'home' ? 1.0 : 0.78, t, 0.8);
      if (room) {
        const freq = mode === 'home' ? 420 : (outdoor ? 560 : 280);
        const gain = mode === 'home' ? 0.18 : (outdoor ? 0.21 : 0.095);
        room.f.frequency.setTargetAtTime(freq, t, 0.75);
        room.g.gain.setTargetAtTime(gain, t, 0.75);
      }
    }

    function setOutdoor(on) {
      const next = !!on;
      if (next === outdoor) return;
      outdoor = next;
      applyMode();
    }

    // =========================================================
    // 3. EFEITOS SONOROS (SFX — GeoLabAudio + materiais limpos)
    // =========================================================
    function env(g, t0, a, peak, dec) {
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(Math.max(0.0002, peak), t0 + Math.max(0.001, a));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + Math.max(0.01, dec));
    }

    function noise(buf, type, freq, q, dur, gain, a, tOffset) {
      if (!ok() || !pref.sons) return null;
      const t = ctx.currentTime + (tOffset || 0);
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = buf || pinkBuf; s.loop = true;
      f.type = type; f.frequency.value = freq; f.Q.value = q || 0.9;
      env(g, t, a || 0.004, gain, dur);
      s.connect(f); f.connect(g); g.connect(bus.sons);
      s.start(t, Math.random() * 2); s.stop(t + (a || 0.004) + dur + 0.08);
      return { s: s, f: f, g: g };
    }

    // Impacto limpo (GeoLabAudio playCompactionThud adaptado por peso)
    function thud(weight) {
      if (!ok() || !pref.sons) return;
      const w = Math.max(0.3, Math.min(1.4, weight || 0.75));
      const now = ctx.currentTime;
      const osc = ctx.createOscillator(), oscGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(135 / Math.pow(w, 0.2), now);
      osc.frequency.exponentialRampToValueAtTime(44, now + 0.11);
      oscGain.gain.setValueAtTime(0.24 * w, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(oscGain); oscGain.connect(bus.sons);
      osc.start(now); osc.stop(now + 0.16);
      noise(pinkBuf, 'lowpass', 650, 0.8, 0.07, 0.11 * w, 0.002);
    }

    // Clique limpo de equipamento (GeoLabAudio playEquipmentClick)
    function equipClick(pitch) {
      if (!ok() || !pref.sons) return;
      const now = ctx.currentTime, p = pitch || 1;
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1050 * p, now);
      osc.frequency.exponentialRampToValueAtTime(280 * p, now + 0.025);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
      osc.connect(gain); gain.connect(bus.sons);
      osc.start(now); osc.stop(now + 0.04);
    }

    // Chime suave de laboratório (GeoLabAudio playLabChime)
    function labChime(notes) {
      if (!ok() || !pref.sons) return;
      const now = ctx.currentTime;
      (notes || [523.25, 659.25]).forEach(function (freq, i) {
        const start = now + i * 0.1;
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.10, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);
        osc.connect(gain); gain.connect(bus.sons);
        osc.start(start); osc.stop(start + 0.46);
      });
    }

    // Gota d'água limpa (GeoLabAudio playWaterDrop)
    function droplet(tOffset, pitchScale, vol) {
      if (!ok() || !pref.sons) return;
      const start = ctx.currentTime + (tOffset || 0);
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      const startFreq = (480 + Math.random() * 140) * (pitchScale || 1);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startFreq, start);
      osc.frequency.exponentialRampToValueAtTime(startFreq * 2.5, start + 0.065);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(vol || 0.11, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.08);
      osc.connect(gain); gain.connect(bus.sons);
      osc.start(start); osc.stop(start + 0.09);
    }

    function modalSoft(base, parts, dec, gain) {
      if (!ok() || !pref.sons) return;
      const t = ctx.currentTime;
      parts.forEach(function (p, i) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = base * p * rand(0.985, 1.015);
        const d = dec / (1 + i * 0.6);
        env(g, t, 0.003, gain / (1 + i * 1.1), d);
        o.connect(g); g.connect(bus.sons);
        o.start(t); o.stop(t + d + 0.05);
      });
    }

    const MAT = {
      aluminio: function (k) { const s = k || 1; modalSoft(540 * s, [1, 1.56, 2.3], 0.16, 0.08); equipClick(0.9 * s); },
      aluminio_fino: function (k) { const s = k || 1; modalSoft(980 * s, [1, 1.72], 0.13, 0.065); },
      metal: function (k) { MAT.aluminio(k); },
      ceramica: function (k) { const s = k || 1; modalSoft(1180 * s, [1, 2.15], 0.10, 0.085); equipClick(1.1 * s); },
      porc: function (k) { MAT.ceramica(k); },
      vidro: function (k) { const s = k || 1; modalSoft(1760 * s, [1, 2.55], 0.28, 0.065); },
      plast: function (k) { const s = k || 1; equipClick(0.65 * s); noise(pinkBuf, 'bandpass', 950, 1.2, 0.035, 0.06, 0.003); },
      saco: function () {
        for (let i = 0; i < 3; i++) noise(pinkBuf, 'bandpass', rand(1500, 2900), 1.4, 0.045, 0.05, 0.006, i * 0.035);
      },
      pano: function () { noise(pinkBuf, 'lowpass', 720, 0.7, 0.12, 0.08, 0.015); },
      torrao: function () { thud(0.45); noise(pinkBuf, 'bandpass', 1700, 1.2, 0.03, 0.04, 0.002); },
      madeira: function () { modalSoft(260, [1, 2.2], 0.08, 0.11); },
      pele: function () { thud(0.35); },
      granito: function (k) { thud(k || 0.85); }
    };

    const KIND = {
      concha: 'aluminio', bandeja: 'aluminio', fundo: 'aluminio', pan: 'aluminio', sieve: 'aluminio',
      capsula: 'aluminio_fino', pote: 'aluminio', frig: 'aluminio',
      almofariz: 'ceramica', mao: 'ceramica', placa: 'ceramica',
      proveta: 'vidro', vidro: 'vidro',
      saco: 'saco', fosforo: 'madeira', esp: 'aluminio_fino',
      pisseta: 'plast', alcool: 'plast', pano: 'pano', torrao: 'torrao', punhado: 'torrao',
      xicara: 'ceramica', pires: 'ceramica', garrafa_cafe: 'plast',
      speedy: 'aluminio', tampa_pen: 'aluminio', escova_pen: 'madeira', bandeja_pen: 'aluminio'
    };
    const WEIGHT = {
      almofariz: 1.15, placa: 0.95, bandeja: 0.9, sieve: 0.8, fundo: 0.8, pan: 0.7,
      proveta: 0.65, concha: 0.55, mao: 0.65, saco: 0.8, pisseta: 0.55, alcool: 0.6,
      capsula: 0.35, pano: 0.25, torrao: 0.3, esp: 0.35, fosforo: 0.3,
      xicara: 0.28, pires: 0.32, garrafa_cafe: 0.85,
      speedy: 1.1, tampa_pen: 0.5, escova_pen: 0.25, bandeja_pen: 0.65
    };
    function matOf(kind) { return MAT[KIND[kind] || 'plast'] || MAT.plast; }

    // Solo granular suave (inspirado no playSieveShake do GeoLabAudio)
    function solo(dur, tipo) {
      if (!ok() || !pref.sons) return;
      const D = Math.max(0.25, dur || 0.5);
      const now = ctx.currentTime;
      const coarse = tipo === 'arenoso', fine = tipo === 'argiloso';
      const n = noise(pinkBuf, 'bandpass', coarse ? 2400 : fine ? 1200 : 1850, 1.5, D, 0.14, 0.05);
      if (n) {
        n.f.frequency.setValueAtTime(coarse ? 2200 : 1600, now);
        n.f.frequency.linearRampToValueAtTime(coarse ? 3000 : 2100, now + D * 0.5);
        n.f.frequency.linearRampToValueAtTime(coarse ? 1700 : 1300, now + D);
      }
    }

    // Água limpa: fluxo suave em ruído rosa + gotas do GeoLabAudio
    function agua(dur, tipo) {
      if (!ok() || !pref.sons) return;
      const D = Math.max(0.3, dur || 0.75);
      const t = ctx.currentTime;
      const n1 = noise(pinkBuf, 'bandpass', 780, 1.1, D, 0.09, 0.04);
      if (n1) {
        n1.f.frequency.setValueAtTime(620, t);
        n1.f.frequency.linearRampToValueAtTime(tipo === 'agitar' ? 1050 : 1280, t + D * 0.7);
        n1.f.frequency.linearRampToValueAtTime(820, t + D);
      }
      const drops = Math.min(8, Math.max(3, Math.round(D * 6)));
      for (let i = 0; i < drops; i++) {
        droplet(0.05 + (i / drops) * D * 0.82 + Math.random() * 0.04, rand(0.9, 1.25), rand(0.05, 0.09));
      }
    }

    // Atrito contínuo suave (peneiramento, esfregar solo, destorroar, pano)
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

      s.buffer = pinkBuf;
      s.loop = true;

      f.type = 'bandpass';
      if (isSieve) { f.frequency.value = 2400; f.Q.value = 1.6; }
      else if (isGrind) { f.frequency.value = 1400; f.Q.value = 1.2; }
      else if (isRough) { f.frequency.value = 2100; f.Q.value = 1.2; }
      else { f.frequency.value = 680; f.Q.value = 0.8; }

      const baseG = isSieve ? 0.085 : isRough ? 0.07 : 0.06;
      g.gain.value = 0;
      g.gain.setTargetAtTime(baseG, t, 0.05);

      lfo.frequency.value = isSieve ? 7.5 : isGrind ? 4.2 : 5.5;
      lg.gain.value = baseG * 0.45;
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

    function crack() {
      if (!ok() || !pref.sons) return;
      thud(0.5);
      noise(pinkBuf, 'bandpass', 1900, 1.3, 0.06, 0.14, 0.002);
      for (let i = 0; i < 3; i++) {
        noise(pinkBuf, 'bandpass', rand(1400, 2600), 1.5, 0.035, 0.05, 0.003, 0.04 + i * 0.04);
      }
    }

    function passo() {
      if (!ok() || !pref.sons) return;
      stepAlt = 1 - stepAlt;
      const t = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(stepAlt ? rand(104, 116) : rand(92, 104), t);
      o.frequency.exponentialRampToValueAtTime(46, t + 0.035);
      env(g, t, 0.004, 0.038, 0.035);
      o.connect(g); g.connect(bus.sons);
      o.start(t); o.stop(t + 0.06);
    }

    // ---- Novos sons dedicados (café, fósforo, fogo, frigideira, rosca, esferas, tara, relógio)
    function tampaPop(open) {
      if (!ok() || !pref.sons) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      if (open !== false) {
        o.frequency.setValueAtTime(210, t);
        o.frequency.exponentialRampToValueAtTime(520, t + 0.055);
      } else {
        o.frequency.setValueAtTime(440, t);
        o.frequency.exponentialRampToValueAtTime(195, t + 0.05);
      }
      env(g, t, 0.003, 0.09, 0.065);
      o.connect(g); g.connect(bus.sons);
      o.start(t); o.stop(t + 0.09);
      noise(pinkBuf, 'bandpass', open !== false ? 1150 : 880, 1.8, 0.04, 0.055, 0.004);
    }

    function rosca(open) {
      if (!ok() || !pref.sons) return;
      const steps = 5;
      for (let i = 0; i < steps; i++) {
        const dt = i * 0.072;
        const base = open !== false ? (780 + i * 55) : (1020 - i * 50);
        noise(pinkBuf, 'bandpass', base, 2.4, 0.048, 0.055, 0.006, dt);
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(base * 0.42, ctx.currentTime + dt);
        o.frequency.exponentialRampToValueAtTime(base * 0.25, ctx.currentTime + dt + 0.035);
        env(g, ctx.currentTime + dt, 0.003, 0.03, 0.035);
        o.connect(g); g.connect(bus.sons);
        o.start(ctx.currentTime + dt); o.stop(ctx.currentTime + dt + 0.045);
      }
    }

    function servirCafe(dur) {
      if (!ok() || !pref.sons) return;
      const D = Math.max(0.45, dur || 1.15);
      const t = ctx.currentTime;
      // jato contínuo com ressonância subindo conforme a xícara de porcelana enche
      const n1 = noise(pinkBuf, 'bandpass', 620, 2.2, D, 0.095, 0.06);
      if (n1) {
        n1.f.frequency.setValueAtTime(540, t);
        n1.f.frequency.exponentialRampToValueAtTime(1420, t + D * 0.92);
      }
      const n2 = noise(pinkBuf, 'highpass', 2400, 0.9, D * 0.92, 0.032, 0.05);
      if (n2) {
        n2.f.frequency.setValueAtTime(2200, t);
        n2.f.frequency.linearRampToValueAtTime(3100, t + D * 0.9);
      }
      const drops = Math.min(10, Math.max(4, Math.floor(D * 7)));
      for (let i = 0; i < drops; i++) {
        const frac = i / drops;
        droplet(0.06 + frac * (D - 0.14) + rand(-0.02, 0.02), 0.75 + frac * 0.65, 0.024);
      }
    }

    function beber() {
      if (!ok() || !pref.sons) return;
      const t = ctx.currentTime;
      // 1. Sorvo quente suave (ar + líquido)
      const n = noise(pinkBuf, 'bandpass', 1250, 2.6, 0.28, 0.055, 0.045);
      if (n) {
        n.f.frequency.setValueAtTime(980, t);
        n.f.frequency.exponentialRampToValueAtTime(1950, t + 0.16);
        n.f.frequency.exponentialRampToValueAtTime(840, t + 0.28);
      }
      // 2. Deglutição curta e discreta logo após o sorvo
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(230, t + 0.24);
      o.frequency.exponentialRampToValueAtTime(115, t + 0.38);
      env(g, t + 0.24, 0.015, 0.052, 0.13);
      o.connect(g); g.connect(bus.sons);
      o.start(t + 0.24); o.stop(t + 0.42);
      // 3. Pequeno "ah" suave de alívio bem discreto
      noise(pinkBuf, 'bandpass', 720, 1.4, 0.14, 0.022, 0.03, 0.34);
    }

    function fosforo() {
      if (!ok() || !pref.sons) return;
      // riscado seco na lixa + leve "fwoosh" da chama acendendo
      noise(pinkBuf, 'bandpass', 3200, 1.6, 0.095, 0.11, 0.005);
      noise(pinkBuf, 'bandpass', 950, 1.1, 0.26, 0.085, 0.035, 0.08);
    }

    function fogo(dur) {
      if (!ok() || !pref.sons) return;
      const D = Math.max(0.35, dur || 0.95);
      const t = ctx.currentTime;
      // ignição suave + crepitação abafada de chama
      const n = noise(pinkBuf, 'lowpass', 520, 0.8, D, 0.09, 0.04);
      if (n) {
        n.f.frequency.setValueAtTime(780, t);
        n.f.frequency.exponentialRampToValueAtTime(340, t + D);
      }
      for (let i = 0; i < 4; i++) {
        noise(pinkBuf, 'bandpass', rand(1800, 3200), 3.0, 0.022, 0.032, 0.003, 0.12 + i * (D * 0.2));
      }
    }

    function frigideira(dur) {
      if (!ok() || !pref.sons) return;
      const D = Math.max(0.4, dur || 1.0);
      // chiado de vapor/umidade evaporando na chapa quente
      noise(pinkBuf, 'highpass', 2600, 0.7, D, 0.065, 0.06);
      noise(pinkBuf, 'bandpass', 1650, 1.4, D * 0.85, 0.04, 0.05, 0.06);
    }

    function esferas() {
      if (!ok() || !pref.sons) return;
      // 3 esferas de aço caindo e tilintando na câmara metálica do Speedy
      [0, 0.11, 0.21].forEach(function (dt, i) {
        setTimeout(function () {
          modalSoft(1480 + i * 160, [1, 1.78, 2.65], 0.18, 0.065);
          equipClick(1.15 + i * 0.08);
        }, Math.round(dt * 1000));
      });
    }

    function tara() {
      if (!ok() || !pref.sons) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = 1320;
      env(g, t, 0.004, 0.042, 0.065);
      o.connect(g); g.connect(bus.sons);
      o.start(t); o.stop(t + 0.08);
    }

    function tempo() {
      if (!ok() || !pref.sons) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(stepAlt ? 980 : 820, t);
      stepAlt = 1 - stepAlt;
      env(g, t, 0.002, 0.026, 0.022);
      o.connect(g); g.connect(bus.sons);
      o.start(t); o.stop(t + 0.032);
    }

    let vacNodes = null;
    function stopBombaVacuo() {
      if (!vacNodes) return;
      const vn = vacNodes; vacNodes = null;
      try {
        const t = ctx ? ctx.currentTime : 0;
        if (vn.gain && ctx) vn.gain.gain.setTargetAtTime(0.0001, t, 0.08);
        setTimeout(function () {
          vn.stops.forEach(function (n) { try { n.stop(); } catch (e) {} });
        }, 260);
      } catch (e) {}
    }
    function bombaVacuo(on) {
      if (on === false) { stopBombaVacuo(); return; }
      if (!ok() || !pref.sons) return;
      if (vacNodes) return;
      const t = ctx.currentTime;
      const masterG = ctx.createGain();
      masterG.gain.setValueAtTime(0.0001, t);
      masterG.gain.linearRampToValueAtTime(0.16, t + 0.35);
      masterG.connect(bus.sons);

      // Motor de pistão/palheta da bomba de vácuo (58 Hz + 116 Hz filtrados + pulsação 8 Hz)
      const osc1 = ctx.createOscillator();
      osc1.type = 'sawtooth'; osc1.frequency.setValueAtTime(58, t);
      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle'; osc2.frequency.setValueAtTime(116, t);
      const lpf = ctx.createBiquadFilter();
      lpf.type = 'lowpass'; lpf.frequency.setValueAtTime(235, t); lpf.Q.value = 1.6;

      // LFO sutil (8 Hz) acompanhando o pulsar rítmico da bomba
      const lfo = ctx.createOscillator();
      lfo.type = 'sine'; lfo.frequency.setValueAtTime(8.0, t);
      const lfoG = ctx.createGain();
      lfoG.gain.setValueAtTime(42, t);
      lfo.connect(lfoG); lfoG.connect(lpf.frequency);

      const humG = ctx.createGain();
      humG.gain.setValueAtTime(0.42, t);
      osc1.connect(lpf); osc2.connect(lpf);
      lpf.connect(humG); humG.connect(masterG);

      // Sucção de ar contínua (ruído rosa filtrado)
      const stops = [osc1, osc2, lfo];
      if (pinkBuf) {
        const hiss = ctx.createBufferSource();
        hiss.buffer = pinkBuf; hiss.loop = true;
        const bpf = ctx.createBiquadFilter();
        bpf.type = 'bandpass'; bpf.frequency.setValueAtTime(860, t); bpf.Q.value = 1.2;
        const hG = ctx.createGain();
        hG.gain.setValueAtTime(0.18, t);
        hiss.connect(bpf); bpf.connect(hG); hG.connect(masterG);
        hiss.start(t);
        stops.push(hiss);
      }

      osc1.start(t); osc2.start(t); lfo.start(t);
      vacNodes = { gain: masterG, stops: stops };
    }

    let tapT = 0;

    return {
      wake: wake, set: set, get: get, ok: ok,

      enterHome: function () {
        homeOn = true;
        if (mode !== 'lab') { mode = 'home'; wake(); }
      },
      leaveHome: function () {
        homeOn = false;
        if (mode === 'home') { mode = 'off'; stopRub(); stopBombaVacuo(); stopRoom(); stopMusic(); }
      },

      enter: function () { outdoor = false; mode = 'lab'; wake(); },
      leave: function () {
        outdoor = false;
        clearTimeout(tapT);
        stopRub();
        stopBombaVacuo();
        if (homeOn) { mode = 'home'; applyMode(); }
        else { mode = 'off'; stopRoom(); stopMusic(); }
      },

      pick: function (kind) { matOf(kind)(1.06); },
      put: function (kind) { thud(WEIGHT[kind] || 0.65); matOf(kind)(0.88); },
      hit: function (m, k) { if (MAT[m]) MAT[m](k); },

      solo: solo,
      agua: agua,
      rub: rub,
      stopRub: stopRub,

      use: function (kind, tg) {
        if (kind === 'pisseta') { MAT.plast(1.0); agua(0.75, 'jato'); return; }
        if (kind === 'concha') { MAT.metal(0.38); solo(0.62); return; }
        if (kind === 'pano') { MAT.pano(); return; }
        matOf(kind)(0.95);
      },

      tap: function (tg) {
        tg = String(tg || '');
        if (tg === 'mao') { MAT.pele(); return; }
        if (tg === 'sabao' || tg === 'pia') { agua(0.8); return; }
        if (tg.indexOf('pro:') === 0) { MAT.vidro(0.95); clearTimeout(tapT); tapT = setTimeout(function () { agua(0.9, 'agitar'); }, 150); return; }
        if (tg.indexOf('cap:') === 0) { MAT.ceramica(); return; }
        if (tg.indexOf('tor:') === 0 || tg.indexOf('pot:') === 0) { MAT.torrao(); return; }
        if (tg.indexOf('band:') === 0) { MAT.aluminio(0.85); return; }
      },

      crack: crack,

      no: function () {
        if (!ok() || !pref.sons) return;
        const t = ctx.currentTime;
        [246, 196].forEach(function (f, i) {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = 'triangle'; o.frequency.value = f;
          env(g, t + i * 0.085, 0.006, 0.065, 0.10);
          o.connect(g); g.connect(bus.sons);
          o.start(t + i * 0.085); o.stop(t + i * 0.085 + 0.14);
        });
      },
      ui: function () { equipClick(1.0); },
      nav: function (up) { labChime(up === false ? [587.33, 440.00] : [523.25, 659.25]); },
      page: function () { noise(pinkBuf, 'bandpass', 2200, 0.8, 0.10, 0.055, 0.015); },
      beep: function () { labChime([523.25, 659.25]); },
      balancaEstavel: function () { labChime([880, 1174.66]); },
      setOutdoor: setOutdoor,
      porta: function () { thud(1.0); noise(pinkBuf, 'lowpass', 600, 0.7, 0.14, 0.06, 0.01); },
      passo: passo,
      tampaPop: tampaPop,
      rosca: rosca,
      servirCafe: servirCafe,
      beber: beber,
      fosforo: fosforo,
      fogo: fogo,
      frigideira: frigideira,
      esferas: esferas,
      tara: tara,
      tempo: tempo,
      bombaVacuo: bombaVacuo,
      stopBombaVacuo: stopBombaVacuo
    };
  }

  root.EduSolosSound = {
    get: function () {
      if (!inst) inst = create();
      return inst;
    }
  };
})(this);