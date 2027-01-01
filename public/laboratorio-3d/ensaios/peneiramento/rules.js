// Ensaio 6, Granulometria por peneiramento (ABNT NBR 7181:2025, 4.2, 4.4 e 4.5): estado e o que cada peça faz.
// As contas do solo ficam em lote.js; as pesagens, em pesagem.js; a dica, as etapas e as fichas, em guia.js.
(function (root) {
  'use strict';
  // fino: porção de 4.2.4 a. cap: cada uma das três determinações de umidade, que somam uns 100 g. estufa: NBR 6457, de 16 h a 24 h.
  // agita e esfria não estão na norma: são da prática. total: o que o ensaio 1 separa para a granulometria
  const NORMA = { total: 1000, fino: 120, finoMin: 120, finoMax: 130, cap: 33, estufa: 24, esfria: 0.5, agita: 10 };
  const G = [0, 1, 2, 3, 4, 5], F = [7, 8, 9, 10, 11, 12];   // peneiras do peneiramento grosso e do fino
  function regras(sc, an, hud, cb) {
    const IT = sc.IT, ST = sc.ST, PEN = sc.PEN, CAPS = sc.CAPS, SYS = root.EduSolosSystems, LT = root.EduSolosPenLote, SOIL = sc.SOIL, num = SYS.num, S = {}, fundo = IT.fundo, fundo2 = IT.fundo2, cuba = IT.cuba, band = IT.band, ag = ST.agit.ag, BANDS = [IT.bandG, IT.bandF], BAC = [IT.passou, IT.amostra], OV = root.EduSolosOven;
    const forno = root.EduSolosOven.rules({ an: an, sc: sc, S: S, toast: function (t) { hud.toast(t); } });
    function issue(t) { if (S.issues.indexOf(t) < 0) S.issues.push(t); }
    function nota(t) { S.logs.push(t); hud.toast('Anotado no caderno: ' + t, 'ok'); cb.onCad(); }
    function regrab(it) { cb.onRegrab(it); }
    const pilha = SYS.pilha({ an: an, sc: sc, base: fundo, encaixe: 0.3, altura: function (it) { return it.alt; }, som: function (it) { cb.sound('put', it.kind); } }), lugar = SYS.vagas({ T: sc.T, an: an, sc: sc, base: band, itens: CAPS, som: function () { cb.sound('put', 'capsula'); } });
    fundo.home0 = sc.MONTA.slice(); IT.tampa.home0 = [302, 74, sc.Z];

    // ================================================= o solo em cada peça
    const COM = PEN.concat([IT.amostra, IT.passou, fundo, cuba], BANDS, CAPS);
    function mostra(it) {
      const l = it.lot, m = LT.massa(l); it.mostra(m, l && m > 0 ? LT.tamanho(l, sc.AB) : 1); if (l) sc.pinta(it.mat, l.agua / Math.max(1, LT.seca(l)) / 0.2);
      // peneira com solo fica na bancada; vazia, na prateleira.
      if (it.casa) it.home0 = m > 0.05 ? sc.PARADA[it.i === LT.G2 ? 0 : it.i === 12 ? 1 : 2] : it.casa;
    }
    function poe(it, l) { it.lot = l; mostra(it); }
    function tem(it) { return !!it.lot && LT.massa(it.lot) > 0.05; }
    function pos(it, dz) { const p = sc.posOf(it); return [p[0], p[1], p[2] + (dz == null ? it.lip : dz)]; }
    // a bacia com o que passou em 2,0 mm e a outra, que recebe o descarte
    function deSolo() { return S.bp ? IT[S.bp] : null; }
    function descarte() { return S.bp ? BAC.filter(function (b) { return b.id !== S.bp; })[0] : null; }
    // despeja tudo de uma peça noutra; ela volta para a mão, ou para onde fim() mandar
    function passa(h, para, alvo, fim) { return function () { an.pourTo(h, alvo || pos(para), { lot: SOIL.id, dur: 0.8, mid: function () { const l = h.lot; poe(h, null); poe(para, para.lot ? LT.junta(para.lot, l) : l); cb.sound('solo'); }, done: function () { if (fim) fim(); else regrab(h); } }); }; }

    // ================================================= pilha: montar, peneirar e desmontar
    function camadas() { return pilha.pecas.filter(function (p) { return p.kind === 'sieve'; }); }
    function temTampa() { return pilha.tem(IT.tampa); }
    function vivas() { return camadas().map(function (p) { if (!p.lot) p.lot = LT.vazio(0); return { i: p.i, lot: p.lot }; }); }
    function comSolo() { return camadas().some(tem) || tem(fundo); }
    function falta() { if (!comSolo()) return 0; return LT.falta(camadas().filter(function (p) { return p.lot; }).map(function (p) { return { i: p.i, lot: p.lot }; }), fundo.lot || LT.vazio(0)); }
    function fase() { const c = camadas(); return !c.length ? null : c.length === 1 && c[0].i === LT.G2 ? '2' : c.every(function (p) { return p.i < LT.G2; }) ? 'G' : c.every(function (p) { return p.i > LT.G2; }) ? 'F' : '?'; }
    // o que há de errado na pilha montada para uma parte; null se está certa
    function erro(parte) {
      const c = camadas().map(function (p) { return p.i; }), quer = parte === 'G' ? G : F, fora = c.filter(function (i) { return quer.indexOf(i) < 0; }), some = quer.filter(function (i) { return c.indexOf(i) < 0; });
      if (fora.length) return 'A peneira de ' + sc.NOME[fora[0]] + ' mm não entra neste peneiramento.';
      if (some.length) return some.length === 1 ? 'Falta a peneira de ' + sc.NOME[some[0]] + ' mm.' : 'Faltam ' + some.length + ' peneiras: ' + some.map(function (i) { return sc.NOME[i]; }).join('; ') + ' mm.';
      for (let k = 1; k < c.length; k++) if (c[k] > c[k - 1]) return 'Ordem trocada: a de ' + sc.NOME[c[k]] + ' mm está acima da de ' + sc.NOME[c[k - 1]] + ' mm e seguraria tudo. Refaça a pilha.';
      return null;
    }
    function sacode(k) { if (!fundo.lot) fundo.lot = LT.vazio(0); LT.sacode(vivas(), fundo.lot, k); camadas().forEach(mostra); mostra(fundo); }
    function medidor() { const f = falta(), ok = f < 0.004; return { t: ok ? 'Não passa mais solo' : f > 0.25 ? 'Passando bastante solo' : 'Ainda passa um pouco', label: fase() === '2' ? 'Peneira de 2,0 mm' : 'Peneiramento ' + (fase() === 'G' ? 'grosso' : 'fino'), k: 1 - Math.min(1, f / 0.5), z: ok ? 'ok' : '' }; }
    function empilha(h) {
      if (fundo.slot) return { label: 'Tire a pilha do agitador antes' };
      if (h.kind === 'sieve' && tem(h) && (VAI.indexOf(h.i) < 0 || pilha.pecas.length || tem(fundo) || S.parte)) return { label: 'Esta peneira tem solo', msg: 'Esta é a pilha. Leve a peneira à cuba para escovar, ou esvazie antes de empilhar.' };
      if (temTampa()) return { label: 'A pilha já está com a tampa' };
      if (h.kind === 'sieve' && comSolo()) return { label: 'A pilha já tem solo', msg: 'Esta é a pilha, que ainda tem solo. Para guardar a peneira, aponte para a prateleira.' };
      if (h === IT.tampa && !camadas().length) return { label: 'Ponha as peneiras antes' };
      return { label: h === IT.tampa ? 'Pôr a tampa' : 'Encaixar na pilha', fit: [pilha.onde(), [0, 0, 0]], go: function () { S.pondo = true; pilha.poe(h); } };
    }

    // ================================================= agitador
    function noAgit() { return ST.agit.slots[0].it === fundo; }
    function prende(on) { const de = ag.clamp.position.y; ag.setClamped(on, pilha.total() + 1.5); const ate = ag.clamp.position.y; if (Math.abs(ate - de) > 0.5) an.anim(0.45, function (u) { ag.clamp.position.y = an.lerp(de, ate, an.sm(u)); }); }
    function ligar() {
      if (!noAgit()) { hud.toast('Ponha a pilha montada no agitador.'); return; }
      if (S.vib) { hud.toast('Agitando. Espere os ' + NORMA.agita + ' min.', 'info'); return; }
      if (!comSolo()) { hud.toast('A pilha está vazia. Despeje o solo na peneira de cima antes.'); return; }
      if (falta() < 0.004) { hud.toast('Já peneirou. Pegue a pilha e leve à bancada.', 'info'); return; }
      S.vib = { t: 0, dur: 4, h0: S.h }; cb.sound('chave'); cb.sound('liga', 'agitador'); ag.ledMat.color.set('#22c55e'); hud.toast('Agitando por ' + NORMA.agita + ' min.', 'info');
    }
    function visorAgit(s) { const t = Math.max(0, Math.round(s)); ag.lcdMin.draw(String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0')); }
    function tickAgit(dt) {
      const v = S.vib; if (!v) return;
      v.t += dt; const fim = v.t >= v.dur, p = ST.agit.slots[0].p, a = fim ? 0 : 0.22; ag.vib.position.x = a * Math.sin(v.t * 63); sc.setPos(fundo, p[0] + ag.vib.position.x, p[1] + a * Math.cos(v.t * 57), p[2]);
      sacode(dt * 3); S.h = v.h0 + NORMA.agita / 60 * Math.min(1, v.t / v.dur); visorAgit(NORMA.agita * 60 * (1 - v.t / v.dur));
      if (fim) { S.vib = null; cb.sound('desliga', 'agitador'); ag.ledMat.color.set('#ef4444'); visorAgit(NORMA.agita * 60); cb.sound('beep'); S.modo[fase()] = 'no agitador'; hud.toast('Pronto. Pegue a pilha e leve à bancada.', 'ok'); }
    }

    // ================================================= peneira com solo só atravessa a sala sobre um fundo, que apara o que cair
    const VAI = [LT.G2, 12];   // as que se lavam
    function topoF2() { return pos(fundo2, fundo2.alt - 0.3); }
    function noFundo2(h, done) { fundo2.pen = h; h.com = fundo2; h.indo = true; an.arcGlide(h, topoF2(), [0, 0, 0], 0.4, function () { h.indo = false; cb.sound('put', 'sieve'); if (done) done(); }); }
    function sobreFundo2(h) { return VAI.indexOf(h.i) < 0 ? { label: 'Este é o fundo da lavagem', msg: 'Nele vão ao tanque a peneira de 2,0 mm ou a de 0,075 mm.' } : fundo2.pen ? { label: 'O segundo fundo está ocupado' } : { label: 'Encaixar no segundo fundo', fit: [topoF2(), [0, 0, 0]], go: function () { noFundo2(h); } }; }
    function levaPeneira() { const s = fundo2.pen; if (!s || s.indo) return; const p = topoF2(); sc.setPos(s, p[0], p[1], p[2]); s.g.quaternion.copy(fundo2.g.quaternion); }
    // a peneira de lavar que está sozinha num dos fundos
    function deLavar(b) { if (b === fundo2) return b.pen || null; if (b !== fundo) return null; const c = camadas(); return !S.parte && pilha.pecas.length === 1 && c.length === 1 && VAI.indexOf(c[0].i) >= 0 ? c[0] : null; }
    function fundoDe(h) { return h.com === fundo2 ? fundo2 : h.com === fundo && deLavar(fundo) === h ? fundo : null; }
    function separa(b, h) { if (b === fundo2) { b.pen = null; h.com = null; } else pilha.tira(h); }
    function junta(b, h, done) { if (b === fundo2) noFundo2(h, done); else pilha.poe(h, done); }

    // ================================================= lavagem no tanque: o fundo espera na beirada, e o conjunto fica ali depois
    let lavando = null;
    const enx = SYS.enxague({ T: sc.T, an: an, sc: sc, tanque: sc.TANQUE, raio: 9.6, onFocus: cb.onFocus, onGauge: cb.onGauge, toast: function (t, k) { hud.toast(t, k); }, sound: cb.sound, onEnd: function (h) {
      const b = lavando; lavando = null; if (!b) return; h.lavada = LT.sujeira(h.lot, h.i) < h.suja0 * 0.03; S.passando = null;
      junta(b, h); hud.toast(h.lavada ? 'Lavado. O conjunto ficou na beirada do tanque.' : 'A água ainda sai turva. Pegue o conjunto na beirada e lave mais.', h.lavada ? 'ok' : undefined);
    } });
    function lavar(b) {
      const h = deLavar(b); if (!h) return b === fundo && pilha.pecas.length ? { label: 'Aqui se lava uma peneira por vez', msg: 'Leve só a de 2,0 mm ou a de 0,075 mm, cada uma no seu fundo.' } : { label: 'O fundo está sem peneira' };
      if (!tem(h)) return { label: 'A peneira está vazia' }; if (h.lavada) return { label: 'Já foi lavado', msg: 'Passe o solo lavado para a bandeja.' }; if (tem(b)) return { label: 'Esvazie o fundo antes', msg: 'O fundo ainda tem solo. Esvazie antes de levar ao tanque.' };
      return { label: 'Lavar na torneira', go: function () {
        const e = sc.LAVA; h.suja0 = h.suja0 || LT.sujeira(h.lot, h.i) || 1; separa(b, h); lavando = S.passando = b; an.arcGlide(b, sc.APOIO[b.id], [0, 0, 0], 0.45, function () { cb.sound('put', 'fundo'); });
        enx.open({ tool: h, bico: sc.BICO, em: e, focus: sc.VISTA_TANQUE,
          suja: function () { return LT.sujeira(h.lot, h.i) / h.suja0; }, lava: function (dt) { LT.lava(h.lot, h.i, dt); mostra(h); S.h += dt / 60; },
          gauge: function () { const s = LT.sujeira(h.lot, h.i) / h.suja0, ok = s < 0.03; return { t: ok ? 'Água limpa' : s > 0.45 ? 'Água barrenta' : s > 0.12 ? 'Água turva' : 'Quase limpa', label: h.i === LT.G2 ? 'Tira o fino grudado nos grãos' : 'Leva silte e argila embora', k: 1 - s, z: ok ? 'ok' : '', pronto: ok ? 'A água sai limpa.' : null }; },
          msg: { start: 'Segure o clique para lavar, até a água sair limpa.' } });
      } };
    }

    // da peneira lavada para a bandeja: ela volta para o fundo, na mão. solta: a peneira veio sem o fundo
    function paraBandeja(h, t, b) {
      if (!h) return b === fundo && pilha.pecas.length ? { label: 'Separe a pilha antes' } : { label: 'O fundo está sem peneira' };
      if (!tem(h)) return { label: 'A peneira está vazia' };
      if (h.i !== (t.parte === 'G' ? LT.G2 : 12)) return { label: 'É a outra bandeja', msg: 'O grosso, da peneira de 2,0 mm, vai na bandeja do grosso; o fino, da de 0,075 mm, na do fino.' };
      if (!h.lavada) return { label: 'Lave antes', msg: 'Lave no tanque até a água sair limpa. Depois o solo vai para a bandeja.' };
      if (tem(t) || t.slot) return { label: 'A bandeja está ocupada' };
      return { label: 'Passar o solo para a bandeja', go: function () { if (b) { separa(b, h); regrab(b); } passa(h, t, null, function () { LT.solta(t.lot); S.lavou[t.parte] = true; h.lavada = false; h.suja0 = 0; if (b) junta(b, h); else regrab(h); })(); } };
    }

    // ================================================= a concha leva parte da bacia; a reserva é o que está nela
    function enchida(h) { const pas = deSolo(), t = LT.massa(pas.lot), q = Math.min(SYS.CONCHA, t); if (!(q > 0.5)) return false; pas.reserva = pas.reserva ? LT.junta(pas.reserva, LT.tira(pas.lot, q / t)) : LT.tira(pas.lot, q / t); h.load = LT.massa(pas.reserva); h.show(); mostra(pas); return true; }
    function enche(h) { const pas = deSolo(); return { label: 'Encher a concha', go: function () { an.scoopFrom(h, pos(pas, 4), { lot: SOIL.id, mid: function () { enchida(h); cb.sound('solo'); }, done: function () { regrab(h); } }); } }; }
    function esvazia(h) { const pas = deSolo(); return { label: 'Devolver à bacia', go: function () { an.pourTo(h, pos(pas), { lot: SOIL.id, dur: 0.6, mid: function () { LT.junta(pas.lot, pas.reserva); pas.reserva = null; h.load = 0; h.show(); mostra(pas); cb.sound('solo'); }, done: function () { regrab(h); } }); } }; }

    // ================================================= estufa: as duas bandejas e a das cápsulas, juntas
    function naEst(b) { return !!b.slot && b.slot[0] === 'est'; }
    function comCaps() { return CAPS.some(tem); }
    function levar(h) {
      const s = ST.est, k = h === band ? 0 : h === IT.bandG ? 1 : 2;
      if (!s.open) return { label: 'Abra a estufa antes', msg: 'Clique na estufa para abrir a porta.' };
      if (h === band ? !comCaps() : !tem(h)) return { label: h === band ? 'As cápsulas estão vazias' : 'A bandeja está vazia' };
      const c = h === band && CAPS.filter(function (q) { return tem(q) && q.Mu == null; })[0]; if (c) return { label: 'Falta pesar a C-' + c.n, msg: 'Pese a cápsula C-' + c.n + ' antes da estufa.' };
      const l = h === band && CAPS.filter(function (q) { return tem(q) && q.com !== band; })[0]; if (l) return { label: 'Falta a C-' + l.n + ' na bandeja', msg: 'Devolva a cápsula C-' + l.n + ' à bandeja antes.' };
      return { label: 'Pôr na estufa', fit: [s.slots[k].p, [0, sc.GIRO, 0]], go: function () { s.slots[k].it = h; h.slot = ['est', k]; h.coolH = 0; an.arcGlide(h, s.slots[k].p, [0, sc.GIRO, 0], 0.5, function () { cb.sound('put', 'bandeja'); forno.avisa(); }, 3); } };
    }
    function seco(b) { return tem(b) && b.lot.agua < 0.02 * LT.seca(b.lot); }
    const LEVA = BANDS.concat([band]);   // o que vai à estufa
    function cheia(b) { return b === band ? comCaps() : tem(b); }
    function seca(q, b, dh) { const m = LT.seca(q.lot); if (!(m > 0)) return; if (b === q) q.lot.agua = m * forno.seca(q, q.lot.agua / m, dh); q.lot.hig = b === q ? (q.estOk > 2 ? 0 : q.lot.hig) : SOIL.WH * Math.exp(-b.estOk / 2.5); mostra(q); }
    function advance(dh) {
      S.h += dh; let ok = 99;
      LEVA.forEach(function (b) {
        if (!cheia(b)) return;
        if (naEst(b) && !ST.est.open) { if (b === band) { forno.seca(b, 0, dh); CAPS.forEach(function (c) { if (tem(c) && c.com === band) seca(c, b, dh); }); } else seca(b, b, dh); if (b.estH > 0.1) b.quente = true; ok = Math.min(ok, b.estOk); }
        else if (b.quente && !naEst(b)) { b.coolH = (b.coolH || 0) + dh; if (b.coolH >= NORMA.esfria - 0.01) { b.quente = false; S.friou = true; } }
      });
      S.estOk = ok < 99 ? ok : 0; if (S.friou && !LEVA.some(function (b) { return b.quente; })) { S.friou = false; hud.toast('As bandejas esfriaram.', 'ok'); }
    }

    // ================================================= da bandeja para a pilha
    function carrega(h) {
      const p = h.parte;
      if (h.lot.agua > 0.5 || !seco(h)) return { label: 'O solo ainda está molhado', msg: 'Seque na estufa, entre 105 °C e 110 °C, antes de peneirar.' };
      if (h.quente) return { label: 'Ainda está quente', msg: 'Espere uns 30 min fora da estufa.' };
      if (S.descarta) return { label: 'Descarte o solo da cuba antes', msg: 'A cuba ainda tem solo já pesado. Descarte na bacia da amostra antes.' };
      if (p === 'G' && S.Mg == null) return { label: 'Pese o grosso antes', msg: 'A norma pesa o material lavado e seco antes de peneirar. Use a balança de 5 kg.' };
      if (p === 'F' && S.Mf == null) return { label: 'Pese o fino antes', msg: 'Pese a bandeja do fino lavado e seco na balança de 5 kg antes de peneirar.' };
      if (temTampa()) return { label: 'Tire a tampa antes' }; if (comSolo()) return { label: 'A pilha já tem solo' };
      const e = erro(p); if (e) return { label: 'A pilha não está certa', msg: e };
      return { label: 'Despejar na peneira de cima', go: passa(h, pilha.topo(), null, function () { S.parte = p; if (!OV.pronta(h)) issue('O solo saiu da estufa antes de ' + OV.MIN + ' h entre 105 °C e 110 °C.'); regrab(h); }) };
    }

    const x = { sc: sc, an: an, hud: hud, cb: cb, S: S, IT: IT, ST: ST, PEN: PEN, CAPS: CAPS, SYS: SYS, LT: LT, SOIL: SOIL, NORMA: NORMA, G: G, F: F, BANDS: BANDS, LEVA: LEVA, num: num, pilha: pilha, lugar: lugar, forno: forno, tem: tem, poe: poe, pos: pos, mostra: mostra, camadas: camadas, temTampa: temTampa, comSolo: comSolo, falta: falta, fase: fase, erro: erro, noAgit: noAgit, naEst: naEst, cheia: cheia, BAC: BAC, OV: OV, deSolo: deSolo, descarte: descarte, deLavar: deLavar, fundoDe: fundoDe, enchida: enchida, passa: passa, seco: seco, issue: issue, nota: nota, regrab: regrab };
    Object.assign(x, root.EduSolosPenPesagem(x));

    // ================================================= o que cada peça faz em cada alvo
    function resolve(h, tg) {
      const t = IT[tg], topo = pilha.topo(), naPilha = t && (t === fundo || pilha.tem(t));
      switch (h.kind) {
        case 'saco':
          if (tg === 'balG' || (t && t.kind === 'saco' && t.slot)) return x.pesaGrande(h);
          if (t && t.kind === 'saco') return S.Mt == null && tem(h) ? { label: 'Ponha a bacia vazia na balança', msg: 'Ponha a bacia vazia na balança de 5 kg e zere antes de despejar.' } : null;
          if (h.id === S.bp && tem(h)) return naPilha || (t && t.kind === 'sieve') ? { label: 'Use a concha', msg: 'Daqui sai só o que as cápsulas e a cuba pedem, com a concha.' } : null;
          if (!naPilha && !(t && t.kind === 'sieve')) return null;
          if (!tem(h) || h.id !== 'passou' && S.Mt != null) return { label: 'A bacia está vazia' };
          if (S.Mt == null) return { label: 'Pese a amostra antes', msg: 'Pese a amostra na balança de 5 kg antes.' };
          if (fase() !== '2') return { label: 'Encaixe a de 2,0 mm no fundo', msg: 'A amostra passa primeiro na peneira de 2,0 mm, sobre o fundo.' };
          if (temTampa()) return { label: 'Tire a tampa antes' };
          return { label: 'Despejar na peneira de 2,0 mm', go: passa(h, topo) };
        case 'fundo2': return tg === 'pia' ? lavar(h) : t && BANDS.indexOf(t) >= 0 ? paraBandeja(deLavar(h), t, h) : tg === 'est' || tg === 'bal' || tg === 'balG' ? { label: 'O fundo não vai aí' } : null;
        case 'fundo':
          if (tg === 'pia') return lavar(h);
          if (t && BANDS.indexOf(t) >= 0 && !S.parte) return paraBandeja(deLavar(h), t, h);
          if (tg === 'agit') return ST.agit.slots[0].it ? { label: 'Agitador ocupado' } : !camadas().length ? { label: 'Monte a pilha antes' } : !temTampa() ? { label: 'Ponha a tampa antes', msg: 'Sem a tampa, o fino vira poeira e se perde.' } : { label: 'Pôr no agitador', fit: [ST.agit.slots[0].p, [0, 0, 0]], go: function () { ST.agit.slots[0].it = fundo; fundo.slot = ['agit', 0]; an.arcGlide(fundo, ST.agit.slots[0].p, [0, 0, 0], 0.55, function () { prende(true); cb.sound('put', 'fundo'); hud.toast('Clique no agitador para ligar.', 'info'); }, 14); } };
          if (pilha.pecas.length) return tg === 'bal' || t === cuba || (t && t.kind === 'saco') ? { label: 'Separe a pilha antes', msg: 'Pouse na bancada e tire as peças de cima.' } : null;
          if (t && t.kind === 'saco' && !S.bp) return !tem(h) ? { label: 'O fundo está vazio' } : tem(t) ? { label: 'A bacia está ocupada' } : t.slot ? { label: 'Tire a bacia da balança antes' } : { label: 'Despejar na bacia', go: passa(h, t, null, function () { S.p2 = true; S.bp = t.id; regrab(h); }) };
          if (t && t.kind === 'saco') return (S.parte !== 'F' && !(S.parte == null && x.feitas('F') === F.length)) || !tem(h) ? { label: tem(h) ? 'Este vai para a cuba' : 'O fundo está vazio' } : t.id === S.bp ? { label: 'Descarte na outra bacia' } : { label: 'Descartar', go: passa(h, t) };
          if (tg === 'lixo' && (S.parte === 'F' || (S.parte == null && x.feitas('F') === F.length)) && tem(h)) return { label: 'Descartar', go: function () { an.pourTo(h, [ST.lixo.anchor[0], ST.lixo.anchor[1], 56], { lot: SOIL.id, dur: 0.6, mid: function () { poe(h, null); cb.sound('solo'); }, done: function () { regrab(h); } }); } };
          return tg === 'bal' || t === cuba ? (S.parte === 'G' ? x.retido(h) : { label: S.parte ? 'Já passou na de 0,075 mm' : 'Este vai para a bacia', msg: S.parte ? 'O que passa na de 0,075 mm não se pesa: sai da conta por diferença.' : 'O que passou em 2,0 mm vai para a bacia vazia.' }) : null;
        case 'tampa': return naPilha ? empilha(h) : tg === 'prat' ? guardar(h) : null;
        case 'sieve':
          if (t === fundo2 || (t && t.com === fundo2)) return sobreFundo2(h);
          if (naPilha) return empilha(h);
          if (tg === 'prat') return tem(h) ? { label: 'Esta peneira tem solo', msg: 'Esvazie a peneira antes de guardar.' } : guardar(h);
          if (tg === 'pia') return tem(h) ? { label: 'Leve sobre um fundo', msg: 'Solta, a peneira derrama solo pela sala. Encaixe-a num fundo e leve os dois.' } : { label: 'A peneira está vazia' };
          if (tg === 'bandG' || tg === 'bandF') return paraBandeja(h, t, null);
          if (tg === 'bal' || t === cuba) return S.parte && (S.parte === 'G' ? G : F).indexOf(h.i) >= 0 && S.ret[h.i] == null ? x.retido(h) : { label: tem(h) ? 'Este não se pesa agora' : S.ret[h.i] != null ? 'Já foi pesada' : 'A peneira está vazia', msg: h.i === LT.G2 ? 'O retido em 2,0 mm é lavado e seco antes de pesar.' : S.ret[h.i] != null ? 'O retido desta já está no caderno.' : 'Pesam-se os retidos depois de peneirar.' };
          return null;
        case 'concha':
          if (t && t.id === S.bp) return h.load ? esvazia(h) : tem(t) ? enche(h) : { label: 'A bacia está vazia' };
          if (tg === 'band' || (t && t.kind === 'capsula')) { const c = t.kind === 'capsula' && !tem(t) ? t : CAPS.filter(function (q) { return !tem(q); })[0]; return !c ? { label: 'As três já têm solo' } : !h.load ? { label: 'A concha está vazia', msg: 'Pegue solo na bacia do que passou em 2,0 mm.' } : x.encheCap(h, c); }
          if (tg === 'bal' || t === cuba) return !h.load ? { label: 'A concha está vazia', msg: 'Pegue solo na bacia do que passou em 2,0 mm.' } : ST.bal.slots[0].it !== cuba ? { label: 'Ponha a cuba na balança', msg: 'Ponha a cuba vazia na balança e zere antes.' } : S.Mu != null ? { label: 'A porção já foi pesada' } : !S.tara ? { label: 'Zere a balança antes', msg: 'Com a cuba vazia no prato, clique na balança para zerar.' } : x.dosar(h, cuba);
          return null;
        case 'capsula': return tg === 'bal' ? x.pesaCap(h) : tg === 'band' || (t && t.kind === 'capsula') ? { label: 'Devolver à bandeja', go: function () { lugar.guarda(h); } } : null;
        case 'band_cap': return tg === 'est' ? levar(h) : null;
        case 'pan':
          if (h === cuba) {
            if (tg === 'bal') return x.poeCuba(h);
            if (tg === 'lixo' || (t && t.kind === 'saco')) return !tem(h) ? { label: 'A cuba está vazia' } : !S.descarta ? { label: 'Este solo ainda serve' } : t && t.id === S.bp ? { label: 'Descarte na outra bacia', msg: 'Nesta está o solo que passou em 2,0 mm.' } : x.descarta(h, t);
            if (t && (t.kind === 'sieve' || t === fundo || t === fundo2)) { const s = t.kind === 'sieve' ? t : deLavar(t); return !s || s.i !== 12 ? { label: 'A porção vai na de 0,075 mm', msg: 'Encaixe a peneira de 0,075 mm num fundo e despeje a porção nela.' } : !tem(h) || S.Mu == null || S.lavou.F ? { label: 'A cuba não tem a porção' } : tem(s) ? { label: 'Esta peneira já tem solo' } : !fundoDe(s) ? { label: 'Encaixe a peneira num fundo', msg: 'Encaixe a peneira de 0,075 mm num fundo antes: ele apara o que passar.' } : { label: 'Despejar na peneira de 0,075 mm', go: passa(h, s) }; }
            return null;
          }
          return tg === 'est' ? levar(h) : tg === 'pia' ? lavar(h) : tg === 'balG' ? x.pesaGrande(h) : naPilha && tem(h) ? carrega(h) : null;
      }
      return null;
    }
    function guardar(h) { return { label: 'Guardar na prateleira', sempre: true, fit: [h.casa || h.home0, [0, 0, 0]], go: function () { cb.onReturn(h); } }; }   // a vazia que faltava anotar fica com retido zero (sendHome, em index.js)
    function tap(tg) {
      if (tg === 'agit') { ligar(); return true; }
      if (tg === 'bal') { x.toqueBal(); return true; }
      if (tg === 'balG') { x.toqueBalG(); return true; }
      if (tg === 'escova') { hud.toast('A escova vem à mão depois que você despeja o retido na cuba.', 'info'); return true; }
      if (tg === 'prat') { hud.toast(!S.lavou.G || !S.lavou.F ? 'Para a lavagem servem só a de 2,0 mm e a de 0,075 mm, uma por vez.' : 'Pegue até três peneiras por vez. Para guardar, clique aqui com a peneira na mão.', 'info'); return true; }
      if (tg === 'pia') { hud.toast('Traga a peneira de 2,0 mm ou a de 0,075 mm encaixada num fundo.', 'info'); return true; }
      if (tg === 'lixo') { hud.toast('Para o solo que já foi pesado.', 'info'); return true; }
      return false;
    }
    function onPick(it) {
      if (x.ocupada()) return 'Espere a pesagem terminar.';
      if (S.vib) return 'Espere o agitador parar.';
      if (it.kind === 'sieve') S.pondo = false;
      if (it.kind === 'capsula' && it.slot) { ST.bal.slots[0].it = null; it.slot = null; x.saiu('bal'); return null; }
      if (it.kind === 'capsula') { if (it.com !== band) return null; if (band.slot) return 'Tire a bandeja da estufa antes.'; if (band.quente) return 'A bandeja está quente. Espere uns 30 min.'; if (!tem(it)) return 'Ponha solo na cápsula com a concha antes.'; it.com = null; return null; }
      if (it.com && it.com !== fundo) { it.com.pen = null; it.com = null; return null; }
      if (it.com) { if (!pilha.tira(it)) return 'Tire as peças de cima antes.'; return null; }
      if (it === fundo && fundo.slot) { ST.agit.slots[0].it = null; fundo.slot = null; prende(false); return null; }
      if (it.slot) { if (naEst(it) && !ST.est.open) return 'Abra a estufa antes.'; const k = it.slot[0]; ST[k].slots[it.slot[1]].it = null; it.slot = null; x.saiu(k); }
      return null;
    }
    // na mão, a pilha alta desce para caber na vista
    function lift(it) { if (it === fundo) it.holdOffset = [16, -17 - pilha.total() * 0.45, -46 - pilha.total() * 0.35]; }
    function heldHoldKind(h) { return h === fundo && temTampa() && camadas().some(tem) && falta() > 0.0015 ? { k: 'peneirar', dur: 60, label: 'peneirar' } : null; }
    // na mão: segundos de verdade viram minutos do ensaio
    function chacoalha(dt) { sacode(dt * 0.95); S.h += dt / 60; if (falta() < 0.0015) { S.modo[fase()] = 'na mão'; return true; } return false; }

    function confere() { const r = x.resultados(); if (S.done || !r || !r.fina) return; S.done = true; cb.onCad(); cb.onDone(); }
    x.confere = confere;
    function reset() {
      Object.assign(S, { h: 0, logs: [], issues: [], done: false, Mt: null, Mg: null, Mf: null, Mu: null, ret: {}, parte: null, descarta: false, p2: false, bp: null, pondo: false, passando: null, emCurso: null, tara: 0, taraG: 0, lavou: { G: null, F: null }, modo: { 2: null, G: null, F: null }, vib: null, friou: false, estSP: 105, estT: 105, estOk: 0 });
      lavando = null; fundo2.pen = null; pilha.limpa(); PEN.forEach(function (p) { p.com = null; p.indo = false; }); COM.concat([band]).forEach(function (it) { Object.assign(it, { lot: null, lavada: false, suja0: 0, quente: false, coolH: 0, estH: 0, estOk: 0, estLow: 0, estHigh: 0, slot: null, reserva: null, Mu: null, Md: null }); });
      Object.keys(ST).forEach(function (k) { (ST[k].slots || []).forEach(function (s) { s.it = null; }); }); IT.concha.load = 0; IT.concha.show();
      // amostra úmida de uns 1000 g, com fino e barro grudados no grosso (exemplo: 3 % da massa grossa)
      const f2 = (SOIL.curva && SOIL.curva[2] != null) ? SOIL.curva[2] : 0.842;
      const l = LT.cria((NORMA.total + 2.4) / (1 + f2 * SOIL.WH), SOIL.curva, sc.AB, SOIL.WH), b = LT.soma(l, 0, LT.G2 + 1) * 0.03, fz = LT.soma(l, LT.G2 + 1, LT.N); l.barro = fz > 0 ? Math.min(b, fz * 0.9) : 0; if (fz > 0) for (let i = LT.G2 + 1; i < LT.N; i++) l.m[i] *= 1 - l.barro / fz;
      IT.amostra.lot = l; COM.forEach(mostra); CAPS.forEach(function (c) { c.com = band; }); ag.vib.position.x = 0; ag.ledMat.color.set('#ef4444'); ag.setClamped(false); visorAgit(NORMA.agita * 60); forno.reset(); lift(fundo);
      [fundo, fundo2, IT.tampa, cuba, band].forEach(function (it) { sc.setPos(it, it.home0[0], it.home0[1], it.home0[2]); it.g.rotation.set(0, 0, 0); }); lugar.tick(); x.resetPes();
    }
    x.session = SYS.sessions([x.pourer, enx, x.esc]); Object.assign(x, root.EduSolosPenGuia(x)); const GD = SYS.guide(IT, x.next);
    reset();
    return {
      reset: reset, getState: function () { return S; }, resolve: resolve, tap: tap, onPick: onPick, lift: lift, advance: advance, session: x.session, heldHoldKind: heldHoldKind, chacoalha: chacoalha, varias: function () { return !!(S.lavou.G && S.lavou.F); }, medidor: medidor,
      tickReal: function (dt) { forno.tick(dt); x.tickPes(dt); tickAgit(dt); pilha.tick(); lugar.tick(); levaPeneira(); x.session.tick(dt); }, rate: function (r) { return LEVA.some(function (b) { return naEst(b) || b.quente; }) ? r : 12 / 3600; },
      isPlaced: function (it) { return !!(it.slot || it.com); }, readings: function () { return x.lastR; }, next: GD.next, hintText: GD.hintText, guideTarget: GD.guideTarget, steps: x.steps, boardSteps: x.boardSteps, issues: function () { return S.issues.slice(); }, infoText: x.infoText, clockInfo: x.clockInfo, timeSugs: x.timeSugs,
      estAdjust: forno.adjust, setDoor: forno.setDoor, podeZerar: x.podeZerar, podeZerarG: x.podeZerarG, quente: function (it) { return !!it.quente; }, deSolo: deSolo, descarte: descarte, deLavar: deLavar, fundoDe: fundoDe, noAgit: noAgit, pilha: pilha, guardaCap: lugar.guarda, resultados: x.resultados, acumula: x.acumula, esc: x.esc, anotaVazia: x.anotaVazia, wCap: x.wCap, NORMA: NORMA, erro: erro, falta: falta, sacode: sacode, enx: enx, tem: tem, cheia: cheia
    };
  }
  root.EduSolosPenRules = regras;
})(this);
