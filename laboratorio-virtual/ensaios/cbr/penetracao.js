// Ensaio 9, regras: a prensa. Um clique sobe o prato até o pistão encostar com 45 N e zera; outro penetra a 1,27 mm/min e para nas 14 leituras.
(function (root) {
  'use strict';
  root.EduSolosCbrPenetracao = function (x) {
    const { sc, an, hud, cb, S, ST, num, nota, CT, CB } = x, PR = ST.prensa.ref, K = x.K, V = sc.VISTAS, TOPO = CB.PRENSA.topo, ASSENTA = 45, FIM = 12.7, ZOOM = [3, 7, 13];
    const motor = root.EduSolosPrensa.motor({ onFocus: cb.onFocus, onVista: cb.onVista || function () {}, onGauge: cb.onGauge, sound: cb.sound, toast: function (t, k) { hud.toast(t, k); } });
    function na() { const it = ST.prensa.slots[0].it; return it ? x.de(it) : null; }
    function contato(k) { return PR.curso(CB.CJ.solo + CT.incha(k.exp, 96) / 10); }
    function nivel(h) { S.pr.h = h; PR.prato(h); const k = na(); PR.sensor(k ? TOPO + h + CB.CJ.borda : null); }
    function visor(N, mm, est) { S.pr.N = N; S.pr.mm = mm; PR.visor(N, mm, est || ''); x.lastR.prensa = num(N, 0) + ' N · ' + num(mm, 2) + ' mm'; }
    // o corpo de prova da pessoa resiste conforme o que ela moldou
    function par(k) { if (!k.par) { const r = x.densidade(); k.par = CT.comEnergia(CT.CPS[2], r / x.CS.rd(S.mol.cams[0].w, 1)); } return k.par; }
    function encostar(k) {
      const h1 = contato(k); PR.botao('sobe'); motor.open({ focus: V.pistao, de: S.pr.h, ate: h1, vel: 3.2, macio: true, start: 'O prato sobe até o pistão encostar no solo.', anda: function (h) { nivel(h); visor(h > h1 - 0.02 ? ASSENTA : 0, 0); }, gauge: function (h) { return { t: num(S.pr.N, 0) + ' N', label: h < h1 - 0.02 ? 'Subindo o prato' : 'Pistão assentado', k: h / h1 }; },
        fim: function (ok) { PR.botao(''); if (!ok) return; nivel(h1); visor(ASSENTA, 0); an.anim(0.7, function () {}, function () { visor(0, 0); k.zerado = true; k.h = h1; hud.toast('Assentado com 45 N, e os medidores zerados. Clique de novo para penetrar.', 'ok'); }); } });
    }
    function penetrar(k) {
      const F = CT.carga(par(k)), L = CT.LEIT, T = CT.TEMPO; PR.botao('corre');
      motor.open({ focus: V.prensa, de: k.d, ate: FIM, vel: 1.15, paradas: L, start: k.d ? null : 'A 1,27 mm por minuto, com o tempo acelerado. A prensa para em cada leitura.', anda: function (p, parado) { k.d = p; nivel(k.h + p / 10); PR.gira(-p * 5); visor(F(p), p, parado ? 'leitura' : ''); },
        leu: function (i) { k.N[i] = Math.round(F(L[i])); if (i === ZOOM[2]) nota('corpo de prova ' + k.n + ', 14 cargas até ' + num(FIM, 1) + ' mm.'); else cb.onCad(); }, pausa: function (i) { const z = ZOOM.indexOf(i) >= 0; return { t: z ? 2 : 0.75, zoom: z ? V.visor : null }; },
        gauge: function (p, parado) { const i = Math.max(0, k.N.length - 1); return parado ? { t: num(k.N[i], 0) + ' N', label: num(L[i], 2) + ' mm · anotado', k: p / FIM, z: 'ok' } : { t: num(F(p), 0) + ' N', label: num(p, 2) + ' mm · ' + num(p / 1.27, 1) + ' min', k: p / FIM }; },
        fim: function (ok) { PR.botao(''); if (!ok) { visor(F(k.d), k.d); return; } k.pronto = true; x.advance(T[13] / 60); cb.onCad(); hud.toast('Penetração completa. Baixe o prato na tecla ▼.', 'ok'); } });
    }
    // a tecla ▼: volta o prato ao tampo. Antes de penetrar, desfaz o assentamento
    function descer(k) { const h0 = S.pr.h, fim = k && k.pronto; if (k && !fim) k.zerado = false; PR.botao('desce'); cb.sound('liga', 'motor'); an.anim(1.5, function (u) { nivel(h0 * (1 - an.sm(u))); }, function () { PR.botao(''); cb.sound('desliga', 'motor'); visor(0, 0); if (fim) hud.toast(K.A.pronto && K.B.pronto ? 'Os dois foram rompidos. Abra o caderno (C) para corrigir as curvas.' : 'Rompido. Tire da prensa e traga o outro.', 'ok'); cb.onCad(); }); }
    // o que o clique de mão vazia na prensa faz agora
    function acaoPr() {
      const k = na(); if (!k) return { label: 'Prensa CBR', msg: 'Ponha no prato um corpo de prova já escorrido, com a sobrecarga.' }; if (k.pronto) return S.pr.h > 0 ? { label: 'Baixar o prato', faz: function () { descer(k); } } : null;
      return !k.zerado ? { label: 'Subir o prato e assentar o pistão', faz: function () { encostar(k); } } : { label: k.d ? 'Continuar a penetração' : 'Penetrar a 1,27 mm/min', faz: function () { penetrar(k); } };
    }
    // as três teclas do indicador, cada uma com o seu trabalho
    function acaoTecla(t) {
      const k = na(), a = acaoPr(); if (t === 'desce') return S.pr.h <= 0 ? { label: 'Tecla ▼, baixar o prato', msg: 'O prato já está embaixo.' } : k && k.d > 0 && !k.pronto ? { label: 'Tecla ▼, baixar o prato', msg: 'Termine a penetração antes de baixar.' } : { label: 'Baixar o prato', faz: function () { descer(k); } };
      const serve = a && a.faz && k && !k.pronto && (t === 'sobe') === !k.zerado; return serve ? a : { label: t === 'sobe' ? 'Tecla ▲, subir o prato' : 'Tecla ↵, penetrar', msg: !k ? acaoPr().msg : k.pronto ? 'Este já foi rompido. Baixe o prato na tecla ▼.' : t === 'sobe' ? 'O pistão já está assentado. Use a tecla ↵ para penetrar.' : 'Antes, assente o pistão com a tecla ▲.' };
    }
    function tocaTecla(t) { const a = acaoTecla(t); if (a.faz) a.faz(); else hud.toast(a.msg, 'info'); }
    function tocaPr() { const a = acaoPr(); if (a && a.faz) a.faz(); else hud.toast(a ? a.msg : ST.prensa.info, 'info'); }
    // o conjunto sobe com o prato
    function tickPr() { const k = na(); if (k && !an.isBusy()) sc.setPos(k.it, sc.EIXO[0], sc.EIXO[1], sc.EIXO[2] + S.pr.h); else if (k && S.pr.h > 0) sc.setPos(k.it, sc.EIXO[0], sc.EIXO[1], sc.EIXO[2] + S.pr.h); }
    // pelas leituras: [mm, MPa], a curva, a tangente certa e o ISC com e sem correção
    const memo = {}; function ensaio(k) { if (k.N.length < CT.LEIT.length) return null; const c = k.n + ':' + k.N.join(); if (memo[k.n] && memo[k.n].c === c) return memo[k.n].v; const l = CT.LEIT.map(function (m, i) { return [m, k.N[i] / CT.AREA]; }), f = CT.curva(l), t = CT.tangente(f), v = { l: l, f: f, t: t, sem: CT.isc(f, 0), com: CT.isc(f, t.c) }; memo[k.n] = { c: c, v: v }; return v; }
    // a reta arrastada no caderno: onde ela corta o eixo, em mm. Perto da tangente, ela encosta e fica
    function arrasta(n, mm, solta) { const k = n === 3 ? K.A : K.B, e = ensaio(k); if (!e || k.tanOk) return; k.tan = Math.max(0, Math.min(3, mm)); if (Math.abs(k.tan - e.t.c) < 0.05) { k.tan = e.t.c; k.tanOk = true; nota('corpo de prova ' + n + ', origem corrigida em ' + num(e.t.c, 2) + ' mm.'); x.confere(); } else if (solta) hud.toast(k.tan > e.t.c ? 'A reta ainda está à direita da curva. Traga para a esquerda.' : 'A reta passou da curva. Volte um pouco.', 'info'); }
    function resetPr() { S.pr = { h: 0, N: 0, mm: 0 }; motor.reset(); PR.botao(''); PR.gira(0); nivel(0); visor(0, 0); }
    return { motor: motor, naPrensa: na, acaoPr: acaoPr, tocaPr: tocaPr, acaoTecla: acaoTecla, tocaTecla: tocaTecla, tickPr: tickPr, ensaio: ensaio, arrasta: arrasta, resetPr: resetPr };
  };
})(this);
