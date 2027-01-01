// Motor dos ensaios do EduSolos: umidade em cápsulas, igual em todo ensaio que seca amostras numa bandeja.
//   scene(L, o)   a bandeja de cápsulas na bancada e, na bancada da frente, a estufa e o dessecador
//                 o = { x, y, cols, filas, taras (g), mat() material do solo úmido, aqui: true se o ensaio já fica na bancada da frente,
//                 des: lugar do dessecador ao longo dela }
//   rules(x, o)   pesar úmida, estufa, dessecador e pesar seca. x traz { sc, an, hud, cb, S, IT, ST, SYS, WH, num, issue, nota, regrab }
//                 o = { m (g por cápsula), wMax (umidade da cor mais escura), solta(peça, é espátula), depos(cápsula, d), confere(cápsula) }
//   hooks(sh)     mira e pegada para a casca: inside, redirect, sendHome
// S guarda estSP, estT, estH e estOk; a cena precisa de pinta(material, 0 a 1), CAPS, GIRO e estufa.
(function (root) {
  'use strict';
  function scene(L, o) {
    const T = L.T, MT = L.MT, M = L.M, P = L.P, K = L.K, Z = L.Z, SYS = root.EduSolosSystems, LIM = root.EduSolosModels.limites, REC = root.EduSolosModels.recipientes, d = { T: T, M: M, MT: MT, K: K, lathe: P.lathe }, CAPS = [], hw = (o.cols * 6.95 + 0.85) / 2 + 2.2;
    const bdG = L.grp(L.root3, o.x, o.y, Z), bd = LIM.bandejaCapsulas(d, bdG, { cols: o.cols, filas: o.filas });
    L.item('band', 'band_cap', bdG, { name: 'Bandeja de cápsulas', lip: 4, hw: hw + 1, luva: hw - 0.4, luvaY: 1.6, home0: [o.x, o.y, Z], vagas: bd.vagas, snd: 'bandeja' });
    o.taras.forEach(function (tara, i) {
      const v = bd.vagas[i], p = [o.x + v[0], o.y + v[1], Z + v[2]], g = L.grp(L.root3, p[0], p[1], p[2]), m = o.mat(), s = REC.capsulaNumerada({ T: T, M: M, MT: MT, lathe: P.lathe }, g, { label: 'C-' + (i + 1), soilMat: m }).soil;
      CAPS.push(L.item('cap' + (i + 1), 'capsula', g, { name: 'Cápsula C-' + (i + 1), n: i + 1, vaga: i, tare: tara, lip: 3.85, hw: 3.4, home0: p, soilMesh: s, mat: m }));
    });
    // bancada da frente: estufa e dessecador, ao longo da outra parede
    const FR = o.aqui ? SYS.lugar({ x: 0, y: 0, giro: 0 }) : SYS.FRENTE, estufa = root.EduSolosOven.scene(L, { x: 394, accepts: 'band_cap', vagas: [[417, 23, Z + 16.4]], em: FR });
    const DX = o.des || 352, desP = FR.ponto([DX, 18, Z]), desG = L.grp(L.root3, desP[0], desP[1], Z), des = LIM.dessecadorGabinete(d, desG); desG.rotation.y = FR.giro;
    L.station('des', desG, [[desP[0], desP[1], Z + des.piso]], { name: 'Dessecador', accepts: 'band_cap', porta: des.porta, k: 0, open: false, anchor: [desP[0], desP[1], Z + 20], info: 'Dessecador de gabinete com sílica. A porta abre sozinha; a bandeja esfria em cerca de 30 min.' });
    return { CAPS: CAPS, estufa: estufa, GIRO: FR.giro, SPOT: o.aqui ? { n: 'Estufa e dessecador', x: 390, y: 150, yaw: 0, pitch: -0.36 } : { n: 'Estufa e dessecador', x: 150, y: 470, yaw: Math.PI / 2, pitch: -0.36 }, DROP: { z: Z, x0: 6, x1: 86, y0: 414, y1: 856 }, FOC: { est: estufa.foco, des: { eye: FR.ponto([DX, 84, Z + 30]), at: FR.ponto([DX, 20, Z + 8]) } } };
  }

  // de uma cápsula para outra a umidade nunca sai igual: fração da umidade, para mais ou para menos
  const VARIA = [-0.012, 0.009, 0.004, -0.007, 0.011, -0.004, 0.007, -0.01, 0.003, 0.008, -0.006, 0.012];
  function rules(x, o) {
    const { sc, an, hud, cb, S, IT, ST, SYS, WH, num, issue, nota, regrab } = x;
    const CAPS = sc.CAPS, band = IT.band;
    const forno = root.EduSolosOven.rules({ an: an, sc: sc, S: S, toast: function (t) { hud.toast(t); } });

    // ---- cápsulas na bandeja: ficam na vaga delas e vão junto com ela (com)
    const lugar = SYS.vagas({ T: sc.T, an: an, sc: sc, base: band, itens: CAPS, som: function () { cb.sound('put', 'capsula'); } }), vaga = lugar.onde, segue = lugar.tick, guardaCap = lugar.guarda;
    function mostraCap(c) { const m = c.de ? c.ms + c.mw : 0; c.soilMesh.visible = m > 0.3; c.soilMesh.scale.y = Math.max(0.15, m / o.m * 1.5); if (c.de) sc.pinta(c.mat, (c.mw / c.ms - WH) / (o.wMax - WH)); }
    function livre() { return CAPS.filter(function (c) { return !c.de && c.com === band; })[0]; }
    function usadas() { return CAPS.filter(function (c) { return c.de; }); }

    // solo da espátula, ou o que está na mão, para a próxima cápsula vazia. d = { de: o ponto, w, N }
    function depositar(h, d) {
      const c = livre();
      if (band.slot) return { label: 'Traga a bandeja antes', msg: 'Ponha a bandeja de cápsulas na bancada antes.' };
      if (!c) return { label: 'Sem cápsula vazia', msg: 'As cápsulas já estão todas em uso.' };
      return { label: 'Pôr na cápsula C-' + c.n, go: function () {
        const p = vaga(c), p0 = sc.posOf(h), q0 = h.g.quaternion.clone(), esp = h.kind === 'esp', y = an.yawTo(p0, p) + Math.PI, em = esp ? [p[0] + 6.6 * Math.cos(y), p[1] - 6.6 * Math.sin(y), p[2] + 5.5] : [p[0], p[1], p[2] + 4.5];
        an.anim(0.45, function (u) { an.carry(h, p0, q0, em, esp ? y : 0, esp ? 0.35 : 0, an.sm(u), 5); }, function () {
          Object.assign(c, { de: d.de, N: d.N || null, ms: o.m / (1 + d.w), estH: 0, estOk: 0, estLow: 0, estHigh: 0 }); c.mw = c.ms * d.w * (1 + VARIA[c.vaga % VARIA.length]); mostraCap(c); cb.sound('pasta');
          o.solta(h, esp);
          hud.toast('Pese logo a cápsula C-' + c.n + ', antes que o solo seque.', 'info'); cb.onCad(); if (o.depos) o.depos(c, d);
        });
      } };
    }

    // ---- balança: anota úmida e, depois da estufa, seca. A cápsula fica no prato até a pessoa tirar
    let na = null;
    function massa() { return na ? na.tare + (na.de ? na.ms + na.mw : 0) : 0; }
    const lastR = { bal: '0,00 g' };
    function readouts() { const t = num(bal.disp('bal'), 2), mov = bal.moving('bal'); lastR.bal = t + ' g' + (mov ? ' · …' : na ? ' · ESTÁVEL' : ''); ST.bal.slots[0].it = na; ST.bal.tex.userData.paint(t, !mov); }
    const bal = SYS.balance({ read: massa, show: readouts, done: function (st, c) {
      const g = Math.round(massa() * 100) / 100;
      if (c.estH > 0) { if (c.Md == null) { c.Md = g; if (c.estOk < 16) issue('A bandeja saiu da estufa antes de 16 h entre 105 °C e 110 °C.'); nota('C-' + c.n + ' seca, ' + num(g, 2) + ' g.'); } }
      else if (c.Mu == null) { c.Mu = g; nota('C-' + c.n + ' úmida, ' + num(g, 2) + ' g.'); }
      o.confere(c);
    } });
    function jaPesada(c) { return c.estH > 0 ? c.Md != null : c.Mu != null; }
    function pesar(c) {
      if (jaPesada(c)) return { label: 'Já foi pesada', msg: 'A massa já está no caderno. Devolva a cápsula à bandeja.' };
      return { label: 'Pesar', fit: [ST.bal.pan, [0, 0, 0]], go: function () { pousa(c); } };
    }
    function pousa(c) { na = c; an.arcGlide(c, ST.bal.pan, [0, 0, 0], 0.34, function () { cb.sound('put', 'capsula'); bal.start('bal', c); }); }
    function faltaSeca() { return usadas().filter(function (c) { return c.estH > 0 && c.Md == null; }); }
    // cápsula já pesada que ainda não voltou à bandeja
    function solta() { return usadas().filter(function (c) { return c.com !== band && jaPesada(c); })[0]; }

    // ---- bandeja: estufa e dessecador
    function portaDes(k1, done) { const st = ST.des, k0 = st.k; if (k1) st.open = true; an.anim(0.5, function (u) { st.k = an.lerp(k0, k1, an.sm(u)); st.porta.rotation.x = -1.7 * st.k; }, function () { st.open = !!k1; if (done) done(); }); }
    function levar(tg) {
      const s = ST[tg], u = usadas();
      if (s.slots[0].it) return { label: 'Já tem uma bandeja' };
      if (tg === 'est') {
        if (!s.open) return { label: 'Abra a estufa antes', msg: 'Clique na estufa para abrir a porta.' };
        if (!u.length) return { label: 'As cápsulas estão vazias', msg: 'Ponha o solo dos pontos nas cápsulas antes.' };
        const sem = u.filter(function (c) { return c.Mu == null; })[0];
        const fora = u.filter(function (c) { return c.com !== band; })[0]; if (fora) return { label: 'Falta a C-' + fora.n + ' na bandeja', msg: 'Devolva a cápsula C-' + fora.n + ' à bandeja antes.' };
        if (sem) return { label: 'Falta pesar a C-' + sem.n, msg: 'Pese a cápsula C-' + sem.n + ' com o solo úmido antes da estufa.' };
      }
      if (tg === 'des' && !band.hot) return { label: 'A bandeja já está fria' };
      const p = s.slots[0].p;
      return { label: tg === 'est' ? 'Pôr a bandeja na estufa' : 'Pôr no dessecador', fit: [p, [0, sc.GIRO, 0]], go: function () {
        s.slots[0].it = band; band.slot = [tg, 0];
        const poe = function (fim) { an.arcGlide(band, p, [0, sc.GIRO, 0], 0.5, function () { cb.sound('put', 'bandeja'); if (tg === 'est') forno.avisa(); band.coolH = 0; if (fim) fim(); }, 3); };
        if (tg === 'des') portaDes(1, function () { poe(function () { portaDes(0); }); }); else poe();
      } };
    }
    function soltaBand() { if (!band.slot) return; const tg = band.slot[0]; ST[tg].slots[0].it = null; band.slot = null; if (tg === 'des') { portaDes(1, function () { portaDes(0); }); } }
    function pesavel(c) { return !!c.de && !band.slot && !band.hot && (c.Mu == null || (c.estH > 0 && c.Md == null)); }
    function recusaPegar(it) {
      if (it === band) return band.slot && band.slot[0] === 'est' && !ST.est.open ? 'Abra a estufa antes.' : null;
      if (na === it) return bal.moving('bal') ? 'Espere a balança estabilizar.' : null;
      if (it.com !== band) return null;
      if (band.slot) return 'Tire a bandeja ' + (band.slot[0] === 'est' ? 'da estufa' : 'do dessecador') + ' antes.';
      if (!it.de) return 'A massa da cápsula vazia já está no caderno. Traga o solo até ela.';
      if (band.hot) return 'A bandeja está quente. Deixe esfriar no dessecador antes de pesar.';
      return null;
    }
    function tiraDaBalanca(c) { if (na !== c) return; na = null; bal.cancel('bal'); readouts(); }
    function advanceUmi(dh) {
      if (band.slot && band.slot[0] === 'est' && !ST.est.open) {
        usadas().forEach(function (c) { if (c.com !== band) return; c.mw = c.ms * forno.seca(c, c.mw / c.ms, dh); mostraCap(c); });
        S.estH += dh; if (S.estH > 0.1) band.hot = true;
        const u = usadas(); S.estOk = u.length ? Math.min.apply(null, u.filter(function (c) { return c.Md == null; }).map(function (c) { return c.estOk; }).concat([99])) : 0;
      }
      if (band.slot && band.slot[0] === 'des' && !ST.des.open && band.hot) { band.coolH = (band.coolH || 0) + dh; if (band.coolH >= 0.49) { band.hot = false; hud.toast('As cápsulas esfriaram. Já pode pesar.', 'ok'); } }
    }

    function wCap(c) { return c.Mu != null && c.Md != null && c.Md - c.tare > 0.01 ? (c.Mu - c.Md) / (c.Md - c.tare) : null; }
    function tick(dt) { bal.tick(dt); forno.tick(dt); segue(); }
    // a bandeja já na estufa, com as cápsulas pesadas úmidas e as 24 h completas
    function prontaNaEstufa() {
      const p = ST.est.slots[0].p; usadas().forEach(function (c) { c.com = band; c.estH = c.estOk = root.EduSolosOven.HORAS; c.mw = 0; c.Md = null; mostraCap(c); });
      if (band.slot) ST[band.slot[0]].slots[0].it = null; ST.est.slots[0].it = band; band.slot = ['est', 0]; band.hot = true; S.estH = S.estOk = root.EduSolosOven.HORAS; S.estSP = S.estT = 105; forno.reset(); sc.setPos(band, p[0], p[1], p[2]); band.g.rotation.set(0, sc.GIRO, 0); segue(); readouts();
    }
    function reset() {
      na = null; bal.cancel(); band.slot = null; band.hot = false; band.coolH = 0; ST.est.slots[0].it = ST.des.slots[0].it = null; ST.des.k = 0; ST.des.open = false; ST.des.porta.rotation.x = 0;
      sc.setPos(band, band.home0[0], band.home0[1], band.home0[2]); band.g.rotation.set(0, 0, 0);
      CAPS.forEach(function (c) { Object.assign(c, { com: band, de: null, N: null, ms: 0, mw: 0, Mu: null, Md: null, estH: 0, estOk: 0, estLow: 0, estHigh: 0 }); mostraCap(c); });
      forno.reset(); segue(); readouts();
    }

    // ---- a dica da estufa à pesagem seca; null quando não falta nada
    function secagem(held) {
      const est = band.slot && band.slot[0], us = usadas(), O = root.EduSolosOven;
      if (us.some(function (c) { return !O.pronta(c, est === 'est') && c.Md == null; })) {
        if (!forno.naFaixa()) return ['Ajuste a estufa para 105 °C a 110 °C nos botões + e −.', null, 'est'];
        if (est !== 'est') return ST.est.open ? ['Leve a bandeja de cápsulas à estufa.', 'band', 'est'] : ['Clique na estufa para abrir a porta.', null, 'est'];
        return ST.est.open ? ['Feche a porta da estufa.', null, 'porta'] : ['Passe o tempo (R) até completar 24 h na estufa.', null, null];
      }
      if (est === 'est') return ST.est.open ? ['Com as luvas, leve a bandeja ao dessecador.', 'band', 'des'] : ['Clique na estufa para abrir a porta.', null, 'est'];
      if (band.hot) return est === 'des' ? ['Passe uns 30 min (R) para as cápsulas esfriarem.', null, null] : ['Leve a bandeja ao dessecador para esfriar.', 'band', 'des'];
      if (est === 'des') return ['Traga a bandeja de volta à bancada, perto da balança.', 'band', null];
      const f = held && held.kind === 'capsula' ? held : faltaSeca()[0]; return f ? ['Pese a cápsula C-' + f.n + ' seca.', f.id, 'bal'] : null;
    }
    function umida(held) { const volta = solta(); if (volta) return ['Devolva a cápsula C-' + volta.n + ' à bandeja.', volta.id, 'band']; const um = held && held.kind === 'capsula' ? held : usadas().filter(function (c) { return c.Mu == null; })[0]; return um && um.Mu == null ? ['Pese a cápsula C-' + um.n + ' com o solo úmido.', um.id, 'bal'] : null; }
    function hm(h) { const t = Math.round(h * 60); return Math.floor(t / 60) + ' h ' + String(t % 60).padStart(2, '0') + ' min'; }
    function relogio() {
      const rows = []; if (band.slot && band.slot[0] === 'est') rows.push(['Estufa ' + Math.round(S.estSP) + ' °C', hm(S.estOk) + (ST.est.open ? ' (aberta)' : ''), forno.naFaixa() ? 'est-ok' : 'est-warn']);
      if (band.slot && band.slot[0] === 'des' && band.hot) rows.push(['Dessecador', hm(band.coolH || 0) + ' de 30 min']); return rows;
    }
    function timeSugs() {
      const out = []; if (band.slot && band.slot[0] === 'est' && !ST.est.open && S.estOk < 24) out.push(['Até 24 h na estufa', 24.05 - S.estOk]);
      if (band.slot && band.slot[0] === 'des' && band.hot) out.push(['Até as cápsulas esfriarem', 0.5]); return out;
    }
    function naBand(tg) { const t = IT[tg]; return tg === 'band' || !!(t && t.kind === 'capsula' && t.com === band); }
    // o que a cápsula e a bandeja fazem em cada lugar
    function resolveCap(h, tg) {
      if (h === band) return tg === 'est' || tg === 'des' ? levar(tg) : null; if (tg === 'bal') return ST.bal.slots[0].it ? { label: 'Balança ocupada' } : pesar(h);
      return naBand(tg) ? { label: 'Devolver à bandeja', go: function () { guardaCap(h); } } : null;
    }
    function pegou(it) { const no = recusaPegar(it); if (no) return no; if (it === band) soltaBand(); else { it.com = null; tiraDaBalanca(it); } return null; }
    return { mostraCap: mostraCap, prontaNaEstufa: prontaNaEstufa, forno: forno, bal: bal, lastR: lastR, livre: livre, usadas: usadas, guardaCap: guardaCap, depositar: depositar, solta: solta, faltaSeca: faltaSeca, pesavel: pesavel, naBand: naBand, resolveCap: resolveCap, pegou: pegou, secagem: secagem, umida: umida, relogio: relogio, timeSugsCap: timeSugs,
      quente: function (it) { return it === band && !!it.hot; }, advanceUmi: advanceUmi, wCap: wCap, tickUmi: tick, resetUmi: reset };
  }

  function hooks(sh) {
    return {
      // a bandeja dentro da estufa aberta ou do dessecador
      inside: function (id, held) { const b = sh.sc.IT.band; return !held && b.slot && id === b.slot[0] && (id === 'des' || sh.sc.ST.est.open) ? { ids: ['band'] } : null; },
      // cápsula que não se pega sozinha agora vale pela bandeja
      redirect: function (tg, held) { const it = sh.sc.IT[tg]; return !held && it && it.kind === 'capsula' && it.com && !sh.rules.pesavel(it) ? 'band' : tg; },
      sendHome: function (it, done) { if (it.kind !== 'capsula') return false; sh.rules.guardaCap(it, done); return true; }
    };
  }
  root.EduSolosCapsulas = { scene: scene, rules: rules, hooks: hooks };
})(this);
