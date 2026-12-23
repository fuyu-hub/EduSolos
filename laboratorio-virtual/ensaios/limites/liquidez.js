// Ensaio 5, regras: preparar a pasta e o limite de liquidez (NBR 6459:2025).
// Água e espátula servem às duas cápsulas de porcelana (LL e LP); concha, ranhura e golpes, só ao LL.
(function (root) {
  'use strict';
  root.EduSolosLimLiquidez = function (x) {
    const { sc, an, hud, cb, S, IT, ST, SYS, SOIL, LL, LP, WH, EXPO, num, issue, nota, regrab, aviso } = x;
    const LIM = root.EduSolosModels.limites, ESC = LIM.ESC, ALVOS = [35, 30, 25, 20, 16];

    // golpes para fechar a ranhura com umidade w. Expoente do método de um ponto do DNER-ME 122/94, só para simular
    function golpes(w) { return 25 * Math.pow(LL / w, 1 / EXPO); }
    function wDe(n) { return LL * Math.pow(25 / n, EXPO); }
    function w(l) { const p = S.porc[l]; return p.mw / p.ms; }
    function pontos() { return sc.CAPS.filter(function (c) { return c.de === 'LL'; }).length; }
    function alvo() { return ALVOS[Math.min(ALVOS.length - 1, pontos())]; }
    function minMist(l) { return S.porc[l].primeira ? 15 : 3; }
    function misturada(l) { return S.porc[l].mist >= minMist(l); }
    function mostraPorc(l) { const st = ST['porc' + l[1]], p = S.porc[l]; st.nivel(p.ms / 105); sc.pinta(st.mat, (w(l) - WH) / (LL * 1.05 - WH) * (0.55 + 0.45 * Math.min(1, p.mist / minMist(l)))); }

    // como a pasta está: { t, k, z }, para a borda verde. No LL, o alvo é a consistência do próximo ponto
    function estado(l) {
      const a = w(l), n = golpes(a);
      if (l === 'LP') {
        const r = a / LP;
        return { t: r < 0.8 ? 'Farelenta' : r < 1.12 ? 'Quebradiça' : r <= 1.42 ? 'Plástica, no ponto' : 'Mole, gruda na mão', k: Math.min(1, (a - WH) / (1.2 * LP - WH)), z: r < 1.18 ? '' : r <= 1.42 ? 'ok' : 'alto', serve: r >= 1.1 };
      }
      const q = alvo(), t = a < LP * 0.9 ? 'Farelenta' : n > 60 ? 'Pasta firme' : n > 13 ? 'Pasta para uns ' + Math.round(n / 5) * 5 + ' golpes' : 'Mole demais';
      return { t: t, k: Math.max(0, Math.min(1, (a - WH) / (wDe(q) - WH))), z: n > q + 1 ? '' : n >= q - 4 ? 'ok' : 'alto', serve: n <= q + 6 };   // serve: já dá para seguir, mesmo que tenha secado um pouco
    }

    // ================================================= água, aos poucos
    const pourer = SYS.pourer({ an: an, sc: sc, sound: cb.sound, toast: aviso, onFocus: cb.onFocus, onGauge: cb.onGauge, onEnd: regrab });
    function molhar(h, l) {
      const st = ST['porc' + l[1]], p = S.porc[l]; let posta = 0;
      return { label: 'Juntar água aos poucos', go: function () {
        const a = st.anchor;
        pourer.open({ tool: h, at: a, tilt: 0.42, reach: 15, lift: sc.Z + 0.6 - a[2], view: [40, 20, 44], snd: 'agua',
          rate: function () { const e = estado(l); return e.z ? 0.7 : e.k < 0.8 ? 5 : 1.2; }, min: 0.05, max: 60,   // perto do ponto a água sai devagar
          level: function () { return posta; }, add: function (v) { posta += v; p.mw += v; p.mist = 0; mostraPorc(l); },
          flow: function (from, to) { an.pourStream(from, to, 0.5, { color: '#bce4ff', radius: 0.15, opacity: 0.6, arc: 1.5 }); },
          gauge: function (v) { const e = estado(l); return { t: e.t, label: num(v, 1) + ' mL de água', k: e.k, z: e.z }; },
          ok: function () { hud.toast('Agora espatule a pasta por ' + (p.primeira ? '15 min a 30 min.' : 'pelo menos 3 min.'), 'info'); },
          msg: { start: 'Segure o clique para juntar água e solte quando a borda ficar verde.', below: 'Segure o clique para juntar água.', over: 'Chega de água por agora.' } });
      } };
    }

    // ================================================= espatular
    const esp = SYS.spatula({ T: sc.T, an: an, sc: sc, tool: IT.esp, alvos: { porcL: { t: 0.66, y: 2.3, r0: 1.2, r1: 3.2 }, porcP: { t: 0.66, y: 1.9, r0: 1.0, r1: 2.8 } } });
    const mexer = SYS.stirrer({ onFocus: cb.onFocus, onGauge: cb.onGauge, toast: aviso });
    let mexe = null;
    function espatular(l) {
      const id = 'porc' + l[1], a = ST[id].anchor, p = S.porc[l];
      mexer.open({ focus: { label: 'Segure o clique para espatular', eye: [a[0] - 6, a[1] + 34, a[2] + 34], at: [a[0], a[1], a[2] - 1] },
        stir: function (on) { mexe = on ? l : null; esp.mexe(on ? id : null); cb.sound(on ? 'rub' : 'stop', 'suave'); }, done: function () { return false; },
        gauge: function () { const e = estado(l), m = minMist(l), g = SYS.dose(p.mist, m, p.primeira ? 32 : 60, num(p.mist, 0) + ' min', e.t); if (g.z === 'ok') g.pronto = 'Pasta homogênea.'; return g; },
        msg: { start: 'Segure o clique para amassar e revolver a pasta.' } });
    }
    function poeEsp(l) { return { label: 'Espatular a pasta', go: function () { esp.poe('porc' + l[1], function () { cb.sound('put', 'concha'); espatular(l); }); } }; }

    // ================================================= concha: encher, abrir a ranhura, golpear
    const ajuste = SYS.ajuste({ onFocus: cb.onFocus, onGauge: cb.onGauge, toast: aviso });
    const surf = SYS.surface({ T: sc.T, an: an, sc: sc, sound: cb.sound, toast: aviso, onFocus: cb.onFocus, onGauge: cb.onGauge, onEnd: fimRanhura });
    const ritmo = SYS.ritmo({ onFocus: cb.onFocus, onGauge: cb.onGauge, toast: aviso });
    function pintaConcha(c) { if (c.sol) sc.pinta(c.mat, (c.sol.w - WH) / (LL * 1.05 - WH)); }
    function encher(c) {
      const p = S.porc.LL, R = sc.ENCHER;
      if (golpes(w('LL')) > 70) return { label: 'Pasta seca demais', msg: 'Junte água à cápsula do LL até a pasta ficar para uns ' + alvo() + ' golpes.' };
      if (p.mist < 1) return { label: 'Espatule antes', msg: 'Espatule a pasta antes de encher a concha: a água ainda não se espalhou.' };
      return { label: 'Encher a concha com a pasta', go: function () {
        let t = 0;
        an.arcGlide(c, R, [0, 0, 0], 0.45, function () {
          ajuste.open({ focus: { label: 'Segure o clique para pôr a pasta', eye: [R[0] + 9, R[1] + 26, R[2] + 30], at: [R[0], R[1] - 2, R[2] + 2] }, level: function () { return t; }, alvo: 10, tol: 1, min: 0, max: 15, rate: 4.5,
            set: function (v) { t = v; c.c.set({ t: v / 10, corte: new Float32Array(LIM.BINS), p: 0 }); sc.pinta(c.mat, (w('LL') - WH) / (LL * 1.05 - WH)); },
            liga: function (on) { cb.sound(on ? 'rub' : 'stop', 'suave'); },
            gauge: function (v) { const g = SYS.dose(v, 9, 11, num(v, 0) + ' mm no centro', v > 11 ? 'Segure para tirar o excesso' : 'A norma pede uns 10 mm'); return g; },
            ok: function () {}, msg: { start: 'Segure o clique para moldar a pasta e solte com 10 mm no centro.', below: 'Ainda falta pasta. Segure o clique.', above: 'Passou de 10 mm. Segure o clique para devolver o excesso.' },
            onClose: function (feito) {
              if (!feito) { c.c.set({ t: 0 }); regrab(c); return; }
              if (!misturada('LL')) issue('A concha foi enchida com menos de ' + minMist('LL') + ' min de espátula: a água não estava bem espalhada.');
              const irreg = misturada('LL') ? 0.03 : 0.14;
              c.sol = { t: t, w: w('LL'), corte: new Float32Array(LIM.BINS), n: 0, p: 0, real: golpes(w('LL')) * (1 + (t - 10) * 0.02) * (1 + (S.rnd() * 2 - 1) * irreg), fim: false, colhido: false, fora: 0, vs: [] };
              p.primeira = false; hud.toast('Com a concha na mão, clique no cinzel para abrir a ranhura.', 'info'); regrab(c);
            } });
        });
      } };
    }
    function devolver(c) {
      return { label: 'Devolver o solo e limpar a concha', go: function () {
        const a = ST.porcL.anchor;
        an.pourTo(c, [a[0], a[1], a[2] - 1], { lot: SOIL.id, dur: 0.6, mid: function () { c.sol = null; c.c.set({ t: 0, p: 0 }); cb.sound('pano'); }, done: function () { hud.toast('Concha lavada e enxuta.', 'ok'); regrab(c); } });
      } };
    }

    // ranhura: o cinzel anda de trás para a frente, perpendicular à concha; solo arenoso pede mais de uma passada
    let ran = null;
    const PASSADA = SOIL.LP && (SOIL.LL - SOIL.LP) > 20 ? 1 : 0.5;
    function aberta(s) { let m = 1; for (let i = 3; i < LIM.BINS - 3; i++) m = Math.min(m, s.corte[i]); return m; }
    function ranhura(c) {
      const s = c.sol, P = sc.RANHURA, cin = IT.cinzel;
      return { label: 'Abrir a ranhura com o cinzel', go: function () {
        an.arcGlide(c, P, [0, 0, 0], 0.45, function () {
          const raio = c.c.raioSolo(), base = new sc.T.Matrix4().makeBasis(new sc.T.Vector3(0, 0.86, 0.51), new sc.T.Vector3(0, -0.51, 0.86), new sc.T.Vector3(1, 0, 0)), q = new sc.T.Quaternion().setFromRotationMatrix(base);
          ran = { c: c, passou: null, z0: null, fecha: false };
          let alt = 2.4;
          surf.open({ tool: cin, center: P, R: raio, focus: { label: 'Segure o clique e corra o cinzel de trás para a frente', eye: [P[0] + 1, P[1] + 20, P[2] + 32], at: [P[0], P[1], P[2] + 2] }, snd: 'rub', sndA: 'suave',
            height: function (a, b) { const r = Math.min(5.3, Math.hypot(a, b) / ESC); return (5.6 - Math.sqrt(29.16 - r * r)) * ESC; },
            pose: function (h, p, on, dt) { alt += ((on ? 0.02 : 2.4) - alt) * (dt ? Math.min(1, dt * 14) : 1); h.g.position.set(p[0], p[2] + alt, p[1]); h.g.quaternion.copy(q); },
            onHold: function (on) { if (on) { ran.passou = new Set(); ran.z0 = null; } else if (aberta(s) >= 0.99) ran.fecha = true; },
            act: function (a, z) {
              const de = ran.z0 == null ? z : ran.z0, bin = function (v) { return Math.round((v / raio * 0.5 + 0.5) * (LIM.BINS - 1)); }; ran.z0 = z;
              s.fora = Math.max(s.fora, Math.min(1, Math.abs(a) / raio));
              for (let i = Math.max(0, Math.min(bin(de), bin(z)) - 1); i <= Math.min(LIM.BINS - 1, Math.max(bin(de), bin(z)) + 1); i++) if (!ran.passou.has(i)) { ran.passou.add(i); s.corte[i] = Math.min(1, s.corte[i] + PASSADA); }
              c.c.set({ corte: s.corte });
            },
            gauge: function () { const k = aberta(s), g = SYS.dose(k, 0.99, 2, k >= 0.99 ? 'Ranhura aberta' : k > 0 ? 'Passe mais uma vez' : 'De trás para a frente', k >= 0.99 ? 'Solte o clique' : 'Pelo meio da concha'); return g; },
            msg: { start: PASSADA < 1 ? 'Segure o clique e corra o cinzel pelo meio. Este solo pede passadas sucessivas.' : 'Segure o clique e corra o cinzel pelo meio, de uma vez.' } });
        });
      } };
    }
    function fimRanhura(cin) {
      const r = ran; ran = null; cb.onReturn(cin); if (!r) return;
      if (aberta(r.c.sol) >= 0.99) hud.toast('Ranhura aberta. Encaixe a concha num dos aparelhos.', 'ok');
      regrab(r.c);
    }

    // golpes: na mão, segurar gira a manivela e a pessoa cuida da cadência; no elétrico, o clique liga e desliga
    function golpear(id) {
      const st = ST[id], c = st.slots[0].it, A = sc.APAR[id];
      if (!c) { hud.toast('Encaixe a concha com a pasta antes.'); return; }
      const s = c.sol;
      if (!s) { hud.toast('A concha está vazia. Encha com a pasta da cápsula do LL.'); return; }
      if (aberta(s) < 0.99) { hud.toast('Abra a ranhura com o cinzel antes de golpear.'); return; }
      if (s.fim) { hud.toast('A ranhura já fechou com ' + s.N + ' golpes. Tire solo de junto dela com a espátula.', 'info'); return; }
      const a = st.anchor; let ult = 0;
      function mm() { return c.c.comprimento(s.p) * 10; }
      ritmo.open({ auto: st.motor ? 2 : 0, max: 3.3, focus: { label: st.motor ? 'Clique para ligar e desligar' : 'Segure o clique para girar a manivela', eye: [a[0] + 7, a[1] + 37, sc.Z + 40], at: [a[0], a[1] + 3, sc.Z + 8] },
        onLiga: function (on) { A.luz(on); cb.sound(on ? 'rub' : 'stop', 'suave'); },
        gira: function (n, v) {
          const f = n % 1, u = f < 0.82 ? f / 0.82 : Math.max(0, 1 - (f - 0.82) / 0.05), L = A.lugar(u);
          A.manivela(-n * 2 * Math.PI); sc.setPos(c, L.p[0], L.p[1], L.p[2]); c.g.rotation.set(L.rot[0], 0, 0);
          for (; ult < Math.floor(n + 0.13); ult++) {   // o golpe é quando a concha bate, não quando a volta fecha
            s.n++; s.vs.push(v); s.p += (v < 1.5 ? 0.92 : v > 2.6 ? 1.1 : 1) / s.real; c.c.set({ p: s.p }); A.conta(s.n); cb.sound('ceramica');
            if (s.n === 55 && mm() < 13) hud.toast('Muitos golpes e a ranhura não fecha: a pasta está seca. Saia, devolva o solo e junte água.');
          }
        },
        gauge: function (v, on) {
          const L = mm(), fechou = L >= 13, bom = Math.abs(v - 2) <= 0.3, g = { t: s.n + (s.n === 1 ? ' golpe' : ' golpes') + (!fechou && L > 0.5 ? ' · fechou ' + num(L, 0) + ' mm de 13' : ''), label: fechou ? 'Fechou em 13 mm' : st.motor ? (on ? 'Duas voltas por segundo' : 'Desligado') : num(v, 1) + ' voltas por segundo; a norma pede 2', k: Math.min(1, v / 2), z: st.motor ? '' : bom ? 'ok' : v > 2.3 ? 'alto' : '' };
          if (st.motor) g.k = Math.min(1, s.p);
          if (fechou) { g.z = 'ok'; g.pronto = st.motor && on ? 'A ranhura fechou em 13 mm. Desligue.' : 'A ranhura fechou em 13 mm. Pare de golpear.'; }
          return g;
        },
        onClose: function () {
          const L = A.lugar(0); A.luz(false); an.glide(c, L.p, [0, 0, 0], 0.12);
          if (mm() < 12) { if (s.n) hud.toast('A ranhura ainda não fechou em 13 mm. Clique no aparelho para continuar.', 'info'); return; }
          s.fim = true; s.N = s.n;
          const md = s.vs.reduce(function (q, v) { return q + v; }, 0) / s.vs.length;
          if (!st.motor && Math.abs(md - 2) > 0.45) issue('Num dos pontos, a manivela girou a ' + num(md, 1) + ' voltas por segundo; a norma pede duas.');
          if (s.n > s.real * 1.15) issue('Num dos pontos, os golpes continuaram depois de a ranhura fechar em 13 mm: o número saiu maior.');
          nota('ranhura fechada com ' + s.N + ' golpes, no aparelho ' + (st.motor ? 'elétrico' : 'manual') + '.');
        },
        msg: { start: st.motor ? 'Clique para ligar. Desligue quando a ranhura fechar em 13 mm.' : 'Segure e solte o clique para manter duas voltas por segundo.' } });
    }
    // solo de junto das bordas que se uniram, para a umidade
    function colher(h, c) {
      return { label: 'Tirar solo de junto da ranhura', go: function () {
        const p = sc.posOf(c), p0 = sc.posOf(h), q0 = h.g.quaternion.clone(), y = an.yawTo(p0, p) + Math.PI, em = [p[0] + 7 * Math.cos(y), p[1] - 7 * Math.sin(y), p[2] + 5];
        an.seq([[0.4, function (u) { an.carry(h, p0, q0, em, y, 0.5, an.sm(u), 5); }], [0.35, function (u) { sc.setPos(h, em[0], em[1], em[2] - 2.2 * Math.sin(Math.PI * u)); if (u > 0.5) { h.solo.visible = true; h.solo.material.color.copy(c.mat.color); } }]], function () {
          h.carga = { de: 'LL', w: c.sol.w, N: c.sol.N }; c.sol.colhido = true; cb.sound('rub', 'suave'); an.anim(0.1, function () {}, function () { cb.sound('stop'); }); regrab(h);
        });
      } };
    }

    function tick(dt) {
      esp.tick(dt);
      if (mexe) { const p = S.porc[mexe]; p.mist += dt * 2.2; p.mw = Math.max(p.ms * WH, p.mw - p.ms * 0.00004 * dt * 2.2); S.h += dt * 2.2 / 60; mostraPorc(mexe); }   // 1 s de clique, uns 2 min
      if (ran && ran.fecha) surf.close();
    }
    function reset() { esp.tira(); mexe = null; ran = null; [IT.conM, IT.conE].forEach(function (c) { c.sol = null; c.c.set({ t: 0, p: 0, corte: new Float32Array(LIM.BINS) }); }); Object.keys(sc.APAR).forEach(function (k) { sc.APAR[k].conta(0); sc.APAR[k].luz(false); sc.APAR[k].manivela(0); }); ['LL', 'LP'].forEach(mostraPorc); IT.esp.carga = null; IT.esp.solo.visible = false; }

    return { golpes: golpes, wDe: wDe, w: w, alvo: alvo, pontos: pontos, minMist: minMist, misturada: misturada, estado: estado, mostraPorc: mostraPorc, pourer: pourer, mexer: mexer, ajuste: ajuste, surf: surf, ritmo: ritmo, esp: esp,
      molhar: molhar, espatular: espatular, poeEsp: poeEsp, encher: encher, devolver: devolver, ranhura: ranhura, aberta: aberta, golpear: golpear, colher: colher, tickLiq: tick, resetLiq: reset };
  };
})(this);
