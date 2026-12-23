// Ensaio 1, Amostragem e preparação: regras e lógica pura (NBR 6457:2024).
// As contas de lote e os números para a tela vêm de engine/soil.js.
(function (root) {
  function createAmoRules(sc, an, hud, cb) {
    const IT = sc.IT, ST = sc.ST, CAPS = sc.CAPS, SIEVES = sc.SIEVES, DEST = sc.DEST;
    const ST_EST = sc.ST_EST, ST_DES = sc.ST_DES;
    const Z = sc.Z, qx = sc.qx, qy = sc.qy, RZ = sc.RZ || 0, W0 = sc.W0, WH = sc.WH, DRY0 = sc.DRY0, MAO_X = sc.MAO_X, PASS = sc.PASS;
    const posOf = sc.posOf, setPos = sc.setPos, paint = sc.paint, lvl = sc.lvl;
    const sm = an.sm, lerp = an.lerp, anim = an.anim, seq = an.seq, glide = an.glide, grainsFlow = an.grainsFlow, lipW = an.lipW;

    const SO = root.EduSolosSoil, num = SO.fmt.num, fmtG = SO.fmt.fmtG, pct = SO.fmt.pct;
    const SPLIT = [0.006, -0.004, 0.008, -0.005, 0.003, -0.007, 0.004, -0.003];

    const SYS = root.EduSolosSystems;
    let S = fresh();

    function fresh() {
      return { warnMass: false, h: 0, auto: false, mao: null, nsplit: 0, dest: {}, parc: {}, porc: false, sacoH: null, done: false, logs: [], warnedPorc: false, ar0: null, morDone: false,
        // estufa: temperatura escolhida nos botões; começa a 60 °C, como se viesse de um solo orgânico.
        // Ela já está na temperatura marcada (sem esperar aquecer), então estT acompanha estSP.
        estSP: 60, estT: 60, spShow: 0, spBlink: 0 };
    }
    const lot = SO.lot, mass = SO.mass, mix = SO.mix, take = SO.take;
    const pourer = SYS.pourer({ an: an, sc: sc, sound: function (k, a) { cb.sound(k, a); }, toast: function (t, k) { hud.toast(t, k); },
      onFocus: function (p) { cb.onFocus(p); }, onGauge: function (g) { cb.onGauge(g); }, onEnd: function (h) { cb.onRegrab(h); readouts(); } });
    const session = SYS.sessions([pourer]);
    const empty = function (it) { return !it.lot || it.lot.md < 1e-5; };

    function slotPos(sid, i) { const p = ST[sid].slots[i].p; return [p[0], p[1], p[2]]; }
    const bal = SYS.balance({
      read: function () { return Math.round(reading('balC') * 100) / 100; },
      show: function () { readouts(); },
      done: function () { logCap(); }
    });
    function unseat(it) {
      if (!it.slot) return;
      if (it.slot[0] === 'balC') bal.cancel('balC');
      const s = ST[it.slot[0]];
      s.slots[it.slot[1]].it = null;
      // saiu da estufa: quente, a não ser que mal tenha entrado
      if (it.slot[0] === 'est') { if (it.estH >= ESQUENTA) it.hot = true; else it.estH = it.estOk = it.estLow = it.estHigh = 0; }
      it.slot = null;
      it.show();
    }
    const ESQUENTA = 0.1;   // h na estufa fechada até a cápsula queimar a mão
    function quente(c) { return !!c.hot || !!(c.slot && c.slot[0] === 'est' && c.estH >= ESQUENTA); }
    // devolve a recusa, ou null se dá para pegar com a mão
    function onPick(it) { return it.kind === 'capsula' && quente(it) ? 'A cápsula C-' + it.n + ' está quente. Use o pegador que fica em cima da estufa.' : null; }
    const pinca = SYS.gripper({ T: sc.T, an: an, sc: sc, onRegrab: function (h) { cb.onRegrab(h); readouts(); }, onGrip: function (c) { unseat(c); if (cb.sound) cb.sound('put', 'capsula'); } });
    function freeSlot(sid) {
      const s = ST[sid].slots;
      for (let i = 0; i < s.length; i++) if (!s[i].it) return i;
      return -1;
    }

    function homeAll() {
      const H0 = {
        saco: [24, 48, Z], concha: [18, 82, Z], cap1: [56, 80, Z], cap2: [65, 80, Z], cap3: [74, 80, Z],
        bandeja: [205, 50, Z], almofariz: [320, 46, Z], maoB: [MAO_X, 80, Z + 3], maoP: [MAO_X, 88, Z + 3],
        pan1: [qx, qy - 16, RZ, 'rep', 0], pan2: [qx, qy + 16, RZ, 'rep', 1], pan3: [qx - 18, qy + 38, RZ], pan4: [qx + 18, qy + 38, RZ],
        fundo: [434, 62, Z, null, 0],
        tampa: [434, 32, Z],
        pegador: [118, 31, Z + 52.2]
      };
      SIEVES.forEach(function (s) { H0[s.id] = s.home; });
      pinca.largar(IT.pegador); IT.pegador.abre(0.3);
      Object.keys(ST).forEach(function (k) { if (ST[k].slots) ST[k].slots.forEach(function (s) { s.it = null; }); });
      Object.keys(IT).forEach(function (k) {
        const it = IT[k], h = H0[k];
        if (!h) return;
        it.lot = null; it.slot = null; it.g.rotation.set(0, 0, 0); it.home0 = h;
        setPos(it, h[0], h[1], h[2]);
        if (h[3]) { ST[h[3]].slots[h[4]].it = it; it.slot = [h[3], h[4]]; }
        if (it.kind === 'mao') { it.g.rotation.z = -Math.PI / 2; it.inMor = false; it.gx = 0; it.gy = 0; }
        if (it.kind === 'capsula') { it.M3 = it.M1 = it.M2 = null; it.estH = 0; it.estOk = 0; it.estLow = 0; it.estHigh = 0; it.hot = false; it.hM1 = null; it.coolH = 0; }
        if (it.kind === 'sieve') { if (it.g.parent !== sc.root3) sc.root3.add(it.g); it.un = null; it.ret = 0; it.passed = 0; it.wRet = null; it.onF = false; it.tampa = null; }
        if (it.kind === 'tampa') { if (it.g.parent !== sc.root3) sc.root3.add(it.g); it.onS = null; }
        if (it.kind === 'fundo') it.sieve = null;
      });
      IT.saco.lot = lot(DRY0, W0);
      ST_EST.open = false; ST_EST.ang = 0; sc.door.rotation.y = 0;
      if (sc.estTex) sc.redraw(sc.estTex, String(Math.round(S.estT)));
      ST_DES.open = false; ST_DES.k = 0; sc.lidPose(0);
      sc.lid.position.y = Z + 12.2;
      DEST.forEach(function (d) { lvl(d.soil, 0); if (sc.showBag) sc.showBag(d, null); });
      showAll();
    }

    function showAll() {
      Object.keys(IT).forEach(function (k) { if (IT[k].show) IT[k].show(); });
      readouts();
    }

    const lastR = {};
    function setLcd(t, key, s, lcd) { if (lastR[key] !== s) { lastR[key] = s; sc.redraw(t, lcd == null ? s : lcd); } }
    // leituras: cada balança mostra o que está em cima dela, com o recipiente (kg; a de precisão, em g)
    function peso(it) {
      let m = (it.tare || 0) + mass(it.lot);
      if (it.kind === 'sieve') m += mass(it.un) + (it.ret || 0) * (1 + (it.wRet || 0)) + (it.tampa ? it.tampa.tare : 0);
      return m + (it.sieve ? peso(it.sieve) : 0);
    }
    function reading(sid) {
      const it = ST[sid].slots[0].it;
      if (!it) return 0;
      return sid === 'balC' ? it.tare + mass(it.lot) * 1000 : peso(it);
    }
    function aceita(s, h) { return !!s.accepts && [].concat(s.accepts).indexOf(h.kind) >= 0; }
    function readouts() {
      const mov = bal.moving('balC'), cLcd = num(bal.disp('balC'), 2) + ' g';
      const cLabel = cLcd + (mov ? ' · …' : ST.balC.slots[0].it ? ' · ESTÁVEL' : '');
      setLcd(sc.balCTex, 'c', cLabel, cLcd);
      const p = Math.round(reading('balP') * 200) / 200;
      setLcd(sc.balPTex, 'p', num(p, 3) + ' kg');
      const fg = Math.round(reading('balS') * 1000);
      setLcd(sc.balSTex, 's', fg.toLocaleString('pt-BR') + ' g', String(fg));
      if (cb && cb.onReadouts) cb.onReadouts(lastR);
    }
    function note(t) {
      S.logs.push(t);
      hud.toast('Anotado no caderno: ' + t, 'ok');
      if (cb && cb.onCad) cb.onCad();
    }

    function logCap() {
      const c = ST.balC.slots[0].it;
      if (!c || c.hot || pourer.active()) return;
      const r = Math.round(reading('balC') * 100) / 100;
      if (empty(c) && c.M3 == null) { c.M3 = r; note('cápsula C-' + c.n + ' vazia, ' + num(r, 2) + ' g.'); }
      else if (!empty(c) && c.M3 != null && c.M1 == null && c.estH === 0) { c.M1 = r; c.hM1 = S.h; note('cápsula C-' + c.n + ' com solo úmido, ' + num(r, 2) + ' g.'); }
      else if (!empty(c) && c.M1 != null && c.M2 == null && c.estH > 0) { c.M2 = r; c.estAt = c.estOk; note('cápsula C-' + c.n + ' com solo seco, ' + num(r, 2) + ' g.'); }
    }

    function wCap(c) { const d = c.M2 - c.M3; return d > 1e-6 ? (c.M1 - c.M2) / d : 0; }
    function umid() {
      const ok = CAPS.filter(function (c) { return c.M2 != null; });
      if (!ok.length) return null;
      return { n: ok.length, w: ok.reduce(function (a, c) { return a + wCap(c); }, 0) / ok.length };
    }

    function destRule(l, d) {
      if (S.dest[d.k]) return 'A bandeja de ' + d.n.toLowerCase() + ' já está pronta.';
      if (l.br < 0.99) return 'Esta porção ainda tem torrões.';
      if (l.ret) return 'Estes grãos ficaram retidos na peneira de ' + l.ret + ': não representam a amostra.';
      if (d.s && l.sv !== d.s) return d.n + ' usa só o que passa na peneira de ' + d.s + '.';
      if (!d.s && (l.sv || l.moido)) return 'A granulometria usa a amostra inteira, sem peneirar.';
      const ja = S.parc[d.k] ? S.parc[d.k].md : 0;
      if (l.md + ja > d.need * 2.2) return 'Com esta porção seriam ' + fmtG(l.md + ja) + '; ' + d.n.toLowerCase() + ' precisa de cerca de ' + fmtG(d.need) + '. Reparta de novo.';
      return null;
    }

    // o pegador: vazio, pega uma cápsula; com ela, faz o que a cápsula faria no equipamento
    function resolvePeg(h, tg, t, s) {
      const c = h.cap;
      if (!c) {
        if (!t || t.kind !== 'capsula') return s && s.accepts === 'capsula' ? { label: 'Aponte para uma cápsula', msg: 'O pegador segura uma cápsula por vez.' } : null;
        const via = t.slot && t.slot[0] === 'est' ? 'frente' : 'cima', des = t.slot && t.slot[0] === 'des';
        return { label: 'Pegar a cápsula C-' + t.n + ' com o pegador', go: function () {
          if (des) lidTo(1, 0.55, function () { pinca.pegar(h, t, via, function () { lidTo(0, 0.55); }); }); else pinca.pegar(h, t, via);
        } };
      }
      if (t && t.kind === 'capsula') return { label: 'Uma por vez', msg: 'O pegador já está com a cápsula C-' + c.n + '. Leve ao dessecador antes de pegar outra.' };
      if (!s || s.accepts !== 'capsula') return { label: 'Leve ao dessecador', msg: 'O pegador está com a cápsula C-' + c.n + '. Ponha no dessecador ou na estufa; Q deixa na bancada.' };
      const r = resolve(c, tg);
      if (!r || !r.go) return r;
      const i = freeSlot(tg), p = slotPos(tg, i);
      return { label: r.label, fit: [p, [0, 0, 0], c], go: function () {
        s.slots[i].it = c; c.slot = [tg, i];
        const pousa = function (fim) {
          pinca.soltar(h, p, tg === 'est' ? 'frente' : 'cima', function () { if (cb.sound) cb.sound('put', 'capsula'); c.coolH = 0; if (tg === 'balC') bal.start('balC', c); else readouts(); if (tg === 'est') avisaTemp(); }, fim);
        };
        if (tg === 'des') lidTo(1, 0.55, function () { pousa(function () { cb.onRegrab(h); lidTo(0, 0.55); }); }); else pousa();
      } };
    }
    // Q com uma cápsula no pegador: ela fica na bancada e o pegador volta para cima da estufa
    function guardaPeg(h, p, done) { pinca.soltar(h, p, 'cima', null, function () { glide(h, h.home0.slice(0, 3), h.restRot, 0.4, done); }); }

    function resolve(h, tg) {
      if (!tg) return null;
      const t = IT[tg], s = ST[tg];
      if (h.kind === 'pegador') return resolvePeg(h, tg, t, s);
      const hm = mass(h.lot);
      const full = !empty(h) && !(h.kind === 'sieve');
      if (s) {
        if (s.dest) {
          if (!full || h.kind === 'saco' || h.kind === 'bandeja' || h.kind === 'almofariz' || h.kind === 'capsula' || h.kind === 'mao' || h.kind === 'tampa') {
            return { label: 'Não vai aí', msg: h.kind === 'capsula' ? null : 'Use a concha, uma bandeja pequena ou o fundo para levar a porção.' };
          }
          const why = destRule(h.lot, s.dest);
          if (why) return { label: 'Não dá', msg: why };
          return { label: 'Despejar na bandeja de ' + s.dest.n.toLowerCase(), go: function () { pour(h, s, function () { fillDest(s.dest, h); }); } };
        }
        if (tg === 'rep') {
          if (h.kind === 'pan') {
            const i = freeSlot('rep');   // com uma saída livre, a bandeja encaixa, vazia ou com solo
            if (i >= 0) return { label: 'Encaixar no repartidor', fit: [slotPos('rep', i), [0, 0, 0]], go: function () { seatGlide(h, 'rep', i); } };
            if (empty(h)) return { label: 'Posição ocupada', msg: 'As duas saídas do repartidor já têm bandeja.' };
          }
          if (!full || h.kind === 'capsula' || h.kind === 'saco') return { label: 'Não vai aí', msg: h.kind === 'saco' ? 'O solo da bacia ainda está úmido e com torrões.' : 'Use a bandeja grande seca para despejar no repartidor.' };
          if (ST.rep.slots.some(function (x) { return !x.it; })) return { label: 'Falta bandeja', msg: 'Ponha uma bandeja pequena vazia em cada saída do repartidor.' };
          if (ST.rep.slots.some(function (x) { return x.it && !empty(x.it); })) return { label: 'Bandeja cheia', msg: 'Esvazie ou troque a bandeja com solo sob o repartidor antes de dividir.' };
          if (h.lot.br < 0.99) return { label: 'Não dá', msg: 'Desfaça os torrões antes de repartir.' };
          return { label: 'Despejar no repartidor', go: function () { pour(h, s, function () { split(h); }); } };
        }
        if (aceita(s, h)) {
          if (tg === 'est') {
            if (!ST_EST.open) return { label: 'Abra a estufa antes', msg: 'Clique na estufa para abrir a porta.' };
            const why = estCheck(h);
            if (why) return { label: 'Não dá', msg: why };
            return { label: 'Pôr na estufa', fit: [slotPos('est', freeSlot('est')), [0, 0, 0]], go: function () { placeEst(h); } };
          }
          if (tg === 'balC' && h.hot) return { label: 'Ainda quente', msg: 'Deixe esfriar no dessecador antes de pesar.' };
          const i = freeSlot(tg);
          if (i < 0) return { label: 'Não cabe', msg: s.name + ' já está ocupada.' };
          if (tg === 'des') {
            if (h.M1 == null || h.estH < ESQUENTA) return { label: 'Passe na estufa antes', msg: 'Pese a cápsula com solo úmido e seque na estufa antes de levar ao dessecador.' };
            return { label: 'Pôr no dessecador', fit: [slotPos('des', i), [0, 0, 0]], go: function () { putInDes(h, i); } };
          }
          if (tg === 'rack' && sieveAll(h)) return { label: 'Ainda tem solo', msg: 'Esta peneira ainda tem solo. Devolva à bacia ou à bandeja grande antes de guardar.' };
          const lb = { est: 'Pôr na estufa', des: 'Pôr no dessecador', balC: 'Pesar', balP: 'Pôr na balança', balS: 'Pôr na balança', rack: 'Guardar a peneira' }[tg];
          return { label: lb, fit: [slotPos(tg, i), [0, 0, 0]], go: function () { seatGlide(h, tg, i); } };
        }
        return { label: 'Não vai aí' };
      }
      if (!t || t === h) return null;
      if (h.kind === 'concha' && empty(h)) {
        if (['saco', 'bandeja', 'almofariz', 'pan', 'fundo'].indexOf(t.kind) >= 0) {
          if (empty(t)) return { label: 'Está vazio' };
          if (t.kind === 'almofariz' && (IT.maoB.inMor || IT.maoP.inMor)) return { label: 'Não dá', msg: 'Tire a mão de gral do almofariz antes.' };
          return { label: 'Encher a concha', go: function () { scoop(h, t); } };
        }
        if (t.kind === 'sieve' && sieveAll(t)) return { label: 'Encher a concha', go: function () { scoop(h, t); } };
        return { label: 'Não vai aí' };
      }
      if (h.kind === 'mao') {
        if (t.kind !== 'almofariz') return { label: 'Não vai aí' };
        if (IT.maoB.inMor || IT.maoP.inMor) return { label: 'Já tem uma', msg: 'Já há uma mão de gral no almofariz.' };
        return { label: 'Pôr no almofariz', fit: [[morC()[0] + 2, morC()[1], morC()[2] + 7.2], [0, 0, -0.18]], go: function () { putPestle(h); } };
      }
      if (h.kind === 'tampa') {
        if (t.kind === 'sieve' && t.onF) {
          if (t.tampa) return { label: 'Já está tampada' };
          return { label: 'Tampar a peneira', fit: [[posOf(t)[0], posOf(t)[1], posOf(t)[2] + 5.9], [0, 0, 0]], go: function () { putTampa(h, t); } };
        }
        return { label: 'Encaixe sobre a peneira' };
      }
      if (h.kind === 'sieve') {
        if ((t.kind === 'bandeja' || t.kind === 'pan' || t.kind === 'saco') && sieveAll(h)) {
          const nm = naoMistura(sieveAll(h), t); if (nm) return nm;
          return { label: 'Devolver o solo da peneira', go: function () { pour(h, t, function () { t.lot = mix(t.lot, sieveTake(h, 1e9)); h.show(); t.show(); readouts(); }); } };
        }
        if ((t.kind === 'bandeja' || t.kind === 'saco')) return { label: 'A peneira está vazia' };
        if (t.kind === 'fundo') {
          if (t.sieve) return { label: 'Já tem peneira', msg: 'O fundo já tem uma peneira em cima.' };
          return { label: 'Encaixar no fundo', fit: [[posOf(t)[0], posOf(t)[1], posOf(t)[2] + 3.6], [0, 0, 0]], go: function () { putSieve(h); } };
        }
        return { label: 'Não vai aí' };
      }
      if (h.kind === 'capsula') {
        if (['saco', 'bandeja'].indexOf(t.kind) < 0) return null;
        if (empty(h)) return { label: 'A cápsula está vazia' };
        if (h.estH > 0) return { label: 'Solo já seco na estufa', msg: 'O solo desta cápsula já foi à estufa: não volta para a amostra.' };
        if (t.kind === 'saco' && S.sacoH != null) return { label: 'Devolva à bandeja', msg: 'A amostra já está na bandeja grande. Devolva o solo lá.' };
        return { label: 'Devolver o solo à ' + (t.kind === 'saco' ? 'bacia' : 'bandeja'), go: function () { pour(h, t, function () { moveSoil(h, t, hm); h.M1 = null; h.hM1 = null; }); } };
      }
      if (t.slot && t.slot[0] === 'des') return { label: 'No dessecador', msg: 'Tire a cápsula do dessecador antes.' };
      if (!full) return { label: 'Não vai aí' };
      if (t.kind === 'capsula') {
        if (h.kind !== 'concha') return { label: 'Grande demais', msg: 'Use a concha para pôr solo na cápsula.' };
        if (t.slot && (t.slot[0] === 'est' || t.slot[0] === 'des')) return { label: 'Não vai aí' };
        if (t.M3 == null) return { label: 'Pese antes', msg: 'Pese a cápsula C-' + t.n + ' vazia primeiro.' };
        if (t.M1 != null) return { label: 'Já pesada', msg: 'A cápsula C-' + t.n + ' já foi pesada com solo.' };
        if (mass(t.lot) >= 0.03) return { label: 'Já tem solo' };
        const capIdx = Math.max(0, Math.min(2, (parseInt(t.n, 10) || 1) - 1));
        const capWOff = [-0.004, 0.001, 0.003][capIdx];   // pequena diferença de umidade entre as três
        return { label: 'Pôr solo na cápsula', go: function () {
          const p = posOf(t);
          pourer.open(SYS.scoopPour(an, h, [p[0], p[1], p[2] + t.lip + 0.5], Object.assign({}, h.lot), {
            rate: 0.022, min: 0.03, max: 0.065, level: function () { return mass(t.lot); },
            add: function (dv) { moveSoil(h, t, dv); },
            left: function () { return mass(h.lot); }, gauge: function (v) { return SYS.dose(v, 0.03, 0.055, num(v * 1000, 0) + ' g', 'Uns 45 g bastam'); },
            ok: function () { if (t.lot) t.lot.w = Math.max(0.05, t.lot.w + capWOff); t.show(); if (t.slot && t.slot[0] === 'balC') bal.start('balC', t); },
            msg: { start: 'Segure o clique para pôr o solo e solte perto de 45 g.', below: 'Ainda é pouco solo. Segure o clique para pôr mais.', over: 'A cápsula encheu.', empty: 'A concha esvaziou. Encha de novo para completar.' }
          }));
        } };
      }
      if (t.kind === 'almofariz') {
        if (['concha', 'pan', 'fundo'].indexOf(h.kind) < 0) return { label: 'Grande demais', msg: 'Use a concha para pôr uma porção no almofariz.' };
        if (mass(t.lot) > 0.9) return { label: 'Cheio' };
        if (IT.maoB.inMor || IT.maoP.inMor) return { label: 'Não dá', msg: 'Tire a mão de gral do almofariz antes.' };
        return { label: 'Pôr no almofariz', go: function () { pour(h, t, function () { moveSoil(h, t, Math.min(hm, 0.9 - mass(t.lot))); if (t.lot && t.lot.ret) { t.lot.br = 0; t.show(); } }); } };
      }
      const nm = ['bandeja', 'pan', 'saco', 'fundo', 'almofariz'].indexOf(t.kind) >= 0 ? naoMistura(h.lot, t) : null;
      if (nm) return nm;
      if (t.kind === 'bandeja') {
        if (['saco', 'concha', 'almofariz', 'pan', 'fundo'].indexOf(h.kind) < 0) return { label: 'Não vai aí' };
        return { label: 'Despejar na bandeja', go: function () { pour(h, t, function () { moveSoil(h, t, hm); afterMor(h); if (h.kind === 'saco' && S.sacoH == null) startAir(); }); } };
      }
      if (t.kind === 'saco') {
        if (h.kind !== 'concha' || (!h.lot.ret && (h.lot.br > 0 || h.lot.w < W0 - 0.005))) return { label: 'Não vai aí', msg: 'Este solo já foi preparado. Devolva à bandeja grande.' };
        return { label: 'Devolver à bacia', go: function () { pour(h, t, function () { moveSoil(h, t, hm); }); } };
      }
      if (t.kind === 'pan') {
        if (['concha', 'almofariz', 'pan', 'fundo'].indexOf(h.kind) < 0) return { label: 'Não vai aí' };
        if (t.slot && t.slot[0] === 'rep') return { label: 'Despeje no repartidor', msg: 'Para dividir, despeje em cima do repartidor.' };
        return { label: 'Despejar na bandeja', go: function () { pour(h, t, function () { moveSoil(h, t, hm); afterMor(h); }); } };
      }
      if (t.kind === 'sieve') {
        if (!t.onF) return { label: 'Encaixe antes', msg: 'Ponha a peneira sobre o fundo antes de despejar.' };
        if (t.tampa) return { label: 'Tire a tampa', msg: 'Tire a tampa da peneira antes de despejar o solo.' };
        if (['concha', 'pan'].indexOf(h.kind) < 0) return { label: 'Não vai aí', msg: h.kind === 'bandeja' ? 'Reparta antes; a peneira recebe uma porção por vez.' : null };
        if (h.lot.br < 0.99) return { label: 'Não dá', msg: 'Desfaça os torrões antes de peneirar.' };
        const f = passa(h.lot, t.size);
        if (f > 0.999) return { label: 'Já peneirada', msg: 'Esta porção já passou por esta peneira ou por uma mais fina.' };
        if (f < 0.001) return { label: 'Não passa nesta malha', msg: 'Estes grãos ficaram retidos numa malha igual ou mais grossa. Destorroe no almofariz ou use uma peneira mais grossa.' };
        return { label: 'Despejar na peneira', go: function () { pour(h, t, function () { t.un = mix(t.un, take(h.lot, hm)); h.show(); t.show(); }); } };
      }
      if (t.kind === 'fundo') {
        if (t.sieve) return { label: 'Despeje na peneira' };
        if (['concha', 'pan'].indexOf(h.kind) < 0) return { label: 'Não vai aí' };
        if (!empty(t) && (t.lot.sv !== h.lot.sv || t.lot.ret !== h.lot.ret)) return { label: 'Não misture', msg: 'O fundo tem solo de outra peneira.' };
        return { label: 'Devolver ao fundo', go: function () { pour(h, t, function () { moveSoil(h, t, hm); }); } };
      }
      return { label: 'Não vai aí' };
    }

    // o retido na peneira não volta a se misturar com a amostra
    function naoMistura(l, t) { 
      if (!l || empty(t) || (l.ret || null) === (t.lot.ret || null)) return null;
      return { label: 'Não misture', msg: l.ret ? 'Estes grãos não passaram na peneira. Ponha num recipiente vazio, como a bacia.' : 'Aqui estão os grãos que sobraram na peneira. Use um recipiente vazio.' };
    }
    // que parte de um lote passa numa malha, sabendo por onde ele já passou e onde ficou retido
    function passa(l, size) {
      const hi = l.sv ? PASS[l.sv] || 1 : 1, lo = l.ret ? PASS[l.ret] : 0;
      return hi - lo > 1e-6 ? Math.max(0, Math.min(1, (Math.min(PASS[size], hi) - lo) / (hi - lo))) : 0;
    }
    function moveSoil(a, b, m) {
      if (!a.lot || m <= 0) return;
      const p = take(a.lot, m);
      b.lot = mix(b.lot, p);
      if (a.lot.md < 1e-5) a.lot = null;
      a.show(); b.show();
      readouts(); logCap();
    }
    function afterMor(h) {
      if (h.kind === 'almofariz' && S.morDone && !S.auto && IT.bandeja.lot && IT.bandeja.lot.md > 0.05) {
        S.auto = true;
        const b = IT.bandeja, b0 = b.lot.br, cr = S.porc;
        anim(1.6, function (k) { if (!b.lot) return; b.lot.br = lerp(b0, 1, sm(k)); b.show(); }, function () { if (!b.lot) return; b.lot.br = 1; if (cr) b.lot.cr = true; b.show(); });
        hud.toast('Você destorroou o resto da bandeja do mesmo jeito.', 'ok');
      }
    }
    function startAir() { S.sacoH = S.h; S.ar0 = mass(IT.bandeja.lot); }
    function fillDest(d, h) {
      const l = mix(S.parc[d.k] || null, take(h.lot, mass(h.lot))); h.lot = null; h.show();
      // porção menor que o pedido fica na bandeja, à espera do resto
      if (l.md < d.need * 0.995) {
        S.parc[d.k] = l; paint(d.sm, l); lvl(d.soil, Math.min(4.2, 0.6 + l.md / d.need * 2.4));
        hud.toast(d.n + ': ' + fmtG(l.md) + ' de ' + fmtG(d.need) + '. Ponha mais solo.', 'info');
        return;
      }
      S.dest[d.k] = l; S.parc[d.k] = null;
      checkMass();
      paint(d.sm, l);
      if (sc.showBag) sc.showBag(d, l); else lvl(d.soil, Math.min(4.2, 1 + l.md / 3.2 * 3));
      note(d.n + ': ' + fmtG(l.md) + ' de solo seco' + (d.s ? ', passado na peneira de ' + d.s : '') + '.');
      if (DEST.every(function (x) { return S.dest[x.k]; })) {
        S.done = true;
        if (cb && cb.onDone) cb.onDone();
      }
    }
    function split(h) {
      const l = take(h.lot, mass(h.lot)); h.lot = null; h.show();
      const e = SPLIT[S.nsplit % SPLIT.length]; S.nsplit++;
      const a = Object.assign({}, l, { md: l.md * (0.5 + e) }), b = Object.assign({}, l, { md: l.md * (0.5 - e) });
      const p0 = ST.rep.slots[0].it, p1 = ST.rep.slots[1].it;
      p0.lot = mix(p0.lot, a); p1.lot = mix(p1.lot, b); p0.show(); p1.show();
      afterMor(h);
    }
    function seatGlide(h, sid, i) {
      const p = slotPos(sid, i);
      ST[sid].slots[i].it = h; h.slot = [sid, i];
      (an.arcGlide || glide)(h, p, [0, 0, 0], 0.34, function () {
        land(h);
        if (sid === 'des') h.coolH = 0;
        if (sid === 'balC' && !h.hot) { bal.start('balC', h); return; }
        readouts(); logCap();
      });
    }
    // o que está na peneira: o que falta peneirar (un) e o retido (ret, em kg de solo seco)
    function sieveAll(t) { return (t.un && t.un.md > 1e-5) || t.ret > 1e-5 ? mix(t.un, t.ret > 1e-5 ? lot(t.ret, t.un ? t.un.w : t.wRet != null ? t.wRet : WH, { br: 1, sv: t.un ? t.un.sv : t.svRet || null, ret: t.un ? t.un.ret : t.size, moido: t.moRet }) : null) : null; }
    // tirar solo da peneira (concha ou devolver): o que sobra nela volta a ser solo por peneirar
    function sieveTake(t, m) {
      const all = sieveAll(t);
      if (!all) return null;
      const out = take(all, Math.min(m, mass(all)));
      t.un = all.md > 1e-5 ? all : null; t.ret = 0; t.passed = 0; t.q0 = 0;
      return out;
    }
    // solo seco que ainda dá para usar nas bandejas que faltam (separando o não peneirado para granulometria)
    function soilLeft() {
      let md = 0;
      ['saco', 'bandeja', 'almofariz', 'concha', 'pan1', 'pan2', 'pan3', 'pan4', 'fundo'].forEach(function (k) { if (IT[k].lot && !IT[k].lot.ret) md += IT[k].lot.md; });
      SIEVES.forEach(function (s2) { if (s2.un) md += s2.un.md; });
      return md;
    }
    function unsievedSoilLeft() {
      let md = 0;
      ['saco', 'bandeja', 'almofariz', 'concha', 'pan1', 'pan2', 'pan3', 'pan4', 'fundo'].forEach(function (k) {
        if (IT[k].lot && !IT[k].lot.sv && !IT[k].lot.ret && !IT[k].lot.moido) md += IT[k].lot.md;
      });
      SIEVES.forEach(function (s2) { if (s2.un && !s2.un.sv) md += s2.un.md; });
      return md;
    }
    function soilNeed() { return DEST.filter(function (d) { return !S.dest[d.k]; }).reduce(function (a, d) { return a + d.need - (S.parc[d.k] ? S.parc[d.k].md : 0); }, 0); }
    function checkMass() {
      if (S.warnMass || S.done) return;
      if (S.sacoH == null) return;
      const gran = DEST.filter(function (d) { return !d.s && !S.dest[d.k]; })[0];
      if (gran && unsievedSoilLeft() + (S.parc.gra ? S.parc.gra.md : 0) < gran.need * 0.995) {
        S.warnMass = true;
        hud.toast('Sobrou pouco solo sem peneirar para a granulometria (pede ' + fmtG(gran.need) + '). No menu (Esc) dá para reiniciar o ensaio.');
        return;
      }
      if (soilLeft() < soilNeed() * 0.995) {
        S.warnMass = true;
        hud.toast('Sobrou menos solo do que as bandejas que faltam pedem. No menu (Esc) dá para reiniciar o ensaio.');
      }
    }
    function pour(h, tgt, mid) {
      const a = tgt.anchor ? tgt.anchor : (function () { const p = tgt.g ? posOf(tgt) : [0, 0, 0]; return [p[0], p[1], p[2] + (tgt.lip || 4)]; })();
      const back = h.origin;
      // Enchimento progressivo em qualquer recipiente enquanto os grãos caem
      const tgtSoil = (tgt && tgt.soilMesh) ? tgt.soilMesh : ((tgt && tgt.g) ? (function () {
        let found = null;
        tgt.g.traverse(function (c) { if (!found && c.isMesh && c.material && c.material.map === sc.soilTex) found = c; });
        return found;
      })() : null);
      const baseH = tgtSoil ? (tgtSoil.visible ? tgtSoil.scale.y : 0) : 0;
      let targetH = 0;
      if (tgtSoil && h.lot) {
        const hm0 = mass(h.lot);
        if (tgt.id === 'bandeja') targetH = Math.min(4.8, ((mass(tgt.lot) + hm0) / 8) * 4.5);
        else if (tgt.kind === 'capsula') targetH = Math.min(2.6, Math.max(baseH + 0.5, 1.9));
        else if (tgt.kind === 'almofariz') targetH = Math.min(4.2, ((mass(tgt.lot) + Math.min(hm0, 0.9)) / 0.6) * 3.2);
        else if (tgt.kind === 'pan') targetH = Math.min(4.4, ((mass(tgt.lot) + hm0) / 3.6) * 4.0);
        else if (tgt.kind === 'sieve') targetH = Math.min(3.4, (((tgt.un ? tgt.un.md : 0) + (tgt.ret || 0) + hm0) / 1.6) * 2.4);
        else if (tgt.kind === 'fundo') targetH = Math.min(3.2, ((mass(tgt.lot) + hm0) / 3.2) * 2.9);
      }
      an.pourTo(h, a, {
        lot: h.kind === 'sieve' ? sieveAll(h) : h.lot ? Object.assign({}, h.lot) : null,
        onProgress: targetH > baseH && tgtSoil ? function (p) {
          tgtSoil.visible = p > 0.04;
          tgtSoil.scale.y = Math.max(0.05, baseH + (targetH - baseH) * p);
        } : null,
        mid: mid,
        done: function () { regrab(h, back); }
      });
    }
    // a concha, a cápsula e a peneira voltam para a mão depois de usadas; o resto volta ao lugar
    function regrab(h, back) {
      if (['concha', 'capsula', 'sieve'].indexOf(h.kind) >= 0 && cb && cb.onRegrab) { cb.onRegrab(h, back); readouts(); return; }
      returnHome(h, back);
    }
    function scoop(h, t) {
      const p = t.anchor || posOf(t);
      const top = [p[0] + 2, p[1] + 2, (t.anchor ? p[2] : p[2] + Math.min(t.lip, 8))];
      const back = h.origin;
      an.scoopFrom(h, top, {
        mid: function () {
          if (h.lot) return;
          if (t.kind === 'sieve') { h.lot = sieveTake(t, 0.6); t.show(); h.show(); }
          else moveSoil(t, h, Math.min(0.6, mass(t.lot)));
        },
        done: function () { regrab(h, back); }
      });
    }
    function returnHome(h, o, onDone) {
      if (o && o.slot && !ST[o.slot[0]].slots[o.slot[1]].it) {
        ST[o.slot[0]].slots[o.slot[1]].it = h; h.slot = o.slot;
        glide(h, slotPos(o.slot[0], o.slot[1]), o.rot, 0.32, function () { if (onDone) onDone(); readouts(); logCap(); });
      } else if (o) {
        glide(h, o.p, o.rot, 0.32, function () { if (onDone) onDone(); readouts(); });
      } else {
        if (onDone) onDone();
        readouts();
      }
    }

    // a peça sai de onde estava (a casca chama ao pegar)
    function lift(it) {
      it.origin = { p: posOf(it), slot: it.slot, rot: [it.g.rotation.x, it.g.rotation.y, it.g.rotation.z] };
      if (it.slot && (it.slot[0] === 'est' || it.slot[0] === 'des')) it.origin = { p: it.home0.slice(0, 3), slot: null, rot: [0, 0, 0] };
      if (it.kind === 'mao') it.inMor = false;
      if (it.kind === 'tampa' && it.onS) { if (it.g.parent !== sc.root3) sc.root3.attach(it.g); it.onS.tampa = null; it.onS = null; }
      if (it.kind === 'sieve' && it.onF) {
        if (it.tampa) { const tp = it.tampa; tp.onS = null; it.tampa = null; if (tp.g.parent !== sc.root3) sc.root3.attach(tp.g); glide(tp, tp.home0.slice(0, 3), [0, 0, 0], 0.25); }
        if (it.g.parent !== sc.root3) sc.root3.attach(it.g);
        it.onF = false; IT.fundo.sieve = null;
      }
      if (it.kind === 'fundo' && it.sieve) {   // o conjunto vai junto
        const sv = it.sieve;
        it.g.add(sv.g); sv.g.position.set(0, 3.6, 0); sv.g.rotation.set(0, 0, 0);
        if (sv.tampa) { sv.g.add(sv.tampa.g); sv.tampa.g.position.set(0, 5.9, 0); sv.tampa.g.rotation.set(0, 0, 0); }
      }
      if (it.kind === 'almofariz') [IT.maoB, IT.maoP].forEach(function (p) { if (p.inMor) { p.inMor = false; glide(p, p.home0.slice(0, 3), p.restRot, 0.3); } });
      unseat(it); readouts();
    }
    // pousou: a peneira e a tampa voltam a ser peças soltas em cima do fundo
    function land(f) {
      if (f.kind === 'fundo' && f.sieve) {
        const sv = f.sieve, p = posOf(f);
        sc.root3.add(sv.g); setPos(sv, p[0], p[1], p[2] + 3.6); sv.g.rotation.set(0, 0, 0);
        if (sv.tampa) { sc.root3.add(sv.tampa.g); setPos(sv.tampa, p[0], p[1], p[2] + 9.5); sv.tampa.g.rotation.set(0, 0, 0); }
      }
      readouts();
    }
    function holdKind(tg) { const m = IT[tg]; return m && m.kind === 'mao' && m.inMor ? { k: 'destorroar', dur: 5 } : null; }
    function heldHoldKind(h) { return h.kind === 'fundo' && h.sieve && h.sieve.un && h.sieve.un.md > 1e-5 ? { k: 'peneirar', dur: 5, label: 'peneirar' } : null; }
    function isPlaced(it) { return !!(it.slot || it === IT.pegador.cap || it.inMor || it.onF || it.onS || (it.kind === 'fundo' && it.sieve)); }

    const MOR_R = 4.2;
    function morC() { return posOf(IT.almofariz); }
    function pestlePose(h, dx, dy) {
      const c = morC(), r = Math.hypot(dx, dy), k = r > MOR_R ? MOR_R / r : 1;
      dx *= k; dy *= k;
      setPos(h, c[0] + dx, c[1] + dy, c[2] + 7.2);
      h.g.rotation.set(dy * 0.03, 0, -0.18 - dx * 0.03);
      h.gx = dx; h.gy = dy;
    }
    function putPestle(h) {
      const c = morC();
      h.inMor = true;
      (an.arcGlide || glide)(h, [c[0] + 2, c[1], c[2] + 7.2], [0, 0, -0.18], 0.34, function () { h.gx = 2; h.gy = 0; }, 7);
    }
    function grind(h, ds) {
      const mo = IT.almofariz;
      if (!mo.lot || mo.lot.br >= 1) return;
      const b0 = mo.lot.br;
      mo.lot.br = Math.min(1, b0 + ds / 110);
      S.mao = h.rubber ? 'B' : 'P';
      if (!h.rubber) {
        mo.lot.cr = true; S.porc = true;
        if (mo.lot.br > 0.25 && !S.warnedPorc) {
          S.warnedPorc = true;
          hud.toast('Os grãos estão quebrando: a ponta de porcelana tritura o solo. A norma pede mão revestida de borracha.');
        }
      }
      if (b0 < 1 && mo.lot.br >= 1) {
        // o retido destorroado volta a passar pela peneira como solo solto
        if (mo.lot.ret) { mo.lot.ret = null; mo.lot.moido = true; } else S.morDone = true;
        hud.toast('Torrões desfeitos.', 'ok'); }
      mo.show();
    }

    function putSieve(h) {
      const f = IT.fundo, p = posOf(f);
      f.sieve = h; h.onF = true;
      glide(h, [p[0], p[1], p[2] + 3.6], [0, 0, 0], 0.28);
    }
    function putTampa(h, sv) {
      const p = posOf(sv);
      sv.tampa = h; h.onS = sv;
      glide(h, [p[0], p[1], p[2] + 5.9], [0, 0, 0], 0.26);
    }
    function shake(h, ds) {
      if (!h.un || h.un.md < 1e-6) return;
      const f = IT.fundo;
      // ritmo constante: a mesma porção some por segundo até acabar
      h.q0 = Math.max(h.q0 || 0, h.un.md);
      let mv = Math.min(h.un.md, h.q0 * ds / 130);
      if (h.un.md - mv < 0.002) mv = h.un.md;
      const part = take(h.un, mv * (1 + h.un.w));
      const pass = Object.assign({}, part, { md: part.md * passa(part, h.size), sv: PASS[h.size] < (PASS[part.sv] || 1) ? h.size : part.sv });
      h.svRet = part.sv; h.moRet = part.moido;
      h.ret += part.md - pass.md;
      h.passed = (h.passed || 0) + pass.md;
      f.lot = mix(f.lot, pass);
      if (h.un.md < 1e-6) {
        h.un = null; h.q0 = 0;
        const pr = h.ret / Math.max(1e-9, h.ret + h.passed);
        let t = 'peneira de ' + h.size + ': passaram ' + fmtG(h.passed) + ', ficaram retidos ' + fmtG(h.ret) + ' (' + pct(pr) + ').';
        if (h.size === '4,8 mm') t += pr < 0.07 ? ' Menos de 7 % retido em 4,8 mm: pela Tabela 1 da NBR 6457, o retido pode ser descartado.' : ' Mais de 7 % retido em 4,8 mm: veja na Tabela 1 da NBR 6457 como tratar o material grosso.';
        note(t);
      }
      h.show(); f.show(); readouts();
    }

    function advance(dh) {
      S.h += dh;
      if (S.sacoH != null) ['bandeja', 'concha', 'almofariz', 'pan1', 'pan2', 'pan3', 'pan4', 'fundo'].forEach(function (k) {
        const l = IT[k].lot; if (l && l.w > WH) { SO.airDry(l, WH, dh); IT[k].show(); }
      });
      // a estufa já está na temperatura marcada
      S.estT = S.estSP;
      const Tm = S.estT;
      if (!ST_EST.open) ST.est.slots.forEach(function (s) {
        const c = s.it; if (!c) return;
        c.estH += dh;
        if (Tm >= 103 && Tm <= 112) c.estOk += dh; else if (Tm < 100) c.estLow += dh; else if (Tm > 115) c.estHigh += dh;
        if (c.lot) {
          // a 105 °C seca em poucas horas; mais frio, seca devagar e guarda um pouco de água
          const tt = Tm >= 100 ? 2.5 : 2.5 * 80 / Math.max(5, Tm - 25), wr = Tm >= 100 ? 0 : 0.02 * (105 - Tm) / 80;
          c.lot.w = Math.max(0, wr + (c.lot.w - wr) * Math.exp(-dh / tt)); c.show();
        }
      });
      if (!ST_DES.open) ST.des.slots.forEach(function (s) {
        const c = s.it; if (!c || !c.hot) return;
        c.coolH = (c.coolH || 0) + dh;
        if (c.coolH >= 0.49) { c.hot = false; c.show(); hud.toast('A cápsula C-' + c.n + ' esfriou no dessecador.', 'ok'); }
      });
      readouts();
      if (cb && cb.onCad && S.sacoH != null) cb.onCad();
    }

    // pôr e tirar do dessecador: a tampa abre, a cápsula passa e a tampa fecha
    function lidTo(k1, dur, done) {
      const k0 = ST_DES.k;
      if (k1 > 0) ST_DES.open = true;
      anim(dur, function (k) { ST_DES.k = lerp(k0, k1, sm(k)); sc.lidPose(ST_DES.k); }, function () { if (k1 === 0) ST_DES.open = false; if (done) done(); });
    }
    function putInDes(h, i) {
      ST.des.slots[i].it = h; h.slot = ['des', i];
      const p = slotPos('des', i);
      seq([[0.001, function () {}]], function () {
        lidTo(1, 0.55, function () {
          glide(h, p, [0, 0, 0], 0.4, function () {
            h.coolH = 0;
            lidTo(0, 0.55, function () { readouts(); });
          });
        });
      });
    }
    function putInDesMany(list) {
      list.forEach(function (h) { const i = freeSlot('des'); ST.des.slots[i].it = h; h.slot = ['des', i]; });
      lidTo(1, 0.55, function () {
        let n = list.length;
        list.forEach(function (h, j) {
          seq([[0.001 + j * 0.15, function () {}]], function () {
            glide(h, slotPos('des', h.slot[1]), [0, 0, 0], 0.4, function () {
              h.coolH = 0;
              if (--n === 0) lidTo(0, 0.55, function () { readouts(); });
            });
          });
        });
      });
    }
    function takeManyFromDes(list, done) {
      lidTo(1, 0.55, function () {
        list.forEach(unseat);
        if (done) done();
        lidTo(0, 0.55);
      });
    }
    function takeFromDes(h, done) {
      lidTo(1, 0.55, function () {
        unseat(h);
        if (done) done();
        lidTo(0, 0.55);
      });
    }
    function estCheck(h) {
      if (h.kind !== 'capsula') return 'Só as cápsulas vão para a estufa.';
      if (empty(h)) return 'A cápsula está vazia.';
      if (h.M1 == null) return 'Pese a cápsula com o solo úmido antes de levar à estufa.';
      if (freeSlot('est') < 0) return 'A estufa está cheia.';
      return null;
    }
    // a cápsula vai sozinha para a primeira vaga livre
    function placeEst(h, i) {
      if (i == null || i < 0) i = freeSlot('est');
      if (i < 0 || ST.est.slots[i].it) return false;
      seatGlide(h, 'est', i);
      avisaTemp();
      return true;
    }
    function avisaTemp() {
      if (S.estSP < 105 || S.estSP > 110) hud.toast('Estufa a ' + Math.round(S.estSP) + ' °C — ajuste para 105–110 °C (+ / −).');
    }
    // botões − e + da estufa: o visor mostra a temperatura escolhida, piscando, e depois volta à de dentro
    function estAdjust(d) {
      S.estSP = Math.max(30, Math.min(250, Math.round(S.estSP + d)));
      S.estT = S.estSP;
      S.spShow = 1.2; S.spBlink = 0;
      if (sc.estTex) sc.redraw(sc.estTex, String(S.estSP));
    }
    function tickReal(dt) {
      bal.tick(dt); session.tick(dt); pinca.tick(IT.pegador);
      if (S.spShow <= 0 || !sc.estTex) return;
      S.spShow -= dt; S.spBlink += dt;
      if (S.spShow <= 0) { S.spShow = 0; sc.redraw(sc.estTex, String(Math.round(S.estT))); return; }
      const on = (S.spBlink % 0.5) < 0.32;
      sc.redraw(sc.estTex, on ? String(S.estSP) : '   ');
    }
    function setDoor(open, done) {
      if (ST_EST.open === open) { if (done) done(); return; }
      const o0 = ST_EST.ang, o1 = open ? -1.45 : 0;
      ST_EST.open = open;
      anim(0.75, function (k) { ST_EST.ang = lerp(o0, o1, sm(k)); sc.door.rotation.y = ST_EST.ang; }, done);
    }
    // resumo do relógio: tempo do ensaio e o que está correndo
    function clockInfo() {
      const rows = [];
      const ins = CAPS.filter(function (c) { return c.slot && c.slot[0] === 'est'; });
      const estOkT = S.estSP >= 105 && S.estSP <= 110;
      if (ins.length) {
        const tm = hm(Math.min.apply(null, ins.map(function (c) { return c.estOk; })));
        if (!estOkT) rows.push(['Estufa ' + Math.round(S.estT) + ' °C', 'ajuste 105–110 °C!', 'est-warn']);
        else rows.push(['Estufa ' + Math.round(S.estT) + ' °C', tm + (ST_EST.open ? ' (aberta)' : ''), 'est-ok']);
      } else if (!estOkT && CAPS.some(function (c) { return c.M1 != null && c.M2 == null; })) {
        rows.push(['Estufa ' + Math.round(S.estT) + ' °C', 'ajuste 105–110 °C!', 'est-warn']);
      }
      const hot = CAPS.filter(function (c) { return c.hot && c.slot && c.slot[0] === 'des'; });
      if (hot.length) rows.push(['Dessecador', hm(Math.min.apply(null, hot.map(function (c) { return c.coolH || 0; }))) + ' de 30 min']);
      if (S.sacoH != null && IT.bandeja.lot && IT.bandeja.lot.w > WH + 0.006) rows.push(['Secagem ao ar', hm(S.h - S.sacoH)]);
      return { h: S.h, rows: rows };
    }
    // sugestões para a janela do relógio, conforme o que está correndo
    function timeSugs() {
      const out = [];
      const ins = CAPS.filter(function (c) { return c.slot && c.slot[0] === 'est'; });
      if (ins.length && !ST_EST.open) {
        const mh = Math.min.apply(null, ins.map(function (c) { return c.estOk; }));
        if (mh < 16) out.push(['Até 16 h na estufa', 16 - mh]);
        if (mh < 24) out.push(['Até 24 h na estufa', 24 - mh]);
      }
      const hot = CAPS.filter(function (c) { return c.hot && c.slot && c.slot[0] === 'des'; });
      if (hot.length) out.push(['Até as cápsulas esfriarem', Math.max(0.05, 0.5 - Math.min.apply(null, hot.map(function (c) { return c.coolH || 0; })) + 0.01)]);
      const bd = IT.bandeja.lot;
      if (S.sacoH != null && bd && bd.w > WH + 0.006) out.push(['Até o solo secar ao ar', Math.ceil(14 * Math.log((bd.w - WH) / 0.005))]);
      return out;
    }
    function hm(h) { const t = Math.round(h * 60); return Math.floor(t / 60) + ' h ' + String(t % 60).padStart(2, '0') + ' min'; }
    // o próximo passo: [dica, peça a pegar, onde usar]
    function next(held) {
      if (S.done) return ['A amostra está pronta para os ensaios.', null, null];
      const fase = function (c) {
        if (c.M3 == null) return 0; if (empty(c)) return 1; if (c.M1 == null) return 2; if (c.M2 != null) return 7;
        if (c.slot && c.slot[0] === 'est') return 4;
        return c.estOk < 16 ? 3 : c.hot ? 5 : 6;   // menos de 16 h ainda pede estufa
      };
      const st = CAPS.map(fase), peg = IT.pegador, hc = held && held.kind === 'capsula' ? held : peg.cap;
      // com uma cápsula na mão, a vez é dela; senão, a da primeira que está nessa fase
      const vez = function (k) { return hc && fase(hc) === k ? hc : CAPS.filter(function (c, i) { return st[i] === k; })[0]; };
      // a cápsula quente vai no pegador; a fria, na mão
      const leva = function (c, msg, alvo) {
        if (peg.cap === c) return [msg, 'pegador', alvo];
        return quente(c) ? ['A cápsula C-' + c.n + ' está quente. Pegue com o pegador, em cima da estufa.', 'pegador', c.id] : [msg, c.id, alvo];
      };
      const abra = ['Clique na estufa para abrir a porta.', null, 'est'];
      const foraT = S.estSP < 105 || S.estSP > 110, inEst = st.some(function (s) { return s >= 4; });
      if (st.some(function (s) { return s >= 2 && s < 7; }) || (S.sacoH == null && IT.saco.lot && IT.saco.lot.md > 0.05 && st.every(function (s) { return s < 2; }))) {
        if (!inEst) {
          const s = Math.min.apply(null, st), c = vez(s);
          if (s === 0) return ['Leve a cápsula C-' + c.n + ' vazia à balança de precisão.', c.id, 'balC'];
          if (s === 1) return empty(IT.concha) ? ['Pegue a concha e encha na bacia.', 'concha', 'saco'] : ['Ponha o solo na cápsula C-' + c.n + '.', 'concha', c.id];
          if (s === 2) return ['Leve a cápsula C-' + c.n + ' com solo à balança de precisão.', c.id, 'balC'];
          if (foraT) return ['Ajuste a estufa para 105 °C a 110 °C nos botões + e −.', null, 'est'];
          return ST_EST.open ? leva(c, 'Ponha a cápsula C-' + c.n + ' na estufa.', 'est') : abra;
        }
        const fora = vez(3);
        if (fora) return ST_EST.open ? leva(fora, 'Ponha também a cápsula C-' + fora.n + ' na estufa.', 'est') : abra;
        if (hc && fase(hc) === 5) return leva(hc, 'Ponha a cápsula C-' + hc.n + ' no dessecador para esfriar.', 'des');
        const hot = CAPS.filter(function (c, i) { return st[i] === 5; });
        const solta = hot.filter(function (c) { return !(c.slot && c.slot[0] === 'des'); })[0];
        if (solta) return leva(solta, 'Ponha a cápsula C-' + solta.n + ' no dessecador para esfriar.', 'des');
        const ins = CAPS.filter(function (c, i) { return st[i] === 4; });
        if (ins.length) {
          if (foraT) return ['Ajuste a estufa para 105 °C a 110 °C nos botões + e −.', null, 'est'];
          if (Math.min.apply(null, ins.map(function (c) { return c.estOk; })) < 16) return ST_EST.open ? ['Feche a porta da estufa.', null, 'porta'] : ['Passe o tempo (R) até as cápsulas ficarem de 16 h a 24 h na estufa.', null, null];
          return ST_EST.open ? leva(ins[0], '', 'des') : abra;
        }
        if (hot.length) return ['Passe uns 30 min (R) para as cápsulas esfriarem.', null, null];
        const fria = vez(6);
        if (fria) return ['Leve a cápsula C-' + fria.n + ' fria à balança de precisão.', fria.id, 'balC'];
      }
      const co = IT.concha.lot, sacoCheio = S.sacoH == null && IT.saco.lot && IT.saco.lot.md > 0.05;
      if (co && co.md > 0.001 && co.w > W0 - 0.005 && sacoCheio) return ['Devolva à bacia o solo que sobrou na concha.', 'concha', 'saco'];
      if (sacoCheio) return ['Despeje a bacia na bandeja grande para secar ao ar.', 'saco', 'bandeja'];
      // destorroar, repartir e peneirar não esperam a secagem ao ar
      if (!S.auto) {
        const mo = IT.almofariz, mao = IT.maoB.inMor ? 'maoB' : IT.maoP.inMor ? 'maoP' : null;
        if (empty(mo)) return ['Com a concha, passe uma porção da bandeja para o almofariz.', 'concha', empty(IT.concha) ? 'bandeja' : 'almofariz'];
        if (mo.lot.br < 1) return mao ? ['Segure o clique na mão de gral para destorroar.', null, mao] : ['Ponha a mão de gral com borracha no almofariz.', 'maoB', 'almofariz'];
        return ['Torrões desfeitos. Devolva o solo do almofariz para a bandeja.', 'almofariz', 'bandeja'];
      }
      const bd = IT.bandeja.lot;
      if (bd && bd.md > 0.05 && !S.nsplit) return ['Leve a bandeja grande ao repartidor.', 'bandeja', 'rep'];
      const cheia = SIEVES.filter(function (s) { return s.onF && s.un && s.un.md > 0.001; })[0];
      if (cheia) return ['Pegue o conjunto pelo fundo e segure o clique para peneirar.', 'fundo', null];
      const pans = ['pan1', 'pan2', 'pan3', 'pan4'].map(function (k) { return IT[k]; });
      // repartir pede uma bandeja vazia em cada saída
      const repartir = function (msg, id) {
        const sl = ST.rep.slots, cheiaRep = sl.filter(function (s) { return s.it && !empty(s.it); })[0];
        if (cheiaRep) return ['Tire do repartidor a bandeja com solo e apoie na mesa.', cheiaRep.it.id, null];
        const vazia = pans.filter(function (q) { return empty(q) && !q.slot; })[0];
        if (sl.some(function (s) { return !s.it; }) && vazia) return ['Encaixe uma bandeja pequena vazia no repartidor.', vazia.id, 'rep'];
        return [msg, id, 'rep'];
      };
      const fl = IT.fundo.lot;
      if (fl && fl.md > 0.005) {
        const d = DEST.filter(function (q) { return q.s === fl.sv && !fl.ret && !S.dest[q.k]; })[0];
        if (d && fl.md > d.need * 2.2) return repartir('Há solo demais no fundo para ' + d.n.toLowerCase() + '. Leve ao repartidor para dividir.', 'fundo');
        const vazia = pans.filter(empty)[0];
        return d ? ['Despeje o fundo na bandeja de ' + d.n.toLowerCase() + ', na prateleira.', 'fundo', 'dest:' + d.k] : ['Despeje o fundo numa bandeja pequena vazia.', 'fundo', vazia ? vazia.id : null];
      }
      const d = DEST.filter(function (q) { return !S.dest[q.k]; })[0];
      if (!d) return ['', null, null];
      // porção já peneirada, numa bandeja pequena, para uma das bandejas que faltam
      for (let i = 0; i < DEST.length; i++) {
        const q = DEST[i], b = q.s && !S.dest[q.k] ? pans.filter(function (x) { return !empty(x) && !x.lot.ret && x.lot.sv === q.s && x.lot.md >= q.need * 0.995; })[0] : null;
        if (b && b.lot.md > q.need * 2.2) return repartir('Há solo demais para ' + q.n.toLowerCase() + '. Reparta de novo.', b.id);
        if (b) return ['Despeje a porção na bandeja de ' + q.n.toLowerCase() + ', na prateleira.', b.id, 'dest:' + q.k];
      }
      const p = pans.filter(function (q) { 
        if (empty(q) || q.lot.ret) return false;
        if (!d.s) return !q.lot.sv && !q.lot.moido && q.lot.md >= d.need * 0.995;
        const antes = q.lot.sv ? PASS[q.lot.sv] || 0 : 1;   // já passou numa mais grossa: rende mais na fina
        return PASS[d.s] < antes && q.lot.md * PASS[d.s] / antes >= d.need * 0.995;
      }).sort(function (a, b) { return a.lot.md - b.lot.md; })[0];
      if (!d.s) {
        if (p && p.lot.md > d.need * 2.2) return repartir('A granulometria pede cerca de 1 kg. Reparta esta porção de novo.', p.id);
        return ['Despeje uma porção sem peneirar na bandeja de granulometria.', p ? p.id : null, 'dest:gra'];
      }
      const pen = SIEVES.filter(function (s) { return s.size === d.s; })[0], outra = SIEVES.filter(function (s) { return s.onF && s !== pen; })[0];
      const comRet = held && held.kind === 'sieve' && sieveAll(held) ? held : SIEVES.filter(function (s) { return s !== pen && sieveAll(s); })[0];
      if (comRet) {
        const bacia = !naoMistura(sieveAll(comRet), IT.saco);
        return ['Devolva o que ficou na ' + comRet.name.toLowerCase() + (bacia ? ' à bacia.' : ' à bandeja grande.'), comRet.id, bacia ? 'saco' : 'bandeja'];
      }
      if (held && held.kind === 'sieve' && held !== pen) return ['Guarde a ' + held.name.toLowerCase() + ' no suporte.', held.id, 'rack'];
      if (outra) return ['Tire a ' + outra.name.toLowerCase() + ' do fundo e guarde no suporte.', outra.id, 'rack'];
      if (!pen.onF) return [d.n + ' pede o que passa em ' + d.s + ': ponha essa peneira sobre o fundo.', pen.id, 'fundo'];
      return ['Despeje uma porção na peneira de ' + d.s + '.', p ? p.id : null, pen.id];
    }

    // o que pode ter saído errado: aparece no menu durante o ensaio e no resumo no fim
    function issues() {
      const out = [];
      const u = umid();
      if (S.done && !u) out.push('A umidade natural não foi determinada.');
      else if (S.done && u && u.n < 3) out.push('A umidade natural saiu de ' + u.n + ' cápsula(s); a norma pede ao menos três.');
      if (CAPS.some(function (c) { return c.M2 != null && c.estAt < 16; })) out.push('Alguma cápsula saiu da estufa antes de 16 h entre 105 °C e 110 °C.');
      if (CAPS.some(function (c) { return c.estLow > 0.25; })) out.push('Parte da secagem na estufa foi abaixo de 100 °C. Para este solo a norma pede de 105 °C a 110 °C (60 °C a 65 °C só para solos orgânicos).');
      if (CAPS.some(function (c) { return c.estHigh > 0.5; })) out.push('A estufa passou de 115 °C com cápsulas dentro.');
      if (CAPS.some(function (c) { return c.hM1 != null && S.sacoH != null && c.hM1 > S.sacoH; })) out.push('Parte das cápsulas foi enchida depois de começar a secagem ao ar.');
      if (S.porc) out.push('A mão de gral de porcelana quebrou grãos. A norma pede mão revestida de borracha.');
      if (S.warnMass && !S.done) out.push('Sobrou menos solo do que as bandejas que faltam pedem. Reinicie o ensaio pelo menu.');
      return out;
    }
    // passo a passo do ensaio, com o que já foi feito
    function steps() {
      const n = function (f) { return CAPS.filter(f).length; };
      const bd = IT.bandeja.lot;
      return SYS.steps([
        ['Pesar as três cápsulas vazias na balança de precisão', n(function (c) { return c.M3 != null; }), 3],
        ['Encher cada cápsula com a concha e pesar com o solo úmido', n(function (c) { return c.M1 != null; }), 3],
        ['Ajustar a estufa para 105 °C a 110 °C', S.estSP >= 105 && S.estSP <= 110 ? 1 : 0, 1],
        ['Deixar as cápsulas de 16 h a 24 h na estufa', n(function (c) { return c.estOk >= 16; }), 3],
        ['Esfriar no dessecador e pesar as cápsulas secas', n(function (c) { return c.M2 != null; }), 3],
        ['Despejar a bacia na bandeja grande e secar ao ar', S.sacoH != null && !(bd && bd.w > WH + 0.006) ? 1 : 0, 1],
        ['Destorroar no almofariz com a mão de gral de borracha', S.auto ? 1 : 0, 1],
        ['Repartir a amostra no repartidor', S.nsplit ? 1 : 0, 1],
        ['Peneirar e encher as quatro bandejas da prateleira', DEST.filter(function (d) { return S.dest[d.k]; }).length, 4]
      ]);
    }

    function infoText(k) {
      const it = IT[k], s = ST[k];
      if (s) {
        if (s.dest) { const l = S.dest[s.dest.k]; return [s.name, s.dest.use + (l ? ' Pronta: ' + fmtG(l.md) + ' seco.' : '')]; }
        if (k === 'est') return [s.name, 'Está a ' + Math.round(S.estT) + ' °C. ' + s.info];
        if (k === 'des') return [s.name, s.info];
        return [s.name, s.info];
      }
      if (!it) return null;
      const m = mass(it.lot);
      switch (it.kind) {
        case 'saco': return ['Bacia com a amostra SP-01', S.sacoH != null ? (m > 0.005 ? 'Com ' + fmtG(m) + (it.lot.ret ? ' de grãos retidos na peneira de ' + it.lot.ret + '. Pode ficar aqui para descarte, ir ao almofariz ou a uma peneira mais grossa.' : ' de solo.') : 'Vazia.') : 'Amostra A3 (1,00 a 1,45 m). ' + (m > 0.05 ? 'Cerca de ' + num(m, 1) + ' kg com torrões.' : 'Vazia.')];
        case 'concha': return ['Concha', 'Leva cerca de 600 g. ' + (m > 0.0005 ? 'Agora tem ' + fmtG(m) + '.' : 'Vazia.')];
        case 'capsula': {
          let t = it.M3 == null ? 'Ainda não foi pesada vazia.' : 'Vazia: ' + num(it.M3, 2) + ' g.';
          if (it.M1 != null) t += ' Com solo úmido: ' + num(it.M1, 2) + ' g.';
          if (it.slot && it.slot[0] === 'est') t += ' Na estufa há ' + Math.floor(it.estH) + ' h (' + Math.floor(it.estOk) + ' h entre 105 °C e 110 °C).';
          else if (it.hot) t += ' Quente.';
          return [it.name, t];
        }
        case 'bandeja': return ['Bandeja grande', (m > 0.05 ? num(m, 1) + ' kg de solo. ' : 'Sem solo. ') + 'Vazia pesa ' + num(it.tare, 2) + ' kg.'];
        case 'almofariz': return ['Almofariz', m > 0.01 ? (it.lot.br < 1 ? 'Com torrões.' : 'Solo destorroado.') : 'Vazio.'];
        case 'pegador': return [it.name, it.cap ? 'Com a cápsula C-' + it.cap.n + '. Q deixa na bancada.' : 'Tira da estufa uma cápsula quente por vez.'];
        case 'mao': return [it.name, it.rubber ? 'Ponta revestida de borracha.' : 'Ponta de porcelana.'];
        case 'pan': return ['Bandeja pequena', m > 0.005 ? fmtG(it.lot.md) + ' seco' + (it.lot.sv && it.lot.sv !== 'mist' ? ', < ' + it.lot.sv : '') + '.' : 'Vazia.'];
        case 'sieve': return [it.name, it.ret > 1e-5 ? 'Com ' + fmtG(it.ret) + ' de grãos retidos. Devolva à bacia antes de guardar.' : it.onF ? 'Sobre o fundo.' : 'Ponha sobre o fundo para peneirar.'];
        case 'fundo': return ['Fundo', m > 0.005 ? fmtG(it.lot.md) + ' seco.' : 'Vazio.'];
      }
      return [it.name, ''];
    }

    function reset() {
      S = fresh();
      sc.resetSeed();
      bal.cancel();
      homeAll();
    }

    const G = SYS.guide(IT, next);
    // o quadro branco tem 6 linhas para as 9 etapas
    function boardSteps() {
      const s = steps(), d = function (a, b) { return { done: s[a].done && s[b == null ? a : b].done }; };
      return [d(0, 1), d(2, 3), d(4), d(5), d(6), d(7, 8)];
    }
    return {
      getState: function () { return S; },
      reset: reset,
      mass: mass,
      empty: empty,
      unseat: unseat,
      slotPos: slotPos,
      freeSlot: freeSlot,
      readouts: readouts,
      lastR: lastR,
      logCap: logCap,
      wCap: wCap,
      umid: umid,
      resolve: resolve,
      returnHome: returnHome,
      pestlePose: pestlePose,
      grind: grind,
      shake: shake,
      advance: advance,
      putInDes: putInDes,
      putInDesMany: putInDesMany,
      takeManyFromDes: takeManyFromDes,
      sieveAll: sieveAll,
      checkMass: checkMass,
      takeFromDes: takeFromDes,
      estCheck: estCheck,
      placeEst: placeEst,
      setDoor: setDoor,
      clockInfo: clockInfo,
      timeSugs: timeSugs,
      hm: hm,
      session: session, next: G.next, hintText: G.hintText, guideTarget: G.guideTarget,
      lift: lift, land: land, onPick: onPick, quente: quente, guardaPeg: guardaPeg, holdKind: holdKind, heldHoldKind: heldHoldKind, isPlaced: isPlaced, boardSteps: boardSteps,
      readings: function () { return lastR; },
      issues: issues,
      steps: steps,
      reading: reading,
      estAdjust: estAdjust,
      tickReal: tickReal,
      infoText: infoText,
      fmt: { num: num, fmtG: fmtG, pct: pct }
    };
  }

  root.EduSolosAmoRules = createAmoRules;
})(this);
