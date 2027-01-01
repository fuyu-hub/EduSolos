// Moldar um corpo de prova em camadas, igual no Proctor e no ISC: quanto solo pôr, despejar com a concha, golpear e rasar com a régua.
// O ensaio diz onde o molde está e o que já foi montado; as camadas ficam em S.mol = { cams, rasa, corte, corte2, m }.
//   EduSolosMoldagem(x, o): x é o pacote das regras { sc, an, hud, cb, S, SYS, CP, CS, NORMA, num, issue, regrab, pourer, trab, encheConcha, soloPronto, mostraSolo }
//   o = { cil, soq, fundo() do solo, borda() altura da boca do colar acima do fundo, montado(), noChao(), mostra(), quem() para os avisos, olho: altura da câmera nos golpes,
//         monte: o que falta montar, levaChao, prontas: o que dizer nessas horas, depois(n): aviso depois da camada n, ou null }
//   EduSolosPapel.cena(L, { x, y, usX, r }), EduSolosPapel.regras(x): o papel-filtro que a pessoa pega da pilha, põe e tira com a mão
(function (root) {
  'use strict';
  // ---- papel-filtro: uma folha por vez na mão (peça 'folha'), nova ou usada. S.folha: null, 'nova' ou 'usada'; S.usados conta o monte
  const NOVO = '#f2efe6', USADO = ['#cdb193', '#d6bfa3'];
  root.EduSolosPapel = {
    cena: function (L, o) {
      const T = L.T, MT = L.MT, Z = L.Z, ppG = L.grp(L.root3, o.x, o.y, Z), usG = L.grp(L.root3, o.usX, o.y, Z), usados = [], fino = function (g, y, cor) { const m = new T.Mesh(new T.CylinderGeometry(o.r, o.r, 0.05, 40), MT.lam(cor)); m.position.y = y; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
      const pilha = new T.Mesh(new T.CylinderGeometry(o.r, o.r, 0.7, 40), MT.lam(NOVO)); pilha.position.y = 0.36; ppG.add(pilha); usG.userData.st = 'papel'; for (let i = 0; i < 8; i++) { const u = fino(usG, 0.03 + i * 0.07, USADO[i % 2]); u.position.x = (i % 3) * 0.3; u.position.z = (i % 2) * 0.4; u.visible = false; usados.push(u); }
      L.station('papel', ppG, [], { name: 'Papel-filtro', anchor: [o.x, o.y, Z + 1], usados: usados, monte: [o.usX, o.y, Z + 0.1], info: 'Folhas do diâmetro do molde. Não deixam o solo grudar no metal. As usadas ficam ao lado.' });
      const g = L.grp(L.root3, 0, 0, -400), m = fino(g, 0.03, NOVO); g.visible = false; L.item('folha', 'papel_filtro', g, { name: 'Papel-filtro', lip: 0.1, hw: o.r, noDrop: true, home0: [0, 0, -400], malha: m });
    },
    regras: function (x) {
      const { sc, an, cb, S, IT, ST } = x, f = IT.folha, P = ST.papel; function some() { f.g.visible = false; f.g.rotation.set(0, 0, 0); sc.setPos(f, 0, 0, -400); }
      function namao(tipo, p) { S.folha = tipo; f.name = tipo === 'nova' ? 'Papel-filtro' : 'Papel-filtro usado'; f.malha.material.color.set(tipo === 'nova' ? NOVO : USADO[0]); f.g.visible = true; f.g.rotation.set(0, 0, 0); sc.setPos(f, p[0], p[1], p[2]); cb.sound('pano'); cb.onRegrab(f); }
      function solta(p, fim) { an.arcGlide(f, p, [0, 0, 0], 0.42, function () { S.folha = null; some(); cb.sound('pano'); if (fim) fim(); }, 6); }
      function joga(done) { const i = Math.min(P.usados.length - 1, S.usados), m = P.monte; S.usados++; solta([m[0], m[1], m[2] + i * 0.07], function () { P.usados[i].visible = true; if (done) done(); }); }
      function guarda(done) { solta(P.anchor, done); }
      return {
        // uma folha nova da pilha, ou a que estava grudada no solo, em p
        pegaFolha: function () { namao('nova', [P.anchor[0], P.anchor[1], P.anchor[2] + 1]); }, tiraFolha: function (p) { namao('usada', p); },
        // na pilha: a usada vai para o monte, a nova volta
        naPilha: function () { return S.folha === 'usada' ? { label: 'Pôr com as usadas', go: function () { joga(); } } : { label: 'Devolver à pilha', go: function () { guarda(); } }; },
        poeFolha: function (rotulo, p, fim) { return S.folha === 'usada' ? { label: 'Este papel já foi usado', msg: 'Ponha com as folhas usadas, ao lado da pilha.' } : { label: rotulo, fit: [p, [0, 0, 0]], go: function () { solta(p, fim); } }; },
        voltaFolha: function (it, done) { if (it !== f) return false; if (S.folha === 'usada') joga(done); else guarda(done); return true; },
        resetFolha: function () { S.folha = null; some(); P.usados.forEach(function (u) { u.visible = false; }); }
      };
    }
  };
  const EXT = { 3: ['três', 'Três', 'Um terço'], 5: ['cinco', 'Cinco', 'Um quinto'] };
  root.EduSolosMoldagem = function (x, o) {
    const { sc, an, hud, cb, S, SYS, CP, CS, NORMA, num, issue, regrab } = x, CIL = o.cil, AREA = Math.PI * CIL.R * CIL.R, SOLTO = 1.2, N = EXT[NORMA.camadas], ALTO = CIL.H / NORMA.camadas;
    function ultima() { return S.mol.cams[S.mol.cams.length - 1]; }
    function altura() { return S.mol.cams.reduce(function (a, c) { return a + c.h; }, 0); }
    // solto ocupa mais; os primeiros golpes assentam quase tudo e os outros chegam à densidade da energia dada
    function assenta(c) {
      const solta = c.m / (SOLTO * AREA); if (!c.n) { c.h = solta; return; } const E = Math.max(0.05, c.n / NORMA.golpes * Math.pow(Math.min(1, c.cob / 0.9), 0.8)), fim = c.m / (CS.rd(c.w, E) * (1 + c.w) * AREA); c.h = fim + (solta - fim) * Math.exp(-c.n * 6.5 / NORMA.golpes);
    }
    // serve: com isto já se compacta; min: onde o despejo termina. As primeiras miram a parte delas; a última completa a altura, com menos de 10 mm de sobra
    function faixa() {
      const n = S.mol.cams.length, c = ultima(), k = c && !c.n ? n - 1 : n, w = S.solo.w, porCm = CS.rd(w, 1) * (1 + w) * AREA, ja = S.mol.cams.slice(0, k).reduce(function (a, q) { return a + q.h; }, 0), falta = CIL.H - ja, A = ALTO * porCm;
      return k < NORMA.camadas - 1 ? { serve: 0.955 * A, min: 1.013 * A, alvo: 1.037 * A, max: 1.12 * A, teto: 1.2 * A } : { serve: (falta + 0.18) * porCm, min: (falta + 0.35) * porCm, alvo: (falta + 0.5) * porCm, max: (falta + 0.85) * porCm, teto: (falta + 1.4) * porCm };
    }
    function falta(c) { return Math.max(0, NORMA.golpes - c.n); }
    function pronto() { return S.mol.cams.length === NORMA.camadas && !falta(ultima()); }
    function podePor() {
      const c = ultima(), n = S.mol.cams.length; if (S.mol.rasa || pronto()) return { label: 'As ' + N[0] + ' camadas já estão prontas' }; if (!o.montado()) return { label: 'Monte o conjunto antes', msg: o.monte };
      const no = x.soloPronto(); if (no) return no; if (!c) return null; if (!c.n) return c.m >= faixa().serve ? { label: 'Compacte esta camada antes', msg: 'A camada já tem solo. Dê os ' + NORMA.golpes + ' golpes' + (o.noChao() ? '.' : ', no chão.') } : null;
      return falta(c) ? { label: 'Faltam ' + falta(c) + ' golpes', msg: 'Faltam ' + falta(c) + ' golpes na ' + n + 'ª camada.' } : null;
    }
    function porSolo(h) {
      const no = podePor(); if (no) return no; const n = S.mol.cams.length, nova = !ultima() || ultima().n > 0;
      return { label: 'Pôr a ' + (nova ? n + 1 : n) + 'ª camada', go: function () {
        const abre = function () {
          let c = nova ? null : ultima(); const q = faixa(), B = o.fundo(), quanto = function () { return c ? c.m : 0; };
          x.pourer.open(SYS.scoopPour(an, h, [B[0], B[1], B[2] + CIL.H + CIL.HC], x.SOIL.id, { view: [26, 8, 46], min: q.min, max: q.teto, level: quanto, left: function () { return h.load; }, rate: function () { const f = q.alvo - quanto(); return f > 160 ? 260 : f > 0 ? 25 + f * 1.3 : 30; },
            mais: { de: function () { return [sc.TRAY[0], sc.TRAY[1], sc.Z + 3]; }, pega: function () { return x.encheConcha(); } },
            add: function (g) { if (!c) { c = { m: 0, w: S.solo.w, n: 0, bat: [], cob: 0, h: 0 }; S.mol.cams.push(c); } c.m += g; h.load = Math.max(0, h.load - g); h.show(); assenta(c); o.mostra(); },
            gauge: function (g) { return SYS.dose(g, q.min, q.max, num(g, 0) + ' g', S.mol.cams.length < NORMA.camadas ? N[2] + ' do molde, já compactado' : 'Até passar um pouco da borda do molde'); }, ok: function () { if (quanto() > q.max) hud.toast('Ficou solo demais nesta camada.'); else hud.toast(o.noChao() ? 'Agora dê ' + NORMA.golpes + ' golpes com o soquete.' : o.levaChao, 'info'); },
            msg: { start: 'Segure o clique para pôr o solo e solte com a borda verde.', below: 'Ainda falta solo. Segure o clique.', over: 'Já tem solo demais.', empty: 'Não há mais solo na bandeja.' } }));
        };
        if (h.load > 1) abre(); else an.scoopFrom(h, [sc.TRAY[0], sc.TRAY[1], sc.Z + 4], { lot: x.SOIL.id, mid: function () { x.encheConcha(); cb.sound('solo'); }, done: abre });
      } };
    }

    // ================================================= golpes
    const bater = CP.golpes({ an: an, sc: sc, onFocus: cb.onFocus, onGauge: cb.onGauge, sound: cb.sound, toast: function (t, k) { hud.toast(t, k); }, onEnd: function (h) {
      const c = ultima(); regrab(h); if (!c || falta(c)) { if (c && c.n) hud.toast('Faltam ' + falta(c) + ' golpes nesta camada.'); return; }
      const n = S.mol.cams.length, q = o.quem(); if (c.cob < NORMA.cobre) issue(q + ', camada ' + n + ': os golpes ficaram concentrados, e parte da camada recebeu pouca energia.'); if (c.n > NORMA.golpes) issue(q + ', camada ' + n + ': ' + c.n + ' golpes em vez de ' + NORMA.golpes + '. A energia passou da normal.');
      hud.toast(o.depois && o.depois(n) || (n < NORMA.camadas ? 'Camada pronta. Ponha a próxima.' : N[1] + ' camadas prontas. Leve o conjunto de volta à bancada.'), 'ok');
    } });
    function golpear(h) {
      const c = ultima(); if (!o.montado() || !c) return { label: 'Ponha a camada de solo antes', msg: !o.montado() ? 'Monte o conjunto na bancada antes.' : 'Ponha solo no molde com a concha antes.' };
      if (!falta(c)) return { label: 'Esta camada já tem ' + NORMA.golpes + ' golpes' }; if (!c.n && c.m < faixa().serve) return { label: 'Falta solo nesta camada', msg: 'Complete a camada com a concha antes de golpear.' };
      if (!o.noChao()) return { label: 'Leve ao chão antes', msg: 'Compacte no chão, sobre a base de concreto: na bancada, parte da energia se perde.' };
      return { label: 'Compactar a camada', go: function () { const B = o.fundo(); bater.open({ tool: h, em: [B[0], B[1]], z: function () { return B[2] + altura(); }, cil: CIL, soq: o.soq, n: NORMA.golpes, batidas: c.bat, peso: h.ref.peso, pe: h.pe, focus: { label: 'Compactar', eye: [B[0] + 5, B[1] + 56, o.olho], at: [B[0], B[1], o.olho - 72] }, bateu: function () { c.n = c.bat.length; c.cob = CP.cobertura(c.bat, CIL.R, o.soq.r, NORMA.golpes); assenta(c); o.mostra(); } }); } };
    }

    // ================================================= régua biselada: o mesmo gesto nas duas faces
    // B: centro do molde; z: a face; q.alto(u): quanto solo ainda passa dela
    function regua(h, B, z, q) {
      const D = CIL.R - 0.1; x.trab.open({ tool: h, chega: [[B[0] + D, B[1], z + 0.05 + q.alto(0)], [0, Math.PI / 2, 0]], focus: { label: q.nome, eye: [B[0] + 8, B[1] + 42, z + 40], at: [B[0], B[1], z - 2] }, dur: 2.4, u: q.u, som: 'aspero', start: 'Segure o clique para rasar o solo na borda do molde.',
        anda: q.anda, pose: function (u, t) { sc.setPos(h, B[0] + D * Math.cos(u * Math.PI * 4), B[1] + Math.sin(t * 9) * 1.4, z + 0.05 + q.alto(u)); h.g.rotation.set(0, Math.PI / 2, 0); }, gauge: function (u) { return { t: q.nome, label: 'Segure o clique', k: u }; }, fim: function (ok) { if (ok) q.fim(); } });
    }
    function rasarTopo(h, fim) { const B = o.fundo(), m = S.mol, h0 = Math.max(0, altura() - CIL.H); regua(h, B, B[2] + CIL.H, { nome: 'Rasar o topo', u: m.corte || 0, alto: function (u) { return h0 * Math.max(0, 1 - u * 1.6); }, anda: function (u) { m.corte = u; o.mostra(); }, fim: function () { topoRaso(); fim(); } }); }
    // o que passava da borda volta à bandeja
    function topoRaso() { const m = S.mol, l = m.cams, c = ultima(), a = l.slice(0, -1).reduce(function (q, k) { return q + k.h; }, 0), f = Math.max(0, Math.min(1, (CIL.H - a) / Math.max(1e-6, c.h))), fora = c.m * (1 - f); m.m = l.slice(0, -1).reduce(function (q, k) { return q + k.m; }, 0) + c.m * f; m.rasa = 1; S.solo.md += fora / (1 + c.w); x.mostraSolo(); o.mostra(); }
    // tirado o colar: quanto sobrou, e se as camadas ficaram parecidas
    function confereSobra() { const sobra = altura() - CIL.H, H = S.mol.cams.map(function (q) { return q.h; }), q = o.quem(); if (sobra > NORMA.sobra + 0.02) issue(q + ': sobraram ' + num(sobra * 10, 0) + ' mm de solo acima do molde; a norma aceita até 10 mm.'); if (Math.max.apply(null, H) / Math.min.apply(null, H) > 1.3) issue(q + ': as camadas ficaram com alturas bem diferentes.'); hud.toast('Sobraram ' + num(sobra * 10, 0) + ' mm acima do molde. Rase com a régua.', 'info'); }
    // como o solo aparece no molde: altura, estado da face e as batidas da última camada
    function vista() { const c = ultima(); let h = altura(); if (S.mol.corte) h += (CIL.H - h) * S.mol.corte; return [h, !c || S.mol.rasa ? 'lisa' : c.n < 3 ? 'solta' : 'batida', c && !S.mol.rasa ? c.bat : null]; }
    return { ultima: ultima, altura: altura, faixa: faixa, falta: falta, pronto: pronto, porSolo: porSolo, bater: bater, golpear: golpear, regua: regua, rasarTopo: rasarTopo, confereSobra: confereSobra, vistaSolo: vista };
  };
})(this);
