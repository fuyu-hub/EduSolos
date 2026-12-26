// Ensaio 8, regras: o solo da bandeja. Medir a água, pingar, misturar com as mãos, tirar a amostra do corpo de prova e desmanchá-lo.
(function (root) {
  'use strict';
  root.EduSolosPcSolo = function (x) {
    const { sc, an, hud, cb, S, IT, ST, SYS, WH, NORMA, num, regrab } = x, conc = IT.concha, p250 = IT.p250, corpo = IT.corpo, esp = IT.esp, TR = sc.TRAY, tray = ST.tray, PA = 750, BD = sc.BAND, MIS = root.EduSolosMistura;
    const WMAX = 0.2, G = MIS.campo({ W: BD.W - 1.2, D: BD.D - 1.2 }), relevo = { alt: G.alt, cor: function (a, b, c) { sc.tinta(c, tom(G.em(a, b))); } }; let giro = 0;
    function tom(w) { return (w - WH) / (WMAX - WH); }
    function umida() { return S.solo.md * (1 + S.solo.w); }
    function mostraSolo(m) { const s = S.solo; tray.ref.solo(m || umida(), s.torrao, giro, relevo); sc.pinta(conc.mat, tom(s.w)); sc.pinta(sc.grM, tom(s.w)); }
    function topo() { return sc.Z + tray.ref.altura(umida()); }
    // a água do ponto: o primeiro chega a uns 5 % abaixo da ótima presumida; os outros sobem 2 %
    function mdTotal() { return S.solo.md + (S.corpo ? S.corpo.md : 0) + conc.load / (1 + S.solo.w); }
    function alvo() { const w = S.pts.length ? S.solo.wc + NORMA.passo : NORMA.w1; return Math.max(20, Math.round(mdTotal() * (w - S.solo.wc) / 5) * 5); }
    function soloPronto() { if (S.corpo) return { label: 'Desmanche o corpo de prova antes', msg: 'Desmanche o corpo de prova na bandeja antes do próximo ponto.' }; if (!S.dose) return { label: 'Junte a água do ponto antes', msg: 'Meça a água na proveta e junte ao solo da bandeja antes.' }; return S.solo.mist < 1 ? { label: 'Misture a água antes', msg: 'Com a mão vazia, clique na bandeja e misture até ficar tudo de uma cor.' } : null; }

    const pourer = SYS.pourer({ an: an, sc: sc, sound: cb.sound, toast: function (t, k) { hud.toast(t, k); }, onFocus: cb.onFocus, onGauge: cb.onGauge, onEnd: regrab });
    function medir(h) {
      if (S.dose) return { label: 'Este ponto já tem a água', msg: 'A próxima dose é a do próximo ponto.' }; if (S.regou) return { label: 'Junte a água que já mediu' }; if (S.corpo) return { label: 'Desmanche o corpo de prova antes' }; const bom = alvo(); if (S.p250 >= bom - 2) return { label: 'Já está no traço', msg: 'Junte a água ao solo da bandeja.' };
      return { label: 'Medir a água', go: function () { const p = sc.posOf(p250); p250.ref.traco(bom); pourer.open(SYS.jato(an, h, [p[0], p[1], p[2] + p250.lip + 0.4], { min: bom - 0.5, max: Math.min(248, bom + 45), lado: { dist: 50, desce: 12 }, rate: function () { const f = bom - S.p250; return f > 25 ? 48 : f > 0 ? 3 + f * 1.1 : 4; }, level: function () { return S.p250; }, add: function (v) { S.p250 += v; p250.ref.volume(S.p250); },
        gauge: function (v) { return Object.assign(SYS.dose(v, bom - 0.5, bom + 4, num(v, 0) + ' cm³', v < bom - 0.5 ? 'Até o traço de ' + bom + ' cm³' : v <= bom + 4 ? 'No traço: solte' : 'Passou do traço'), { nivel: { v: v, alvo: bom, max: 250, cor: '#a9cdd3' } }); }, ok: function () {}, msg: { start: 'Segure o clique e solte no traço vermelho, em ' + bom + ' cm³.', below: 'Ainda não chegou ao traço. Segure o clique.', over: 'A proveta passou do traço.', empty: '' } })); } };
    }
    // a mão tampa a boca da proveta, e a água cai em gotas onde a pessoa passa
    const gotas = MIS.gotas({ T: sc.T, an: an, sc: sc, onFocus: cb.onFocus, onGauge: cb.onGauge, sound: cb.sound, toast: function (t, k) { hud.toast(t, k); }, onEnd: regrab });
    function vista(nome) { return { label: nome, eye: [TR[0] + 4, TR[1] + 58, sc.Z + 60], at: [TR[0], TR[1], sc.Z + 2] }; }
    function juntar(h) {
      if (S.dose) return { label: 'Este ponto já tem a água' }; if (S.corpo) return { label: 'Desmanche o corpo de prova antes' }; if (S.p250 < 1) return { label: 'A proveta está vazia', msg: 'Meça a água com a pisseta antes.' }; if (conc.load) return { label: 'Devolva o solo da concha antes', msg: 'Devolva à bandeja o solo que ficou na concha.' };
      return { label: 'Pingar a água no solo', go: function () { const s = S.solo; gotas.open({ tool: h, centro: [TR[0], TR[1], topo()], W: BD.W, D: BD.D, focus: vista('Juntar a água'), vazao: Math.max(13, S.p250 / 9), resta: function () { return S.p250; }, msg: { start: 'Segure o clique para pingar e passe por toda a bandeja.' },
        caiu: function (q, a, b) { q = Math.min(q, S.p250); S.p250 -= q; S.regou = true; S.vol += q; G.rega(a, b, q / s.md); s.w += q / s.md; s.wc += q / s.md; s.mist = 0; s.torrao = Math.min(0.5, s.torrao + q / 200); p250.ref.volume(S.p250); mostraSolo(); },
        gauge: function () { return { t: num(S.p250, 0) + ' cm³ na proveta', label: 'Cubra o solo todo, em gotas', k: S.vol / (S.vol + S.p250) }; },
        fim: function () { if (S.p250 > 0.01) { if (S.regou) hud.toast('Ainda há água na proveta.', 'info'); return; } S.p250 = 0; p250.ref.volume(0); p250.ref.traco(null); S.dose = true; S.regou = false; S.aguas.push(Math.round(S.vol)); S.vol = 0; hud.toast('Agora misture com as mãos: clique na bandeja.', 'info'); } }); } };
    }

    // ================================================= concha
    function encheConcha() { const s = S.solo, m = Math.min(PA - conc.load, Math.max(0, umida())); if (m < 5) return false; s.md -= m / (1 + s.w); conc.load += m; conc.show(); mostraSolo(); return true; }
    function naBandeja(h) {
      if (h.load) return { label: 'Devolver à bandeja', go: function () { an.pourTo(h, [TR[0], TR[1], sc.Z + 6], { lot: x.SOIL.id, dur: 0.55, mid: function () { S.solo.md += h.load / (1 + S.solo.w); h.load = 0; h.show(); mostraSolo(); cb.sound('solo'); }, done: function () { regrab(h); } }); } };
      const no = soloPronto(); return no || { label: 'Encher a concha', go: function () { an.scoopFrom(h, [TR[0], TR[1], sc.Z + 4], { lot: x.SOIL.id, mid: function () { encheConcha(); cb.sound('solo'); }, done: function () { regrab(h); } }); } };
    }

    // ================================================= com as mãos: misturar e desmanchar
    const trab = root.EduSolosCompactar.trabalho({ an: an, sc: sc, onFocus: cb.onFocus, onGauge: cb.onGauge, sound: cb.sound, toast: function (t, k) { hud.toast(t, k); }, onEnd: function (h) { regrab(h); } });
    const maos = MIS.maos({ T: sc.T, an: an, sc: sc, onFocus: cb.onFocus, onGauge: cb.onGauge, sound: cb.sound, toast: function (t, k) { hud.toast(t, k); } });
    // o que o clique de mão vazia na bandeja faz agora
    function acaoTray() {
      const s = S.solo, c = S.corpo; if (c && c.onde === 'tray') return c.amostras < NORMA.amostras ? { label: 'Bandeja com o corpo de prova', msg: c.aberto ? 'Tire ' + NORMA.amostras + ' amostras do centro com a espátula antes de desmanchar.' : 'Abra o corpo de prova com a espátula e tire ' + NORMA.amostras + ' amostras do centro.' } : { label: 'Desmanchar com as mãos', faz: desmanchar };
      if (S.regou) return { label: 'Junte o resto da água antes', msg: 'Ainda há água na proveta. Termine de pingar antes de misturar.' }; if (s.mist < 1) return { label: 'Misturar com as mãos', faz: misturar }; return { label: 'Bandeja com o solo', msg: S.dose ? 'Tudo de uma cor só. Leve ao molde com a concha.' : 'Junte a água deste ponto com a proveta.' };
    }
    function tocaTray() { const a = acaoTray(); if (!a.faz) { hud.toast(a.msg, 'info'); return; } if (conc.load) { hud.toast('Devolva à bandeja o solo que ficou na concha.'); return; } a.faz(); }
    function misturar() {
      const s = S.solo; maos.open({ centro: [TR[0], TR[1], topo()], W: BD.W, D: BD.D, focus: vista('Misturar'), campo: G, msg: { start: 'Segure o clique e revolva o solo até ficar tudo de uma cor só.' }, anda: function (u) { s.mist = Math.min(0.99, u); s.torrao = Math.min(s.torrao, 0.5 - 0.35 * u); mostraSolo(); },
        fim: function (ok) { if (!ok) return; s.mist = 1; s.w -= 0.0005; G.enche(s.w); mostraSolo(); hud.toast('Mistura por igual. Umidade calculada: ' + num(s.wc * 100, 1) + ' %.', 'ok'); } });   // mexendo ao ar, perde um pouco de água
    }
    function desmanchar() {
      const s = S.solo, c = S.corpo; trab.open({ tool: null, focus: vista('Desmanchar'), dur: 2.4, u: c.des, som: 'grind', start: 'Segure o clique para desmanchar o corpo de prova com as mãos.',
        anda: function (u, dt) { c.des = u; giro += dt * 0.5; const k = Math.max(0, 1 - u / 0.55); corpo.g.visible = k > 0.02; corpo.g.scale.set(1 + 0.2 * (1 - k), Math.max(0.03, k), 1 + 0.2 * (1 - k)); s.torrao = u < 0.55 ? u / 0.55 * 1.1 : 1.1 - (u - 0.55) / 0.45 * 0.8; mostraSolo(umida() + c.md * (1 + c.w) * Math.min(1, u / 0.55)); },
        gauge: function (u) { return { t: 'Desmanchando', label: 'Segure o clique', k: u }; }, fim: function (ok) { if (!ok) return; tiraCorpo(); s.md += c.md; S.dose = false; G.enche(s.w); mostraSolo(); hud.toast('Desmanchado e junto com o resto. Agora a água do próximo ponto.', 'ok'); } });
    }
    function tiraCorpo() { S.corpo = null; corpo.slot = null; tray.slots[0].it = null; corpo.g.visible = false; corpo.g.scale.set(1, 1, 1); corpo.ref.abre(0); sc.setPos(corpo, 0, 0, -400); }

    // ================================================= corpo de prova na bandeja e a amostra do centro
    function corpoPara(h, tg) { return tg === 'tray' ? { label: 'Pôr na bandeja', fit: [[TR[0], TR[1], topo() - 0.25], [0, 0, 0]], go: function () { S.corpo.onde = 'tray'; corpo.slot = ['tray', 0]; tray.slots[0].it = corpo; x.desceExt(); an.arcGlide(corpo, [TR[0], TR[1], topo() - 0.25], [0, 0, 0], 0.45, function () { cb.sound('put', 'corpo_prova'); }); } } : tg === 'ext' ? { label: 'Devolver ao extrator', go: function () { x.voltaCorpo(); } } : { label: 'Leve à bandeja', msg: 'Leve o corpo de prova à bandeja com o solo.' }; }
    function carrega(c) { esp.carga = c; esp.solo.visible = !!c; if (c) sc.pinta(esp.solo.material, tom(c.w)); }
    function mergulha(h, p, meio, fim) { const p0 = sc.posOf(h), q0 = h.g.quaternion.clone(), y = an.yawTo(p0, p) + Math.PI, a = [p[0] + 6.6 * Math.cos(y), p[1] - 6.6 * Math.sin(y), p[2] + 4.2]; an.anim(0.42, function (u) { an.carry(h, p0, q0, a, y, 0.55, an.sm(u), 6); }, function () { an.anim(0.4, function (u) { sc.setPos(h, a[0], a[1], a[2] - 1.6 * Math.sin(Math.PI * u)); if (u > 0.5 && meio) { meio(); meio = null; } }, function () { if (meio) meio(); fim(); }); }); }
    function espatulaCorpo(h) {
      const c = S.corpo; if (!c || c.onde !== 'tray') return { label: 'Use no corpo de prova', msg: 'A espátula abre o corpo de prova, quando ele estiver na bandeja.' }; if (c.amostras >= NORMA.amostras) return { label: 'As amostras já foram tiradas', msg: 'Agora desmanche o corpo de prova com as mãos.' };
      if (!c.aberto) return { label: 'Abrir ao meio', go: function () { mergulha(h, [TR[0], TR[1], topo() + 12.2], function () { c.aberto = true; cb.sound('quebra'); an.anim(0.5, function (u) { corpo.ref.abre(an.sm(u)); }); }, function () { regrab(h); hud.toast('Aberto. Tire uma amostra do centro de cada metade.', 'info'); }); } };
      return { label: 'Tirar a ' + (c.amostras + 1) + 'ª amostra do centro', go: function () { mergulha(h, [TR[0] + (c.amostras ? 7 : -7), TR[1], topo() + 5.2], function () { carrega({ de: c.pt.n, w: c.w * (c.amostras ? 1.004 : 0.997), corpo: c }); cb.sound('pasta'); }, function () { regrab(h); }); } };
    }
    function depositada(cap, d) { d.corpo.amostras++; d.corpo.md = Math.max(0, d.corpo.md - cap.ms); d.corpo.pt.caps.push(cap); if (d.corpo.amostras < NORMA.amostras) hud.toast('Tire a segunda amostra, do centro da outra metade.', 'info'); }
    function resetSolo() { giro = 0; G.enche(S.solo.w); conc.load = 0; conc.show(); carrega(null); p250.ref.volume(0); p250.ref.traco(null); corpo.g.scale.set(1, 1, 1); tray.slots[0].it = null; mostraSolo(); }
    return { tom: tom, mostraSolo: mostraSolo, alvo: alvo, soloPronto: soloPronto, pourer: pourer, trab: trab, medir: medir, juntar: juntar, encheConcha: encheConcha, naBandeja: naBandeja, gotas: gotas, maos: maos, acaoTray: acaoTray, tocaTray: tocaTray, tiraCorpo: tiraCorpo, campo: G, corpoPara: corpoPara, carrega: carrega, espatulaCorpo: espatulaCorpo, depositada: depositada, resetSolo: resetSolo };
  };
})(this);
