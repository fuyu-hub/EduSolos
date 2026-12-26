// Ensaio 3, Umidade por métodos rápidos: as regras. Três métodos com a mesma amostra úmida, como o Samuel
// desenhou (19/12/2026):
//   speedy     DNIT 456/2025-ME: pesar a amostra no recipiente, pôr no speedy com as esferas e a ampola de
//              carbureto, fechar e agitar até o ponteiro parar; a pressão vai para a curva do aparelho.
//              Leitura abaixo de 0,2 kgf/cm² (20 kPa) ou acima de 1,5 kgf/cm² (150 kPa): repetir com outra massa.
//              Longe do fogo: o gás é inflamável.
//   álcool     DNER-ME 088/94 (cancelada em 10/06/2025, mantida como base): pesar o pote vazio e com o solo,
//              pôr álcool, acender com o fósforo e mexer com a espátula até apagar; repetir até secar
//              (2 a 3 vezes) e pesar.
//   frigideira DNIT 456/2025-ME: pesar a frigideira com a espátula (tara) e com a amostra, levar ao fogareiro
//              aceso com o fósforo, mexer com a espátula para secar sem queimar, ver no vidro se ainda sai
//              vapor e pesar, alternando fogo e pesagem até a massa ficar constante.
// A referência é a umidade em estufa do ensaio 1 (o mesmo solo). Valores de exemplo, para conferir.
(function (root) {
  const KSP = 0.38;          // kgf/cm² por grama de água na garrafa (curva de calibração de exemplo)
  // solo posto aos poucos com a concha: g por segundo, mínimo para valer, até onde está bom e o que cabe
  const DOSE = {
    rec: { rate: 6, min: 6, bom: 20, max: 20, alvo: 'O método pede de 6 a 20 g' },
    pote: { rate: 26, min: 50, bom: 60, max: 70, alvo: 'O método pede uns 50 g' },
    frig: { rate: 90, min: 200, bom: 230, max: 260, alvo: 'O método pede uns 200 g' }
  };
  const ALC = { min: 12, bom: 26, max: 40, rate: 9 };   // mL: o que cobre a amostra, o que já é demais e o que cabe
  const BURN_ML = 0.5;       // segundos de chama por mL de álcool
  const FRIG_MIN = 195;      // menos que isto na frigideira ainda não conta como amostra (o método pede uns 200 g)
  function fmt(v, d) { return (Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d).replace('.', ','); }

  function createUmiRules(sc, an, hud, cb) {
    const IT = sc.IT, ST = sc.ST, SOIL = sc.SOIL, W0 = SOIL.W0;
    const S = {};

    function reset() {
      Object.assign(S, {
        h: 0, logs: [], done: false, issues: [], warnCte: false,
        spd: { st: 'fechado', tare: null, m: null, mw: 0, md: 0, p: 0, reads: [] },
        alc: { P1: null, P1esp: false, P2: null, P3: null, burns: 0, burning: false, burnT: 0, stirT: 0, alcIn: false, vol: 0, w: null },
        frig: { mt: null, mtEsp: false, mta: null, dry: [], heatT: 0, idleStir: 0, queima: 0, glassOk: false, warnDry: false, dryT: 0, vt: 0, hw: 0, cte: false, w: null },
        fog: { lit: false },
        stir: null
      });
      if (x.resetGuia) x.resetGuia();
      ['rec', 'pote', 'frig'].forEach(function (id) { const it = IT[id]; it.c = { md: 0, mw: 0, mw0: 0, ex: 0 }; it.on = it.home || null; showC(it); });
      // a espátula volta para a bancada, fora de qualquer recipiente
      const e = IT.esp;
      if (e.g.parent !== sc.root3) sc.root3.attach(e.g);
      x.esp.reset();
      e.inC = null; e.g.rotation.set(0, 0, 0);
      // speedy fechado, com a tampa no lugar; frasco de álcool tampado; caixa de fósforos fechada
      sc.SK.cap.position.copy(sc.CAP0); sc.SK.cap.rotation.set(0, 0, 0);
      sc.spheresFly.forEach(function (b) { b.visible = false; }); sc.capFly.visible = false;
      if (IT.alcool.capG.parent !== IT.alcool.g) IT.alcool.g.attach(IT.alcool.capG);
      IT.alcool.capG.position.set(0, 14.2, 0); IT.alcool.capG.rotation.set(0, 0, 0); IT.alcool.capG.visible = true;
      const fo = IT.fosforo;
      if (fo.palito.parent !== fo.g) fo.g.attach(fo.palito);
      fo.palito.visible = false; fo.gaveta.position.set(0, 0, 0);
      IT.concha.load = 0; IT.concha.show();
      IT.pote.alc.visible = false; IT.pote.fl.visible = false;
      IT.frig.vapor.visible = false;
      ST.fog.fl.visible = false;
      IT.fosforo.fl.visible = false;
      IT.vidro.embM.opacity = 0;
      sc.spSoil.visible = false;
      sc.SK.needle.rotation.y = 0.9;
      sc.SK.sp.rotation.set(0, 0, 0); sc.SK.sp.position.copy(sc.SP0);
      bal.cancel();
      paintBal();
    }
    function log(t) { S.logs.push(t); cb.onCad(); }
    function issue(t) { if (S.issues.indexOf(t) < 0) S.issues.push(t); }
    function regrab(it) { cb.onRegrab(it); }
    function top(id, dz) {
      const it = IT[id];
      if (it) { const p = sc.posOf(it); return [p[0], p[1], p[2] + it.lip + (dz || 0)]; }
      const a = ST[id].anchor; return [a[0], a[1], a[2] + (dz || 0)];
    }

    // ================================================= recipientes e balanças
    function espIn(it) { return IT.esp.inC === it.id; }
    function gross(it) { return it.tare + it.c.md + it.c.mw - it.c.ex + (it.id === 'pote' ? S.alc.vol * 0.789 : 0) + (espIn(it) ? IT.esp.mass : 0); }
    function hasSoil(it) { return it.c.md > 0.05; }
    function dryFrac(it) { return it.c.mw0 > 0 ? 1 - it.c.mw / it.c.mw0 : 0; }
    function showC(it) { sc.showSoil(it, it.c.md + it.c.mw, dryFrac(it), it.id === 'pote' && S.alc && S.alc.alcIn); }
    function reading(stId) {
      const st = ST[stId];
      const its = ['rec', 'pote', 'frig'].map(function (k) { return IT[k]; }).filter(function (it) { return it.on === stId; });
      const g = its.reduce(function (a, it) { return a + gross(it); }, 0);
      return { g: g, over: g > st.cap, txt: g > st.cap ? '-OL-' : fmt(Math.floor(g / st.d + 1e-6) * st.d, st.d === 0.01 ? 2 : 1) };
    }
    const lastR = {};
    const bal = root.EduSolosSystems.balance({
      read: function (st) { return reading(st).g; }, over: function (st) { return reading(st).over; },
      show: function () { paintBal(); }, done: function (st, it) { weigh(it); }
    });
    function onBal(it) { return it.on === 'bal' || it.on === 'balG'; }
    function paintBal() {
      ['bal', 'balG'].forEach(function (k) {
        const st = ST[k], mov = bal.moving(k), dec = st.d === 0.01 ? 2 : 1, txt = mov ? fmt(bal.disp(k), dec) : reading(k).txt;
        st.slots[0].it = ['rec', 'pote', 'frig'].map(function (q) { return IT[q]; }).filter(function (q) { return q.on === k; })[0] || null;
        st.tex.userData.paint(txt, !mov);
        lastR[k] = txt + ' g' + (mov ? ' · …' : st.slots[0].it ? ' · ESTÁVEL' : '');
      });
    }
    function rd(stId) { const st = ST[stId]; return Math.floor(reading(stId).g / st.d + 1e-6) * st.d; }

    // pesagem: o que a balança mostra fica anotado conforme o estado do recipiente
    function weigh(it) {
      const st = it.on, g = rd(st);
      if (it.id === 'rec') {
        if (!hasSoil(it)) { if (S.spd.tare == null) log('Speedy: recipiente vazio, ' + fmt(g, 2) + ' g.'); S.spd.tare = g; return; }
        if (S.spd.tare == null) { issue('A amostra do speedy foi pesada sem pesar o recipiente vazio antes.'); S.spd.tare = it.tare; }
        S.spd.m = g - S.spd.tare;
        cb.onCad();
        return;
      }
      if (it.id === 'pote') {
        if (S.alc.alcIn || S.alc.burning) { hud.toast('Queime o álcool antes de pesar: com álcool no pote, a massa não é a do solo.'); return; }
        if (!hasSoil(it)) { if (S.alc.P1 == null) log('Álcool: pote vazio' + (espIn(it) ? ' com a espátula' : '') + ' (P1), ' + fmt(g, 2) + ' g.'); S.alc.P1 = g; S.alc.P1esp = espIn(it); return; }
        if (S.alc.P1 == null) { issue('O pote do álcool foi pesado só com o solo, sem a tara do pote vazio.'); S.alc.P1 = it.tare; S.alc.P1esp = espIn(it); }
        if (S.alc.P1esp !== espIn(it)) { hud.toast(S.alc.P1esp ? 'O pote vazio foi pesado com a espátula dentro. Ponha a espátula no pote e pese de novo.' : 'O pote vazio foi pesado sem a espátula. Tire a espátula e pese de novo.'); return; }
        if (S.alc.burns === 0) { S.alc.P2 = g; cb.onCad(); return; }
        S.alc.P3 = g;
        S.alc.w = (S.alc.P2 - S.alc.P3) / (S.alc.P3 - S.alc.P1);
        log('Álcool: pote com o solo seco (P3), ' + fmt(g, 2) + ' g, depois de ' + S.alc.burns + (S.alc.burns === 1 ? ' queima' : ' queimas') + '; w = ' + fmt(S.alc.w * 100, 1) + ' %.');
        if (S.alc.burns < 2) issue('O álcool foi queimado só uma vez; o método pede de 2 a 3 queimas, até secar.');
        return;
      }
      if (it.id === 'frig') {
        if (!hasSoil(it)) {
          if (S.frig.mt == null) log('Frigideira: frigideira vazia' + (espIn(it) ? ' com a espátula' : ', sem a espátula') + ' (tara), ' + fmt(g, 1) + ' g.');
          S.frig.mt = g; S.frig.mtEsp = espIn(it);
          if (!espIn(it)) hud.toast('A norma pesa a frigideira junto com a espátula. Ponha a espátula na frigideira e pese de novo.', 'info');
          return;
        }
        if (S.frig.mt == null) { issue('A frigideira foi pesada só com o solo, sem a tara da frigideira com a espátula.'); S.frig.mt = it.tare + (espIn(it) ? IT.esp.mass : 0); S.frig.mtEsp = espIn(it); }
        if (!S.frig.mtEsp) issue('A tara da frigideira foi feita sem a espátula; a norma pesa as duas juntas.');
        if (S.frig.mtEsp !== espIn(it)) { hud.toast(S.frig.mtEsp ? 'A tara foi pesada com a espátula dentro. Ponha a espátula na frigideira e pese de novo.' : 'A tara foi pesada sem a espátula. Tire a espátula e pese de novo.'); return; }
        if (S.frig.heatT <= 0) { S.frig.mta = g; cb.onCad(); return; }
        S.frig.hw = S.frig.heatT;   // daqui em diante, só vale pesar de novo depois de mais fogo
        const last = S.frig.dry.length ? S.frig.dry[S.frig.dry.length - 1] : null;
        if (last != null && Math.abs(last - g) < 1e-6) return;
        if (S.frig.mta != null && S.frig.mta - S.frig.mt < FRIG_MIN) issue('A frigideira secou menos de 195 g de solo; o método pede uns 200 g.');
        if (S.frig.mta == null) {
          // foi ao fogo sem pesar o solo úmido: sem a massa úmida não há umidade a calcular
          issue('A frigideira foi ao fogo sem pesar o solo úmido antes.');
          hud.toast('Sem a pesagem do solo úmido antes do fogo, a umidade não pode ser calculada. Reinicie o ensaio.', 'info');
          return;
        }
        S.frig.dry.push(g);
        S.frig.w = (S.frig.mta - g) / (g - S.frig.mt);
        const cte = last != null && Math.abs(last - g) <= 0.2;
        log('Frigideira: pesagem ' + S.frig.dry.length + ' depois do fogo, ' + fmt(g, 1) + ' g' + (cte ? ' (massa constante)' : '') + '; w = ' + fmt(S.frig.w * 100, 1) + ' %.');
        if (cte) S.frig.cte = true;
        else if (S.frig.dry.length === 1) hud.toast('Aqueça mais um pouco, mexendo, e pese de novo para ver se a massa ficou constante.', 'info');
        return;
      }
    }
    function place(it, stId, done) {
      const st = ST[stId], p = st.pan || st.pos;
      // a frigideira fica com o cabo para o lado na balança, para não cobrir o visor
      const ry = it.id === 'frig' && stId === 'balG' ? Math.PI / 2 : 0;
      an.glide(it, [p[0], p[1], p[2]], [0, ry, 0], 0.3, function () {
        it.on = stId;
        if (onBal(it)) bal.start(stId, it);
        else paintBal();
        if (cb.sound) cb.sound('put', it.snd || it.kind);
        if (done) done();
      });
    }
    // a peça sai de onde estava (index.js chama ao pegar)
    function onPick(it) {
      if (it.id === 'pote' && S.alc.burning) return 'O pote está em chamas: espere o álcool apagar para pegar.';
      if (it.id === 'esp' && it.inC) {
        if (it.inC === 'pote' && S.alc.burning) return 'Deixe a espátula no pote enquanto o álcool queima: segure o clique para mexer.';
        // a espátula sai do recipiente e volta a ser uma peça solta
        sc.root3.attach(it.g); it.inC = null; paintBal();
        return null;
      }
      if (onBal(it)) bal.cancel(it.on);
      it.on = null; paintBal();
      return null;
    }
    // home: a peça volta ao lugar dela (o pote volta ao suporte)
    function onDrop(it, home) { it.on = home ? it.home || null : null; paintBal(); }

    // ================================================= concha
    const SYS = root.EduSolosSystems;
    const pourer = SYS.pourer({ an: an, sc: sc, sound: function (k, a) { cb.sound(k, a); }, toast: function (t, k) { hud.toast(t, k); },
      onFocus: function (p) { cb.onFocus(p); }, onGauge: function (g) { cb.onGauge(g); }, onEnd: function (h) { if (h.kind === 'concha') regrab(h); else cb.onReturn(h); } });
    const mexer = SYS.stirrer({ onFocus: function (p) { cb.onFocus(p); }, onGauge: function (g) { cb.onGauge(g); }, toast: function (t, k) { hud.toast(t, k); } });
    const strike = SYS.match({ T: sc.T, an: an, sc: sc, sound: function (k) { if (cb.sound) cb.sound(k); }, onReturn: function (it) { cb.onReturn(it); } });
    const session = SYS.sessions([pourer, mexer]);
    function massa(t) { return t.c.md + t.c.mw; }
    function pourSoil(it, target, done) {
      const D = DOSE[target.id];
      pourer.open(SYS.scoopPour(an, it, top(target.id, 1), SOIL.id, {
        rate: D.rate, min: D.min, max: D.max, level: function () { return massa(target); }, left: function () { return it.load; }, mais: { de: function () { return top('bacia', -1); }, pega: function () { it.load = SYS.CONCHA; it.show(); return true; } },
        add: function (dv) { const md = dv / (1 + W0), c = target.c; c.md += md; c.mw += dv - md; c.mw0 += dv - md; it.load = Math.max(0, it.load - dv); it.show(); showC(target); paintBal(); },
        gauge: function (v) { return SYS.dose(v, D.min, D.bom, fmt(v, target.id === 'rec' ? 1 : 0) + ' g', D.alvo); },
        ok: function () { if (onBal(target)) bal.start(target.on, target); },
        msg: { start: 'Segure o clique para pôr o solo e solte no ponto certo.', below: 'Ainda é pouco solo. Segure o clique para pôr mais.', over: 'Não cabe mais solo.', empty: 'A concha esvaziou. Encha de novo para completar.' }
      }));
    }
    // devolver à bacia o solo que ainda não foi usado: a pesagem com solo deixa de valer
    function devolver(it) {
      if (!hasSoil(it)) return { label: 'Está vazio' };
      if (it.id === 'pote' && (S.alc.burns > 0 || S.alc.alcIn)) return { label: 'Solo já com álcool', msg: 'Este solo já recebeu álcool: não volta para a amostra.' };
      if (it.id === 'frig' && S.frig.heatT > 0) return { label: 'Solo já aquecido', msg: 'Este solo já foi ao fogo: não volta para a amostra.' };
      return { label: 'Devolver o solo à bacia', go: function () {
        an.pourTo(it, top('bacia', -1), { lot: SOIL.id, dur: 0.6, mid: function () {
          it.c = { md: 0, mw: 0, mw0: 0, ex: 0 }; showC(it);
          if (it.id === 'rec') S.spd.m = null; else if (it.id === 'pote') S.alc.P2 = null; else S.frig.mta = null;
          cb.onCad();
        }, done: function () { regrab(it); } });
      } };
    }
    const T3 = sc.T;

    // ================================================= o que acontece ao usar um objeto num alvo
    function resolve(it, tg) {
      if (!it || !tg) return null;
      const ti = IT[tg];
      // recipientes nas balanças, no speedy, no suporte e no fogareiro
      if (it.id === 'rec' || it.id === 'pote' || it.id === 'frig') {
        if (tg === 'bal') {
          if (it.id === 'frig') return { label: 'A frigideira passa de 200 g', msg: 'Esta balança vai até 200 g. A frigideira vai na balança de 1,5 kg.' };
          if (reading('bal').g > 0.001) return { label: 'Tire o que está na balança', msg: 'Já há um recipiente na balança. Tire antes.' };
          return { label: 'Pesar ' + (it.id === 'rec' ? 'o recipiente' : 'o pote'), fit: [ST.bal.pan, [0, 0, 0]], go: function () { place(it, 'bal'); } };
        }
        if (tg === 'balG') {
          if (it.id !== 'frig') return { label: 'Use a balança de precisão', msg: 'Para amostras pequenas, use a balança de 200 g, que lê 0,01 g.' };
          if (reading('balG').g > 0.001) return { label: 'Tire o que está na balança', msg: 'Já há algo na balança. Tire antes.' };
          return { label: 'Pesar a frigideira com a espátula', fit: [ST.balG.pan, [0, Math.PI / 2, 0]], go: function () { place(it, 'balG'); } };
        }
        if (it.id === 'rec' && tg === 'speedy') {
          if (S.spd.st === 'fechado') return { label: 'Abra o speedy antes', msg: 'Clique no speedy, de mão vazia, para desenroscar a tampa.' };
          if (S.spd.st !== 'aberto') return { label: 'O speedy já tem amostra', msg: S.spd.st === 'lido' ? 'Clique no speedy para abrir e limpar antes de outra amostra.' : 'O speedy já tem uma amostra.' };
          if (!hasSoil(it)) return { label: 'O recipiente está vazio', msg: 'Pese a amostra no recipiente antes: ponha solo com a concha, com o recipiente na balança.' };
          if (S.spd.m == null) return { label: 'Pese a amostra antes', msg: 'Ponha o recipiente com a amostra na balança de precisão para saber a massa.' };
          return { label: 'Pôr a amostra no speedy', go: function () {
            const mw = x.mouthW();
            an.pourTo(it, [mw.x, mw.z, mw.y], { lot: SOIL.id, dur: 0.5, mid: function () {
              S.spd.mw = it.c.mw; S.spd.md = it.c.md; S.spd.st = 'amostra';
              it.c = { md: 0, mw: 0, mw0: 0, ex: 0 }; showC(it); sc.spSoil.visible = true;
              log('Speedy: ' + fmt(S.spd.m, 2) + ' g de amostra na garrafa.');
            }, done: function () {
              // o recipiente vazio volta ao lugar dele: a mão fica livre para as esferas e para agitar
              an.glide(it, it.home0, [0, 0, 0], 0.3, function () { if (cb.sound) cb.sound('put', it.snd); });
              hud.toast('Agora as esferas e a cápsula de carbureto: clique no estojo ao lado.', 'info');
            } });
          } };
        }
        if (it.id === 'pote' && tg === 'supA') return { label: 'Pôr o pote no suporte', fit: [ST.supA.pos, [0, 0, 0]], go: function () { place(it, 'supA'); } };
        if (it.id === 'frig' && tg === 'fog') return { label: 'Pôr a frigideira no fogareiro', fit: [ST.fog.pos, [0, 0, 0]], go: function () { place(it, 'fog'); } };
        if (tg === 'bacia') return devolver(it);
        return null;
      }
      if (it.kind === 'concha') {
        if (tg === 'bacia') {
          if (it.load) return { label: 'Devolver o solo à bacia', go: function () { an.pourTo(it, top('bacia', -1), { lot: SOIL.id, mid: function () { it.load = 0; it.show(); }, done: function () { regrab(it); } }); } };
          return { label: 'Pegar solo da amostra', go: function () { an.scoopFrom(it, top('bacia', -1), { mid: function () { it.load = SYS.CONCHA; it.show(); }, done: function () { regrab(it); } }); } };
        }
        if (ti && (ti.id === 'rec' || ti.id === 'pote' || ti.id === 'frig')) {
          if (!it.load) return { label: 'A concha está vazia', msg: 'Pegue solo da bacia antes.' };
          if (ti.id === 'pote' && (S.alc.burns > 0 || S.alc.alcIn)) return { label: 'O pote já foi queimado', msg: 'Não ponha solo úmido no pote depois do álcool.' };
          if (ti.id === 'frig' && S.frig.heatT > 0) return { label: 'A frigideira já foi ao fogo', msg: 'Não ponha solo úmido na frigideira depois de aquecer.' };
          if (ti.id === 'rec' && ['fechado', 'aberto', 'lido'].indexOf(S.spd.st) < 0) return { label: 'Termine o speedy antes', msg: 'O speedy ainda está com a amostra anterior.' };
          if (massa(ti) >= DOSE[ti.id].min) return { label: 'Já tem solo', msg: 'Já há solo bastante. Pese, ou devolva à bacia para recomeçar.' };
          const nm = { rec: 'no recipiente do speedy', pote: 'no pote', frig: 'na frigideira' }[ti.id];
          return { label: 'Pôr solo ' + nm, go: function () { pourSoil(it, ti); } };
        }
        if (tg === 'speedy') return { label: 'Pese antes', msg: 'A amostra do speedy é pesada no recipiente, na balança de precisão.' };
        return null;
      }
      if (it.kind === 'alcool') {
        if (tg === 'pote') {
          const a = S.alc, po = IT.pote;
          if (!hasSoil(po)) return { label: 'O pote está vazio', msg: 'Ponha e pese a amostra no pote antes do álcool.' };
          if (a.P2 == null) return { label: 'Pese o pote com o solo', msg: 'Pese o pote com a amostra úmida (P2) antes de pôr o álcool.' };
          if (a.burning) return { label: 'Espere a chama apagar', msg: 'Não ponha álcool com o pote em chamas.' };
          if (a.vol >= ALC.min) return { label: 'Já tem álcool no pote', msg: 'Acenda com o fósforo.' };
          if (po.on === 'bal') return { label: 'Tire o pote da balança', msg: 'Queime o álcool fora da balança: ponha o pote no suporte.' };
          return { label: 'Pôr álcool aos poucos', go: function () { x.pourAlc(it, po); } };
        }
        return null;
      }
      if (it.kind === 'fosforo') {
        if (tg === 'pote') {
          const a = S.alc, po = IT.pote;
          if (a.burning) return { label: 'Já está queimando', msg: 'O álcool já está queimando.' };
          if (a.vol < ALC.min) return { label: 'Ponha álcool antes', msg: 'O álcool precisa cobrir a amostra antes de acender.' };
          if (IT.esp.inC !== 'pote') return { label: 'Ponha a espátula antes', msg: 'Ponha a espátula no pote antes de acender: a chama apaga rápido e é preciso mexer.' };
          return { label: 'Acender o álcool', go: function () { const c = sc.posOf(po); strike(it, { p: [c[0] + 2.6, c[1] + 2.2, c[2] + 4.2], yaw: 2.4, tilt: -0.6 }, x.lightAlc); } };
        }
        if (tg === 'fog' || (tg === 'frig' && IT.frig.on === 'fog')) {
          if (S.fog.lit) return { label: 'O fogareiro já está aceso', msg: 'O fogareiro já está aceso. Clique nele, de mão vazia, para apagar.' };
          return { label: 'Acender o fogareiro', go: function () { strike(it, { p: [ST.fog.pos[0] + 5.5, ST.fog.pos[1] + 5.5, ST.fog.pos[2] - 0.75], yaw: 0.75 * Math.PI, tilt: 0 }, function () { S.fog.lit = true; ST.fog.fl.visible = true; if (cb.sound) cb.sound('fogo'); hud.toast('Fogareiro aceso, em fogo baixo.', 'info'); }); } };
        }
        if (tg === 'speedy' || tg === 'amp') return { label: 'Fogo perto do speedy, não', msg: 'O gás do speedy é inflamável. Nada de fogo perto dele.' };
        return null;
      }
      if (it.kind === 'esp') {
        if (tg === 'pote' || tg === 'frig') {
          const c = IT[tg];
          return { label: 'Pôr a espátula ' + (tg === 'pote' ? 'no pote' : 'na frigideira'), go: function () { x.esp.poe(tg); } };
        }
        return null;
      }
      if (it.kind === 'vidro') {
        if (tg === 'frig') {
          if (!hasSoil(IT.frig)) return { label: 'A frigideira está vazia', msg: 'Ponha a amostra na frigideira antes.' };
          return { label: 'Pôr o vidro sobre a frigideira', go: function () { x.glassCheck(it); } };
        }
        return null;
      }
      return null;
    }

    // ================================================= tempo
    function advance(dh) { S.h += dh; }
    function tickReal(dt) { S.h += dt / 3600; x.esp.tick(dt); x.tickAlc(dt); x.tickFrig(dt); bal.tick(dt); session.tick(dt); }

    // ---- o que as partes do ensaio enxergam: x tem a base e o que cada parte devolve
    const x = { T3: T3, sc: sc, IT: IT, S: S, an: an, bal: bal, cb: cb, KSP: KSP, hud: hud, fmt: fmt, ST: ST, BURN_ML: BURN_ML, mexer: mexer, SYS: SYS,
      ALC: ALC, pourer: pourer, FRIG_MIN: FRIG_MIN, session: session, log: log, issue: issue, regrab: regrab, top: top, espIn: espIn,
      hasSoil: hasSoil, showC: showC, onBal: onBal, paintBal: paintBal, massa: massa };
    Object.assign(x, root.EduSolosUmiEspatula(x));
    Object.assign(x, root.EduSolosUmiSpeedy(x));
    Object.assign(x, root.EduSolosUmiFogo(x));
    Object.assign(x, root.EduSolosUmiGuia(x));
    const G = root.EduSolosSystems.guide(IT, x.next);
    function conclude() {
      if (S.done) return 'ok';
      const miss = x.results().filter(function (r) { return r.w == null; }).map(function (r) { return r.n.toLowerCase(); });
      if (miss.length) return 'Falta terminar: ' + miss.join(', ') + '.';
      if (!S.frig.cte && !S.warnCte) { S.warnCte = true; return 'A frigideira ainda não tem massa constante (duas pesagens iguais). Clique de novo para comparar assim mesmo.'; }
      S.done = true;
      log('Comparação com a estufa (' + fmt(W0 * 100, 1) + ' %): ' + x.results().map(function (r) { return r.n.toLowerCase() + ' ' + fmt(r.w * 100, 1) + ' %'; }).join(', ') + '.');
      cb.onDone();
      return 'ok';
    }

    function cadAction() { const r = conclude(); return r === 'ok' ? '' : r; }

    reset();
    return {
      cadAction: cadAction,
      reset: reset, getState: function () { return S; }, resolve: resolve, tap: x.tap, holdKind: x.holdKind, holdStep: x.holdStep, holdEnd: x.holdEnd, mexerGauge: x.mexerGauge, peek: x.peek,
      onPick: onPick, onDrop: onDrop, reading: reading, advance: advance, tickReal: tickReal, clockInfo: x.clockInfo, timeSugs: x.timeSugs, hm: x.hm,
      steps: x.steps, issues: x.issues, session: session, next: G.next, hintText: G.hintText, guideTarget: G.guideTarget, readings: function () { return lastR; }, infoText: x.infoText, conclude: conclude, results: x.results, speedyResult: x.speedyResult,
      fmt: fmt, FRIG_MIN: FRIG_MIN, W0: W0, KSP: KSP
    };
  }
  root.EduSolosUmiRules = createUmiRules;
})(this);
