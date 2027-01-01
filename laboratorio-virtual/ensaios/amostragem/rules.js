// Ensaio 1, Amostragem e preparação: regras e lógica pura (NBR 6457:2024).
// As contas de lote e os números para a tela vêm de engine/soil.js.
(function (root) {
  function createAmoRules(sc, an, hud, cb) {
    const IT = sc.IT, ST = sc.ST, CAPS = sc.CAPS, SIEVES = sc.SIEVES, DEST = sc.DEST;
    const ST_EST = sc.ST_EST, ST_DES = sc.ST_DES;
    const Z = sc.Z, qx = sc.qx, qy = sc.qy, RZ = sc.RZ || 0, W0 = sc.W0, WH = sc.WH, DRY0 = sc.DRY0, MAO_X = sc.MAO_X, PASS = sc.PASS;
    const posOf = sc.posOf, setPos = sc.setPos, paint = sc.paint, lvl = sc.lvl;
    const sm = an.sm, lerp = an.lerp, anim = an.anim, seq = an.seq, glide = an.glide;

    const SO = root.EduSolosSoil, num = SO.fmt.num, fmtG = SO.fmt.fmtG, pct = SO.fmt.pct;

    const SYS = root.EduSolosSystems;
    const S = fresh();

    function fresh() {
      return { warnMass: false, h: 0, auto: false, mao: null, nsplit: 0, dest: {}, parc: {}, porc: false, sacoH: null, ar1: null, arH: null, done: false, logs: [], warnedPorc: false, ar0: null, morDone: false,
        // estufa: temperatura escolhida nos botões; começa a 60 °C, como se viesse de um solo orgânico.
        // Ela já está na temperatura marcada (sem esperar aquecer), então estT acompanha estSP.
        estSP: 95, estT: 95 };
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
      if (it.slot[0] === 'est') { if (it.estH >= x.ESQUENTA) it.hot = true; else it.estH = it.estOk = it.estLow = it.estHigh = 0; }
      it.slot = null;
      it.show();
    }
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
      x.pinca.largar(IT.pegador); IT.pegador.abre(0.3);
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
      x.forno.reset();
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

    function resolve(h, tg) {
      if (!tg) return null;
      const t = IT[tg], s = ST[tg];
      if (h.kind === 'pegador') return x.resolvePeg(h, tg, t, s);
      const hm = mass(h.lot);
      const full = !empty(h) && !(h.kind === 'sieve');
      if (s) {
        if (s.dest) {
          if (!full || h.kind === 'saco' || h.kind === 'bandeja' || h.kind === 'almofariz' || h.kind === 'capsula' || h.kind === 'mao' || h.kind === 'tampa') {
            return { label: 'Não vai aí', msg: h.kind === 'capsula' ? null : 'Use a concha, uma bandeja pequena ou o fundo para levar a porção.' };
          }
          const why = x.destRule(h.lot, s.dest);
          if (why) return { label: 'Não dá', msg: why };
          return { label: 'Despejar na bandeja de ' + s.dest.n.toLowerCase(), go: function () { pour(h, s, function () { x.fillDest(s.dest, h); }); } };
        }
        if (tg === 'rep') {
          if (h.kind === 'pan') {
            const i = freeSlot('rep');   // com uma saída livre, a bandeja encaixa, vazia ou com solo
            if (i >= 0) return { label: 'Encaixar no repartidor', fit: [slotPos('rep', i), [0, 0, 0]], go: function () { seatGlide(h, 'rep', i); } };
            if (empty(h)) return { label: 'Posição ocupada', msg: 'As duas saídas do repartidor já têm bandeja.' };
          }
          if (!full || h.kind === 'capsula' || h.kind === 'saco') return { label: 'Não vai aí', msg: h.kind === 'saco' ? 'O solo da bacia ainda está úmido e com torrões.' : h.kind === 'sieve' ? 'O que ficou na peneira não se reparte. ' + devolve(h) : h.kind === 'fundo' || h.kind === 'pan' || h.kind === 'bandeja' ? 'Não há solo aqui para repartir.' : 'O repartidor recebe o solo de uma bandeja ou do fundo.' };
          if (ST.rep.slots.some(function (x) { return !x.it; })) return { label: 'Falta bandeja', msg: 'Ponha uma bandeja pequena vazia em cada saída do repartidor.' };
          if (ST.rep.slots.some(function (x) { return x.it && !empty(x.it); })) return { label: 'Bandeja cheia', msg: 'Esvazie ou troque a bandeja com solo sob o repartidor antes de dividir.' };
          if (h.lot.br < 0.99) return { label: 'Não dá', msg: 'Desfaça os torrões antes de repartir.' };
          return { label: 'Despejar no repartidor', go: function () { pour(h, s, function () { x.split(h); }); } };
        }
        if (aceita(s, h)) {
          if (tg === 'est') {
            if (!ST_EST.open) return { label: 'Abra a estufa antes', msg: 'Clique na estufa para abrir a porta.' };
            const why = x.estCheck(h);
            if (why) return { label: 'Não dá', msg: why };
            return { label: 'Pôr na estufa', fit: [slotPos('est', freeSlot('est')), [0, 0, 0]], go: function () { x.placeEst(h); } };
          }
          if (tg === 'balC' && h.hot) return { label: 'Ainda quente', msg: 'Deixe esfriar no dessecador antes de pesar.' };
          const i = freeSlot(tg);
          if (i < 0) return { label: 'Não cabe', msg: s.name + ' já está ocupada.' };
          if (tg === 'des') {
            if (h.M1 == null || h.estH < x.ESQUENTA) return { label: 'Passe na estufa antes', msg: 'Pese a cápsula com solo úmido e seque na estufa antes de levar ao dessecador.' };
            return { label: 'Pôr no dessecador', fit: [slotPos('des', i), [0, 0, 0]], go: function () { x.putInDes(h, i); } };
          }
          if (tg === 'rack' && x.sieveAll(h)) return { label: 'Ainda tem solo', msg: 'Esta peneira ainda tem solo. ' + devolve(h) };
          const lb = { est: 'Pôr na estufa', des: 'Pôr no dessecador', balC: 'Pesar', balP: 'Pôr na balança', balS: 'Pôr na balança', rack: 'Guardar a peneira' }[tg];
          return { label: lb, sempre: tg === 'rack', fit: [slotPos(tg, i), [0, 0, 0]], go: function () { seatGlide(h, tg, i); } };
        }
        return { label: 'Não vai aí' };
      }
      if (!t || t === h) return null;
      if (h.kind === 'concha' && empty(h)) {
        if (['saco', 'bandeja', 'almofariz', 'pan', 'fundo'].indexOf(t.kind) >= 0) {
          if (empty(t)) return { label: 'Está vazio' };
          if (t.kind === 'almofariz' && (IT.maoB.inMor || IT.maoP.inMor)) return { label: 'Não dá', msg: 'Tire a mão de gral do almofariz antes.' };
          if (t.kind === 'bandeja' && x.umido(t.lot)) return { label: 'O solo ainda está úmido', msg: 'Deixe secar ao ar antes de destorroar: passe o tempo (R).' };
          return { label: 'Encher a concha', go: function () { scoop(h, t); } };
        }
        if (t.kind === 'sieve' && x.sieveAll(t)) return { label: 'Encher a concha', go: function () { scoop(h, t); } };
        return { label: 'Não vai aí' };
      }
      if (h.kind === 'mao') {
        if (t.kind !== 'almofariz') return { label: 'Não vai aí' };
        if (IT.maoB.inMor || IT.maoP.inMor) return { label: 'Já tem uma', msg: 'Já há uma mão de gral no almofariz.' };
        return { label: 'Pôr no almofariz', fit: [[x.morC()[0] + 2, x.morC()[1], x.morC()[2] + 7.2], [0, 0, -0.18]], go: function () { x.putPestle(h); } };
      }
      if (h.kind === 'tampa') {
        if (t.kind === 'sieve' && t.onF) {
          if (t.tampa) return { label: 'Já está tampada' };
          return { label: 'Tampar a peneira', fit: [[posOf(t)[0], posOf(t)[1], posOf(t)[2] + 5.9], [0, 0, 0]], go: function () { x.putTampa(h, t); } };
        }
        return { label: 'Encaixe sobre a peneira' };
      }
      if (h.kind === 'sieve') {
        if ((t.kind === 'bandeja' || t.kind === 'pan' || t.kind === 'saco') && x.sieveAll(h)) {
          const nm = x.naoMistura(x.sieveAll(h), t); if (nm) return nm;
          return { label: 'Devolver o solo da peneira', go: function () { pour(h, t, function () { t.lot = mix(t.lot, x.sieveTake(h, 1e9)); h.show(); t.show(); readouts(); }); } };
        }
        if ((t.kind === 'bandeja' || t.kind === 'saco')) return { label: 'A peneira está vazia' };
        if (t.kind === 'fundo') {
          if (t.sieve) return { label: 'Já tem peneira', msg: 'O fundo já tem uma peneira em cima.' };
          return { label: 'Encaixar no fundo', fit: [[posOf(t)[0], posOf(t)[1], posOf(t)[2] + 3.6], [0, 0, 0]], go: function () { x.putSieve(h); } };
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
            rate: 0.03, min: 0.045, max: 0.065, level: function () { return mass(t.lot); },
            add: function (dv) { moveSoil(h, t, dv); },
            left: function () { return mass(h.lot); }, mais: { de: function () { const b = IT.saco, q = posOf(b); return mass(b.lot) > 0.03 && t.lot && Math.abs(b.lot.w - t.lot.w) < 0.02 ? [q[0], q[1], q[2] + Math.min(b.lip, 8)] : null; }, pega: function () { moveSoil(IT.saco, h, Math.min(0.6, mass(IT.saco.lot))); return mass(h.lot) > 0; } }, gauge: function (v) { return SYS.dose(v, 0.045, 0.055, num(v * 1000, 0) + ' g', 'Uns 45 g bastam'); },
            ok: function () { if (t.lot) t.lot.w = Math.max(0.05, t.lot.w + capWOff); t.show(); if (t.slot && t.slot[0] === 'balC') bal.start('balC', t); },
            msg: { start: 'Segure o clique para pôr o solo e solte perto de 45 g.', below: 'Ainda é pouco solo. Segure o clique para pôr mais.', over: 'A cápsula encheu.', empty: 'A concha esvaziou. Encha de novo para completar.' }
          }));
        } };
      }
      if (t.kind === 'almofariz') {
        if (['concha', 'pan', 'fundo'].indexOf(h.kind) < 0) return { label: 'Grande demais', msg: 'Use a concha para pôr uma porção no almofariz.' };
        if (x.umido(h.lot)) return { label: 'O solo ainda está úmido', msg: 'Solo úmido não se destorroa. Seque ao ar na bandeja grande antes.' };
        if (mass(t.lot) > 0.9) return { label: 'Cheio' };
        if (IT.maoB.inMor || IT.maoP.inMor) return { label: 'Não dá', msg: 'Tire a mão de gral do almofariz antes.' };
        return { label: 'Pôr no almofariz', go: function () { pour(h, t, function () { moveSoil(h, t, Math.min(hm, 0.9 - mass(t.lot))); if (t.lot && t.lot.ret) { t.lot.br = 0; t.show(); } }); } };
      }
      const nm = ['bandeja', 'pan', 'saco', 'fundo', 'almofariz'].indexOf(t.kind) >= 0 ? x.naoMistura(h.lot, t) : null;
      if (nm) return nm;
      if (t.kind === 'bandeja') {
        if (['saco', 'concha', 'almofariz', 'pan', 'fundo'].indexOf(h.kind) < 0) return { label: 'Não vai aí' };
        return { label: 'Despejar na bandeja', go: function () { pour(h, t, function () { moveSoil(h, t, hm); x.afterMor(h); if (h.kind === 'saco' && S.sacoH == null) x.startAir(); }); } };
      }
      if (t.kind === 'saco') {
        if (h.kind !== 'concha' || (!h.lot.ret && (h.lot.br > 0 || h.lot.w < W0 - 0.005))) return { label: 'Não vai aí', msg: 'Este solo já foi preparado. Devolva à bandeja grande.' };
        return { label: 'Devolver à bacia', go: function () { pour(h, t, function () { moveSoil(h, t, hm); }); } };
      }
      if (t.kind === 'pan') {
        if (['concha', 'almofariz', 'pan', 'fundo'].indexOf(h.kind) < 0) return { label: 'Não vai aí' };
        if (t.slot && t.slot[0] === 'rep') return { label: 'Despeje no repartidor', msg: 'Para dividir, despeje em cima do repartidor.' };
        return { label: 'Despejar na bandeja', go: function () { pour(h, t, function () { moveSoil(h, t, hm); x.afterMor(h); }); } };
      }
      if (t.kind === 'sieve') {
        if (!t.onF) return { label: 'Encaixe antes', msg: 'Ponha a peneira sobre o fundo antes de despejar.' };
        if (t.tampa) return { label: 'Tire a tampa', msg: 'Tire a tampa da peneira antes de despejar o solo.' };
        if (['concha', 'pan'].indexOf(h.kind) < 0) return { label: 'Não vai aí', msg: h.kind === 'bandeja' ? 'Reparta antes; a peneira recebe uma porção por vez.' : null };
        if (h.lot.br < 0.99) return { label: 'Não dá', msg: 'Desfaça os torrões antes de peneirar.' };
        const f = x.passa(h.lot, t.size);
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
    // onde cabe o que está na peneira: na bacia vazia ou com o mesmo retido; senão, na bandeja
    function devolve(h) { const l = x.sieveAll(h); return !l ? '' : 'Ponha ' + (!x.naoMistura(l, IT.saco) ? 'na bacia.' : !x.naoMistura(l, IT.bandeja) ? 'na bandeja grande.' : 'numa bandeja pequena vazia.'); }
    function moveSoil(a, b, m) {
      if (!a.lot || m <= 0) return;
      const p = take(a.lot, m);
      b.lot = mix(b.lot, p);
      if (a.lot.md < 1e-5) a.lot = null;
      a.show(); b.show();
      readouts(); logCap();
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
    function pour(h, tgt, mid) {
      const a = tgt.anchor ? tgt.anchor : (function () { const p = tgt.g ? posOf(tgt) : [0, 0, 0]; return [p[0], p[1], p[2] + (tgt.lip || 4)]; })();
      const back = h.origin;
      // enquanto cai, o solo baixa de um lado e sobe do outro; as massas de verdade só mudam no fim (mid)
      const de = h.kind === 'sieve' ? x.sieveAll(h) : h.lot, vivo = de && tgt.show && ['un', 'ret', 'lot'].some(function (k) { return k in tgt; }), cabe = tgt.kind === 'almofariz' ? Math.min(1, Math.max(0, 0.9 - mass(tgt.lot)) / Math.max(1e-6, mass(de))) : 1;
      function previa(p) {
        const a0 = { lot: h.lot, un: h.un, ret: h.ret }, b0 = { lot: tgt.lot, un: tgt.un }, k = p * cabe, cp = function (l, f) { return l ? Object.assign({}, l, { md: l.md * f }) : l; };
        if (h.kind === 'sieve') { h.un = cp(h.un, 1 - k); h.ret = (h.ret || 0) * (1 - k); } else h.lot = cp(h.lot, 1 - k);
        const m = cp(de, k); if (m.md > 1e-6) { if (tgt.kind === 'sieve') tgt.un = mix(cp(tgt.un, 1), m); else tgt.lot = mix(cp(tgt.lot, 1), m); }
        h.show(); tgt.show(); h.lot = a0.lot; if (h.kind === 'sieve') { h.un = a0.un; h.ret = a0.ret; } tgt.lot = b0.lot; if (tgt.kind === 'sieve') tgt.un = b0.un;
      }
      an.pourTo(h, a, {
        lot: h.kind === 'sieve' ? x.sieveAll(h) : h.lot ? Object.assign({}, h.lot) : null,
        onProgress: vivo ? previa : null,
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
          if (t.kind === 'sieve') { h.lot = x.sieveTake(t, 0.6); t.show(); h.show(); }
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

    function advance(dh) {
      S.h += dh;
      if (S.sacoH != null) ['bandeja', 'concha', 'almofariz', 'pan1', 'pan2', 'pan3', 'pan4', 'fundo'].forEach(function (k) {
        const l = IT[k].lot; if (l && l.w > WH) { SO.airDry(l, WH, dh); IT[k].show(); }
      });
      const bd = IT.bandeja.lot; if (S.sacoH != null && S.ar1 == null && bd && !x.umido(bd)) { S.ar1 = mass(bd); S.arH = S.h - S.sacoH; hud.toast('O solo secou ao ar. Já pode destorroar.', 'ok'); }
      if (!ST_EST.open) ST.est.slots.forEach(function (s) {
        const c = s.it; if (!c) return;
        const w = x.forno.seca(c, c.lot ? c.lot.w : 0, dh);
        if (c.lot) { c.lot.w = w; c.show(); }
      });
      if (!ST_DES.open) ST.des.slots.forEach(function (s) {
        const c = s.it; if (!c || !c.hot) return;
        c.coolH = (c.coolH || 0) + dh;
        if (c.coolH >= 0.49) { c.hot = false; c.show(); hud.toast('A cápsula C-' + c.n + ' esfriou no dessecador.', 'ok'); }
      });
      readouts();
      if (cb && cb.onCad && S.sacoH != null) {
        const cadMin = Math.floor((S.h - S.sacoH) * 60);
        if (cadMin !== S._cadMin) { S._cadMin = cadMin; cb.onCad(); }
      }
    }
    function tickReal(dt) {
      bal.tick(dt); session.tick(dt); x.pinca.tick(IT.pegador); x.forno.tick(dt);
    }

    function reset() {
      Object.assign(S, fresh());
      sc.resetSeed();
      bal.cancel();
      homeAll();
    }

    // ---- o que as partes do ensaio enxergam: x tem a base e o que cada parte devolve
    const x = { SYS: SYS, sc: sc, an: an, cb: cb, bal: bal, glide: glide, ST_DES: ST_DES, anim: anim, lerp: lerp, sm: sm, ST: ST, seq: seq, empty: empty, S: S,
      hud: hud, ST_EST: ST_EST, fmtG: fmtG, PASS: PASS, IT: IT, mass: mass, mix: mix, take: take, paint: paint, lvl: lvl, DEST: DEST, lot: lot,
      WH: WH, SIEVES: SIEVES, posOf: posOf, setPos: setPos, pct: pct, CAPS: CAPS, W0: W0, num: num, slotPos: slotPos, unseat: unseat,
      freeSlot: freeSlot, readouts: readouts, note: note, umid: umid, resolve: resolve, seatGlide: seatGlide };
    Object.assign(x, root.EduSolosAmoEstufa(x));
    Object.assign(x, root.EduSolosAmoPreparo(x));
    Object.assign(x, root.EduSolosAmoGuia(x));

    const G = SYS.guide(IT, x.next);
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
      pestlePose: x.pestlePose,
      grind: x.grind,
      shake: x.shake,
      advance: advance,
      putInDes: x.putInDes,
      putInDesMany: x.putInDesMany,
      takeManyFromDes: x.takeManyFromDes,
      sieveAll: x.sieveAll,
      checkMass: x.checkMass,
      takeFromDes: x.takeFromDes,
      estCheck: x.estCheck,
      placeEst: x.placeEst,
      setDoor: x.setDoor,
      clockInfo: x.clockInfo,
      timeSugs: x.timeSugs,
      hm: x.hm,
      session: session, next: G.next, hintText: G.hintText, guideTarget: G.guideTarget,
      lift: lift, land: land, onPick: x.onPick, quente: x.quente, guardaPeg: x.guardaPeg, holdKind: holdKind, heldHoldKind: heldHoldKind, isPlaced: isPlaced, boardSteps: x.boardSteps,
      readings: function () { return lastR; },
      issues: x.issues,
      steps: x.steps,
      reading: reading,
      estAdjust: x.estAdjust,
      tickReal: tickReal,
      infoText: x.infoText,
      fmt: { num: num, fmtG: fmtG, pct: pct }
    };
  }

  root.EduSolosAmoRules = createAmoRules;
})(this);
