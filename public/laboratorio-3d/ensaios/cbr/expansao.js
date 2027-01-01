// Ensaio 9, regras: o conjunto da expansão (haste, sobrecarga, relógio), as cinco leituras, o tanque e a grelha de escorrer.
// x.K = { A: o corpo de prova da pessoa (o 3), B: o 4, moldado pela equipe }; os dois andam igual do tanque à prensa.
(function (root) {
  'use strict';
  root.EduSolosCbrExpansao = function (x) {
    const { sc, an, hud, cb, S, IT, ST, num, issue, nota, CT } = x, TL = [0, 24, 48, 72, 96], GOTA = 0.25, K = x.K, REL = { A: IT.relogio, B: IT.rel4 }, HAS = { A: IT.haste, B: IT.haste4 };
    const HOME = { haste: IT.haste.home0, relogio: IT.relogio.home0 };
    function de(it) { return it === IT.cj ? K.A : it === IT.cj4 ? K.B : null; } function onde(k) { return k.it.slot && k.it.slot[0]; } function naMao(it) { return cb.mao().indexOf(it) >= 0; }
    // o quanto o solo cresceu e a leitura do relógio agora, em mm
    function cresceu(k) { return CT.incha(k.exp, k.imH); } function leitura(k) { return Math.round((k.li + cresceu(k)) * 100) / 100; }
    function lado(k) { return k === K.A ? 'A' : 'B'; }
    function mostra(k) { const r = k.it.ref; r.mostra({ papel: k === K.A ? S.papel2 : true, molde: k.molde, haste: k.haste, sobre: k.sobre, relogio: k.relogio }); r.incha(k.molde ? cresceu(k) / 10 : 0); if (k.relogio) r.relogio.le(leitura(k)); if (!k.anda) r.porcas(k.porcas ? 1 : 0); }
    // a leitura que se espera agora: a próxima da lista cuja hora já chegou, ou null
    function devida(k) { if (k !== K.A || !k.relogio) return null; for (let i = TL.length - 1; i >= 0; i--) if (k.imH >= TL[i] - 0.5) return k.L[i] == null ? i : null; return null; }
    function proxima(k) { for (let i = 0; i < TL.length; i++) if (k.L[i] == null && TL[i] > k.imH + 0.01) return TL[i]; return null; } function imersa(k) { return k.imH >= 96 - 0.5; }

    // ================================================= montar sobre o solo: haste, sobrecarga e relógio
    function poe(h, tg) {
      const k = K.A, r = k.it.ref; if (tg === 'cj4') return { label: 'Este corpo de prova já está pronto' }; if (tg !== 'cj') return null; const v = h.kind === 'haste_cbr' ? 'haste' : h.kind === 'sobrecarga' ? 'sobre' : 'relogio';
      if (!k.molde) return { label: 'Encaixe o molde antes', msg: 'Primeiro o molde com o solo, invertido, sobre o prato perfurado.' }; if (!k.porcas) return { label: 'Aperte as porcas antes', msg: 'Com a mão vazia, clique no conjunto para apertar as porcas.' }; if (k.imH > 0) return { label: 'Este já passou pela água', msg: 'Devolva com Q.' }; if (k[v]) return { label: 'Lugar ocupado' };
      if (v === 'sobre' && !k.haste) return { label: 'Ponha o prato com haste antes', msg: 'A sobrecarga fica em cima do prato perfurado com haste.' }; if (v === 'relogio' && !k.sobre) return { label: 'Ponha a sobrecarga antes', msg: 'Sem os 4.540 g em cima, o solo incha mais do que incharia debaixo do pavimento.' }; if (v === 'relogio' && onde(k) !== 'tanque') return { label: 'O relógio vai no tanque', msg: 'Leve antes o conjunto ao tanque. O relógio se apoia nele lá dentro.' };
      const p = sc.posOf(k.it), m = r.mov[v], alvo = [p[0], p[1], p[2] + m.position.y], rot = v === 'relogio' ? sc.ROT.tanque : [0, 0, 0];
      return { label: { haste: 'Pôr o prato com haste', sobre: 'Pôr a sobrecarga', relogio: 'Apoiar o relógio na borda do molde' }[v], fit: [alvo, rot], go: function () {
        h.com = k.it; an.arcGlide(h, [alvo[0], alvo[1], alvo[2] + 12], rot, 0.42, function () { an.anim(0.32, function (u) { sc.setPos(h, alvo[0], alvo[1], alvo[2] + 12 * (1 - an.sm(u))); }, function () { cb.sound('put', h.kind); x.esconde(h); k[v] = true; mostra(k); if (v === 'relogio') hud.toast('Clique no relógio para anotar a leitura inicial.', 'info'); else if (v === 'sobre') hud.toast('Pronto para a água. Leve o conjunto ao tanque.', 'ok'); }); }, 9);
      } };
    }
    function aperta(k) { k.porcas = k.anda = true; cb.sound('rosca', 'fechar'); an.anim(1, function (u) { k.it.ref.porcas(an.sm(u)); }, function () { k.anda = false; hud.toast('Preso. Agora o prato com haste, em cima do solo.', 'ok'); }); }
    function ler(k) {
      const i = devida(k), ant = k.L.slice(0, i).filter(function (v) { return v != null; }).pop(); cb.onFocus(sc.VISTAS.relogio(k.it)); S.lendo = true;
      cb.onRead({ relogio: true, title: i ? 'Leitura de ' + TL[i] + ' h' : 'Leitura inicial', unit: 'mm', max: 10, value: leitura(k), ini: ant == null ? 1 : ant, ok: function (v) { S.lendo = false; cb.onFocus(null); k.L[i] = v; k.Lh[i] = k.imH; for (let j = 0; j < i; j++) if (k.L[j] == null) { issue('Faltou a leitura de ' + TL[j] + ' h no relógio comparador.'); k.L[j] = false; }
        nota('expansão em ' + TL[i] + ' h, ' + num(v, 2) + ' mm.'); if (Math.abs(v - leitura(k)) > 0.025) issue('A leitura de ' + TL[i] + ' h ficou longe do ponteiro.'); if (!i) hud.toast('Anotada. A próxima leitura é daqui a 24 h.', 'info'); } });
    }
    // uma peça que estava no conjunto vem para a mão, de onde ela está
    function paraMao(it, m) { const V = m.getWorldPosition(new sc.T.Vector3()); it.com = null; it.home0 = sc.GUARDA[it.id]; it.g.visible = true; m.getWorldQuaternion(it.g.quaternion); it.g.position.copy(V); cb.sound('pick', it.kind); cb.onRegrab(it); }
    function tiraRelogio(k) { const m = k.it.ref.mov.relogio, it = REL[lado(k)]; it.ref.le(0); paraMao(it, m); k.relogio = false; mostra(k); }
    // o conjunto fica em pé na grelha; o anel bipartido abre em volta da haste, o prato sai para a mão e as metades voltam
    function emPe(k) { return new sc.T.Vector3(0, 1, 0).applyQuaternion(k.it.g.quaternion).y > 0.9; }
    function tiraHaste(k) {
      const r = k.it.ref, m = r.mov.haste, y0 = m.position.y; k.anda = true;
      function abre() {
        cb.sound('pick', 'sobrecarga');
        an.seq([[0.65, function (u) { r.sobre.abre(u); }], [0.5, function (u) { m.position.y = y0 + 17 * an.sm(u); }]], function () {
          paraMao(HAS[lado(k)], m); k.haste = false; k.semHaste = true; mostra(k);
          an.anim(0.65, function (u) { r.sobre.abre(1 - u); }, function () {
            k.anda = false; r.sobre.abre(0); cb.sound('put', 'sobrecarga');
            hud.toast('A sobrecarga voltou, direto no solo. Guarde a haste e leve o conjunto à prensa.', 'ok');
          });
        });
      }
      if (onde(k) === 'escorre' && !emPe(k)) {
        const pPe = sc.ESCORRE_PE[k.it.slot[1]];
        an.arcGlide(k.it, pPe, sc.ROT.prensa, 0.35, function () { cb.sound('put', 'prato'); abre(); }, 3);
      } else abre();
    }
    function guardaPeca(it) { it.com = null; it.g.visible = true; sc.setPos(it, it.home0[0], it.home0[1], it.home0[2]); it.g.rotation.set(0, 0, 0); }

    // o que o clique de mão vazia no conjunto faz agora, ou null quando é para pegar
    function acaoCj(it) {
      const k = de(it), o = onde(k); if (!k.molde || o === 'prensa') return null; if (!k.porcas) return { label: 'Apertar as porcas', faz: function () { aperta(k); } };
      if (devida(k) != null) return { label: 'Ler o relógio comparador', faz: function () { ler(k); } }; if (o === 'tanque' && k.relogio && imersa(K.A)) return { label: 'Tirar o relógio comparador', faz: function () { tiraRelogio(k); } };
      if ((o === 'escorre' || !o) && k.haste && k.esc >= GOTA && !naMao(it)) return { label: 'Tirar o prato com a haste', faz: function () { tiraHaste(k); } }; return null;
    }
    function pegaCj(it) {
      const k = de(it), o = onde(k); if (k.anda) return 'Espere a peça parar.'; if (k.molde && !k.sobre && !k.imH) return 'Termine de montar aqui na bancada: ' + (!k.haste ? 'falta o prato com haste.' : 'falta a sobrecarga.');
      if (o === 'tanque' && k === K.B && !imersa(K.A)) return 'Os dois vão à prensa no mesmo dia: este sai depois das 96 h do seu.'; if (o === 'tanque' && !k.relogio && !k.imH) return null; if (o === 'tanque' && !imersa(k)) return 'A imersão dura 96 h. Faltam ' + num(Math.ceil(96 - k.imH), 0) + ' h.'; if (o === 'escorre' && k.esc < GOTA) return 'Deixe a água escorrer por 15 min.'; if (o === 'escorre' && k.haste) return 'Tire antes o prato com a haste.';
      if (o === 'prensa' && k.zerado && !k.pronto) return 'O pistão está encostado no solo. Termine a penetração.'; if (o === 'prensa' && S.pr.h > 0) return 'Baixe o prato antes, na tecla ▼ do indicador.'; if (o) k.volta = k.it.slot.slice(); x.larga(it); if (o === 'tanque') { cb.sound('agua', 'jato'); ondula(); } return null;
    }
    let onda = 9; function ondula() { onda = 0; }
    function vai(k, st, n, fim) { const pe = st === 'escorre' && k.esc >= GOTA, p = pe ? sc.ESCORRE_PE[n] : ST[st].slots[n].p, rot = pe ? sc.ROT.prensa : sc.ROT[st]; x.pousa(k.it, st, n); an.arcGlide(k.it, [p[0], p[1], p[2] + 18], rot, 0.55, function () { an.anim(0.45, function (u) { sc.setPos(k.it, p[0], p[1], p[2] + 18 * (1 - an.sm(u))); }, function () { cb.sound('put', 'prato'); if (st === 'tanque') { cb.sound('agua', 'jato'); ondula(); } if (fim) fim(); }); }, 12); }
    function cjPara(h, tg) {
      const k = de(h), n = k === K.A ? 0 : 1; if (tg === 'cj' || tg === 'cj4') tg = (IT[tg].slot || [])[0];
      if (tg === 'tanque') return !k.molde ? { label: 'O prato perfurado está vazio' } : imersa(k) ? { label: 'Devolver ao tanque', go: function () { vai(k, 'tanque', n); } } : !k.sobre ? { label: 'Falta a sobrecarga', msg: 'Ponha antes o prato com haste e a sobrecarga.' }
        : { label: 'Imergir no tanque', fit: [ST.tanque.slots[n].p, sc.ROT.tanque], go: function () { vai(k, 'tanque', n, function () { if (!k.relogio) hud.toast('Na água. Agora apoie o relógio comparador na borda do molde.', 'ok'); }); } };
      if (tg === 'escorre') { if (!imersa(k)) return { label: 'Ainda não passou pela água', msg: 'Antes vêm as 96 h no tanque de imersão.' }; const pe = k.esc >= GOTA; return { label: pe ? 'Pôr em pé na grelha' : 'Pôr para escorrer', fit: [pe ? sc.ESCORRE_PE[n] : ST.escorre.slots[n].p, pe ? sc.ROT.prensa : sc.ROT.escorre], go: function () { vai(k, 'escorre', n); } }; }
      if (tg === 'prensa') return ST.prensa.slots[0].it ? { label: 'Prensa ocupada' } : !imersa(k) ? { label: 'Ainda não passou pela água', msg: 'Antes vêm as 96 h no tanque de imersão.' } : k.esc < GOTA ? { label: 'Deixe escorrer 15 min antes', msg: 'Ponha na grelha de escorrer, na ponta da bancada.' } : k.haste ? { label: 'Tire antes o prato com a haste', msg: 'Devolva à grelha e clique no conjunto para tirar a haste.' } : k.pronto ? { label: 'Este já foi rompido', msg: 'Devolva à grelha de escorrer.' }
        : { label: 'Centrar no prato da prensa', fit: [ST.prensa.slots[0].p, sc.ROT.prensa], go: function () { x.pousa(k.it, 'prensa', 0); an.arcGlide(k.it, sc.EIXO, sc.ROT.prensa, 0.6, function () { cb.sound('put', 'prato'); }, 3); } };
      return null;
    }
    // Q: volta para onde estava na ilha, ou para a bancada
    function voltaCj(it, done) { const k = de(it), v = k.volta; if (!v || (v[0] === 'prensa' && ST.prensa.slots[0].it)) { if (it === IT.cj4) { vai(k, 'tanque', 1, done); return true; } return false; } vai(k, v[0], v[1], done); return true; }
    function advanceExp(dh) { [K.A, K.B].forEach(function (k) { const o = onde(k); if (o === 'tanque') { if (k === K.B || k.L[0] == null) return; k.imH = Math.min(400, k.imH + dh); mostra(k); } if (o === 'escorre' && k.esc < GOTA) { k.esc += dh; if (k.esc >= GOTA) hud.toast('A água escorreu. Já dá para tirar a haste.', 'ok'); } }); }
    function tickExp(dt) { if (onda < 4) { onda += dt; ST.tanque.ref.balanca(onda); } }
    function hm(h) { const t = Math.round(h * 60); return Math.floor(t / 60) + ' h ' + String(t % 60).padStart(2, '0') + ' min'; }
    function relogioExp() { const l = [], a = K.A; if (onde(a) === 'tanque') l.push(['Imersão do corpo de prova 3', hm(a.imH) + ' de 96 h', imersa(a) ? 'est-ok' : '']); [a, K.B].forEach(function (k) { if (onde(k) === 'escorre' && k.esc < GOTA) l.push(['Corpo de prova ' + k.n + ' escorrendo', hm(k.esc) + ' de 15 min']); }); return l; }
    function sugsExp() { const l = [], a = K.A, p = proxima(a); if (onde(a) === 'tanque' && a.L[0] != null && p != null && devida(a) == null) l.push(['Até a leitura de ' + p + ' h', p - a.imH]); const e = [a, K.B].filter(function (k) { return onde(k) === 'escorre' && k.esc < GOTA; }); if (e.length) l.push(['Até a água escorrer', GOTA - Math.min.apply(null, e.map(function (k) { return k.esc; })) + 0.002]); return l; }
    // expansão em %, pelas leituras; null enquanto falta a última
    function expansao(k) { return k.L[4] || k.L[4] === 0 ? CT.expansao(k.L[0], k.L[4]) : null; }
    function resetExp() {
      const B = CT.CPS[3], w4 = x.SOIL.comp.wot + B.dw; Object.assign(K.A, { it: IT.cj, n: 3, imH: 0, esc: 0, li: 1.18, exp: 0.44, L: [null, null, null, null, null], Lh: [], molde: false, porcas: false, haste: false, sobre: false, relogio: false, semHaste: false, anda: false, volta: null, N: [], d: 0, h: 0, zerado: false, pronto: false, tan: 2.2, tanOk: false, par: null });
      Object.assign(K.B, { it: IT.cj4, n: 4, imH: 96, esc: 0, li: 1.36, exp: B.exp, L: [], Lh: [], molde: true, porcas: true, haste: true, sobre: true, relogio: true, semHaste: false, anda: false, volta: null, N: [], d: 0, h: 0, zerado: false, pronto: false, tan: 2.2, tanOk: false, w: w4, par: B, equipe: true }); K.B.L = TL.map(function (h) { return Math.round((K.B.li + CT.incha(B.exp, h)) * 100) / 100; });
      ['tanque', 'escorre', 'prensa'].forEach(function (s) { ST[s].slots.forEach(function (q) { q.it = null; }); }); IT.cj.name = 'Prato-base perfurado'; IT.cj.slot = null; ST.tanque.slots[1].it = IT.cj4; IT.cj4.slot = ['tanque', 1]; const p = ST.tanque.slots[1].p; sc.setPos(IT.cj4, p[0], p[1], p[2]); IT.cj4.g.rotation.set(0, sc.ROT.tanque[1], 0);
      IT.haste.home0 = HOME.haste; IT.relogio.home0 = HOME.relogio; [IT.haste, IT.sobre, IT.relogio].forEach(guardaPeca); IT.relogio.ref.le(0); [IT.rel4, IT.haste4].forEach(function (i) { i.com = null; x.esconde(i); }); [K.A, K.B].forEach(function (k) { k.it.ref.sobre.abre(0); mostra(k); }); onda = 9;
    }
    return { TL: TL, de: de, mostraCj: mostra, leituraReal: leitura, devida: devida, proxima: proxima, imersa: imersa, poe: poe, acaoCj: acaoCj, pegaCj: pegaCj, cjPara: cjPara, voltaCj: voltaCj, advanceExp: advanceExp, tickExp: tickExp, relogioExp: relogioExp, sugsExp: sugsExp, expansao: expansao, resetExp: resetExp, GOTA: GOTA };
  };
})(this);
