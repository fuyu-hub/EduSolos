// Ensaio 5, regras: a umidade de cada ponto. As dez cápsulas vivem numa bandeja, que vai inteira à estufa e ao dessecador.
(function (root) {
  'use strict';
  root.EduSolosLimUmidade = function (x) {
    const { sc, an, hud, cb, S, IT, ST, SYS, LL, WH, num, issue, nota, regrab } = x;
    const CAPS = sc.CAPS, band = IT.band, V = new sc.T.Vector3();
    const forno = root.EduSolosOven.rules({ an: an, sc: sc, S: S, toast: function (t) { hud.toast(t); } });

    // ---- cápsulas na bandeja: ficam na vaga delas e vão junto com ela (com)
    function vaga(c) { const q = band.vagas[c.vaga]; band.g.updateMatrixWorld(true); V.set(q[0], q[2], q[1]).applyMatrix4(band.g.matrixWorld); return [V.x, V.z, V.y]; }
    function segue() { CAPS.forEach(function (c) { if (c.com !== band) return; const p = vaga(c); sc.setPos(c, p[0], p[1], p[2]); c.g.quaternion.copy(band.g.quaternion); }); }
    function guardaCap(c, done) { an.arcGlide(c, vaga(c), [0, 0, 0], 0.36, function () { c.com = band; cb.sound('put', 'capsula'); if (done) done(); }); }
    function mostraCap(c) { const m = c.de ? c.ms + c.mw : 0; c.soilMesh.visible = m > 0.3; c.soilMesh.scale.y = Math.max(0.15, m / 11 * 1.5); if (c.de) sc.pinta(c.mat, (c.mw / c.ms - WH) / (LL * 1.05 - WH)); }
    function livre() { return CAPS.filter(function (c) { return !c.de && c.com === band; })[0]; }
    function usadas() { return CAPS.filter(function (c) { return c.de; }); }

    // solo da espátula (LL) ou os pedaços do cilindro (LP) para a próxima cápsula vazia
    function depositar(h, d) {
      const c = livre();
      if (band.slot) return { label: 'Traga a bandeja antes', msg: 'Ponha a bandeja de cápsulas na bancada antes.' };
      if (!c) return { label: 'Sem cápsula vazia', msg: 'As dez cápsulas já estão em uso.' };
      return { label: 'Pôr na cápsula C-' + c.n, go: function () {
        const p = vaga(c), p0 = sc.posOf(h), q0 = h.g.quaternion.clone(), esp = h.kind === 'esp', y = an.yawTo(p0, p) + Math.PI, em = esp ? [p[0] + 6.6 * Math.cos(y), p[1] - 6.6 * Math.sin(y), p[2] + 5.5] : [p[0], p[1], p[2] + 4.5];
        an.anim(0.45, function (u) { an.carry(h, p0, q0, em, esp ? y : 0, esp ? 0.35 : 0, an.sm(u), 5); }, function () {
          Object.assign(c, { de: d.de, N: d.N || null, ms: 11 / (1 + d.w), estH: 0, estOk: 0, estLow: 0, estHigh: 0 }); c.mw = c.ms * d.w; mostraCap(c); cb.sound('solo');
          if (esp) { h.carga = null; h.solo.visible = false; regrab(h); } else x.someBola();
          hud.toast('Pese logo a cápsula C-' + c.n + ', antes que o solo seque.', 'info'); cb.onCad();
        });
      } };
    }

    // ---- balança: anota úmida e, depois da estufa, seca. A cápsula volta sozinha para a bandeja
    let na = null, auto = false;
    function massa() { return na ? na.tare + (na.de ? na.ms + na.mw : 0) : 0; }
    const lastR = { bal: '0,00 g' };
    function readouts() { const t = num(bal.disp('bal'), 2), mov = bal.moving('bal'); lastR.bal = t + ' g' + (mov ? ' · …' : na ? ' · ESTÁVEL' : ''); ST.bal.slots[0].it = na; ST.bal.tex.userData.paint(t, !mov); }
    const bal = SYS.balance({ read: massa, show: readouts, done: function (st, c) {
      const g = Math.round(massa() * 100) / 100;
      if (c.estH > 0) { if (c.Md == null) { c.Md = g; S.secas++; if (c.estOk < 16) issue('A bandeja saiu da estufa antes de 16 h entre 105 °C e 110 °C.'); nota('C-' + c.n + ' seca, ' + num(g, 2) + ' g.'); } }
      else if (c.Mu == null) { c.Mu = g; nota('C-' + c.n + ' úmida, ' + num(g, 2) + ' g.'); }
      an.anim(auto ? 0.15 : 0.5, function () {}, function () { if (na !== c) return; na = null; readouts(); guardaCap(c, function () { x.confere(); if (auto) proxima(); }); });
    } });
    function pesar(c) {
      return { label: 'Pesar', fit: [ST.bal.pan, [0, 0, 0]], go: function () { pousa(c); } };
    }
    function pousa(c) { na = c; an.arcGlide(c, ST.bal.pan, [0, 0, 0], 0.34, function () { cb.sound('put', 'capsula'); bal.start('bal', c); }); }
    // depois de duas pesagens secas feitas pela pessoa, clicar na balança pesa as que faltam
    function faltaSeca() { return usadas().filter(function (c) { return c.estH > 0 && c.Md == null; }); }
    function podeAuto() { return S.secas >= 2 && !band.hot && !band.slot && !na && faltaSeca().length > 0; }
    function proxima() { const c = faltaSeca()[0]; if (!c || band.slot) { auto = false; return; } auto = true; c.com = null; pousa(c); }

    // ---- bandeja: estufa e dessecador
    function portaDes(k1, done) { const st = ST.des, k0 = st.k; if (k1) st.open = true; an.anim(0.5, function (u) { st.k = an.lerp(k0, k1, an.sm(u)); st.porta.rotation.x = -1.7 * st.k; }, function () { st.open = !!k1; if (done) done(); }); }
    function levar(tg) {
      const s = ST[tg], u = usadas();
      if (s.slots[0].it) return { label: 'Já tem uma bandeja' };
      if (tg === 'est') {
        if (!s.open) return { label: 'Abra a estufa antes', msg: 'Clique na estufa para abrir a porta.' };
        if (!u.length) return { label: 'As cápsulas estão vazias', msg: 'Ponha o solo dos pontos nas cápsulas antes.' };
        const sem = u.filter(function (c) { return c.Mu == null; })[0];
        if (sem) return { label: 'Falta pesar a C-' + sem.n, msg: 'Pese a cápsula C-' + sem.n + ' com o solo úmido antes da estufa.' };
      }
      if (tg === 'des' && !band.hot) return { label: 'A bandeja já está fria' };
      const p = s.slots[0].p;
      return { label: tg === 'est' ? 'Pôr a bandeja na estufa' : 'Pôr no dessecador', fit: [p, [0, 0, 0]], go: function () {
        s.slots[0].it = band; band.slot = [tg, 0];
        const poe = function (fim) { an.arcGlide(band, p, [0, 0, 0], 0.5, function () { cb.sound('put', 'bandeja'); if (tg === 'est') forno.avisa(); band.coolH = 0; if (fim) fim(); }, 3); };
        if (tg === 'des') portaDes(1, function () { poe(function () { portaDes(0); }); }); else poe();
      } };
    }
    function soltaBand() { if (!band.slot) return; const tg = band.slot[0]; ST[tg].slots[0].it = null; band.slot = null; if (tg === 'des') { portaDes(1, function () { portaDes(0); }); } }
    function pesavel(c) { return !!c.de && !band.slot && !band.hot && (c.Mu == null || (c.estH > 0 && c.Md == null)); }
    function recusaPegar(it) {
      if (it === band) return band.slot && band.slot[0] === 'est' && !ST.est.open ? 'Abra a estufa antes.' : na ? 'Espere a pesagem terminar.' : null;
      if (auto || na === it) return 'Espere a pesagem terminar.';
      if (band.slot) return 'Tire a bandeja ' + (band.slot[0] === 'est' ? 'da estufa' : 'do dessecador') + ' antes.';
      if (!it.de) return 'A massa da cápsula vazia já está no caderno. Traga o solo até ela.';
      if (band.hot) return 'A bandeja está quente. Deixe esfriar no dessecador antes de pesar.';
      return null;
    }
    function advanceUmi(dh) {
      if (band.slot && band.slot[0] === 'est' && !ST.est.open) {
        usadas().forEach(function (c) { c.mw = c.ms * forno.seca(c, c.mw / c.ms, dh); mostraCap(c); });
        S.estH += dh; if (S.estH > 0.1) band.hot = true;
        const u = usadas(); S.estOk = u.length ? Math.min.apply(null, u.filter(function (c) { return c.Md == null; }).map(function (c) { return c.estOk; }).concat([99])) : 0;
      }
      if (band.slot && band.slot[0] === 'des' && !ST.des.open && band.hot) { band.coolH = (band.coolH || 0) + dh; if (band.coolH >= 0.49) { band.hot = false; hud.toast('As cápsulas esfriaram. Já pode pesar.', 'ok'); } }
    }

    // ================================================= contas
    function wCap(c) { return c.Mu != null && c.Md != null && c.Md - c.tare > 0.01 ? (c.Mu - c.Md) / (c.Md - c.tare) : null; }
    function resultados() {
      const de = function (l) { return CAPS.filter(function (c) { return c.de === l && wCap(c) != null; }); }, r = { ll: de('LL'), lp: de('LP'), LL: null, LP: null, IP: null, reta: null, bons: [] };
      if (r.ll.length >= 2) {
        const X = r.ll.map(function (c) { return Math.log(c.N); }), Y = r.ll.map(wCap), n = X.length, mx = X.reduce(function (a, b) { return a + b; }) / n, my = Y.reduce(function (a, b) { return a + b; }) / n;
        const sxx = X.reduce(function (a, v) { return a + (v - mx) * (v - mx); }, 0), b = sxx > 1e-6 ? X.reduce(function (a, v, i) { return a + (v - mx) * (Y[i] - my); }, 0) / sxx : 0;
        r.reta = function (N) { return my + b * (Math.log(N) - mx); }; if (n >= 5) r.LL = Math.round(r.reta(25) * 100);
      }
      // LP: o maior grupo de ao menos três valores a até 5 % da média dele
      let g = r.lp.slice();
      while (g.length >= 3) {
        const m = g.reduce(function (a, c) { return a + wCap(c); }, 0) / g.length, pior = g.slice().sort(function (a, c) { return Math.abs(wCap(c) - m) - Math.abs(wCap(a) - m); })[0];
        if (Math.abs(wCap(pior) - m) <= 0.05 * m) { r.bons = g; r.LP = Math.round(m * 100); break; }
        g = g.filter(function (c) { return c !== pior; });
      }
      if (r.LL != null && r.LP != null) r.IP = r.LL - r.LP;
      return r;
    }

    function tick(dt) { bal.tick(dt); forno.tick(dt); segue(); }
    function reset() {
      na = null; auto = false; bal.cancel(); band.slot = null; band.hot = false; band.coolH = 0; ST.est.slots[0].it = ST.des.slots[0].it = null; ST.des.k = 0; ST.des.open = false; ST.des.porta.rotation.x = 0;
      sc.setPos(band, band.home0[0], band.home0[1], band.home0[2]); band.g.rotation.set(0, 0, 0);
      CAPS.forEach(function (c) { Object.assign(c, { com: band, de: null, N: null, ms: 0, mw: 0, Mu: null, Md: null, estH: 0, estOk: 0, estLow: 0, estHigh: 0 }); mostraCap(c); });
      forno.reset(); segue(); readouts();
    }
    return { forno: forno, bal: bal, lastR: lastR, livre: livre, usadas: usadas, guardaCap: guardaCap, depositar: depositar, pesar: pesar, podeAuto: podeAuto, proxima: proxima, faltaSeca: faltaSeca, levar: levar, soltaBand: soltaBand, pesandoTodas: function () { return auto; }, pesavel: pesavel,
      recusaPegar: recusaPegar, advanceUmi: advanceUmi, wCap: wCap, resultados: resultados, tickUmi: tick, resetUmi: reset };
  };
})(this);
