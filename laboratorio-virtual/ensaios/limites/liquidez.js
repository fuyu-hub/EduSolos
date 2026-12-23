// Ensaio 5, regras: preparar a pasta e o limite de liquidez (NBR 6459:2025).
// Água e espátula servem às duas porções (LL e LP). A concha fica presa ao aparelho: a pasta vai até ela na espátula.
(function (root) {
  'use strict';
  root.EduSolosLimLiquidez = function (x) {
    const { sc, an, hud, cb, S, IT, ST, SYS, SOIL, LL, LP, WH, EXPO, num, issue, nota, regrab, aviso } = x;
    const LIM = root.EduSolosModels.limites, ALVOS = [35, 30, 25, 20, 16], APS = ['casM', 'casE'], esp = IT.esp;
    const CHEIO = { LL: 200, LP: 60 }, GAMA = 1.9;   // g de solo seco em cada porção e g/cm³ da pasta (exemplos)

    // golpes para fechar a ranhura com umidade w. Expoente do método de um ponto do DNER-ME 122/94, só para simular
    function golpes(w) { return 25 * Math.pow(LL / w, 1 / EXPO); }
    function wDe(n) { return LL * Math.pow(25 / n, EXPO); }
    function w(l) { const p = S.porc[l]; return p.mw / p.ms; }
    function pontos() { return sc.CAPS.filter(function (c) { return c.de === 'LL'; }).length; }
    function alvo() { return ALVOS[Math.min(ALVOS.length - 1, pontos())]; }
    function cor(u) { return (u - WH) / (LL * 1.08 - WH); }
    // ms, mw: solo seco e água (g); sup: água ainda por cima do solo; posta: água desde a última mistura
    function nova(l) { return { ms: CHEIO[l], mw: CHEIO[l] * WH, sup: 0, posta: 0, mexido: false, primeira: true }; }
    // a água fica por cima e entra aos poucos; o solo escurece com a que já entrou
    function mostraPorc(l) {
      const st = ST['porc' + l[1]], p = S.porc[l], area = 78 * st.k * st.k;
      st.nivel(p.ms / (CHEIO[l] * 1.15), Math.min(1.1, p.sup / area * 2.6 / st.k)); sc.pinta(st.mat, cor((p.mw - p.sup) / p.ms));
    }
    function agua(l) { const p = S.porc[l]; return Math.max(0, p.mw - p.ms * WH); }

    // como a pasta está: { t, k, z, serve }. No LL o alvo é o próximo ponto; no LP, moldar sem grudar
    function estado(l) {
      const a = w(l), n = golpes(a), base = a < WH + 0.015 ? 'Solo seco' : a < LP * 0.9 ? 'Úmido, ainda solto' : null;
      if (l === 'LP') {
        const r = a / LP;
        return { t: base || (r < 1.08 ? 'Firme: trinca ao moldar' : r <= 1.24 ? 'No ponto: molda sem grudar' : 'Mole: gruda na mão'), k: Math.min(1, (a - WH) / (1.1 * LP - WH)), z: r < 1.1 ? '' : r <= 1.24 ? 'ok' : 'alto', serve: r >= 1.06 && r <= 1.24 };
      }
      const q = alvo();
      return { t: base || (n > 60 ? 'Pasta firme' : n > 12 ? 'Pasta para uns ' + Math.round(n) + ' golpes' : 'Mole demais'), k: Math.max(0, Math.min(1, (a - WH) / (wDe(q) - WH))), z: n > q + 2 ? '' : n >= q - 4 ? 'ok' : 'alto', serve: n <= q + 6 && n >= q - 4 };
    }
    function mostrador(l) { const e = estado(l), p = S.porc[l]; return { t: num(agua(l), 0) + ' mL de água', label: e.t + (p.posta > 0 ? '; falta espatular' : ''), k: e.k, z: e.z }; }

    // ================================================= água
    const pourer = SYS.pourer({ an: an, sc: sc, sound: cb.sound, toast: aviso, onFocus: cb.onFocus, onGauge: cb.onGauge, onEnd: regrab });
    function molhar(h, l) {
      if (l === 'LL' ? golpes(w(l)) < 13 : estado(l).z === 'alto') return { label: 'Já tem água demais', msg: 'Esta pasta passou do ponto. Clique na lixeira para trocar por solo seco.' };
      return { label: 'Juntar água', go: function () {
        const st = ST['porc' + l[1]], p = S.porc[l], a = [st.anchor[0], st.anchor[1], sc.Z + 3 * st.k], perto = 3.5;
        function falta() { return Math.max(0, (l === 'LL' ? wDe(alvo() + 2) : LP * 1.1) * p.ms - p.mw); }
        pourer.open({ tool: h, at: a, tilt: 0.42, reach: l === 'LL' ? 19 : 15, lift: sc.Z + 0.6 - a[2], view: [40, 18, 42], snd: 'agua',
          // jato contínuo, que só afina no fim, para dar tempo de soltar
          rate: function () { const f = falta(); return f > perto ? 5.5 : 0.9 + 4.6 * f / perto; }, max: 1e9,
          min: function () { return estado(l).z !== ''; },
          level: function () { return agua(l); }, add: function (v) { p.mw += v; p.sup += v; p.posta += v; p.mexido = false; mostraPorc(l); },
          flow: function (from, to) { an.pourStream(from, to, 0.5, { color: '#bce4ff', radius: 0.26, opacity: 0.66, arc: 1.2 }); },
          gauge: function () { const e = estado(l); return { t: num(agua(l), 0) + ' mL de água', label: e.t, k: e.k, z: e.z }; },
          ok: function () { if (estado(l).z === 'alto') hud.toast('Passou do ponto. Clique na lixeira para trocar a pasta por solo seco.'); else hud.toast('Com a espátula, clique na cápsula para misturar.', 'info'); },
          msg: { start: 'Segure o clique para juntar água e solte quando a borda ficar verde.', below: 'Ainda falta água. Segure o clique.', over: '' } });
      } };
    }
    // pasta que passou do ponto: vai para a lixeira, e a cápsula volta com solo seco
    function passada() { return ['LL', 'LP'].filter(function (l) { return estado(l).z === 'alto'; })[0]; }
    function descartar(l) {
      const st = ST['porc' + l[1]], c = st.anchor, b = ST.lixo.anchor, g = st.g, P = function (u, a, q, h) { g.position.set(an.lerp(a[0], q[0], u), an.lerp(a[2], q[2], u) + h * Math.sin(Math.PI * u), an.lerp(a[1], q[1], u)); };
      const casa = [c[0], c[1], sc.Z], sobre = [b[0] + 11 * st.k, b[1], sc.Z + 8], dur = l === 'LL' ? 0.7 : 1.1;
      an.seq([[dur, function (u) { P(an.sm(u), casa, sobre, 14); }], [0.45, function (u) { g.rotation.z = 2.3 * an.sm(u); if (u > 0.6 && !S.porc[l].fora) { S.porc[l].fora = true; st.nivel(0, 0); cb.sound('solo'); } }],
        [0.35, function (u) { g.rotation.z = 2.3 * (1 - an.sm(u)); }], [dur, function (u) { if (S.porc[l].fora) { S.porc[l] = nova(l); mostraPorc(l); } P(an.sm(u), sobre, casa, 14); }]],
        function () { g.rotation.z = 0; P(1, casa, casa, 0); cb.sound('put', 'capsula'); hud.toast('Cápsula do ' + l + ' com solo seco de novo.', 'info'); });
    }

    // ================================================= mistura: a pessoa manda e assiste
    const esp_ = SYS.spatula({ T: sc.T, an: an, sc: sc, tool: esp, alvos: { porcL: { t: 0.66, y: 3.3, r0: 1.6, r1: 5.2 }, porcP: { t: 0.66, y: 1.9, r0: 1.0, r1: 2.8 } } });
    const mexer = SYS.assistir({ onFocus: cb.onFocus, onGauge: cb.onGauge });
    function misturar(l) {
      const id = 'porc' + l[1], a = ST[id].anchor, p = S.porc[l], min = p.primeira ? 20 : 3;
      return { label: 'Misturar com a espátula (' + min + ' min)', go: function () {
        esp_.poe(id, function () {
          const sup0 = p.sup, h0 = S.h; cb.sound('rub', 'suave'); esp_.mexe(id);
          mexer.open({ focus: { label: 'Misturando', eye: [a[0] - 4, a[1] + 30, a[2] + 32], at: [a[0], a[1], a[2] - 2] }, dur: p.primeira ? 3.6 : 2.2,
            step: function (u) { S.h = h0 + min / 60 * u; p.sup = sup0 * Math.pow(1 - u, 1.6); mostraPorc(l); },
            gauge: function (u) { return { t: num(min * u, 0) + ' de ' + min + ' min', label: p.primeira ? 'A norma pede de 15 a 30 min na primeira vez' : 'Depois da primeira vez, bastam 3 min', k: u, z: u > 0.98 ? 'ok' : '' }; },
            fim: function () { esp_.mexe(null); cb.sound('stop'); Object.assign(p, { sup: 0, posta: 0, mexido: true, primeira: false }); mostraPorc(l); esp_.tira(); regrab(esp); hud.toast(l === 'LL' ? 'Pasta homogênea. Clique de novo para pegar uma porção.' : 'Pasta homogênea: ' + estado('LP').t.toLowerCase() + '.', 'info'); } });
        });
      } };
    }

    // ================================================= a pasta na espátula
    // a espátula chega à peça, mergulha e volta; no fundo, algo acontece
    function mergulha(em, fundo, fim) {
      const p0 = sc.posOf(esp), q0 = esp.g.quaternion.clone(), y = an.yawTo(p0, em) + Math.PI, alto = [em[0] + 6.4 * Math.cos(y), em[1] - 6.4 * Math.sin(y), em[2] + 6]; let foi = false;
      an.seq([[0.36, function (u) { an.carry(esp, p0, q0, alto, y, 0.5, an.sm(u), 5); }], [0.42, function (u) { sc.setPos(esp, alto[0], alto[1], alto[2] - 3.4 * Math.sin(Math.PI * u)); if (u > 0.5 && !foi) { foi = true; fundo(); } }]], fim);
    }
    function naEsp(vol, u) { const k = Math.cbrt(Math.max(0, vol) / 20); esp.solo.visible = k > 0.12; esp.solo.scale.set(1.9 * k, 0.85 * k, 1.15 * k); if (u != null) sc.pinta(esp.solo.material, cor(u)); }
    function carrega(c) { esp.carga = c; if (c) naEsp(c.vol, c.w); else esp.solo.visible = false; }
    function massaSeca(vol, u) { return vol * GAMA / (1 + u); }
    function volta(c) { const p = S.porc.LL, m = massaSeca(c.vol, c.w); p.ms += m; p.mw += m * c.w; mostraPorc('LL'); }

    function pegar() {
      const p = S.porc.LL, n = golpes(w('LL'));   // fora do alvo, mas ainda na faixa de 35 a 15, o ponto vale
      if (n > 70 || n < 13) return { label: n > 70 ? 'Pasta seca demais' : 'Pasta mole demais', msg: n > 70 ? 'Junte água à cápsula do LL antes.' : 'Passou do ponto. Clique na lixeira para trocar por solo seco.' };
      return { label: 'Pegar uma porção de pasta', go: function () {
        const a = ST.porcL.anchor;
        mergulha([a[0], a[1], sc.Z + 5], function () { const c = { de: 'pasta', w: w('LL'), vol: 1.3 * 16.7 }, m = Math.min(p.ms * 0.9, massaSeca(c.vol, c.w)); p.mw -= m * c.w; p.ms -= m; mostraPorc('LL'); carrega(c); cb.sound('solo'); }, function () { regrab(esp); });
      } };
    }
    function devolver() { return { label: 'Devolver à cápsula do LL', go: function () { const a = ST.porcL.anchor; mergulha([a[0], a[1], sc.Z + 5], function () { volta(esp.carga); carrega(null); cb.sound('solo'); }, function () { regrab(esp); }); } }; }
    function jogar() { return { label: 'Descartar o solo', go: function () { const b = ST.lixo.anchor; mergulha([b[0], b[1], 62], function () { carrega(null); cb.sound('solo'); }, function () { regrab(esp); }); } }; }

    // ================================================= espalhar na concha e abrir a ranhura
    const surf = SYS.surface({ T: sc.T, an: an, sc: sc, sound: cb.sound, toast: aviso, onFocus: cb.onFocus, onGauge: cb.onGauge, onEnd: fimSurf });
    let obra = null;
    function pintaConcha(st) { if (st.sol) sc.pinta(st.mat, cor(st.sol.w)); }
    function vista(st, label) { const C = st.centro; return { label: label, eye: [C[0] + 2, C[1] + 23, C[2] + 30], at: [C[0], C[1], C[2] + 2] }; }
    function lisa(m) { return m.desnivel < 0.16 && Math.abs(m.t - 1) <= 0.09; }
    function espalhar(id) {
      const st = ST[id], con = st.con, C = st.centro;
      return { label: st.sol ? 'Continuar espalhando' : 'Pôr a pasta na concha', go: function () {
        const abre = function () {
          const y = -0.75, inc = 0.42, dir = [Math.cos(inc) * Math.cos(y), -Math.cos(inc) * Math.sin(y), Math.sin(inc)];   // o cabo sai para a direita da pessoa
          let alto = 3; obra = { id: id, tipo: 'espalha', fecha: false };
          surf.open({ tool: esp, center: C, R: 3.3 * con.k, focus: vista(st, 'Segure o clique e passe a espátula pela concha'), snd: 'rub', sndA: 'suave',
            height: function (a, b) { return con.topo(a, b); },
            pose: function (h, p, on, dt) { alto += ((on ? 0 : 2.6) - alto) * (dt ? Math.min(1, dt * 14) : 1); h.g.position.set(p[0] + 6.4 * dir[0], p[2] + alto + 6.4 * dir[2] - 0.2, p[1] + 6.4 * dir[1]); h.g.rotation.set(0, y, inc); },
            onHold: function (on) { if (!on && lisa(con.medida())) obra.fecha = true; },
            act: function (a, b, vx, vz, dt) { const t = con.espalha(a / con.k, b / con.k, dt); if (t > 0) { st.sol.excesso += t; naEsp(st.sol.excesso, st.sol.w); } },
            gauge: function () {
              const m = con.medida(), mm = num(m.t * 10, 0) + ' mm no centro';
              if (lisa(m)) return { t: mm, label: 'Lisa e na altura', k: 1, z: 'ok', pronto: 'A pasta está lisa, com 10 mm.' };
              return m.desnivel > 0.4 ? { t: mm, label: 'Espalhe o monte até as bordas', k: Math.max(0, 0.6 - m.desnivel * 0.25), z: '' } : { t: mm, label: m.t > 1.09 ? 'Passe de novo para tirar o excesso; o ponto é 10 mm' : 'Alise onde ainda está alto', k: 0.8, z: '' };
            },
            msg: { start: 'Segure o clique e passe a espátula para espalhar a pasta.' } });
        };
        if (st.sol) { abre(); return; }
        const c = esp.carga;
        mergulha([C[0], C[1], C[2] + 4], function () {
          st.sol = { w: c.w, excesso: 0, liso: false, corte: new Float32Array(LIM.BINS), passo: 0, n: 0, p: 0, real: golpes(c.w) * (1 + (S.rnd() * 2 - 1) * 0.03), fim: false, colhido: false, vs: [] };
          con.set({ corte: st.sol.corte, p: 0 }); con.monte(c.vol / 16.7); pintaConcha(st); carrega(null); cb.sound('solo');
        }, abre);
      } };
    }
    function cavar(st, z) { const s = st.sol, B = LIM.BINS, r = st.con.raioSolo(); for (let i = 0; i < B; i++) if ((i / (B - 1) * 2 - 1) * r <= z) s.corte[i] = 1; st.con.set({ corte: s.corte }); }
    function aberta(s) { return s.passo >= 1; }
    // o cinzel entra junto do pino e vem puxado até a pessoa, uma vez só
    function ranhura(id) {
      const st = ST[id], con = st.con, s = st.sol, C = st.centro;
      return { label: 'Abrir a ranhura', go: function () {
        const r = con.raioSolo(); let z = -r + s.passo * 2 * r, alto = 2.6; obra = { id: id, tipo: 'ranhura', fecha: false };
        surf.open({ tool: IT.cinzel, center: C, R: r * 1.5, focus: vista(st, 'Segure o clique e puxe o cinzel para você'), snd: 'rub', sndA: 'suave', height: function () { return 0; },
          pose: function (h, p, on, dt) { alto += ((on ? 0 : s.passo > 0 ? 0.4 : 2.6) - alto) * (dt ? Math.min(1, dt * 12) : 1); h.em([C[0], C[1] + z, C[2] + con.piso(Math.abs(z)) + alto], 0.45); },
          act: function (a, b, vx, vz, dt) { if (b <= z || alto > 0.5) return; z = Math.min(r, z + Math.min(b - z, dt * 9)); s.passo = (z + r) / (2 * r); if (s.passo > 0.985) { s.passo = 1; obra.fecha = true; } cavar(st, s.passo === 1 ? 99 : z); },
          gauge: function () { return s.passo >= 1 ? { t: 'Ranhura aberta', label: '', k: 1, z: 'ok' } : { t: 'Puxe para baixo', label: 'Uma passada só, do fundo até a frente', k: s.passo, z: '' }; },
          msg: { start: 'Segure o clique e puxe o mouse para baixo, até a frente da concha.' } });
      } };
    }
    function fimSurf(h) {
      const o = obra; obra = null; const st = o && ST[o.id]; if (!st || !st.sol) { regrab(h); return; }
      if (o.tipo === 'ranhura') { if (aberta(st.sol)) hud.toast('Ranhura aberta. Com a mão vazia, clique no aparelho para golpear.', 'ok'); regrab(h); return; }
      if (!lisa(st.con.medida())) { regrab(h); return; }
      st.sol.liso = true; st.con.set({ t: 1 });
      const ex = { vol: st.sol.excesso, w: st.sol.w }, a = ST.porcL.anchor;
      hud.toast('Concha pronta. Com o cinzel, clique no aparelho.', 'ok');
      if (ex.vol < 0.3) { carrega(null); regrab(h); return; }
      mergulha([a[0], a[1], sc.Z + 5], function () { volta(ex); carrega(null); }, function () { regrab(h); });   // o excesso volta à cápsula
    }

    // ================================================= golpes: na mão, a pessoa cuida da cadência; no elétrico, o clique liga e desliga
    const ritmo = SYS.ritmo({ onFocus: cb.onFocus, onGauge: cb.onGauge, toast: aviso });
    function golpear(id) {
      const st = ST[id], A = sc.APAR[id], s = st.sol, con = st.con;
      if (!s) { hud.toast('A concha está vazia. Traga a pasta com a espátula.'); return; }
      if (!s.liso) { hud.toast('Espalhe a pasta com a espátula antes.'); return; }
      if (!aberta(s)) { hud.toast('Abra a ranhura com o cinzel antes de golpear.'); return; }
      if (s.fim) { hud.toast(s.colhido ? 'Limpe a concha com a espátula.' : 'A ranhura já fechou com ' + s.N + ' golpes. Tire solo de junto dela com a espátula.', 'info'); return; }
      const a = st.anchor; let ult = 0, ng = 0;
      function mm() { return con.comprimento(s.p) * 10; }
      ritmo.open({ auto: st.motor ? 2 : 0, max: 3.3, focus: { label: st.motor ? 'Clique para ligar e desligar' : 'Segure o clique para girar a manivela', eye: [a[0] + 7, a[1] + 37, sc.Z + 40], at: [a[0], a[1] + 3, sc.Z + 8] },
        onLiga: function (on) { A.luz(on); cb.sound(on ? 'rub' : 'stop', 'suave'); },
        gira: function (n, v) {
          ng = n; A.golpe(n);
          for (; ult < Math.floor(n + 0.13); ult++) {   // o golpe é quando a concha bate, não quando a volta fecha
            s.n++; s.vs.push(v); s.p += (v < 1.5 ? 0.92 : v > 2.6 ? 1.1 : 1) / s.real; con.set({ p: s.p }); A.conta(s.n); cb.sound('ceramica');
            if (s.n === 55 && mm() < 13) hud.toast('Muitos golpes e a ranhura não fecha: a pasta está seca. Saia, limpe a concha e junte água.');
          }
        },
        gauge: function (v, on) {
          const L = mm(), fechou = L >= 13, bom = Math.abs(v - 2) <= 0.3, g = { t: s.n + (s.n === 1 ? ' golpe' : ' golpes') + (!fechou && L > 0.5 ? ' · fechou ' + num(L, 0) + ' mm de 13' : ''), label: fechou ? 'Fechou em 13 mm' : st.motor ? (on ? 'Duas voltas por segundo' : 'Desligado') : num(v, 1) + ' voltas por segundo; a norma pede 2', k: Math.min(1, v / 2), z: st.motor ? '' : bom ? 'ok' : v > 2.3 ? 'alto' : '' };
          if (st.motor) g.k = Math.min(1, s.p);
          if (fechou) { g.z = 'ok'; g.pronto = st.motor && on ? 'A ranhura fechou em 13 mm. Desligue.' : 'A ranhura fechou em 13 mm. Pare de golpear.'; }
          return g;
        },
        onClose: function () {
          const n1 = Math.round(ng); A.luz(false); an.anim(0.16, function (u) { A.golpe(an.lerp(ng, n1, u)); }, function () { A.golpe(0); });
          if (mm() < 12) { if (s.n) hud.toast('A ranhura ainda não fechou em 13 mm. Clique no aparelho para continuar.', 'info'); return; }
          s.fim = true; s.N = s.n;
          const md = s.vs.reduce(function (q, v) { return q + v; }, 0) / s.vs.length;
          if (!st.motor && Math.abs(md - 2) > 0.45) issue('Num dos pontos, a manivela girou a ' + num(md, 1) + ' voltas por segundo; a norma pede duas.');
          if (s.n > s.real * 1.15) issue('Num dos pontos, os golpes continuaram depois de a ranhura fechar em 13 mm: o número saiu maior.');
          nota('ranhura fechada com ' + s.N + ' golpes, no aparelho ' + (st.motor ? 'elétrico' : 'manual') + '.');
        },
        msg: { start: st.motor ? 'Clique para ligar. Desligue quando a ranhura fechar em 13 mm.' : 'Segure e solte o clique para manter duas voltas por segundo.' } });
    }
    // solo de junto das bordas que se uniram, para a umidade; depois, o resto sai da concha
    function colher(id) {
      const st = ST[id], s = st.sol, C = st.centro;
      return { label: 'Tirar solo de junto da ranhura', go: function () { mergulha([C[0], C[1], C[2] + 4], function () { s.colhido = true; carrega({ de: 'LL', w: s.w, N: s.N, vol: 7 }); cb.sound('solo'); }, function () { regrab(esp); }); } };
    }
    function limpar(id) {
      const st = ST[id], s = st.sol, C = st.centro;
      return { label: 'Limpar a concha', go: function () { mergulha([C[0], C[1], C[2] + 4], function () { carrega({ de: 'resto', w: s.w, vol: s.colhido ? 10 : 16.7 }); st.sol = null; st.con.set({ t: 0, p: 0 }); sc.APAR[id].conta(0); cb.sound('pano'); }, function () { regrab(esp); }); } };
    }

    function tick(dt) {
      esp_.tick(dt);
      ['LL', 'LP'].forEach(function (l) { const p = S.porc[l], piso = p.posta * 0.35; if (p.sup > piso + 0.01 && !mexer.active()) { p.sup = Math.max(piso, p.sup - Math.max(0.4, p.sup * 0.22) * dt); mostraPorc(l); } });
      if (obra && obra.fecha) surf.close();
    }
    function resetLiq() {
      if (esp.inC) esp_.tira(); obra = null; carrega(null);
      APS.forEach(function (k) { const st = ST[k], A = sc.APAR[k]; st.sol = null; st.con.set({ t: 0, p: 0, corte: new Float32Array(LIM.BINS) }); A.conta(0); A.luz(false); A.golpe(0); });
      ['LL', 'LP'].forEach(function (l) { const st = ST['porc' + l[1]]; st.g.rotation.z = 0; st.g.position.set(st.anchor[0], sc.Z, st.anchor[1]); mostraPorc(l); });
    }

    return { APS: APS, golpes: golpes, wDe: wDe, w: w, nova: nova, alvo: alvo, pontos: pontos, estado: estado, mostrador: mostrador, mostraPorc: mostraPorc, passada: passada, descartar: descartar, pourer: pourer, mexer: mexer, surf: surf, ritmo: ritmo, esp: esp_, carrega: carrega,
      molhar: molhar, misturar: misturar, pegar: pegar, devolver: devolver, jogar: jogar, espalhar: espalhar, ranhura: ranhura, aberta: aberta, golpear: golpear, colher: colher, limpar: limpar, tickLiq: tick, resetLiq: resetLiq };
  };
})(this);
