// Som do EduSolos: toca e mistura. As amostras vêm de engine/synth.js e a partitura de engine/musica.js, sem arquivos.
//   efeitos  um toque por vez (toca) ou contínuo num canal (liga e desliga); motores aceleram e param aos poucos
//   sala     ar da sala ou vento lá fora, com pássaros
//   música   uma peça no menu e outra, mais rala, nos ensaios
// Três chaves (sons, sala, musica) e o volume geral ficam guardados no navegador.
(function (root) {
  'use strict';
  let inst = null;
  // de que é feita cada peça, pelo kind ou snd dela
  const FEITA = {
    concha: 'aco', esp: 'aco', cinzel: 'aco', pegador: 'aco', copo_disp: 'aco', termometro: 'vidro',
    bandeja: 'aluminio_pesado', saco: 'aluminio_pesado', pan: 'aluminio_pesado', frig: 'aluminio_pesado', speedy: 'aluminio_pesado', band_cap: 'aluminio_pesado', bandeja_pen: 'aluminio_pesado',
    capsula: 'aluminio_leve', pote: 'aluminio_leve', rec: 'aluminio_leve',
    fundo: 'latao', fundo2: 'latao', sieve: 'latao', tampa: 'latao', tampa_pen: 'latao',
    almofariz: 'porcelana_pesada', mao: 'porcelana_pesada', placa: 'porcelana', xicara: 'porcelana', pires: 'porcelana', porcelana: 'porcelana', ceramica: 'porcelana',
    proveta: 'vidro_grosso', proveta1000: 'vidro_grosso', proveta250: 'vidro', densimetro: 'vidro', bagueta: 'vidro', frasco: 'vidro_grosso', bequer: 'vidro_grosso', picnometro: 'vidro', vidro: 'vidro', funil: 'vidro', contagotas: 'vidro',
    pisseta: 'plastico', alcool: 'plastico', garrafa_cafe: 'plastico', plast: 'plastico', escova_malha: 'madeira', fosforo: 'madeira', equipamento: 'equipamento',
    molde: 'aco', trava: 'aco', prato: 'aco', colar: 'aco', soquete: 'aco', regua: 'aco', papel_filtro: 'pano', disco_esp: 'aco', haste_cbr: 'latao', sobrecarga: 'aco', relogio_cbr: 'aco', cj_cbr: 'aco', corpo_prova: 'solo', pano: 'pano', torrao: 'solo', punhado: 'solo', bola: 'solo'
  };
  // atritos e correntes, com os nomes que as regras usam
  const ATRITO = { suave: 'esfrega_suave', aspero: 'esfrega_aspero', tato: 'esfrega_aspero', peneira: 'peneira', grind: 'destorroa', corre: 'graos_cai', jato: 'graos_cai', pasta: 'pasta', rolinho: 'rolinho', pano: 'pano', agitar: 'agitar', manivela: 'manivela' };
  // motores e chamas: [amostra, volume, segundos até a rotação cheia]
  const APARELHO = { bomba: ['bomba_vacuo', 1, 0.9], dispersor: ['dispersor', 1, 0.8], motor: ['motor_pequeno', 1, 0.25], agitador: ['agitador', 1, 0.6], fogo: ['fogo', 1, 0], fogareiro: ['fogo', 0.5, 0], chiado: ['chiado_frigideira', 1, 0] };

  function create() {
    const AC = root.AudioContext || root.webkitAudioContext, SY = root.EduSolosSynth, MU = root.EduSolosMusica, KEY = 'edusolos-som';
    let pref = { sons: true, sala: true, musica: true, vol: 0.8 };
    try {
      const s = JSON.parse(root.localStorage.getItem(KEY) || 'null');
      if (s && typeof s === 'object') {
        if ('sons' in s) pref.sons = !!s.sons;
        if ('sala' in s) pref.sala = !!s.sala;
        if ('musica' in s) pref.musica = !!s.musica;
        if (typeof s.vol === 'number' && isFinite(s.vol)) pref.vol = Math.max(0, Math.min(1, s.vol));
      }
    } catch (e) { /* sem localStorage */ }
    let ctx = null, master = null, outdoor = false, mode = 'off', homeOn = false, tapT = 0, passoN = 0;   // mode: 'off' | 'home' | 'lab'
    const bus = {}, NIVEL = { sons: 1, sala: 1, musica: 1 };
    function ok() { return !!ctx && ctx.state !== 'closed'; }
    function avisa(o, e) { if (root.console) root.console.warn('EduSolos, som (' + o + '):', e); }
    function rand(a, b) { return a + Math.random() * (b - a); }
    function ganhoGeral() { return 1.55 * pref.vol * pref.vol; }   // 0,8 é o volume de projeto; acima disso, o limitador segura

    // ================================================= amostras, geradas uma vez, fora do caminho da tela
    const banco = {}, espera = {}, fila = []; let worker = null, gerando = false, atual = null, vigia = 0;
    function chave(t, a, b) { return t + ':' + a + ':' + b; }
    function guarda(k, x) { const b = ctx.createBuffer(1, x.length, SY.SR); b.getChannelData(0).set(x); banco[k] = b; const l = espera[k] || []; delete espera[k]; l.forEach(function (f) { try { f(b); } catch (e) { avisa(k, e); } }); }
    function gera(q) { return q[0] === 's' ? SY.render(q[1], q[2]) : SY.nota(q[1], q[2]); }
    function anda() {
      if (gerando || !ok()) return;
      let q = fila.shift(); while (q && banco[chave(q[0], q[1], q[2])]) q = fila.shift();
      if (!q) return; gerando = true; atual = q;
      if (worker) { clearTimeout(vigia); vigia = setTimeout(semWorker, 8000); worker.postMessage(q); } else setTimeout(function () { if (ok()) guarda(chave(q[0], q[1], q[2]), gera(q)); gerando = false; anda(); }, 12);
    }
    // o processo à parte falhou ou não respondeu: o pedido volta para a fila e tudo passa a ser gerado aqui, aos poucos
    function semWorker(e) { if (!worker) return; avisa('processo à parte', e && e.message || 'sem resposta'); clearTimeout(vigia); try { worker.terminate(); } catch (x) { /* já parou */ } worker = null; gerando = false; if (atual) fila.unshift(atual); anda(); }
    function pede(q, f, ja) { const k = chave(q[0], q[1], q[2]); if (banco[k]) { if (f) f(banco[k]); return; } if (f) (espera[k] = espera[k] || []).push(f); if (ja) fila.unshift(q); else fila.push(q); anda(); }
    function prepara() {
      try {
        const u = URL.createObjectURL(new Blob([SY.codigo + 'onmessage=function(e){var q=e.data,S=self.EduSolosSynth,x=q[0]==="s"?S.render(q[1],q[2]):S.nota(q[1],q[2]);postMessage([q,x],[x.buffer]);};'], { type: 'text/javascript' }));
        worker = new Worker(u);
        URL.revokeObjectURL(u);
        worker.onmessage = function (e) { clearTimeout(vigia); const q = e.data[0]; if (ok()) guarda(chave(q[0], q[1], q[2]), e.data[1]); gerando = false; anda(); };
        worker.onerror = semWorker;
      } catch (e) { worker = null; }
      SY.lista().forEach(function (n) { for (let v = 0; v < SY.CAT[n].n; v++) fila.push(['s', n, v]); }); anda();
    }

    // ================================================= mesa
    function sala_(seg, dec) {   // resposta de uma sala: ruído que morre, mais fosco no fim. Tem de estar na taxa da placa de som
      const sr = ctx.sampleRate, n = Math.round(seg * sr), b = ctx.createBuffer(2, n, sr);
      for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let a = 0; for (let i = 0; i < n; i++) { const u = i / n, k = 0.75 - 0.6 * u; a += k * ((Math.random() * 2 - 1) - a); d[i] = a * Math.exp(-i / sr / dec) * Math.min(1, i / 200); } }
      return b;
    }
    function wake() {
      bindVis();
      if (!AC || !SY) return;
      try {
        if (!ctx) {
          ctx = new AC();
          const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -5; lim.knee.value = 4; lim.ratio.value = 16; lim.attack.value = 0.002; lim.release.value = 0.14; lim.connect(ctx.destination);
          master = ctx.createGain(); master.gain.value = ganhoGeral(); master.connect(lim);
          Object.keys(NIVEL).forEach(function (k) { const g = ctx.createGain(); g.gain.value = pref[k] ? NIVEL[k] : 0; g.connect(master); bus[k] = g; });
          // o eco é enfeite: se o navegador recusar, o som segue sem ele
          [['sons', 0.45, 0.09, 0.15], ['musica', 2.4, 0.6, 0.42]].forEach(function (q) { try { const c = ctx.createConvolver(), g = ctx.createGain(); c.buffer = sala_(q[1], q[2]); g.gain.value = q[3]; bus[q[0]].connect(c); c.connect(g); g.connect(master); } catch (e) { avisa('eco', e); } });
          prepara();
        }
        if (ctx.state === 'suspended') ctx.resume().catch(function () {});
        if (mode !== 'off') { ambiente(); musica(); }
      } catch (e) { avisa('ligar', e); if (!master) ctx = null; }
    }
    let visBound = false;
    function onPageHide() { if (ctx && ctx.state === 'running') { if (ave) { clearTimeout(ave); ave = 0; } ctx.suspend().catch(function () {}); } }
    function onVisChange() {
      if (!ctx) return;
      if (document.hidden) {
        if (ave) { clearTimeout(ave); ave = 0; }
        if (ctx.state === 'running') ctx.suspend().catch(function () {});
      } else if (mode !== 'off' || mus || Object.keys(canais).length) {
        if (ctx.state === 'suspended') ctx.resume().catch(function () {});
        if (mode !== 'off' && !ave) canta();
      }
    }
    function bindVis() {
      if (visBound || typeof document === 'undefined') return;
      visBound = true;
      document.addEventListener('visibilitychange', onVisChange);
      // sair da página também silencia
      if (root.addEventListener) root.addEventListener('pagehide', onPageHide);
    }
    function unbindVis() {
      if (!visBound || typeof document === 'undefined') return;
      visBound = false;
      document.removeEventListener('visibilitychange', onVisChange);
      if (root.removeEventListener) root.removeEventListener('pagehide', onPageHide);
    }
    function save() { try { root.localStorage.setItem(KEY, JSON.stringify(pref)); } catch (e) { /* sem localStorage */ } }
    function set(k, on) { pref[k] = !!on; save(); if (ok() && bus[k]) bus[k].gain.setTargetAtTime(on ? NIVEL[k] : 0, ctx.currentTime, 0.15); if (k === 'sons' && !on) paraTudo(); }
    function get(k) { return !!pref[k]; }
    function volume(v) { if (v == null) return pref.vol; pref.vol = Math.max(0, Math.min(1, v)); save(); if (ok()) master.gain.setTargetAtTime(ganhoGeral(), ctx.currentTime, 0.05); return pref.vol; }

    function fonte(b, o, dest) {
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = o.tom || 1; g.gain.value = o.vol == null ? 1 : o.vol; s.connect(g);
      let p = null;
      if (o.lado && ctx.createStereoPanner) { p = ctx.createStereoPanner(); p.pan.value = o.lado; g.connect(p); p.connect(dest); } else g.connect(dest);
      s.onended = function () { try { s.disconnect(); g.disconnect(); if (p) p.disconnect(); } catch (e) { /* já desconectado */ } };
      return { s: s, g: g };
    }
    // um toque. o: { vol, tom, em (s), lado, bus }. Nunca igual ao anterior: muda a variação, o tom e a força
    const ult = {}, quando = {};
    function toca(nome, o) {
      o = o || {}; const canal = o.bus || 'sons', c = SY && SY.CAT[nome]; if (!ok() || !pref[canal] || !c) return;
      const t = ctx.currentTime + (o.em || 0); if (quando[nome] && t - quando[nome] < 0.03 && t >= quando[nome]) return; quando[nome] = t;
      let v = Math.floor(Math.random() * c.n); if (c.n > 1 && v === ult[nome]) v = (v + 1) % c.n; ult[nome] = v;
      pede(['s', nome, v], function (b) { if (!ok() || ctx.currentTime - t > 0.25) return; fonte(b, { vol: (o.vol == null ? 1 : o.vol) * rand(0.87, 1.1), tom: (o.tom || 1) * rand(0.97, 1.03), lado: o.lado }, bus[canal]).s.start(Math.max(t, ctx.currentTime)); }, true);
    }
    // contínuos: um por canal. ramp: segundos para o motor chegar à rotação
    const canais = {};
    function liga(canal, nome, o) {
      o = o || {}; desliga(canal); if (!ok() || !pref.sons || !SY.CAT[nome]) return;
      const c = canais[canal] = { nome: nome, ramp: o.ramp || 0, n: null, t: 0 };
      pede(['s', nome, 0], function (b) {
        if (canais[canal] !== c || !ok()) return;
        const t = ctx.currentTime, n = c.n = fonte(b, { vol: 0 }, bus.sons); n.s.loop = true; n.g.gain.setTargetAtTime(o.vol == null ? 1 : o.vol, t, c.ramp ? c.ramp / 3 : 0.03);
        if (c.ramp) { n.s.playbackRate.setValueAtTime(0.35, t); n.s.playbackRate.setTargetAtTime(1, t, c.ramp / 3); }
        n.s.start(t, c.ramp ? 0 : Math.random() * b.duration * 0.8);
      }, true);
      if (o.dur) c.t = setTimeout(function () { if (canais[canal] === c) desliga(canal); }, o.dur * 1000);
    }
    function desliga(canal) {
      const c = canais[canal]; if (!c) return; delete canais[canal]; clearTimeout(c.t); if (!c.n || !ok()) return;
      const t = ctx.currentTime, k = c.ramp ? c.ramp / 3 : 0.045; c.n.g.gain.cancelScheduledValues(t); c.n.g.gain.setTargetAtTime(0, t, k); if (c.ramp) c.n.s.playbackRate.setTargetAtTime(0.4, t, c.ramp / 2);
      try { c.n.s.stop(t + k * 7); } catch (e) { /* já parou */ }
    }
    function paraTudo() { Object.keys(canais).forEach(desliga); }
    function aparelho(nome, on, dur) { const a = APARELHO[nome]; if (!a) return; if (on === false) { desliga(nome); return; } if (canais[nome]) return; liga(nome, a[0], { vol: a[1], ramp: a[2], dur: dur }); }

    // ================================================= ambiente
    const ar = {}; let ave = 0;
    function ambiente() {
      if (!ok()) return;
      const alvo = mode === 'off' ? {} : mode === 'home' ? { sala: 0.6, fora: 0.5 } : outdoor ? { fora: 1.25 } : { sala: 1, fora: 0.16 };
      ['sala', 'fora'].forEach(function (n) {
        const v = alvo[n] || 0;
        if (ar[n]) {
          ar[n].v = v;
          if (!v && mode === 'off') {
            const old = ar[n]; delete ar[n];
            if (old.n) {
              const t = ctx.currentTime;
              old.n.g.gain.setTargetAtTime(0, t, 0.25);
              try { old.n.s.stop(t + 1.5); } catch (e) { /* já parou */ }
            }
            return;
          }
          if (ar[n].n) ar[n].n.g.gain.setTargetAtTime(v, ctx.currentTime, 0.6);
          return;
        }
        if (!v) return;
        const a = ar[n] = { v: v, n: null };
        pede(['s', n, 0], function (b) { if (!ok() || ar[n] !== a) return; a.n = fonte(b, { vol: 0 }, bus.sala); a.n.s.loop = true; a.n.s.start(); a.n.g.gain.setTargetAtTime(a.v, ctx.currentTime, 1.2); }, true);
      });
      if (mode !== 'off' && !ave) canta();
    }
    function canta() {
      if (ave || mode === 'off' || (typeof document !== 'undefined' && document.hidden)) return;
      ave = setTimeout(function () {
        ave = 0; if (mode === 'off' || (typeof document !== 'undefined' && document.hidden)) return;
        toca('passaro', { bus: 'sala', vol: (outdoor ? 1.1 : mode === 'home' ? 0.6 : 0.28) * rand(0.5, 1), lado: rand(-0.85, 0.85) });
        canta();
      }, rand(outdoor ? 2500 : 7000, outdoor ? 8000 : 19000));
    }

    // ================================================= música: agenda 1,5 s à frente
    let mus = null, musT = 0;
    function musica() {
      const l = mode === 'home' ? ['casa'] : mode === 'lab' ? ['bancada', 'quieta'] : null, lugar = l ? mode : null;
      if (!ok() || !MU || (mus && mus.lugar === lugar)) return;
      if (mus) { const v = mus; v.g.gain.setTargetAtTime(0, ctx.currentTime, 0.5); setTimeout(function () { try { v.g.disconnect(); } catch (e) { /* já saiu */ } }, 3500); mus = null; }
      if (!l) return;
      const g = ctx.createGain(); g.gain.value = lugar === 'home' ? 0.8 : 0.62; g.connect(bus.musica);
      mus = { lugar: lugar, lista: l, k: -1, g: g }; proxima(mus, 0.8);
      if (!musT) musT = setInterval(agenda, 350);
    }
    // a peça seguinte da lista, daqui a tantos segundos; as notas dela são geradas antes
    function proxima(m, daqui) {
      m.k = (m.k + 1) % m.lista.length; m.p = MU.peca(m.lista[m.k]); m.i = 0; m.t0 = 0; const k = m.k, quando_ = ctx.currentTime + daqui;
      const l = MU.sons(m.lista[k]); m.falta = l.length;   // conta antes: as que já estão prontas respondem na hora
      l.forEach(function (q) { pede(['n', q[0], q[1]], function () { m.falta--; if (!m.falta && ok() && m.k === k) m.t0 = Math.max(quando_, ctx.currentTime + 0.3); }); });
    }
    function agenda() {
      if (!mus) { clearInterval(musT); musT = 0; return; }
      if (!ok() || !mus.t0 || ctx.state !== 'running') return;
      const m = mus, N = m.p.notas, ate = ctx.currentTime + 1.5;
      while (m.i < N.length && m.t0 + N[m.i][0] < ate) { const q = N[m.i++], b = banco[chave('n', q[1], q[2])], t = m.t0 + q[0]; if (b && pref.musica && t > ctx.currentTime - 0.05) fonte(b, { vol: q[3], lado: q[4] }, m.g).s.start(Math.max(t, ctx.currentTime)); }
      if (m.i >= N.length) proxima(m, m.t0 + m.p.dur + m.p.pausa - ctx.currentTime);
    }

    // o estúdio ouve uma peça avulsa, sem ambiente nem revezamento
    function paraPeca() { if (mus) { const v = mus; mus = null; v.g.gain.setTargetAtTime(0, ctx.currentTime, 0.12); setTimeout(function () { try { v.g.disconnect(); } catch (e) { /* já saiu */ } }, 900); } }
    function tocaPeca(nome) { if (!ok()) return; paraPeca(); const g = ctx.createGain(); g.gain.value = 0.8; g.connect(bus.musica); mus = { lugar: 'peca', lista: [nome], k: -1, g: g }; proxima(mus, 0.2); if (!musT) musT = setInterval(agenda, 350); }
    function muda(m) { mode = m; if (m === 'off') { paraTudo(); if (ave) { clearTimeout(ave); ave = 0; } unbindVis(); } ambiente(); musica(); }
    function feita(k) { return FEITA[k] || (SY && SY.CAT['pousa_' + k] ? k : 'plastico'); }
    const api = {
      wake: wake, set: set, get: get, ok: ok, volume: volume, toca: toca, liga: liga, desliga: desliga, paraTudo: paraTudo, aparelho: aparelho, tocaPeca: tocaPeca, paraPeca: paraPeca,
      enterHome: function () { homeOn = true; if (mode !== 'lab') { mode = 'home'; wake(); } },
      leaveHome: function () { homeOn = false; if (mode === 'home') muda('off'); },
      enter: function () { outdoor = false; mode = 'lab'; wake(); },
      leave: function () { outdoor = false; clearTimeout(tapT); paraTudo(); muda(homeOn ? 'home' : 'off'); },
      setOutdoor: function (on) { if (!!on === outdoor) return; outdoor = !!on; ambiente(); },

      pick: function (k) { const m = feita(k); if (m === 'pano' || m === 'solo') toca('pousa_' + m, { vol: 0.6 }); else toca('pega_' + m); },
      put: function (k) { toca('pousa_' + feita(k)); },
      hit: function (m, v) { if (m === 'torrao') toca('torrao_leve'); else toca('pousa_' + feita(m), { vol: v }); },
      solo: function (dur, tipo) { toca('solo_' + (tipo && SY && SY.CAT['solo_' + tipo] ? tipo : 'normal')); },
      agua: function (dur, tipo) { if (tipo === 'torneira') toca('agua_torneira'); else if (tipo === 'agitar') toca('agua_agita'); else liga('mao', 'agua_jato', { dur: dur }); },
      rub: function (k) { if (ATRITO[k]) liga('mao', ATRITO[k]); else desliga('mao'); },
      stopRub: function () { desliga('mao'); },
      use: function (k) { if (k === 'pisseta') { api.agua(0.75); return; } if (k === 'concha') { toca('pega_aco', { vol: 0.6 }); api.solo(); return; } api.put(k); },
      tap: function (tg) {
        tg = String(tg || '');
        if (tg === 'sabao' || tg === 'pia') toca('agua_torneira');
        else if (tg.indexOf('pro:') === 0) { api.pick('proveta'); clearTimeout(tapT); tapT = setTimeout(function () { toca('agua_agita'); }, 150); }
        else if (tg.indexOf('tor:') === 0 || tg.indexOf('pot:') === 0) toca('torrao_leve');
        else if (tg.indexOf('band:') === 0) api.pick('bandeja');
      },
      crack: function () { toca('torrao'); },
      no: function () { toca('nao'); }, ui: function () { toca('ui'); }, nav: function (up) { toca(up === false ? 'nav_volta' : 'nav_vai'); }, page: function () { toca('pagina'); }, pronto: function () { toca('pronto', { em: 0.25 }); },
      beep: function () { toca('bip'); }, balancaEstavel: function () { toca('bip_estavel'); }, tempo: function () { toca('tique'); },
      porta: function () { toca('porta'); }, portaEstufa: function () { toca('porta_estufa'); },
      passo: function () { passoN = 1 - passoN; toca(outdoor ? 'passo_terra' : 'passo', { tom: passoN ? 1.04 : 0.96, lado: passoN ? 0.12 : -0.12 }); },
      tampaPop: function (abre) { toca(abre === false ? 'rolha_fecha' : 'rolha_abre'); }, rosca: function (abre) { toca(abre === false ? 'rosca_fecha' : 'rosca_abre'); },
      servirCafe: function () { toca('cafe_serve'); }, beber: function () { toca('cafe_bebe'); },
      fosforo: function () { toca('fosforo'); }, esferas: function () { toca('esferas'); }
    };
    return api;
  }

  root.EduSolosSound = { get: function () { if (!inst) inst = create(); return inst; }, FEITA: FEITA, ATRITO: ATRITO, APARELHO: APARELHO };
})(this);
