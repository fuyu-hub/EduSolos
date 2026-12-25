// Ensaio 7, regras: agitar, mergulhar o densímetro, ler nas horas certas e medir a temperatura.
(function (root) {
  'use strict';
  root.EduSolosSedLeituras = function (x) {
    const { sc, an, hud, cb, S, IT, ST, SYS, SOIL, NORMA, num, issue, nota, regrab, CT } = x, pro = IT.pro, dn = IT.densi, DIM = sc.DIM, TL = NORMA.tempos, C = CT.curva(SOIL);
    function t() { return S.sed ? (S.h - S.sed.h0) * 60 : 0; }   // minutos desde que a proveta pousou, depois de agitada
    function hora(m) { return m < 1 ? num(m * 60, 0) + ' s' : m < 60 ? num(m, 0) + ' min' : num(m / 60, 0) + ' h'; }
    function relogio(m) { const s = Math.max(0, Math.round(m * 60)); return s < 3600 ? [Math.floor(s / 60), s % 60] : [Math.floor(s / 3600), Math.floor(s / 60) % 60]; }
    function dois(n) { return String(n).padStart(2, '0'); }
    // a próxima leitura é a primeira sem valor. O relógio espera por ela: ninguém perde leitura por demora ou por saltar o tempo
    function proxima() { for (let i = 0; i < TL.length; i++) if (!S.leit[i]) return i; return -1; }
    function dentro() { return !!dn.slot && dn.slot[0] === 'pro'; }
    function teto(i) { return TL[i] - (dentro() ? 0 : i < 3 ? 5 / 60 : 1 / 3); }   // sem o densímetro, para um pouco antes da hora
    function massaSeca() { return S.Mu / (1 + SOIL.WH) * S.pro.m; }
    function leituraReal(i) { return C.leitura({ M: massaSeca(), V: S.pro.vol, T: S.pro.T, t: t(), dentro: i < 3, grumo: S.grumo }); }

    // ================================================= o que se vê na proveta
    let ck = '';
    function mostraPro() {
      const p = S.pro, h = DIM.H1 * p.vol / 1000, min = S.sed ? t() : (S.h - p.h0) * 60, tem = p.m > 0 || p.suja, ag = S.agita > 0, k = [h.toFixed(2), tem, ag, min < 90 ? min.toFixed(1) : min.toFixed(0), S.grumo].join(); if (k === ck) return; ck = k; pro.ref.nivel(h);
      if (!tem) { pro.ref.turva(null); pro.ref.fundo(0); return; }
      const T = p.T || NORMA.sala, em = function (z) { return ag || min < 0.02 ? 1 : C.suspenso(CT.stokes(T, Math.max(0.05, z), min, C.Gs), S.grumo); };
      pro.ref.turva(function (z) { return 0.97 * (1 - Math.exp(-9 * em(z))); }); let s = 0; for (let i = 0; i < 12; i++) s += em(h * (i + 0.5) / 12) / 12; pro.ref.fundo(ag ? 0 : 3.1 * (1 - s) * Math.max(0, p.m));
    }
    function crono() { const v = relogio(t()), k = S.sed ? dois(v[0]) + ',' + dois(v[1]) : '00,00'; if (ST.crono.k !== k) { ST.crono.k = k; ST.crono.tex.userData.paint(k, true); } }

    // ================================================= agitar por 1 min, com a rolha
    function podeAgitar() { return S.pro.vol >= 997 && !S.sed && igualou() && !dentro(); }
    function agitaInicio() { S.agita = 1e-6; S.sed = null; S.leit = []; pro.ref.rolha.visible = true; mostraPro(); }
    function agita(dt) {
      S.agita += dt * NORMA.agita / 4; S.h += dt * NORMA.agita / 4 / 3600; mostraPro(); cb.onGauge({ t: num(Math.min(NORMA.agita, S.agita), 0) + ' s', label: 'Agitar por ' + NORMA.agita + ' s', k: S.agita / NORMA.agita }); return S.agita >= NORMA.agita;
    }
    function agitaFim() {
      const ok = S.agita >= NORMA.agita; S.agita = 0; cb.onGauge(null); pro.ref.rolha.visible = false;
      if (!ok) { S.pro.h0 = S.h; mostraPro(); hud.toast('A norma pede 1 min de agitação. Segure o clique até o fim.'); return; }
      S.sed = { h0: S.h, corre: false }; mostraPro(); cb.sound('beep'); hud.toast('Agitada. Pouse no lugar das leituras: o cronômetro começa quando ela parar.', 'ok');
    }

    // parou na bancada: começa a contar
    function pousou() { if (!S.sed || S.sed.corre) return; S.sed = { h0: S.h, corre: true }; S.logs.push('início da sedimentação.'); cb.sound('beep'); hud.toast('O cronômetro começou. Mergulhe o densímetro: a primeira leitura é aos 30 s.', 'ok'); }

    // ================================================= pôr e tirar a proveta do banho sem atravessar o vidro
    function poePro(k) {
      if (k === 'banho' && S.sed && S.leit.length < 3) return { label: 'Primeiro, as leituras até 2 min', msg: 'As leituras de 30 s, 1 min e 2 min se fazem na bancada, no lugar marcado. Depois a proveta volta ao banho.' };
      const s = ST[k].slots[0]; return { label: k === 'banho' ? 'Pôr no banho' : 'Pousar para as leituras', fit: [s.p, [0, 0, 0]], go: function () { s.it = pro; pro.slot = [k, 0]; const p = s.p, alto = k === 'banho' ? 43 : 5; an.arcGlide(pro, [p[0], p[1], p[2] + alto], [0, 0, 0], 0.5, function () { an.anim(k === 'banho' ? 0.6 : 0.2, function (u) { sc.setPos(pro, p[0], p[1], p[2] + alto * (1 - an.sm(u))); }, function () { cb.sound('put', 'proveta1000'); pousou(); }); }, 4); } };
    }
    // de volta à água limpa: entra por cima
    function guardaDensi(done) { const p = dn.home0; dn.slot = ['limpa', 0]; an.arcGlide(dn, [p[0], p[1], p[2] + 34], [0, 0, 0], 0.45, function () { an.anim(0.5, function (u) { sc.setPos(dn, p[0], p[1], p[2] + 34 * (1 - an.sm(u)) + 0.5 * Math.sin(u * 9) * (1 - u)); }, function () { cb.sound('gota'); if (done) done(); }); }, 4); }

    // ================================================= mergulhar o densímetro e ler
    const mergulha = SYS.mergulho({ an: an, sc: sc, onFocus: cb.onFocus, onGauge: cb.onGauge, toast: function (q, k) { hud.toast(q, k); }, sound: cb.sound, onEnd: function (h, dentro) { S.lendo = false; if (!dentro) { dn.slot = null; regrab(h); } } });
    function superficie() { return sc.posOf(pro)[2] + DIM.Y0 + DIM.H1 * S.pro.vol / 1000; }
    function flutua(L) { return superficie() - root.EduSolosModels.sedimentacao.queda(L) - DIM.BULBO / 2; }
    function vista() { const p = sc.posOf(pro), z = superficie(); return { label: 'Leitura do densímetro', eye: [p[0] + 9, p[1] + 34, z + 9], at: [p[0], p[1], z - 3] }; }
    function mergulhar(h) {
      const i = proxima(), falta = i < 0 ? 0 : TL[i] - t();
      if (!S.sed) return { label: 'Agite a proveta antes', msg: 'Complete a proveta, espere a temperatura igualar e agite por 1 min.' }; if (i < 0) return { label: 'As leituras acabaram' };
      if (falta > 1.01) return { label: 'Ainda é cedo', msg: 'O densímetro entra uns 20 s antes da leitura de ' + hora(TL[i]) + '. Passe o tempo (R).' };
      return { label: 'Mergulhar o densímetro', go: function () { pousou(); const p = sc.posOf(pro), bc = p[2] + DIM.TOPO + 1.5, L = leituraReal(i); dn.slot = ['pro', 0]; mergulha.open({ tool: h, em: [p[0], p[1]], boca: bc, flut: flutua(L), nivel: superficie(), focus: vista(), flutuou: function (a) { S.avisoTeto = -1; if (a > 3.5) issue('O densímetro foi solto fundo demais: balançou e agitou a suspensão.'); }, vive: vive }); } };
    }
    // com ele flutuando, o relógio corre até a hora da leitura
    function vive(dt) {
      if (S.lendo) return { t: 'Lendo', label: '' }; const i = proxima(); if (i < 0) return false; const f = TL[i] - t(); if (f > 1.01) return false;
      if (f > 1e-6) { S.h += Math.min(f / 60, dt * (f > 0.12 ? 9 : 4) / 3600); mergulha.nivela(flutua(leituraReal(i))); return { t: 'Leitura em ' + num(Math.max(0, f * 60), 0) + ' s', label: 'Não toque na proveta', k: 1 - Math.min(1, f) }; }
      const L = leituraReal(i), m = t(); S.lendo = true; mergulha.nivela(flutua(L)); const ant = S.leit.filter(Boolean).pop();
      cb.onRead({ haste: true, title: 'Leitura de ' + hora(TL[i]), value: L, ini: ant ? ant.L : 1.02, ajuda: !ant, desvio: ((i * 7) % 5 - 2) * 0.8, cor: sc.COR, ok: function (v) { S.lendo = false; S.leit[i] = { t: m, L: v, real: L, T: null }; nota('leitura de ' + hora(TL[i]) + ', ' + num(v, 4) + '.'); if (i === 2 || i > 2) hud.toast('Tire o densímetro devagar e guarde na água limpa.', 'info'); } });
      return { t: 'Lendo', label: '' };
    }
    function tapPro() { if (dn.slot && dn.slot[0] === 'pro' && S.sed) { const i = proxima(); if (i >= 0 && TL[i] - t() <= 1.01) { reabre(); return; } hud.toast('Tire o densímetro e guarde na água limpa.', 'info'); } }
    function reabre() { const p = sc.posOf(pro), L = leituraReal(proxima()); mergulha.open({ tool: dn, em: [p[0], p[1]], boca: flutua(L) + 1, flut: flutua(L), nivel: superficie(), focus: vista(), flutuou: function () {}, vive: vive }); mergulha.hold(true); }

    // ================================================= termômetro
    function faltaT() { for (let i = 2; i < S.leit.length; i++) if (S.leit[i] && S.leit[i].T == null) return i; return -1; }
    function medirT(h) {
      const i = faltaT(); if (!S.pro.m) return { label: 'Falta a amostra' }; if (dn.slot && dn.slot[0] === 'pro') return { label: 'Tire o densímetro antes' };
      return { label: 'Medir a temperatura', go: function () {
        const p = sc.posOf(pro), p0 = sc.posOf(h), q0 = h.g.quaternion.clone(), top = [p[0], p[1], p[2] + DIM.TOPO + 1.5], fim = superficie() - 7, col = h.g.getObjectByName('coluna'), T1 = Math.round(S.pro.T * 10) / 10, T0 = T1 - 2.6;
        const ler = function (v) { if (col) { const k = 0.55 + 0.45 * (v - T0) / (T1 - T0); col.scale.y = k; col.position.y = 2.2 + 4.4 * k; } cb.onGauge({ t: num(v, 1) + ' °C', label: 'Temperatura da suspensão' }); }; cb.onFocus(vista());
        an.seq([[0.5, function (u) { an.carry(h, p0, q0, top, 0, 0, an.sm(u), 3); }], [0.6, function (u) { sc.setPos(h, p[0], p[1], an.lerp(top[2], fim, an.sm(u))); }], [1.5, function (u) { ler(T0 + (T1 - T0) * (1 - Math.exp(-u * 5)) / (1 - Math.exp(-5))); }], [0.35, function () { ler(T1); }], [0.45, function (u) { sc.setPos(h, p[0], p[1], an.lerp(fim, top[2], an.sm(u))); }]], function () {
          cb.onGauge(null); cb.onFocus(null); regrab(h); if (i < 0) { hud.toast('Suspensão a ' + num(T1, 1) + ' °C.', 'info'); return; } S.leit[i].T = T1; if (i === 2) [0, 1].forEach(function (k) { if (S.leit[k]) S.leit[k].T = T1; }); nota('temperatura na leitura de ' + hora(TL[i]) + ', ' + num(T1, 1) + ' °C.'); confere();
        });
      } };
    }

    // ================================================= tempo
    function advance(dh) {
      if (S.sed) {
        if (!S.sed.corre) S.sed.h0 += dh;   // ainda na mão: o cronômetro não começou
        else { const i = proxima(); if (i >= 0) { const falta = Math.max(0, (teto(i) - t()) / 60); if (dh > falta) { dh = falta; if (S.avisoTeto !== i && !dentro()) { S.avisoTeto = i; hud.toast('O relógio espera. Mergulhe o densímetro para a leitura de ' + hora(TL[i]) + '.', 'info'); } } } }
      }
      S.h += dh; if (S.beq.solo && S.beq.sol && S.beq.mex >= 1) { const a = S.rep; S.rep += dh; if (a < NORMA.repouso - 1e-6 && S.rep >= NORMA.repouso - 1e-6) hud.toast('Completou ' + NORMA.repouso + ' h em repouso.', 'ok'); }
      if (S.pro.T != null) { const env = pro.slot && pro.slot[0] === 'banho' ? NORMA.banho : NORMA.sala, d0 = Math.abs(S.pro.T - env); S.pro.T = env + (S.pro.T - env) * Math.exp(-dh / 0.32); if (env === NORMA.banho && Math.abs(S.pro.T - env) <= 0.3 && S.pro.vol >= 997 && !S.igual) { S.igual = true; if (!S.sed && d0 > 0.3) hud.toast('A suspensão chegou à temperatura do banho.', 'ok'); } }
      mostraPro();
    }
    // depois de igualar, tirar do banho para agitar não desfaz: só se ela ficar muito tempo fora
    function igualou() { if (S.igual && Math.abs(S.pro.T - NORMA.banho) > 1.2) S.igual = false; return S.igual; }
    // nos primeiros minutos o relógio anda como o de verdade; depois acelera aos poucos
    function rate(r) { if (S.agita > 0) return 0; if (!S.sed) return S.igual ? 4 / 3600 : r; const m = t(); return (m < 6 ? 1 : m < 40 ? 4 : 20) / 3600; }
    function timeSugs() {
      const o = []; if (S.beq.solo && S.beq.mex >= 1 && S.rep < NORMA.repouso) o.push(['Até completar ' + NORMA.repouso + ' h de repouso', NORMA.repouso - S.rep + 0.01]);
      if (!S.sed && pro.slot && pro.slot[0] === 'banho' && S.pro.vol >= 997 && !igualou()) o.push(['Até a temperatura igualar', 0.32 * Math.log(Math.abs(S.pro.T - NORMA.banho) / 0.25) + 0.01]);
      if (S.sed) { const i = proxima(), f = i < 0 ? 0 : TL[i] - t() - 1 / 3; if (i > 2 && f > 0.02) o.push(['Até 20 s antes da leitura de ' + hora(TL[i]), f / 60]); } return o;
    }
    // o salto entre leituras se vê: a água clareia de cima para baixo
    function lapse(dh) { if (!S.sed || dh < 0.03 || S.agita) return null; const p = sc.posOf(pro); return { secs: Math.min(3.4, 1.4 + dh * 0.25), focus: { label: 'Os grãos descem', eye: [p[0] + 16, p[1] + 62, p[2] + 38], at: [p[0], p[1], p[2] + 22] } }; }

    // ================================================= resultados
    function resultados() {
      const l = []; if (S.Mu == null) return { C: C, pts: l, Ms: null }; const Ms = S.Mu / (1 + SOIL.WH); let T = null;
      S.leit.forEach(function (r, i) { if (!r) return; T = r.T != null ? r.T : T != null ? T : NORMA.banho; l.push(Object.assign({ i: i, t: r.t, L: r.L, T: T, medida: r.T != null }, C.ponto({ L: r.L, T: T, t: r.t, dentro: i < 3, Ms: Ms }))); });
      return { C: C, pts: l, Ms: Ms };
    }
    function confere() {
      const n = TL.length - 1; if (S.done || !S.leit[n] || S.leit[n].T == null) return;
      if (S.leit.some(function (r, i) { return r && i > 1 && r.T == null; })) issue('Faltou medir a temperatura em alguma leitura: a conta usou a anterior.');
      const mal = S.leit.filter(function (r) { return r && Math.abs(r.L - r.real) > 0.0011; }).length; if (mal) issue(mal + (mal === 1 ? ' leitura ficou' : ' leituras ficaram') + ' longe do topo do menisco.'); S.done = true; cb.onCad(); cb.onDone();
    }
    return { t: t, hora: hora, relogio: relogio, proxima: proxima, pousou: pousou, mostraPro: mostraPro, podeAgitar: podeAgitar, agitaInicio: agitaInicio, agita: agita, agitaFim: agitaFim, poePro: poePro, guardaDensi: guardaDensi, mergulha: mergulha, mergulhar: mergulhar, tapPro: tapPro, faltaT: faltaT, medirT: medirT, advance: advance, igualou: igualou, rate: rate, timeSugs: timeSugs, lapse: lapse, resultados: resultados, leituraReal: leituraReal, tickLei: function () { crono(); if (S.sed) mostraPro(); }, resetLei: function () { ck = ''; ST.crono.k = null; } };
  };
})(this);
