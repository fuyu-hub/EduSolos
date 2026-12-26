// Ensaio 8, regras: montar o conjunto na bancada, compactar no chão, desmontar na bancada, rasar, pesar e extrair.
// O prato-base leva tudo junto: molde e cilindro complementar andam com ele (SYS.pilha).
(function (root) {
  'use strict';
  root.EduSolosPcMolde = function (x) {
    const { sc, an, hud, cb, S, IT, ST, SYS, CP, CS, NORMA, num, issue, nota, regrab } = x, prato = IT.prato, mol = IT.mol, colar = IT.colar, corpo = IT.corpo, CIL = sc.CIL, AREA = Math.PI * CIL.R * CIL.R, SOLTO = 1.2, ext = ST.ext, papel = ST.papel, disco = prato.g.children.filter(function (m) { return m.isMesh && m.geometry.parameters && m.geometry.parameters.height === 0.05; })[0];
    const conj = SYS.pilha({ an: an, sc: sc, base: prato, encaixe: 0, altura: function (it) { return it === prato ? sc.BASE_H - 0.06 : it === mol ? CIL.H : CIL.HC; }, som: function (it) { cb.sound('put', it.kind); } });
    function onde(it) { return it.slot && it.slot[0]; } function naBase() { return conj.tem(mol); } function comColar() { return conj.tem(colar); } function noChao() { return onde(prato) === 'chao'; } function naMao(it) { return cb.mao().indexOf(it) >= 0; }
    function noMolde(tg) { return tg === 'prato' || ((tg === 'mol' || tg === 'colar') && conj.tem(IT[tg])) || (tg === 'chao' && noChao()); }
    // fundo do solo, onde o conjunto estiver
    function fundo() { const p = sc.posOf(prato); return [p[0], p[1], p[2] + sc.BASE_H]; }

    // ================================================= camadas
    function ultima() { return S.mol.cams[S.mol.cams.length - 1]; }
    function altura() { return S.mol.cams.reduce(function (a, c) { return a + c.h; }, 0); }
    // solto ocupa mais; os primeiros golpes assentam quase tudo e os outros chegam à densidade da energia dada
    function assenta(c) {
      const solta = c.m / (SOLTO * AREA); if (!c.n) { c.h = solta; return; } const E = Math.max(0.05, c.n / NORMA.golpes * Math.pow(Math.min(1, c.cob / 0.9), 0.8)), fim = c.m / (CS.rd(c.w, E) * (1 + c.w) * AREA); c.h = fim + (solta - fim) * Math.exp(-c.n / 4);
    }
    function mostraMolde() {
      const c = ultima(); let h = altura(); if (S.mol.corte) h += (CIL.H - h) * S.mol.corte; if (S.ext > 0) h = 0; mol.ref.solo(h, !c || S.mol.rasa ? 'lisa' : c.n < 3 ? 'solta' : 'batida', c && !S.mol.rasa ? c.bat : null); if (c) sc.pinta(mol.mat, x.tom(c.w)); disco.visible = S.papel === 'prato'; mol.ref.folha.visible = S.papel === 'molde'; mol.ref.sobra(c && S.mol.rasa === 1 && !S.papel ? 1 - (S.mol.corte2 || 0) : 0); x.pesaG.show('balG');
    }
    // serve: com isto já se compacta; min: onde o despejo termina. Quanto pôr: as duas primeiras miram um terço; a terceira completa a altura, com menos de 10 mm de sobra
    function faixa() {
      const n = S.mol.cams.length, c = ultima(), k = c && !c.n ? n - 1 : n, w = S.solo.w, porCm = CS.rd(w, 1) * (1 + w) * AREA, ja = S.mol.cams.slice(0, k).reduce(function (a, q) { return a + q.h; }, 0), falta = CIL.H - ja;
      return k < NORMA.camadas - 1 ? { serve: 4.05 * porCm, min: 4.3 * porCm, alvo: 4.4 * porCm, max: 4.75 * porCm, teto: 5.1 * porCm } : { serve: (falta + 0.18) * porCm, min: (falta + 0.35) * porCm, alvo: (falta + 0.5) * porCm, max: (falta + 0.85) * porCm, teto: (falta + 1.4) * porCm };
    }
    function falta(c) { return Math.max(0, NORMA.golpes - c.n); }
    function pronto() { return S.mol.cams.length === NORMA.camadas && !falta(ultima()); }
    function montado() { return comColar() && S.porcas; }
    function podePor() {
      const c = ultima(), n = S.mol.cams.length; if (S.mol.rasa || pronto()) return { label: 'As três camadas já estão prontas' }; if (!montado()) return { label: 'Monte o conjunto antes', msg: 'Papel-filtro, molde, cilindro complementar e porcas antes do solo.' };
      const no = x.soloPronto(); if (no) return no; if (!c) return null; if (!c.n) return c.m >= faixa().serve ? { label: 'Compacte esta camada antes', msg: 'A camada já tem solo. Dê os ' + NORMA.golpes + ' golpes' + (noChao() ? '.' : ', no chão.') } : null;
      return falta(c) ? { label: 'Faltam ' + falta(c) + ' golpes', msg: 'Faltam ' + falta(c) + ' golpes na ' + n + 'ª camada.' } : null;
    }
    function porSolo(h) {
      const no = podePor(); if (no) return no; const n = S.mol.cams.length, nova = !ultima() || ultima().n > 0;
      return { label: 'Pôr a ' + (nova ? n + 1 : n) + 'ª camada', go: function () {
        const abre = function () {
          let c = nova ? null : ultima(); const q = faixa(), B = fundo(), quanto = function () { return c ? c.m : 0; };
          x.pourer.open(SYS.scoopPour(an, h, [B[0], B[1], B[2] + CIL.H + CIL.HC], x.SOIL.id, { view: [26, 8, 46], min: q.min, max: q.teto, level: quanto, left: function () { return h.load; }, rate: function () { const f = q.alvo - quanto(); return f > 160 ? 260 : f > 0 ? 25 + f * 1.3 : 30; },
            mais: { de: function () { return [sc.TRAY[0], sc.TRAY[1], sc.Z + 3]; }, pega: function () { return x.encheConcha(); } },
            add: function (g) { if (!c) { c = { m: 0, w: S.solo.w, n: 0, bat: [], cob: 0, h: 0 }; S.mol.cams.push(c); } c.m += g; h.load = Math.max(0, h.load - g); h.show(); assenta(c); mostraMolde(); },
            gauge: function (g) { return SYS.dose(g, q.min, q.max, num(g, 0) + ' g', S.mol.cams.length < NORMA.camadas ? 'Um terço do molde, já compactado' : 'Até passar um pouco da borda do molde'); }, ok: function () { if (quanto() > q.max) hud.toast('Ficou solo demais nesta camada.'); else hud.toast(noChao() ? 'Agora dê ' + NORMA.golpes + ' golpes com o soquete.' : 'Primeira camada posta. Leve o conjunto à base de concreto, no chão.', 'info'); },
            msg: { start: 'Segure o clique para pôr o solo e solte com a borda verde.', below: 'Ainda falta solo. Segure o clique.', over: 'Já tem solo demais.', empty: 'Não há mais solo na bandeja.' } }));
        };
        if (h.load > 1) abre(); else an.scoopFrom(h, [sc.TRAY[0], sc.TRAY[1], sc.Z + 4], { lot: x.SOIL.id, mid: function () { x.encheConcha(); cb.sound('solo'); }, done: abre });
      } };
    }

    // ================================================= golpes
    const bater = CP.golpes({ an: an, sc: sc, onFocus: cb.onFocus, onGauge: cb.onGauge, sound: cb.sound, toast: function (t, k) { hud.toast(t, k); }, onEnd: function (h) {
      const c = ultima(); regrab(h); if (!c || falta(c)) { if (c && c.n) hud.toast('Faltam ' + falta(c) + ' golpes nesta camada.'); return; }
      const n = S.mol.cams.length; if (c.cob < NORMA.cobre) issue('Ponto ' + (S.pts.length + 1) + ', camada ' + n + ': os golpes ficaram concentrados, e parte da camada recebeu pouca energia.'); if (c.n > NORMA.golpes) issue('Ponto ' + (S.pts.length + 1) + ', camada ' + n + ': ' + c.n + ' golpes em vez de ' + NORMA.golpes + '. A energia passou da normal.');
      hud.toast(n < NORMA.camadas ? 'Camada pronta. Ponha a próxima.' : 'Três camadas prontas. Leve o conjunto de volta à bancada.', 'ok');
    } });
    function golpear(h) {
      const c = ultima(); if (!montado() || !c) return { label: 'Ponha a camada de solo antes', msg: !montado() ? 'Monte o conjunto na bancada antes.' : 'Ponha solo no molde com a concha antes.' };
      if (!falta(c)) return { label: 'Esta camada já tem ' + NORMA.golpes + ' golpes' }; if (!c.n && c.m < faixa().serve) return { label: 'Falta solo nesta camada', msg: 'Complete a camada com a concha antes de golpear.' };
      if (!noChao()) return { label: 'Leve ao chão antes', msg: 'Compacte no chão, sobre a base de concreto: na bancada, parte da energia se perde.' };
      return { label: 'Compactar a camada', go: function () { const B = fundo(); bater.open({ tool: h, em: [B[0], B[1]], z: function () { return B[2] + altura(); }, cil: CIL, soq: sc.SOQ, n: NORMA.golpes, batidas: c.bat, peso: h.ref.peso, pe: h.pe, focus: { label: 'Compactar', eye: [B[0] + 5, B[1] + 56, 102], at: [B[0], B[1], 30] }, bateu: function () { c.n = c.bat.length; c.cob = CP.cobertura(c.bat, CIL.R, sc.SOQ.r, NORMA.golpes); assenta(c); mostraMolde(); } }); } };
    }

    // ================================================= montar na bancada
    function vazio() { return !S.mol.cams.length; }
    function porPapel(h) {   // com o molde na mão, o papel que ficou grudado sai aqui
      if (h) return h !== mol ? null : S.papel !== 'molde' ? { label: 'Ponha o papel no prato antes' } : { label: 'Tirar o papel-filtro e virar', go: tiraPapel };
      if (S.papel) { hud.toast(S.papel === 'prato' ? (naBase() ? 'O papel-filtro deste ponto já está no prato, embaixo do molde.' : 'O papel-filtro já está no prato. Encaixe o molde.') : 'O papel deste ponto está embaixo do molde.', 'info'); return null; } if (naBase() || noChao() || naMao(prato)) { hud.toast('Deixe o prato-base vazio na bancada antes.'); return null; }
      const a = papel.g.position, b = prato.g.position, y = sc.BASE_H - 0.1, de = [a.x - b.x, a.y - b.y + 0.8, a.z - b.z]; S.papel = 'prato'; mostraMolde(); cb.sound('pano'); an.anim(0.5, function (u) { const e = an.sm(u); disco.position.set(de[0] * (1 - e), an.lerp(de[1], y, e) + 7 * Math.sin(Math.PI * e), de[2] * (1 - e)); }, function () { disco.position.set(0, y, 0); }); return null;
    }
    function tiraPapel() {
      // inclina o molde, a folha descola e vai para a pilha das usadas
      let ini = null, fim_ = null; const p0 = sc.posOf(mol), q0 = mol.g.quaternion.clone(), a = papel.anchor, em = [a[0] + 14, a[1] + 14, a[2] + 13], f = mol.ref.folha, i = Math.min(papel.usados.length - 1, S.usados), u1 = papel.usados[i]; cb.onFocus({ label: 'Tirar o papel-filtro', eye: [em[0] + 6, em[1] + 44, em[2] + 8], at: [em[0], em[1], em[2] + 2] }, 2);
      an.seq([[0.45, function (u) { an.carry(mol, p0, q0, em, 0, 0, an.sm(u), 4); }], [0.35, function (u) { mol.g.rotation.set(-0.95 * an.sm(u), 0, 0); }], [0.45, function (u) { if (u > 0 && !f.userData.vai) { f.userData.vai = true; cb.sound('pano'); } f.position.set(0, -4 * an.sm(u), 0); f.rotation.x = 0.9 * an.sm(u); }], [0.55, function (u) { if (!u1.visible) { ini = u1.parent.worldToLocal(f.getWorldPosition(new sc.T.Vector3())); fim_ = u1.position.clone(); f.visible = false; u1.visible = true; } const e = an.sm(u); u1.position.lerpVectors(ini, fim_, e); u1.position.y += 3.5 * Math.sin(Math.PI * e); }], [0.3, function (u) { mol.g.rotation.set(-0.95 * (1 - an.sm(u)), 0, 0); }]],
        function () { f.userData.vai = false; f.scale.setScalar(1); f.position.set(0, 0, 0); f.rotation.x = 0; S.papel = null; S.usados++; cb.onReturn(mol, function () { mostraMolde(); vira(function () { hud.toast('Virado. Rase esta face também, com a régua.', 'ok'); }); }); });
    }
    // de ponta-cabeça, a face de baixo fica para cima. O molde gira em torno do meio dele
    function virado() { return !mol.slot && !naMao(mol) && Math.abs(Math.cos(mol.g.rotation.z) + 1) < 0.01; }
    function gira(p, a, alto) { const H = CIL.H; mol.g.rotation.set(0, 0, a); sc.setPos(mol, p[0] + Math.sin(a) * H / 2, p[1], p[2] + H / 2 + alto - Math.cos(a) * H / 2); }
    function vira(done) { const p = sc.posOf(mol); an.anim(0.7, function (u) { gira(p, Math.PI * an.sm(u), 7 * Math.sin(Math.PI * u)); }, function () { cb.sound('put', 'molde'); if (done) done(); }); }
    function apertar() { S.porcas = true; cb.sound('rosca', 'fechar'); an.anim(1.1, function (u) { prato.ref.porcas(an.sm(u)); }, function () { hud.toast('Conjunto montado. Ponha a primeira camada aqui mesmo.', 'ok'); }); }
    function soltar() { S.porcas = false; cb.sound('rosca'); an.anim(1.1, function (u) { prato.ref.porcas(1 - an.sm(u)); }); }
    // meia volta de 90°: as orelhas saem dos tirantes, e o colar sobe e vai para o lado
    function tiraColar() {
      const p = sc.posOf(colar); conj.tira(colar); cb.sound('rub', 'aspero'); an.anim(0.6, function (u) { colar.g.rotation.set(0, -Math.PI / 2 * an.sm(u), 0); }, function () {
        cb.sound('stop'); an.anim(0.3, function (u) { sc.setPos(colar, p[0], p[1], p[2] + 9 * an.sm(u)); }, function () { cb.onReturn(colar); if (vazio()) return; const sobra = altura() - CIL.H, H = S.mol.cams.map(function (q) { return q.h; }), k = S.pts.length + 1; if (sobra > NORMA.sobra + 0.02) issue('Ponto ' + k + ': sobraram ' + num(sobra * 10, 0) + ' mm de solo acima do molde; a norma aceita até 10 mm.'); if (Math.max.apply(null, H) / Math.min.apply(null, H) > 1.3) issue('Ponto ' + k + ': as camadas ficaram com alturas bem diferentes.'); hud.toast('Sobraram ' + num(sobra * 10, 0) + ' mm acima do molde. Rase com a régua.', 'info'); });
      });
    }
    // clique de mão vazia no conjunto: o que ele faz agora, ou null quando é para pegar
    function acao() {
      if (!naBase()) return null; const n = S.mol.cams.length;
      if (comColar() && !S.porcas && !n) return { label: 'Apertar as porcas', faz: apertar }; if (noChao() || (n && !pronto())) return null;
      if (S.porcas) return n ? { label: 'Soltar as porcas', faz: soltar } : null; return comColar() ? { label: 'Girar e tirar o cilindro complementar', faz: tiraColar } : null;
    }
    function moldePara(h, tg) {
      const tem = !vazio();
      if (tg === 'papel') return porPapel(h);
      if (noMolde(tg)) return naBase() ? { label: 'Lugar ocupado' } : S.Mm == null ? { label: 'Pese o molde vazio antes', msg: 'A massa do molde vazio se desconta depois. Pese na balança de 20 kg.' } : tem ? { label: 'Este solo já foi compactado', msg: 'Siga para a balança e o extrator.' } : S.papel !== 'prato' ? { label: 'Ponha o papel-filtro antes', msg: 'Com a mão vazia, clique no papel-filtro.' }
        : { label: 'Encaixar o molde', fit: [conj.onde(), [0, 0, 0]], go: function () { encaixa(mol); } };
      if (tg === 'balG') {
        if (ST.balG.slots[0].it) return { label: 'Balança ocupada' }; if (tem && S.papel === 'molde') return { label: 'Tire o papel-filtro antes', msg: 'O papel ficou grudado embaixo. Leve o molde à pilha de papel para tirar.' }; if (tem && S.mol.rasa < 2) return { label: 'Rase a outra face antes', msg: 'Pouse o molde na bancada e rase também a face de baixo.' }; if (tem ? S.mol.pt : S.Mm != null) return { label: 'Já foi pesado', msg: tem ? 'A massa já está no caderno. Leve ao extrator.' : 'A massa do molde vazio já está no caderno.' };
        return { label: 'Pesar o molde', fit: [ST.balG.pan, [0, 0, 0]], go: function () { pousa(mol, 'balG', 0); an.arcGlide(mol, ST.balG.pan, [0, 0, 0], 0.4, function () { cb.sound('put', 'molde'); pesaG.start('balG', mol); }); } };
      }
      if (tg === 'ext') return ext.slots[0].it ? { label: 'Extrator ocupado' } : !tem ? { label: 'O molde está vazio' } : !S.mol.pt ? { label: 'Pese o molde antes', msg: 'Pese o molde com o solo antes de extrair.' } : { label: 'Pôr no extrator', fit: [sc.EXT, [0, 0, 0]], go: function () { pousa(mol, 'ext', 0); an.arcGlide(mol, sc.EXT, [0, 0, 0], 0.45, function () { cb.sound('put', 'molde'); hud.toast('Ponha o prato de trava em cima do molde.', 'info'); }); } };
      return null;
    }
    // desce de cima, por fora dos tirantes
    function encaixa(it) { const p = conj.onde(); an.arcGlide(it, [p[0], p[1], p[2] + 22], [0, 0, 0], 0.4, function () { conj.poe(it); }, 8); }
    function colarPara(tg) { return !noMolde(tg) ? null : !naBase() ? { label: 'Encaixe o molde antes' } : comColar() ? { label: 'Lugar ocupado' } : !vazio() ? { label: 'As camadas já estão prontas' } : { label: 'Encaixar o cilindro complementar', fit: [conj.onde(), [0, 0, 0]], go: function () { encaixa(colar); } }; }
    function pratoPara(tg) {
      if (tg !== 'chao') return null; return !montado() ? { label: 'Monte o conjunto antes', msg: 'Monte na bancada: papel-filtro, molde, cilindro complementar e porcas.' } : !ultima() ? { label: 'Ponha a primeira camada antes', msg: 'A primeira camada de solo se põe ainda na bancada.' } : pronto() ? { label: 'As três camadas já estão prontas', msg: 'Leve o conjunto à bancada para desmontar.' }
        : { label: 'Pôr sobre a base de concreto', fit: [sc.CHAO, [0, 0, 0]], go: function () { pousa(prato, 'chao', 0); an.arcGlide(prato, sc.CHAO, [0, 0, 0], 0.55, function () { cb.sound('put', 'prato'); }); } };
    }
    function pousa(it, st, n) { ST[st].slots[n].it = it; it.slot = [st, n]; } function larga(it) { if (it.slot) ST[it.slot[0]].slots[it.slot[1]].it = null; it.slot = null; }
    function pegaPrato() { const c = ultima(); if (noChao() && !pronto() && c && (c.n || S.mol.cams.length > 1)) return 'Termine as três camadas aqui no chão antes de levar à bancada.'; larga(prato); return null; }
    function pegaColar() { if (!comColar()) return null; if (S.porcas) return 'Solte as porcas antes.'; conj.tira(colar); return null; }
    function pegaMolde() {
      const l = onde(mol); if (naBase()) { if (comColar()) return 'Tire o cilindro complementar antes.'; if (!vazio() && !S.mol.rasa) return 'Rase o topo com a régua antes de tirar o molde do prato.'; conj.tira(mol); if (!vazio()) S.papel = 'molde'; mostraMolde(); return null; }
      if (l === 'balG' && pesaG.moving('balG')) return 'Espere a balança estabilizar.'; if (l === 'ext') { if (S.corpo && S.corpo.onde === 'ext') return 'Tire o corpo de prova antes.'; if (S.ext > 0) return 'Termine de extrair o corpo de prova.'; if (trava.slot) return S.presa ? 'Solte a trava do extrator antes.' : 'O prato de trava está em cima do molde.'; } larga(mol); pesaG.cancel('balG'); pesaG.show('balG'); return null;
    }

    // ================================================= régua biselada: o mesmo gesto nas duas faces
    // B: centro do molde; z: a face; alto(u): quanto solo ainda passa dela
    function sessaoRegua(h, B, z, o) {
      x.trab.open({ tool: h, chega: [[B[0] + 4.9, B[1], z + 0.05 + o.alto(0)], [0, Math.PI / 2, 0]], focus: { label: o.nome, eye: [B[0] + 8, B[1] + 42, z + 40], at: [B[0], B[1], z - 2] }, dur: 2.4, u: o.u, som: 'aspero', start: 'Segure o clique para rasar o solo na borda do molde.',
        anda: o.anda, pose: function (u, t) { sc.setPos(h, B[0] + 4.9 * Math.cos(u * Math.PI * 4), B[1] + Math.sin(t * 9) * 1.4, z + 0.05 + o.alto(u)); h.g.rotation.set(0, Math.PI / 2, 0); }, gauge: function (u) { return { t: o.nome, label: 'Segure o clique', k: u }; }, fim: function (ok) { if (ok) o.fim(); } });
    }
    function rasar(h, tg) {
      const c = ultima(), m = S.mol; if (!noMolde(tg) && tg !== 'mol') return null; if (!c) return { label: 'O molde está vazio' }; if (comColar()) return { label: 'Tire o cilindro complementar antes' };
      if (!m.rasa) return { label: 'Rasar o topo', go: function () { const B = fundo(), h0 = altura() - CIL.H; sessaoRegua(h, B, B[2] + CIL.H, { nome: 'Rasar o topo', u: m.corte || 0, alto: function (u) { return h0 * Math.max(0, 1 - u * 1.6); }, anda: function (u) { m.corte = u; mostraMolde(); }, fim: topoRaso }); } };
      if (m.rasa === 2) return { label: 'As duas faces já estão rasas', msg: 'Pese o molde com o solo.' }; if (naBase()) return { label: 'O topo já está raso', msg: 'Tire o molde do prato e o papel de baixo.' }; if (S.papel) return { label: 'Tire o papel-filtro antes', msg: 'Leve o molde à pilha de papel.' }; if (mol.slot) return { label: 'Pouse o molde na bancada antes' };
      return { label: virado() ? 'Rasar a face de baixo' : 'Virar e rasar a face de baixo', go: function () {
        const abre = function () { const q = sc.posOf(mol), B = [q[0], q[1], q[2] - CIL.H]; sessaoRegua(h, B, q[2], { nome: 'Rasar a face de baixo', u: m.corte2 || 0, alto: function (u) { return 0.34 * (1 - u); }, anda: function (u) { m.corte2 = u; mostraMolde(); }, fim: function () { m.rasa = 2; mostraMolde(); hud.toast('Duas faces rasas. Pese o molde com o solo.', 'ok'); } }); };
        if (virado()) abre(); else { mol.g.rotation.set(0, 0, 0); vira(abre); }
      } };
    }
    function topoRaso() { const m = S.mol, l = m.cams, c = ultima(), a = l.slice(0, -1).reduce(function (q, k) { return q + k.h; }, 0), f = (CIL.H - a) / c.h, fora = c.m * (1 - f); m.m = l.slice(0, -1).reduce(function (q, k) { return q + k.m; }, 0) + c.m * f; m.rasa = 1; S.solo.md += fora / (1 + c.w); x.mostraSolo(); mostraMolde(); hud.toast('Raso. Tire o molde do prato.', 'ok'); }

    // ================================================= balança de 20 kg
    function massaG() { return ST.balG.slots[0].it === mol ? mol.tare + (vazio() ? 0 : S.mol.m || S.mol.cams.reduce(function (a, c) { return a + c.m; }, 0)) : 0; }
    const pesaG = SYS.balance({ read: function () { return Math.round(massaG()); }, show: function () { const m = pesaG.moving('balG'), t = num(pesaG.disp('balG'), 0); x.lastR.balG = t + ' g' + (m ? ' · …' : ST.balG.slots[0].it ? ' · ESTÁVEL' : ''); ST.balG.tex.userData.paint(t, !m); }, done: function () {
      const g = Math.round(massaG()); if (vazio()) { S.Mm = g; nota('molde vazio, ' + num(g, 0) + ' g.'); return; }
      const c = S.mol.cams, p = { n: S.pts.length + 1, Mt: g, Mh: g - S.Mm, wc: S.solo.wc, w: c[0].w, golpes: c.map(function (q) { return q.n; }), caps: [] }; S.pts.push(p); S.mol.pt = p; nota('ponto ' + p.n + ', molde com solo, ' + num(g, 0) + ' g.');
    } });

    // ================================================= extrator
    function sobe(u) { const e = u * ext.ref.curso; ext.ref.pistao(e); sc.setPos(corpo, sc.EXT[0], sc.EXT[1], sc.EXT[2] + e); }
    const bomba = CP.alavanca({ onFocus: cb.onFocus, onGauge: cb.onGauge, sound: cb.sound, toast: function (t, k) { hud.toast(t, k); } }), trava = IT.trava;
    // o que o clique de mão vazia no extrator faz agora
    function acaoExt() {
      if (onde(mol) !== 'ext') return null; if (vazio()) return S.presa ? { label: 'Soltar a trava', faz: solta } : null;
      return !trava.slot ? { label: 'Extrator', msg: 'Ponha o prato de trava sobre o molde. Sem ele, o molde sobe junto com o solo.' } : !S.presa ? { label: 'Levantar os tirantes e apertar', faz: prende } : { label: 'Bombear a alavanca', faz: bombear };
    }
    function tocaExt() { const a = acaoExt(); if (a && a.faz) a.faz(); else hud.toast(a ? a.msg : ext.info, 'info'); }
    function prende() { S.presa = true; cb.sound('rosca', 'fechar'); an.anim(1.5, function (u) { ext.ref.tirantes(u); }, function () { hud.toast('Travado. Clique de novo para bombear.', 'ok'); }); }
    function solta() { S.presa = false; cb.sound('rosca'); an.anim(1.4, function (u) { ext.ref.tirantes(1 - u); }, function () { const p = sc.posOf(trava); larga(trava); an.anim(0.25, function (u) { sc.setPos(trava, p[0], p[1], p[2] + 6 * an.sm(u)); }, function () { cb.onReturn(trava); }); }); }
    function travaPara(tg) {
      if (tg !== 'ext') return null; return onde(mol) !== 'ext' || vazio() ? { label: 'Ponha o molde com o solo antes', msg: 'O prato de trava vai em cima do molde, depois que ele estiver no extrator.' } : trava.slot ? { label: 'Lugar ocupado' }
        : { label: 'Pôr sobre o molde', fit: [ext.slots[1].p, [0, 0, 0]], go: function () { const p = ext.slots[1].p; pousa(trava, 'ext', 1); an.arcGlide(trava, [p[0], p[1], p[2] + 10], [0, 0, 0], 0.45, function () { an.anim(0.25, function (u) { sc.setPos(trava, p[0], p[1], p[2] + 10 * (1 - an.sm(u))); }, function () { cb.sound('put', 'trava'); }); }, 6); } };
    }
    function pegaTrava() { return trava.slot ? 'O prato está no molde. Clique no extrator para ' + (S.presa ? 'soltar a trava.' : 'apertar os tirantes.') : null; }
    function bombear() {
      const c = S.mol.cams[0]; bomba.open({ focus: { label: 'Bombear', eye: [sc.EXT[0] - 34, sc.EXT[1] + 72, sc.EXT[2] + 24], at: [sc.EXT[0] + 1, sc.EXT[1] + 4, sc.EXT[2] - 3] }, u: S.ext, curso: 7, t: 'Extraindo', msg: { start: 'Segure o clique e leve a alavanca para cima e para baixo com o mouse.' }, move: ext.ref.alavanca,
        anda: function (u) { S.ext = u; if (!corpo.g.visible) { corpo.g.visible = true; corpo.g.rotation.set(0, 0, 0); corpo.ref.abre(0); sc.pinta(corpo.mat, x.tom(c.w)); mostraMolde(); } sobe(u); },
        fim: function (ok) { an.anim(0.25, function () {}, function () { ext.ref.alavanca(0); }); if (!ok) return; S.corpo = { onde: 'ext', aberto: false, amostras: 0, des: 0, md: S.mol.m / (1 + c.w), w: c.w, pt: S.mol.pt }; S.mol = nova(); S.ext = 0; mostraMolde(); hud.toast('Corpo de prova fora do molde. Leve à bandeja.', 'ok'); } });
    }
    function voltaCorpo(done) { S.corpo.onde = 'ext'; an.arcGlide(corpo, [sc.EXT[0], sc.EXT[1], sc.EXT[2] + ext.ref.curso], [0, 0, 0], 0.4, function () { if (done) done(); }); }
    function desceExt() { an.anim(0.6, function (u) { ext.ref.pistao(ext.ref.curso * (1 - an.sm(u))); }); }
    function nova() { return { cams: [], rasa: 0, corte: 0, corte2: 0, m: 0, pt: null }; }
    function resetMolde() { conj.limpa(); [prato, mol, colar, corpo, trava].forEach(function (i) { i.slot = null; }); ST.chao.slots[0].it = ST.balG.slots[0].it = ext.slots[0].it = ext.slots[1].it = null; const f = mol.ref.folha; f.scale.setScalar(1); f.position.set(0, 0, 0); f.rotation.x = 0; f.userData.vai = false; disco.position.set(0, sc.BASE_H - 0.1, 0); papel.usados.forEach(function (u) { u.visible = false; }); prato.ref.porcas(0); ext.ref.pistao(0); ext.ref.alavanca(0); ext.ref.tirantes(0); corpo.g.visible = false; corpo.ref.abre(0); IT.soq.ref.peso(0); pesaG.cancel(); mostraMolde(); }
    return { conj: conj, virado: virado, noMolde: noMolde, naBase: naBase, comColar: comColar, noChao: noChao, montado: montado, pronto: pronto, onde: onde, ultima: ultima, altura: altura, fundo: fundo, faixa: faixa, falta: falta, porSolo: porSolo, bater: bater, golpear: golpear, porPapel: porPapel, acao: acao, moldePara: moldePara, colarPara: colarPara, pratoPara: pratoPara, pegaPrato: pegaPrato, pegaColar: pegaColar, pegaMolde: pegaMolde, rasar: rasar, pesaG: pesaG, bomba: bomba, acaoExt: acaoExt, travaPara: travaPara, pegaTrava: pegaTrava, tocaExt: tocaExt, voltaCorpo: voltaCorpo, desceExt: desceExt, nova: nova, mostraMolde: mostraMolde, resetMolde: resetMolde };
  };
})(this);
