// Ensaio 3, regras: a queima do álcool e a frigideira no fogareiro.
(function (root) {
  'use strict';
  root.EduSolosUmiFogo = function (x) {
    const { S, IT, hud, BURN_ML, cb, sc, mexer, SYS, an, ALC, pourer, fmt, T3 } = x;

    function tickAlc(dt) {
      const a = S.alc, it = IT.pote;
      if (!a.burning) return;
      a.burnT += dt;
      const stirring = S.stir === 'pote';
      if (stirring) a.stirT += dt;
      const k = stirring ? 0.2 : 0.0875;
      it.c.mw *= Math.exp(-k * dt);
      x.showC(it);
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
        x.log('Álcool: queima ' + a.burns + (a.stirT > a.dur * 0.5 ? ', mexendo' : ', mexendo pouco') + '.');
        a.stirT = 0;
        if (left > 0.04) hud.toast('A chama apagou e a amostra ainda parece úmida. Ponha mais álcool e queime de novo, mexendo.', 'info');
        else hud.toast('A chama apagou e a amostra parece seca. Pese o pote.', 'ok');
        x.showC(it);
      }
    }
    function lightAlc() {
      const a = S.alc;
      a.burning = true; a.burnT = 0; a.stirT = 0; a.vol0 = a.vol; a.dur = a.vol * BURN_ML;
      IT.pote.fl.visible = true;
      if (cb.sound) cb.sound('fogo', a.dur);
      // a vista já abre sobre o pote: é só segurar e mexer até a chama apagar
      const p = sc.posOf(IT.pote);
      mexer.open({
        focus: { label: 'Segure o clique para mexer', eye: [p[0] + 16, p[1] + 46, p[2] + 40], at: [p[0], p[1], p[2] + 5] },
        stir: function (on) { x.stir('pote', on); if (cb.sound) cb.sound(on ? 'rub' : 'stop', 'aspero'); },
        done: function () { return !a.burning; },
        gauge: function () { return SYS.dose(a.stirT, a.dur * 0.5, 1e9, S.stir ? 'Mexendo' : 'Mexa o solo', 'A chama dura mais ' + Math.max(0, Math.ceil(a.dur - a.burnT)) + ' s'); },
        msg: { start: 'O álcool pegou fogo. Segure o clique para mexer até a chama apagar.' }
      });
    }

    // ================================================= frigideira
    // chama e chiado seguem o estado: ligam e desligam só quando ele muda
    const soa = {};
    function som(k, on) { if (soa[k] === on) return; soa[k] = on; if (cb.sound) cb.sound(on ? 'liga' : 'desliga', k); }
    function tickFrig(dt) {
      const f = S.frig, it = IT.frig;
      const heating = S.fog.lit && it.on === 'fog' && x.hasSoil(it);
      it.vapor.visible = heating && it.c.mw / Math.max(1e-6, it.c.mw0) > 0.02;
      som('fogareiro', !!S.fog.lit); som('chiado', it.vapor.visible);
      if (it.vapor.visible) {
        f.vt += dt;   // relógio próprio: o do ensaio corre acelerado
        an.vaporPlume(it.vapor, f.vt, { speed: 0.52, height: 10.5, radius: 3.6, maxOp: 0.28 });
      }
      if (!heating) { f.idleStir = 0; f.dryT = 0; return; }   // fora do fogo ela esfria
      f.heatT += dt;
      const stirring = S.stir === 'frig';
      if (stirring) f.idleStir = 0; else f.idleStir += dt;
      it.c.mw *= Math.exp(-(stirring ? 0.36 : 0.12) * dt);
      // sem mexer, o fundo esquenta demais; seco e ainda no fogo, as partículas começam a queimar
      if (f.idleStir > 6) f.queima += dt * 0.0006;
      const dry = it.c.mw / Math.max(1e-6, it.c.mw0) < 0.005;
      if (dry) {
        f.dryT = (f.dryT || 0) + dt;
        if (f.dryT > (f.dry.length ? 9 : 5)) f.queima += dt * 0.0004;
        if (!f.warnDry && !f.dry.length) { f.warnDry = true; hud.toast('A amostra já está seca. Apague o fogo para não queimar as partículas.'); }
      }
      f.queima = Math.min(0.03, f.queima);
      it.c.ex = it.c.md * f.queima;
      if (f.queima > 0.004) x.issue('A amostra da frigideira esquentou demais (sem mexer ou depois de seca), e parte das partículas queimou: a umidade sai maior.');
      x.showC(it);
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
        x.regrab(it);
        if (done) done();
      });
    }
    // frasco de álcool: vai para o lado do pote, desenrosca a tampa, inclina e despeja um filete contínuo com zoom suave; volta, tampa e retorna à bancada
    function showAlc() {
      const a = S.alc, po = IT.pote;
      a.alcIn = a.vol > 0.5; po.alc.visible = a.alcIn;
      po.alc.position.y = 0.45 + Math.min(1.6, x.massa(po) / 60 * 1.6) * 0.75 + a.vol / ALC.bom * 1.0;
      x.showC(po);
    }
    function pourAlc(it, po) {
      const a = S.alc, at = x.top('pote', 0), cg = it.capG;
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
          if (v > ALC.bom) { x.issue('Foi álcool demais numa das queimas: a chama demora e aquece mais a amostra.'); hud.toast('Foi álcool demais. A chama vai demorar. Acenda com o fósforo.'); }
          else hud.toast('O álcool cobre a amostra. Acenda com o fósforo.', 'ok');
        },
        msg: { start: 'Segure o clique para pôr álcool e solte quando ele cobrir a amostra.', below: 'O álcool ainda não cobre a amostra. Segure o clique para pôr mais.', over: 'O pote encheu.' }
      });
    }
    // frigideira no fogo: como está o solo, sem dispensar a conferência com o vidro
    function frigGauge() {
      const f = S.frig, c = IT.frig.c, u = c.mw / Math.max(1e-6, c.mw0), seco = u <= 0.015;
      if (!(S.fog.lit && IT.frig.on === 'fog')) return { t: IT.frig.on === 'fog' ? 'Fogareiro apagado' : 'Fora do fogo', label: 'Assim o solo não seca', k: 0, z: '' };
      // já pesada seca: este fogo é só para conferir se a massa muda
      if (f.dry.length) { const q = f.heatT - f.hw, ok = q >= 3; return { t: ok ? 'Aqueceu mais um pouco' : 'Aquecendo de novo', label: ok ? 'Apague o fogo e pese outra vez' : 'Mexa, para conferir se a massa fica constante', k: Math.min(1, q / 3), z: f.dryT > 9 ? 'alto' : ok ? 'ok' : '' }; }
      const g = { t: u > 0.5 ? 'Solo úmido' : u > 0.12 ? 'Secando' : seco ? 'Parece seco' : 'Quase seco', label: seco ? (f.glassOk ? 'Apague o fogo e pese' : 'Confira com o vidro') : S.stir === 'frig' ? 'Mexendo' : 'Segure na espátula para mexer', k: 1 - u, z: seco ? 'ok' : '' };
      if (f.idleStir > 4 && !seco) { g.z = 'alto'; g.label = 'Mexa: o fundo está esquentando demais'; }
      if (f.dryT > 5) { g.z = 'alto'; g.label = 'Apague o fogo para não queimar os grãos'; }
      return g;
    }
    function mexerGauge(c) { return c === 'frig' ? frigGauge() : { t: 'Mexendo', label: S.alc.burning ? 'A chama dura mais ' + Math.ceil(S.alc.dur - S.alc.burnT) + ' s' : '', k: 0, z: '' }; }
    // olhar a frigideira acesa também mostra
    function peek(tg) { return S.fog.lit && IT.frig.on === 'fog' && x.hasSoil(IT.frig) && (tg === 'frig' || tg === 'fog' || (tg === 'esp' && IT.esp.inC === 'frig')) ? frigGauge() : null; }

    return { tickAlc: tickAlc, lightAlc: lightAlc, tickFrig: tickFrig, glassCheck: glassCheck, pourAlc: pourAlc, mexerGauge: mexerGauge, peek: peek };
  };
})(this);
