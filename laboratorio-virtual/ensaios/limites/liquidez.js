// Ensaio 5, regras: preparar a pasta e o limite de liquidez (NBR 6459:2025).
// Água e espátula servem às duas porções (LL e LP). A concha fica presa ao aparelho: a pasta vai até ela na espátula.
(function (root) {
  'use strict';
  root.EduSolosLimLiquidez = function (x) {
    const { sc, an, hud, cb, S, IT, ST, SYS, SOIL, LL, LP, WH, EXPO, num, issue, nota, regrab, aviso } = x;
    const LIM = root.EduSolosModels.limites, APS = ['casM', 'casE'], esp = IT.esp;
    const CHEIO = { LL: 200, LP: 60 }, GAMA = 1.9;   // g de solo seco em cada porção e g/cm³ da pasta (exemplos)

    // golpes para fechar a ranhura com umidade w. Expoente do método de um ponto do DNER-ME 122/94, só para simular
    function golpes(w) { return 25 * Math.pow(LL / w, 1 / EXPO); }
    function wDe(n) { return LL * Math.pow(25 / n, EXPO); }
    function w(l) { const p = S.porc[l]; return p.ms > 1 ? p.mw / p.ms : WH; }
    function vazia(l) { return S.porc[l].ms < 1; }
    function pontos() { return sc.CAPS.filter(function (c) { return c.de === 'LL'; }).length; }
    // golpes que cada ponto pede, do mais seco ao mais molhado: cada um tem a sua água, e dois pontos não saem juntos
    const PEDE = [35, 30, 25, 20, 16];
    function alvo() { return PEDE[Math.min(PEDE.length - 1, pontos())]; }
    // no ponto de uso a pasta já está bem escura. A do LP clareia à vista conforme seca
    function cor(u, l) { return l === 'LP' ? (u < LP * 0.95 ? 0.4 * (u - WH) / (LP * 0.95 - WH) : 0.4 + 0.6 * (u - LP * 0.95) / (LP * 0.23)) : (u - WH) / (wDe(38) - WH); }
    // ms, mw: solo seco e água (g); sup: água ainda por cima do solo; posta: água desde a última mistura;
    // usada: esta umidade já deu um ponto, e o próximo pede mais água
    function nova(l) { return { ms: CHEIO[l], mw: CHEIO[l] * WH, sup: 0, posta: 0, mexido: false, primeira: true, usada: false }; }
    // a água fica por cima e entra aos poucos; o solo escurece com a que já entrou
    function mostraPorc(l) {
      const st = ST['porc' + l[1]], p = S.porc[l], area = 78 * st.k * st.k;
      st.nivel(p.ms / (CHEIO[l] * 1.15), Math.min(1.1, p.sup / area * 2.6 / st.k)); if (p.ms > 1) sc.pinta(st.mat, cor((p.mw - p.sup) / p.ms, l));
    }
    function agua(l) { const p = S.porc[l]; return Math.max(0, p.mw - p.ms * WH); }

    // como a pasta está: { t, k, z, serve }. No LL o alvo é o próximo ponto; no LP, moldar sem grudar
    function estado(l) {
      if (vazia(l)) return { t: 'Vazia', k: 0, z: '', serve: false };
      const a = w(l), n = golpes(a), base = a < WH + 0.015 ? 'Solo seco' : a < LP * 0.9 ? 'Úmido, ainda solto' : null;
      if (l === 'LP') {
        const r = a / LP;
        return { t: base || (r < 1 ? 'Seca demais: junte água' : r <= 1.24 ? (r > 1.12 ? 'No ponto: ainda úmida, pede mais roladas' : 'No ponto: já perto do limite, quebra logo') : 'Mole: gruda na mão'), k: Math.min(1, (a - WH) / (1.1 * LP - WH)), z: r < 1 ? '' : r <= 1.24 ? 'ok' : 'alto', serve: r >= 1 && r <= 1.24 };
      }
      // só o primeiro ponto não pode passar: sem um acima de 30 golpes, a faixa da norma não fecha
      const q = alvo(), cedo = pontos() ? 14 : 30, usada = S.porc.LL.usada;
      return { t: base || (n > 60 ? 'Pasta firme' : n > 12 ? 'Pasta para uns ' + Math.round(n) + ' golpes' : 'Mole demais'), k: Math.max(0, Math.min(1, (a - WH) / (wDe(q) - WH))), z: n < cedo ? 'alto' : usada || n > q + 0.6 ? '' : 'ok', serve: !usada && n <= q + 3 && n >= cedo };
    }
    function mostrador(l) { const e = estado(l), p = S.porc[l]; return { t: num(agua(l), 0) + ' mL de água', label: e.t + (p.posta > 0 ? '; falta espatular' : ''), k: e.k, z: e.z }; }

    // ================================================= água
    const pourer = SYS.pourer({ an: an, sc: sc, sound: cb.sound, toast: aviso, onFocus: cb.onFocus, onGauge: cb.onGauge, onEnd: regrab });
    function molhar(h, l) {
      if (vazia(l)) return { label: 'A cápsula está vazia', msg: 'Com a concha, ponha solo seco da bacia antes.' };
      if (l === 'LL' ? golpes(w(l)) < 13 : estado(l).z === 'alto') return { label: 'Já tem água demais', msg: 'Esta pasta passou do ponto. Clique na lixeira para descartar.' };
      if (l === 'LP' ? estado(l).z === 'ok' && w(l) > LP * 1.16 : !S.porc.LL.usada && w(l) >= wDe(alvo() + 0.5)) return { label: 'Já tem a água deste ponto', msg: 'Agora misture com a espátula.' };
      return { label: 'Juntar água', go: function () {
        const st = ST['porc' + l[1]], p = S.porc[l], a = [st.anchor[0], st.anchor[1], sc.Z + 3 * st.k], perto = l === 'LL' ? 3 : 2;
        function falta() { return Math.max(0, (l === 'LL' ? wDe(alvo()) : LP * 1.18) * p.ms - p.mw); }
        const a0 = agua(l), total = falta(), pede = l === 'LL' ? 'Para uns ' + alvo() + ' golpes' : 'Até moldar sem grudar';
        pourer.open({ tool: h, at: a, tilt: 0.42, reach: l === 'LL' ? 19 : 15, lift: sc.Z + 0.6 - a[2], view: [40, 18, 42], snd: 'agua',
          // a água do ponto é medida: chega ao total e para sozinha
          rate: function () { const u = Math.min(1, falta() / perto); return 0.8 + 9 * u * u; }, max: a0 + total, min: a0 + total,
          level: function () { return agua(l); }, add: function (v) { p.mw += v; p.sup += v; p.posta += v; p.mexido = false; if (l === 'LL' && falta() < 0.05 * perto) p.usada = false; mostraPorc(l); },
          flow: function (from, to) { an.pourStream(from, to, 0.5, { color: '#bce4ff', radius: 0.26, opacity: 0.66, arc: 1.2 }); },
          gauge: function (v) { return SYS.dose(v - a0, total, 1e9, num(v - a0, 0) + ' de ' + num(total, 0) + ' mL', pede); },
          ok: function () { if (l === 'LL') p.usada = false; hud.toast('Água no ponto. Com a espátula, clique na cápsula para misturar.', 'ok'); },
          msg: { start: 'Segure o clique para juntar a água deste ponto.', below: 'Ainda falta água. Segure o clique de novo.', over: 'Água no ponto.' } });
      } };
    }
    // pasta que passou do ponto: vai para a lixeira, e a cápsula volta vazia. O solo seco vem da bacia, na concha
    function passada() { return ['LL', 'LP'].filter(function (l) { return estado(l).z === 'alto'; })[0]; }
    function descartar(l) {
      const st = ST['porc' + l[1]], c = st.anchor, b = ST.lixo.anchor, g = st.g, P = function (u, a, q, h) { g.position.set(an.lerp(a[0], q[0], u), an.lerp(a[2], q[2], u) + h * Math.sin(Math.PI * u), an.lerp(a[1], q[1], u)); };
      const casa = [c[0], c[1], sc.Z], sobre = [b[0] + 11 * st.k, b[1], sc.Z + 8], dur = l === 'LL' ? 0.7 : 1.1;
      an.seq([[dur, function (u) { P(an.sm(u), casa, sobre, 14); }], [0.45, function (u) { g.rotation.z = 2.3 * an.sm(u); if (u > 0.6 && !S.porc[l].fora) { S.porc[l].fora = true; st.nivel(0, 0); cb.sound('solo'); } }],
        [0.35, function (u) { g.rotation.z = 2.3 * (1 - an.sm(u)); }], [dur, function (u) { if (S.porc[l].fora) { S.porc[l] = Object.assign(nova(l), { ms: 0, mw: 0 }); mostraPorc(l); } P(an.sm(u), sobre, casa, 14); }]],
        function () { g.rotation.z = 0; P(1, casa, casa, 0); cb.sound('put', 'porcelana'); hud.toast('Cápsula vazia. Com a concha, ponha solo seco da bacia.', 'info'); });
    }
    function pegaSeco(h) { const a = ST.bacia.anchor; return { label: 'Pegar solo seco', go: function () { an.scoopFrom(h, [a[0], a[1], a[2] - 1], { lot: SOIL.id, mid: function () { h.load = SYS.CONCHA; h.show(); cb.sound('solo'); }, done: function () { regrab(h); } }); } }; }
    function poeSeco(h, l) {
      const st = ST['porc' + l[1]], a = st.anchor;
      return { label: 'Pôr solo seco', go: function () { an.pourTo(h, [a[0], a[1], a[2] - 1], { lot: SOIL.id, dur: 0.7, mid: function () { S.porc[l] = nova(l); mostraPorc(l); h.load = 0; h.show(); cb.sound('solo'); }, done: function () { hud.toast('Cápsula do ' + l + ' com solo seco. Junte água com a pisseta.', 'info'); regrab(h); } }); } };
    }
    function devolveSeco(h) { const a = ST.bacia.anchor; return { label: 'Devolver o solo à bacia', go: function () { an.pourTo(h, [a[0], a[1], a[2] - 1], { lot: SOIL.id, dur: 0.6, mid: function () { h.load = 0; h.show(); cb.sound('solo'); }, done: function () { regrab(h); } }); } }; }

    // ================================================= mistura: a pessoa manda e assiste
    const esp_ = SYS.spatula({ T: sc.T, an: an, sc: sc, tool: esp, alvos: { porcL: { t: 0.66, y: 3.3, r0: 1.6, r1: 5.2 }, porcP: { t: 0.66, y: 1.9, r0: 1.0, r1: 2.8 } } });
    const mexer = SYS.assistir({ onFocus: cb.onFocus, onGauge: cb.onGauge });
    function misturar(l) {
      const id = 'porc' + l[1], a = ST[id].anchor, p = S.porc[l], min = p.primeira ? 20 : 3;
      return { label: 'Misturar com a espátula (' + min + ' min)', go: function () {
        esp_.poe(id, function () {
          const sup0 = p.sup, h0 = S.h; cb.sound('rub', 'pasta'); esp_.mexe(id);
          mexer.open({ focus: { label: 'Misturando', eye: [a[0] - 4, a[1] + 30, a[2] + 32], at: [a[0], a[1], a[2] - 2] }, dur: p.primeira ? 2.6 : 1.4,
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
      if (p.usada) return { label: 'Junte água antes', msg: 'Esta umidade já deu um ponto. Junte água com a pisseta para o próximo, de uns ' + alvo() + ' golpes.' };
      if (n > 70 || n < 13) return { label: n > 70 ? 'Pasta seca demais' : 'Pasta mole demais', msg: n > 70 ? 'Junte água à cápsula do LL antes.' : 'Passou do ponto. Clique na lixeira para descartar.' };
      return { label: 'Pegar uma porção de pasta', go: function () {
        const a = ST.porcL.anchor;
        mergulha([a[0], a[1], sc.Z + 5], function () { const c = { de: 'pasta', w: w('LL'), vol: 1.3 * 16.7 }, m = Math.min(p.ms * 0.9, massaSeca(c.vol, c.w)); p.mw -= m * c.w; p.ms -= m; mostraPorc('LL'); carrega(c); cb.sound('pasta'); }, function () { regrab(esp); });
      } };
    }
    function devolver() { return { label: 'Devolver à cápsula do LL', go: function () { const a = ST.porcL.anchor; mergulha([a[0], a[1], sc.Z + 5], function () { volta(esp.carga); carrega(null); cb.sound('pasta'); }, function () { regrab(esp); }); } }; }
    // ================================================= pasta na concha e ranhura
    const mostra = SYS.assistir({ onFocus: cb.onFocus, onGauge: cb.onGauge });
    const surf = SYS.surface({ T: sc.T, an: an, sc: sc, sound: cb.sound, toast: aviso, onFocus: cb.onFocus, onGauge: cb.onGauge, onEnd: fimSurf });
    let obra = null;
    function pintaConcha(st) { if (st.sol) sc.pinta(st.mat, cor(st.sol.w)); }
    function vista(st, label) { const C = st.centro; return { label: label, eye: [C[0] + 2, C[1] + 23, C[2] + 30], at: [C[0], C[1], C[2] + 2] }; }
    // a espátula larga a porção, alisa em idas e voltas e leva embora o que passou de 10 mm
    function espalhar(id) {
      const st = ST[id], con = st.con, C = st.centro, SOBRA = 0.3 * 16.7;
      return { label: 'Pôr a pasta na concha', go: function () {
        const c = esp.carga, y = -0.75, inc = 0.66, dir = [Math.cos(inc) * Math.cos(y), -Math.cos(inc) * Math.sin(y), Math.sin(inc)], de = new sc.T.Vector3(), q0 = new sc.T.Quaternion(), q1 = new sc.T.Quaternion().setFromEuler(new sc.T.Euler(0, y, inc));   // o cabo sai para a direita da pessoa
        mergulha([C[0], C[1], C[2] + 4], function () {
          st.sol = { w: c.w, corte: new Float32Array(LIM.BINS), passo: 0, n: 0, p: 0, real: golpes(c.w) * (1 + (S.rnd() * 2 - 1) * 0.03), fim: false, colhido: false, vs: [] };
          con.set({ corte: st.sol.corte, p: 0 }); con.monte(c.vol / 16.7); pintaConcha(st); carrega(null); cb.sound('pasta');
        }, function () {
          de.copy(esp.g.position); q0.copy(esp.g.quaternion); cb.sound('rub', 'pasta');
          mostra.open({ focus: vista(st, 'Espalhando a pasta'), dur: 2.4,
            step: function (u) {
              // chega (até 0,12), quatro passadas cada vez mais rentes, e sai levando a sobra (depois de 0,9)
              const a = Math.max(0, Math.min(1, (u - 0.12) / 0.78)), e = an.sm(Math.min(1, u / 0.12)), s = u > 0.9 ? (u - 0.9) / 0.1 : 0, f = a * 4 * Math.PI, dx = -Math.cos(f) * 2.4, dz = Math.sin(f * 0.5) * 1.3;
              con.alisa(an.sm(a)); if (a > 0.6) naEsp(SOBRA * (a - 0.6) / 0.4, st.sol.w);
              const p = [C[0] + dx, C[2] + con.topo(dx, dz) + 5 * s, C[1] + dz];
              esp.g.position.set(an.lerp(de.x, p[0] + 6.4 * dir[0], e), an.lerp(de.y, p[1] + 6.4 * dir[2], e), an.lerp(de.z, p[2] + 6.4 * dir[1], e)); esp.g.quaternion.copy(q0).slerp(q1, e);
            },
            gauge: function (u) { return { t: u < 0.6 ? 'Espalhando' : 'Tirando o excesso', label: '10 mm no centro', k: u, z: u > 0.97 ? 'ok' : '' }; },
            fim: function () {
              const a = ST.porcL.anchor; cb.sound('stop'); con.set({ t: 1 });
              mergulha([a[0], a[1], sc.Z + 5], function () { volta({ vol: SOBRA, w: st.sol.w }); carrega(null); }, function () { regrab(esp); hud.toast('Concha pronta. Com o cinzel, clique no aparelho.', 'ok'); });   // a sobra volta à cápsula
            } });
        });
      } };
    }
    function cavar(st, z) { const s = st.sol, B = LIM.BINS, r = st.con.raioSolo(); for (let i = 0; i < B; i++) if ((i / (B - 1) * 2 - 1) * r <= z) s.corte[i] = 1; st.con.set({ corte: s.corte }); }
    function aberta(s) { return s.passo >= 1; }
    // o cinzel entra junto do pino e vem puxado até a pessoa, uma vez só
    function ranhura(id) {
      const st = ST[id], con = st.con, s = st.sol, C = st.centro;
      return { label: 'Abrir a ranhura', go: function () {
        const r = con.raioSolo(); let z = -r + s.passo * 2 * r, alto = 2.6; obra = { id: id, fecha: false };
        surf.open({ tool: IT.cinzel, center: C, R: r * 1.5, focus: vista(st, 'Segure o clique e puxe o cinzel para você'), snd: 'rub', sndA: 'pasta', height: function () { return 0; },
          pose: function (h, p, on, dt) { alto += ((on ? 0 : s.passo > 0 ? 0.4 : 2.6) - alto) * (dt ? Math.min(1, dt * 12) : 1); const e = con.encosta(z, h.raio); h.em([C[0], C[1] + e[0], C[2] + e[1] + alto], 0.45); },
          act: function (a, b, vx, vz, dt) { if (b <= z || alto > 0.5) return; z = Math.min(r, z + Math.min(b - z, dt * 9)); s.passo = (z + r) / (2 * r); if (s.passo > 0.985) { s.passo = 1; obra.fecha = true; } cavar(st, s.passo === 1 ? 99 : z); },
          gauge: function () { return s.passo >= 1 ? { t: 'Ranhura aberta', label: '', k: 1, z: 'ok' } : { t: 'Puxe para baixo', label: 'Uma passada só, do fundo até a frente', k: s.passo, z: '' }; },
          msg: { start: 'Segure o clique e puxe o mouse para baixo, até a frente da concha.' } });
      } };
    }
    function fimSurf(h) {
      const o = obra; obra = null;
      if (o && ST[o.id].sol && aberta(ST[o.id].sol)) hud.toast('Ranhura aberta. Com a mão vazia, clique no aparelho para golpear.', 'ok');
      regrab(h);
    }

    // ================================================= golpes: na mão, a pessoa cuida da cadência; no elétrico, o clique liga e desliga
    const ritmo = SYS.ritmo({ onFocus: cb.onFocus, onGauge: cb.onGauge, toast: aviso });
    function golpear(id) {
      const st = ST[id], A = sc.APAR[id], s = st.sol, con = st.con;
      if (!s) { hud.toast('A concha está vazia. Traga a pasta com a espátula.'); return; }
      if (!aberta(s)) { hud.toast('Abra a ranhura com o cinzel antes de golpear.'); return; }
      if (s.estourou) { hud.toast(s.estourou === 'seca' ? 'Pasta seca demais (passou de 60 golpes). Limpe a concha com a espátula e junte água.' : 'Golpes em excesso depois de fechar em 13 mm. Limpe a concha com a espátula e repita.'); return; }
      if (s.fim) { hud.toast(s.colhido ? 'Limpe a concha com a espátula.' : 'A ranhura já fechou com ' + s.N + ' golpes. Tire solo de junto dela com a espátula.', 'info'); return; }
      const a = st.anchor; let ult = 0, ng = 0;
      function mm() { return con.comprimento(s.p) * 10; }
      ritmo.open({ auto: st.motor ? 2 : 0, max: 2, focus: { label: st.motor ? 'Clique para ligar e desligar' : 'Segure o clique para girar a manivela', eye: [a[0] + 7, a[1] + 37, sc.Z + 40], at: [a[0], a[1] + 3, sc.Z + 8] },
        onLiga: function (on) { A.luz(on); cb.sound('chave'); cb.sound(on ? 'liga' : 'desliga', 'motor'); },
        gira: function (n, v) {
          ng = n; A.golpe(n);
          for (; ult < Math.floor(n + 0.13); ult++) {   // o golpe é quando a concha bate, não quando a volta fecha
            s.n++; s.vs.push(v); s.p += (v < 1.5 ? 0.92 : v > 2.6 ? 1.1 : 1) / s.real; con.set({ p: s.p }); A.conta(s.n); cb.sound('golpe');
            const L = mm();
            if (s.n === 55 && L < 13) hud.toast('Muitos golpes e a ranhura não fecha: a pasta está seca. Saia, limpe a concha e junte água.');
            if (s.n >= 60 && L < 13) { s.estourou = 'seca'; ritmo.close(); return; }
            if (L >= 13 && s.n >= Math.max(45, Math.ceil(s.real * 1.6))) { s.estourou = 'excesso'; ritmo.close(); return; }
          }
        },
        gauge: function (v, on) {
          const L = mm(), fechou = L >= 13, bom = Math.abs(v - 2) <= 0.3, g = { t: s.n + (s.n === 1 ? ' golpe' : ' golpes') + (!fechou && L > 0.5 ? ' · fechou ' + num(L, 0) + ' mm de 13' : ''), label: fechou ? 'Fechou em 13 mm' : st.motor ? (on ? 'Duas voltas por segundo' : 'Desligado') : v > 1.8 ? 'Duas voltas por segundo, como pede a norma' : 'Segure o clique para girar', k: Math.min(1, v / 2), z: st.motor ? '' : bom ? 'ok' : v > 2.3 ? 'alto' : '' };
          if (st.motor) g.k = Math.min(1, s.p);
          if (fechou) { g.z = 'ok'; g.pronto = st.motor && on ? 'A ranhura fechou em 13 mm. Desligue.' : 'A ranhura fechou em 13 mm. Pare de golpear.'; }
          return g;
        },
        onClose: function () {
          const n1 = Math.round(ng); A.luz(false); an.anim(0.16, function (u) { A.golpe(an.lerp(ng, n1, u)); }, function () { A.golpe(0); });
          if (s.estourou === 'seca') { hud.toast('Passou de 60 golpes sem fechar 13 mm: pasta seca demais. Limpe a concha com a espátula e junte água.'); return; }
          if (s.estourou === 'excesso') { hud.toast('Passou demais depois de fechar em 13 mm. Limpe a concha com a espátula e repita este ponto.'); return; }
          if (mm() < 12) { if (s.n) hud.toast('A ranhura ainda não fechou em 13 mm. Clique no aparelho para continuar.', 'info'); return; }
          s.fim = true; s.N = s.n;
          const md = s.vs.reduce(function (q, v) { return q + v; }, 0) / s.vs.length;
          if (!st.motor && Math.abs(md - 2) > 0.45) issue('Num dos pontos, a manivela girou a ' + num(md, 1) + ' voltas por segundo; a norma pede duas.');
          if (s.n > s.real * 1.15) issue('Num dos pontos, os golpes continuaram depois de a ranhura fechar em 13 mm: o número saiu maior.');
          nota('ranhura fechada com ' + s.N + ' golpes, no aparelho ' + (st.motor ? 'elétrico' : 'manual') + '.');
        },
        msg: { start: st.motor ? 'Clique para ligar. Desligue quando a ranhura fechar em 13 mm.' : 'Segure o clique para girar a manivela, a duas voltas por segundo.' } });
    }
    // solo de junto das bordas que se uniram, para a umidade; depois, o resto sai da concha
    function colher(id) {
      const st = ST[id], s = st.sol, C = st.centro;
      return { label: 'Tirar solo de junto da ranhura', go: function () { mergulha([C[0], C[1], C[2] + 4], function () { s.colhido = true; S.porc.LL.usada = true; carrega({ de: 'LL', w: s.w, N: s.N, vol: 7 }); cb.sound('pasta'); }, function () { regrab(esp); }); } };
    }
    function limpar(id) {
      const st = ST[id], s = st.sol, C = st.centro;
      return { label: 'Devolver o resto e limpar', go: function () {
        const a = ST.porcL.anchor, resto = { de: 'resto', w: s.w, vol: s.colhido ? 9.7 : 16.7 };
        mergulha([C[0], C[1], C[2] + 4], function () { carrega(resto); st.sol = null; st.con.set({ t: 0, p: 0 }); sc.APAR[id].conta(0); cb.sound('pano'); }, function () {
          mergulha([a[0], a[1], sc.Z + 5], function () { volta(resto); carrega(null); cb.sound('pasta'); }, function () { regrab(esp); if (S.porc.LL.usada && pontos() < 5) hud.toast('Agora junte água com a pisseta: o próximo ponto pede uns ' + alvo() + ' golpes.', 'info'); });
        });
      } };
    }

    function tick(dt) {
      esp_.tick(dt);
      ['LL', 'LP'].forEach(function (l) { const p = S.porc[l], piso = p.posta * 0.35; if (p.sup > piso + 0.01 && !mexer.active()) { p.sup = Math.max(piso, p.sup - Math.max(0.4, p.sup * 0.22) * dt); mostraPorc(l); } });
      if (obra && obra.fecha) surf.close();
    }
    function resetLiq() {
      if (esp.inC) esp_.tira(); obra = null; carrega(null); IT.concha.load = 0; IT.concha.show();
      APS.forEach(function (k) { const st = ST[k], A = sc.APAR[k]; st.sol = null; st.con.set({ t: 0, p: 0, corte: new Float32Array(LIM.BINS) }); A.conta(0); A.luz(false); A.golpe(0); });
      ['LL', 'LP'].forEach(function (l) { const st = ST['porc' + l[1]]; st.g.rotation.z = 0; st.g.position.set(st.anchor[0], sc.Z, st.anchor[1]); mostraPorc(l); });
    }

    return { APS: APS, golpes: golpes, wDe: wDe, w: w, nova: nova, alvo: alvo, cor: cor, pontos: pontos, estado: estado, mostrador: mostrador, mostraPorc: mostraPorc, vazia: vazia, passada: passada, descartar: descartar, pegaSeco: pegaSeco, poeSeco: poeSeco, devolveSeco: devolveSeco, pourer: pourer, mexer: mexer, mostra: mostra, surf: surf, ritmo: ritmo, esp: esp_, carrega: carrega,
      molhar: molhar, misturar: misturar, pegar: pegar, devolver: devolver, espalhar: espalhar, ranhura: ranhura, aberta: aberta, golpear: golpear, colher: colher, limpar: limpar, tickLiq: tick, resetLiq: resetLiq };
  };
})(this);
