// Ensaio 8, regras: montar o conjunto na bancada, compactar no chão, desmontar na bancada, rasar, pesar e extrair.
// O prato-base leva tudo junto: molde e cilindro complementar andam com ele (SYS.pilha).
(function (root) {
  'use strict';
  root.EduSolosPcMolde = function (x) {
    const { sc, an, hud, cb, S, IT, ST, SYS, CP, CS, NORMA, num, issue, nota, regrab } = x, prato = IT.prato, mol = IT.mol, colar = IT.colar, corpo = IT.corpo, CIL = sc.CIL, ext = ST.ext, disco = prato.g.children.filter(function (m) { return m.isMesh && m.geometry.parameters && m.geometry.parameters.height === 0.05; })[0];
    const conj = SYS.pilha({ an: an, sc: sc, base: prato, encaixe: 0, altura: function (it) { return it === prato ? sc.BASE_H - 0.06 : it === mol ? CIL.H : CIL.HC; }, som: function (it) { cb.sound('put', it.kind); } });
    function onde(it) { return it.slot && it.slot[0]; } function naBase() { return conj.tem(mol); } function comColar() { return conj.tem(colar); } function noChao() { return onde(prato) === 'chao'; } function naMao(it) { return cb.mao().indexOf(it) >= 0; }
    function noMolde(tg) { return tg === 'prato' || ((tg === 'mol' || tg === 'colar') && conj.tem(IT[tg])) || (tg === 'chao' && noChao()); }
    // fundo do solo, onde o conjunto estiver
    function fundo() { const p = sc.posOf(prato); return [p[0], p[1], p[2] + sc.BASE_H]; }

    // ================================================= camadas, golpes e régua (engine/moldagem.js)
    const MD = root.EduSolosMoldagem(x, { cil: CIL, soq: sc.SOQ, fundo: fundo, montado: montado, noChao: noChao, mostra: mostraMolde, quem: function () { return 'Ponto ' + (S.pts.length + 1); }, olho: 102, monte: 'Papel-filtro, molde, cilindro complementar e porcas antes do solo.', levaChao: 'Primeira camada posta. Leve o conjunto à base de concreto, no chão.' }), { ultima, altura, faixa, falta, pronto, porSolo, bater, golpear } = MD;
    function montado() { return comColar() && S.porcas; }
    function mostraMolde() {
      const c = ultima(), v = MD.vistaSolo(); mol.ref.solo(S.ext > 0 ? 0 : v[0], v[1], v[2]); if (c) sc.pinta(mol.mat, x.tom(c.w)); disco.visible = S.papel === 'prato'; mol.ref.folha.visible = S.papel === 'molde'; mol.ref.sobra(c && S.mol.rasa === 1 && !S.papel ? 1 - (S.mol.corte2 || 0) : 0); x.pesaG.show('balG');
    }
    // ================================================= montar na bancada
    function vazio() { return !S.mol.cams.length; }
    const PF = root.EduSolosPapel.regras(x);
    // a folha da mão: no prato-base, ou de volta à pilha
    function porPapel(tg) {
      if (tg === 'papel') return PF.naPilha(); if (tg === 'mol' && mol.slot == null && !noMolde('mol')) return { label: 'O papel vai no prato-base' }; if (!noMolde(tg)) return null; if (naBase() || S.papel === 'prato') return { label: 'O papel-filtro já está no lugar' }; if (noChao()) return { label: 'Deixe o prato-base na bancada antes' };
      const p = sc.posOf(prato); return PF.poeFolha('Pôr o papel-filtro', [p[0], p[1], p[2] + sc.BASE_H - 0.13], function () { S.papel = 'prato'; mostraMolde(); });
    }
    // de mão vazia, no molde virado: a folha descola e vem para a mão
    function acaoMol() { return S.papel === 'molde' && virado() ? { label: 'Tirar o papel-filtro', faz: function () { const p = sc.posOf(mol); S.papel = null; mostraMolde(); PF.tiraFolha([p[0], p[1], p[2] + 0.1]); hud.toast('Agora rase esta face também, com a régua.', 'info'); } } : null; }
    // de ponta-cabeça, a face de baixo fica para cima. O molde gira em torno do meio dele
    const _upV = new sc.T.Vector3();
    function virado() { return !mol.slot && !naMao(mol) && mol.g.visible && _upV.set(0, 1, 0).applyQuaternion(mol.g.quaternion).y < -0.99; }
    function gira(p, a, alto) { const H = CIL.H; mol.g.rotation.set(0, 0, a); sc.setPos(mol, p[0] + Math.sin(a) * H / 2, p[1], p[2] + H / 2 + alto - Math.cos(a) * H / 2); }
    function vira(done) { const p = sc.posOf(mol); an.anim(0.7, function (u) { gira(p, Math.PI * an.sm(u), 7 * Math.sin(Math.PI * u)); }, function () { cb.sound('put', 'molde'); if (done) done(); }); }
    function apertar() { S.porcas = true; cb.sound('rosca', 'fechar'); an.anim(1.1, function (u) { prato.ref.porcas(an.sm(u)); }, function () { hud.toast('Conjunto montado. Ponha a primeira camada aqui mesmo.', 'ok'); }); }
    function soltar() { S.porcas = false; cb.sound('rosca'); an.anim(1.1, function (u) { prato.ref.porcas(1 - an.sm(u)); }); }
    // meia volta de 90°: as orelhas saem dos tirantes, e o colar sobe e vai para o lado
    function tiraColar() {
      const p = sc.posOf(colar); conj.tira(colar); cb.sound('rub', 'aspero'); an.anim(0.6, function (u) { colar.g.rotation.set(0, -Math.PI / 2 * an.sm(u), 0); }, function () {
        cb.sound('stop'); an.anim(0.3, function (u) { sc.setPos(colar, p[0], p[1], p[2] + 9 * an.sm(u)); }, function () { cb.onReturn(colar); if (!vazio()) MD.confereSobra(); });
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
      if (tg === 'papel') return S.papel === 'molde' ? { label: 'Pouse o molde na bancada', msg: 'Ele pousa de cabeça para baixo. Depois, com a mão vazia, tire o papel.' } : null;
      if (noMolde(tg)) return naBase() ? { label: 'Lugar ocupado' } : S.Mm == null ? { label: 'Pese o molde vazio antes', msg: 'A massa do molde vazio se desconta depois. Pese na balança de 20 kg.' } : tem ? { label: 'Este solo já foi compactado', msg: 'Siga para a balança e o extrator.' } : S.papel !== 'prato' ? { label: 'Ponha o papel-filtro antes', msg: 'Com a mão vazia, clique no papel-filtro.' }
        : { label: 'Encaixar o molde', fit: [conj.onde(), [0, 0, 0]], go: function () { encaixa(mol); } };
      if (tg === 'balG') {
        if (ST.balG.slots[0].it) return { label: 'Balança ocupada' }; if (tem && S.papel === 'molde') return { label: 'Tire o papel-filtro antes', msg: 'O papel ficou grudado embaixo. Pouse o molde na bancada e tire com a mão.' }; if (tem && S.mol.rasa < 2) return { label: 'Rase a outra face antes', msg: 'Pouse o molde na bancada e rase também a face de baixo.' }; if (tem ? S.mol.pt : S.Mm != null) return { label: 'Já foi pesado', msg: tem ? 'A massa já está no caderno. Leve ao extrator.' : 'A massa do molde vazio já está no caderno.' };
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
    // com o solo e uma face por rasar, o molde pousa de cabeça para baixo
    function pousaVirado() { const v = !vazio() && S.mol.rasa === 1; mol.restRot = v ? [0, 0, Math.PI] : null; mol.viraZ = v ? CIL.H : 0; }
    function pegaMolde() {
      pousaVirado();
      const l = onde(mol); if (naBase()) { if (comColar()) return 'Tire o cilindro complementar antes.'; if (!vazio() && !S.mol.rasa) return 'Rase o topo com a régua antes de tirar o molde do prato.'; conj.tira(mol); if (!vazio()) S.papel = 'molde'; pousaVirado(); mostraMolde(); return null; }
      if (l === 'balG' && pesaG.moving('balG')) return 'Espere a balança estabilizar.'; if (l === 'ext') { if (S.corpo && S.corpo.onde === 'ext') return 'Tire o corpo de prova antes.'; if (S.ext > 0) return 'Termine de extrair o corpo de prova.'; if (trava.slot) return S.presa ? 'Solte a trava do extrator antes.' : 'O prato de trava está em cima do molde.'; } larga(mol); pesaG.cancel('balG'); pesaG.show('balG'); return null;
    }

    // ================================================= régua biselada, nas duas faces
    function rasar(h, tg) {
      const c = ultima(), m = S.mol; if (!noMolde(tg) && tg !== 'mol') return null; if (!c) return { label: 'O molde está vazio' }; if (comColar()) return { label: 'Tire o cilindro complementar antes' };
      if (!m.rasa) return { label: 'Rasar o topo', go: function () { MD.rasarTopo(h, function () { hud.toast('Raso. Tire o molde do prato.', 'ok'); }); } };
      if (m.rasa === 2) return { label: 'As duas faces já estão rasas', msg: 'Pese o molde com o solo.' }; if (naBase()) return { label: 'O topo já está raso', msg: 'Tire o molde do prato e o papel de baixo.' }; if (S.papel) return { label: 'Tire o papel-filtro antes', msg: 'Com a mão vazia, clique no molde virado.' }; if (mol.slot) return { label: 'Pouse o molde na bancada antes' };
      return { label: virado() ? 'Rasar a face de baixo' : 'Virar e rasar a face de baixo', go: function () {
        const abre = function () { const q = sc.posOf(mol), B = [q[0], q[1], q[2] - CIL.H]; MD.regua(h, B, q[2], { nome: 'Rasar a face de baixo', u: m.corte2 || 0, alto: function (u) { return 0.34 * (1 - u); }, anda: function (u) { m.corte2 = u; mostraMolde(); }, fim: function () { m.rasa = 2; mostraMolde(); hud.toast('Duas faces rasas. Pese o molde com o solo.', 'ok'); } }); };
        if (virado()) abre(); else { mol.g.rotation.set(0, 0, 0); vira(abre); }
      } };
    }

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
    function resetMolde() { conj.limpa(); [prato, mol, colar, corpo, trava].forEach(function (i) { i.slot = null; }); ST.chao.slots[0].it = ST.balG.slots[0].it = ext.slots[0].it = ext.slots[1].it = null; const f = mol.ref.folha; f.scale.setScalar(1); f.position.set(0, 0, 0); f.rotation.x = 0; f.userData.vai = false; disco.position.set(0, sc.BASE_H - 0.1, 0); PF.resetFolha(); mol.restRot = null; mol.viraZ = 0; prato.ref.porcas(0); ext.ref.pistao(0); ext.ref.alavanca(0); ext.ref.tirantes(0); corpo.g.visible = false; corpo.ref.abre(0); IT.soq.ref.peso(0); pesaG.cancel(); mostraMolde(); }
    return { conj: conj, virado: virado, noMolde: noMolde, naBase: naBase, comColar: comColar, noChao: noChao, montado: montado, pronto: pronto, onde: onde, ultima: ultima, altura: altura, fundo: fundo, faixa: faixa, falta: falta, porSolo: porSolo, bater: bater, golpear: golpear, porPapel: porPapel, acaoMol: acaoMol, pegaFolha: PF.pegaFolha, voltaFolha: PF.voltaFolha, acao: acao, moldePara: moldePara, colarPara: colarPara, pratoPara: pratoPara, pegaPrato: pegaPrato, pegaColar: pegaColar, pegaMolde: pegaMolde, rasar: rasar, pesaG: pesaG, bomba: bomba, acaoExt: acaoExt, travaPara: travaPara, pegaTrava: pegaTrava, tocaExt: tocaExt, voltaCorpo: voltaCorpo, desceExt: desceExt, nova: nova, mostraMolde: mostraMolde, resetMolde: resetMolde };
  };
})(this);
