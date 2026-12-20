// Motor dos ensaios do EduSolos: sons, todos gerados no navegador (Web Audio), sem arquivos.
// Três canais com volume próprio e chave no menu do ensaio:
//   sons      os materiais (metal, porcelana, vidro, plástico, saco), solo caindo, água, atrito, cliques
//   sala      o fundo do laboratório: ar e um zumbido baixo de lâmpada
//   música    uma trilha ambiente bem leve, de acordes lentos e notas soltas, que nunca se repete igual
// O áudio só liga depois do primeiro clique (regra dos navegadores); as escolhas ficam guardadas no aparelho.
(function (root) {
  let inst = null;
  function create() {
    const AC = root.AudioContext || root.webkitAudioContext;
    const KEY = 'edusolos-som';
    let pref = { sons: true, sala: true, musica: true };
    try { const s = JSON.parse(root.localStorage.getItem(KEY) || 'null'); if (s) pref = Object.assign(pref, s); } catch (e) { /* sem armazenamento */ }
    let ctx = null, master = null, bus = {}, noiseBuf = null, inside = false;
    const VOL = { sons: 0.55, sala: 0.16, musica: 0.11 };

    function ok() { return !!ctx && ctx.state !== 'closed'; }
    function wake() {
      if (!AC) return;
      try {
        if (!ctx) {
          ctx = new AC();
          master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
          Object.keys(VOL).forEach(function (k) { const g = ctx.createGain(); g.gain.value = pref[k] ? VOL[k] : 0; g.connect(master); bus[k] = g; });
          const len = ctx.sampleRate * 2;
          noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
          const d = noiseBuf.getChannelData(0);
          for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        }
        if (ctx.state === 'suspended') ctx.resume();
        if (inside) { startRoom(); startMusic(); }
      } catch (e) { ctx = null; }
    }
    function save() { try { root.localStorage.setItem(KEY, JSON.stringify(pref)); } catch (e) { /* sem armazenamento */ } }
    function set(k, on) {
      pref[k] = !!on; save();
      if (ok() && bus[k]) bus[k].gain.setTargetAtTime(on ? VOL[k] : 0, ctx.currentTime, 0.25);
    }
    function get(k) { return !!pref[k]; }

    // ---- peças de síntese
    function env(g, t0, a, peak, dec) {
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(peak, t0 + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + dec);
    }
    // batida com parciais inarmônicos: metal, porcelana, vidro
    function ping(base, parts, dec, gain, out) {
      if (!ok() || !pref.sons) return;
      const t = ctx.currentTime;
      parts.forEach(function (p, i) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = base * p * (0.985 + Math.random() * 0.03);
        env(g, t, 0.003, gain / (1 + i * 0.9), dec / (1 + i * 0.5));
        o.connect(g); g.connect(out || bus.sons);
        o.start(t); o.stop(t + dec + 0.1);
      });
    }
    // ruído filtrado com envelope
    function hiss(type, freq, q, dur, gain, a, out) {
      if (!ok() || !pref.sons) return null;
      const t = ctx.currentTime;
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noiseBuf; s.loop = true;
      f.type = type; f.frequency.value = freq; f.Q.value = q || 0.8;
      env(g, t, a || 0.005, gain, dur);
      s.connect(f); f.connect(g); g.connect(out || bus.sons);
      s.start(t, Math.random()); s.stop(t + dur + 0.2);
      return { s: s, f: f, g: g };
    }
    const MAT = {
      metal: function (k) { ping(760 * (k || 1), [1, 2.76, 5.4, 8.9], 0.35, 0.16); hiss('highpass', 3000, 0.7, 0.04, 0.05); },
      porc: function (k) { ping(1500 * (k || 1), [1, 2.32, 4.1], 0.16, 0.14); hiss('bandpass', 2400, 1, 0.03, 0.04); },
      vidro: function (k) { ping(2300 * (k || 1), [1, 2.9, 5.1], 0.55, 0.08); },
      plast: function () { hiss('bandpass', 1100, 1.4, 0.06, 0.12); ping(420, [1, 2.1], 0.06, 0.06); },
      saco: function () { hiss('lowpass', 900, 0.6, 0.16, 0.14, 0.01); },
      madeira: function () { ping(260, [1, 2.4], 0.09, 0.14); hiss('lowpass', 1200, 0.7, 0.04, 0.06); },
      pele: function () { hiss('lowpass', 500, 0.8, 0.05, 0.12); }
    };
    // tipo de peça para o material do som
    const KIND = {
      concha: 'metal', bandeja: 'metal', fundo: 'metal', pan: 'metal', sieve: 'metal', capsula: 'metal',
      almofariz: 'porc', mao: 'porc', saco: 'saco', pisseta: 'plast'
    };
    function matOf(kind) { return MAT[KIND[kind] || 'plast']; }
    function solo(dur) {
      if (!ok() || !pref.sons) return;
      const n = hiss('bandpass', 2600, 0.9, dur || 0.7, 0.09, 0.05);
      if (!n) return;
      // grãos: o volume treme para soar como areia caindo
      const t = ctx.currentTime;
      for (let i = 0; i < 24; i++) n.g.gain.setValueAtTime(0.02 + Math.random() * 0.09, t + 0.04 + i * (dur || 0.7) / 26);
    }
    function agua(dur) {
      if (!ok() || !pref.sons) return;
      const n = hiss('bandpass', 900, 1.6, dur || 0.6, 0.12, 0.03);
      if (n) { n.f.frequency.setValueAtTime(700, ctx.currentTime); n.f.frequency.linearRampToValueAtTime(1500, ctx.currentTime + (dur || 0.6)); }
      for (let i = 0; i < 4; i++) setTimeout(function () { ping(500 + Math.random() * 500, [1], 0.06, 0.04); }, 60 + i * 120);
    }
    // atrito contínuo (esfregar, destorroar, peneirar) até stopRub
    let rubN = null;
    function rub(k) {
      stopRub();
      if (!ok() || !pref.sons || !k || k === 'nenhum') return;
      const t = ctx.currentTime;
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      s.buffer = noiseBuf; s.loop = true;
      const rough = k === 'tato' || k === 'aspero' || k === 'peneira' || k === 'grind';
      f.type = rough ? 'bandpass' : 'lowpass'; f.frequency.value = rough ? 2800 : 650; f.Q.value = 0.9;
      g.gain.value = 0; g.gain.setTargetAtTime(rough ? 0.09 : 0.05, t, 0.04);
      lfo.frequency.value = k === 'peneira' ? 11 : 7; lg.gain.value = rough ? 0.05 : 0.025;
      lfo.connect(lg); lg.connect(g.gain);
      s.connect(f); f.connect(g); g.connect(bus.sons);
      s.start(t, Math.random()); lfo.start(t);
      rubN = { s: s, g: g, lfo: lfo };
    }
    function stopRub() {
      if (!rubN || !ok()) { rubN = null; return; }
      const n = rubN, t = ctx.currentTime; rubN = null;
      n.g.gain.setTargetAtTime(0, t, 0.05);
      n.s.stop(t + 0.3); n.lfo.stop(t + 0.3);
    }

    // ---- fundo da sala: ar (ruído grave) e o zumbido baixo das lâmpadas
    let room = null;
    function startRoom() {
      if (!ok() || room) return;
      const t = ctx.currentTime;
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noiseBuf; s.loop = true; f.type = 'lowpass'; f.frequency.value = 320; f.Q.value = 0.4;
      g.gain.value = 0; g.gain.setTargetAtTime(0.5, t, 1.5);
      s.connect(f); f.connect(g); g.connect(bus.sala); s.start(t);
      const h = ctx.createOscillator(), hg = ctx.createGain();
      h.type = 'sine'; h.frequency.value = 120; hg.gain.value = 0; hg.gain.setTargetAtTime(0.035, t, 2);
      h.connect(hg); hg.connect(bus.sala); h.start(t);
      room = { s: s, g: g, h: h, hg: hg };
    }
    function stopRoom() {
      if (!room || !ok()) { room = null; return; }
      const t = ctx.currentTime, r = room; room = null;
      r.g.gain.setTargetAtTime(0, t, 0.4); r.hg.gain.setTargetAtTime(0, t, 0.4);
      r.s.stop(t + 2); r.h.stop(t + 2);
    }

    // ---- música ambiente: quatro acordes de 8 s, pad suave e notas soltas da escala pentatônica
    const CH = [[48, 55, 64, 71], [45, 52, 60, 67], [41, 48, 57, 64], [43, 50, 59, 66]];
    const PENTA = [72, 74, 76, 79, 81, 84];
    function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
    let musT = 0, barN = 0, musOn = false, musF = null;
    function bar() {
      if (!musOn || !ok()) return;
      const t = ctx.currentTime + 0.05, L = 8, ch = CH[barN % CH.length];
      ch.forEach(function (m, i) {
        const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle'; o2.type = 'sine';
        o.frequency.value = mtof(m); o2.frequency.value = mtof(m) * 1.003;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.06 / (1 + i * 0.4), t + 2.6);
        g.gain.linearRampToValueAtTime(0.045 / (1 + i * 0.4), t + L - 1.5);
        g.gain.linearRampToValueAtTime(0.0001, t + L + 1.2);
        o.connect(g); o2.connect(g); g.connect(musF);
        o.start(t); o2.start(t); o.stop(t + L + 1.4); o2.stop(t + L + 1.4);
      });
      // duas ou três notas soltas por compasso, como gotas de piano elétrico
      const n = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < n; i++) {
        const tt = t + 0.8 + Math.random() * (L - 1.6), m = PENTA[Math.floor(Math.random() * PENTA.length)];
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = mtof(m);
        g.gain.setValueAtTime(0.0001, tt); g.gain.exponentialRampToValueAtTime(0.05, tt + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, tt + 2.4);
        o.connect(g); g.connect(musF); o.start(tt); o.stop(tt + 2.5);
      }
      barN++;
      musT = setTimeout(bar, L * 1000 - 60);
    }
    function startMusic() {
      if (!ok() || musOn) return;
      musOn = true;
      if (!musF) { musF = ctx.createBiquadFilter(); musF.type = 'lowpass'; musF.frequency.value = 1800; musF.connect(bus.musica); }
      bar();
    }
    function stopMusic() { musOn = false; if (musT) { clearTimeout(musT); musT = 0; } }

    return {
      wake: wake, set: set, get: get, ok: ok,
      enter: function () { inside = true; wake(); },
      leave: function () { inside = false; stopRub(); stopRoom(); stopMusic(); },
      pick: function (kind) { matOf(kind)(1.1); },
      put: function (kind) { matOf(kind)(0.85); },
      hit: function (m, k) { if (MAT[m]) MAT[m](k); },
      solo: solo, agua: agua, rub: rub, stopRub: stopRub,
      // uso de um objeto num alvo: concha despeja solo, pisseta esguicha água, o resto bate
      use: function (kind, tg) {
        if (kind === 'pisseta') { MAT.plast(); agua(0.7); return; }
        if (kind === 'concha') { solo(0.6); return; }
        matOf(kind)(0.95);
      },
      tap: function (tg) {
        tg = String(tg || '');
        if (tg === 'mao') { MAT.pele(); return; }
        if (tg === 'sabao') { agua(0.9); return; }
        if (tg.indexOf('pro:') === 0) { MAT.vidro(0.9); setTimeout(function () { agua(1.2); }, 200); return; }
        if (tg.indexOf('cap:') === 0 || tg.indexOf('tor:') === 0) { MAT.porc(); return; }
        if (tg.indexOf('band:') === 0) { MAT.metal(0.8); return; }
      },
      crack: function (tg) { hiss('bandpass', 1800, 1.2, 0.08, 0.16); setTimeout(function () { hiss('bandpass', 1200, 1.2, 0.12, 0.12); }, 70); },
      no: function () { ping(230, [1], 0.12, 0.08); setTimeout(function () { ping(180, [1], 0.16, 0.08); }, 110); },
      ui: function () { ping(1250, [1], 0.04, 0.05); },
      page: function () { hiss('bandpass', 3500, 0.6, 0.14, 0.06, 0.02); },
      beep: function () { ping(2700, [1], 0.09, 0.05); },
      porta: function () { ping(180, [1, 2.2], 0.25, 0.12); hiss('lowpass', 700, 0.6, 0.2, 0.08); },
      passo: function () { hiss('lowpass', 260, 0.7, 0.07, 0.07); }
    };
  }
  root.EduSolosSound = { get: function () { if (!inst) inst = create(); return inst; } };
})(this);
