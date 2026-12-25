// Ensaio 7, regras: da amostra à proveta cheia. Pesar, juntar defloculante, repouso, dispersão, passar à proveta e completar.
// O que fica grudado no béquer e no copo só vai junto se a pessoa lavar com a pisseta, como na norma (4.3.6 e 4.3.8).
(function (root) {
  'use strict';
  root.EduSolosSedPreparo = function (x) {
    const { sc, an, hud, cb, S, IT, ST, SYS, SOIL, NORMA, num, issue, nota, regrab } = x, beq = IT.beq, copo = IT.copo, pro = IT.pro, lastR = {};
    const GRUDA = 0.04, AGUA_C = { color: '#bce4ff', radius: 0.26, opacity: 0.66, arc: 1.2 }, BARRO = { color: sc.COR, radius: 0.5, opacity: 0.85, arc: 1.2 }, SAL = { color: '#dcecee', radius: 0.32, opacity: 0.7, arc: 1.1 };
    function pos(it, dz) { const p = sc.posOf(it); return [p[0], p[1], p[2] + (dz == null ? it.lip : dz)]; }

    // ================================================= balança de precisão, com a tara do béquer
    function massa() { return ST.bal.slots[0].it === beq ? beq.tare + S.beq.solo + S.beq.sol * 1.03 - S.tara : 0; }
    function redonda() { return Math.round(massa() * 100) / 100; }
    const bal = SYS.balance({ read: redonda, show: function () { const m = bal.moving('bal'), t = num(bal.disp('bal'), 2); lastR.bal = t + ' g' + (m ? ' · …' : ST.bal.slots[0].it ? ' · ESTÁVEL' : ''); ST.bal.tex.userData.paint(t, !m); }, done: function (k, r) { r.fim(redonda()); } });
    function podeZerar() { return ST.bal.slots[0].it === beq && !S.beq.solo && !S.tara && !bal.moving('bal'); }
    function toqueBal() {
      if (bal.moving('bal')) return; if (podeZerar()) { S.tara = beq.tare; bal.show('bal'); cb.sound('beep'); hud.toast('Zerada com o béquer.', 'ok'); return; }
      hud.toast(ST.bal.slots[0].it !== beq ? 'Ponha o béquer vazio no prato.' : S.beq.solo ? 'A tara se faz com o béquer vazio.' : 'Já está zerada.', 'info');
    }
    function poeBeq() {
      return { label: 'Pôr na balança', fit: [ST.bal.pan, [0, 0, 0]], go: function () { ST.bal.slots[0].it = beq; beq.slot = ['bal', 0]; if (S.beq.solo) S.tara = beq.tare; an.arcGlide(beq, ST.bal.pan, [0, 0, 0], 0.4, function () { cb.sound('put', 'bequer'); bal.start('bal', { fim: function (v) { hud.toast(S.beq.solo ? 'Béquer de volta, com a tara descontada: ' + num(v, 2) + ' g.' : 'Béquer vazio: ' + num(v, 2) + ' g. Clique na balança para zerar.', 'info'); } }); }); } };
    }
    function saiu() { ST.bal.slots[0].it = null; beq.slot = null; S.tara = 0; bal.cancel('bal'); bal.show('bal'); }

    // ================================================= o que se vê nos recipientes
    function mostraBeq() { const b = S.beq, v = b.solo / 2.4 + b.sol + b.agua; beq.ref.setState(b.solo > 0.5 && !b.sol, v > 3 && (b.sol || b.agua) ? v / 330 : 0, b.solo > 0.5 || b.resto > 0); beq.ref.parts.solo.scale.y = Math.max(0.1, b.solo / 60); beq.ref.parts.solo.position.y = 0.42 + 0.725 * Math.max(0.1, b.solo / 60); if (b.sol && b.mex < 1 && b.solo) { beq.ref.parts.solo.visible = true; beq.ref.parts.solo.scale.y *= 1 - 0.8 * b.mex; } }
    // altura do líquido no copo cônico, em cm a partir do fundo de dentro
    function nivelCopo(v) { return 12.2 * Math.pow(Math.max(0, v) / NORMA.copo, 0.9); }
    function mostraCopo() { copo.ref.setLevel(nivelCopo(S.copo.vol) / 14.6, S.copo.disp ? 'dispersed' : true); if (S.copo.vol < 1) copo.ref.parts.suspensao.visible = false; }
    function mostra() { mostraBeq(); mostraCopo(); IT.p250.ref.volume(S.p250); IT.concha.show(); x.mostraPro(); bal.show('bal'); }

    // ================================================= despejar segurando o clique
    const pourer = SYS.pourer({ an: an, sc: sc, sound: cb.sound, toast: function (t, k) { hud.toast(t, k); }, onFocus: cb.onFocus, onGauge: cb.onGauge, onEnd: regrab });
    function dosar(h) {
      const b = S.beq, bom = NORMA.massa;
      return { label: 'Pôr solo no béquer', go: function () {
        pourer.open(SYS.scoopPour(an, h, pos(beq), SOIL.id, { min: NORMA.min, max: 145, level: function () { return b.solo; }, left: function () { return h.load; },
          mais: { de: function () { return [ST.bacia.anchor[0], ST.bacia.anchor[1], sc.Z + 4]; }, pega: function () { h.load = SYS.CONCHA; h.show(); return true; } },
          rate: function () { const f = bom - b.solo; return f > 30 ? 34 : f > 0 ? 4 + f : 6; }, add: function (q) { b.solo += q; h.load = Math.max(0, h.load - q); h.show(); mostraBeq(); bal.show('bal'); },
          gauge: function (q) { return SYS.dose(q, NORMA.min, NORMA.max, num(q, 0) + ' g', 'Solo arenoso: a norma pede uns ' + bom + ' g'); },
          ok: function () { bal.start('bal', { fim: function (m) { S.Mu = m; nota('amostra para a sedimentação, Mu = ' + num(m, 2) + ' g.'); } }); },
          msg: { start: 'Segure o clique para pôr o solo e solte perto de ' + bom + ' g.', below: 'Ainda falta solo. Segure o clique.', over: 'Já tem solo demais.', empty: 'A concha esvaziou. Pegue mais solo.' } })); } };
    }
    // o frasco abre antes e fecha depois
    function tampa(abre) { return function (fim) { const t = IT.frasco.tampa; an.anim(0.35, function (u) { const e = abre ? an.sm(u) : 1 - an.sm(u); t.position.y = 17 + 7 * e; t.rotation.y = 9 * e; t.visible = e < 0.96; }, fim); }; }
    function medir(h) {
      const bom = NORMA.sol; return { label: 'Medir o defloculante', go: function () {
        cb.sound('rosca'); pourer.open({ tool: h, at: pos(IT.p250), tilt: 1.75, reach: 17.4, lift: 5.5, min: bom - 3, max: 150, lado: { dist: 50, desce: 9 }, snd: 'agua', before: tampa(true), after: tampa(false),
          rate: function () { const f = bom - S.p250; return f > 25 ? 34 : f > 0 ? 3 + f * 0.9 : 4; }, level: function () { return S.p250; }, add: function (v) { S.p250 += v; IT.p250.ref.volume(S.p250); },
          flow: function (de, para) { an.pourStream(de, para, 0.5, SAL); }, gauge: function (v) { return Object.assign(SYS.dose(v, bom - 3, bom + 3, num(v, 0) + ' cm³', v < bom - 3 ? 'Até o traço de ' + bom + ' cm³' : v <= bom + 3 ? 'No traço: solte' : 'Passou do traço'), { nivel: { v: v, alvo: bom, max: 250, cor: '#a9cdd3' } }); }, ok: function () {},
          msg: { start: 'Segure o clique para despejar e solte no traço vermelho, em ' + bom + ' cm³.', below: 'Ainda não chegou ao traço. Segure o clique.', over: 'Passou do traço. Devolva ao frasco e meça de novo.', empty: '' } }); } };
    }
    // despeja um líquido de uma vez: anda(u) de 0 a 1, fim()
    function verte(h, para, cor, anda, fim) { an.pourTo(h, pos(para), { dur: 0.9, liquido: cor, onProgress: anda, mid: function () { anda(1); }, done: function () { fim(); regrab(h); } }); cb.sound('agua', 'jato'); }
    // lava com a pisseta: a água leva o que ficou grudado
    function lavar(h, it, r, quanto) { return { label: 'Lavar com água destilada', go: function () { cb.sound('agua', 'jato'); an.squirt(h, pos(it, it.lip - 0.5), { dur: 1.1, onProgress: function (u) { r.agua = quanto * an.sm(u); mostra(); }, mid: function () { r.agua = quanto; r.lavado = true; }, done: function () { mostra(); regrab(h); hud.toast('Despeje também a água de lavagem.', 'info'); } }); } }; }

    // ================================================= bagueta: misturar o solo com a solução
    const mexer = SYS.stirrer({ onFocus: cb.onFocus, onGauge: cb.onGauge, toast: function (t, k) { hud.toast(t, k); } }); let gira = 0, mexendo = false, som = false;
    function misturar(h) {
      return { label: 'Misturar', go: function () {
        const b = S.beq, p = sc.posOf(beq), at = [p[0], p[1], p[2] + 11.5]; an.arcGlide(h, [at[0], at[1], at[2] + 9], [0, 0, 0], 0.4, function () { an.arcGlide(h, at, [0, 0, 0.1], 0.25, function () {
          mexer.open({ focus: { label: 'Misturar', eye: [p[0] + 8, p[1] + 34, p[2] + 24], at: [p[0], p[1], p[2] + 5] }, stir: function (on) { mexendo = on; if (on !== som) { som = on; if (on) cb.sound('rub', 'suave'); else cb.sound('stop'); } }, gauge: function () { return { t: b.mex > 0.7 ? 'Quase tudo molhado' : 'Ainda há solo seco', label: 'Segure o clique para mexer', k: b.mex }; }, done: function () { return b.mex >= 1; }, msg: { start: 'Segure o clique para mexer até todo o solo ficar molhado.' } }); S.mexe = h;
        }, 0); }, 6);
      } };
    }
    function tickMexe(dt) {
      const h = S.mexe; if (!h) return;
      if (!mexer.active()) { S.mexe = null; mexendo = false; regrab(h); if (S.beq.mex >= 1) hud.toast('Tudo molhado. Deixe em repouso por ' + NORMA.repouso + ' h.', 'ok'); return; }
      if (mexendo && S.beq.mex < 1) { gira += dt * 7; S.beq.mex = Math.min(1, S.beq.mex + dt / 2.2); mostraBeq(); }
      const p = sc.posOf(beq); sc.setPos(h, p[0] + Math.cos(gira) * 0.5, p[1] + Math.sin(gira) * 0.5, p[2] + 11.5); h.g.rotation.set(-Math.sin(gira) * 0.12, 0, Math.cos(gira) * 0.12);   // o meio quase parado, a ponta de baixo roda
    }

    // ================================================= dispersor: 15 min à vista
    function ligar() {
      if (S.gira) { hud.toast('Dispersor ligado. Espere os ' + NORMA.disp + ' min.', 'info'); return; }
      if (ST.disp.slots[0].it !== copo) { hud.toast('Encaixe o copo com a amostra.'); return; } if (S.copo.disp) { hud.toast('A amostra já foi dispersa. Passe à proveta.', 'info'); return; }
      S.gira = { t: 0, h0: S.h }; cb.sound('chave'); cb.sound('liga', 'dispersor'); ST.disp.ref.setRunning(true, '10000'); hud.toast('Dispersando por ' + NORMA.disp + ' min.', 'info');
    }
    function tickDisp(dt) {
      const g = S.gira; if (!g) return; g.t += dt; const u = Math.min(1, g.t / 4), he = ST.disp.ref.parts.helice; he.rotation.y += dt * 60; he.position.x = Math.sin(g.t * 50) * 0.02; S.h = g.h0 + NORMA.disp / 60 * u; if (u > 0.4 && !g.cor) { g.cor = true; copo.ref.setLevel(nivelCopo(S.copo.vol) / 14.6, 'dispersed'); }
      if (u >= 1) { S.gira = null; S.copo.disp = true; he.position.x = 0; cb.sound('desliga', 'dispersor'); cb.sound('beep'); ST.disp.ref.setRunning(false); mostraCopo(); hud.toast('Disperso. Tire o copo e passe à proveta.', 'ok'); }
    }

    // ================================================= o que cada peça faz
    function resolvePrep(h, tg) {
      const b = S.beq, c = S.copo, p = S.pro, t = IT[tg];
      switch (h.kind) {
        case 'concha':
          if (tg === 'bacia') return h.load ? { label: 'Devolver à bacia', go: function () { an.pourTo(h, [ST.bacia.anchor[0], ST.bacia.anchor[1], sc.Z + 8], { lot: SOIL.id, dur: 0.55, mid: function () { h.load = 0; h.show(); cb.sound('solo'); }, done: function () { regrab(h); } }); } } : { label: 'Encher a concha', go: function () { an.scoopFrom(h, [ST.bacia.anchor[0], ST.bacia.anchor[1], sc.Z + 4], { lot: SOIL.id, mid: function () { h.load = SYS.CONCHA; h.show(); cb.sound('solo'); }, done: function () { regrab(h); } }); } };
          if (tg !== 'bal' && t !== beq) return null; if (!h.load) return { label: 'A concha está vazia', msg: 'Pegue solo na bacia.' };
          return S.Mu != null ? { label: 'A amostra já foi pesada' } : ST.bal.slots[0].it !== beq ? { label: 'Ponha o béquer na balança', msg: 'Ponha o béquer vazio na balança e zere antes.' } : !S.tara ? { label: 'Zere a balança antes', msg: 'Com o béquer vazio no prato, clique na balança para zerar.' } : dosar(h);
        case 'bequer':
          if (tg === 'bal') return ST.bal.slots[0].it ? { label: 'Balança ocupada' } : S.Mu != null ? { label: 'A amostra já foi pesada' } : poeBeq();
          if (t === beq || (t !== copo && t !== pro)) return null; if (t === pro) return { label: 'Passe pelo dispersor antes', msg: 'A amostra vai ao copo e ao dispersor antes da proveta.' };
          if (!b.solo && !b.agua) return { label: 'O béquer está vazio' }; if (b.solo && !b.sol) return { label: 'Falta o defloculante', msg: 'Junte ' + NORMA.sol + ' cm³ de defloculante e deixe em repouso.' }; if (b.solo && b.mex < 1) return { label: 'Misture antes', msg: 'Misture com a bagueta até todo o solo ficar molhado.' };
          if (copo.slot) return { label: 'Tire o copo do dispersor antes' };
          return { label: b.solo ? 'Despejar no copo' : 'Despejar a água de lavagem', go: function () {
            const v0 = c.vol, m0 = c.m, vai = b.solo ? b.solo / 2.4 + b.sol : b.agua, leva = b.solo ? 1 - GRUDA : b.resto, cheio = !!b.solo; if (cheio) { if (S.rep < NORMA.repouso) issue('O solo ficou só ' + num(S.rep, 1) + ' h no defloculante; a norma pede no mínimo ' + NORMA.repouso + ' h. Parte dos finos continuou em grumos.'); S.grumo = Math.max(0, 1 - S.rep / NORMA.repouso); }
            verte(h, copo, BARRO, function (u) { c.vol = v0 + vai * u; mostraCopo(); }, function () { c.m = m0 + leva; c.vol = v0 + vai; if (cheio) { b.resto = GRUDA; } else b.resto = 0; b.solo = b.sol = b.agua = 0; mostra(); }); } };
        case 'frasco': return tg === 'p250' ? (S.beq.sol || S.sol ? { label: 'O defloculante já foi medido' } : S.p250 > NORMA.sol + 3 ? { label: 'Passou do traço', msg: 'Devolva ao frasco e meça de novo.' } : S.p250 >= NORMA.sol - 3 ? { label: 'Já está no traço' } : medir(h)) : t === beq || tg === 'bal' ? { label: 'Meça na proveta antes', msg: 'Meça ' + NORMA.sol + ' cm³ na proveta de 250 cm³ antes.' } : null;
        case 'proveta250':
          if (t === IT.frasco) return S.p250 < 1 ? { label: 'A proveta está vazia' } : { label: 'Devolver ao frasco', go: function () { const v = S.p250; cb.sound('rosca'); tampa(true)(function () { verte(h, IT.frasco, SAL, function (u) { S.p250 = v * (1 - u); IT.p250.ref.volume(S.p250); }, function () { S.p250 = 0; mostra(); tampa(false)(function () {}); }); }); } };
          if (t !== beq && tg !== 'bal') return null; if (tg === 'bal' && ST.bal.slots[0].it !== beq) return null;
          return S.p250 < 1 ? { label: 'A proveta está vazia', msg: 'Meça o defloculante nela com o frasco.' } : S.Mu == null ? { label: 'Pese a amostra antes', msg: 'Pese a amostra no béquer antes de juntar o defloculante.' } : Math.abs(S.p250 - NORMA.sol) > 3.01 ? { label: 'Acerte os ' + NORMA.sol + ' cm³', msg: S.p250 > NORMA.sol ? 'Passou do traço. Devolva ao frasco e meça de novo.' : 'Ainda falta solução. Complete com o frasco.' } : { label: 'Juntar o defloculante', go: function () { const v = S.p250; verte(h, beq, SAL, function (u) { b.sol = v * u; S.p250 = v * (1 - u); mostraBeq(); IT.p250.ref.volume(S.p250); }, function () { b.sol = S.sol = v; S.p250 = 0; S.logs.push('defloculante, ' + num(v, 0) + ' cm³.'); mostra(); }); } };
        case 'bagueta': return t === beq ? (!b.solo || !b.sol ? { label: 'Junte solo e defloculante antes' } : b.mex >= 1 ? { label: 'Já está misturado', msg: 'Deixe em repouso por ' + NORMA.repouso + ' h.' } : beq.slot ? { label: 'Tire o béquer da balança antes' } : misturar(h)) : null;
        case 'copo_disp':
          if (tg === 'disp') return ST.disp.slots[0].it ? { label: 'Dispersor ocupado' } : c.vol < 1 ? { label: 'O copo está vazio' } : c.disp ? { label: 'Já foi disperso', msg: 'Passe a amostra à proveta de 1.000 cm³.' } : nivelCopo(c.vol) < 11.4 ? { label: 'Complete com água antes', msg: 'Com a pisseta, complete com água até 5 cm da borda do copo.' } : { label: 'Encaixar no dispersor', fit: [ST.disp.slots[0].p, [0, 0, 0]], go: function () { ST.disp.slots[0].it = copo; copo.slot = ['disp', 0]; if (b.resto) issue('O béquer não foi lavado: ficou solo grudado nele.'); an.arcGlide(copo, ST.disp.slots[0].p, [0, 0, 0], 0.4, function () { cb.sound('put', 'copo_disp'); hud.toast('Clique no dispersor para ligar.', 'info'); }); } };
          if (t !== pro) return null; if (c.vol < 1 && !c.agua) return { label: 'O copo está vazio' }; if (c.vol > 1 && !c.disp && !c.agua) return { label: 'Passe no dispersor antes', msg: 'Deixe ' + NORMA.disp + ' min no dispersor antes.' }; if (S.sed) return { label: 'As leituras já começaram' };
          return { label: c.vol > 1 ? 'Despejar na proveta' : 'Despejar a água de lavagem', go: function () { const v0 = p.vol, cheio = c.vol > 1, vai = cheio ? c.vol : c.agua, leva = cheio ? c.m * (1 - GRUDA) : c.resto; p.suja = true; p.h0 = S.h; verte(h, pro, BARRO, function (u) { p.vol = v0 + vai * u; x.mostraPro(); }, function () { p.m += leva; p.vol = v0 + vai; p.T = p.T == null ? NORMA.sala : p.T; c.resto = cheio ? c.m * GRUDA : 0; c.vol = c.agua = 0; if (cheio) c.m = 0; p.h0 = S.h; mostra(); }); } };
        case 'pisseta':
          if (t === beq) return b.solo ? { label: 'Aqui vai o defloculante', msg: 'O solo se cobre com a solução de defloculante, não com água.' } : !b.resto ? { label: 'O béquer está limpo' } : b.agua ? { label: 'Já tem água de lavagem', msg: 'Despeje no copo.' } : lavar(h, beq, b, 45);
          if (t === copo || tg === 'disp') {
            if (copo.slot) return { label: 'Tire o copo do dispersor antes' }; if (c.vol < 1) return !c.resto ? { label: 'O copo está vazio' } : c.agua ? { label: 'Já tem água de lavagem', msg: 'Despeje na proveta.' } : lavar(h, copo, c, 70);
            if (c.disp) return { label: 'Passe à proveta antes', msg: 'A água que falta se completa na proveta de 1.000 cm³.' }; if (nivelCopo(c.vol) >= 11.4) return { label: 'Já está a 5 cm da borda' }; if (b.resto) return { label: 'Lave o béquer antes', msg: 'Lave o béquer com a pisseta e despeje aqui. Depois complete.' };
            return { label: 'Completar com água', go: function () { pourer.open(jato(h, copo, { min: function () { return nivelCopo(c.vol) >= 11.6; }, max: NORMA.copo * 1.1, rate: function () { const f = 12.2 - nivelCopo(c.vol); return f > 2 ? 130 : 16 + Math.max(0, f) * 55; }, level: function () { return c.vol; }, add: function (v) { c.vol += v; mostraCopo(); },
              gauge: function () { const n = nivelCopo(c.vol), falta = 17.8 - 0.62 - n; return { t: num(falta, 1) + ' cm até a borda', label: 'A norma pede 5 cm', k: n / 12, z: n < 11.6 ? '' : n < 12.9 ? 'ok' : 'alto' }; }, ok: function () { if (nivelCopo(c.vol) > 12.9) issue('O copo ficou cheio demais no dispersor: a menos de 5 cm da borda, pode espirrar.'); }, msg: { start: 'Segure o clique e solte quando a água ficar a 5 cm da borda.', below: 'Ainda falta água. Segure o clique.', over: 'O copo está cheio demais.', empty: '' } })); } };
          }
          if (t === pro || (tg === 'banho' && pro.slot && pro.slot[0] === 'banho')) return S.sed ? { label: 'As leituras já começaram' } : p.vol < 1 ? { label: 'Falta a amostra', msg: 'Passe a amostra dispersa à proveta antes.' } : S.copo.resto ? { label: 'Lave o copo antes', msg: 'Lave o copo com a pisseta e despeje aqui. Depois complete.' } : p.vol >= 997 ? { label: 'Já está no traço' } : completar(h);
      }
      return null;
    }
    // o bico da pisseta fica sobre o meio da boca, um dedo acima da borda
    function jato(h, it, o) { const a = pos(it, it.lip + 0.4), k = h.g.getObjectByName('socket_bico').position, c = Math.cos(0.42), s = Math.sin(0.42); return Object.assign({ tool: h, at: a, tilt: 0.42, reach: k.x * c + k.y * s + 0.6, lift: 1.6 - (k.y * c - k.x * s), view: [40, 16, 26], snd: 'agua', flow: function (de, para) { an.pourStream(de, para, 0.5, AGUA_C); } }, o); }
    // até o traço de 1.000 cm³: corre longe dele e pinga perto, com o menisco ampliado
    function completar(h) {
      const p = S.pro; return { label: 'Completar até o traço', go: function () {
        pourer.open(jato(h, pro, { min: 997, max: 1012, rate: function () { const f = 1000 - p.vol; return f > 60 ? 150 : f > 0 ? 2.5 + f * 1.1 : 3; }, lado: { dist: 62, desce: 15 }, level: function () { return p.vol; }, add: function (v) { p.vol += v; p.h0 = S.h; x.mostraPro(); },
          gauge: function (v) { const f = v - 1000; return { t: num(v, 0) + ' cm³', label: f < -3 ? 'Até o traço de 1.000 cm³' : f <= 3 ? 'No traço: solte' : 'Passou do traço', k: v / 1000, z: f < -3 ? '' : f <= 3 ? 'ok' : 'alto', nivel: { v: v, alvo: 1000, max: 1050, cor: sc.COR } }; },
          ok: function (v) { if (v > 1003.2) issue('A proveta passou do traço de 1.000 cm³: a suspensão ficou mais diluída que a conta supõe.'); nota('proveta completa até 1.000 cm³.'); }, msg: { start: 'Segure o clique e solte quando o menisco chegar ao traço de 1.000 cm³.', below: 'Ainda não chegou ao traço. Segure o clique.', over: 'Passou do traço.', empty: '' } }));
      } };
    }
    function resetPrep() { mexendo = som = false; bal.cancel(); IT.concha.load = 0; const t = IT.frasco.tampa; t.position.y = 17; t.rotation.y = 0; t.visible = true; ST.bal.slots[0].it = ST.disp.slots[0].it = null; ST.disp.ref.setRunning(false); ST.disp.ref.parts.helice.position.x = 0; }
    return { lastR: lastR, bal: bal, podeZerar: podeZerar, toqueBal: toqueBal, saiu: saiu, mostra: mostra, pourer: pourer, mexer: mexer, ligar: ligar, tickPrep: function (dt) { bal.tick(dt); tickMexe(dt); tickDisp(dt); }, resolvePrep: resolvePrep, resetPrep: resetPrep, nivelCopo: nivelCopo, pos: pos };
  };
})(this);
