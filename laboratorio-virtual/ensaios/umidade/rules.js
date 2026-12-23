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
    rec: { rate: 5, min: 4, bom: 20, max: 20, alvo: 'O método pede de 6 a 20 g' },
    pote: { rate: 20, min: 35, bom: 60, max: 70, alvo: 'O método pede uns 50 g' },
    frig: { rate: 70, min: 150, bom: 230, max: 260, alvo: 'O método pede uns 200 g' }
  };
  const ALC = { min: 12, bom: 26, max: 40, rate: 9 };   // mL: o que cobre a amostra, o que já é demais e o que cabe
  const BURN_ML = 0.8;       // segundos de chama por mL de álcool
  const FRIG_MIN = 150;      // menos que isto na frigideira ainda não conta como amostra (o método pede uns 200 g)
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
      ['rec', 'pote', 'frig'].forEach(function (id) { const it = IT[id]; it.c = { md: 0, mw: 0, mw0: 0, ex: 0 }; it.on = it.home || null; showC(it); });
      // a espátula volta para a bancada, fora de qualquer recipiente
      const e = IT.esp;
      if (e.g.parent !== sc.root3) sc.root3.attach(e.g);
      giro.indo = false;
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
        if (S.frig.mta != null && S.frig.mta - S.frig.mt < FRIG_MIN) issue('A frigideira secou menos de 150 g de solo; o método pede uns 200 g.');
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

    // ================================================= espátula, usada como a mão de gral: vai para dentro do
    // recipiente e fica lá; segurar o clique nela (ou no recipiente) mexe em círculos
    const ESP = { pote: { t: 0.68, y: 1.6, r0: 1.4, r1: 2.7 }, frig: { t: 0.50, y: 1.4, r0: 2.4, r1: 5.4 } };
    // o cabo fica virado para a pessoa (com um leve balanço) e só a ponta anda em círculos no solo
    function handleAng(c) {
      const w = c.g.getWorldPosition(new T3.Vector3()), q = c.g.getWorldQuaternion(new T3.Quaternion()).invert();
      const d = new T3.Vector3(sc.cam.position.x - w.x, 0, sc.cam.position.z - w.z);
      if (d.length() < 12) d.set(0, 0, 1);
      d.normalize().applyQuaternion(q);
      return Math.atan2(-d.z, d.x) + 0.9;   // o cabo sai para a direita da pessoa, sem cobrir o solo
    }
    let espAng = -Math.PI / 2, espAlvo = espAng;
    // mexer: a velocidade e o raio crescem e caem aos poucos, sem salto ao apertar ou soltar o clique
    const giro = { phi: 0.6, rr: 0, w: 0, indo: false };
    function tickEsp(dt) {
      const c = IT.esp.inC;
      if (!c || giro.indo) return;
      const on = S.stir === c, E = ESP[c], alvo = on ? E.r0 + (E.r1 - E.r0) * (0.6 + 0.4 * Math.sin(giro.phi * 0.31)) : E.r0;
      const da = Math.atan2(Math.sin(espAlvo - espAng), Math.cos(espAlvo - espAng));
      giro.w += ((on ? 5.2 : 0) - giro.w) * Math.min(1, dt * 5);
      if (!on && giro.w < 0.02 && Math.abs(giro.rr - alvo) < 0.02) return;
      giro.phi += giro.w * dt; giro.rr += (alvo - giro.rr) * Math.min(1, dt * 4); espAng += da * Math.min(1, dt * 5);
      espPose(c, giro.phi, giro.rr);
    }
    function espPose(cont, phi, rr) {
      const e = IT.esp, c = ESP[cont], L = 6.3;
      const tipX = rr * Math.cos(phi), tipZ = rr * Math.sin(phi), tipY = c.y + Math.sin(phi * 2) * 0.35;
      const tilt = c.t + Math.sin(phi * 2) * 0.1, ang = espAng + Math.sin(phi) * 0.22, twist = Math.cos(phi) * 0.3;
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      e.g.position.set(tipX + L * ct * Math.cos(ang), tipY + L * st - 0.4 * ct, tipZ - L * ct * Math.sin(ang));
      e.g.rotation.set(0, ang, tilt); e.g.rotateX(twist);
    }
    function putEsp(e, cont, done) {
      const c = IT[cont], p = sc.posOf(c), p0 = sc.posOf(e), q0 = e.g.quaternion.clone();
      const y0 = an.yawTo(p0, p) + Math.PI;   // o cabo (+x da peça) aponta para a mão
      giro.indo = true;
      // chega por cima, com a ponta para baixo, e só então desce
      an.seq([[0.42, function (u) { an.carry(e, p0, q0, [p[0] + 5.5 * Math.cos(y0), p[1] - 5.5 * Math.sin(y0), p[2] + c.lip + 7], y0, 0.85, an.sm(u), 6); }]], function () {
        c.g.attach(e.g); e.inC = cont; espAng = espAlvo = handleAng(c); giro.phi = 0.6; giro.w = 0; giro.rr = ESP[cont].r0;
        // desce até o solo sem salto
        const a0 = e.g.position.clone(), b0 = e.g.quaternion.clone();
        espPose(cont, 0.6, ESP[cont].r0);
        const a1 = e.g.position.clone(), b1 = e.g.quaternion.clone();
        e.g.position.copy(a0); e.g.quaternion.copy(b0);
        an.anim(0.36, function (u) { const k = an.sm(u); e.g.position.lerpVectors(a0, a1, k); e.g.quaternion.copy(b0).slerp(b1, k); }, function () {
          giro.indo = false;
          paintBal();
          if (onBal(c)) bal.start(c.on, c);
          if (cb.sound) cb.sound('put', 'concha');
          if (done) done();
        });
      });
    }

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
        rate: D.rate, min: D.min, max: D.max, level: function () { return massa(target); }, left: function () { return it.load; },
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

    // ================================================= speedy, pelo vídeo que o Samuel mandou (20/12/2026):
    // clique abre a tampa (desenrosca e vai para a bancada); o solo pesado entra pela boca; depois as esferas e a
    // cápsula de carbureto; clique fecha (enrosca); clique de novo leva o speedy à mão e sacode para cima e para
    // baixo; ele volta à bancada e a vista desce um instante sobre o manômetro
    function needleFor(p) { return 0.9 - Math.min(2.2, p) / 2.0 * 3.6; }
    const T3 = sc.T;
    function clearCapOff() {
      const cx = sc.CAPOFF[0], cy = sc.CAPOFF[1], cz = sc.Z;
      Object.keys(IT).forEach(function (k) {
        const it = IT[k];
        if (!it || it.on || it.inC) return;
        const p = sc.posOf(it);
        if (Math.abs(p[2] - cz) > 5) return;
        if (Math.hypot(p[0] - cx, p[1] - cy) < 13.5) {
          let dest = (it.home0 && Math.hypot(it.home0[0] - cx, it.home0[1] - cy) >= 14)
            ? it.home0.slice(0, 3)
            : [cx, Math.min(82, cy + 18), cz];
          an.glide(it, dest, [0, it.g.rotation.y, 0], 0.28);
        }
      });
    }
    function capTo(open, done) {
      const cap = sc.SK.cap, c0 = sc.CAP0, off = new T3.Vector3(sc.CAPOFF[0] - sc.SK.sp.position.x, 0, sc.CAPOFF[1] - sc.SK.sp.position.z);
      const up = new T3.Vector3(c0.x, c0.y + 2.4, c0.z);
      const r0 = cap.rotation.y;
      if (cb.sound) cb.sound('rosca');
      if (open) { clearCapOff(); an.seq([
        // desenrosca: três voltas para a esquerda, subindo pelos filetes
        [0.9, function (u) { cap.rotation.y = r0 + 6 * Math.PI * an.sm(u); cap.position.set(c0.x, c0.y + 2.4 * u, c0.z); }],
        [0.45, function (u) { const e = an.sm(u); cap.position.set(an.lerp(up.x, off.x, e), an.lerp(up.y, off.y, e) + Math.sin(Math.PI * u) * 4, an.lerp(up.z, off.z, e)); }]
      ], done); }
      else an.seq([
        [0.45, function (u) { const e = an.sm(u); cap.position.set(an.lerp(off.x, up.x, e), an.lerp(off.y, up.y, e) + Math.sin(Math.PI * u) * 4, an.lerp(off.z, up.z, e)); }],
        [0.9, function (u) { cap.rotation.y = r0 - 6 * Math.PI * an.sm(u); cap.position.set(c0.x, c0.y + 2.4 * (1 - u), c0.z); }]
      ], function () { cap.rotation.set(0, 0, 0); cap.position.copy(c0); if (done) done(); });
    }
    function mouthW() { return sc.SK.sp.localToWorld(new T3.Vector3(-sc.SK.dx, sc.SK.H + 1.5, 0)); }
    // na mão: vem para a frente da câmera, sacode rápido para cima e para baixo (como a proveta) e volta
    const SHAKE_S = 3.2;
    function shakeSpeedy(done) {
      const sp = sc.SK.sp, P = S.spd, p0 = sp.position.clone();
      const _eu = new T3.Euler(0, 0, 0, 'YXZ');
      function handTarget(ox, oy, oz) {
        sc.cam.updateMatrixWorld();
        const v = new T3.Vector3(ox, oy, oz).applyMatrix4(sc.cam.matrixWorld);
        v.y -= sc.SK.H * 0.45;
        _eu.setFromQuaternion(sc.cam.quaternion, 'YXZ');
        return { v: v, yaw: _eu.y };
      }
      const pf = KSP * P.mw * 0.97;
      if (S.fog.lit || S.alc.burning) { issue('O speedy foi agitado perto de uma chama; o gás do carbureto é inflamável.'); hud.toast('Cuidado: o gás do speedy é inflamável. Faça o ensaio longe do fogo.'); }
      if (cb.sound) cb.sound('agitar');
      let lastH = handTarget(10, -18, -56);
      an.seq([
        [0.42, function (u) {
          const h = handTarget(10, -18, -56); lastH = h;
          const e = an.sm(u);
          sp.position.lerpVectors(p0, h.v, e);
          sp.rotation.set(0, h.yaw * e, 0);
        }],
        [SHAKE_S, function (u) {
          const t = u * SHAKE_S, w = Math.sin(t * 2 * Math.PI * 3.2);
          const h = handTarget(10 + Math.sin(t * 7) * 0.8, -18 + w * 5.8, -56); lastH = h;
          sp.position.copy(h.v);
          sp.rotation.set(w * 0.22, h.yaw, Math.sin(t * 9) * 0.08);
          P.p = pf * (1 - Math.exp(-t / 0.72));
          sc.SK.needle.rotation.y = needleFor(P.p) - w * 0.045 * (1 - 0.5 * u);
        }],
        [0.45, function (u) {
          const e = an.sm(u);
          sp.position.lerpVectors(lastH.v, p0, e);
          sp.rotation.set(0, lastH.yaw * (1 - e), 0);
          const settle = Math.exp(-u * 6) * Math.sin(u * 18) * 0.035;
          sc.SK.needle.rotation.y = needleFor(pf) + settle;
        }]
      ], function () { sp.position.copy(p0); sp.rotation.set(0, 0, 0); P.p = pf; sc.SK.needle.rotation.y = needleFor(P.p); if (done) done(); });
    }
    // a pessoa lê o ponteiro; a umidade sai da leitura dela, certa ou errada
    function readSpeedy() {
      cb.onFocus('speedy');
      cb.onRead({ title: 'Quanto marca o manômetro?', unit: 'kgf/cm²', max: 2.2, step: 0.1, value: S.spd.p, ok: function (v) { cb.onFocus(null); anotaSpeedy(v); } });
    }
    function anotaSpeedy(lido) {
      const sp = S.spd, erro = lido - sp.p;
      sp.st = 'lido';
      const h = lido / (KSP * sp.m) * 100, w = h / (100 - h);
      const r = { m: sp.m, p: lido, real: sp.p, h: h, w: w, ok: lido >= 0.2 && lido <= 1.5 };
      sp.reads.push(r);
      log('Speedy: ' + fmt(sp.m, 2) + ' g de amostra, leitura de ' + fmt(lido, 2) + ' kgf/cm² (' + Math.round(lido * 98.07) + ' kPa); pela curva do aparelho, w = ' + fmt(w * 100, 1) + ' %.');
      if (Math.abs(erro) > 0.05) {
        issue('O manômetro do speedy marcava ' + fmt(sp.p, 2) + ' e foi lido ' + fmt(lido, 2) + ' kgf/cm²; a umidade saiu ' + (erro > 0 ? 'maior' : 'menor') + ' por isso.');
        hud.toast('O ponteiro estava em ' + fmt(sp.p, 2) + ' kgf/cm². A leitura de ' + fmt(lido, 2) + ' ficou anotada.');
      }
      if (lido < 0.2) hud.showInfo(['Speedy: leitura baixa', 'Abaixo de 0,2 kgf/cm² (20 kPa). A norma manda repetir com uma massa maior.'], 7);
      else if (lido > 1.5) hud.showInfo(['Speedy: leitura alta', 'Acima de 1,5 kgf/cm² (150 kPa). A norma manda repetir com uma massa menor.'], 7);
      else hud.showInfo(['Speedy: ' + fmt(lido, 2) + ' kgf/cm²', 'Pela curva do aparelho, w = ' + fmt(w * 100, 1) + ' %. Clique no speedy para abrir e limpar.'], 7);
    }
    function speedyResult() {
      const ok = S.spd.reads.filter(function (r) { return r.ok; });
      return ok.length ? ok[ok.length - 1] : null;
    }

    // ================================================= álcool
    function stir(tg, on) { S.stir = on ? tg : null; }
    function tickAlc(dt) {
      const a = S.alc, it = IT.pote;
      if (!a.burning) return;
      a.burnT += dt;
      const stirring = S.stir === 'pote';
      if (stirring) a.stirT += dt;
      const k = stirring ? 0.2 : 0.0875;
      it.c.mw *= Math.exp(-k * dt);
      showC(it);
      const u = a.burnT / a.dur, fl = it.fl;
      a.vol = a.vol0 * Math.max(0, 1 - u); it.alc.visible = u < 0.85;
      fl.visible = true;
      const env = Math.max(0.05, u < 0.8 ? 1 : (1 - u) / 0.2);
      const s = env * (0.92 + 0.08 * Math.sin(a.burnT * 19));
      fl.scale.set(0.95 + 0.06 * Math.cos(a.burnT * 13), s, 0.95 + 0.06 * Math.sin(a.burnT * 15));
      if (fl.children && fl.children.length) {
        for (let i = 0; i < fl.children.length; i++) {
          const ch = fl.children[i], ph = a.burnT * (11 + (i % 4) * 3.1) + i * 1.9;
          const bh = (ch.userData && ch.userData.baseH) || 1;
          const br = (ch.userData && ch.userData.baseR) || 1;
          ch.rotation.z = Math.sin(ph) * 0.14;
          ch.rotation.x = Math.cos(ph * 0.85) * 0.11;
          ch.scale.set(br * (0.92 + 0.1 * Math.cos(ph)), bh * (0.86 + 0.18 * Math.sin(ph * 1.3)), br * (0.92 + 0.1 * Math.sin(ph)));
        }
      }
      if (a.burnT >= a.dur) {
        a.burning = false; fl.visible = false; a.burns++;
        it.alc.visible = false; a.alcIn = false; a.vol = 0;
        const left = it.c.mw / it.c.mw0;
        log('Álcool: queima ' + a.burns + (a.stirT > a.dur * 0.5 ? ', mexendo' : ', mexendo pouco') + '.');
        a.stirT = 0;
        if (left > 0.04) hud.toast('A chama apagou e a amostra ainda parece úmida. Ponha mais álcool e queime de novo, mexendo.', 'info');
        else hud.toast('A chama apagou e a amostra parece seca. Pese o pote.', 'ok');
        showC(it);
      }
    }
    function lightAlc() {
      const a = S.alc;
      a.burning = true; a.burnT = 0; a.stirT = 0; a.vol0 = a.vol; a.dur = a.vol * BURN_ML;
      IT.pote.fl.visible = true;
      if (cb.sound) cb.sound('fogo');
      // a vista já abre sobre o pote: é só segurar e mexer até a chama apagar
      const p = sc.posOf(IT.pote);
      mexer.open({
        focus: { label: 'Segure o clique para mexer', eye: [p[0] + 16, p[1] + 46, p[2] + 40], at: [p[0], p[1], p[2] + 5] },
        stir: function (on) { if (on) espAlvo = handleAng(IT.pote); stir('pote', on); if (cb.sound) cb.sound(on ? 'rub' : 'stop', 'suave'); },
        done: function () { return !a.burning; },
        gauge: function () { return SYS.dose(a.stirT, a.dur * 0.5, 1e9, S.stir ? 'Mexendo' : 'Mexa o solo', 'A chama dura mais ' + Math.max(0, Math.ceil(a.dur - a.burnT)) + ' s'); },
        msg: { start: 'O álcool pegou fogo. Segure o clique para mexer até a chama apagar.' }
      });
    }

    // ================================================= frigideira
    function tickFrig(dt) {
      const f = S.frig, it = IT.frig;
      const heating = S.fog.lit && it.on === 'fog' && hasSoil(it);
      it.vapor.visible = heating && it.c.mw / Math.max(1e-6, it.c.mw0) > 0.02;
      if (it.vapor.visible) {
        f.vt += dt;   // relógio próprio: o do ensaio corre acelerado
        an.vaporPlume(it.vapor, f.vt, { speed: 0.52, height: 10.5, radius: 3.6, maxOp: 0.28 });
      }
      if (!heating) { f.idleStir = 0; f.dryT = 0; return; }   // fora do fogo ela esfria
      f.heatT += dt;
      const stirring = S.stir === 'frig';
      if (stirring) f.idleStir = 0; else f.idleStir += dt;
      it.c.mw *= Math.exp(-(stirring ? 0.14 : 0.06) * dt);
      // sem mexer, o fundo esquenta demais; seco e ainda no fogo, as partículas começam a queimar
      if (f.idleStir > 6) f.queima += dt * 0.0006;
      const dry = it.c.mw / Math.max(1e-6, it.c.mw0) < 0.005;
      if (dry) {
        f.dryT = (f.dryT || 0) + dt;
        if (f.dryT > 5) f.queima += dt * 0.0004;
        if (!f.warnDry) { f.warnDry = true; hud.toast('A amostra já está seca. Apague o fogo para não queimar as partículas.'); }
      }
      f.queima = Math.min(0.03, f.queima);
      it.c.ex = it.c.md * f.queima;
      if (f.queima > 0.004) issue('A amostra da frigideira esquentou demais (sem mexer ou depois de seca), e parte das partículas queimou: a umidade sai maior.');
      showC(it);
    }
    function glassCheck(it, done) {
      const fr = IT.frig, c = sc.posOf(fr), p0 = sc.posOf(it);
      const moist = fr.c.mw / Math.max(1e-6, fr.c.mw0) > 0.015 && S.fog.lit && fr.on === 'fog';
      an.seq([
        [0.32, function (u) { const e = an.sm(u); sc.setPos(it, an.lerp(p0[0], c[0], e), an.lerp(p0[1], c[1], e), an.lerp(p0[2], c[2] + 8.5, e)); it.g.rotation.set(0.08 * e, 0, 0); }],
        [1.05, function (u) { it.embM.opacity = moist ? 0.88 * Math.min(1, u * 1.8) : 0; }]
      ], function () {
        if (moist) hud.toast('O vidro embaçou com gotículas: ainda sai vapor. Continue no fogo, mexendo.', 'info');
        else if (!S.fog.lit) hud.toast('Com o fogo apagado o vidro não diz nada. Veja o vapor com a frigideira no fogo.', 'info');
        else { S.frig.glassOk = true; hud.toast('O vidro permaneceu limpo: não sai mais vapor. Apague o fogo e pese.', 'ok'); }
        const op0 = it.embM.opacity;
        an.anim(1.5, function (u) { it.embM.opacity = op0 * (1 - u); });
        regrab(it);
        if (done) done();
      });
    }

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
            const mw = mouthW();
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
          return { label: 'Pôr álcool aos poucos', go: function () { pourAlc(it, po); } };
        }
        return null;
      }
      if (it.kind === 'fosforo') {
        if (tg === 'pote') {
          const a = S.alc, po = IT.pote;
          if (a.burning) return { label: 'Já está queimando', msg: 'O álcool já está queimando.' };
          if (a.vol < ALC.min) return { label: 'Ponha álcool antes', msg: 'O álcool precisa cobrir a amostra antes de acender.' };
          if (IT.esp.inC !== 'pote') return { label: 'Ponha a espátula antes', msg: 'Ponha a espátula no pote antes de acender: a chama apaga rápido e é preciso mexer.' };
          return { label: 'Acender o álcool', go: function () { const c = sc.posOf(po); strike(it, { p: [c[0] + 2.6, c[1] + 2.2, c[2] + 4.2], yaw: 2.4, tilt: -0.6 }, lightAlc); } };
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
          return { label: 'Pôr a espátula ' + (tg === 'pote' ? 'no pote' : 'na frigideira'), go: function () { putEsp(it, tg); } };
        }
        return null;
      }
      if (it.kind === 'vidro') {
        if (tg === 'frig') {
          if (!hasSoil(IT.frig)) return { label: 'A frigideira está vazia', msg: 'Ponha a amostra na frigideira antes.' };
          return { label: 'Pôr o vidro sobre a frigideira', go: function () { glassCheck(it); } };
        }
        return null;
      }
      return null;
    }
    // frasco de álcool: vai para o lado do pote, desenrosca a tampa, inclina e despeja um filete contínuo com zoom suave; volta, tampa e retorna à bancada
    function showAlc() {
      const a = S.alc, po = IT.pote;
      a.alcIn = a.vol > 0.5; po.alc.visible = a.alcIn;
      po.alc.position.y = 0.45 + Math.min(1.6, massa(po) / 60 * 1.6) * 0.75 + a.vol / ALC.bom * 1.0;
      showC(po);
    }
    function pourAlc(it, po) {
      const a = S.alc, at = top('pote', 0), cg = it.capG;
      let c0 = null, bench = null;
      pourer.open({
        tool: it, at: at, tilt: 1.95, reach: 13.4, lift: 12, rate: ALC.rate, min: ALC.min, max: ALC.max, snd: 'agua',
        level: function () { return a.vol; }, add: function (dv) { a.vol += dv; showAlc(); },
        view: [54, 26, 46],
        gauge: function (v) { return SYS.dose(v, ALC.min, ALC.bom, fmt(v, 0) + ' mL', v < ALC.min ? 'Ainda aparece solo seco' : v <= ALC.bom ? 'Cobre a amostra' : 'Álcool demais'); },
        flow: function (from, to) { an.pourStream(from, to, 0.5, { color: '#d8eeff', radius: 0.24, opacity: 0.54 }); },
        // a tampa é desenroscada e fica na bancada, do lado da pessoa; no fim, volta
        before: function (fim) {
          an.seq([
            [0.4, function (u) { cg.rotation.y = 5 * Math.PI * an.sm(u); cg.position.set(0, 14.2 + 1.2 * u, 0); }],
            [0.34, function (u) {
              if (!c0) { sc.root3.attach(cg); c0 = cg.position.clone(); const p = sc.posOf(it); bench = new T3.Vector3(p[0] + 9, sc.Z + 0.05, p[1] + 4); }
              cg.position.lerpVectors(c0, bench, an.sm(u)); cg.position.y += Math.sin(Math.PI * u) * 5; cg.rotation.set(0, 0, 0);
            }]
          ], fim);
        },
        after: function (fim) {
          let c1 = null;
          an.seq([
            [0.34, function (u) { if (!c1) { it.g.attach(cg); c1 = cg.position.clone(); } cg.position.set(an.lerp(c1.x, 0, an.sm(u)), an.lerp(c1.y, 15.4, an.sm(u)) + Math.sin(Math.PI * u) * 4, an.lerp(c1.z, 0, an.sm(u))); cg.rotation.set(0, 0, 0); }],
            [0.36, function (u) { cg.rotation.y = 5 * Math.PI * (1 - an.sm(u)); cg.position.set(0, 15.4 - 1.2 * u, 0); }]
          ], fim);
        },
        ok: function (v) {
          if (v > ALC.bom) { issue('Foi álcool demais numa das queimas: a chama demora e aquece mais a amostra.'); hud.toast('Foi álcool demais. A chama vai demorar. Acenda com o fósforo.'); }
          else hud.toast('O álcool cobre a amostra. Acenda com o fósforo.', 'ok');
        },
        msg: { start: 'Segure o clique para pôr álcool e solte quando ele cobrir a amostra.', below: 'O álcool ainda não cobre a amostra. Segure o clique para pôr mais.', over: 'O pote encheu.' }
      });
    }
    // clique curto, com a mão vazia, numa estação
    function tap(tg) {
      if (tg === 'amp') {
        const sp = S.spd;
        if (sp.st === 'fechado' || sp.st === 'aberto') { hud.toast(sp.st === 'fechado' ? 'Abra o speedy e ponha a amostra pesada antes das esferas e da cápsula.' : 'Ponha a amostra pesada no speedy antes das esferas e da cápsula.'); return true; }
        if (sp.st !== 'amostra') { hud.toast('O speedy já tem as esferas e a cápsula.'); return true; }
        const a = mouthW();
        const src = (ST.amp && ST.amp.anchor) ? ST.amp.anchor : [152, 72, sc.Z + 3];
        const spheres = sc.spheresFly;
        const amp = sc.capFly;
        spheres.forEach(function (b, i) { b.visible = true; b.position.set(src[0] - 2.4 + i * 1.8, src[2], src[1]); });
        amp.visible = true; amp.position.set(src[0] + 3.2, src[2], src[1]); amp.rotation.set(0, 0, Math.PI / 2);
        an.seq([
          // 1) Esferas de aço sobem uma a uma do estojo e descem verticalmente pela boca do Speedy
          [0.95, function (u) {
            spheres.forEach(function (b, i) {
              const loc = Math.max(0, Math.min(1, (u - i * 0.16) / 0.64));
              const sx0 = src[0] - 2.4 + i * 1.8;
              if (loc < 0.72) {
                const e = an.sm(loc / 0.72);
                b.position.set(an.lerp(sx0, a.x, e), an.lerp(src[2], a.y + 5.5, e) + Math.sin(Math.PI * e) * 9, an.lerp(src[1], a.z, e));
              } else {
                const d = (loc - 0.72) / 0.28;
                b.position.set(a.x, an.lerp(a.y + 5.5, a.y - 3.5, d * d), a.z);
                if (d > 0.85) b.visible = false;
              }
            });
          }],
          // 2) Ampola de CaC2 levanta verticalmente, posiciona sobre a boca e escorrega suave para dentro
          [0.75, function (u) {
            spheres.forEach(function (b) { b.visible = false; });
            if (u < 0.68) {
              const e = an.sm(u / 0.68);
              amp.position.set(an.lerp(src[0] + 3.2, a.x, e), an.lerp(src[2], a.y + 6.5, e) + Math.sin(Math.PI * e) * 8, an.lerp(src[1], a.z, e));
              amp.rotation.set(0, 0, Math.PI / 2 * (1 - e));
            } else {
              const d = an.sm((u - 0.68) / 0.32);
              amp.position.set(a.x, an.lerp(a.y + 6.5, a.y - 4.0, d), a.z);
              amp.rotation.set(0, 0, 0);
            }
          }]
        ], function () {
          spheres.forEach(function (b) { b.visible = false; });
          amp.visible = false;
          sp.st = 'carregado';
          log('Speedy: três esferas de aço e a cápsula de carbureto na garrafa.');
          hud.toast('Agora feche: clique no speedy para enroscar a tampa.', 'info');
        });
        if (cb.sound) cb.sound('esferas');
        return true;
      }
      if (tg === 'speedy') {
        const sp = S.spd;
        if (sp.st === 'fechado') { capTo(true, function () { sp.st = 'aberto'; hud.toast('Tampa aberta. Ponha a amostra pesada pela boca da garrafa.', 'info'); }); return true; }
        if (sp.st === 'aberto') { hud.showInfo(['Speedy aberto', 'Ponha a amostra pesada no recipiente pela boca da garrafa.'], 5); return true; }
        if (sp.st === 'amostra') { hud.toast('Faltam as esferas e a cápsula de carbureto: clique no estojo ao lado.'); return true; }
        if (sp.st === 'carregado') { capTo(false, function () { sp.st = 'pronto'; hud.toast('Tampa fechada. Clique de novo para pegar e sacudir.', 'info'); }); return true; }
        if (sp.st === 'pronto') { sp.st = 'agitando'; shakeSpeedy(readSpeedy); return true; }
        if (sp.st === 'lido') {
          if (S.fog.lit || S.alc.burning) issue('O speedy foi aberto perto de uma chama; o gás do carbureto é inflamável.');
          capTo(true, function () {
            sp.st = 'aberto'; sp.p = 0; sp.m = null; sp.mw = 0; sp.md = 0;
            sc.spSoil.visible = false; sc.SK.needle.rotation.y = 0.9;
            hud.toast('Tampa aberta com cuidado, solo, esferas e cápsula retirados. O speedy está limpo.', 'ok');
          });
          return true;
        }
        return true;
      }
      if (tg === 'fog') {
        if (S.fog.lit) { S.fog.lit = false; ST.fog.fl.visible = false; hud.toast('Fogareiro apagado.', 'ok'); }
        else hud.toast('Acenda o fogareiro com o fósforo.');
        return true;
      }
      return false;
    }
    // segurar o clique sem nada na mão, na espátula ou no recipiente onde ela está: mexer em círculos
    function contOf(tg) { return tg === 'esp' ? IT.esp.inC : (tg === 'pote' || tg === 'frig') && IT.esp.inC === tg ? tg : null; }
    function holdKind(tg) {
      const c = contOf(tg);
      if (c && hasSoil(IT[c])) return { k: 'mexer', c: c, dur: 9999, label: '' };
      return null;
    }
    function holdStep(tg, hk, dt, t) {
      if (hk.k !== 'mexer') return;
      if (S.stir !== hk.c) espAlvo = handleAng(IT[hk.c]);
      stir(hk.c, true);
    }
    // frigideira no fogo: como está o solo, sem dispensar a conferência com o vidro
    function frigGauge() {
      const f = S.frig, c = IT.frig.c, u = c.mw / Math.max(1e-6, c.mw0), seco = u <= 0.015;
      if (!(S.fog.lit && IT.frig.on === 'fog')) return { t: IT.frig.on === 'fog' ? 'Fogareiro apagado' : 'Fora do fogo', label: 'Assim o solo não seca', k: 0, z: '' };
      const g = { t: u > 0.5 ? 'Solo úmido' : u > 0.12 ? 'Secando' : seco ? 'Parece seco' : 'Quase seco', label: seco ? (f.glassOk ? 'Apague o fogo e pese' : 'Confira com o vidro') : S.stir === 'frig' ? 'Mexendo' : 'Segure na espátula para mexer', k: 1 - u, z: seco ? 'ok' : '' };
      if (f.idleStir > 4 && !seco) { g.z = 'alto'; g.label = 'Mexa: o fundo está esquentando demais'; }
      if (f.dryT > 5) { g.z = 'alto'; g.label = 'Apague o fogo para não queimar os grãos'; }
      return g;
    }
    function mexerGauge(c) { return c === 'frig' ? frigGauge() : { t: 'Mexendo', label: S.alc.burning ? 'A chama dura mais ' + Math.ceil(S.alc.dur - S.alc.burnT) + ' s' : '', k: 0, z: '' }; }
    // olhar a frigideira acesa também mostra
    function peek(tg) { return S.fog.lit && IT.frig.on === 'fog' && hasSoil(IT.frig) && (tg === 'frig' || tg === 'fog' || (tg === 'esp' && IT.esp.inC === 'frig')) ? frigGauge() : null; }
    function holdEnd(tg, hk) { if (hk.k === 'mexer') stir(null, false); }

    // ================================================= tempo
    function advance(dh) { S.h += dh; }
    function tickReal(dt) { S.h += dt / 3600; tickEsp(dt); tickAlc(dt); tickFrig(dt); bal.tick(dt); session.tick(dt); }
    function hm(h) {
      const s = Math.round(h * 3600);
      if (s < 90) return s + ' s';
      const m = Math.round(h * 60);
      if (m < 60) return m + ' min';
      return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min';
    }
    function clockInfo() {
      const rows = [];
      if (S.fog.lit) rows.push(['Fogareiro', 'aceso']);
      if (S.alc.burning) rows.push(['Álcool', 'queimando']);
      return { h: S.h, rows: rows };
    }
    function timeSugs() { return []; }

    // ================================================= passo a passo, dica e problemas
    const STEPS = ['Speedy: pesar a amostra (6 a 20 g) e pôr na garrafa', 'Speedy: pôr esferas e cápsula, fechar e sacudir',
      'Álcool: pesar o pote vazio e com uns 50 g de solo', 'Álcool: queimar de 2 a 3 vezes, mexendo, e pesar seco',
      'Frigideira: pesar com a espátula e com uns 200 g de solo', 'Frigideira: secar no fogo, mexendo, até a massa constante',
      'Comparar os três métodos no caderno'];
    function steps() {
      const sp = S.spd, a = S.alc, f = S.frig;
      const d = [
        sp.reads.length > 0 || ['amostra', 'carregado', 'pronto', 'agitando', 'lido'].indexOf(sp.st) >= 0,
        !!speedyResult(),
        a.P1 != null && a.P2 != null,
        a.P3 != null && a.burns >= 1,
        f.mt != null && f.mta != null && f.mta - f.mt >= FRIG_MIN,
        !!f.cte,
        S.done
      ];
      return root.EduSolosSystems.steps(STEPS.map(function (t, i) { return [t, d[i] ? 1 : 0, 1]; }));
    }
    function issues() { return S.issues.slice(); }
    // o próximo passo de cada método: [dica, peça a pegar, onde usar]
    function solo(alvo) { return IT.concha.load ? alvo : 'bacia'; }
    function nextSpd() {
      const sp = S.spd;
      if (sp.st === 'carregado') return ['Clique no speedy para enroscar a tampa.', null, 'speedy'];
      if (sp.st === 'pronto') return ['Clique no speedy para pegar e sacudir.', null, 'speedy'];
      if (sp.st === 'agitando') return ['Sacudindo o speedy.', null, null];
      if (sp.st === 'amostra') return ['Clique no estojo para pôr as esferas e a cápsula de carbureto.', null, 'amp'];
      if (sp.st === 'lido') return ['Leitura fora da faixa. Clique no speedy para abrir e limpar, e repita com outra massa.', null, 'speedy'];
      if (sp.tare == null) return ['Speedy: leve o recipiente pequeno vazio à balança de precisão.', 'rec', 'bal'];
      if (sp.m == null || sp.m < 0.5) return IT.rec.on === 'bal' ? ['Com a concha, ponha de 6 a 20 g de solo no recipiente.', 'concha', solo('rec')] : ['Ponha o recipiente na balança de precisão.', 'rec', 'bal'];
      if (sp.st === 'fechado') return ['Clique no speedy para desenroscar a tampa.', null, 'speedy'];
      return ['Leve o recipiente com a amostra até a boca do speedy.', 'rec', 'speedy'];
    }
    function nextAlc() {
      const a = S.alc, p = IT.pote;
      if (a.P1 == null) return ['Álcool: leve o pote vazio à balança de precisão (P1).', 'pote', 'bal'];
      if (a.P2 == null) return p.on === 'bal' ? ['Com a concha, ponha uns 50 g de solo no pote (P2).', 'concha', solo('pote')] : ['Ponha o pote na balança de precisão.', 'pote', 'bal'];
      const umido = p.c.mw / (p.c.mw0 || 1) > 0.04;
      if ((a.burns === 0 || umido) && p.on !== 'supA') return ['Leve o pote ao suporte.', 'pote', 'supA'];
      if ((a.burns === 0 || umido) && !espIn(p)) return ['Ponha a espátula no pote: ela mexe o solo enquanto o álcool queima.', 'esp', 'pote'];
      if (a.vol >= ALC.min) return ['Acenda o álcool com o fósforo.', 'fosforo', 'pote'];
      if (a.burns === 0) return ['Ponha álcool no pote até cobrir a amostra.', 'alcool', 'pote'];
      if (umido) return ['Ainda úmido: ponha álcool e queime de novo (2 a 3 vezes ao todo).', 'alcool', 'pote'];
      if (a.P1esp !== espIn(p)) return a.P1esp ? ['Ponha a espátula no pote: ele foi pesado com ela.', 'esp', 'pote'] : ['Tire a espátula do pote antes de pesar.', 'esp', null];
      return ['Pese o pote com o solo seco (P3).', 'pote', 'bal'];
    }
    function nextFrig() {
      const f = S.frig, fr = IT.frig, esp = IT.esp.inC === 'frig';
      if (f.mt == null) return esp ? ['Frigideira: pese com a espátula na balança de 1,5 kg.', 'frig', 'balG'] : ['Frigideira: ponha a espátula na frigideira para pesar as duas.', 'esp', 'frig'];
      if (f.mta == null || (f.heatT <= 0 && f.mta - f.mt < FRIG_MIN)) return fr.on === 'balG' ? ['Com a concha, ponha uns 200 g de solo na frigideira.', 'concha', solo('frig')] : ['Ponha a frigideira na balança de 1,5 kg.', 'frig', 'balG'];
      const fogo = f.heatT - f.hw;   // segundos de fogo desde a última pesagem
      if (fr.on === 'fog') {
        if (!S.fog.lit) return fogo > 2 && f.glassOk ? ['Pese a frigideira, com a espátula, na balança de 1,5 kg.', 'frig', 'balG'] : ['Acenda o fogareiro com o fósforo.', 'fosforo', 'fog'];
        if (!esp) return ['Ponha a espátula na frigideira para mexer.', 'esp', 'frig'];
        if (fr.c.mw / (fr.c.mw0 || 1) > 0.015 || fogo < 4) return ['Segure o clique na espátula para mexer.', null, 'esp'];
        if (!f.glassOk) return ['Ponha o vidro sobre a frigideira para ver se ainda sai vapor.', 'vidro', 'frig'];
        return ['Clique no fogareiro para apagar o fogo.', null, 'fog'];
      }
      if (fogo > 2 && f.glassOk) return ['Pese a frigideira, com a espátula, na balança de 1,5 kg.', 'frig', 'balG'];
      if (!f.dry.length) return ['Leve a frigideira ao fogareiro.', 'frig', 'fog'];
      return ['Aqueça mais um pouco, mexendo, e pese de novo até a massa ficar constante.', 'frig', 'fog'];
    }
    // a dica acompanha o método em que a pessoa está mexendo (peça na mão, o que está no fogo ou o posto)
    function next(held, spot) {
      if (mexer.active()) return ['Segure o clique para mexer até a chama apagar.', null, null];
      if (session.active()) return ['Segure o clique para despejar e solte no ponto certo.', null, null];
      if (S.done) return ['Comparação concluída. Esc abre o menu para sair ou refazer.', null, null];
      const a = S.alc, f = S.frig, id = held ? held.id : null, okS = !!speedyResult(), okA = a.P3 != null;
      if (a.burning) return IT.esp.inC === 'pote' ? ['Segure o clique na espátula para mexer enquanto o álcool queima.', null, 'esp'] : ['Ponha a espátula no pote para mexer enquanto queima.', 'esp', 'pote'];
      if (id === 'fosforo' && !a.alcIn && !S.fog.lit && IT.frig.on === 'fog') return nextFrig();
      if (!f.cte && ((S.fog.lit && IT.frig.on === 'fog') || id === 'frig' || id === 'vidro' || IT.frig.on === 'balG')) return nextFrig();
      if (!okA && (id === 'pote' || id === 'alcool' || a.alcIn || IT.pote.on === 'bal')) return nextAlc();
      if (!okS && id === 'rec') return nextSpd();
      if (spot === 2 && !okA) return nextAlc();
      if (spot === 3 && !f.cte) return nextFrig();
      if (!okS) return nextSpd();
      if (!okA) return nextAlc();
      if (!f.cte) return nextFrig();
      return ['Abra o caderno (C) e compare os três métodos com a estufa.', null, 'caderno'];
    }
    const G = root.EduSolosSystems.guide(IT, next);
    function infoText(id) {
      const it = IT[id], st = ST[id];
      if (it && it.kind === 'concha') return ['Concha', it.load ? 'Com uns ' + fmt(it.load, 0) + ' g de solo úmido.' : 'Vazia. Pegue solo na bacia.'];
      if (it && it.id === 'bacia') return [it.name, 'Pegue o solo com a concha. O que não foi usado pode voltar para cá.'];
      if (it && it.id === 'rec') return ['Recipiente do speedy', hasSoil(it) ? 'Com uns ' + fmt(it.c.md + it.c.mw, 1) + ' g de solo.' : 'Vazio. Pese vazio e com a amostra.'];
      if (it && it.id === 'pote') return ['Pote do álcool', S.alc.burning ? 'Queimando.' : hasSoil(it) ? (S.alc.burns ? S.alc.burns + (S.alc.burns === 1 ? ' queima' : ' queimas') + ' até agora.' : 'Com solo úmido.') : 'Vazio.'];
      if (it && it.id === 'frig') return ['Frigideira', hasSoil(it) ? 'Com a amostra.' : 'Vazia.'];
      if (it && it.kind === 'alcool') return ['Álcool etílico', 'Para cobrir a amostra no pote antes de acender.'];
      if (it && it.kind === 'fosforo') return ['Fósforos', 'Acendem o álcool no pote e o fogareiro.'];
      if (it && it.kind === 'esp') return ['Espátula', it.inC ? 'Dentro ' + (it.inC === 'pote' ? 'do pote' : 'da frigideira') + '. Segure o clique para mexer; clique para pegar.' : 'Leve ao pote ou à frigideira para mexer a amostra.'];
      if (it && it.kind === 'vidro') return ['Placa de vidro', 'Sobre a frigideira no fogo, embaça se ainda sai vapor.'];
      if (st) return [st.name, ''];
      return ['', ''];
    }

    // ================================================= comparação
    function results() {
      const sr = speedyResult();
      return [
        { k: 'spd', n: 'Speedy', w: sr ? sr.w : null, nota: sr ? fmt(sr.p, 2) + ' kgf/cm² com ' + fmt(sr.m, 2) + ' g' : null },
        { k: 'alc', n: 'Álcool', w: S.alc.w, nota: S.alc.w != null ? S.alc.burns + (S.alc.burns === 1 ? ' queima' : ' queimas') : null },
        { k: 'frig', n: 'Frigideira', w: S.frig.w, nota: S.frig.w != null ? S.frig.dry.length + (S.frig.dry.length === 1 ? ' pesagem seca' : ' pesagens secas') + (S.frig.cte ? ', massa constante' : '') : null }
      ];
    }
    function conclude() {
      if (S.done) return 'ok';
      const miss = results().filter(function (r) { return r.w == null; }).map(function (r) { return r.n.toLowerCase(); });
      if (miss.length) return 'Falta terminar: ' + miss.join(', ') + '.';
      if (!S.frig.cte && !S.warnCte) { S.warnCte = true; return 'A frigideira ainda não tem massa constante (duas pesagens iguais). Clique de novo para comparar assim mesmo.'; }
      S.done = true;
      log('Comparação com a estufa (' + fmt(W0 * 100, 1) + ' %): ' + results().map(function (r) { return r.n.toLowerCase() + ' ' + fmt(r.w * 100, 1) + ' %'; }).join(', ') + '.');
      cb.onDone();
      return 'ok';
    }

    function cadAction() { const r = conclude(); return r === 'ok' ? '' : r; }

    reset();
    return {
      cadAction: cadAction,
      reset: reset, getState: function () { return S; }, resolve: resolve, tap: tap, holdKind: holdKind, holdStep: holdStep, holdEnd: holdEnd, mexerGauge: mexerGauge, peek: peek,
      onPick: onPick, onDrop: onDrop, reading: reading, advance: advance, tickReal: tickReal, clockInfo: clockInfo, timeSugs: timeSugs, hm: hm,
      steps: steps, issues: issues, session: session, next: G.next, hintText: G.hintText, guideTarget: G.guideTarget, readings: function () { return lastR; }, infoText: infoText, conclude: conclude, results: results, speedyResult: speedyResult,
      fmt: fmt, FRIG_MIN: FRIG_MIN, W0: W0, KSP: KSP
    };
  }
  root.EduSolosUmiRules = createUmiRules;
})(this);
